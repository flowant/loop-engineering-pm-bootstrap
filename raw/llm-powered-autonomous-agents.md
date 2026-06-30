# [NON-VERBATIM ARCHIVE] LLM Powered Autonomous Agents — Lilian Weng

> **This is NOT a verbatim copy.** It was fetched via an automated tool
> (WebFetch) that converts the page to markdown and passes it through a small
> summarizing model, so the wording below is **model-processed, not the
> original text**. A byte-exact copy could not be secured. The **canonical URL
> is the source of truth** — do not quote any phrasing here as if it were the
> author's. This file is an immutable archive in the `raw/` layer; the LLM-owned
> derivative lives at `wiki/sources/llm-powered-autonomous-agents.md`.

- **Canonical URL:** https://lilianweng.github.io/posts/2023-06-23-agent/
- **Author:** Lilian Weng (blog: *Lil'Log*).
- **Title:** "LLM Powered Autonomous Agents".
- **Published:** June 23, 2023.
- **Archived:** 2026-06-30 (loop #3), via WebFetch (non-verbatim).

---

## Summary (model-processed, non-verbatim)

### 0. Overview — the agent system

The article positions an **LLM as the cognitive core ("brain")** of an autonomous
agent, surrounded by three complementary components. The recurring decomposition
is:

> **Agent = LLM + Planning + Memory + Tool use**

- **Planning** — task decomposition + self-reflection, for handling complexity.
- **Memory** — short-term (in-context) and long-term (external vector store).
- **Tool use** — calling external APIs / expert modules to extend the model.

### 1. Planning

**Task decomposition** — break a hard task into manageable sub-steps:

- **Chain of Thought (CoT)** — prompt the model to "think step by step,"
  decomposing a hard task into a sequence of simpler reasoning steps.
- **Tree of Thoughts (ToT)** — generalize CoT by exploring multiple reasoning
  branches at each step, forming a tree searched by BFS/DFS with a classifier (or
  vote) evaluating states.
- **LLM+P** — offload long-horizon planning to an external **classical planner**,
  using **PDDL** (Planning Domain Definition Language) as the intermediate
  representation; the LLM translates to/from PDDL.

**Self-reflection** — let the agent learn from past actions and correct itself:

- **ReAct** — interleave **reasoning** traces and **acting** (tool calls) in a
  loop, so thought and action inform each other.
- **Reflexion** — give the agent dynamic memory + a self-reflection step;
  heuristics detect inefficient or hallucinated trajectories and reset them, with
  reflections stored to improve later attempts.
- **Chain of Hindsight (CoH)** — fine-tune on **sequences of progressively
  improved outputs**, each annotated with feedback, so the model learns to revise
  toward better answers.
- **Algorithm Distillation (AD)** — concatenate many learning-episode trajectories
  into a long history-conditioned policy, distilling the *learning algorithm
  itself* for in-context reinforcement learning.

### 2. Memory

**Human-memory analogy:**

- **Sensory memory** — fleeting impressions of raw input (sub-second).
- **Short-term / working memory** — a few items (~7), held for seconds.
- **Long-term memory** — effectively unlimited, long duration; split into
  **explicit/declarative** (facts, events) and **implicit/procedural** (skills).

**Mapping to an LLM agent:**

- Sensory memory ≈ learned **embeddings** of raw inputs.
- Short-term memory ≈ **in-context learning**, bounded by the Transformer's finite
  context window.
- Long-term memory ≈ an **external vector store** the agent queries to retrieve
  information beyond its context.

**Fast retrieval — Maximum Inner Product Search (MIPS)** via **Approximate Nearest
Neighbor (ANN)** algorithms:

- **LSH** (Locality-Sensitive Hashing) — hash similar items into the same buckets.
- **ANNOY** — random-projection trees (hierarchical binary splits).
- **HNSW** (Hierarchical Navigable Small World) — multi-layer small-world graphs.
- **FAISS** — vector quantization via clustering, coarse-to-fine search.
- **ScaNN** — anisotropic vector quantization that preserves inner-product ranking.

### 3. Tool use

Augment the LLM with external tools / APIs:

- **MRKL** — neuro-symbolic architecture routing a query through the LLM to
  specialized expert modules (neural or symbolic).
- **TALM** (Tool-Augmented LMs) and **Toolformer** — fine-tune the model to decide
  when and how to call tool APIs, using self-annotated data.
- **ChatGPT Plugins / function calling** — practical implementations letting the
  LLM call developer-provided or self-defined tool APIs.
- **HuggingGPT** — the LLM acts as a **task planner**, selecting HuggingFace models
  by their descriptions and summarizing their results.
- **API-Bank** — a benchmark of 53 API tools across 264 dialogues, grading
  tool-augmented LLMs at three capability levels.

### 4. Case studies

- **ChemCrow** — a scientific-discovery agent with 13 expert-designed chemistry
  tools (synthesis, drug/materials design); expert evaluation favored it over
  GPT-4 alone, and exposed the difficulty of LLM **self-evaluation** on
  domain-specific work.
- **Generative Agents** — 25 LLM-driven characters in a Sims-like sandbox; emergent
  social behavior from an integrated **memory stream + retrieval + reflection +
  planning/reacting** loop.
- **Proof-of-concept demos** — **AutoGPT** (autonomous natural-language agent
  driving search, files, code, image tools) and **GPT-Engineer** (generates a
  whole code repo from a spec via clarifying dialogue + stepwise build).

### 5. Challenges / limitations

1. **Finite context length** — caps how much history/instruction fits; limits
   self-reflection even with a vector store bolted on.
2. **Long-horizon planning & task decomposition** — LLMs struggle to plan over
   long horizons and to adjust plans when an unexpected error appears (less robust
   than human trial-and-error).
3. **Reliability of the natural-language interface** — model outputs may be
   mis-formatted or fail to follow instructions, so agent code must shoulder a
   parsing/error-handling burden; reliability is a real question for complex
   workflows.
