# Source — "LLM Powered Autonomous Agents" (Lilian Weng)

_Wiki source page · organized derivative of the immutable archive
`raw/llm-powered-autonomous-agents.md`. This page is LLM-owned and may be revised;
the raw archive is read-only. That archive is **non-verbatim** (fetched via
WebFetch through a summarizing model — a byte-exact copy was not securable), so
the **canonical URL is the source of truth** — do not treat any wording here as a
quotation._

- **Canonical URL:** https://lilianweng.github.io/posts/2023-06-23-agent/
- **Raw archive:** `raw/llm-powered-autonomous-agents.md` (non-verbatim summary + URL)
- **Author / title:** Lilian Weng (*Lil'Log*) — "LLM Powered Autonomous Agents"
- **Published:** 2023-06-23
- **Ingested:** 2026-06-30 (loop #3, sprint
  [[sprints/2026-06-30-194500-ingest-llm-powered-autonomous-agents/sprint]])
- **Role in this repo:** the **third** source, and the second on agents. Where
  [[sources/building-effective-agents]] (loop #2) maps the agent landscape at a
  *high level* (workflows vs. agents; the augmented LLM as retrieval+tools+memory),
  this earlier piece supplies a **finer-grained decomposition** —
  **Agent = LLM + Planning + Memory + Tool use** — naming concrete techniques for
  each part. The two are complementary, not redundant; read together they let this
  workspace describe its own agent loop at two zoom levels. See the cross-source
  links below.

## What the source says (structured summary)

**The agent system.** An LLM sits at the centre as the agent's "brain," surrounded
by three components: **planning**, **memory**, and **tool use**. The article's
organizing equation is **Agent = LLM + Planning + Memory + Tool use**. →
[[concepts/agent-components]]

**Planning = task decomposition + self-reflection.**
- *Task decomposition:* **Chain of Thought** (think step by step), **Tree of
  Thoughts** (branch at each step into a searchable tree), **LLM+P** (offload
  long-horizon planning to a classical PDDL planner).
- *Self-reflection:* **ReAct** (interleave reasoning + acting), **Reflexion**
  (dynamic memory + heuristic self-correction of bad trajectories), **Chain of
  Hindsight** (train on progressively improved, feedback-annotated outputs),
  **Algorithm Distillation** (distil the learning algorithm from many episodes for
  in-context RL). → [[concepts/agent-components]]

**Memory.** A human-memory analogy (sensory / short-term / long-term) maps to the
agent: short-term memory ≈ **in-context learning** bounded by the finite context
window; long-term memory ≈ an **external vector store** queried for fast retrieval
via **Maximum Inner Product Search (MIPS)** using ANN algorithms (LSH, ANNOY,
HNSW, FAISS, ScaNN). → [[concepts/agent-components]]

**Tool use.** Extend the LLM with external tools/APIs: **MRKL** (route to expert
modules), **TALM** / **Toolformer** (fine-tune to call tool APIs), **HuggingGPT**
(LLM as task planner over a model zoo), **API-Bank** (a tool-use benchmark),
**ChatGPT plugins / function calling** (practical tool invocation). →
[[concepts/agent-components]]

**Case studies.** **ChemCrow** (chemistry agent with 13 expert tools, beating
GPT-4 alone under expert review); **Generative Agents** (25 sandbox characters
whose memory-stream + reflection + planning loop produces emergent social
behaviour); proof-of-concept demos **AutoGPT** and **GPT-Engineer**.

**Challenges.** Three named limits: **finite context length**; **long-horizon
planning & task decomposition** (and brittle recovery from unexpected errors); and
the **reliability of the natural-language interface** (mis-formatted / non-compliant
outputs push a parsing burden onto the surrounding code).

## How this repo relates to this source

This source's vocabulary describes the workspace's own machinery one level deeper
than loop #2's did:

- **Memory** — the Loop-Engineering wiki is exactly Weng's **long-term memory**: an
  *external, durable store the agent retrieves from*, as opposed to short-term
  in-context memory bounded by the context window. The [[concepts/llm-wiki]]
  contrast (synthesized pages vs. re-retrieved raw chunks) is the *curated* version
  of that store. → [[concepts/llm-wiki]]
- **Planning + self-reflection** — the sprint's **plan** step (decompose the goal
  into tasks each ≤1 context window) is task decomposition; the **retro/lint** step
  is self-reflection (Reflexion-style: inspect the trajectory, correct course). →
  [[concepts/wiki-operations]]
- **The component decomposition refines the augmented LLM** — Weng's planning /
  memory / tool-use are a finer split of the retrieval+tools+memory "augmented LLM"
  from [[sources/building-effective-agents]], with **planning** promoted to a
  first-class component. → [[concepts/agentic-systems]]

## Concepts extracted from this source

- [[concepts/agent-components]] — the **LLM + Planning + Memory + Tool use**
  decomposition, with the concrete techniques for each component, the case
  studies, and the three challenges.

## Related

- Spine: [[index]] · [[log]]. Sprint:
  [[sprints/2026-06-30-194500-ingest-llm-powered-autonomous-agents/sprint]].
- Prior sources: [[sources/llm-wiki-karpathy]] (loop #1) ·
  [[sources/building-effective-agents]] (loop #2, the other agent source).
  Previous activity:
  [[activities/2026-06-30-193059-ingest-building-effective-agents]].
- Skill used to ingest this source: [[skills/ingest-source]].
