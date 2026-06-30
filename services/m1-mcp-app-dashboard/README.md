# services/m1-mcp-app-dashboard

The **code** for the `m1-mcp-app-dashboard` project — a local **ext-apps MCP App
server** over a deterministic, read-only data layer for the LLM wiki in this repo. The
**data layer has no LLM, no clock, no random, never writes**; only the stdio MCP
transport takes a dependency (`@modelcontextprotocol/sdk` + `@modelcontextprotocol/ext-apps`).
It runs in two modes:

- **stdio MCP App** (default) — three tools: `status_dashboard` (counts) and
  `status_list` (the activity timeline) are **App tools** carrying
  `_meta.ui.resourceUri = ui://m1-dashboard/<name>.html`; `status_item` (open one
  activity by id) is a plain tool. Two **App resources** serve each UI HTML
  (`resources/read`, MIME `text/html;profile=mcp-app`), rendered from the live wiki — so
  a host (e.g. Claude Desktop) can render the dashboard from the tool.
- **`--http` view** — a fully **self-contained** inline-HTML dashboard (no external
  CDN/library) you can eyeball in a plain browser, no host required.

> **Honest boundary.** The smoke proves the **server side** of the ext-apps App
> contract (the UI is advertised, the resource is served, the bytes are self-contained
> and live). It does **not** prove a host actually *renders* that resource — there is no
> host in the test loop.

This is the code tree; it lives **outside** the wiki by design (schema §9). The
project's wiki artifacts (overview, the authoritative spec, the build sprint) live
at `wiki/projects/m1-mcp-app-dashboard/` — see its `README.md` and **`spec.md`** (the
contract this code is built to).

## Layout

```
services/m1-mcp-app-dashboard/
├── package.json        # "type":"module"; deps: @modelcontextprotocol/{sdk,ext-apps};
│                       #   scripts: start, http, smoke  (node_modules is gitignored)
├── src/
│   ├── wiki-stats.js   # pure read-only data layer — computeStats / listActivities /
│   │                   #   readActivity (path-confined) / buildModel  (NO dependency)
│   ├── render.js       # pure, self-contained HTML renderers (dashboard + list views)
│   └── server.js       # mode dispatch: ext-apps MCP App server (stdio)  OR  --http view
└── test/
    └── smoke.mjs       # spawns the server, speaks real JSON-RPC (tools + App resources)
                        # AND curls the --http view; asserts vs an independent re-count;
                        # prints `smoke PASS N/N`
```

## Run

```sh
# stdio ext-apps MCP App server (reads JSON-RPC from stdin, writes to stdout):
node src/server.js

# Local browser view (self-contained HTML; default port 8717, or pass one):
node src/server.js --http 8717        # then open http://127.0.0.1:8717/
# (npm run http  also works)

# Run the smoke test (the spec's verify_command):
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

## The App UI resources (ext-apps)

`status_dashboard` and `status_list` are **App tools**: each carries
`_meta.ui.resourceUri` pointing at a UI resource the host can render. Two App resources
serve that HTML (`resources/list` / `resources/read`, MIME `text/html;profile=mcp-app`):

| resource uri | content |
| --- | --- |
| `ui://m1-dashboard/status_dashboard.html` | the five counts + the activity timeline |
| `ui://m1-dashboard/status_list.html` | the activity timeline as a list |

Each is rendered from the **live wiki** at read time by the same pure renderers as the
`--http` view, so the dashboard resource is **byte-identical to `GET /`**, fully
self-contained (inline CSS, no external CDN/library → no CSP allowlist needed), and
byte-identical between reads. The exact contract is `spec.md` §11.

## The `--http` view

`GET /` serves a **fully self-contained** HTML dashboard (the five counts + the activity
timeline) — no `<script src>`, no `<link href>`, no CDN, so it renders with no network.
`GET /api/status` returns the same model as JSON (`{ stats, activities }`). The page is a
pure function of the wiki files (no clock/random), so it is byte-identical between
requests on an unchanged wiki.
