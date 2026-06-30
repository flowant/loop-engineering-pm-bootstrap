# T2 [build: writer] — src/save.js, the SOLE writer (pure helpers + gated savePage)

**Op:** build. **The read-only `wiki-stats.js` stays UNCHANGED.**

## Do

Create `services/m1-mcp-app-dashboard/src/save.js` — the **only** module in the product that
writes. It exports:

- **Pure helpers** (unit-testable, no side effects):
  - `sha256(str)` → hex digest (`node:crypto`).
  - `splitFrontmatter(content)` → `{ frontmatter, body }` — the leading `---\n…\n---\n` block
    (delimiters + trailing newline included) or `''` if none.
  - `composeContent(onDiskFrontmatter, clientBody)` → re-attach the on-disk frontmatter to the
    client body **after stripping any frontmatter the client supplied** (G3 server authority).
  - `buildGitAddArgs(rel)` → `['add', '--', rel]` (explicit pathspec, **never** `-A`).
  - `buildGitCommitArgs(message)` → `['commit', '-m', message]`.
  - `buildAuditEntry({ ts, ref, path, shaBefore, shaAfter, bytes, commit, committed })` → a
    single append-only JSON line (pure given `ts`).
- **The gated writer** `savePage({ wikiRoot, ref, body, baseSha256, commit })` →
  `{ ok, ... } | { ok:false, error }`:
  - **G2** — resolve `ref` (reuse the read-only `resolveDoc` charset/`..` confine) to an
    **existing** file, then `realpathSync` it and assert the real path is **inside** the wiki
    real path (rejects a symlink escaping the wiki). Unknown/traversal/outside ⇒ reject.
  - **G4** — read the current file, `sha256` it; if `baseSha256 !== current` ⇒ **conflict**.
  - **G3** — `composeContent(splitFrontmatter(current).frontmatter, body)` ⇒ new content.
  - Write the file (`fs.writeFileSync`), append a `buildAuditEntry` line to the audit log
    (`AUDIT_LOG` env, default `<service>/m1-write-audit.log`, gitignored).
  - **G6** — on `commit:true`, `execFileSync('git', buildGitAddArgs(rel))` then
    `execFileSync('git', buildGitCommitArgs(msg))` from the repo root. Return `committed`.
  - Return `{ ok:true, ref, path, bytes, sha256: shaAfter, committed }`.

## Verify (PASS/FAIL)

- [ ] `wiki-stats.js` is **byte-identical** (`git diff` empty over it) — the read-only layer
      stays read-only.
- [ ] A `node` probe against a **temp fixture wiki** (`fs.mkdtempSync`): a lossless
      round-trip is byte-identical; a wrong sha ⇒ conflict; an unknown/traversal/symlink-escape
      ref ⇒ reject; a forged-frontmatter body ⇒ on-disk frontmatter re-attached; the git arg
      builders deep-equal `['add','--',rel]` / `['commit','-m',msg]` (never `-A`).
- [ ] No `Date`/`Math.random` leaks into the **read-only** layer; `save.js` may use the clock
      only for the audit `ts` (a side-effecting writer, not the pure layer). English only.
