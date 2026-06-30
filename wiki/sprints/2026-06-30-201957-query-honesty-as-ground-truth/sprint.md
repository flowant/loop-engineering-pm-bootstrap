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
- [ ] Capstone retro — close loop #5 + the five-sprint arc; honest gap accounting; sprint closed.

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

_(filled at retro)_

## Retro

_(filled at retro — capstone, closes the five-sprint arc)_
