# Concept — The three-layer architecture (raw / wiki / schema)

_Common concept · extracted from [[sources/llm-wiki-karpathy]] in loop #1._

The LLM-wiki pattern ([[concepts/llm-wiki]]) separates a knowledge base into
three layers with distinct ownership and mutability.

## 1. Raw sources — immutable source of truth

The original documents (articles, papers, gists, data). They are the **single
source of truth** and the LLM **never edits them**. If new information arrives,
it enters as a new raw source, not as an edit to an old one. Provenance is
preserved so any derived claim can be traced back.

## 2. The wiki — LLM-owned, LLM-maintained

Markdown pages the model **creates, updates, and keeps consistent**: source
summaries, entity pages, concept pages, comparisons — all cross-linked. This
layer is fully revisable; it is where synthesis and bookkeeping live. It is the
compounding artifact described in [[concepts/llm-wiki]], maintained via the
[[concepts/wiki-operations]].

## 3. The schema — conventions that co-evolve

A configuration document (`CLAUDE.md` / `AGENTS.md`) describing the wiki's
**structure, naming, link syntax, and workflows**. It is neither raw material
nor synthesized knowledge — it is the rulebook both of those follow, and it
**co-evolves** with the domain: when a convention changes, the schema is updated
to match.

## How this repo instantiates the three layers

| Layer  | Location        | Mutability                         |
|--------|-----------------|------------------------------------|
| Raw    | `raw/`          | immutable — read, never edit       |
| Wiki   | `wiki/`         | LLM-owned, freely revised          |
| Schema | `/CLAUDE.md`    | edited deliberately as conventions change |

The schema (`/CLAUDE.md`) explicitly names these as "the three layers" and adds
the concrete conventions (folder layout, `[[page]]` link syntax, the operating
loop) that this abstract source leaves open.

## Related

- Source: [[sources/llm-wiki-karpathy]]. Pattern: [[concepts/llm-wiki]].
  Operations over the wiki layer: [[concepts/wiki-operations]]. Spine: [[index]].
