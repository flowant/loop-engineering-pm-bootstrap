# Schema — LLM Wiki

> This is the **schema layer** of an LLM Wiki, following Andrej Karpathy's pattern
> (<https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f>).
> It tells the agent **how this wiki is structured, what the conventions are, and what
> workflows to follow** when ingesting sources, answering questions, or maintaining the
> wiki. The wiki is a *persistent, compounding artifact*: knowledge is built once and
> maintained, never re-derived from scratch on every question.
>
> The exact directory layout and conventions below are this project's concrete instance
> of the (intentionally abstract) pattern. They co-evolve between human and agent.

## 1. Three-layer architecture

| Layer | Where | Who owns it | Mutability |
|-------|-------|-------------|------------|
| **Raw sources** | `raw/` | Human curates | **Immutable** — the agent never edits sources |
| **Wiki** | `wiki/` + `index.md` + `log.md` | Agent builds & maintains | Fully agent-owned; humans read it |
| **Schema** | `CLAUDE.md` (this file) | Co-evolved human ↔ agent | Edited deliberately |

- **Raw sources** (`raw/`): the curated collection of source documents — articles, papers,
  notes, data files. Attachments/binaries go in `raw/assets/`. These are the source of
  truth and are **never modified** by the agent.
- **The wiki** (`wiki/`): a directory of LLM-generated markdown knowledge pages — source
  summaries, entity pages, concept pages, comparisons, synthesis documents. Plus the two
  spine files `index.md` and `log.md` at the repo root.
- **The schema** (`CLAUDE.md`): this file. The agent reads it to know how to operate.

The repository root **is the wiki root**.

## 2. The spine files

### `index.md` — the catalog
Content-oriented catalog of the wiki. Each page is listed with a **link**, a **one-line
summary**, and optionally metadata (date, source count). Organized **by category**, not
chronologically. This is the human's and agent's primary navigation surface — keep it
current on every ingest.

### `log.md` — the append-only record
Chronological record of **what happened and when** — ingests, queries, lint passes.
Append-only. Each entry starts with a **consistent prefix** so it is greppable:

```
## [YYYY-MM-DD] <op> | <title>
```

where `<op>` ∈ `ingest | query | lint | meta`. This enables e.g.
`grep "^## \[" log.md | tail -5` to retrieve recent activity.

## 3. Page & link conventions

- **Wiki pages** live in `wiki/` as `<kebab-case-topic>.md`. Each page has a short title
  (`# Title`), a one-line summary, the body, and a `## Sources` section citing the `raw/`
  files it draws from.
- **Cross-references / wikilinks**: link related pages with `[[page-name]]` (the page's
  filename without extension). Link liberally — a `[[name]]` with no page yet marks a page
  worth creating later. Cross-references are the value of the wiki; keep them dense.
- **Citations**: when a wiki page makes a claim from a source, cite the `raw/` file.

## 4. Workflows

