# T3 [build: server + deps] — rebuild the stdio server on McpServer + ext-apps

**Op:** build. **Status:** done.

Rewrite `services/m1-mcp-app-dashboard/src/server.js`'s **stdio mode** onto the official
SDK; keep the `--http` mode (loop #9) unchanged. The **data layer is untouched** — still
the pure `wiki-stats.js`.

## Do

- Imports: `McpServer` (`@modelcontextprotocol/sdk/server/mcp.js`),
  `StdioServerTransport` (`…/server/stdio.js`), `registerAppTool` / `registerAppResource`
  / `RESOURCE_MIME_TYPE` (`@modelcontextprotocol/ext-apps/server`), `z` (`zod`).
- **App tools** (`registerAppTool`, empty input, `_meta.ui.resourceUri`):
  - `status_dashboard` → counts (content text JSON + `structuredContent`).
  - `status_list` → `{ count, activities }`.
- **Plain tool** (`server.registerTool`, input `{ id: z.string() }`):
  - `status_item` → raw markdown + metadata; invalid/unknown id → `isError`.
- **App resources** (`registerAppResource`, MIME `text/html;profile=mcp-app`), each
  rendered from the **live wiki** via `buildModel(WIKI_ROOT)`:
  - `ui://m1-dashboard/status_dashboard.html` → `renderDashboardHTML`.
  - `ui://m1-dashboard/status_list.html` → `renderListHTML`.
- `runStdio()` → `await server.connect(new StdioServerTransport())`. Entry dispatch
  unchanged (`--http` → `runHttp`, else `runStdio`).
- `package.json` → add the two deps, bump to `0.3.0`, refresh the description; commit
  `package.json` + `package-lock.json` (`node_modules` stays gitignored). Update the code
  `README.md` (App surface).

## Verification

- [x] `tools/list` over JSON-RPC shows the two App tools with `_meta.ui.resourceUri`
  and `status_item` without `_meta.ui`. → PASS (asserted in T4).
- [x] `resources/list`/`resources/read` serve both UI HTMLs with the mcp-app MIME type.
  → PASS (asserted in T4).
- [x] The data layer (`wiki-stats.js`) is **unchanged**; determinism preserved. → PASS.
