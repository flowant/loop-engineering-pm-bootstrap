# Concept — Wiki operations (ingest / query / lint)

_Common concept · extracted from [[sources/llm-wiki-karpathy]] in loop #1._

The wiki layer of the [[concepts/three-layer-architecture]] is kept alive by
three recurring operations. Together they are how the [[concepts/llm-wiki]]
stays current and trustworthy rather than rotting.

## Ingest

Process **one new source at a time**: read it, discuss the takeaways, write a
summary page, and update every entity/concept page and cross-reference the
source touches. In a mature wiki a single ingest commonly touches **~10–15
pages**; in a young wiki it touches far fewer (this loop #1 touched 4 — one
source page plus three concept pages — recorded honestly, not inflated).

## Query

Search the wiki's pages and **synthesize an answer with citations** to them.
When a query surfaces something valuable that the wiki does not yet hold, **file
that finding back** into the wiki as a new or extended page — so asking
questions also grows the knowledge base, not just consumes it.

## Lint

**Periodically health-check** the wiki: look for contradictions, stale claims,
orphan pages (unreachable from the spine), and missing or broken cross-
references. Lint is maintenance, not authoring — it keeps the compounding
artifact internally consistent as it grows. A *pre-emptive* lint right after an
ingest catches dangling links before they accumulate.

## The spine these operations maintain

- `index.md` — the **spine**: a content-oriented catalog (pages grouped by
  category, each with a one-line summary; updated whenever a page is added or
  retired) **and** the chronological timeline, carried by its **Activities**
  section (the activity files listed in time order).
- `activities/` — the **single chronological timeline**: one 5W1H file per loop,
  each recording exactly one operation `<op>` (one of these three, plus
  `bootstrap`, `refactor`, `sprint`, `skill`, …). This is both the time-ordered
  record and the detailed record.

> **History (loop #7):** the wiki formerly kept a second, terse chronological
> record — `wiki/log.md`, with `## [YYYY-MM-DD] <op> | <title>` headers — parallel
> to the `activities/` timeline. The two were redundant, so `log.md` was
> **abolished** in loop #7 ([[activities/2026-06-30-213000-refactor-abolish-log]]);
> `activities/` (indexed by `index.md`) is now the sole timeline.

As the wiki scales, optional CLI tooling (e.g. a search command) can assist
these operations.

## Relation to the operating loop

In this workspace these operations are the *content* work that happens **inside**
a Loop-Engineering sprint (`MANUAL.md` §2.5): a sprint plans, executes (often an
ingest/query/lint), records a 5W1H activity, runs a retro, and may evolve a
skill. The `<op>` recorded on each **activity** (and its `index.md` entry) names
which operation a given loop ran.

## Cross-source: the operations as agentic workflows (added loop #2)

_Enriched by the second source, [[sources/building-effective-agents]] — the gist's
"one source touches several pages" pattern in action._

Read through Anthropic's vocabulary of [[concepts/agentic-systems]], these
operations map onto named patterns — which is useful because it tells us *which
parts are predefined paths and which are open-ended*:

- **Ingest** is essentially a **prompt-chaining workflow**: a fixed sequence
  (read source → write source page → extract/extend concepts → register in spine →
  lint), with the lint acting as the programmatic **gate** at the end. A
  predefined path, run the same way each loop — which is exactly why it is a good
  candidate to harden into a **skill** (see `MANUAL.md` §2.5 evolve).
- **Lint** is an **evaluator** step: it checks the artifact against criteria
  (links resolve, no orphans, no stale claims) and reports PASS/FAIL — the
  evaluator half of an **evaluator–optimizer** loop, where the "optimizer" is the
  next edit that fixes what lint flags.
- The **sprint loop as a whole** is the **autonomous-agent loop**: act (run an
  operation) → observe **ground truth from the environment** (lint output, file
  state, test results) → decide the next step → stop on the goal (the source's
  "stopping condition"). The recall-at-plan-time step is what gives the loop its
  memory between iterations.

The payoff of naming them: a *workflow* (predefined, repeated) is precisely what
the "twice → skill" rule is built to capture; an *agent loop* (open-ended) is not.
That distinction is why `ingest` becomes the workspace's first skill.

## Cross-source: plan & retro as planning & self-reflection (added loop #3)

_Enriched by the third source, [[sources/llm-powered-autonomous-agents]] — mapping
these operations onto Weng's agent components ([[concepts/agent-components]])._

Loop #2 read these operations as agentic *workflows*. Weng's **planning** and
**self-reflection** components name two of the sprint's own steps from the inside:

- The sprint's **plan** step — decompose the goal into tasks each ≤1 context
  window — is Weng's **task decomposition** (the Chain-of-Thought / subgoal split,
  applied to a whole loop rather than a single prompt).
- The **retro / lint** step is **self-reflection** in Reflexion's sense: read the
  trajectory's **ground truth** (lint output, what worked / what didn't), store the
  lesson, and correct the next loop. The "twice → skill" **evolve** rule is
  reflection that *changes the policy* — close to Algorithm Distillation's idea of
  distilling the learning itself, not just the answer.

So these operations are not only workflows (loop #2) but also exercise the
**planning + memory + reflection** an autonomous agent needs: the wiki supplies the
long-term **memory** half ([[concepts/llm-wiki]]), and plan/retro supply the
planning and reflection.

## Related

- Sources: [[sources/llm-wiki-karpathy]] (origin) ·
  [[sources/building-effective-agents]] (cross-source, loop #2) ·
  [[sources/llm-powered-autonomous-agents]] (cross-source, loop #3). Pattern:
  [[concepts/llm-wiki]]. Structure: [[concepts/three-layer-architecture]].
  Agentic framing: [[concepts/agentic-systems]] · [[concepts/agent-components]].
  Self-application (loop #4 query): [[concepts/workspace-as-agent]] draws on the
  plan/retro reading here (planning + self-reflection), and corrects "a sprint =
  planning" — planning is one *step inside* the sprint, not the whole loop.
  Spine: [[index]].
  Cited by the loop-#5 query: [[concepts/honesty-as-ground-truth]] makes this page's
  **retro/lint = self-reflection on ground truth** (and **lint = evaluator
  PASS/FAIL**) the loop home of the honesty invariant.
