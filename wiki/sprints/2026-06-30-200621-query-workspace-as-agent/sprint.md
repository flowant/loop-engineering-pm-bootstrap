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
- [ ] Retro + **evolve**: honest decision = **no skill** (first query; twice-rule not fired) + record the query gap; close.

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

_(filled at sprint end)_

## Retro

_(filled at sprint end)_
