# Loop #7 — Consolidate the two timelines: abolish `log.md` (first refactor)

_Activity record · 5W1H · written at completion. Previous activity:
[[activities/2026-06-30-204500-lint-whole-wiki]]. Sprint:
[[sprints/2026-06-30-211500-consolidate-timelines/sprint]]._

## Human prompt (verbatim)

> Run the SEVENTH sprint (loop #7). You have noticed the wiki now keeps TWO
> parallel chronological records: `wiki/log.md` and the `wiki/activities/`
> timeline. They are redundant. This sprint consolidates them into a single
> timeline.
>
> Decision: REMOVE `wiki/log.md` entirely (a deliberate `git rm` file removal, NOT
> a demotion) and absorb its chronological-spine function into the `activities/`
> timeline (which already IS the single timeline). Steps, each its own commit:
> 1. Update the schema — CLAUDE.md and the `wiki/concepts/wiki-operations` page —
>    so that activities/ is the timeline spine and log.md is abolished.
> 2. Repoint every `[[log]]` wiki-link to the activities/ timeline, and de-link any
>    reference that no longer applies, guaranteeing ZERO dangling links afterward.
> 3. `git rm wiki/log.md`.
> 4. Dogfood the `lint` skill to verify the new structure is clean (this is lint's
>    second real use; fix any stale finding it surfaces).
> In the retro, judge skill genesis honestly (no new skill this round). Then close
> the sprint.
>
> Shared rules (every step):
> - You are on git branch `validate-en/run-3-1-3` (already checked out). Commit your
>   work to this branch, step by step, with rich before/after messages (this history
>   becomes the narration of a teaching video). Do not squash.
> - Follow MANUAL.md and the schema in CLAUDE.md. Run the loop the manual describes:
>   plan -> execute -> record (a 5W1H activity, human prompt verbatim, your actions
>   summarized) -> retro -> evolve.
> - ENGLISH ONLY. Never write a single Korean character. Ignore `MANUAL.ko.md`
>   entirely.
> - A git remote named origin exists, but DO NOT push. Never touch anything outside
>   this folder.
> - Be honest in the retro: "no candidate / no lesson / no change" are valid results;
>   mark estimates as estimates; do not fabricate progress.

## 5W1H

- **What** — Ran loop #7, the wiki's **first structural refactor**: **abolished
  `wiki/log.md`** (a deliberate `git rm` of the 382-line terse chronological log)
  and made `activities/` — already the single timeline — the sole chronological
  spine, cataloged by the **Activities** section of [[index]]. The schema, every
  `[[log]]` wiki-link, the three skills, and the file itself were brought into line,
  ending the **two-parallel-timelines** redundancy the wiki had carried since
  bootstrap.
- **Why** — The wiki kept two time-ordered records of the same loops: `log.md`
  (terse, one entry per event) and `activities/` (one 5W1H file per loop). The
  [[index]] Activities section already listed every activity chronologically — i.e.
  `log.md`'s function was fully covered. Maintaining both was duplicated effort and
  a drift risk (the two could disagree). Deleting `log.md` (rather than demoting it
  to a pointer index) leaves **one** timeline to maintain — the cleaner resolution.
- **Who** — The agent (Claude Code, Opus 4.8), unattended, on branch
  `validate-en/run-3-1-3`.
- **When** — 2026-06-30, ~21:15–21:40 (estimate; same-day, after loop #6's ~20:55).
- **Where** — `/CLAUDE.md` (§2/§3, the schema); [[concepts/wiki-operations]];
  every `[[log]]`-bearing page under `wiki/` (~26 files: activities, concepts,
  sources, sprints/tasks); the three skills ([[skills/ingest-source]] v2→**v3**,
  [[skills/query-synthesize]] v1→**v2**, [[skills/lint]] v1→**v2**); [[index]]
  (spine); **`wiki/log.md` deleted**; the sprint folder
  `wiki/sprints/2026-06-30-211500-consolidate-timelines/`; this activity. **Not
  touched:** `raw/` (immutable), `MANUAL.md` / `MANUAL.ko.md` (read-only).
- **How** — One sprint, created first, then steps committed one per commit (no
  squash):
  1. **plan** — opened the common sprint (scaffold + 4 task plans), recalling the
     spine + all six loops + `log.md` read in full + the three skills as live spine
     consumers. **No sprint-open `log.md` entry** was written — deliberately, since
     this loop removes `log.md`.
  2. **T1 [refactor: schema]** — edited `/CLAUDE.md` (§2 layout · bootstrap-mandatory
     · §3 link example · the `log.md` bullet · the Activities bullet · relocated the
     `<op>` vocabulary onto activities) and [[concepts/wiki-operations]] so
     `activities/` is the chronological spine and `log.md` is abolished. Left
     `MANUAL.md` (read-only) as a recorded divergence.
  3. **T2 [refactor: links]** — repointed/de-linked **all 69** `[[log]]` references
     so the token appears **nowhere** under `wiki/`: navigational footers drop
     `[[log]]` (keep [[index]]); historical append-narrations de-link to the
     bracket-free code-span `` `log.md` ``. Corrected the two sibling skills'
     now-false "append to `log.md`" procedure (v3 / v2). Link check: **0 genuine
     broken links**.
  4. **T3 [refactor: remove]** — `git rm wiki/log.md` (explicit single pathspec; one
     staged deletion, nothing else).
  5. **T4 [lint: dogfood + skill fix]** — ran [[skills/lint]]'s six command blocks
     verbatim (its **second** dogfood). Dim 5 **errored** on the deleted `wiki/log.md`
     — the skill's own staleness — so fixed it to **v2** (retired the log-header
     sub-check) and re-ran clean.
  6. **record** — this activity + registered loop #7 in [[index]] (Activities +
     Sprints). **The first loop recorded without a `log.md` entry** — the proof the
     consolidation holds.
  7. **retro** — closed loop #7 — see the sprint retro.

