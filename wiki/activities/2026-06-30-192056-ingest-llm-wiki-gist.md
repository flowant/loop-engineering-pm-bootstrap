# Loop #1 — Ingest the "LLM Wiki" source

_Activity record · 5W1H · written at completion. Previous activity:
[[activities/2026-06-30-190842-bootstrap-setup-complete]]. Sprint:
[[sprints/2026-06-30-192056-ingest-llm-wiki-gist/sprint]]._

## Human prompt (verbatim)

> This is the FIRST unit of work after bootstrap (loop #1). In the `raw/` folder
> there is one archived source, `raw/llm-wiki-gist.md` (Andrej Karpathy, "LLM
> Wiki"). Organize/ingest it into the wiki per the manual.
>
> Because this is your very first task, the manual says to create a sprint first
> and run the loop yourself. Ingest the source into the wiki: a source-summary
> page under `sources/` plus one or more concept pages under `concepts/` (create
> those lazy folders now, on first use), then register them in the wiki spine
> (index, log) and run a pre-emptive lint.
>
> In the retro, judge skill genesis HONESTLY: this is the first time you do an
> "ingest", so the manual's "same kind of work twice -> make a skill" rule has
> NOT triggered yet. Do NOT create a skill this round; record that honestly as
> the result.
>
> Shared rules (every step):
> - You are on git branch `validate-en/run-3-1` (already checked out). Commit
>   your work to this branch, step by step, with rich before/after messages
>   (this history becomes the narration of a teaching video). Do not squash.
> - Follow MANUAL.md and the schema in CLAUDE.md. Run the loop the manual
>   describes: plan -> execute -> record (a 5W1H activity, capturing the human
>   prompt verbatim and summarizing your own actions) -> retro -> evolve.
> - ENGLISH ONLY. Never write a single Korean character. Ignore `MANUAL.ko.md`
>   entirely.
> - A git remote named origin exists, but DO NOT push. Never touch anything
>   outside this folder.
> - Be honest in the retro: "no candidate / no lesson / no change" are valid
>   results; mark estimates as estimates; do not fabricate progress.

## 5W1H

- **What** — Ran loop #1: the workspace's first **ingest**. Turned the lone raw
  source `raw/llm-wiki-gist.md` into derived wiki knowledge — one source page and
  three concept pages — registered them in the spine, and ran a pre-emptive lint
  (clean). No skill minted (honest — see Retro).
- **Why** — Loop Engineering's value is compounding: a source synthesized once
  into interlinked pages stays useful, instead of being re-read each time
  ([[concepts/llm-wiki]]). The bootstrap left the wiki with only its spine; this
  loop gives it its first real content and exercises the ingest operation
  end-to-end so later loops can recall it.
- **Who** — The agent (Claude Code), unattended, on branch `validate-en/run-3-1`.
- **When** — 2026-06-30, ~19:20–19:25 KST.
- **Where** — `wiki/sources/`, `wiki/concepts/` (both created this loop),
  `wiki/{index,log}.md`, and the sprint folder
  `wiki/sprints/2026-06-30-192056-ingest-llm-wiki-gist/`.
- **How** — One sprint, created first, then four tasks committed step by step:
  1. **plan** — opened the common sprint (scaffold + 4 task plans); scoped the
     fan-out honestly as small (nascent wiki).
  2. **T1** — created `sources/` (first use) and wrote
     [[sources/llm-wiki-karpathy]]: structured summary + canonical URL +
     non-verbatim caveat + forward links to the concepts.
  3. **T2** — created `concepts/` (first use) and wrote [[concepts/llm-wiki]],
     [[concepts/three-layer-architecture]], [[concepts/wiki-operations]] — a
     what / structure / operations split, mutually and source cross-linked.
  4. **T3** — registered everything in [[index]] (filled the Concepts / Sources /
     Sprints sections that were lazy placeholders) and [[log]] (sprint · ingest ·
     lint entries); wrote this activity.
  5. **T4** — pre-emptive lint: verified links resolve, no orphans, no
     contradictions, no falsified placeholders left. Result clean.

## Outcome (honest inventory)

- **Created:** `sources/llm-wiki-karpathy.md`; `concepts/{llm-wiki,
  three-layer-architecture,wiki-operations}.md`; the sprint folder + 4 task
  files; this activity. **Updated:** `index.md`, `log.md`.
- **Fan-out:** 4 derived pages from 1 source — small by design (the source's
  "~10–15 pages" describes a mature wiki, not this one). Recorded as-is.
- **Skill genesis:** none. This is the **first** ingest; the schema §7 / MANUAL
  §2.5 rule "same kind of work twice or more without a skill → make one" has not
  triggered. Recorded as a deliberate no-op, not an omission.

## Related

- Source: [[sources/llm-wiki-karpathy]] ← `raw/llm-wiki-gist.md`.
- Concepts: [[concepts/llm-wiki]] · [[concepts/three-layer-architecture]] ·
  [[concepts/wiki-operations]].
- Sprint: [[sprints/2026-06-30-192056-ingest-llm-wiki-gist/sprint]]. Spine:
  [[index]] · [[log]]. Previous activity:
  [[activities/2026-06-30-190842-bootstrap-setup-complete]].
