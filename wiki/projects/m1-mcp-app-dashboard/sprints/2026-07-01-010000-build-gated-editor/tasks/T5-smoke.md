# T5 [smoke] — gate negatives + lossless round-trip against a TEMP fixture wiki

**Op:** build. **Writes NEVER touch the real wiki or this repo — a temp fixture only.**

## Do

Extend `services/m1-mcp-app-dashboard/test/smoke.mjs`. Build a **temp fixture wiki**
(`fs.mkdtempSync`) with: a page **with** frontmatter (e.g. `skills/demo/SKILL.md`), a page
**without** (e.g. `concepts/fixture.md`), and a **symlink** `concepts/escape.md` →
a file **outside** the fixture. Then assert (all measured, never hard-coded):

- **(a) OFF (G1).** Spawn the server with the fixture root and **no** `ALLOW_WRITE`:
  `tools/list` has the **4** read tools, **no** `status_page_save` (read-only default).
- **(b) ON (G1).** Spawn with `ALLOW_WRITE=1`: `tools/list` has **5** tools incl.
  `status_page_save` (plain, no `_meta.ui`).
- **(c) conflict (G4).** Save `concepts/fixture` with a **wrong** `baseSha256` ⇒ `isError`;
  the file on disk is **unchanged** (byte-identical).
- **(d) path (G2).** Save an **unknown** ref, a **traversal** ref (`a/../../CLAUDE`), and the
  **symlink-escape** ref (`concepts/escape`) ⇒ each `isError`; the escape target is untouched.
- **(e) G3 authority.** Save `skills/demo` (has frontmatter) with a body carrying **forged**
  frontmatter (`---\nname: HACKED\n---\n# New`) + the correct sha ⇒ success, but the on-disk
  frontmatter (`name: demo`) is **re-attached** and `HACKED` is **absent**.
- **(f) lossless round-trip.** Save `concepts/fixture`'s **own** body back with its correct
  sha ⇒ success; the file is **byte-identical** to before; the returned `sha256` matches a
  re-hash.
- **(g) concurrency follow-through.** A real edit ⇒ a **new** sha; re-saving with the **old**
  sha now ⇒ conflict; re-saving with the new sha ⇒ success.
- **(h) unit-test git/audit.** `buildGitAddArgs(rel)` deep-equals `['add','--',rel]` (never
  `-A`), `buildGitCommitArgs(msg)` = `['commit','-m',msg]`; `buildAuditEntry` is a pure JSON
  line; the **audit log** got an appended line after a save. (A real `commit:true` git write
  is **not** asserted live — honest boundary.)
- **(i) regression.** Every prior assertion (the 4 read tools, charts, category, doc, `--http`,
  bundle) still passes against the **real** wiki.

Run the `verify_command`; **report the real `smoke PASS N/N`** (literal output, exit 0).

## Verify (PASS/FAIL)

- [ ] The write tests run against a **temp fixture** (`mkdtempSync`) — the real wiki is
      **byte-identical** after the smoke; no live `commit:true`.
- [ ] Every gate negative fires (off / conflict / path incl. symlink / G3 / round-trip).
- [ ] `smoke PASS N/N`, two numbers equal, exit 0 — the reported `N` is literal. English only.
