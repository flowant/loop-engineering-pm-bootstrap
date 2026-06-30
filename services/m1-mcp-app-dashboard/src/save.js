// The SOLE writer for the m1 product (spec.md §21). Loops #8–#14 were strictly read-only;
// this module — and only this module — writes a markdown body back to one wiki page, behind
// a DENY-BY-DEFAULT gate. The read-only data layer (wiki-stats.js) is NOT modified; this
// file reuses ONLY its pure `resolveDoc` for the ref-confine, and never imports it to write.
//
// A write has no equivalence twin (you cannot re-count a mutation), so the honesty discipline
// is a gate whose NEGATIVES are measured (spec §22):
//   G2 — resolve the ref + realpathSync to confine the path INSIDE the wiki (reject .. /
//        symlink / outside);
//   G3 — frontmatter is SERVER-AUTHORITATIVE: the on-disk frontmatter is re-attached and any
//        frontmatter the client supplied is stripped (a client cannot forge metadata);
//   G4 — sha256 OPTIMISTIC CONCURRENCY: if baseSha256 != the current file, reject as conflict;
//   G6 — explicit-pathspec git (`add -- <rel>`, NEVER `add -A`) + an append-only audit log.
// (G1, the registration gate, lives in server.js: the tool is registered only under
// ALLOW_WRITE=1 + stdio. G5 is a reserved slot — input-shape validation folded into G2/G3.)
//
// The helpers below are PURE (no side effects) so the smoke can unit-test the dangerous parts
// (the git args, the audit format, the frontmatter authority) without running git or touching
// the real wiki. Only savePage has side effects, and it runs in the smoke against a TEMP
// FIXTURE wiki, never the real one. A real `commit:true` git write is unit-tested via the arg
// builders, NOT asserted live (spec §21.4).

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolveDoc } from './wiki-stats.js';

const here = path.dirname(fileURLToPath(import.meta.url));

// The append-only audit log (gitignored). Resolved at CALL time (not module-load) so a test
// can redirect it via the AUDIT_LOG env to a temp file; else <service>/m1-write-audit.log
// (services/m1-mcp-app-dashboard/m1-write-audit.log; `*.log` is gitignored, and an explicit
// entry is added to .gitignore for clarity).
function auditLogPath() {
  return process.env.AUDIT_LOG
    ? path.resolve(process.env.AUDIT_LOG)
    : path.resolve(here, '../m1-write-audit.log');
}

// --- pure helpers (unit-testable, no side effects) ---

// sha256 hex of a UTF-8 string.
export function sha256(str) {
  return crypto.createHash('sha256').update(String(str), 'utf8').digest('hex');
}

// Split a markdown document into its leading YAML frontmatter block and the body. If `content`
// begins with a `---` line, `frontmatter` is that block THROUGH the next `---` line plus its
// trailing newline (delimiters included); else frontmatter is '' and body is the whole content.
// Pure.
export function splitFrontmatter(content) {
  const text = String(content == null ? '' : content);
  // Must start exactly with a `---` line (allow a trailing \r for CRLF tolerance).
  if (!/^---[ \t]*\r?\n/.test(text)) return { frontmatter: '', body: text };
  const nl = text.indexOf('\n');
  let i = nl + 1;
  // Scan for the closing `---` line.
  while (i < text.length) {
    const lineEnd = text.indexOf('\n', i);
    const end = lineEnd === -1 ? text.length : lineEnd;
    const line = text.slice(i, end);
    if (/^---[ \t]*\r?$/.test(line) || /^---[ \t]*$/.test(line)) {
      // Frontmatter is everything through this closing line's trailing newline.
      const through = lineEnd === -1 ? text.length : lineEnd + 1;
      return { frontmatter: text.slice(0, through), body: text.slice(through) };
    }
    if (lineEnd === -1) break;
    i = lineEnd + 1;
  }
  // No closing delimiter -> treat as no frontmatter (do not swallow the whole doc).
  return { frontmatter: '', body: text };
}

// Re-attach the ON-DISK frontmatter to the client body after stripping any frontmatter the
// client supplied. This is G3 made concrete: the server's frontmatter always wins. Pure.
export function composeContent(onDiskFrontmatter, clientBody) {
  const cleanBody = splitFrontmatter(clientBody).body;
  return String(onDiskFrontmatter || '') + cleanBody;
}

// Git args, built purely so they are reproducible by hand and unit-testable. An EXPLICIT
// PATHSPEC — `git add -- <rel>` — NEVER `git add -A` (which could stage unrelated junk / a
// vault). G6.
export function buildGitAddArgs(rel) {
  return ['add', '--', rel];
}
export function buildGitCommitArgs(message) {
  return ['commit', '-m', message];
}

