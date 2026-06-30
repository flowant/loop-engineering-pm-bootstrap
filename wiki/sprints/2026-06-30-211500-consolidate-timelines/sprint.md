# Sprint — Consolidate the two chronological timelines: abolish `log.md` (loop #7)

_Common sprint · `sprints/2026-06-30-211500-consolidate-timelines/`. Seventh
operating loop. Op kind: **refactor** — the **first structural refactor** of the
wiki itself (loops #1–#3 were `ingest`, #4–#5 `query`, #6 `lint`; all six added
or checked content, none changed the wiki's shape). The wiki has been keeping
**two parallel chronological records** — `wiki/log.md` (a terse append-only log)
and the `wiki/activities/` timeline (one 5W1H file per loop). They are redundant:
both are time-ordered records of the same loops. This loop **removes that
redundancy by abolishing `log.md` entirely** and letting `activities/` (which
already **is** the single timeline, schema §4 / MANUAL §2.2) carry the
chronological-spine function alone, indexed by the **Activities** section of
[[index]]._

## Goal

**Consolidate the two timelines into one by deleting `wiki/log.md`** — a
deliberate `git rm` **file removal**, not a demotion or a rename. Four steps,
each its own commit, in order:

1. **Update the schema** so `activities/` is the timeline spine and `log.md` is
   abolished: edit `/CLAUDE.md` (§2 layout · §2 bootstrap-mandatory list · §3
   wiki-link example · §3 `log.md` bullet · §3 Activities bullet · the `<op>`
   vocabulary now carried by activities, not log headers) and the
   [[concepts/wiki-operations]] page (its "the spine these operations maintain"
   section + the `<op>`-logging line + footer). The read-only `MANUAL.md` still
   names `index·log` as the spine — recorded as a **manual↔schema divergence**,
   not edited (the schema is the legitimate home for a repo decision).

2. **Repoint / de-link every wiki-link to `log.md`**, guaranteeing **ZERO** dangling
   wiki-links after `log.md` is gone. Rule: **navigational spine footers** drop
   the `log.md` link and keep `[[index]]` (the spine is now single-file `index.md`, whose
   **Activities** section is the timeline); **historical prose** that narrates an
   append to the log is **de-linked** to the plain code-span `` `log.md` `` (it
   names the now-abolished file truthfully, and matches the `` `log.md` `` mentions
   already present in those same historical files). Consumers of the deleted file
   in the two sibling skills ([[skills/ingest-source]], [[skills/query-synthesize]])
   have their now-false "append to `log.md`" procedure prose corrected too —
   "de-link any reference that no longer applies."

3. **`git rm wiki/log.md`** — the deliberate deletion, with an explicit pathspec
   (touch nothing else).

4. **Dogfood the [[skills/lint]] skill** to verify the new structure is clean —
   its **second real use** (loop #6's dogfood was the first). The skill still
   references `log.md` (its dimension 5 greps `wiki/log.md`; Inputs/Outputs/
   Verification name it), so the dogfood is expected to **surface its own
   staleness** — fix the skill to **v2** (the evolve step's *fix* form, exactly
   like loop #3's `ingest-source` v1→v2 dogfood-fix), then re-run clean.

Then **record** a 5W1H activity (human prompt verbatim, actions summarized) — the
**first loop recorded without a `log.md` entry**, which is itself the proof the
consolidation works — and a **retro** that judges skill genesis honestly (no new
skill is minted this loop) and accounts for the manual gap.

## Context (recall)

Recall scanned the spine ([[index]] + the `activities/` timeline) + all six prior
loops + `log.md` itself (read in full before deciding to remove it) + the three
skills (which are the live consumers of the spine):

- **The arc so far:** bootstrap → loops #1–#3 ingest (3 sources, first skill
  [[skills/ingest-source]], dogfooded → v2) → loops #4–#5 query (2 concepts,
  second skill [[skills/query-synthesize]]) → loop #6 first standalone lint +
  third skill [[skills/lint]] (operator-instructed path). The wiki holds **3
  sources · 7 concepts · 3 skills · 7 activities · 6 sprints**, lint-clean.
- **The redundancy this loop removes was visible from the start.** Since
  bootstrap the wiki has maintained `log.md` (terse, one entry per event) *and*
  `activities/` (one 5W1H file per loop) as parallel time-ordered records. The
  [[index]] **Activities** section already lists every activity chronologically
  with a one-line summary — i.e. it already **is** a catalog of the timeline. So
  `log.md`'s terse-chronological function is fully covered by (Activities section
  of [[index]]) + (the prev-link chain between activity files). `log.md` is the
  redundant copy; `activities/` is the one that also holds the detail.
