# Concept — Agentic systems (workflows vs. agents)

_Common concept · extracted from [[sources/building-effective-agents]] in loop #2._

**Agentic systems** is the umbrella term for software where one or more LLMs drive
behaviour with some autonomy. The central distinction the source draws is between
two architectures along an axis of **flexibility vs. predictability**:

- **Workflows** — LLMs and tools orchestrated through **predefined code paths**.
  The control flow is written by a human; the LLM fills in the steps. Predictable,
  debuggable, consistent.
- **Agents** — the LLM **dynamically directs its own process and tool usage**,
  deciding what to do next rather than following a fixed path. Flexible, but
  harder to predict and control.

Neither is "better": the source's governing rule is **simplicity-first** — find
the simplest thing that works and add complexity only when it *demonstrably*
improves outcomes, because agentic systems trade **latency and cost** for task
performance.

## The building block: the augmented LLM

Every pattern below is built on one primitive — an LLM **augmented** with:

- **Retrieval** — the model generates its own search queries to pull in context.
- **Tools** — the model selects and invokes tools to act on the world.
- **Memory** — the model decides what to carry across steps.

Each augmentation should have a clear, well-documented interface. In *this*
workspace the augmented LLM is concrete: the **wiki is the memory**, `raw/` + the
wiki are the **retrieval** corpus, and the file/shell tools are the **tools** (see
the cross-source sections of [[concepts/llm-wiki]] and
[[concepts/three-layer-architecture]]).

## The five workflow patterns

| Pattern | Shape | Good for |
|---|---|---|
| **Prompt chaining** | Sequential LLM calls; each step consumes the previous output. Optional programmatic **gates** between steps. | A task that decomposes into a fixed sequence; trade latency for accuracy. |
| **Routing** | Classify the input, then dispatch to a specialized handler. | Distinct input categories that each deserve their own prompt/tooling (separation of concerns). |
| **Parallelization — sectioning** | Split into independent subtasks run concurrently, then combine. | Subtasks that don't depend on each other; speed. |
| **Parallelization — voting** | Run the *same* task several times; aggregate. | Diverse outputs or a confidence signal (e.g. majority vote). |
| **Orchestrator–workers** | A central LLM decomposes a task on the fly, delegates to workers, synthesizes. | Tasks whose subtasks **can't be predicted** in advance. |
| **Evaluator–optimizer** | One LLM generates; another evaluates and gives feedback; loop until good. | Tasks with clear evaluation criteria where iteration helps. |

(The first five are *workflows* — predefined paths. Orchestrator–workers is the
bridge toward agents: the decomposition itself is model-driven.)

## Autonomous agents

An **agent** starts from a human command or discussion, then **plans and operates
independently**, looping: choose an action → take it via tools → read the
resulting **ground truth from the environment** (tool results, code execution,
test output) → decide the next action. It returns to the human at checkpoints for
information or judgement.

- **When to use:** open-ended problems where the **number of steps can't be
  predicted** and a fixed path can't be hardcoded.
- **Control:** because the loop is open-ended, it needs **stopping conditions** (a
  maximum-iteration cap), **sandboxed testing**, and **guardrails**. Ground-truth
  feedback at each step is what keeps the loop honest rather than drifting.

## Three implementation principles

The source closes on three principles that apply whether you build a workflow or
an agent:

1. **Simplicity** — keep the design as simple as the task allows.
2. **Transparency** — explicitly **show the planning steps**, so behaviour is
   inspectable.
3. **Agent–Computer Interface (ACI)** — design the tool surface (documentation,
   naming, examples, error messages, testing) with **as much care as a
   human-computer interface**. A model is only as effective as the tools it can
   understand and use.

## On frameworks

Frameworks accelerate setup but add abstraction that can **obscure the underlying
prompts and responses** and tempt over-engineering. Prefer starting from raw LLM
APIs; if you adopt a framework, understand its underlying code. This is the
simplicity-first principle applied to tooling choices.

## Why this concept matters here

Loop Engineering is itself an agentic system. Naming the patterns gives this
workspace a vocabulary to describe — and critique — its own operating loop:

- The sprint loop (plan → execute → record → retro → evolve) is mostly a
  **workflow** (a predefined code path), while the inner work of a sprint is the
  **autonomous-agent loop** (act → observe lint/test ground truth → iterate). →
  [[concepts/wiki-operations]]
- The wiki is the agent's **memory**; compounding that memory is what makes the
  loop improve. → [[concepts/llm-wiki]]
- The raw/wiki/schema split is the **augmented-LLM substrate**, and the schema
  embodies **simplicity-first**. → [[concepts/three-layer-architecture]]

## Related

- Source: [[sources/building-effective-agents]]. Bridged concepts:
  [[concepts/llm-wiki]] · [[concepts/wiki-operations]] ·
  [[concepts/three-layer-architecture]]. Spine: [[index]] · [[log]].