// One append-only audit line — a JSON object, pure given `ts` (the actual append passes the
// real ISO timestamp). G6.
export function buildAuditEntry({ ts, ref, path: relPath, shaBefore, shaAfter, bytes, commit, committed }) {
  return JSON.stringify({ ts, ref, path: relPath, shaBefore, shaAfter, bytes, commit: !!commit, committed: !!committed }) + '\n';
}

// --- the gated writer (the only side-effecting export) ---

// savePage enforces G2 (resolve + realpathSync confine) -> G4 (sha conflict) -> G3
// (compose with the on-disk frontmatter) -> write -> audit append -> G6 (explicit-pathspec
// git on commit:true). Returns { ok:true, ref, path, bytes, sha256, committed } or
// { ok:false, error }. Never throws to the caller.
export function savePage({ wikiRoot, ref, body, baseSha256, commit = false }) {
  if (typeof ref !== 'string' || typeof body !== 'string' || typeof baseSha256 !== 'string') {
    return { ok: false, error: 'invalid input: ref, body, baseSha256 must be strings' };
  }

  // G2 — resolve via the read-only resolveDoc (charset allowlist, no `..`, must exist + be
  // contained as a string path), then realpathSync to reject a symlink whose target escapes
  // the wiki.
  const file = resolveDoc(wikiRoot, ref);
  if (!file) return { ok: false, error: `not found: no such wiki page for ref ${JSON.stringify(ref)}` };
  let realFile;
  let realRoot;
  try {
    realFile = fs.realpathSync(file);
    realRoot = fs.realpathSync(path.resolve(wikiRoot));
  } catch {
    return { ok: false, error: 'not found: could not resolve the real path' };
  }
  if (realFile !== realRoot && !realFile.startsWith(realRoot + path.sep)) {
    return { ok: false, error: 'outside wiki: the resolved path escapes the wiki (symlink?)' };
  }

  // Read the current file (using the confined real path).
  let current;
  try {
    current = fs.readFileSync(realFile, 'utf8');
  } catch {
    return { ok: false, error: 'not found: the page could not be read' };
  }
  const shaBefore = sha256(current);

  // G4 — optimistic concurrency: reject if the client's base does not match the current file.
  if (baseSha256 !== shaBefore) {
    return { ok: false, error: `conflict: the page changed since it was read (base ${baseSha256.slice(0, 12)}… != current ${shaBefore.slice(0, 12)}…)` };
  }

  // G3 — re-attach the on-disk frontmatter, discard any client-supplied frontmatter.
  const onDiskFrontmatter = splitFrontmatter(current).frontmatter;
  const newContent = composeContent(onDiskFrontmatter, body);
  const shaAfter = sha256(newContent);
  const bytes = Buffer.byteLength(newContent, 'utf8');

  // Write (the only mutation).
  try {
    fs.writeFileSync(realFile, newContent, 'utf8');
  } catch (e) {
    return { ok: false, error: `write failed: ${e && e.message ? e.message : e}` };
  }

  // Wiki-relative POSIX path (for the result + the audit), and repo-relative path (for git).
  const wikiRelPath = path.relative(realRoot, realFile).split(path.sep).join('/');
  const repoRoot = path.dirname(realRoot);
  const repoRel = path.relative(repoRoot, realFile).split(path.sep).join('/');

  // G6 — explicit-pathspec git on commit:true (NOT asserted live in the smoke; the arg
  // builders are unit-tested). Best-effort: a git failure does not corrupt the already-written
  // file; it is reported via `committed:false`.
  let committed = false;
  if (commit) {
    try {
      execFileSync('git', buildGitAddArgs(repoRel), { cwd: repoRoot, stdio: 'ignore' });
      execFileSync('git', buildGitCommitArgs(`edit(${wikiRelPath}): save via status_page_save`), { cwd: repoRoot, stdio: 'ignore' });
      committed = true;
    } catch {
      committed = false;
    }
  }

  // G6 — append-only audit (after the write; the only clock use, in the side-effecting writer).
  try {
    const ts = new Date().toISOString();
    fs.appendFileSync(
      auditLogPath(),
      buildAuditEntry({ ts, ref, path: wikiRelPath, shaBefore, shaAfter, bytes, commit, committed }),
      'utf8',
    );
  } catch {
    // An audit-append failure must not lose the write; it is non-fatal (and gitignored anyway).
  }

  return { ok: true, ref, path: wikiRelPath, bytes, sha256: shaAfter, committed };
}
