# Concept — The workspace as an agent (self-applying Weng's components)

_Common concept · **synthesized in loop #4 by the wiki's first `query` operation**
(not ingested from a new source). It answers one cross-cutting question from pages
the wiki already held; every factual claim is cited, and the "where it breaks"
analysis is **labeled synthesis** on top of those sourced facts._

## The question

> If we self-apply this wiki methodology to Weng's three agent components
> (planning, memory, tool-use), what maps to what? Is the wiki = long-term memory,
> a sprint = planning, skills/ACI = tool-use? Where does the mapping hold, and
> where does it break?

## The lens

[[concepts/agent-components]] records Lilian Weng's decomposition — an LLM at the
centre as the "brain," surrounded by three components:

> **Agent = LLM + Planning + Memory + Tool use**

To *self-apply* it, treat **this workspace** — the Loop-Engineering operating loop
running on top of the LLM wiki — as one of Weng's autonomous agents, and ask what
plays each role. The pieces of this mapping already exist, scattered across the
"why this concept matters here" sections of [[concepts/agent-components]],
[[concepts/llm-wiki]], and [[concepts/wiki-operations]]; this page **assembles them
in one place and then stress-tests them**, which is where the new knowledge is.

## 1. The mapping — where it holds

| Weng component | Workspace analogue | Cited from |
|---|---|---|
| **LLM ("brain")** | the CLI agent that runs the loop — the model at the centre of every sprint | [[concepts/agent-components]] |
| **Planning — task decomposition** | the sprint's **plan** step: split the goal into tasks each ≤1 context window (Chain-of-Thought / subgoal split, applied at loop scale) | [[concepts/wiki-operations]] · [[concepts/agent-components]] |
| **Planning — self-reflection** | the **retro / lint** step, and **evolve**: read the trajectory's ground truth, store the lesson, change the policy (Reflexion; evolve ≈ Algorithm Distillation) | [[concepts/wiki-operations]] · [[concepts/agent-components]] |
| **Memory — short-term** | a single sprint's **context window** (in-context learning, finite) | [[concepts/llm-wiki]] · [[concepts/agent-components]] |
| **Memory — long-term** | **the wiki** — a durable, external, *curated* store consulted at recall time each loop | [[concepts/llm-wiki]] · [[concepts/agent-components]] |
| **Tool use** | the **file/shell primitives** the agent acts with; the **schema** + **skills** are the documented interface around them (BEA's ACI) | [[concepts/agentic-systems]] · [[concepts/agent-components]] |

So the question's three guesses are **mostly right, in descending confidence**:

- **wiki = long-term memory** — the **strongest** leg. [[concepts/llm-wiki]] already
  argues it directly: Weng splits memory into short-term (in-context) and long-term
  (external store retrieved each loop), and "the LLM-wiki is exactly this long-term
  store." This mapping is sound and load-bearing.
- **a sprint = planning** — **partly right** (the *plan* step is genuine task
  decomposition) but undersells the sprint; see §2.3.
- **skills / ACI = tool-use** — the **loosest** leg; it conflates three different
  things; see §2.1.

## 2. Where it breaks (synthesis — read as the query's own analysis)

The slogan "wiki = memory, sprint = planning, skills = tools" is a useful first
cut, but self-applying Weng *precisely* forces four corrections and surfaces one
missing component. None of these is stated by any single existing page; they are
this query's contribution.

### 2.1 "Skills = tool-use" conflates three distinct things

Weng's **tool use** is *external tools/APIs the LLM invokes* — MRKL routing,
Toolformer, function calling ([[concepts/agent-components]] §3). In this workspace
the things that actually answer that description are the **file/shell primitives**
(Read, Edit, Bash) — *those* are Weng's tools. By that strict reading:

- A **skill** (e.g. [[skills/ingest-source]]) is **not a tool**. It is a *distilled
  procedure* over the tools — exactly what [[concepts/wiki-operations]] calls the
  "twice → skill" evolve, "close to **Algorithm Distillation**'s idea of distilling
  the learning itself." A distilled policy is **procedural long-term memory**, far
  closer to Weng's *memory/reflection* axis than to tool-use.
- The **ACI** ("design the tool surface with as much care as a human interface") is
  a **principle from [[concepts/agentic-systems]] (BEA)**, *not* one of Weng's three
  components at all. The workspace embodies it in the **schema** — which
  [[concepts/three-layer-architecture]] casts as "the model's **operating
  instructions / guardrails**," a layer distinct from what the model *knows*. In
  Weng's terms the schema is not a tool, not memory, and not planning; it is the
  rulebook the agent runs under — closest to a system prompt, and (like the ACI)
  outside the three components. (This anticipates §2.4: a second thing the lens
  cannot place.)

So the clean reading is: **tool-use = the file/shell primitives; skills = procedural
memory (a distilled policy); ACI = a cross-cutting design principle, not a
component.** The original slogan bundles a tool, a memory, and a principle under one
label.

### 2.2 The wiki takes Weng's long-term-memory *slot* but rejects his *fill*

[[concepts/llm-wiki]] already notes the wiki is not a vector store. Self-application
sharpens *why that matters*: Weng's default long-term memory is **retrieved by
Maximum Inner Product Search / ANN over raw chunks** ([[concepts/agent-components]]
§2) — an automatic, similarity-based lookup. The wiki is **navigated**: recall
happens through the spine ([[index]], [[log]]) and `[[wiki-links]]`, by deliberate
traversal, not nearest-neighbour search. So the wiki fills the long-term-memory
slot but **changes what "recall" mechanically means** — curation + navigation
instead of embedding + MIPS. That is a genuine architectural divergence, not just a
storage-format choice.

### 2.3 "A sprint = planning" is a scale error

[[concepts/agentic-systems]] and [[concepts/wiki-operations]] both note the sprint
is the **autonomous-agent loop** (act → observe ground truth → iterate), of which
*planning* is only the opening move. Weng's **planning** maps to the sprint's
**plan step**, not to the whole sprint. Inside one sprint you find planning (plan),
the ReAct/act-observe loop (execute), and self-reflection (retro) — i.e. the sprint
*contains* several of Weng's faculties. Saying "a sprint = planning" mistakes a
**step inside the unit** for the **whole unit**.

### 2.4 The human / curation has no slot in Weng's three components

Weng's agent is **autonomous** — LLM at the centre, no human in the decomposition
([[concepts/agent-components]]). But this workspace's defining feature is a
**human in the loop**: [[concepts/llm-wiki]]'s framing is "human + editor = the
**IDE**, the LLM = the **programmer**, the wiki = the **codebase**," with the human
**curating which sources enter and asking the good questions.** That curation/taste
is neither planning, nor memory, nor tool-use. BEA acknowledges it obliquely (an
agent "returns to the human at checkpoints," [[concepts/agentic-systems]]); Weng's
pure three-part decomposition has **no component for it**. Self-application thus
reveals a part of *this* system that the lens cannot name — and it happens to be the
part the methodology says matters most.

### 2.5 "LLM = brain" is singular; this brain is swappable — and that's the point

Weng assumes one fixed LLM. The workspace's operator can be a **different
model/session each loop**, yet continuity holds — *because the long-term memory (the
wiki) carries state across brains*. This is not a break so much as a **payoff** of
the mapping: it explains *why* [[concepts/llm-wiki]] prizes compounding. A vector
store would do this too; the point is that locating the durable state in long-term
memory makes the agent **brain-portable**, which a single-context agent is not.

## 3. Verdict

Self-applying Weng's decomposition is **most accurate for memory and
planning/reflection** — wiki = long-term memory and plan/retro = planning/self-
reflection are sound, load-bearing mappings. It is **least accurate for tool-use**:
"skills/ACI = tool-use" is three things in a trench coat (tools = file/shell;
skills = procedural memory; ACI = a BEA principle). And it **misses one component
entirely** — the human curation that the LLM-wiki pattern depends on. The honest
one-line answer to the question: *the wiki really is the long-term memory and the
mapping is genuinely illuminating, but it holds cleanly only on the memory and
planning axes; on tool-use it conflates, on scale it shrinks the sprint to one of
its steps, and it has no slot for the human whose taste drives the whole loop.*

## Related

- The lens: [[concepts/agent-components]] (Weng's LLM + Planning + Memory + Tool
  use). Drawn on for the mapping: [[concepts/llm-wiki]] (wiki as long-term memory) ·
  [[concepts/wiki-operations]] (plan/retro as planning/self-reflection) ·
  [[concepts/agentic-systems]] (the augmented LLM; the ACI principle) ·
  [[concepts/three-layer-architecture]] (the schema as operating instructions). A
  procedure cited as procedural memory: [[skills/ingest-source]]. Spine: [[index]] ·
  [[log]].
- **Sibling self-application (loop #5 query):** [[concepts/honesty-as-ground-truth]]
  extends this page's §2.4 finding (Weng's components have no slot for the human
  curator) — the honesty invariant is partly *for* that human, keeping the trajectory
  auditable by the curator whose taste drives the loop.
