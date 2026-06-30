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

- `index.md` — content-oriented catalog: pages grouped by category, each with a
  one-line summary; updated whenever a page is added or retired.
- `log.md` — append-only chronological record with parseable headers
  (`## [YYYY-MM-DD] <op> | <title>`), where `<op>` is exactly one of these
  operations (plus `bootstrap`, `sprint`, `skill`, …).

As the wiki scales, optional CLI tooling (e.g. a search command) can assist
these operations.

## Relation to the operating loop

In this workspace these operations are the *content* work that happens **inside**
a Loop-Engineering sprint (`MANUAL.md` §2.5): a sprint plans, executes (often an
ingest/query/lint), records a 5W1H activity, runs a retro, and may evolve a
skill. The `<op>` logged in `log.md` names which operation a given loop ran.

## Related

- Source: [[sources/llm-wiki-karpathy]]. Pattern: [[concepts/llm-wiki]].
  Structure: [[concepts/three-layer-architecture]]. Spine: [[index]] · [[log]].
