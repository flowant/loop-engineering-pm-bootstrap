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

## Cross-source: the wiki as an augmented LLM's _memory_ (added loop #2)

_Enriched by the second source, [[sources/building-effective-agents]] — an
instance of the gist's "one source touches several pages" pattern._

Anthropic's "Building Effective Agents" names the primitive under every agentic
system: the **augmented LLM** = a model plus **retrieval**, **tools**, and
**memory** ([[concepts/agentic-systems]]). The LLM-wiki pattern is precisely an
implementation of the **memory** augmentation — but a *durable, external,
human-curated* one rather than a per-conversation scratchpad. Two readings line up
cleanly:

- Where that source says the model "**determines what information to retain**,"
  the LLM-wiki answer is: retain it as a **synthesized, interlinked page**, not as
  raw transcript. The compounding described above *is* memory that improves
  instead of merely accumulating.
- Karpathy's framing — human + editor = **IDE**, LLM = **programmer**, wiki =
  **codebase** — and Anthropic's "augmented LLM" are the same system seen from two
  sides: the wiki is the long-term memory the augmented LLM reads and writes, and
  the human curates what enters it.

So the two sources are complementary, not redundant: the first says *what the
memory should be* (a compounding markdown wiki); the second says *what role that
memory plays* (one leg of the augmented LLM that all agentic systems stand on).

## Cross-source: the wiki as the agent's _long-term_ memory (added loop #3)

_Enriched by the third source, [[sources/llm-powered-autonomous-agents]] — it
sharpens loop #2's "wiki as memory" reading by saying *which kind* of memory._

Loop #2 called the wiki the **memory** of an augmented LLM. Lilian Weng splits
memory in two and tells us which half the wiki is ([[concepts/agent-components]]):

- **Short-term memory ≈ in-context learning**, bounded by the finite context
  window — a single sprint's working context.
- **Long-term memory ≈ an external store** the agent retrieves from. **The
  LLM-wiki is exactly this long-term store** — durable, outside the context window,
  consulted each loop at recall time.

It also sharpens the **classic-RAG contrast** above. Weng's *default* long-term
memory is a **vector store** retrieved by Maximum Inner Product Search over **raw
chunks** — which is precisely the re-retrieval RAG this page contrasts itself
against. The LLM-wiki keeps the "external long-term store" slot but changes the
fill: **synthesized, interlinked, curated pages** instead of raw chunks. Same
architectural role (long-term memory); a *compounding* fill rather than a
re-retrieved one.

## Related

- Sources: [[sources/llm-wiki-karpathy]] (origin) ·
  [[sources/building-effective-agents]] (cross-source, loop #2) ·
  [[sources/llm-powered-autonomous-agents]] (cross-source, loop #3). Structure:
  [[concepts/three-layer-architecture]]. Maintenance:
  [[concepts/wiki-operations]]. Agentic framing: [[concepts/agentic-systems]] ·
  [[concepts/agent-components]].
- **Self-application (loop #4 query):** [[concepts/workspace-as-agent]] draws on this
  page for its **strongest** mapping — the wiki = the agent's *long-term* memory
  (the slot, though not Weng's MIPS/ANN fill). Spine: [[index]] · [[log]].
- **Cited by the loop-#5 query:** [[concepts/honesty-as-ground-truth]] uses this
  page's compounding argument (a memory that improves, not rots) to explain *why* the
  honesty invariant matters — a fabricated entry poisons the long-term store every
  later loop recalls at plan time.
