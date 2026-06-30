# services/m1-mcp-app-dashboard

The **code** for the `m1-mcp-app-dashboard` project — a minimal local **MCP server**
over a deterministic, read-only data layer for the LLM wiki in this repo. **No
dependencies, no LLM, no clock, no random.** It runs in two modes:

- **stdio MCP** (default) — three tools: `status_dashboard` (counts), `status_list`
  (the activity timeline), `status_item` (open one activity by id).
- **`--http` view** — a fully **self-contained** inline-HTML dashboard (no external
  CDN/library) you can eyeball in a browser.

This is the code tree; it lives **outside** the wiki by design (schema §9). The
project's wiki artifacts (overview, the authoritative spec, the build sprint) live
at `wiki/projects/m1-mcp-app-dashboard/` — see its `README.md` and **`spec.md`** (the
contract this code is built to).

## Layout

```
services/m1-mcp-app-dashboard/
├── package.json        # "type":"module", no dependencies; scripts: start, http, smoke
├── src/
│   ├── wiki-stats.js   # pure read-only data layer — computeStats / listActivities /
│   │                   #   readActivity (path-confined) / buildModel
│   ├── render.js       # pure, self-contained HTML renderer for the --http view
│   └── server.js       # mode dispatch: stdio JSON-RPC 2.0 MCP server  OR  --http view
└── test/
    └── smoke.mjs       # spawns the server, speaks real JSON-RPC AND curls the --http
                        # view; asserts vs an independent re-count; prints `smoke PASS N/N`
```

## Run

```sh
# stdio MCP server (reads JSON-RPC from stdin, writes to stdout):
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

## The `--http` view

`GET /` serves a **fully self-contained** HTML dashboard (the five counts + the activity
timeline) — no `<script src>`, no `<link href>`, no CDN, so it renders with no network.
`GET /api/status` returns the same model as JSON (`{ stats, activities }`). The page is a
pure function of the wiki files (no clock/random), so it is byte-identical between
requests on an unchanged wiki.
