// Pure, read-only data layer over the LLM wiki (see ../../../wiki and the project
// spec at wiki/projects/m1-mcp-app-dashboard/spec.md §3.1/§4).
//
// Every export is a PURE function of the wiki files at read time:
//   - deterministic — no Date, no Math.random, no network, no LLM;
//   - read-only — only directory listings and existence checks, never a write.
// So two calls on an unchanged wiki return byte-identical results, which is what
// lets the smoke test assert the output by equivalence against an independent
// re-count.

import fs from 'node:fs';
import path from 'node:path';

// An activity file is named YYYY-MM-DD-HHMMSS-<slug>.md (schema §3).
const ACTIVITY_RE = /^\d{4}-\d{2}-\d{2}-\d{6}-.+\.md$/;

// The activity *id* is the filename without ".md". For UNTRUSTED input (status_item,
// spec §8) we require a stricter kebab id than the on-disk filter: it forbids '/', '\',
// and '..', so a traversal id is rejected before any filesystem access. The slug part
// of every real activity filename is lowercase kebab-case, so this never excludes a
// genuine activity.
const ACTIVITY_ID_RE = /^\d{4}-\d{2}-\d{2}-\d{6}-[a-z0-9-]+$/;

function safeReaddir(dir) {
  try {
    return fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return []; // missing folder -> count 0, never throw
  }
}

// The first Markdown H1 ("# ...") in `text`, trimmed; '' if there is none. Pure.
function headingOf(text) {
  for (const line of text.split('\n')) {
    const m = /^#\s+(.+?)\s*$/.exec(line);
    if (m) return m[1];
  }
  return '';
}

// Same, read from a file path; '' if the file is unreadable. Pure read-only.
function firstHeading(file) {
  try {
    return headingOf(fs.readFileSync(file, 'utf8'));
  } catch {
    return '';
  }
}

// activities = entries directly in wiki/activities/ matching the activity pattern
// (so a stray README.md in that folder would not be counted).
export function countActivities(wikiRoot) {
  return safeReaddir(path.join(wikiRoot, 'activities'))
    .filter((e) => e.isFile() && ACTIVITY_RE.test(e.name))
    .length;
}

// *.md files directly under a wiki subfolder (no recursion, directories excluded).
function countMarkdownFiles(wikiRoot, sub) {
  return safeReaddir(path.join(wikiRoot, sub))
    .filter((e) => e.isFile() && e.name.endsWith('.md'))
    .length;
}

export function countConcepts(wikiRoot) {
  return countMarkdownFiles(wikiRoot, 'concepts');
}

export function countSources(wikiRoot) {
  return countMarkdownFiles(wikiRoot, 'sources');
}

// skills = immediate subdirectories of wiki/skills/ that contain a SKILL.md.
// Skills live at <name>/SKILL.md, not <name>.md; symlinked skill dirs count, so we
// statSync (which follows the link) to classify the entry.
export function countSkills(wikiRoot) {
  const skillsDir = path.join(wikiRoot, 'skills');
  return safeReaddir(skillsDir).filter((e) => {
    const entry = path.join(skillsDir, e.name);
    let isDir = e.isDirectory();
    if (e.isSymbolicLink()) {
      try { isDir = fs.statSync(entry).isDirectory(); } catch { isDir = false; }
    }
    return isDir && fs.existsSync(path.join(entry, 'SKILL.md'));
  }).length;
}

// Collect every file named `name` under `root`, recursing REAL directories only
// (symlinks are not traversed -> no cycles).
function collectFiles(root, name, acc) {
  for (const e of safeReaddir(root)) {
    const p = path.join(root, e.name);
    if (e.isDirectory()) collectFiles(p, name, acc); // real dirs only; skip symlinks
    else if (e.isFile() && e.name === name) acc.push(p);
  }
  return acc;
}

// sprints = every sprint.md anywhere under wiki/ (common AND per-project).
export function countSprints(wikiRoot) {
  return collectFiles(wikiRoot, 'sprint.md', []).length;
}

// The full counts object — the data contract (spec.md §3.1).
export function computeStats(wikiRoot) {
  return {
    activities: countActivities(wikiRoot),
    concepts: countConcepts(wikiRoot),
    sources: countSources(wikiRoot),
    skills: countSkills(wikiRoot),
    sprints: countSprints(wikiRoot),
  };
}

