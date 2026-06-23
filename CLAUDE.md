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
