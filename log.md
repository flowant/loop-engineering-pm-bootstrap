# Wiki Log

> Append-only chronological record of what happened and when — ingests, queries, lint
> passes, and meta events. Each entry starts with `## [YYYY-MM-DD] <op> | <title>` where
> `<op>` ∈ `ingest | query | lint | meta`. Retrieve recent activity with
> `grep "^## \[" log.md | tail -5`.

## [2026-06-23] meta | LLM wiki structure created
Bootstrapped the LLM wiki per Karpathy's pattern: created the schema (`CLAUDE.md`), the
spine files (`index.md`, `log.md`), and the raw-sources (`raw/`, `raw/assets/`) and wiki
(`wiki/`) layers. No sources ingested yet.

## [2026-06-23] meta | Operating loop layer added (MANUAL §2 delta)
Added the Loop Engineering operations layer on top of the wiki: folders `activities/`,
`sprints/`, `skills/`; wrote the operating-loop conventions into `CLAUDE.md` (§6–§8);
symlinked `.claude/skills` → `skills/` so Claude Code can invoke skills directly.

## [2026-06-23] meta | Bootstrap completion recorded (activity)
Recorded the bootstrap as a 5W1H activity:
`activities/2026-06-23-174907-bootstrap-llm-wiki-and-operating-loop.md`. Bootstrap steps
1–3 of MANUAL §3 done; step 4 (first sprint + plan-with-user) is next and awaits a goal.

## [2026-06-23] meta | First sprint scaffolded (Plan stage)
Created `sprints/2026-06-23-175025-first-sprint/` (sprint.md + tasks/) in the Plan stage,
checkpoint `PLAN-0`, awaiting the goal from the user — planning is done *with* the user, so
no goal was fabricated. Bootstrap (MANUAL §3 steps 1–4 scaffolding) complete.
