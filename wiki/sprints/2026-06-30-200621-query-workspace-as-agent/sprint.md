# Sprint — Query: self-applying Weng's agent components to this workspace (loop #4)

_Common sprint · `sprints/2026-06-30-200621-query-workspace-as-agent/`. Fourth
operating loop after bootstrap. Op kind: **query** — and the **first query** this
run has ever performed (loops #1–#3 were all `ingest`)._

## Goal

Run the wiki's **query** operation for the first time, exactly as the gist defines
it: *"search wiki pages, synthesize an answer with citations; file valuable
findings back into the wiki as new pages."* (`raw/llm-wiki-gist.md` §Key
operations — the only procedural spec for query that exists; see the retro gap.)

Concretely, ask **one** question that cuts across what the wiki has accumulated and
whose answer makes the wiki smarter:

> **If we self-apply this wiki methodology to Weng's three agent components
> (planning, memory, tool-use), what maps to what? Is the wiki = long-term memory,
> a sprint = planning, skills/ACI = tool-use? Where does this mapping hold, and
> where does it break?**

Answer it **only from what the wiki already holds** (no new external source — this
is a query, not an ingest), with **citations** to the pages it draws on. Then
**file the finding back** as a **new concept page** wired **bidirectionally** to the
source pages — the new page links out to its sources, and each source page links
back in. Register in the spine, record a 5W1H activity, and **lint** the result.

In the retro, judge skill genesis **honestly**: this is the **first** query, so the
schema §7 "same kind of work **twice** → make a skill" rule has **not** triggered —
**do not** create a query skill. Record any gap the schema/manual leaves about the
**query** operation, then close.

## Context (recall)

Recall scanned the spine ([[index]], [[log]]) + loops #1–#3 (sprints, activities,
retros) + the existing concept pages this query will synthesize over:

- **Loops #1–#3 were all `ingest`** (Karpathy's gist → BEA → Weng). Three sources,
  five concept pages, one skill ([[skills/ingest-source]], v2). The wiki now holds
  enough cross-linked material that a **cross-cutting question** is answerable from
  the pages alone — the precondition a query needs.
- **The question's raw material already exists, scattered:** [[concepts/agent-components]]
  has a "why this concept matters here" section sketching Memory→wiki, Planning→plan,
  Tool-use→file/shell+schema; [[concepts/wiki-operations]] and [[concepts/llm-wiki]]
  each carry a loop-#3 enrichment mapping one piece. **No page assembles the full
  mapping in one place, and none stress-tests where it _breaks_.** That absence is
  exactly what makes this query value-adding rather than a restatement.
- **Primary sources for the answer:** [[concepts/agent-components]] (Weng's
  LLM+Planning+Memory+Tool-use — the lens) · [[concepts/llm-wiki]] (wiki as
  long-term memory) · [[concepts/wiki-operations]] (plan/retro) ·
  [[concepts/agentic-systems]] (ACI, the augmented LLM) ·
  [[concepts/three-layer-architecture]] (schema as operating instructions).
- **Query has no skill and no verification section** — unlike ingest. The gist's
  one-liner is the whole contract. So this loop also functions as a **probe of how
  under-specified the query operation is** (retro gap), and it will reuse the
  established v2 link-checker from [[skills/ingest-source]] as its lint tool (the
  only lint tooling the wiki has), while being explicit that the ingest *skill*
  itself does not govern a query.

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. No external fetch, no agent
  fan-out — one synthesis page, a handful of back-link edits, two spine edits, one
  activity. Volume is tiny.
- **Termination:** goal met = one cross-cutting question asked · answered **from
  the wiki with citations** · finding filed back as **one new concept page** ·
  **bidirectional** wiring (out + back-links on every cited page) · spine updated
  (index, log) · 5W1H activity recorded · **lint run & result recorded** · retro
  written with an **honest** evolve decision (explicit "no skill — first query")
  and any query gap recorded.
- **Re-run safety:** checkpoint below; every task is an idempotent file write.

## Checkpoint

- [x] Plan — sprint scaffold (this file + `tasks/`) created and sprint-open logged.
- [x] T1 — synthesize the answer → new concept page (outbound-wired with citations). [query: synthesize]
- [x] T2 — wire the cited source pages **back** to the new page (bidirectional). [query: file-back]
- [x] T3 — register in spine (index, log) + 5W1H activity. [query: spine + record]
- [x] T4 — lint the query output (reuse the v2 link-checker) + record result. **PASS — wiki clean.**
- [x] Retro + **evolve**: honest decision = **no skill** (first query; twice-rule not fired) + recorded query gaps G5–G7; sprint closed.

## Task index

- [[sprints/2026-06-30-200621-query-workspace-as-agent/tasks/T1-synthesize-answer]]
- [[sprints/2026-06-30-200621-query-workspace-as-agent/tasks/T2-wire-backlinks]]
- [[sprints/2026-06-30-200621-query-workspace-as-agent/tasks/T3-register-and-record]]
- [[sprints/2026-06-30-200621-query-workspace-as-agent/tasks/T4-lint]]

