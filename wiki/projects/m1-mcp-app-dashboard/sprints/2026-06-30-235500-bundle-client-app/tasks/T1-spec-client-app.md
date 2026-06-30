# T1 — Spec the bundled client App (spec-first, before any code)

_Task of [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/sprint]]._

**Op:** build (spec). **Status:** done.

## Goal

Extend [[projects/m1-mcp-app-dashboard/spec]] with the **loop-#11 delta**, committed
**before** any `services/` code (schema §9 spec-first; provable from `git log`).

- **§13 — the bundled client App surface.**
  - The `ui/` source shape: `ui/{dashboard,list}.{html,js}`.
  - The **client bootstrap contract**: each `.js` imports `App` from
    `@modelcontextprotocol/ext-apps`, sets `app.ontoolresult`, calls `await app.connect()`,
    fetches the model with `callServerTool` (dashboard → `status_dashboard` + `status_list`;
    list → `status_list`), and **renders into the DOM** with the shared pure renderer.
  - The **bundle**: `vite` + `vite-plugin-singlefile` → `dist/<app>.html`, **one
    self-contained file** (inline `<script type="module">`, inline CSS, zero external
    resource refs). `dist/` is a gitignored build artifact the `verify_command` rebuilds.
  - The **server** serves each App resource via `readFileSync(dist/<app>.html)` (MIME
    `text/html;profile=mcp-app`, unchanged). This **supersedes** §11.3's server-rendered
    resource: the resource now carries **no** baked-in wiki data (the data arrives at
    runtime via the App session).
  - **Self-containment redefined.** A bundle that inlines its libraries legitimately
    contains **library URL strings**, so self-containment is judged by **resource
    references** — no `<script src>`, no `<link href>`, no CSS `url(http…)` — **not** by
    the absence of bare `http(s)://`.
  - The shared, browser-bundlable **`src/render-html.js`** (pure; no `node:fs`).
  - The **`--http` view stays server-rendered** (§9 unchanged) — a plain browser has no
    host to `connect()` to.
- **§14 — the extended `verify_command`** (build the bundles, then assert the
  bundled-client-App contract + the shared renderer in node + prior server-side
  regression; drop the loop-#10 "resource carries live count / == GET / body" checks).

## Verification

- [x] §13 + §14 written; the **exact** bundle/contract rules stated (reproducible).
- [x] Committed **before** the `services/` edits (T2–T5) — `git log` proves it.
- [x] §1 history note updated; §1–§12 left intact (delta, not rewrite).

## Result

Done — spec §13 (bundled client App) + §14 (extended `verify_command`) added before any
code. See the sprint Log.
