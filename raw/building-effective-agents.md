# [NON-VERBATIM ARCHIVE] Building Effective Agents — Anthropic

> **This is NOT a verbatim copy.** It was fetched via an automated tool
> (WebFetch) that converts the page to markdown and passes it through a small
> summarizing model, so the wording below is **model-processed, not the
> original text**. A byte-exact copy could not be secured. The **canonical URL
> is the source of truth** — do not quote any phrasing here as if it were the
> author's. This file is an immutable archive in the `raw/` layer; the LLM-owned
> derivative lives at `wiki/sources/building-effective-agents.md`.

- **Canonical URL:** https://www.anthropic.com/engineering/building-effective-agents
- **Authors:** Erik Schluntz and Barry Zhang (Anthropic).
- **Published:** December 19, 2024.
- **Archived:** 2026-06-30 (loop #2), via WebFetch (non-verbatim).

---

## Summary (model-processed, non-verbatim)

### 1. Agentic systems: workflows vs. agents

"**Agentic systems**" is the umbrella term for all LLM-based autonomous
implementations. Within it, two architectures are distinguished:

- **Workflows** — systems where LLMs and tools are orchestrated through
  **predefined code paths**.
- **Agents** — systems where LLMs **dynamically direct their own processes and
  tool usage**, retaining control over how they accomplish tasks.

The critical difference is *flexibility*: agents make autonomous decisions;
workflows follow predetermined routes.

### 2. The building block: the augmented LLM

The foundation of agentic systems is an LLM augmented with:

- **Retrieval** — model-generated search queries that pull in external info.
- **Tools** — selected and invoked by the model to act on services/APIs.
- **Memory** — the model decides what information to retain across steps.

Augmentations should be tailored to the use case and given clear, well-documented
interfaces.

### 3. Workflow patterns (five)

| Pattern | One-line description |
|---|---|
| **Prompt chaining** | Sequential LLM calls, each processing the previous output; programmatic validation "gates" can sit between steps. Trades latency for higher accuracy on decomposable tasks. |
| **Routing** | Classify an input, then direct it to a specialized downstream task (separation of concerns). |
| **Parallelization — sectioning** | Break a task into independent subtasks run in parallel for speed. |
| **Parallelization — voting** | Run the same task several times to get diverse outputs / a confidence signal. |
| **Orchestrator–workers** | A central LLM dynamically decomposes unpredictable subtasks, delegates to worker LLMs, and synthesizes their results. |
| **Evaluator–optimizer** | An iterative loop: one LLM generates while another evaluates and gives feedback, repeating until good enough. |

### 4. Autonomous agents

Agents begin from a user command or discussion, then **plan and operate
independently**, optionally returning to the human for more information or
judgement. They depend on **ground truth from the environment at each step**
(e.g. tool-call results, code execution) to assess progress.

- **When to use:** open-ended problems where the number of steps is hard or
  impossible to predict and a fixed path cannot be hardcoded.
- **Guardrails / stopping conditions:** a **maximum number of iterations** to
  keep control; **extensive testing in sandboxed environments** plus appropriate
  guardrails; human checkpoints where judgement is needed.

### 5. Simplicity-first guidance (when to use what)

- **Find the simplest solution possible, and only increase complexity when
  needed.** Agentic systems trade **latency and cost** for better task
  performance — so the trade must pay off.
- A single LLM call with retrieval / in-context examples is usually enough.
- **Workflows** give predictability and consistency for well-defined tasks.
- **Agents** are the choice when flexibility and model-driven decision-making are
  needed at scale.
- "Consider adding complexity *only* when it demonstrably improves outcomes."

### 6. On frameworks

Frameworks (e.g. Claude Agent SDK, Strands Agents SDK, Rivet, Vellum) simplify
low-level plumbing and speed up setup, but they add **extra layers of abstraction
that can obscure the underlying prompts and responses**, making debugging harder
and tempting you to add complexity where a simpler setup would do. Recommendation:
**start with raw LLM APIs**; if you adopt a framework, **understand the underlying
code**.

### 7. Three core implementation principles

1. **Simplicity** — keep the agent's design straightforward.
2. **Transparency** — explicitly show the agent's planning steps.
3. **Agent–Computer Interface (ACI)** — craft it carefully through thorough tool
   documentation and testing; investing in ACI deserves as much effort as
   human–computer interface (HCI) design.

### Appendices (mentioned)

- **Agents in practice:** customer support, and coding agents, as domains where
  agentic systems pay off.
- **Prompt-engineering your tools:** tool definitions/documentation deserve the
  same care as top-level prompts (the ACI point, applied).
