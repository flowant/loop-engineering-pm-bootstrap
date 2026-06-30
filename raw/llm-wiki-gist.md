# RAW SOURCE — "LLM Wiki" (Andrej Karpathy)

> **STATUS: NON-VERBATIM ARCHIVE.**
> A verbatim copy of the source could not be secured by automated fetching —
> the fetch path returns a model-summarized rendering of the page, not the
> original markdown bytes. Per `MANUAL.md` §1, this file therefore archives a
> faithful **summary plus the canonical URL**, and is explicitly labeled
> non-verbatim. The canonical URL below is the source of truth; do **not** cite
> this file as the original wording.

- **Canonical URL:** https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f
- **Author:** Andrej Karpathy
- **Title:** LLM Wiki
- **Archived:** 2026-06-30
- **Role in this repo:** Foundational source for the LLM wiki structure that
  this project builds on (`MANUAL.md` Step 1). This file lives in `raw/` and is
  **immutable** — read, never edit.

---

## Summary (non-verbatim paraphrase)

### Core concept

A pattern for building a personal knowledge base with an LLM. Instead of
re-retrieving raw documents at query time (classic RAG), an LLM **incrementally
builds and maintains a persistent, interlinked wiki of markdown files.**
Knowledge is synthesized once and then kept current, so it **compounds over
time** rather than being rediscovered on every question. The wiki is the
durable, compounding artifact; the model does the bookkeeping that humans tend
to abandon.

### Three-layer architecture

1. **Raw sources** — immutable source documents (articles, papers, data). The
   single source of truth. The LLM never edits them.
2. **The wiki** — LLM-owned and LLM-maintained markdown: summaries, entity
   pages, concept pages, comparisons, all cross-linked. The model creates,
   updates, and maintains every page.
3. **The schema** — a configuration document (e.g. `CLAUDE.md` / `AGENTS.md`)
   describing the wiki's structure, conventions, and workflows. It co-evolves
   with the domain.

### Key operations

- **Ingest** — process new sources one at a time: read, discuss the takeaways,
  write a summary, and update the entity/concept pages and cross-references a
  source touches (often ~10–15 pages).
- **Query** — search wiki pages, synthesize an answer with citations; file
  valuable findings back into the wiki as new pages.
- **Lint** — periodically health-check the wiki for contradictions, stale
  claims, orphan pages, and missing cross-references.

### Essential spine files

- **`index.md`** — a content-oriented catalog, organized by category, linking
  every wiki page with a one-line summary.
- **`log.md`** — an append-only chronological record, with parseable line
  prefixes (e.g. `## [2026-04-02] ingest | Title`).

Optional CLI tooling (e.g. a search command) can be added as the wiki scales.

### Division of labor / why it works

The tedious part of a knowledge base is not the reading or the thinking — it is
the **bookkeeping** (updating references, keeping things consistent, noting
contradictions). The LLM does that maintenance; the human curates the sources
and asks the good questions. Framing: the human uses an editor (e.g. Obsidian)
as the IDE, the LLM acts as the programmer, and the wiki is the codebase. The
pattern echoes Vannevar Bush's 1945 "Memex," but resolves the maintenance
burden that historically stalled such systems.

---

_This paraphrase is the archiver's own wording, written to capture the source's
structure and claims without reproducing its text. For exact wording, consult
the canonical URL above._