## Log

_(filled as tasks complete; newest at the bottom)_

- Plan done — sprint scaffold created; recall captured (spine + loops #1–#3 + the
  five concept pages the answer synthesizes over); sprint-open entry appended to
  [[log]]. This is the **first query** in the run; each task below maps to a clause
  of the gist's one-line query definition (search → synthesize-with-citations →
  file valuable findings back).
- T1 done [query: synthesize] — wrote [[concepts/workspace-as-agent]]: the question,
  the lens (Weng, cited), a 6-row mapping table (every cell cited), a 5-part **"where
  it breaks"** section (labeled synthesis: skills≠tools / wiki rejects the MIPS fill /
  sprint⊋planning / no slot for the human / brain-portability), and a verdict. Draws
  genuinely on all 5 primary concept pages + [[skills/ingest-source]] + spine. Answer
  in one line: wiki=long-term memory is the strongest leg, skills/ACI=tool-use the
  loosest, and the lens has no component for the human curation the methodology prizes.
- T2 done [query: file-back] — wired all **5** cited pages back to
  [[concepts/workspace-as-agent]] with one surgical Related-section line each
  (contextual to each page's role in the answer). Wiring is now **bidirectional**;
  the new page is reachable from its sources + spine ⇒ not an orphan. No source prose
  rewritten beyond the added line — a query files a finding back, it does not re-ingest.
- T3 done [query: spine + record] — registered in the spine: [[index]] gained the
  new concept (flagged as the loop-#4 query synthesis), the loop-#4 activity, and the
  loop-#4 sprint; [[log]] gained the **first `query`** op entry. 5W1H activity
  [[activities/2026-06-30-200621-query-workspace-as-agent]] written (human prompt
  verbatim, actions summarized). Lint/retro log entries deferred so the log never
  claims an unrun check.
- T4 done [query: lint] — **PASS, wiki clean.** Re-ran the v2 link-checker + Hangul
  check (re-run, not asserted): **0 genuine broken links** (6 MISS all the documented
  false-positive class; 2 new this loop are backtick-wrapped `` `[[links]]` `` /
  `` `[[wiki-links]]` ``), **0 orphans** ([[concepts/workspace-as-agent]] has 12
  inbound links), **0 stale placeholders** (only legit Projects `(none yet)`), **0
  Hangul**. Borrowed the ingest skill's checker as the only lint tooling — but the
  ingest *skill does not govern a query* (recorded). Portability watch-item carried.

## Result

**Goal met, in full.** The wiki's **first `query`** ran exactly as the gist defines
it. One cross-cutting question was asked (*self-apply Weng's
`Agent = LLM + Planning + Memory + Tool use` to this workspace — what maps, where
does it break?*), **answered from the wiki's own pages with citations** (no new
external source was read — verified: `raw/` and `sources/` untouched), and the
finding was **filed back** as a new concept page [[concepts/workspace-as-agent]],
wired **bidirectionally** to the five pages it drew on (12 inbound links, 0 orphan).
The spine was updated ([[index]] + the first `query` entry in [[log]]); a 5W1H
activity was recorded ([[activities/2026-06-30-200621-query-workspace-as-agent]]);
and lint **PASSED clean** (0 genuine broken links, 0 orphans, 0 stale placeholders,
0 Hangul). The answer's substance: the wiki really is the agent's *long-term memory*
(strongest leg) and plan/retro really are planning/self-reflection, but
"skills/ACI = tool-use" conflates a tool + a memory + a principle, "a sprint =
planning" shrinks the sprint to one of its steps, and Weng's three components have
**no slot for the human curator** the methodology depends on.

## Retro

**Verify & evaluate (goal · deliverables · what worked / what didn't).**

- **Goal:** every clause satisfied — one cross-cutting question · answered **from the
  wiki with citations** · **no new external source** · finding **filed back** as one
  new concept page · **bidirectional** wiring · spine updated · 5W1H activity (human
  prompt verbatim) · **lint run & PASS recorded** · honest evolve decision (below).
- **Deliverables checked:** 1 question → **8 pages** touched (1 new concept, 5
  back-linked concepts, + 2 spine files). Lint under the v2 checker: **0 genuine
  broken links** (6 MISS = the documented illustrative/regex false-positive class, 2
  new this loop and both backtick-wrapped); **0 orphans** (the new page has **12**
  inbound links); **0 stale placeholders** (only legit Projects `(none yet)`); **0
  Hangul**. Re-run safety held (idempotent writes; checkpoint tracked).
- **What worked:**
  1. **The query made the wiki smarter, not just consulted it.** The pieces of the
     mapping pre-existed as scattered "why this matters here" asides; the query
     **assembled** them into one table *and added what no page held* — the §2
     "where it breaks" analysis (skills ≠ tools; navigation ≠ MIPS; sprint ⊋
     planning; the missing human component). That is the gist's "file valuable
     findings back" doing real work.
  2. **A query's fan-out has a different _shape_ than an ingest's.** An ingest
     **radiates** from one new external source onto many pages; this query
     **converged** many existing pages into one synthesis, then back-linked them.
     Same "one op touches several pages" rule, opposite direction. Recorded as a
     structural observation, not a metric to inflate.
  3. **"From the wiki alone" was honored strictly** — no external fetch; every
     factual claim cites an existing page; the synthesis (§2) is **labeled** as
     synthesis rather than dressed up as sourced.
- **What didn't / honest caveats:**
  1. **Redundancy risk is real and unguarded.** The new page overlaps the existing
     "why this matters here" sections; its value is the breakage analysis, but a
     less disciplined query could have filed back a near-duplicate. Ingest has an
     explicit anti-redundancy clause (cross-source step 4: "only real connections —
     if forced, skip and say so"); **query has no equivalent guard** for "is this
     finding already covered?" → see gap **G7** below.
  2. **The synthesis is asserted-faithful, not checked-faithful.** I *labeled* §2 as
     synthesis-on-sourced-facts, but nothing mechanically verifies the synthesis
     doesn't drift past what the cited pages support (the query analogue of a
     citation-faithfulness check). The labels are honest; the absence of a check is
     itself the gap (**G6** below).
  3. **Portability watch-item carried over** (unchanged, honest): the Hangul lint
     uses `grep -P`, which ran only because this host is **ugrep**; on BSD grep it
     would error. Did not bite this loop, so no fix fabricated.
- **Lessons → knowledge pages:** the query's *content* lesson **is itself a knowledge
  page** — [[concepts/workspace-as-agent]] is exactly the "synthesize the lesson into
  a wiki page" the retro is meant to produce. The *methodology* lesson (the query
  operation is under-specified, below) is recorded here and in the gap memory, **not**
  as a standalone "query-operation" page — writing one from a single run would be
  premature (mirrors loop #3's choice to home its lesson in the skill changelog, not
  a new page).

**Evolve (skill) — NO skill minted (honest; first query).**
- Schema §7 / MANUAL §2.5: a skill is created or fixed only when **the same kind of
  work was done twice or more without one**. This is the **first** query in the run's
  history — the twice-rule has **not** triggered. So **no query skill this loop**, by
  the rule, not by neglect. This is the exact symmetry of **loop #1**, which
  deliberately deferred the ingest skill until the **second** ingest (loop #2). A
  future **second query** would trigger it.
- **Tracked deferral (what the future query skill should encode):** this single run
  already exposed *what* a query skill would need that the gist's one-liner lacks —
  a **verification section** (is every claim cited? is synthesis labeled and
  faithful? is the filed-back finding non-redundant? is the new page non-orphan?).
  But writing that section from **one** example would overfit to this one question.
  Correct call: defer to the second query, and let two concrete runs generalize it —
  exactly how `ingest-source` was written from loops #1–#2, not from loop #1 alone.

**Query-operation gaps (honest — the schema/manual ambiguities this first query
surfaced).** Recorded, not fixed (a fix via skill is blocked by the twice-rule):

- **G5 — query has no verification / no "done" criteria, unlike its sibling ops.**
  `MANUAL.md` defines **none** of the three wiki operations (it explicitly delegates
  them to the gist); the gist's entire spec for query is **one line**
  ("search wiki pages, synthesize an answer with citations; file valuable findings
  back as new pages"). Ingest has since grown a full skill + PASS/FAIL section; lint
  has a de-facto checker (borrowed here). **Query has neither** — no PASS/FAIL, no
  definition of when a query is complete or adequate. Headline gap.
- **G6 — no test for citation-faithfulness.** "Synthesize an answer with citations"
  names the obligation but gives no way to verify the answer is actually grounded in
  the cited pages rather than hallucinated/drifted. This loop satisfied it by
  discipline (label synthesis, cite facts), not by any rule.
- **G7 — "file _valuable_ findings back" has no value/redundancy criterion, and the
  output-shape is unspecified.** Nothing says *when* a query answer deserves a new
  page (vs. answer-and-drop), nor *what artifact* it becomes — a `concepts/` page (the
  choice made here, because the finding is a reusable concept), a dedicated
  `queries/` folder, or just an activity. Schema §3 lists `query` in the log op
  vocabulary but §3/§7 never say what a query *produces*. Contrast ingest, whose
  outputs and anti-redundancy skip-clause are precisely enumerated.

(Estimate: G5–G7 are one family — "query is the least-specified of the three
operations." A second query is the right moment to close them, via a query skill
generalized from two runs. Marked as estimate.)

**Next loop's recall** pulls this sprint, the new concept page, and G5–G7. If a
future loop runs a **second** query, the twice-rule fires and the deferred query
skill (with the verification section G5–G7 call for) should be minted then — the
same compounding path that produced `ingest-source`.
