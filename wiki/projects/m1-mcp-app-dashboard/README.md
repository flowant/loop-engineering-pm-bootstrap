# Project — `m1-mcp-app-dashboard`

_The **first project** in this workspace (created loop #8), and the first to apply
this methodology to building a **software product**. Per-project namespace under
`wiki/projects/m1-mcp-app-dashboard/` (schema §5). Registered in the spine:
[[index]]._

## What this is

A **minimal local stdio MCP server** that exposes one tool, **`status_dashboard`**,
returning **deterministic** counts about THIS wiki — how many activities, concepts,
sources, skills, and sprints it holds. It is a **pure, read-only data layer over the
wiki files**: no LLM, no clock, no random — its output is a function of the files
alone, so it can be smoke-tested by equivalence.

"m1" is milestone 1: the smallest honest slice — one tool, one set of counts, proven
over real JSON-RPC. Later milestones may add views and more tools; each is a separate
`build` loop with its own `spec.md` delta and smoke test.

## Where things live (the code-vs-wiki separation, schema §9)

| Concern | Location |
| --- | --- |
| **Code** (the server, data layer, smoke test) | `services/m1-mcp-app-dashboard/` — repo root, **outside** the wiki |
| **Wiki artifacts** (this README, the spec, sprints) | `wiki/projects/m1-mcp-app-dashboard/` — this namespace |

Both trees share the `<project-id>` `m1-mcp-app-dashboard`, so they pair by name.
The code never lives under `wiki/`; the wiki never holds implementation — only prose
and contracts.

- **Contract:** [[projects/m1-mcp-app-dashboard/spec]] — the data/tool contract + the
  `verify_command` the build must satisfy (written **before** the code, schema §9).
- **Build loop:** [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]]
  (loop #8 — the first build).

## Namespace layout (schema §5)

```
wiki/projects/m1-mcp-app-dashboard/
├── README.md     # this file
├── spec.md       # the tool/data contract + verify_command
├── skills/       # project-only skills    (none yet)
├── concepts/     # project-only concepts  (none yet)
├── sources/      # project-only sources   (none yet)
└── sprints/      # this project's sprints (loop #8 build sprint)
```

## Isolation (schema §5)

This namespace is **isolated**: no cross-project imports — it never directly
references another project's contents, and nothing here is promoted to a common
asset (`wiki/skills`, `wiki/concepts`) until **two or more** projects use it.

## Status

- **m1 (loop #8) — done.** `status_dashboard` tool — counts of activities · concepts ·
  sources · skills · sprints, over real JSON-RPC, **smoke PASS 14/14**. Built spec-first;
  deterministic read-only data layer (no LLM). See
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]].
- **Views (loop #9) — done.** Grew it into a **usable minimal view**: two more read-only
  tools — `status_list` (the activity timeline) and `status_item` (open one activity by
  id, **path-confined**) — plus a **`--http`** local-view mode serving a **fully
  self-contained** inline-HTML dashboard (no external CDN/library). Spec delta first
  ([[projects/m1-mcp-app-dashboard/spec]] §7–§10), smoke over real JSON-RPC **+ a `curl`**
  of the view: **smoke PASS 36/36**. See
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/sprint]].
