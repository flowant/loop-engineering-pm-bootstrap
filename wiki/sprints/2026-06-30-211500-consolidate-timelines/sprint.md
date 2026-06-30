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

- [x] Plan — sprint scaffold created. **No `log.md` entry** (this loop abolishes
      it); the loop is recorded in the activity + [[index]] only. [3dc7d0b]
- [x] T1 — schema updated (`/CLAUDE.md` + [[concepts/wiki-operations]]):
      `activities/` is now the chronological spine, `log.md` abolished. [refactor: schema · 3196fcb]
- [x] T2 — repointed/de-linked **all 69** `[[log]]` references → **0 live `[[log]]`
      links remain**; sibling skills corrected (ingest-source→v3, query-synthesize→v2).
      0 genuine broken links. [refactor: links · 8f6cf54]
- [x] T3 — `git rm wiki/log.md` (382 lines; explicit pathspec, one staged deletion). [refactor: remove · 001f52c]
- [x] T4 — dogfooded [[skills/lint]] on the new structure; dim 5 **surfaced** its own
      `log.md` dependency → **fixed to v2**; re-ran clean. [lint: dogfood + skill fix · 4347498]
- [x] Record — 5W1H activity [[activities/2026-06-30-213000-refactor-abolish-log]]
      (no `log.md` entry) + loop #7 registered in [[index]]. [dcbd91e]
- [x] Retro — loop #7 closed; no new skill (honest); manual↔schema divergence recorded.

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
- T1 done [refactor: schema] — edited `/CLAUDE.md` (§2 layout · bootstrap-mandatory ·
  §3 link example · deleted the `log.md` bullet · rewrote the Activities bullet ·
  relocated the `<op>` vocabulary onto activities) and [[concepts/wiki-operations]]
  (the "spine these operations maintain" section · the `<op>`-recording line ·
  footer). `activities/` is now named the single chronological spine; `log.md`
  abolished in the configuration layer. `MANUAL.md` (read-only) left as a recorded
  divergence. Task: [[sprints/2026-06-30-211500-consolidate-timelines/tasks/T1-update-schema]].
- T2 done [refactor: links] — repointed/de-linked **all 69** `[[log]]` wiki-links so
  the token survives only as backtick-wrapped illustrative text: navigational footers
  **drop** `[[log]]` (keep [[index]]); historical append-narrations **de-link** to the
  bracket-free code-span `` `log.md` ``. Caught & hand-fixed **3** line-wrap residue
  artifacts the bulk script left. Corrected the two sibling skills' now-false "append
  to `log.md`" procedure (**ingest-source v2→v3**, **query-synthesize v1→v2**) — they
  were live consumers of the deleted file. Link check: **0 genuine broken links**, no
  `MISS log`. Task: [[sprints/2026-06-30-211500-consolidate-timelines/tasks/T2-repoint-and-delink]].
- T3 done [refactor: remove] — `git rm wiki/log.md` (382 lines, 26 entries). Explicit
  single pathspec; exactly one staged change (`deleted: wiki/log.md`), nothing else
  (no `.obsidian`, no `git add -A`). Safe because T2 left zero `[[log]]` links. Task:
  [[sprints/2026-06-30-211500-consolidate-timelines/tasks/T3-remove-log]].
- T4 done [lint: dogfood + skill fix] — **PASS.** Ran [[skills/lint]]'s six command
  blocks verbatim (its **second** dogfood). **Dim 5 errored** on the deleted
  `wiki/log.md` (_"No such file or directory"_) — the skill's own staleness — so
  **fixed it to v2** (retired the log-header sub-check; kept the activity-filename
  check; Inputs/Outputs/Verification no longer name a log) and re-ran clean. The other
  five dims: 0 genuine broken links · 0 orphans · spine-registration clean (the
  in-flight sprint was a transient the record step closed) · 0 stale placeholders ·
  0 Hangul. Like loop #3, a dogfood found a **real** defect and fixed it — the evolve
  step's *fix* form, not a new skill. Task:
  [[sprints/2026-06-30-211500-consolidate-timelines/tasks/T4-dogfood-lint]].
- Record done — wrote the 5W1H activity
  [[activities/2026-06-30-213000-refactor-abolish-log]] (human prompt verbatim,
  actions summarized, linked to the previous activity + every page touched) and
  registered loop #7 in [[index]] (Activities + Sprints). **First loop recorded with
  no `log.md` entry.** Re-verified: dim 1's forward link to the activity now resolves;
  dim 3 clean (sprint + activity registered).

## Result

