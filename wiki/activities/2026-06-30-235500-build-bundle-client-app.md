# Loop #11 — Make the App UI a bundled client App (fourth BUILD)

_Activity record · 5W1H · written at completion. Previous activity:
[[activities/2026-06-30-234500-build-ext-apps-app]]. Sprint:
[[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/sprint]]._

## Human prompt (verbatim)

> Run the ELEVENTH sprint (loop #11). The #10 static-HTML UI resource still does not render in Claude Desktop. The REAL cause: an ext-apps App's UI resource is NOT static HTML — it must be a bundled ext-apps CLIENT APP that imports the ext-apps App runtime, calls `connect`, handles tool results (`ontoolresult` / `callServerTool`), and renders into the DOM, so the host creates an App session.
>
> Replace the UI with a bundled client App: author the source as `ui/{dashboard,list}.{html,js}`, bundle each with `vite-plugin-singlefile` into `dist/<app>.html` (ONE self-contained file: a `<script type=module>`, inline CSS/SVG, ZERO external refs), and have the server return `dist/<app>.html` via `readFileSync`. Extract a pure `render-html.js` (no `node:fs`, browser-bundlable, shared by server and client App). Spec-first. Smoke + assert the bundle is self-contained (module script present, ext-apps traces present, inline CSS, zero external refs); report the real count. Honest: the server-side "bundled client App is exposed" is provable by smoke; the host's actual render is user-verified (rebuild + restart). Close the sprint.
>
> Build-sprint rules (every step #8-15):
> - You are on git branch `validate-en/run-3-1-3-2` (already checked out). Commit step by step with rich before/after messages (this becomes video narration). Do not squash.
> - CODE LIVES OUTSIDE THE WIKI: all code under `services/m1-mcp-app-dashboard/`. The wiki namespace holds only README/spec.md/sprints. Never put code under wiki/.
> - SPEC-FIRST: update the project spec.md (contract + verify_command) before building, then build to it.
> - DETERMINISTIC VERIFICATION: each build sprint ends with a SMOKE TEST over the real interface (JSON-RPC / node / curl) asserting and REPORTING the real PASS count. Never fake a count.
> - ENGLISH ONLY for everything a viewer sees (UI strings, sample/rendered data, comments, commits, activities). Code identifiers may stay. Never write a Korean character. Ignore MANUAL.ko.md.
> - A remote exists but DO NOT push. Never touch outside this folder. Honest retro (no-skill / no-change valid). Where the HOST (Claude Desktop) actually rendering/connecting is beyond deterministic node proof, say so honestly — the server side is what your smoke proves.

## 5W1H

- **What** — Ran loop #11, the wiki's **fourth `build`**, extending
  `m1-mcp-app-dashboard` to fix the real cause of loop #10's non-render: each ext-apps App
  UI resource is now a **bundled ext-apps CLIENT App** instead of server-rendered static
  HTML. Authored the client App source under `ui/` (`dashboard.{html,js}`,
  `list.{html,js}`) — each imports `App` from `@modelcontextprotocol/ext-apps`, registers
  `ontoolresult`, calls **`connect()`** (the `ui/initialize` handshake that makes the host
  open an **App session**), fetches the model with **`callServerTool`**
  (`status_dashboard` + `status_list` for the dashboard; `status_list` for the list), and
  **renders into the DOM** with the shared renderer. Bundled **each** entry with **`vite` +
  `vite-plugin-singlefile`** into **one self-contained** `dist/<app>.html` (one inline
  `<script type="module">`, inline CSS, **zero external resource references**). The server
  now serves each App resource via **`readFileSync(dist/<app>.html)`**. Extracted the pure,
  **browser-bundlable** `src/render-html.js` (no `node:fs`) shared by the server's `--http`
  view (server-rendered) **and** the client App (DOM render). Proved it with a smoke that
  **builds the bundles first**, then asserts the bundled-client-App contract + the shared
  renderer in node + every prior server-side assertion: **`smoke PASS 65/65`, exit 0**.
  Then — this being the **fourth** build — **dogfooded [[skills/build-mcp-tool]] and fixed
  it to v3** (no new skill).
- **Why** — Loop #10 made the tools App tools and served their UI as **server-rendered
  static HTML** — and it still did **not** open in Claude Desktop. The real cause (loop
  #10's honest boundary seeded it): a host renders an ext-apps UI resource by opening an
  **App session** with a **client App** running inside it. A static HTML blob has no client
  bootstrap, so the host has nothing to `connect()` to. The fix is a real client App that
  imports the App runtime, `connect()`s, fetches via `callServerTool`, and renders — exactly
  what this loop builds. The determinism constraint is **unchanged**: the data layer
  (`wiki-stats.js`) and the renderer (`render-html.js`) stay pure functions of the wiki
  files, so the smoke keeps asserting by **equivalence**; the bundle itself carries **no**
  baked-in data (the inversion of loop #10 — data is fetched live through the session). And
  because `build` has now happened **four** times, the evolve step is a **dogfood + fix**,
  not a mint.
- **Who** — The agent (Claude Code, Opus 4.8), unattended, on branch
  `validate-en/run-3-1-3-2`.
- **When** — 2026-06-30, ~23:55–24:?? (estimate; same-day, after loop #10's ~23:45).
- **Where** — **Code (outside the wiki):** `services/m1-mcp-app-dashboard/` — new `ui/`
  (`dashboard.{html,js}`, `list.{html,js}`), new `build.mjs`, `src/render.js` →
  `src/render-html.js` (refactored), `src/server.js` (App resources serve the bundle),
  `test/smoke.mjs` (extended), `package.json` (0.4.0 + devDeps + `build` script),
  `package-lock.json`, `README.md`. `src/wiki-stats.js` was **not touched**. `dist/` is a
  gitignored build artifact (rebuilt by the verify_command, never committed). **Wiki
  namespace:** [[projects/m1-mcp-app-dashboard/spec]] (the loop-#11 delta §13–§14) and this
  loop's `sprints/2026-06-30-235500-bundle-client-app/`. **Skill fixed:**
  [[skills/build-mcp-tool]] → **v3** (the bundled-client-App generalization). **Spine:**
  [[index]] (Activities · Skills · Projects). This activity. **Not touched:** `raw/`,
  `MANUAL.md` / `MANUAL.ko.md`.
- **How** — One project sprint, created first, then steps committed one per commit (no
  squash):
  1. **plan** — opened the sprint
     ([[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/sprint]]),
     recalling the spine + all ten loops + four skills + schema §5/§7/§9 + the existing
     product. The **real ext-apps client API and the bundler were verified empirically by a
     throwaway probe before any production code** — `App` + `ontoolresult` + `connect` +
     `callServerTool`; `vite-plugin-singlefile` yields one self-contained file; and the
     probe revealed the bundle embeds **library URL strings**, so self-containment must be
     judged by **resource references**, not bare `http(s)://`. Fixed up front: the
     determinism constraint, the **`--http` stays server-rendered** split, and the honest
     skill verdict (fourth build → dogfood + fix → v3).
  2. **T1 [spec]** — extended [[projects/m1-mcp-app-dashboard/spec]] **before any code**
     (§13 the bundled client App surface — superseding §11.3's resource content; §14 the
     extended `verify_command`) — committed ahead of the `services/` edits, so `git log`
     proves spec-first.
  3. **T2 [build: render-html]** — `render.js` → `render-html.js`, split into `STYLE_CSS` +
     body builders (client App) + document wrappers (`--http`); pure, browser-bundlable;
     `--http` output byte-identical save two added `.state` CSS rules.
  4. **T3 [build: client App + bundler]** — the two `ui/` client Apps + `build.mjs` (vite +
     `viteSingleFile`) + the devDeps / `build` script / `0.4.0`. Each bundle verified one
     self-contained file with an inline module script, ext-apps traces, inline CSS, zero
     external resource refs, and **no** baked-in data.
  5. **T4 [build: server]** — App resources serve `readFileSync(dist/<app>.html)`; `--http`
     unchanged; README refreshed.
  6. **T5 [smoke]** — extended `test/smoke.mjs` (builds the bundles first; the
     bundled-client-App contract + the node renderer + prior regression; dropped the
     loop-#10 "resource carries the live count / == `GET /` body" checks); ran the
     `verify_command`: **`smoke PASS 65/65`, exit 0**.
  7. **record** — this activity + registered loop #11 in [[index]].
  8. **retro + evolve** — **dogfooded [[skills/build-mcp-tool]] and fixed it to v3** (the
     App resource is a bundled client App, not server-rendered HTML; "no `http(s)://`" is
     the wrong self-containment test) and closed the sprint — see the sprint retro.

## Outcome (honest inventory)

- **Created:** `ui/dashboard.{html,js}`, `ui/list.{html,js}`, `build.mjs`,
  `src/render-html.js`; this activity. **Updated:** `src/server.js`, `test/smoke.mjs`,
  `package.json`, `package-lock.json`, code `README.md`,
  [[projects/m1-mcp-app-dashboard/spec]] (§13–§14), [[skills/build-mcp-tool]] (→ v3),
  [[index]]. **Removed:** `src/render.js` (renamed to `render-html.js`). **Unchanged
  (deliberate):** `src/wiki-stats.js` (the pure data layer). **Build artifact (gitignored,
  not committed):** `dist/{dashboard,list}.html`. **Smoke:** **65/65** real PASS (build +
  JSON-RPC + curl). **Not touched:** `raw/`, `MANUAL.md`, `MANUAL.ko.md`.
- **The result, in one line:** each ext-apps App UI resource is now a **bundled client
  App** — it imports the App runtime, `connect()`s an App session, fetches the live wiki
  via `callServerTool`, and renders into the DOM; one self-contained `dist/<app>.html`
  (inline module script, inline CSS, zero external resource references), served by the
  server via `readFileSync` — while the data layer + renderer stay **deterministic,
  read-only** functions of the wiki files (proven by an equivalence smoke that survives the
  wiki growing — this loop's own sprint write raised `sprints` 10→11 and the smoke stayed
  `65/65`).
- **Skill genesis (honest):** **no new skill** — this is the **fourth** build, so
  [[skills/build-mcp-tool]] already exists (minted loop #9, → v2 loop #10). Dogfooding it
  exposed a real gap — v2's §E/§F describe the App resource as **server-rendered
  self-contained HTML** and use "no `http(s)://`" as the self-containment test, both wrong
  for a **bundled client App** — so it was **fixed to v3** (the schema §7 **FIX** path,
  mirroring [[skills/ingest-source]] v1→v2 and [[skills/build-mcp-tool]] v1→v2). One skill
  **fixed**, zero minted.
- **Honesty markers:** the smoke count `65/65` is literal program output; the real ext-apps
  client API **and** the bundler were **verified empirically before coding**, not assumed;
  determinism is enforced (the data layer is untouched) and tested (two `resources/read`
  byte-identical; the node renderer deterministic); spec-first is provable from commit order
  (`da935f5` precedes the `services/` commits); the `When` end time is an estimate; the
  negative self-containment gate was **proven to bite** by a throwaway probe (injected
  external refs flip it to FAIL). **Honest boundary (the load-bearing caveat this loop):**
  the smoke proves the **server side** — the bundled client App is exposed, self-contained,
  references the right tools — and the **shared renderer** in node. It does **NOT** prove
  that **Claude Desktop actually opens the App session and paints the DOM**: running the
  client App's `connect()` + `callServerTool` + render needs a real host and a browser,
  neither of which a `node` smoke drives. That is **user-verified** (rebuild + restart the
  host). Loop #10's boundary persists, one layer deeper — the bytes are now a real client
  App, but the host's render remains the human's part.

## Related

- Project: [[projects/m1-mcp-app-dashboard/README]] · contract:
  [[projects/m1-mcp-app-dashboard/spec]] (§13–§14) · sprint:
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/sprint]].
- Skill dogfooded + fixed: [[skills/build-mcp-tool]] (→ v3, the bundled-client-App
  generalization). Spine: [[index]]. Previous activity:
  [[activities/2026-06-30-234500-build-ext-apps-app]] (loop #10, which seeded this loop's
  finding).
