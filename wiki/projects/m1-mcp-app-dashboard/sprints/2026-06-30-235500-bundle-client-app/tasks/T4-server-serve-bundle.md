# T4 — Serve the bundled client App from the server

_Task of [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/sprint]]._

**Op:** build (server). **Status:** done.

## Goal

Point each App resource at the **bundled client App**; keep `--http` server-rendered.

- `src/server.js`: each `registerAppResource` `resources/read` callback now returns
  `readFileSync(<here>/../dist/<app>.html, 'utf8')` (the bundled client App), MIME
  `text/html;profile=mcp-app` (unchanged). A clear error if the bundle is missing (build
  not run). The App tools' `_meta.ui.resourceUri` and the plain `status_item` tool are
  **unchanged**.
- The `--http` view is **unchanged** — `GET /` still returns
  `renderDashboardHTML(buildModel(WIKI_ROOT))` (server-rendered, self-contained), and
  `GET /api/status` the JSON model. (A plain browser has no host to `connect()` to.)
- Update the code `README.md`: the App UI is now a **bundled client App** (imports the
  ext-apps runtime, connects, fetches, renders), built by `npm run build`; the honest
  boundary (server-side exposure proven; host render user-verified).

## Verification

- [x] `resources/read` of each `ui://` returns the bundle bytes (mcp-app MIME), self-
      contained, deterministic between reads — asserted in T5.
- [x] `--http` `GET /` still server-rendered + self-contained + live counts — T5 regression.
- [x] App tool `_meta.ui.resourceUri` unchanged; `status_item` still plain — T5 regression.

## Result

Done — App resources serve the bundled client App via `readFileSync`; `--http` unchanged;
README refreshed. See the sprint Log.