// listActivities = the activity timeline as structured entries (spec.md §7.1), sorted
// by `id` ASCENDING. Because the filename is zero-padded YYYY-MM-DD-HHMMSS, lexical sort
// IS chronological order (newest entry last). The members are exactly the files
// countActivities() counts, so `listActivities(r).length === countActivities(r)`. Pure.
export function listActivities(wikiRoot) {
  const dir = path.join(wikiRoot, 'activities');
  return safeReaddir(dir)
    .filter((e) => e.isFile() && ACTIVITY_RE.test(e.name))
    .map((e) => e.name)
    .sort()
    .map((name) => {
      const id = name.slice(0, -3); // drop ".md"
      const m = /^(\d{4}-\d{2}-\d{2})-(\d{6})-(.+)$/.exec(id);
      return {
        id,
        date: m ? m[1] : '',
        time: m ? m[2] : '',
        slug: m ? m[3] : '',
        title: firstHeading(path.join(dir, name)),
      };
    });
}

// readActivity = open ONE activity by id (spec.md §8). Returns
// { id, title, bytes, lines, content } or null. PATH-CONFINED: a non-kebab / traversal
// id is rejected before touching the filesystem (ACTIVITY_ID_RE), and the resolved
// path's directory must be exactly wiki/activities/ (the belt-and-suspenders backstop).
// Read-only.
export function readActivity(wikiRoot, id) {
  if (typeof id !== 'string' || !ACTIVITY_ID_RE.test(id)) return null;
  const dir = path.resolve(wikiRoot, 'activities');
  const file = path.resolve(dir, `${id}.md`);
  if (path.dirname(file) !== dir) return null; // containment backstop
  let content;
  try {
    content = fs.readFileSync(file, 'utf8');
  } catch {
    return null; // no such activity
  }
  return {
    id,
    title: headingOf(content),
    bytes: Buffer.byteLength(content, 'utf8'),
    lines: content.split('\n').length,
    content,
  };
}

// The model the --http view and /api/status render from (spec.md §9): counts +
// timeline. A pure function of the wiki files — no clock, no random.
export function buildModel(wikiRoot) {
  return {
    stats: computeStats(wikiRoot),
    activities: listActivities(wikiRoot),
  };
}

// --- loop #12: open ANY wiki doc by a ref (spec.md §15.2) ---
// resolveDoc/getDoc are NEW; everything above (computeStats / listActivities /
// readActivity / buildModel) is UNCHANGED. Both are pure read-only.

// A ref is a path relative to wiki/ with the .md omitted (the [[wikilink]] shape, e.g.
// `index`, `concepts/llm-wiki`, `skills/lint`, `activities/<id>`). UNTRUSTED input is
// confined: the charset allowlist forbids '/', '\', backtick, space, NUL at the leading
// position and bans any '..'/empty segment, so traversal is rejected before any fs access;
// the resolved path must then be contained in wiki/ (the belt-and-suspenders backstop).
const DOC_REF_RE = /^[A-Za-z0-9][A-Za-z0-9._/-]*$/;

export function resolveDoc(wikiRoot, ref) {
  if (typeof ref !== 'string' || !DOC_REF_RE.test(ref)) return null;
  if (ref.split('/').some((seg) => seg === '..' || seg === '')) return null;
  const root = path.resolve(wikiRoot);
  // Try <ref>.md, then <ref>/SKILL.md (a skill page lives at <name>/SKILL.md, not <name>.md).
  for (const rel of [`${ref}.md`, path.join(ref, 'SKILL.md')]) {
    const file = path.resolve(root, rel);
    if (!file.startsWith(root + path.sep)) continue; // containment backstop
    try {
      if (fs.statSync(file).isFile()) return file;
    } catch {
      // not there — try the next candidate
    }
  }
  return null;
}

// getDoc = resolveDoc + read -> { ref, path, stem, title, bytes, lines, content } | null.
// `path` is the wiki-relative POSIX path; `stem` is the doc's logical name (last ref
// segment). Pure read-only.
export function getDoc(wikiRoot, ref) {
  const file = resolveDoc(wikiRoot, ref);
  if (!file) return null;
  let content;
  try {
    content = fs.readFileSync(file, 'utf8');
  } catch {
    return null;
  }
  const root = path.resolve(wikiRoot);
  return {
    ref,
    path: path.relative(root, file).split(path.sep).join('/'),
    stem: ref.split('/').pop(),
    title: headingOf(content),
    bytes: Buffer.byteLength(content, 'utf8'),
    lines: content.split('\n').length,
    content,
  };
}
