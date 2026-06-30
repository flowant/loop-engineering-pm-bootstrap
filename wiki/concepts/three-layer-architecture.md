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

## Cross-source: the three layers as the augmented-LLM substrate (added loop #2)

_A lighter, but genuine, enrichment from the second source
[[sources/building-effective-agents]] — the "one source touches several pages"
pattern; recorded honestly as the weakest of loop #2's three cross-links._

Anthropic's **augmented LLM** ([[concepts/agentic-systems]]) is an LLM plus
**retrieval + tools + memory**. Mapped onto these three layers, the substrate of
that augmented LLM in this workspace is visible:

- **Raw** (immutable sources) + the **wiki** (synthesized, revisable) together are
  the **retrieval + memory** corpus the model reads.
- The **schema** is the model's **operating instructions / guardrails** — the
  layer that says how to behave, distinct from what it knows.

A second, sharper link is the **simplicity-first** principle from the same source:
"find the simplest solution, add complexity only when needed," and the warning
that **frameworks add abstraction that obscures the underlying prompts**. The
schema layer is the embodiment of that principle here — it codifies *minimal
concrete conventions* (folder names, link syntax, the loop) rather than importing
a heavyweight framework, and it **co-evolves** only when a convention actually
changes. The "edited deliberately" mutability in the table above is simplicity-
first applied to the rulebook itself.

## Related

- Sources: [[sources/llm-wiki-karpathy]] (origin) ·
  [[sources/building-effective-agents]] (cross-source, loop #2). Pattern:
  [[concepts/llm-wiki]]. Operations over the wiki layer:
  [[concepts/wiki-operations]]. Agentic framing: [[concepts/agentic-systems]].
- **Self-application (loop #4 query):** [[concepts/workspace-as-agent]] draws on the
  **schema** layer here — the model's *operating instructions / guardrails* — to
  place it (with the ACI) *outside* Weng's three components. Spine: [[index]].
- **Cited by the loop-#5 query:** [[concepts/honesty-as-ground-truth]] places the
  honesty invariant as a **schema guardrail** (this layer's "operating instructions,
  distinct from what the model knows") — a rule imposed on the model, not left to its
  self-assessment. Spine: [[index]] · [[log]].
