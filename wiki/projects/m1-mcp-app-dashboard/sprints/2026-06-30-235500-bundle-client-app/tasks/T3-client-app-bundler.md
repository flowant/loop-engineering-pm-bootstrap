# T3 — The client Apps + the single-file bundler

_Task of [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/sprint]]._

**Op:** build (client App + bundler). **Status:** done.

## Goal

Author the ext-apps **client Apps** and the bundler that turns each into one
self-contained `dist/<app>.html`.

- `ui/dashboard.html` + `ui/dashboard.js`: imports `App` from
  `@modelcontextprotocol/ext-apps` + `{ STYLE_CSS, dashboardBodyHTML }` from
  `../src/render-html.js`; injects `STYLE_CSS`; sets `app.ontoolresult` (re-fetch+render on
  a host-pushed result); `await app.connect()`; fetches `{ stats, activities }` via
  `callServerTool('status_dashboard')` + `callServerTool('status_list')`; renders into
  `document.body`. Honest states: "Connecting…" before data; a visible error message if a
  `callServerTool` rejects.
- `ui/list.html` + `ui/list.js`: same bootstrap, `listBodyHTML`, fetches `status_list`.
- `build.mjs`: uses vite's `build()` + `viteSingleFile()` to bundle **each** entry
  separately into `dist/<app>.html`.
- `package.json`: add `vite` + `vite-plugin-singlefile` **devDeps**, a `build` script
  (`node build.mjs`), bump version `0.3.0` → `0.4.0`.

## Verification

- [x] `node build.mjs` produces `dist/dashboard.html` **and** `dist/list.html`.
- [x] Each bundle is **one file**: exactly one inline `<script type="module">`, **no**
      `<script src>` / `<link href>` / `url(http…)` (resource-ref self-containment).
- [x] Each bundle carries **ext-apps traces** (`mcp-app` / `ui/initialize` /
      `callServerTool`) and **inline CSS** (a `STYLE_CSS` token is present in-file).
- [x] Each bundle references the server tools it calls (`status_dashboard` / `status_list`).
- [x] `dist/` stays gitignored; only `package.json` + `package-lock.json` are committed.

## Result

Done — two client Apps + `build.mjs`; `vite`/`vite-plugin-singlefile` devDeps; `0.4.0`;
both bundles self-contained. See the sprint Log.
