# Wiki Index

Content-oriented catalog of this LLM wiki. Every wiki page is listed here under
a category with a one-line summary; new knowledge is filed here as it is
created. For the time-ordered record of activity, see [[log]].

Conventions for this wiki are defined in the schema (`/CLAUDE.md`). Wiki-links
use `[[page]]` (paths are relative to `wiki/`, the `.md` extension omitted).

## Meta
- [[index]] — this catalog.
- [[log]] — append-only chronological activity log.

## Activities
_Single timeline of all activity records — common + project — under
`activities/`, named `YYYY-MM-DD-HHMMSS-<slug>.md`._
- [[activities/2026-06-30-190842-bootstrap-setup-complete]] — bootstrap setup (steps 1–3) complete; awaiting first user goal.
- [[activities/2026-06-30-192056-ingest-llm-wiki-gist]] — loop #1: ingested the "LLM Wiki" source into a source page + 3 concept pages; pre-emptive lint clean.

## Skills
_Common, project-agnostic skills under `skills/` (each `<name>/SKILL.md`). This
folder is the symlink target the CLI tool discovers skills through._
- _(none yet.)_

## Concepts
_Common concept pages under `concepts/`. (Folder created in loop #1.)_
- [[concepts/llm-wiki]] — the LLM-wiki pattern: a compounding, LLM-maintained markdown KB vs. classic re-retrieval RAG.
- [[concepts/three-layer-architecture]] — raw sources / wiki / schema, and how this repo instantiates each layer.
- [[concepts/wiki-operations]] — ingest / query / lint, the operations that keep the wiki current.

## Sources
_Organized external material derived from `raw/`, under `sources/`. (Folder
created in loop #1.)_
- [[sources/llm-wiki-karpathy]] — summary of Karpathy's "LLM Wiki" (the pattern this whole workspace is built on); raw archive is non-verbatim, canonical URL is source of truth.

## Sprints
_Common sprint records under `sprints/<time-slug>/`. (Folder created in loop #1.)_
- [[sprints/2026-06-30-192056-ingest-llm-wiki-gist/sprint]] — loop #1: ingest the "LLM Wiki" source. **Result: goal met** (source + 3 concepts, spine updated, lint clean, no skill yet — honest).

## Projects
_Per-project isolated namespaces under `projects/<project-id>/`. Each holds its
own `{skills,concepts,sources,sprints}/` + `README.md`._
- _(none yet — created when the first user goal arrives.)_
