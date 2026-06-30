# Sprint — Ingest "Building Effective Agents" (loop #2)

_Common sprint · `sprints/2026-06-30-193059-ingest-building-effective-agents/`.
Second operating loop after bootstrap. Op kind: **ingest** (the second one)._

## Goal

Ingest a **second** source — Anthropic's "Building Effective Agents" engineering
post — into the wiki per `MANUAL.md` §2.5 / schema §7. Fetch it with WebFetch;
since a verbatim copy cannot be secured, archive a clearly-labeled **non-verbatim**
summary + the canonical URL under `raw/` (MANUAL §1). Then ingest: a source page
under `sources/`, **at least one new concept page** under `concepts/`, and —
because the wiki now holds **two** sources — perform **cross-source enrichment**:
let this source extend the *existing* concept pages, demonstrating the gist's
"one source touches several pages" pattern, not just create new ones. Register in
the spine ([[index]], [[log]]), record a 5W1H activity, and run a **lint**.

In the retro, apply skill genesis **honestly**: this is the **second** ingest, so
the schema §7 "same kind of work twice → make a skill" trigger **fires**. Mint
the first skill `ingest-source` (with a verification section) and expose it under
`wiki/skills/` per schema §6.

## Context (recall)

Recall scanned the spine + loop #1 (the prior sprint, its activity, its retro):

- **Loop #1** ([[sprints/2026-06-30-192056-ingest-llm-wiki-gist/sprint]]) ingested
  the lone raw source into [[sources/llm-wiki-karpathy]] + three concepts
  ([[concepts/llm-wiki]], [[concepts/three-layer-architecture]],
  [[concepts/wiki-operations]]). Fan-out was 4 pages — small, because the wiki was
  nascent. Lint clean. **No skill minted** — recorded as a *deliberate, tracked
  deferral*: "mint the `ingest` skill on the second ingest, when the recurring
  shape is real and the verification section can be written from two concrete runs."
- **This loop is that second ingest.** Two differences from loop #1: (a) the wiki
  now has prior content, so the **cross-source enrichment** behaviour applies
  (existing concepts get extended); (b) the skill-genesis trigger fires.
- **Non-verbatim** caveat carries over: WebFetch returns model-processed text, so
  the `raw/` archive is a labeled summary; the canonical URL is source of truth.

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. One source, a handful of small
  markdown pages + one skill file. No agent fan-out needed (volume is tiny).
- **Termination:** goal met = raw archived · source page · ≥1 new concept · ≥1
  existing concept enriched · spine updated · activity recorded · lint run &
  result recorded · `ingest-source` skill minted with a verification section &
  exposed · retro written.
- **Re-run safety:** checkpoint below; every task is an idempotent file write.

## Checkpoint

- [x] Sprint scaffold created (this file + `tasks/`).
- [x] T1 — fetch + archive the source under `raw/` (non-verbatim, labeled).
- [x] T2 — source-summary page under `sources/`.
- [x] T3 — new concept page(s) under `concepts/` (the new knowledge).
- [x] T4 — cross-source enrichment of existing concept pages.
- [x] T5 — register in spine (index, log) + 5W1H activity.
- [x] T6 — lint + record result.
- [ ] Retro + **evolve**: mint `ingest-source` skill (verification section) + expose.

## Task index

- [[sprints/2026-06-30-193059-ingest-building-effective-agents/tasks/T1-fetch-and-archive]]
- [[sprints/2026-06-30-193059-ingest-building-effective-agents/tasks/T2-source-page]]
- [[sprints/2026-06-30-193059-ingest-building-effective-agents/tasks/T3-concept-agentic-systems]]
- [[sprints/2026-06-30-193059-ingest-building-effective-agents/tasks/T4-cross-source-enrichment]]
- [[sprints/2026-06-30-193059-ingest-building-effective-agents/tasks/T5-register-and-record]]
- [[sprints/2026-06-30-193059-ingest-building-effective-agents/tasks/T6-lint]]

## Log

- T1 done — WebFetch'd the canonical URL; archived `raw/building-effective-agents.md`
  as a labeled NON-VERBATIM summary + URL (verbatim copy not securable, MANUAL §1).
- T2 done — `sources/building-effective-agents.md` written (mirrors loop-#1 source
  page; includes a "how this repo relates" cross-source reading).
- T3 done — new concept `concepts/agentic-systems.md` (one rich page, not split to
  pad the count).
- T4 done — cross-source enrichment of all three loop-#1 concepts (2 strong, 1
  moderate-and-labeled-as-such); no link forced.
- T5 done — spine updated (index Activities/Skills/Concepts/Sources/Sprints; log
  sprint+ingest entries); 5W1H activity written. Lint + skill entries deferred to
  T6 / evolve so the log never claims an unrun check.
- T6 done — lint CLEAN: 23/26 distinct targets resolve, 2 illustrative
  false-positives, 1 forward link (`skills/ingest-source`) pending evolve; 0
  orphans; only legit Projects `(none yet)` left; 0 Hangul. No fixes.

## Result

_(written at sprint end)_

## Retro

_(written at sprint end)_
