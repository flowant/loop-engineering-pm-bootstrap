# Project — `m1-mcp-app-dashboard`

_The **first project** in this workspace (created loop #8), and the first to apply
this methodology to building a **software product**. Per-project namespace under
`wiki/projects/m1-mcp-app-dashboard/` (schema §5). Registered in the spine:
[[index]]._

## What this is

A **local ext-apps MCP App server** for THIS wiki. It began (loop #8) as a single
read-only `status_dashboard` tool over a **pure data layer over the wiki files** (no LLM,
no clock, no random — smoke-tested by equivalence) and grew, loop by loop, into a charted,
navigable, interactive **viewer**. As of loop #15 it exposes **five tools** — four
**read-only** (`status_dashboard` counts + three inline-SVG charts; `status_list` the
timeline; `status_item` opens any wiki doc; `status_category` lists one category) and **one
gated WRITE** (`status_page_save`, the **sole writer**, isolated in `src/save.js`,
**DENY-BY-DEFAULT**: registered only under `ALLOW_WRITE=1` + stdio).

"m1" was milestone 1: the smallest honest slice — one tool, one set of counts. The arc
reaches **m1 PARITY** at loop #15: the same surface that *shows* the wiki can now *edit*
it, behind a deny-by-default gate. Each milestone is a separate `build` loop with its own
`spec.md` delta and smoke test.

### Enabling the editor (read-only is the default)

The write tool is **absent** from `tools/list` unless the stdio server is run with
`ALLOW_WRITE=1`. In a host (e.g. Claude Desktop) set it in the server config —
`"env": { "ALLOW_WRITE": "1" }` — then **rebuild** the bundles (`npm run build`) and
**restart** the host. With no `ALLOW_WRITE` the product is exactly the loop-#8–#14
read-only App.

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
- **ext-apps App (loop #10) — done.** Made the dashboard a real **ext-apps MCP App** (rebuilt
  on `@modelcontextprotocol/sdk` + `…/ext-apps`): `status_dashboard`/`status_list` became App
  tools with `_meta.ui.resourceUri`, served via two `ui://` resources (mcp-app MIME). Spec §11–§12,
  **smoke PASS 52/52**, **dogfood → build-mcp-tool v2**. See
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-234500-build-ext-apps-app/sprint]].
- **Bundled client App (loop #11) — done.** The `ui://` resources became **bundled ext-apps
  CLIENT Apps** (`vite-plugin-singlefile` → one self-contained `dist/<app>.html`; data fetched
  live through the App session), with a shared pure `render-html.js`. Spec §13–§14,
  **smoke PASS 65/65**, **dogfood → v3**. See
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/sprint]].
- **Interactive multi-color viewer (loop #12) — done.** Per-op color chips + card tones +
  **drill-down** (click a row/link/`[[ref]]` → `status_item` → render in a single sandboxed
  iframe with a home↔item back-stack), two **hand-rolled** pure renderers (`md-render`,
  `mermaid-svg`), `getDoc`/`resolveDoc` + a `--http /doc/<ref>` route. Spec §15–§16,
  **smoke PASS 107/107**, **dogfood → v4**. See
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235900-build-interactive-viewer/sprint]].
- **Card → category navigation + sort/refresh (loop #13) — done.** The five count **cards
  became clickable**: a card drills into a **category list** (`status_category`, the **fourth**
  tool) of that category's items (back-stack generalized to **home↔category↔doc**), each item
  clickable through to its doc; the lists gain **sort** (by name / by recency, pure
  `sortCategoryItems`) and **refresh** (re-pull). New pure `listCategory` (existing functions
  unchanged) + a `--http /category/<cat>?sort=` route. The honest new gate: `listCategory` is a
  second view of what `computeStats` counts, so `count == list length == a shell re-count`. Spec
  §17–§18. Still **READ-ONLY**, CSP-safe, hand-rolled. See
  [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-001500-build-category-nav/sprint]].
- **Three inline-SVG charts (loop #14) — done.** The flat counts gained three hand-rolled
  inline-SVG charts of the wiki's distributions — a sprint-status **donut**, an
  activities-per-day **sparkline**, op-distribution **horizontal bars** — fed by three pure
  read-only aggregates (`sprintStatusCounts`/`activitiesByDay`/`opCounts`) + `computeDashboard`.
  The honest gate generalized to **`Σ aggregate == the count == a shell re-count`** (the drift
  gate in three shapes; zero faked chart numbers). Spec §19–§20, **smoke PASS 158/158**,
  **dogfood → v6**. Still **READ-ONLY**. See
  [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-003000-build-svg-charts/sprint]].
- **Gated editor — the first WRITE (loop #15) — done · m1 PARITY.** Ended the read-only era:
  added **`status_page_save`** (now **5 tools**), the **sole writer** isolated in `src/save.js`,
  a **DENY-BY-DEFAULT** gate — **G1** registered only under `ALLOW_WRITE=1` + stdio · **G2**
  `realpathSync` path-confine · **G3** server-authoritative frontmatter · **G4** sha256 optimistic
  concurrency · **G6** explicit-pathspec git + an append-only audit log — each **smoke-tested
  negatively against a temp fixture wiki**. The client viewer gained an in-place **✎ Edit**
  (probe + textarea + debounced live preview + dirty guard + reload-after-save). The read-only
  data layer (`wiki-stats.js`) stays **unchanged**. A write has no equivalence twin, so the
  verification is **adapted** (gate negatives + a lossless round-trip; a real `commit:true` is
  unit-tested, not asserted live; the host editor is user-verified). Spec §21–§22. See
  [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-010000-build-gated-editor/sprint]].
