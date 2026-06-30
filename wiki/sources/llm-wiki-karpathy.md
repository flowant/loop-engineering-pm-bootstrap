# Source — "LLM Wiki" (Andrej Karpathy)

_Wiki source page · organized derivative of the immutable archive
`raw/llm-wiki-gist.md`. This page is LLM-owned and may be revised; the raw
archive is read-only. The raw archive is itself **non-verbatim** (a byte-exact
copy was not securable), so the **canonical URL is the source of truth** — do
not treat any wording here as a quotation._

- **Canonical URL:** https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f
- **Raw archive:** `raw/llm-wiki-gist.md` (non-verbatim summary + URL)
- **Author / title:** Andrej Karpathy — "LLM Wiki"
- **Ingested:** 2026-06-30 (loop #1, sprint
  [[sprints/2026-06-30-192056-ingest-llm-wiki-gist/sprint]])
- **Role in this repo:** the foundational pattern this workspace is built on.
  `MANUAL.md` Step 1 ("first, build the LLM wiki structure") points here; the
  schema (`/CLAUDE.md`) concretizes it; this whole repo is an instance of it.

## What the source says (structured summary)

**Core idea.** Build a personal knowledge base by having an LLM *incrementally
build and maintain* a persistent, interlinked wiki of markdown files — instead
of re-retrieving raw documents at every question (classic RAG). Knowledge is
synthesized once and then kept current, so it **compounds** rather than being
rediscovered each time. → [[concepts/llm-wiki]]

**Three layers.** (1) immutable **raw sources** — the single source of truth,
never edited by the LLM; (2) the **wiki** — LLM-owned, LLM-maintained markdown
(summaries, entity/concept pages, comparisons), all cross-linked; (3) the
**schema** — a config document (`CLAUDE.md`/`AGENTS.md`) describing structure,
conventions, and workflows, co-evolving with the domain. →
[[concepts/three-layer-architecture]]

**Operations.** *Ingest* a source at a time (read, discuss takeaways, write a
summary, update the entity/concept pages and cross-refs it touches);
*query* the wiki and synthesize cited answers, filing valuable findings back as
new pages; *lint* periodically for contradictions, stale claims, orphans, and
missing cross-references. → [[concepts/wiki-operations]]

**Spine.** `index.md` is a content-oriented catalog (pages grouped by category,
each with a one-line summary); `log.md` is an append-only chronological record
with parseable line prefixes (e.g. `## [2026-04-02] ingest | Title`). Optional
CLI tooling (a search command) can be added as the wiki scales.

**Why it works.** The hard part of a knowledge base is not the reading or
thinking — it is the **bookkeeping** (updating references, keeping things
consistent, noting contradictions), which humans abandon. The LLM does that
maintenance; the human curates sources and asks good questions. Framing: human
+ editor (e.g. Obsidian) = IDE, LLM = programmer, wiki = codebase. The pattern
echoes Vannevar Bush's 1945 **"Memex,"** but resolves the maintenance burden
that historically stalled such systems.

## How this repo instantiates it

- Raw layer → `raw/` (this source archived there). Wiki layer → `wiki/`.
  Schema layer → `/CLAUDE.md`. See [[concepts/three-layer-architecture]].
- `MANUAL.md` (Loop Engineering) adds the **operating-loop + folder delta** on
  top of this pattern; it does not re-explain the wiki. So this source is the
  "why markdown wiki," and the manual is the "how we run sprints on it."

## Concepts extracted from this source

- [[concepts/llm-wiki]] — the central pattern (compounding LLM-maintained KB vs RAG).
- [[concepts/three-layer-architecture]] — raw / wiki / schema.
- [[concepts/wiki-operations]] — ingest / query / lint.

## Related

- Spine: [[index]] · [[log]]. Sprint: [[sprints/2026-06-30-192056-ingest-llm-wiki-gist/sprint]].
- Methodology built on this source: `MANUAL.md`. Schema: `/CLAUDE.md`.
