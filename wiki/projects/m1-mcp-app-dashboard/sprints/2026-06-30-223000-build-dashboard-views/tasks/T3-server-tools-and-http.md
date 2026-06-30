# T3 [build: server] — register two tools + add the `--http` view mode

_Sprint: [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/sprint]]._

## Goal

Extend `src/server.js` without breaking the loop-#8 stdio contract:

- **Mode dispatch.** If `process.argv` contains `--http`, start an HTTP server (do
  **not** attach the stdin JSON-RPC loop). Otherwise run the existing stdio MCP loop.
- **Two new tools** in stdio mode — added to `tools/list` and dispatched in
  `tools/call`:
  - `status_list` → `{ content:[text], structuredContent:{ count, activities } }`.
  - `status_item` → input `{ id }`; on a valid, existing id return
    `{ content:[text], structuredContent:{ id, title, bytes, lines, content } }`; on an
    invalid/unknown id return `{ isError:true, content:[text] }` (in-band, per MCP).
- **`--http [port]` mode** — `node:http` server, port from the `--http` arg / `PORT`
  env / default `8717`:
  - `GET /` → `200 text/html; charset=utf-8`, `renderDashboardHTML(buildModel(WIKI_ROOT))`.
  - `GET /api/status` → `200 application/json`, `buildModel(WIKI_ROOT)`.
  - anything else → `404`.
  - On listen, print one `m1-http listening on <port>` line to **stdout** (a startup
    log, not page output) so the smoke knows it is ready.

Still **dependency-free** (only `node:*`), still **read-only**.

## Verification (PASS/FAIL)

- PASS if (stdio) `tools/list` includes all three tools and `tools/call` for the two
  new tools returns the spec shapes incl. the negative `status_item` case; (http) the
  server listens and `GET /`, `GET /api/status`, and a 404 path behave as specified.
  Asserted formally in T4. FAIL otherwise.

## Result

Done — see the sprint log entry for T3.
