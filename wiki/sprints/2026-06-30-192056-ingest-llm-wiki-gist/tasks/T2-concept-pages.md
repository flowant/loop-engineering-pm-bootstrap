# T2 — Concept page(s) under `concepts/`

**Goal.** Extract the source's durable, reusable ideas into standalone concept
pages (one topic per file), the wiki's compounding knowledge layer.

**Plan.** Create the lazy folder `wiki/concepts/` (first use) and write three
distinct concept pages — a clean "what / structure / operations" decomposition:
- `concepts/llm-wiki.md` — the central pattern: an LLM-maintained, interlinked
  markdown knowledge base that compounds, vs. classic re-retrieval RAG; the
  bookkeeping/division-of-labor framing; Memex lineage.
- `concepts/three-layer-architecture.md` — raw sources / wiki / schema, and how
  this repo instantiates each.
- `concepts/wiki-operations.md` — ingest / query / lint as the maintenance loop.

Each page paraphrases (non-verbatim source), cross-links the others, the source
page [[sources/llm-wiki-karpathy]], and the schema where relevant.

**Honesty note.** Three pages is a deliberate, conservative decomposition for a
nascent wiki — not the "~10–15 pages" of a mature one. Recorded as such.

**Output.** `wiki/concepts/{llm-wiki,three-layer-architecture,wiki-operations}.md`.

**Result.** DONE. Created `wiki/concepts/` (lazy folder, first use) and wrote the
three pages. Each is one-topic-per-file, paraphrased (non-verbatim source),
mutually cross-linked, and linked to [[sources/llm-wiki-karpathy]]. The
`wiki-operations` page states the honest fan-out for this ingest (4 pages, not
"~10–15") rather than inflating it. This resolves the dangling forward links T1
left.
