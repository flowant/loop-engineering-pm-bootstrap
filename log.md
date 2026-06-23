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