### Ingest — add a new source
1. Read the source in `raw/`.
2. Discuss key takeaways with the human.
3. Write a **summary page** for the source in `wiki/`.
4. Update `index.md` (add/refresh the page's catalog entry).
5. Update the **relevant entity & concept pages** across the wiki — a single source may
   touch 10–15 pages. Add/fix cross-references.
6. Append an entry to `log.md` (`ingest`).

Sources may be ingested one at a time (stay involved) or batch-ingested (less supervision).

### Query — answer a question
1. Use `index.md` to find relevant pages; read them.
2. Synthesize an answer **with citations**.
3. Answers can be markdown, comparison tables, slides, charts, etc.
4. **File good answers back into the wiki** as new pages — a query that produced lasting
   value becomes a page.
5. Append an entry to `log.md` (`query`).

### Lint — periodic health check
Health-check the wiki for:
- contradictions between pages,
- stale claims that newer sources have superseded,
- orphan pages with no inbound links,
- important concepts mentioned but lacking their own page,
- missing cross-references,
- data gaps that could be filled.

Also suggest **new questions to investigate** and **new sources to look for**. Append an
entry to `log.md` (`lint`).

## 5. Why this works

The tedious part of a knowledge base is not the reading or thinking — it's the
**bookkeeping**. LLMs don't get bored, don't forget to update a cross-reference, and can
touch many files in one pass. So the human curates sources and directs analysis while the
agent carries the maintenance burden. Over time the cross-references are already there and
the contradictions are already flagged.

---

# Operating loop — Loop Engineering (delta on top of the wiki)

> This section is the **delta** added by `MANUAL.ko.md` (the Loop Engineering methodology):
> the operating loop that runs *on top of* the wiki above. It does not change the wiki
> schema — it adds an operations layer. **Core idea:** run work as a repeating loop
> (= sprint), not one-off tasks, and let each loop raise skill by drawing on the previous
> loop's experience. The wiki **is the project's memory**; all activity and sprint records
> are stored inside it.

## 6. Operating folders (added at the wiki root)

- `activities/` — activity records (the loop's memory). One activity = one file.
- `sprints/` — work containers (one loop = one sprint).
- `skills/` — reusable procedures. Symlinked into `.claude/skills` so Claude Code can
  invoke them directly.

(Wiki knowledge pages stay under `wiki/` per §1–§5. These three folders are the
operations layer.)

## 7. The loop = a sprint

**One loop = one sprint.** When starting work, **create a sprint first**
(`sprints/<timestamp-slug>/`) and run the stages below inside it. **Planning happens
inside the sprint, together with the user** — not outside it.

A sprint's stages:

1. **Plan** — set the goal *with the user* inside the sprint. **Recall**: review prior
   sprints' activities / retros / skills. Then split the work into **tasks that each fit a
   single context (≤ 1M tokens)**. If the work is large — a single sub-agent can also hit
   the 1M limit — fan it out to an **agent team (parallel) or a workflow**, and have the
   main context recover only **paths and short status**, not full dumps.
2. **Execute** — work the tasks. `sprint.md` (goal · context · checkpoint · task index ·
   log · result) plus `tasks/T<N>-*.md`. If interrupted, **resume from the checkpoint**.
   **Scope-driven**, not time-boxed — the sprint ends when the goal is met.
3. **Record (activity)** — 1 activity = 1 file `activities/YYYY-MM-DD-HHMMSS-<slug>.md`,
   written **5W1H**, stamped at completion, wikilinked to the prior and related pages. When
   recording a conversation, **keep every human prompt verbatim** and **summarize the LLM
   replies briefly** — the accumulated human prompts are the signal of the human's *taste*.
4. **Retro** — at sprint end, **comprehensively verify & evaluate the sprint** (goal met?
   deliverables checked? what worked / what didn't) → skim the activities and synthesize
   lessons into wiki knowledge pages (`wiki/`).
5. **Evolve (skill)** — if the retro shows the **same kind of task was done ≥ 2 times
   without a skill**, create or fix a skill for it. A skill =
   `skills/<name>/SKILL.md`, required parts: **when to use · inputs/outputs · procedure ·
   a verification section** (how to judge PASS/FAIL; without verification it is
   incomplete). Symlink `skills/` into the tool's skill-discovery location (Claude Code:
   `.claude/skills` → `skills/`) so skills are invocable.

**Why the loop turns** — the next sprint's *recall* pulls in the previous sprint's
activities, retro, and skills, so **work proficiency improves each loop**. This compounding
of skill is the point of Loop Engineering.

## 8. Loop invariants (apply to every loop)

- **Invariant**: a stop condition, a budget ceiling, "record everything (incl. no-ops &
  failures)", and re-run safety (checkpoints).
- **Honesty**: never fabricate progress. "No candidate · no lesson · no change" is a valid
  result and is recorded as-is. Mark estimates as estimates.