**Goal met, in full — all four steps + record + retro.** The wiki's two parallel
chronological records were consolidated into **one** by **abolishing `wiki/log.md`**:
(1) the schema (`/CLAUDE.md` + [[concepts/wiki-operations]]) now names `activities/`
(cataloged by [[index]]) as the sole chronological spine; (2) **all 69** `[[log]]`
wiki-links were repointed/de-linked so **zero live `[[log]]` links remain** —
navigational footers dropped it, historical prose de-linked it to `` `log.md` ``;
(3) `wiki/log.md` (382 lines) was removed via `git rm` with zero resulting dangling
links; (4) the `lint` skill was dogfooded on the new structure, **surfaced its own**
`log.md` dependency (dim 5), and was **fixed to v2**. The two sibling skills, live
consumers of the deleted file, were corrected (ingest-source v3, query-synthesize v2).
**Final lint at close: 0 genuine broken links** (8 MISS, all the documented
false-positive class — backtick-illustrative syntax + the `[[^]]` regex + the
verbatim-prompt `[[log]]`), **0 orphans, 0 unregistered pages, 0 stale placeholders,
0 Hangul.** Inventory: 3 sources · 7 concepts · **3 skills** · **8 activities** · **7
sprints** · **0 logs** (abolished). **No new skill** — honest (first refactor).

## Retro

