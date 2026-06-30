# Source — "Building Effective Agents" (Anthropic)

_Wiki source page · organized derivative of the immutable archive
`raw/building-effective-agents.md`. This page is LLM-owned and may be revised;
the raw archive is read-only. That archive is **non-verbatim** (fetched via
WebFetch through a summarizing model — a byte-exact copy was not securable), so
the **canonical URL is the source of truth** — do not treat any wording here as a
quotation._

- **Canonical URL:** https://www.anthropic.com/engineering/building-effective-agents
- **Raw archive:** `raw/building-effective-agents.md` (non-verbatim summary + URL)
- **Authors / title:** Erik Schluntz and Barry Zhang (Anthropic) — "Building
  Effective Agents"
- **Published:** 2024-12-19
- **Ingested:** 2026-06-30 (loop #2, sprint
  [[sprints/2026-06-30-193059-ingest-building-effective-agents/sprint]])
- **Role in this repo:** the **second** source. Where [[sources/llm-wiki-karpathy]]
  explains *why a markdown wiki*, this one supplies the vocabulary of **agentic
  systems** — and, read against the first source, reframes this whole workspace
  (an LLM maintaining a wiki through a sprint loop) as an instance of an
  *augmented LLM* running an *agentic workflow*. See the cross-source links below.

## What the source says (structured summary)

**Agentic systems = workflows + agents.** "Agentic systems" is the umbrella for
LLM-driven autonomous implementations. It splits into **workflows** (LLMs + tools
orchestrated through *predefined code paths*) and **agents** (the LLM
*dynamically directs* its own process and tool use). The axis between them is
flexibility vs. predictability. → [[concepts/agentic-systems]]

**The building block: the augmented LLM.** Everything is built on one LLM
augmented with **retrieval**, **tools**, and **memory** — the model issues its own
search queries, calls tools, and decides what to keep across steps. Augmentations
should have clear, well-documented interfaces. → [[concepts/agentic-systems]]

**Five workflow patterns.** *Prompt chaining* (sequential calls with optional
programmatic gates); *routing* (classify, then send to a specialist); *
parallelization* in two forms — *sectioning* (independent subtasks in parallel)
and *voting* (same task run several times); *orchestrator–workers* (a central LLM
decomposes, delegates, synthesizes); *evaluator–optimizer* (generate ↔ critique
loop). → [[concepts/agentic-systems]]

**Autonomous agents.** Start from a command, then plan and act independently,
using **ground truth from the environment at each step** (tool results, code
execution) to judge progress; return to the human at checkpoints. Use them for
**open-ended problems** where the step count can't be predicted. Control them with
**stopping conditions** (a max-iteration cap), **sandboxed testing**, and
guardrails.

**Simplicity first.** "Find the simplest solution possible, and only increase
complexity when needed." Agentic systems trade **latency and cost** for
performance, so the trade must pay off: a single augmented LLM call often
suffices; workflows add consistency for well-defined tasks; full agents are for
flexibility at scale.

**On frameworks.** They speed setup but add abstraction that can obscure the
underlying prompts/responses and tempt over-engineering. Start from raw LLM APIs;
if you adopt a framework, understand its underlying code.

**Three implementation principles.** **Simplicity** of design · **transparency**
(show the agent's planning steps) · a carefully crafted **agent–computer interface
(ACI)** (tool docs + testing deserve as much effort as HCI).

## How this repo relates to this source

This workspace is, in this source's own terms, an **augmented LLM** (the wiki is
its **memory**; `raw/` + the wiki are its **retrieval** corpus; the file tools are
its **tools**) running a mostly-**workflow** process — the Loop-Engineering sprint
(plan → execute → record → retro → evolve) is a *predefined code path*, while the
inner act-observe-iterate of a sprint resembles the **autonomous-agent loop**
(observe ground truth = lint / tests). The cross-source enrichment in loop #2
threads this reading into the existing concepts:

- [[concepts/llm-wiki]] — the wiki as the *memory* of an augmented LLM.
- [[concepts/wiki-operations]] — ingest/query/lint and the sprint loop as agentic
  workflows / the agent loop.
- [[concepts/three-layer-architecture]] — raw/wiki/schema as the augmented-LLM
  substrate, and the *simplicity-first* principle behind the schema.

## Concepts extracted from this source

- [[concepts/agentic-systems]] — the workflows-vs-agents taxonomy, the augmented
  LLM, the five workflow patterns, the autonomous-agent loop, and the three
  implementation principles.

## Related

- Spine: [[index]] · [[log]]. Sprint:
  [[sprints/2026-06-30-193059-ingest-building-effective-agents/sprint]].
- Prior source: [[sources/llm-wiki-karpathy]] (loop #1). Previous activity:
  [[activities/2026-06-30-192056-ingest-llm-wiki-gist]].
