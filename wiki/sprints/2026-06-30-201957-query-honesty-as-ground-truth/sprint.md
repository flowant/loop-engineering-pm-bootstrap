# Sprint — Query: does the honesty invariant map to agent design? (loop #5 · capstone)

_Common sprint · `sprints/2026-06-30-201957-query-honesty-as-ground-truth/`. Fifth
and **final** operating loop of this demo arc. Op kind: **query** — and the
**SECOND query** this run has performed (loop #4 was the first). Two things happen
here: the query, and — because query is now the **twice-repeated** operation — the
**evolve** step finally fires and mints the second skill. Then a **capstone retro**
closes the five-sprint arc._

## Goal

Two deliverables, then a capstone.

**1) Run the wiki's second `query`.** Ask one cross-cutting question and answer it
**only from what the wiki already holds**, with citations — no new external source
(this is a query, not an ingest). Recommended question:

> **Does this methodology's honesty invariant — record no-ops and failures, never
> fabricate progress, treat "none" as a valid result — map to something in agent
> design? If so, to what; and where does the mapping break?**

File the finding back as a **new concept page** wired **bidirectionally** to the
pages it draws on (the new page links out to its sources; each source page links
back in). Register in the spine ([[index]], [[log]]), record a 5W1H activity, and
**lint** the result.

**2) Evolve — mint the second skill (the climax).** Query has now been done
**twice** (loop #4 + loop #5). Per schema §7 / MANUAL §2.5, "same kind of work
**twice or more** without a skill → make one" — so this loop **creates
[[skills/query-synthesize]]**, generalizing the query procedure from the two
concrete runs, **with a verification (PASS/FAIL) section** (exactly what loop #4's
retro deferred and what gaps G5–G7 called for). Expose it under `wiki/skills/`.
This is the deliberate symmetry with `ingest-source`: that skill was minted on the
**second** ingest (loop #2), not the first (loop #1); this one is minted on the
**second** query, not the first.

**3) Capstone retro.** Close loop #5 honestly, then close the **whole five-sprint
arc**: summarize how proficiency compounded loop over loop, and record any
remaining gap honestly.

## Context (recall)

Recall scanned the spine ([[index]], [[log]]) + all four prior loops (sprints,
activities, retros) + the existing concept pages this query synthesizes over:

- **The arc so far:** loop #1 ingest (Karpathy gist), loop #2 ingest (BEA) + first
  skill [[skills/ingest-source]], loop #3 ingest (Weng) + dogfood→skill v2, loop #4
  **first query** → [[concepts/workspace-as-agent]], **no skill** (first query). The
  wiki holds 3 sources, 6 concept pages, 1 skill — enough cross-linked material that
  a second cross-cutting question is answerable from the pages alone.
- **Loop #4 explicitly queued this loop.** Its retro: _"If a future loop runs a
  **second** query, the twice-rule fires and the deferred query skill (with the
  verification section G5–G7 call for) should be minted then — the same compounding
  path that produced `ingest-source`."_ This sprint is that loop. (Gaps **G5** query
  has no verification/"done" criteria · **G6** no citation-faithfulness test · **G7**
  no value/redundancy criterion + unspecified output-shape — the query skill's
  verification section is where they get closed.)
- **The question's raw material exists, scattered, and no page assembles it.** The
  honesty discipline is stated in the **schema** (`/CLAUDE.md` §7 "Honesty" +
  Invariants: "Record everything — including no-ops and failures") but the wiki's
  *concept* pages only touch honesty obliquely: [[concepts/agentic-systems]] says
  "**ground-truth feedback … is what keeps the loop honest** rather than drifting";
  [[concepts/agent-components]] names **Reflexion** (detect hallucinated trajectories)
  and the **ChemCrow** finding that LLMs **self-evaluate** specialist work poorly;
  [[concepts/wiki-operations]] casts retro/lint as **self-reflection** reading "the
  trajectory's **ground truth**"; [[concepts/llm-wiki]] prizes a memory that stays
  "**trustworthy rather than rotting**." **No page connects the honesty invariant to
  these agent-design ideas, or stress-tests where the mapping breaks.** That absence
  is what makes this query value-adding rather than a restatement (addresses G7).