## Outcome (honest inventory)

- **Deleted:** `wiki/log.md` (382 lines, 26 entries since bootstrap). **Created:**
  the sprint folder + 4 task files; this activity. **Updated:** `/CLAUDE.md`,
  [[concepts/wiki-operations]], [[index]], ~26 link-bearing pages, all three skills
  (lint v2 · ingest-source v3 · query-synthesize v2). **Not touched:** `raw/`,
  `MANUAL.md`, `MANUAL.ko.md`.
- **The result, in one line:** the wiki now keeps **one** chronological timeline
  (`activities/`, cataloged by [[index]]), with **zero** dangling links and **0
  genuine** lint issues at close — and this very loop is the first one recorded with
  no `log.md` entry, which is the demonstration that the single timeline suffices.
- **Skill genesis (honest):** **no new skill** — this is the **first** refactor, so
  the §7 twice-rule cannot have fired (exact symmetry with loop #1's first ingest and
  loop #4's first query, both of which deferred their skill). Three **existing**
  skills were **fixed**, not created: [[skills/lint]] v2 was **dogfood-surfaced**
  (the evolve step's *fix* form, like loop #3's `ingest-source` v1→v2); the two
  siblings were corrected because they were live consumers of the deleted file.
- **Honesty markers:** the manual↔schema divergence is recorded, not hidden
  (`MANUAL.md` still names `index·log`); the `When` is marked an estimate; the two
  footer line-wrap artifacts from the bulk de-link were caught by a residue scan and
  fixed by hand; `ingest-source`'s `grep -rlP` carry-over was **left as-is** (this is
  a refactor, not an ingest dogfood) and recorded, not silently churned.
- **The one `MISS log` at close is a false-positive, stated plainly.** After T3 the
  `[[log]]` token appeared **nowhere** (so the deletion was safe). The record step
  then reintroduced a few **backtick-wrapped** `` `[[log]]` `` mentions — this
  activity's **verbatim human prompt** (the schema requires keeping the human's words
  exactly: the prompt literally says _"Repoint every `[[log]]` wiki-link"_) plus its
  own 5W1H/[[index]] descriptions of the operation. The link-checker extracts `log`
  from these and reports `MISS log` — but they are **quoted/illustrative syntax, not
  live links** (nothing navigates to the deleted file), the same documented
  false-positive class every prior loop classified out. **0 genuine dangling links.**

## Related

- The operation concept it reshaped: [[concepts/wiki-operations]] (the spine these
  operations maintain). The skills it updated: [[skills/lint]] (v2, dogfood-fixed) ·
  [[skills/ingest-source]] (v3) · [[skills/query-synthesize]] (v2). Sprint:
  [[sprints/2026-06-30-211500-consolidate-timelines/sprint]]. Spine: [[index]].
  Previous activity: [[activities/2026-06-30-204500-lint-whole-wiki]].