**Verify & evaluate (goal · deliverables · what worked / what didn't).**

- **Goal:** every clause satisfied (see Result). Schema updated · zero live `[[log]]`
  links · `log.md` deleted · lint dogfooded and fixed to v2 · 5W1H activity (human
  prompt verbatim) recorded with **no `log.md` entry** · spine updated · honest retro.
- **Deliverables checked (by count, not asserted):** **1** file deleted
  (`wiki/log.md`, −382 lines); **2** schema docs edited (`/CLAUDE.md`,
  [[concepts/wiki-operations]]); **69** `[[log]]` references resolved across ~26
  files; **3** skills updated (lint v2 · ingest-source v3 · query-synthesize v2);
  **1** activity; the sprint (sprint.md + 4 task files); [[index]] (Meta · Activities ·
  Sprints · 3 skill descriptions). Final lint: **0 genuine** issues across all six
  dimensions. Re-run safety held (idempotent writes + one naturally-idempotent
  `git rm`; checkpoint tracked; the forward link + registration lag re-verified to
  resolve by re-running, not asserting).

**What worked (loop #7):**
1. **The deletion was provably safe because the order was deletion-last.** Repointing
   every `[[log]]` (T2) *before* `git rm` (T3) meant the link-checker confirmed zero
   live links to the file before it was removed — so the 382-line deletion produced
   **zero** dangling links. A refactor sequenced so the destructive step is last and
   guarded by a check is the re-run-safe shape the manual's invariants ask for.
2. **The dogfood earned its keep — for the second time in the run.** Running
   [[skills/lint]] on the *changed* structure surfaced a **real** defect: the skill
   still grepped the file this very loop deleted (dim 5 errored). That is the
   loop-#3 pattern repeating on a different skill — **dogfooding a skill against a
   structure it did not anticipate is what exposes its stale assumptions.** Fixed to
   v2 and re-verified by re-running. (Loop #6's first lint dogfood found nothing; this
   second one did — both honest, and the contrast is the point: the bug appears only
   when the ground truth moves under the skill.)
3. **The first loop with no `log.md` entry is the consolidation's own proof.** This
   sprint was recorded entirely in its activity + [[index]] — the single timeline
   carried a whole loop with nothing lost. The redundancy claim was not argued; it was
   demonstrated by removing one record and showing the other sufficed.
4. **De-link kept history truthful instead of erasing it.** Historical "appended to
   `[[log]]`" lines became "appended to `` `log.md` ``" — still true (we did; the file
   is now gone), not silently deleted. The footer-drop vs prose-de-link distinction
   preserved navigation (footers point at the live spine) and history (prose names the
   abolished file) at once.

**What didn't / honest caveats (loop #7):**
1. **Three skills were edited in one loop — more churn than the wiki's "don't churn
   un-run skills" discipline normally allows.** Loops #5/#6 *deferred* touching skills
   that did not run. This loop edited all three. The justification, stated so the record
   stays honest: removing references to a **deleted file** is **mandatory correctness**,
   categorically different from the *optional* dedup those loops deferred — a skill that
   says "append to `log.md`" after `log.md` is gone is simply broken. The lint fix was
   additionally **dogfood-surfaced** (forced, not elective). So the discipline was bent
   for a defensible reason, not abandoned — but it *was* bent, and that is recorded.
2. **`MISS log` is now a permanent false-positive, by rule.** After T3 the `[[log]]`
   token appeared **nowhere**; the record step then reintroduced backtick-wrapped
   `` `[[log]]` `` — unavoidably, because the activity's **verbatim human prompt** quotes
   the user's _"Repoint every `[[log]]` wiki-link"_ and the schema forbids altering it.
   So the goal "the token appears nowhere" is *transiently* reachable but not *durably*:
   recording the loop necessarily quotes the token. Honest resolution — it is the
   documented false-positive class (quoted syntax, not a live link); **0 genuine**.
3. **Bulk mechanical edits needed a residue pass.** The de-link script left **3**
   line-wrap artifacts (a footer's `[[index]] ·` wrapped before `[[log]]`, so dropping
   the link stranded a `·` or `.`). A targeted residue scan caught all three; they were
   fixed by hand. Lesson banked: a wide find-and-replace over wrapped Markdown must be
   followed by a punctuation-residue grep, not trusted blind.
4. **Carry-overs, unchanged (honest):** `ingest-source`'s D.4 still uses `grep -rlP`
   (the standing carry to fix on the next *ingest* dogfood — left as-is here because
   this is a refactor, not an ingest); **G-cross-skill-dedup** is still open (the
   link-checker still lives in 3 copies — this loop neither widened nor closed that);
   `projects/` is still `(none yet)` by design (all seven loops have been common-asset
   work). All three are marked as standing items, not progress.

**Gap accounting (honest — the point of this validation run).**
- **G-dual-timeline (headline, NEW) — manual gap, closed in the schema.** MANUAL §2.1
  and §3 name the wiki spine as **`index·log`** and list **`log`** among the
  bootstrap-mandatory folders, while §2.5 separately mandates the `activities/`
  timeline and calls it "separate from the wiki's own `log.md`/catalog" — but **never
  says why two chronological records exist or what each uniquely holds.** This loop
  found the answer empirically: `log.md` held **nothing** the `activities/` timeline +
  [[index]] Activities section did not already hold, so the manual mandates a
  **redundant** second timeline. Closed **in `/CLAUDE.md`** (the legitimate home for a
  repo decision the read-only manual cannot carry): single-file spine, `activities/` as
  the sole timeline. The manual itself still carries the redundancy — recorded as a
  standing manual gap for the validation summary.
- **G-refactor-underspecified — confirms the op-spec gap family, now for a 4th op
  kind.** As with ingest, query, and lint before it, the manual defines **no**
  done-criteria/verification for a *refactor* operation (it names only ingest/query/lint
  as wiki ops at all). This loop supplied its own: zero-dangling guaranteed by grep,
  deletion-last ordering, a dogfood gate. The pattern holds a 4th time — *the manual
  delegates every operation's done-criteria to the loop/skill that runs it.* Whether
  `refactor` deserves a place in the op vocabulary (it was added to the schema's `<op>`
  set this loop) and eventually a skill is **undetermined on its first instance** — see
  Evolve.
- **G-verbatim-vs-scrub (NEW, minor).** The "keep the human prompt verbatim" rule and a
  goal of "eliminate token X from the wiki" are in tension whenever the human's prompt
  *contains* token X: the verbatim rule wins, so X persists in the record. Not a defect,
  but a documented interaction (see caveat 2) worth naming for any future
  token-removal refactor.

**Evolve (skill) — NO new skill (honest; first refactor, twice-rule not fired).**
This is the **first** refactor operation, so the §7 "same kind of work **twice** → make
a skill" trigger **cannot** have fired — exact symmetry with loop #1 (first ingest, no
skill → minted on the 2nd) and loop #4 (first query, no skill → minted on the 2nd). A
*second* refactor would test the rule. What this loop did instead is the evolve step's
**other** legitimate action: it **fixed** existing skills. [[skills/lint]] **v2** was a
genuine **dogfood-surfaced fix** (the canonical evolve-fix form, identical in kind to
loop #3's `ingest-source` v1→v2); [[skills/ingest-source]] **v3** and
[[skills/query-synthesize]] **v2** were correctness fixes forced by the deletion. **Three
skill versions bumped, zero skills minted** — the distinction (fix ≠ genesis) is kept
explicit so the compounding record stays truthful: this loop is **not** evidence of the
twice-rule producing a new skill, and it is not dressed up as such.

**Close.** Loop #7 is the wiki's first structural refactor: it removed a 382-line
redundant timeline and proved the remaining one sufficient by recording the loop with no
`log.md` entry. The wiki now holds 3 sources · 7 concepts · **3 skills** · **8
activities** · **7 sprints** · **0 logs**, all cross-linked, **0 genuine** lint issues at
close. Its honest signature: a destructive change sequenced to be provably safe
(deletion last, behind a grep), a dogfood that caught the skill's own stale assumption
about the structure it just changed, three skills **fixed** (not minted) with the
fix-vs-genesis line drawn in the open, and the manual's two-timeline redundancy named as
the headline gap this loop exposed and the schema closed.
