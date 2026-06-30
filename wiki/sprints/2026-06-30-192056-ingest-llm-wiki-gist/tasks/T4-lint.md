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

**Result.** DONE — **clean, no fixes required.** Ran the checks mechanically:
- **Broken links:** extracted all `[[...]]` targets and resolved them against
  `wiki/`. 13/13 real targets resolve. The 2 "BROKEN" grep hits were
  `` `[[page]]` `` (index.md, three-layer-architecture.md) and `` `[[...]]` ``
  (this file) — illustrative syntax inside backticks, documenting the link
  format, **not** real links. False positives, left as-is.
- **Orphans:** every new page has ≥2 inbound links (source 7, each concept 6,
  sprint 4, activity 2). None unreachable from the spine.
- **Stale placeholders:** index.md's Concepts/Sources/Sprints were updated in T3;
  the only remaining `(none yet)` are Skills and Projects, which are *genuinely*
  empty — correct, not stale.
- **English-only:** Hangul/CJK scan over all tracked wiki/raw/schema markdown =
  no hits.

No contradictions with the schema or raw source found.
