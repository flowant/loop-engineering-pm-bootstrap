# T5 — Smoke: build the bundles, assert the new contract + regression

_Task of [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/sprint]]._

**Op:** build (smoke). **Status:** done.

## Goal

Extend `test/smoke.mjs` to prove the loop-#11 contract over the real interface, by
equivalence, reporting an honest PASS count.

- **Build first.** The smoke runs `node build.mjs` (execSync) so `dist/<app>.html` exists;
  the `verify_command` stays a single self-contained `node test/smoke.mjs`.
- **(a) Bundled client App** (per `resources/read` of each `ui://`): mcp-app MIME; exactly
  one inline `<script type="module">`; **ext-apps traces** (`mcp-app` / `ui/initialize` /
  `callServerTool`); **inline CSS** (a `STYLE_CSS` token in-file); references the server
  tools it calls; **self-contained by resource reference** (no `<script src>` / `<link
  href>` / `url(http…)`) — **not** "no `http(s)://`"; deterministic between two reads.
- **(b) Shared renderer in node.** Import `render-html.js`, render `dashboardBodyHTML` /
  `listBodyHTML` over `buildModel(WIKI_ROOT)`; assert the **live** timeline count + the
  first/last real ids appear, text is HTML-escaped, two renders identical — the same
  function the client App runs in the browser.
- **(c) Regression.** Every loop-#8/#9 tool assertion + the loop-#9 `--http` curl checks +
  the loop-#10 App-tool `_meta.ui` + `resources/list` mcp-app MIME. **Drop** the loop-#10
  "dashboard resource carries the live count" / "== `--http` `GET /` body" checks (the
  bundle now carries **no** baked-in data — assert that inversion instead, honestly).

## Verification

- [x] Smoke **spawns the real server**, speaks **real JSON-RPC** + **real curl**; builds
      the bundles first.
- [x] Every asserted value == an **independent re-count** computed a different way; **no
      hard-coded number**.
- [x] Negative cases fire (unknown tool → `isError`, unknown method → `-32601`, unknown
      resource → `-32602`, traversal id → `isError`).
- [x] Prints `smoke PASS N/N` (equal), exits 0; `N` is the literal program output.

## Result

Done — smoke builds the bundles + asserts (a)+(b)+(c); **smoke PASS N/N, exit 0** (the
real count is in the sprint Log / activity). See the sprint Log.