- **Why delete, not demote.** A demotion (e.g. shrinking `log.md` to a pointer
  index) would keep two files to maintain. The decision is the cleaner one:
  **one timeline**, owned by `activities/` and indexed by [[index]]. The honest
  cost is that ~69 `log.md` wiki-links and a set of `log.md` prose mentions must
  be repointed/de-linked first (step 2) so the deletion (step 3) leaves zero
  dangling links.
- **The lint skill is a live consumer of `log.md`** ([[skills/lint]] dim 5 greps
  `wiki/log.md`; Inputs/Outputs/Verification name it). Deleting the file makes that
  command error — which is exactly what step 4's dogfood is built to catch and fix
  (v1→v2). This mirrors loop #3, where dogfooding `ingest-source` surfaced a real
  checker bug.

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. No external fetch, no agent
  fan-out — a schema edit, a wide but mechanical link repoint across ~26 files,
  one `git rm`, one dogfood + a skill fix, one activity, spine edits, one retro.
  Volume is moderate (the repoint touches many files) but each edit is small.
- **Termination:** goal met = (1) schema + [[concepts/wiki-operations]] updated so
  `activities/` is the chronological spine and `log.md` is abolished; (2) **zero**
  `log.md` wiki-links remain anywhere in `wiki/` (verified by grep) so step 3
  leaves zero dangling links; (3) `wiki/log.md` removed via `git rm`; (4) the lint
  skill dogfooded on the new structure, its surfaced `log.md` staleness **fixed to
  v2** and re-run clean; spine updated; 5W1H activity recorded **without a `log.md`
  entry**; retro written with honest skill-genesis judgment and the manual gap
  recorded.
- **Re-run safety:** checkpoint below; every task is an idempotent file write
  except the one-shot `git rm` (step 3), which is naturally idempotent (the file is
  either tracked-and-removed or already gone).

## Checkpoint

- [ ] Plan — sprint scaffold (this file + `tasks/`) created. **No `log.md`
      entry** (this loop abolishes it); the loop is recorded in the activity +
      [[index]] only.
- [ ] T1 — update the schema (`/CLAUDE.md` + [[concepts/wiki-operations]]):
      `activities/` becomes the chronological spine, `log.md` abolished. [refactor: schema]
- [ ] T2 — repoint/de-link every `log.md` wiki-link → **0 `log.md` links
      remain**; sibling-skill `log.md` prose corrected. [refactor: links]
- [ ] T3 — `git rm wiki/log.md` (explicit pathspec). [refactor: remove]
- [ ] T4 — dogfood [[skills/lint]] on the new structure; fix the surfaced `log.md`
      staleness → **v2**; re-run clean. [lint: dogfood + skill fix]
- [ ] Record — 5W1H activity (no `log.md` entry) + register loop #7 in [[index]].
- [ ] Retro — close loop #7; honest skill-genesis judgment (no new skill);
      manual↔schema divergence recorded.

## Task index

- [[sprints/2026-06-30-211500-consolidate-timelines/tasks/T1-update-schema]]
- [[sprints/2026-06-30-211500-consolidate-timelines/tasks/T2-repoint-and-delink]]
- [[sprints/2026-06-30-211500-consolidate-timelines/tasks/T3-remove-log]]
- [[sprints/2026-06-30-211500-consolidate-timelines/tasks/T4-dogfood-lint]]

## Log

_(filled as tasks complete; newest at the bottom)_

- Plan done — sprint scaffold created; recall captured (spine + all six loops +
  `log.md` read in full + the three skills as live spine consumers). This loop is
  the **first structural refactor**: it abolishes the redundant `log.md` and makes
  `activities/` the sole chronological timeline. **No sprint-open `log.md` entry
  was written** — deliberately, because this loop removes `log.md`; the loop is
  recorded in the activity and [[index]] instead. That absence is the first piece
  of evidence the consolidation works.

## Result

_(filled at retro.)_

## Retro

_(filled at sprint end.)_
