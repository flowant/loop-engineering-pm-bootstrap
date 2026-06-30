# services/m1-mcp-app-dashboard

The **code** for the `m1-mcp-app-dashboard` project — a local **ext-apps MCP App
server** over a deterministic, read-only data layer for the LLM wiki in this repo. The
**data layer has no LLM, no clock, no random, never writes**; only the stdio MCP
transport takes a dependency (`@modelcontextprotocol/sdk` + `@modelcontextprotocol/ext-apps`).
It runs in two modes:

- **stdio MCP App** (default) — three tools: `status_dashboard` (counts) and
  `status_list` (the activity timeline) are **App tools** carrying
  `_meta.ui.resourceUri = ui://m1-dashboard/<name>.html`; `status_item` (open one
  activity by id) is a plain tool. Each UI resource is a **bundled ext-apps client App**
  (`dist/<app>.html`, built by `npm run build`) — **not** server-rendered HTML: the host
  opens an **App session**, the client App `connect()`s, fetches the data from the tools
  via `callServerTool`, and renders into the DOM. That client bootstrap is what makes the
  host render the UI (a static HTML blob does not — see the honest boundary).
- **`--http` view** — a fully **self-contained** inline-HTML dashboard (no external
  CDN/library), **server-rendered**, you can eyeball in a plain browser — no host
  required (a plain browser has no MCP host to `connect()` to).

> **Honest boundary.** The smoke proves the **server side**: each UI resource is a
> **bundled client App** (one inline module script, ext-apps traces, inline CSS, zero
> external resource references, referencing the tools it calls), served with the mcp-app
> MIME; and the **shared renderer** is correct in node. It does **not** prove a host
> (Claude Desktop) actually opens the App session and *paints* the DOM — that needs a real
> host + browser and is **user-verified** (rebuild + restart the host).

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
│   ├── dashboard.{html,js}  # imports App -> ontoolresult -> connect -> callServerTool ->
│   └── list.{html,js}       #   render into the DOM (the bundle the host actually renders)
├── src/
│   ├── wiki-stats.js   # pure read-only data layer — computeStats / listActivities /
│   │                   #   readActivity (path-confined) / buildModel  (NO dependency)
│   ├── render-html.js  # pure, browser-bundlable renderer: STYLE_CSS + body builders
│   │                   #   (client App) + document wrappers (--http). NO node:fs.
│   └── server.js       # mode dispatch: ext-apps MCP App server (stdio, serves the
│                       #   bundled client Apps)  OR  --http server-rendered view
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

- **`status_dashboard`** — no input; returns the counts both as a JSON `content` text
  block and as `structuredContent`:

  ```json
  { "activities": 9, "concepts": 7, "sources": 3, "skills": 3, "sprints": 9 }
  ```

- **`status_list`** — no input; returns the activity timeline as
  `{ count, activities: [{ id, date, time, slug, title }] }`, oldest first. `count`
  always equals `status_dashboard.activities`.
- **`status_item`** — input `{ id }`; opens one activity and returns
  `{ id, title, bytes, lines, content }` (the raw markdown). **Read-only and
  path-confined** to `wiki/activities/` — a traversal or unknown id returns `isError`.

(Numbers are whatever the wiki currently holds — computed live from the files, never
hard-coded. The exact contracts are in `spec.md` §3.1 / §7 / §8.)

## The App UI resources (ext-apps client Apps)

`status_dashboard` and `status_list` are **App tools**: each carries
`_meta.ui.resourceUri` pointing at a UI resource the host renders. Two App resources serve
that UI (`resources/list` / `resources/read`, MIME `text/html;profile=mcp-app`):

| resource uri | bundle | what it does |
| --- | --- | --- |
| `ui://m1-dashboard/status_dashboard.html` | `dist/dashboard.html` | connects an App session, fetches `status_dashboard` + `status_list`, renders the five counts + the timeline |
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

`GET /` serves a **fully self-contained** HTML dashboard (the five counts + the activity
timeline) — no `<script src>`, no `<link href>`, no CDN, so it renders with no network.
`GET /api/status` returns the same model as JSON (`{ stats, activities }`). The page is a
pure function of the wiki files (no clock/random), so it is byte-identical between
requests on an unchanged wiki.
