# Sprint — Ingest the "LLM Wiki" source (loop #1)

_Common sprint · `sprints/2026-06-30-192056-ingest-llm-wiki-gist/`. First operating
loop after bootstrap. Op kind: **ingest**._

## Goal

Ingest the one archived source `raw/llm-wiki-gist.md` (Karpathy, "LLM Wiki")
into the wiki per `MANUAL.md` §2.5 / schema §7: produce a **source-summary
page** under `sources/` plus **one or more concept pages** under `concepts/`
(both lazy folders, created now on first use), register everything in the wiki
spine ([[index]], [[log]]), record a 5W1H activity, and run a **pre-emptive
lint**. End with an honest retro on skill genesis.

## Context (recall)

- This is **loop #1**. Recall scans only the bootstrap activity
  [[activities/2026-06-30-190842-bootstrap-setup-complete]] and the spine — there
  is no prior sprint to learn from. The wiki is nascent (spine + bootstrap
  activity only), so the source's "an ingest often touches ~10–15 pages" does
  **not** apply yet; the honest fan-out here is small.
- Source is **non-verbatim** (labeled in `raw/`); concept pages must paraphrase,
  not quote, and treat the canonical URL as source of truth.
- `sources/` and `concepts/` do not exist yet — this ingest is their first use,
  so they are created now (schema §2: lazy folders created on first need).

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window; a handful of small markdown
  pages. No fan-out needed (volume is tiny — single source).
- **Termination:** goal met = source page + concept page(s) written, spine
  updated, activity recorded, lint run and its result recorded, retro written.
- **Re-run safety:** checkpoint below; each task is an idempotent file write.

## Checkpoint

- [x] Sprint scaffold created (this file + `tasks/`).
- [x] T1 — source-summary page under `sources/`.
- [x] T2 — concept page(s) under `concepts/`.
- [x] T3 — register in spine (index, log) + 5W1H activity.
- [x] T4 — pre-emptive lint + record result.
- [ ] Retro + evolve (skill genesis judged honestly).

## Task index

- [[sprints/2026-06-30-192056-ingest-llm-wiki-gist/tasks/T1-source-summary]]
- [[sprints/2026-06-30-192056-ingest-llm-wiki-gist/tasks/T2-concept-pages]]
- [[sprints/2026-06-30-192056-ingest-llm-wiki-gist/tasks/T3-register-and-record]]
- [[sprints/2026-06-30-192056-ingest-llm-wiki-gist/tasks/T4-lint]]

## Log

- T1 done — `sources/` created (first use); `sources/llm-wiki-karpathy.md` written.
- T2 done — `concepts/` created (first use); 3 pages (llm-wiki ·
  three-layer-architecture · wiki-operations), mutually + source cross-linked.
- T3 done — index Concepts/Sources/Sprints filled; log sprint+ingest entries;
  5W1H activity written (lint log entry deferred to T4).
- T4 done — pre-emptive lint CLEAN (links 13/13, 0 orphans, 0 stale, no Hangul);
  lint entry appended to log; no fixes.

## Result

- _(filled at sprint end — see Retro below.)_

## Retro

- _(filled at sprint end.)_
