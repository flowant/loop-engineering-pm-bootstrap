# Concept — The LLM Wiki

_Common concept · extracted from [[sources/llm-wiki-karpathy]] in loop #1._

## What it is

An **LLM Wiki** is a personal knowledge base that an LLM **incrementally builds
and maintains** as a set of persistent, interlinked markdown pages. Rather than
treating knowledge as something to re-derive on demand, the model synthesizes it
once into durable pages and then keeps those pages current as new sources
arrive. The wiki — not the model's context, and not the raw documents — is the
durable artifact that carries knowledge forward.

## Contrast with classic RAG

Classic retrieval-augmented generation re-retrieves raw document chunks at query
time and reasons over them afresh on every question. The LLM-wiki pattern moves
the synthesis **earlier and once**: the model reads a source, integrates it into
standing pages, and updates cross-references. At query time it consults the
already-synthesized wiki. Knowledge therefore **compounds** — each ingest leaves
the wiki permanently better — instead of being rediscovered per question.

## Why it compounds (and why it's usually abandoned)

The expensive part of a knowledge base is not the reading or the thinking; it is
the **bookkeeping** — updating references, reconciling contradictions, keeping
pages consistent as understanding shifts. Humans reliably abandon this upkeep,
so personal wikis rot. The LLM-wiki pattern works because the LLM does the
bookkeeping tirelessly; the human curates which sources enter and asks the good
questions. A useful framing: the human + a markdown editor (e.g. Obsidian) is
the **IDE**, the LLM is the **programmer**, and the wiki is the **codebase**.

## Lineage

The idea echoes Vannevar Bush's 1945 **"Memex"** — an associative, interlinked
personal memory store — but resolves the maintenance burden that historically
stalled such systems, by assigning the upkeep to the model.

## In this workspace

- The wiki lives at `wiki/`; its structure is the
  [[concepts/three-layer-architecture]]; it is maintained through the
  [[concepts/wiki-operations]] (ingest / query / lint).
- `MANUAL.md` (Loop Engineering) runs a repeating **sprint** loop on top of this
  wiki so that proficiency — not just knowledge — compounds each loop.

## Related

- Source: [[sources/llm-wiki-karpathy]]. Structure: [[concepts/three-layer-architecture]].
  Maintenance: [[concepts/wiki-operations]]. Spine: [[index]] · [[log]].
