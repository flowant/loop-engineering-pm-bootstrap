# T2 — Repoint / de-link every `[[log]]` reference (zero dangling)

_Task of [[sprints/2026-06-30-211500-consolidate-timelines/sprint]] (loop #7).
Op: **refactor** (links). Commit 2._

## Objective

Remove **every** `[[log]]` wiki-link from `wiki/` so that when T3 deletes
`log.md`, **zero** links dangle. Also correct the `log.md` *prose* in the living
docs that consumed it (the two sibling skills' "append to `log.md`" procedure),
since those references "no longer apply."

## The rule (applied per occurrence)

- **Navigational spine footers / pointers** (`Spine: [[index]] · [[log]]`,
  `[[index]] · [[log]].`) — these point at the spine for navigation. **Drop**
  `[[log]]`, keep `[[index]]`. The spine is now single-file `index.md`, whose
  **Activities** section is the chronological timeline. Applies in living **and**
  historical files (a footer is navigation; it should point at the current spine).
- **Historical prose** that narrates a past append ("appended the `query` entry to
  `[[log]]`", "`[[log]]` gained the first `query` op entry") — **de-link**
  `[[log]]` → the plain code-span `` `log.md` ``. This keeps the statement true (we
  *did* append to `log.md`, now abolished) and matches the `` `log.md` `` code-span
  mentions already in those same files.
- **[[index]] itself** — line 5 "see [[log]]" → "see the **Activities** timeline
  below"; the Meta `- [[log]] — …` bullet → removed (Activities section *is* the
  timeline); add a one-line note that `log.md` was abolished in loop #7.
- **Living-doc `log.md` prose** in [[skills/ingest-source]] and
  [[skills/query-synthesize]] (Inputs/Outputs/Procedure/Verification "append to
  `log.md`") → corrected to the new model (record in the activity + [[index]]; no
  `log.md`), with a one-line changelog + version bump (honest: the procedure changed).
- **[[skills/lint]]** — only its footer `[[log]]` link is dropped **here**; its
  *functional* `log.md` dependency (dim 5 command, Inputs/Outputs/Verification) is
  fixed in **T4**, where the dogfood surfaces it (v1→v2).
- **Do NOT edit** `raw/`, `MANUAL.md`, `MANUAL.ko.md`, `_validation/` (immutable /
  read-only / out-of-scope).

## Output

`grep -rn '\[\[log\]\]' wiki` returns **nothing**. The sibling skills no longer
instruct writing to `log.md`. No content lost; every historical statement still
readable (now naming `` `log.md` `` as an abolished file).

## Verification (PASS/FAIL)

- [ ] **Zero** `[[log]]` wiki-links anywhere under `wiki/` (grep is empty). → else FAIL.
- [ ] Every footer that read `Spine: [[index]] · [[log]]` now reads `Spine: [[index]]`.
- [ ] Historical append-narrations read truthfully as `` `log.md` `` (de-linked,
      not silently deleted).
- [ ] [[skills/ingest-source]] and [[skills/query-synthesize]] no longer tell the
      record step to write `log.md`; their version + changelog reflect the change.
- [ ] `raw/`, `MANUAL*.md`, `_validation/` untouched. → else FAIL.
