# T4 — Pre-emptive lint

**Goal.** Health-check the wiki after the ingest, per the source's "lint"
operation: contradictions, stale claims, orphan pages, missing/broken
cross-references.

**Plan / checklist.**
- **Broken wiki-links** — every `[[...]]` resolves to an existing page under
  `wiki/` (or the spine). Grep all links; verify targets exist.
- **Orphans** — every new page is reachable from the spine (index/log) and/or
  another page.
- **Contradictions / stale claims** — new pages agree with the schema and the
  raw source; no placeholder ("none yet") left that is now false.
- **Bidirectional links** — source ↔ concepts ↔ schema cross-links are present.

Record findings (even "clean") in the task result, the sprint log, and `log.md`.

**Output.** Lint findings recorded; fixes applied if any.

**Result.** _(filled on completion.)_
