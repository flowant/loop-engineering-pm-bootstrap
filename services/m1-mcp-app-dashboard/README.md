# services/m1-mcp-app-dashboard

The **code** for the `m1-mcp-app-dashboard` project — a local **ext-apps MCP App
server** over a deterministic, read-only data layer for the LLM wiki in this repo. The
**data layer has no LLM, no clock, no random, never writes**; only the stdio MCP
transport takes a dependency (`@modelcontextprotocol/sdk` + `@modelcontextprotocol/ext-apps`).
It runs in two modes:

- **stdio MCP App** (default) — **four tools**: `status_dashboard` (the five counts
  **plus three inline-SVG charts** — a sprint-status **donut**, an activities-per-day
  **sparkline**, and an op-distribution **bar chart**) and `status_list` (the activity
  timeline) are **App tools** carrying `_meta.ui.resourceUri = ui://m1-dashboard/<name>.html`;
  `status_item` (open one wiki doc by `ref` or legacy `id`) and `status_category` (list one
  category's items) are plain tools. Each UI resource is a **bundled ext-apps client App**
  (`dist/<app>.html`, built by `npm run build`) — **not** server-rendered HTML: the host
  opens an **App session**, the client App `connect()`s, fetches the data from the tools via
  `callServerTool`, and renders into the DOM. As of loop #14 the UI is an **interactive,
  multi-color VIEWER with charts + category navigation**: the home shows the **three charts**
  + per-op color chips + per-card tones; **drill-down** — click a card → a category list, a
  timeline row / a related link / an in-doc `[[ref]]` → that doc (rendered by the hand-rolled
  markdown + mermaid renderers), in a **single iframe** with a home↔category↔doc back-stack,
  with **sort** + **refresh**. Still **read-only**.
- **`--http` view** — a fully **self-contained** inline-HTML dashboard (no external
  CDN/library), **server-rendered** — the **three charts** + the counts (clickable cards) +
  the timeline — you can eyeball in a plain browser, no host required (a plain browser has no
  MCP host to `connect()` to). **`GET /category/<cat>?sort=`** and **`GET /doc/<ref>`** routes
  server-render one category list / one wiki doc (markdown + mermaid).

> **Honest boundary.** The smoke proves the **server side + the pure renderers in node**:
> each UI resource is a **bundled client App** (one inline module script, ext-apps traces,
> inline CSS, zero external resource references, referencing the tools it calls) served with
> the mcp-app MIME; the hand-rolled `md-render`/`mermaid-svg` produce the right strings (in
> node and over `--http /doc` via `curl`); the data layer resolves + confines correctly. It
> does **not** prove a host (Claude Desktop) actually opens the App session, **paints the
> charts, handles a click, swaps the iframe, and paints** the DOM — the charts + interactive
> drill-down need a real host + browser and are **user-verified** (rebuild + restart the host).

This is the code tree; it lives **outside** the wiki by design (schema §9). The
project's wiki artifacts (overview, the authoritative spec, the build sprint) live
at `wiki/projects/m1-mcp-app-dashboard/` — see its `README.md` and **`spec.md`** (the
contract this code is built to).

## Layout

```
services/m1-mcp-app-dashboard/
├── package.json        # "type":"module"; deps @modelcontextprotocol/{sdk,ext-apps};
│                       #   devDeps vite + vite-plugin-singlefile; scripts: start, http,
│                       #   build, smoke   (node_modules + dist are gitignored)
├── build.mjs           # bundles each ui/<app>.html into one self-contained dist/<app>.html
│                       #   (vite + vite-plugin-singlefile)
├── ui/                 # the ext-apps CLIENT App source (authored, not bundled)
│   ├── client-runtime.js    # shared: connect, multi-color home, drill-down via event
│   │                        #   delegation into a SINGLE iframe + home<->item back-stack
│   ├── dashboard.{html,js}  # thin entry: App + fetchModel -> mountViewer
│   └── list.{html,js}       # thin entry (timeline only) -> mountViewer
├── src/
│   ├── wiki-stats.js   # pure read-only data layer — computeStats / listActivities /
│   │                   #   readActivity / getDoc / resolveDoc / listCategory + the loop-#14
│   │                   #   aggregates (sprintStatusCounts / activitiesByDay / opCounts) +
│   │                   #   computeDashboard / buildModel  (NO dependency)
│   ├── md-render.js    # pure HAND-ROLLED markdown -> HTML (zero libs, no node:fs)
│   ├── mermaid-svg.js  # pure HAND-ROLLED mermaid (flowchart/graph) -> inline SVG
│   ├── render-html.js  # pure, browser-bundlable renderer: STYLE_CSS (multi-color) + body
│   │                   #   builders + document wrappers + doc/category renderers + the three
│   │                   #   inline-SVG charts (donut/sparkline/hbars). NO node:fs.
│   └── server.js       # mode dispatch: ext-apps MCP App server (stdio, serves the
│                       #   bundled client Apps)  OR  --http server-rendered view (+ /doc/<ref>)
├── dist/               # BUILD ARTIFACT (gitignored): dist/<app>.html, rebuilt by the
│                       #   verify_command — never committed
└── test/
    └── smoke.mjs       # builds the bundles, spawns the server, speaks real JSON-RPC
                        # (tools + App resources) AND curls the --http view; asserts vs an
                        # independent re-count; prints `smoke PASS N/N`
```

## Run

```sh
# Build the bundled client Apps into dist/ (required before the server serves them):
npm run build

# stdio ext-apps MCP App server (reads JSON-RPC from stdin, writes to stdout):
node src/server.js

# Local browser view (self-contained server-rendered HTML; default port 8717, or pass one):
node src/server.js --http 8717        # then open http://127.0.0.1:8717/
# (npm run http  also works)

# Run the smoke test (the spec's verify_command — it builds the bundles itself):
node test/smoke.mjs      # or: npm run smoke
```

The wiki root defaults to `../../../wiki` (the repo's wiki). Override with the
`WIKI_ROOT` environment variable to point at a different wiki.

## The tools

- **`status_dashboard`** — no input; returns the five counts **plus three chart
  aggregates** both as a JSON `content` text block and as `structuredContent` — the five
  counts at the top level (unchanged), the aggregates under `charts`:

  ```json
  {
    "activities": 14, "concepts": 7, "sources": 3, "skills": 4, "sprints": 14,
    "charts": {
      "sprintStatus": [{ "status": "done", "count": 13 }, { "status": "in-progress", "count": 1 }],
      "activitiesByDay": [{ "date": "2026-06-30", "count": 13 }, { "date": "2026-07-01", "count": 1 }],
      "opCounts": [{ "op": "build", "count": 6 }, { "op": "ingest", "count": 3 }]
    }
  }
  ```

  Each aggregate is a **partition of a count** the layer already derives, so its Σ equals
  that count (`Σ sprintStatus == sprints`, `Σ activitiesByDay == Σ opCounts == activities`)
  — the charts can show **no fabricated number**.
- **`status_list`** — no input; returns the activity timeline as
  `{ count, activities: [{ id, date, time, slug, title }] }`, oldest first. `count`
  always equals `status_dashboard.activities`.
- **`status_item`** — input `{ ref }` (any wiki doc, e.g. `concepts/llm-wiki`,
  `skills/lint`, `activities/<id>`) **or** legacy `{ id }` (an activity); opens the doc
  and returns `{ ref, path, stem, title, bytes, lines, content }` (the raw markdown).
  **Read-only and path-confined** to `wiki/` — a traversal or unknown id/ref returns
  `isError`. (`spec.md` §8 generalized by §15.2.)
- **`status_category`** — input `{ category }` (one of `activities` | `concepts` |
  `sources` | `skills` | `sprints`); lists that category's items as
  `{ category, count, items: [{ ref, label, title, order }] }`, each `ref` openable via
  `status_item`. **A second view of `status_dashboard`'s counts** — `count` always equals
  `status_dashboard.<category>`. Unknown category → `isError`. (`spec.md` §17.3.)

(Numbers are whatever the wiki currently holds — computed live from the files, never
hard-coded. The exact contracts are in `spec.md` §3.1 / §7 / §8 / §15 / §17 / §19.)

## The App UI resources (ext-apps client Apps)

`status_dashboard` and `status_list` are **App tools**: each carries
`_meta.ui.resourceUri` pointing at a UI resource the host renders. Two App resources serve
that UI (`resources/list` / `resources/read`, MIME `text/html;profile=mcp-app`):

| resource uri | bundle | what it does |
| --- | --- | --- |
| `ui://m1-dashboard/status_dashboard.html` | `dist/dashboard.html` | connects an App session, fetches `status_dashboard` + `status_list`, renders the **three charts** + the five counts + the timeline |
| `ui://m1-dashboard/status_list.html` | `dist/list.html` | connects an App session, fetches `status_list`, renders the timeline |

Each resource is a **bundled ext-apps client App**, not server-rendered HTML: the source
under `ui/` imports `App` from `@modelcontextprotocol/ext-apps`, registers `ontoolresult`,
`connect()`s, fetches the model via `callServerTool`, and renders into the DOM with the
shared `render-html.js`. `npm run build` (vite + `vite-plugin-singlefile`) bundles each into
**one self-contained file** `dist/<app>.html` — one inline `<script type="module">`, inline
CSS, **zero external resource references** (no `<script src>` / `<link href>` / `url(http…)`,
so no CSP allowlist is needed). The bundle carries **no** baked-in wiki data — the counts and
timeline are fetched **live** through the App session. The exact contract is `spec.md` §13.

> **Why a client App and not static HTML?** Loop #10 served these resources as
> server-rendered static HTML and they did not open in Claude Desktop. A host renders a UI
> resource by opening an **App session** with a client App inside it — a static blob gives
> the host nothing to `connect()` to. The client bootstrap is the fix (`spec.md` §13.1).

## The `--http` view

`GET /` serves a **fully self-contained** HTML dashboard (the **three inline-SVG charts** +
the five counts as clickable cards + the activity timeline, multi-color) — no `<script
src>`, no `<link href>`, no CDN, and the chart SVGs carry no `xmlns`, so the page holds no
`http(s)://` at all and renders with no network. `GET /category/<cat>?sort=` server-renders
one category list (sortable by name / recency); `GET /doc/<ref>` server-renders one wiki doc
(markdown via the hand-rolled `md-render`, mermaid fences via `mermaid-svg`); an
unknown/invalid category/ref → `404`. Unlike `GET /`, a rendered doc / category list may
contain external **hyperlink hrefs** (`<a href="https://…">`), so its self-containment is
judged by **resource reference** (no `<script src>` / `<link href>` / `url(http…)`), not by
the absence of bare `http(s)://` (`spec.md` §15.6 / §17.6). `GET /api/status` returns the
same model as JSON (`{ stats, activities }`, where `stats` now carries the chart aggregates).
Every route is a pure function of the wiki files (no clock/random), so it is byte-identical
between requests on an unchanged wiki.