- **Primary sources for the answer:** [[concepts/agentic-systems]] (ground-truth
  feedback; the Transparency principle) · [[concepts/agent-components]] (Reflexion;
  ChemCrow self-evaluation; the NL-reliability challenge) · [[concepts/wiki-operations]]
  (retro/lint = self-reflection on ground truth) · [[concepts/workspace-as-agent]]
  (the loop-#4 self-application; retro reads the trajectory's ground truth) ·
  [[concepts/llm-wiki]] (compounding needs a trustworthy, non-rotting memory). The
  schema layer ([[concepts/three-layer-architecture]]) is where the invariant
  literally lives (guardrails / operating instructions).

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. No external fetch, no agent
  fan-out — one synthesis page, a handful of back-link edits, two spine edits, one
  activity, one skill file, one capstone retro. Volume is small.
- **Termination:** goal met = one cross-cutting question asked · answered **from the
  wiki with citations** · finding filed back as **one new concept page** ·
  **bidirectional** wiring · spine updated · 5W1H activity recorded · **lint run &
  recorded** · **second skill [[skills/query-synthesize]] minted with a PASS/FAIL
  verification section and exposed** · capstone retro written (loop #5 closed + the
  five-sprint arc summarized) with honest gap accounting.
- **Re-run safety:** checkpoint below; every task is an idempotent file write.

## Checkpoint

- [x] Plan — sprint scaffold (this file + `tasks/`) created and sprint-open logged.
- [x] T1 — synthesize the answer → new concept page (outbound-wired with citations). [query: synthesize]
- [x] T2 — wire the cited source pages **back** to the new page (bidirectional). [query: file-back]
- [x] T3 — register in spine (index, log) + 5W1H activity. [query: spine + record]
- [x] T4 — lint the query output (reuse the v2 link-checker) + record result. **PASS — wiki clean** (one legit forward link to the not-yet-minted skill).
- [x] Evolve — **minted [[skills/query-synthesize]]** (twice-rule fired); PASS/FAIL section closes G5–G7; exposed via the existing symlink (harness discovered it). [the climax]
- [x] Capstone retro — closed loop #5 + the five-sprint arc; honest gap accounting (G5–G7 closed; lint-skill deferred); sprint closed.

## Task index

- [[sprints/2026-06-30-201957-query-honesty-as-ground-truth/tasks/T1-synthesize-answer]]
- [[sprints/2026-06-30-201957-query-honesty-as-ground-truth/tasks/T2-wire-backlinks]]
- [[sprints/2026-06-30-201957-query-honesty-as-ground-truth/tasks/T3-register-and-record]]
- [[sprints/2026-06-30-201957-query-honesty-as-ground-truth/tasks/T4-lint]]

## Log

_(filled as tasks complete; newest at the bottom)_

- Plan done — sprint scaffold created; recall captured (spine + loops #1–#4 + the
  concept pages the answer synthesizes over + loop #4's explicit deferral of the
  query skill to this second query); sprint-open entry appended to [[log]]. This is
  the **second query**, so this loop carries an **evolve** step the first query could
  not (the twice-rule).
- T1 done [query: synthesize] — wrote [[concepts/honesty-as-ground-truth]]: the
  question, the lens (the honesty invariant as a schema guardrail), a 6-row mapping
  table (every cell cited — **yes**: honesty = anchor the loop in ground truth, not the
  model's claims), a 4-part **"where it breaks"** synthesis (the agent **authors its
  own memory** → honesty is a self-imposed substitute for an external ground-truth
  oracle / broader than failure-recovery / "none" has no clean analogue / ChemCrow →
  honesty outside self-assessment, for the human curator), and a verdict. Draws on all
  six cited pages + spine.
- T2 done [query: file-back] — wired all **6** cited pages back to
  [[concepts/honesty-as-ground-truth]] with one surgical Related line each, contextual
  to each page's role. Bidirectional; the new page is reachable from its sources +
  spine ⇒ not an orphan. No source prose rewritten beyond the added line.
- T3 done [query: spine + record] — registered in the spine: [[index]] gained the new
  concept (flagged as the loop-#5 query synthesis), the loop-#5 activity, and the
  loop-#5 sprint; [[log]] gained the **second `query`** op entry. 5W1H activity
  [[activities/2026-06-30-201957-query-honesty-as-ground-truth]] written (human prompt
  verbatim, actions summarized). Lint/evolve/retro log entries deferred.
- T4 done [query: lint] — **PASS, wiki clean.** Re-ran the v2 link-checker + Hangul
  check (re-run, not asserted): of 55 distinct `[[...]]` targets, **48 OK / 7 MISS**;
  **0 genuine broken links** — 6 MISS are the documented false-positive class
  (`` `[[...]]` `` / the `[[^]]` regex / `` `[[links]]` `` / `` `[[page]]` `` /
  `` `[[skills/<name>]]` `` placeholder / `` `[[wiki-links]]` ``), and the 7th,
  `skills/query-synthesize`, is the **legit within-loop forward link** to the skill the
  evolve step mints next (to be re-verified after evolve). **Orphans:** 0 —
  [[concepts/honesty-as-ground-truth]] has **10** inbound links. **Stale placeholders:**
  0 (only legit Projects `(none yet)`). **English-only:** clean (0 Hangul).
  **Portability watch-item BIT this loop (honest):** `command grep` (BSD grep) **errored
  on `-P`** for the Hangul scan; it ran only via the harness's **ugrep** wrapper. The
  watch-item carried since loop #3 is therefore **confirmed real**, not hypothetical —
  a query skill should not hard-code `grep -P`.
- Evolve done [the climax] — the §7 twice-rule **fired** (query done in loops #4 + #5)
  and minted the **second skill** [[skills/query-synthesize]] (v1): a 7-step procedure
  + a PASS/FAIL verification section generalized from **two** runs, deliberately
  closing the gaps loop #4 recorded — **G5** (done-criteria: one question + a verdict),
  **G6** (citation-faithfulness: every fact cited, synthesis labeled, spot-check each
  cited line, no external fetch), **G7** (value/non-redundancy + a deliberate
  output-shape: new page / extend / answer-and-drop). E.3 bakes in the loop-#5 lesson
  (**do not hard-code `grep -P`**). Common skill → exposed straight through
  `.claude/skills → ../wiki/skills` (no reverse link; the harness discovered it). The
  loop-#4→#5 forward link `[[skills/query-synthesize]]` now **resolves** (re-run: 49
  OK / 6 MISS, all 6 the documented false-positive class ⇒ **0 genuine broken links**).

## Result

**Goal met, in full — all three parts.** (1) The wiki's **second `query`** ran exactly
as the gist defines it: one cross-cutting question (*does the honesty invariant map to
agent design, and where does it break?*) **answered from the wiki's own pages with
citations** (no external source — verified: `raw/` and `sources/` untouched), filed
back as [[concepts/honesty-as-ground-truth]] and wired **bidirectionally** to the six
pages it drew on (10 inbound links, 0 orphan). (2) Because query was now the
**twice-repeated** operation, the **evolve** step fired and minted the **second skill**
[[skills/query-synthesize]] with a PASS/FAIL verification section that **closes gaps
G5–G7**; exposed through the existing symlink (the harness discovered it). (3) The spine
was updated, a 5W1H activity recorded
([[activities/2026-06-30-201957-query-honesty-as-ground-truth]]), and lint **PASSED
clean** (0 genuine broken links, 0 orphans, 0 stale placeholders, 0 Hangul). The
answer's substance: honesty **is** the agent-design principle of anchoring the loop in
ground truth, but because the agent **authors its own long-term memory** it becomes a
*self-imposed substitute for an external ground-truth oracle* — load-bearing precisely
where the loop has no oracle.

## Retro — capstone (closes loop #5 **and** the five-sprint arc)

**Verify & evaluate (goal · deliverables · what worked / what didn't).**

- **Goal:** every clause of all three parts satisfied (see Result). One cross-cutting
  question · answered **from the wiki with citations** · **no new external source** ·
  filed back as one new concept page · **bidirectional** wiring · spine updated · 5W1H
  activity (human prompt verbatim) · **lint run & PASS recorded** · **second skill
  minted with a PASS/FAIL section and exposed** · capstone retro (this).
- **Deliverables checked:** 1 question → **9 pages** touched (1 new concept, 6
  back-linked concepts, + 2 spine files) + 1 new skill. Lint under the v2 checker: **0
  genuine broken links** (6 MISS = the documented false-positive class); **0 orphans**
  (the new page has **10** inbound links); **0 stale placeholders**; **0 Hangul**.
  Re-run safety held (idempotent writes; checkpoint tracked). The new skill was
  re-verified to resolve (re-run, not asserted) and the harness discovered it.
- **A note on ordering (honest):** the manual's loop is *plan → execute → record →
  retro → evolve*. This loop ran **evolve before this retro**, per the user's explicit
  "create the skill (the climax), **then** the capstone retro" sequencing. The retro
  below **ratifies** that evolve decision rather than originating it; the twice-rule
  test it applies is the same either way. Recorded, not hidden.

**What worked (loop #5):**
1. **The query made the wiki smarter, not just consulted it (passes check C).** The
   honesty discipline existed only in the schema and as scattered asides; this query
   **assembled** them *and added what no page held* — the §2.1 finding that, because the
   agent authors its own memory, honesty is a self-imposed substitute for an external
   ground-truth oracle. Genuine new knowledge, not a restatement.
2. **The twice-rule fired honestly and symmetrically.** Query earned its skill on the
   **second** query, never the first — the exact behaviour ingest showed (skill on the
   second ingest). Two operations, identical rule, no fabrication.
3. **The skill is generalized from two runs, not one** — its verification section
   directly closes the G5–G7 the *first* query could only record. Deferring to two
   examples (as loop #4 argued) paid off: the section is concrete, not overfit.

**What didn't / honest caveats (loop #5):**
1. **The two skills now embed the *same* borrowed link-checker.** `query-synthesize`
   E.5 borrows the very checker `ingest-source` owns — visible duplication. The clean
   resolution is a **third skill for the `lint` operation**, but **lint has never run
   as a standalone operation twice** (it has always been an embedded final step of
   ingest/query), so the twice-rule has **not** fired for it. So: **no lint skill this
   loop** — recorded as a tracked deferral, the same honest "no skill yet" loops #1 and
   #4 made. (Estimate: a future arc that runs `lint` as its own loop twice should mint
   it and dissolve the duplication. Marked as estimate.)
2. **The `grep -P` portability watch-item finally bit** (BSD grep errored; ugrep
   wrapper saved it). Fixed *forward* — `query-synthesize` E.5 forbids hard-coding it —
   but `ingest-source` v2 still contains the `grep -rlP` form; it was not retro-patched
   this loop (it did not run, so re-patching it unprompted would be unverified churn).
   Honest carry: the next ingest that dogfoods the skill should fix it then.
3. **The false-positive class is still not parsed away** — the standing loop-#1
   judgement (not worth a real parser) holds; carried, not fabricated into a fix.

**The arc — how proficiency compounded loop over loop (the capstone point).**

| Loop | Op | Output | Skill action | The rule, honestly |
|---|---|---|---|---|
| #1 | ingest | 1 source + 3 concepts | **none** | first ingest — twice-rule not fired (deferred) |
| #2 | ingest | +1 concept + enrich ×3 | **mint** `ingest-source` v1 | second ingest — twice-rule **fires** |
| #3 | ingest | +1 concept + enrich ×3 | **fix** → v2 (dogfood found a bug) | the *fix* path of evolve |
| #4 | **query** | [[concepts/workspace-as-agent]] | **none** | first query — twice-rule not fired (deferred) |
| #5 | **query** | [[concepts/honesty-as-ground-truth]] | **mint** `query-synthesize` v1 | second query — twice-rule **fires** |

Three things compounded, each visible only because the loops were chained:

- **Knowledge compounded.** 0 → **3 sources**, 0 → **7 concept pages**, fully
  cross-linked. The decisive proof is the two queries: *neither could have run in loop
  #1* — they consume accumulated, cross-linked pages that did not exist yet. Recall at
  plan-time is what carried each loop's output into the next.
- **Proficiency compounded — not just knowledge.** The twice-rule produced **exactly
  two skills, one per operation, each on its second instance**, and one of them was
  **dogfooded and improved** (v1→v2). That is the methodology's headline claim —
  *proficiency compounds* — made concrete: the workspace got measurably better at
  *doing the work*, not only at *knowing things*.
- **The verification discipline compounded across skills.** Loop #2 *asserted* a link
  resolved without re-running → loop #3's dogfood caught it → "**re-verified = re-run**"
  became a rule in `ingest-source` v2 → loops #4 and #5 both **re-ran, not asserted** →
  `query-synthesize` now **bakes that lesson in** (B spot-check; E "re-run, don't
  assert"; E.5 "don't hard-code `grep -P`"). A lesson learned in one skill propagated
  into the next — the clearest evidence the loop turns.

**The symmetry that proves the rule isn't ad-hoc:** ingest deferred its skill to the
2nd ingest; query deferred its skill to the 2nd query; both then minted on schedule.
The methodology behaved **identically** for two different operations — the twice-rule is
an invariant, not a judgement call made convenient.

**Evolve (skill) — second skill minted (honest; the twice-rule fired).** Done above as
the climax: [[skills/query-synthesize]] v1, with the verification section G5–G7 called
for. The deferral loop #4 tracked is now **closed**. Remaining tracked deferral: a
`lint` skill, blocked by the twice-rule (lint has not run standalone twice) — recorded,
not minted.

**Gap accounting (honest).**
- **G5–G7 (query under-specified) — CLOSED** by `query-synthesize`'s verification
  section (done-criteria · citation-faithfulness · value-non-redundancy + output-shape).
- **`grep -P` portability — half-closed:** fixed forward in the new skill; the old
  skill's copy is a carried watch-item (fix on next ingest dogfood).
- **Link-checker duplication across two skills — OPEN (new this loop):** resolved by a
  future `lint` skill once the twice-rule allows it. Estimate.
- **No project namespace yet — by design:** all five loops were common-asset work
  (ingest/query); `projects/` stays `(none yet)` honestly, awaiting a project goal.

**Close.** The five-sprint demo arc is complete: bootstrap → 3 ingests → 2 queries,
producing 3 sources, 7 concepts, and **2 skills**, with every loop recorded, every
check re-run not asserted, and every "no skill / no fix" stated as a valid result.
Proficiency compounded exactly as the methodology predicts — and the proof is that the
last loop's skill was *earned* by repetition, not scheduled.

