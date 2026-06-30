# Concept — Agent components (LLM + planning + memory + tool use)

_Common concept · extracted from [[sources/llm-powered-autonomous-agents]] in loop #3._

Where [[concepts/agentic-systems]] asks *what kind* of system to build (a workflow
or an agent), this concept asks *what an agent is made of*. Lilian Weng's
decomposition puts an **LLM at the centre as the "brain,"** surrounded by three
components:

> **Agent = LLM + Planning + Memory + Tool use**

It is the finer-grained companion to the "augmented LLM" primitive (retrieval +
tools + memory) from [[concepts/agentic-systems]] — same territory, one zoom level
deeper, with **planning promoted to a first-class component** and concrete
techniques named for each part.

## 1. Planning

Two sub-capabilities let an agent handle a task too big for a single step.

**Task decomposition** — break the goal into manageable sub-steps:

| Technique | Shape |
|---|---|
| **Chain of Thought (CoT)** | "Think step by step" — decompose a hard task into a sequence of simpler reasoning steps. |
| **Tree of Thoughts (ToT)** | Generalize CoT: branch into multiple thoughts at each step, forming a tree searched by BFS/DFS with a classifier/vote evaluating states. |
| **LLM+P** | Offload long-horizon planning to an external **classical planner**, using **PDDL** as the intermediate language; the LLM translates to/from PDDL. |

**Self-reflection** — learn from past actions and self-correct:

| Technique | Shape |
|---|---|
| **ReAct** | Interleave **reasoning** traces with **acting** (tool calls) in a loop, so thought and action inform each other. |
| **Reflexion** | Dynamic memory + heuristic self-evaluation: detect inefficient/hallucinated trajectories, reset them, and store the reflection for next time. |
| **Chain of Hindsight (CoH)** | Fine-tune on **sequences of progressively improved outputs**, each annotated with feedback, so the model learns to revise. |
| **Algorithm Distillation (AD)** | Concatenate many learning-episode trajectories into a long history-conditioned policy — distilling the *learning algorithm itself* for in-context RL. |

## 2. Memory

Weng borrows a human-memory analogy and maps it onto the agent:

| Human memory | LLM-agent analogue |
|---|---|
| **Sensory** (sub-second impressions) | Learned **embeddings** of raw inputs. |
| **Short-term / working** (~7 items, seconds) | **In-context learning** — bounded by the Transformer's finite context window. |
| **Long-term** (vast, durable; explicit + implicit) | An **external vector store** the agent queries to retrieve beyond its context. |

Long-term recall needs **fast** retrieval — **Maximum Inner Product Search
(MIPS)** over the store, approximated by **Approximate Nearest Neighbor (ANN)**
algorithms: **LSH** (hash similar items together), **ANNOY** (random-projection
trees), **HNSW** (multi-layer small-world graphs), **FAISS** (clustering +
coarse-to-fine quantization), **ScaNN** (anisotropic quantization preserving
inner-product ranking).

## 3. Tool use

Extend the LLM with external tools / APIs so it can act beyond text:

- **MRKL** — neuro-symbolic routing of a query through the LLM to specialized
  expert modules (neural or symbolic).
- **TALM** & **Toolformer** — fine-tune the model to decide *when/how* to call tool
  APIs, learned from self-annotated data.
- **HuggingGPT** — the LLM acts as a **task planner**, picking HuggingFace models by
  their descriptions and summarizing results.
- **API-Bank** — a benchmark (53 tools, 264 dialogues) grading tool-augmented LLMs.
- **ChatGPT plugins / function calling** — the practical, deployed form of tool
  invocation.

## 4. Case studies (briefly)

- **ChemCrow** — a chemistry agent with 13 expert tools; beat GPT-4 alone under
  expert review, and exposed how poorly an LLM can **self-evaluate** specialist work.
- **Generative Agents** — 25 sandbox characters whose **memory-stream + retrieval +
  reflection + planning** loop yields emergent social behaviour.
- **AutoGPT / GPT-Engineer** — proof-of-concept autonomous agents (general task
  driving; whole-repo code generation from a spec).

## 5. Challenges (the honest limits)

1. **Finite context length** — caps usable history/instructions; limits
   self-reflection even with a vector store attached.
2. **Long-horizon planning & decomposition** — LLMs plan poorly over long horizons
   and adapt badly to unexpected errors (less robust than human trial-and-error).
3. **Reliability of the natural-language interface** — mis-formatted or
   non-compliant outputs push a parsing/error-handling burden onto surrounding code.

## Why this concept matters here

This decomposition is a **mirror for the workspace's own machinery**, finer than
loop #2's augmented-LLM reading:

- **Memory** — the wiki is the agent's **long-term memory** (an external, durable,
  *curated* store), while a single sprint's context window is its **short-term**
  memory. The compounding the methodology prizes is precisely *writing things into
  long-term memory* instead of letting them die with the context. →
  [[concepts/llm-wiki]]
- **Planning** — the sprint's **plan** step is task decomposition (split the goal
  into tasks each ≤1 context window); the **retro/lint** step is **self-reflection**
  (Reflexion-style: read the trajectory's ground truth, correct course). →
  [[concepts/wiki-operations]]
- **Tool use** — the file/shell tools the agent runs the wiki with are the agent's
  tools; the schema is the documented interface (the ACI of
  [[concepts/agentic-systems]]).
- **The challenges name this workspace's real constraints** — finite context is
  exactly why a sprint splits into ≤1-context tasks and writes to durable pages.

## Related

- Source: [[sources/llm-powered-autonomous-agents]]. Higher-level companion:
  [[concepts/agentic-systems]] (workflows vs. agents; the augmented LLM).
- Bridged concepts (cross-source, loop #3): [[concepts/llm-wiki]] (the wiki as
  long-term memory) · [[concepts/wiki-operations]] (plan/retro as
  decomposition/reflection).
- **Self-applied (loop #4 query):** [[concepts/workspace-as-agent]] uses this
  decomposition as its lens — mapping the workspace onto LLM+Planning+Memory+Tool-use
  and finding where the mapping breaks. Spine: [[index]] · [[log]].
- **Cited by the loop-#5 query:** [[concepts/honesty-as-ground-truth]] draws on
  **Reflexion** (honest failure detection) and the **ChemCrow** finding (an LLM
  self-evaluates specialist work poorly) to argue the honesty invariant must sit
  *outside* the model's self-assessment.
