# T1 [spec] — extend spec.md with §21 (gated write) + §22 (verify_command)

**Op:** build (spec-first, schema §9). **Before any code.**

## Do

Extend [[projects/m1-mcp-app-dashboard/spec]] with the loop-#15 delta, committed **before**
the code it governs (provable from `git log`):

- **§21.1 — the `status_page_save` contract + the deny-by-default gate family.** Input
  `{ ref, body, baseSha256, commit? }`; result on success `{ ref, path, bytes, sha256,
  committed }`; in-band `isError` on any rejection. The gate:
  - **G1** registered only under `ALLOW_WRITE=1` + stdio (absent otherwise — read-only default);
  - **G2** resolve `ref` + `realpathSync` confine inside the wiki (reject `..` / symlink / outside);
  - **G3** frontmatter server-authoritative (on-disk frontmatter re-attached; client forgery ignored);
  - **G4** `baseSha256` optimistic concurrency (mismatch ⇒ conflict);
  - **G6** explicit-pathspec git (`add -- <rel>`, never `-A`) + an append-only audit log (gitignored).
- **§21.2 — the pure writer helpers** (`sha256`, `splitFrontmatter`, `composeContent`,
  `buildGitAddArgs`, `buildGitCommitArgs`, `buildAuditEntry`): exact rule per helper, so each
  is unit-testable and the git args are reproducible by hand.
- **§21.3 — the client editor** (browser-only, user-verified): a `canWrite` probe (a save
  with a bogus `baseSha256` ⇒ a conflict `isError`, not unknown-tool ⇒ writability), an
  in-place textarea, a **debounced live preview** (reuse md-render), a **dirty guard**, and
  **reload-after-save** (re-fetch the doc, refresh its sha).
- **§21.4 — the honest boundary:** the smoke proves the server-side gate against a **temp
  fixture wiki**; a real `commit:true` git write is **unit-tested** (the git arg builders +
  audit), **not** asserted live; the host rendering/editing is **user-verified** (set
  `"env":{"ALLOW_WRITE":"1"}`, rebuild, restart).
- **§22 — the extended `verify_command`:** the gate negatives (OFF ⇒ 0 write tools; conflict;
  path incl. symlink-escape; G3 authority; lossless round-trip; new/old-sha), the unit-tested
  git args + audit, and all prior regression — against a temp fixture (writes never touch the
  real wiki or this repo).
- Update **§1** (the surface table / history note) to mention the gated editor + 5 tools.

## Verify (PASS/FAIL)

- [ ] §21–§22 present with an **exact rule per field/helper** + the gate family G1·G2·G3·G4·G6.
- [ ] The spec commit **precedes** the `services/` code commits in `git log`.
- [ ] English only.
