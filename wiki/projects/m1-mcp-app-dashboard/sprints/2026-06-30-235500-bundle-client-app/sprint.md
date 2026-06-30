# Sprint — Make the App UI a bundled client App (loop #11, fourth BUILD)

_**Project** sprint · `projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/`.
Eleventh operating loop. Op kind: **build** — the **fourth** time this methodology
builds/extends a software product. Loops #1–#3 `ingest`, #4–#5 `query`, #6 `lint`,
#7 `refactor`, #8 first `build`, #9 second, #10 third (the ext-apps App surface). This
loop **extends** the existing product `m1-mcp-app-dashboard`._

## Goal

Loop #10 made `status_dashboard` / `status_list` **App tools** and served each UI as an
App resource — but the resource was **server-rendered static HTML** (data baked in,
inline CSS). It still does **not** render in **Claude Desktop**. Loop #10 stated, as its
honest boundary, that "a static HTML resource being *served* may not be sufficient for a
host to *render* it" and seeded the real cause to **this loop**.

**The real cause (loop #11's finding).** An ext-apps App's UI resource is **not** static
HTML. It must be a **bundled ext-apps CLIENT APP**: a page that imports the ext-apps App
runtime (`@modelcontextprotocol/ext-apps`), constructs an `App`, registers a tool-result
handler (`ontoolresult`), calls **`connect()`** to perform the `ui/initialize` handshake
with the host, fetches data from the server tools with **`callServerTool`**, and **renders
into the DOM**. Only then does the host create an **App session** and display the UI. A
static HTML blob has no client bootstrap, so the host has nothing to connect to — which is
why loop #10's resource never opened.

So this loop **replaces the UI resource with a bundled client App**:

1. **Author the client App source** under `ui/`: `ui/dashboard.{html,js}` and
   `ui/list.{html,js}`. Each `.js` imports `App` from `@modelcontextprotocol/ext-apps`,
   sets `app.ontoolresult`, `await app.connect()`, fetches the model via `callServerTool`
   (`status_dashboard` + `status_list` for the dashboard; `status_list` for the list), and
   **renders into the DOM** using the shared pure renderer.
2. **Bundle each with `vite-plugin-singlefile`** into `dist/<app>.html` — **one
   self-contained file**: an **inline `<script type="module">`**, inline CSS/SVG, **ZERO**
   external resource references (no `<script src>`, no `<link href>`, no `url(http…)`).
   (`dist/` is a **build artifact** — gitignored, schema §9; the `verify_command`
   **rebuilds** it, so it is never committed.)
3. **Serve the bundle from the server.** Each App resource's `resources/read` now returns
   `readFileSync(dist/<app>.html)` (the bundled client App) instead of the loop-#10
   server-rendered HTML.
4. **Extract a pure `src/render-html.js`** (no `node:fs`, browser-bundlable) shared by
   **both** the server (the `--http` view, server-rendered) **and** the client App (DOM
   render). The data layer (`wiki-stats.js`) stays untouched and pure.

The **`--http` view stays server-rendered** (a plain browser has no MCP host to
`connect()` to, so a client App would hang there): `GET /` keeps returning the
self-contained server-rendered HTML — its loop-#9 assertions are unchanged.

Then **prove it**: a smoke that **builds the bundles**, then asserts (a) each App
resource is a **bundled client App** — module script present, ext-apps traces present
(`mcp-app` / `ui/initialize` / `callServerTool`), inline CSS, **zero external resource
refs**, references the server tools it calls, deterministic between reads; (b) the
**shared renderer**, imported in **node**, renders the **live** model correctly (live
count + real ids + HTML-escaped + deterministic) — the same function the client App runs
in the browser; (c) every loop-#8/#9/#10 server-side assertion still passes as
**regression**. Report an **honest** PASS count.

This is the **fourth** build; `build-mcp-tool` already exists (minted loop #9, → v2 loop
#10). Per schema §7 the evolve step is a **dogfood**, not a mint: run the build *through*
[[skills/build-mcp-tool]] and, if dogfooding exposes a gap, **fix it**. (It does: v2's §E
calls an App resource "self-contained HTML" and treats it as **server-rendered** —
loop #11 shows the App resource must be a **bundled client App**, and "no `http(s)://`" is
the **wrong** self-containment test for a bundle whose libraries embed URL strings. → v3.)

**Honest boundary (stated up front).** The smoke proves the **server side**: the bundled
client App is **exposed**, **self-contained**, and references the right tools; and the
**shared renderer** is correct in node. It does **NOT** prove that **Claude Desktop
actually connects the App session and paints the DOM** — running the client App's
`connect()` + `callServerTool` + paint needs a real host and a browser, neither of which
is in a `node` smoke. That is **user-verified** (rebuild + restart the host). Loop #10's
boundary ("server side proven, host render not") **persists**, now one layer deeper: the
bytes are not just served, they are a *real client App* — but the host's actual render is
still the human's part.

Tasks, each its own commit (rich before/after messages — video narration; **do not squash**):

1. **T1 [spec]** — **before any code**, extend [[projects/m1-mcp-app-dashboard/spec]]:
   §13 the **bundled client App** delta (the `ui/` source shape; the client bootstrap
   contract — `App` + `ontoolresult` + `connect` + `callServerTool` + DOM render; the
   `vite-plugin-singlefile` bundle into `dist/<app>.html`; the server serving it via
   `readFileSync`; the **self-containment redefined** as *zero external resource
   references*, not *no `http(s)://`*; the shared `render-html.js`) + §14 the extended
   `verify_command`. Committed **before** the code it governs (provable from `git log`).
2. **T2 [build: render-html]** — extract `src/render.js` → **`src/render-html.js`**, pure
   and **browser-bundlable** (no `node:fs`): split into a `STYLE_CSS` string + body
   builders (`dashboardBodyHTML` / `listBodyHTML`) + full-document wrappers
   (`renderDashboardHTML` / `renderListHTML`, used by `--http`). Server import updated;
   `--http` behavior unchanged. Verified pure + self-contained by `node`.
3. **T3 [build: client App + bundler]** — add `ui/dashboard.{html,js}` +
   `ui/list.{html,js}` (the client Apps), `build.mjs` (vite + `viteSingleFile`, bundles
   **each** entry into `dist/<app>.html`), and the `vite`/`vite-plugin-singlefile`
   **devDeps** + a `build` script + version `0.4.0` in `package.json`. Build the bundles;
   verify each is one self-contained file with an inline module script + ext-apps traces +
   inline CSS + zero external resource refs.
4. **T4 [build: server]** — `src/server.js`: the two App resources' `resources/read` now
   return `readFileSync(dist/<app>.html)` (the bundled client App), MIME unchanged
   (`text/html;profile=mcp-app`); `--http` stays server-rendered via `renderDashboardHTML`.
   Update the code `README.md` (the App UI is now a bundled client App; the honest
   boundary).
5. **T5 [smoke]** — extend `test/smoke.mjs`: **build the bundles first**, then assert the
   bundled-client-App contract (a) + the shared-renderer-in-node contract (b) + every
   loop-#8/#9/#10 server-side assertion as regression (c) — **dropping** the loop-#10
   "App resource carries the live count / == `--http` `GET /` body" checks (the bundle now
   carries **no** baked-in data, by design). Run the `verify_command`; **report the real
   PASS count**.

Then **record** a 5W1H activity (human prompt verbatim, actions summarized), register
loop #11 in [[index]], and write a **retro** that **dogfoods [[skills/build-mcp-tool]] and
fixes it to v3** (no new skill — fourth build), then closes the sprint.

## Context (recall)

Recall scanned the spine ([[index]] + the `activities/` timeline) + all ten prior loops +
the four skills + the schema (`/CLAUDE.md` §5/§7/§9) + the existing product
(`services/m1-mcp-app-dashboard/` + [[projects/m1-mcp-app-dashboard/spec]] §1–§12).

- **The arc so far:** bootstrap → #1–#3 ingest → #4–#5 query → #6 lint → #7 refactor →
  **#8 first build** (`status_dashboard`, smoke 14/14, no skill) → **#9 second build**
  (views + `--http`, smoke 36/36, **minted [[skills/build-mcp-tool]]**) → **#10 third
  build** (the ext-apps App **surface**: App tools + server-rendered App resources, smoke
  52/52, **dogfood → v2**, honest boundary: host render unverified).
- **Loop #11 extends, it does not start a project.** Same `<project-id>`, same `services/`
  tree, same wiki namespace. The spec **co-evolves** (schema §3 / §9 spec-first): a
  bundled-client-App **delta** (§13–§14), committed before the code.
- **What loop #10 got right, and the one thing it got wrong.** Right: App tools, App
  resources, the mcp-app MIME, self-contained bytes, a pure data layer, the equivalence
  smoke. Wrong: it served the resource as **server-rendered static HTML**. The host needs
  a **client App** that bootstraps an App session (`connect`) — a static blob gives it
  nothing to connect. This loop fixes exactly that, and *only* that, on the server side.
- **The load-bearing constraint is still determinism.** The data layer (`wiki-stats.js`)
  is **unchanged**; `render-html.js` is the same pure renderer, just refactored to be
  browser-bundlable and split into body/document builders. So the `--http` view + the
  node renderer check stay deterministic and assertable by **equivalence** (output == an
  independent re-count), which survives the wiki growing within this loop.
- **First build toolchain (honest).** This build adds a **build step** (`vite` +
  `vite-plugin-singlefile`, devDeps) to bundle the client App. The toolchain was
  **verified empirically before production code** (a throwaway probe bundled a minimal
  `App`-importing entry → one self-contained file, inline module script, ext-apps traces,
  zero external resource refs; the probe also revealed the bundle embeds **library URL
  strings**, so self-containment must be judged by *resource references*, not bare
  `http(s)://`). `dist/` stays gitignored; the `verify_command` rebuilds it.
- **Skill genesis (honest): a dogfood + fix, not a mint.** `build` is now done **four**
  times; the skill exists. The evolve step runs the build through
  [[skills/build-mcp-tool]] and **fixes it to v3** because v2's §E/§F describe the App
  resource as **server-rendered self-contained HTML** and use "no `http(s)://`" as the
  self-containment test — both wrong for a **bundled client App**. Exactly the schema §7
  **FIX** path (mirrors [[skills/ingest-source]] v1→v2, [[skills/lint]] →v2,
  [[skills/build-mcp-tool]] →v2). No new skill this loop.

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. One `npm install` (vite +
  vite-plugin-singlefile, devDeps; `node_modules`/`dist` gitignored,
  `package.json`/`package-lock.json` committed). A spec delta, 1 file renamed/refactored
  (`render.js`→`render-html.js`), 4 new `ui/` files + `build.mjs`, 1 file edited
  (`server.js`), the smoke extended + `package.json`/README, one activity, spine edits,
  one retro, one skill **fix** (v3). No external fetch beyond the install, no agent
  fan-out. Node v24.
- **Termination:** goal met = (1) spec extended with §13 (the bundled client App) + §14
  (the extended `verify_command`), committed **before** the code; (2) `render.js` is now a
  pure, browser-bundlable `render-html.js` shared by server + client; (3) `ui/` client
  Apps exist, each bundled by `vite-plugin-singlefile` into one self-contained
  `dist/<app>.html` (inline module script, inline CSS, zero external resource refs); (4)
  the server serves each bundle via `readFileSync` as the App resource (mcp-app MIME); the
  `--http` view stays server-rendered; (5) the smoke **builds the bundles**, asserts the
  bundled-client-App contract + the shared renderer in node + every prior server-side
  assertion as regression, and **reports an honest PASS count**; (6) 5W1H activity +
  [[index]] updated; (7) retro written, **[[skills/build-mcp-tool]] dogfooded and fixed to
  v3** (no new skill — fourth build), with the **honest boundary** (host render still
  user-verified) recorded.
- **Re-run safety:** checkpoint below; every task is an idempotent file write; the smoke
  rebuilds `dist/` and is read-only over the wiki (it recounts live, so it passes before
  and after the record step adds this loop's activity). `node_modules`/`dist` gitignored;
  `git add` uses explicit pathspecs (no `.obsidian`/junk).

## Checkpoint

- [x] Plan — sprint scaffold created (this file + 5 task files); toolchain de-risked by a throwaway probe (discarded).
- [x] T1 — `spec.md` extended (§13 bundled client App + §14 extended `verify_command`) **before** any code. [spec]
- [x] T2 — `render.js` → `render-html.js` (pure, browser-bundlable; `STYLE_CSS` + body/document builders); `--http` unchanged. [build: render-html]
- [x] T3 — `ui/` client Apps + `build.mjs` + devDeps/`build` script/`0.4.0`; bundles produced + verified self-contained. [build: client App + bundler]
- [x] T4 — `server.js` App resources serve `readFileSync(dist/<app>.html)`; `--http` server-rendered; README updated. [build: server]
- [x] T5 — `smoke.mjs` builds the bundles + asserts the new contract + regression; **smoke PASS 65/65, exit 0**. [smoke]
- [ ] Record — 5W1H activity + loop #11 registered in [[index]] Activities.
- [ ] Retro — loop #11 closed; **[[skills/build-mcp-tool]] dogfooded → v3** (no new skill); honest host-render boundary recorded.

## Task index

- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/tasks/T1-spec-client-app]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/tasks/T2-render-html]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/tasks/T3-client-app-bundler]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/tasks/T4-server-serve-bundle]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/tasks/T5-smoke]]

## Log

_(filled as tasks complete; newest at the bottom)_

- Plan done — sprint scaffold created (this file + 5 task files), extending the
  **existing** product (loops #8–#10). Recall captured (spine + all ten loops + four
  skills + schema §5/§7/§9 + the existing `services/m1-mcp-app-dashboard/` + spec §1–§12).
  Fixed up front: the **real cause** of loop #10's non-render (the App resource must be a
  **bundled client App**, not static HTML), the determinism constraint (data layer +
  renderer stay pure → equivalence smoke survives), the **first build-toolchain** decision
  (`vite` + `vite-plugin-singlefile`, **verified empirically by a throwaway probe before
  coding** — which also showed self-containment must be judged by *resource references*,
  not bare URLs), the **`--http` stays server-rendered** split, and the honest skill
  verdict — **fourth build, so no new skill; dogfood [[skills/build-mcp-tool]] and fix to
  v3** (v2's §E/§F mis-describe the App resource). Honest boundary fixed up front: the
  smoke proves the **server-side** bundled-client-App contract + the node renderer, **not**
  whether a host actually connects the App session and paints.
- T1 done [spec] — extended [[projects/m1-mcp-app-dashboard/spec]] **before any code**
  (spec-first, schema §9 — this commit precedes the `services/` edits in `git log`).
  Added **§13 the bundled client App surface** (§13.1 the real cause — a UI resource is a
  client App that `connect()`s an App session, not a static blob; §13.2 the `ui/` source +
  the client bootstrap contract `App`+`ontoolresult`+`connect`+`callServerTool`+DOM render;
  §13.3 the `vite-plugin-singlefile` bundle into one self-contained `dist/<app>.html`, with
  **self-containment redefined** as *zero external resource references*, not *no
  `http(s)://`* — a bundle inlines library URL strings; §13.4 the server serving the bundle
  via `readFileSync`, **superseding §11.3** — the resource now carries **no** baked-in data;
  §13.5 the shared pure browser-bundlable `render-html.js`; §13.6 `--http` stays
  server-rendered; §13.7 the honest boundary — host render still user-verified) and **§14
  the extended `verify_command`** (build first; assert the bundled-client-App contract +
  the node renderer + prior regression; **remove** the loop-#10 "resource carries the live
  count / == `GET /` body" checks). §1 history note updated; §1–§12 left intact.
- T2 done [build: render-html] — `git mv` in spirit: `src/render.js` → **`src/render-html.js`**,
  refactored so the **same** pure module serves both surfaces. Exports `STYLE_CSS` (raw CSS,
  single source of truth), the **body builders** `dashboardBodyHTML` / `listBodyHTML` (the
  inner `<header>…</header><main>…</main>` the client App injects into `document.body`), and
  the **document wrappers** `renderDashboardHTML` / `renderListHTML` (the full `<!doctype>`
  the `--http` view serves). Imports **no `node:fs`** → browser-bundlable. `server.js`'s
  import updated. **Verified by `node` before commit:** the `--http` dashboard output diffs
  from the old `render.js` by **only** two added `.state` CSS rules (for the client App's
  Connecting/error states) — the body markup is byte-identical, so the `--http` smoke stays
  green; body builders are doctype-free escaped inner markup; `STYLE_CSS` is raw CSS;
  determinism holds.
- T3 done [build: client App + bundler] — added the two **client Apps**
  (`ui/dashboard.{html,js}`, `ui/list.{html,js}`): each imports `App` from
  `@modelcontextprotocol/ext-apps` + the shared renderer from `../src/render-html.js`,
  injects `STYLE_CSS`, sets `app.ontoolresult` before connecting, `await app.connect()`,
  fetches the model via `callServerTool` (dashboard → `status_dashboard` + `status_list`;
  list → `status_list`), renders into `#root`, with honest **Connecting…/error** states.
  Added **`build.mjs`** (vite + `viteSingleFile`, bundles **each** entry into one
  `dist/<app>.html`) + a `build` script + the `vite`/`vite-plugin-singlefile` **devDeps** +
  version **`0.4.0`** in `package.json`. **Verified by `npm run build` before commit:**
  `dist/{dashboard,list}.html` each = **one** inline `<script type="module">` (0 `src=`,
  0 `<link href>`, 0 CSS `url(http…)` → self-contained by **resource reference**), ext-apps
  traces present (`mcp-app`/`ui/initialize`/`callServerTool`), inline CSS
  (`grid-template-columns`, `#0f1115`), references the tools it calls, and — the honest
  inversion — contains **no** real activity id (the first/last ids both 0 hits), proving the
  wiki data is fetched **live** through the App session, not baked into the bundle. `dist/`
  stays gitignored (verified `git check-ignore`); only `ui/`, `build.mjs`, `package.json`,
  `package-lock.json` committed.
- T4 done [build: server] — `src/server.js`: each `registerAppResource` `resources/read`
  now returns `readBundle('<app>')` = `readFileSync(dist/<app>.html)` (the bundled client
  App), MIME `text/html;profile=mcp-app` unchanged; a clear error if the bundle is missing
  (`npm run build` not run). Dropped the now-unused `renderListHTML` import (only
  `renderDashboardHTML` remains, for `--http`); added `node:fs`; bumped `SERVER_VERSION`
  `0.3.0`→`0.4.0`. The `--http` view, the App tools' `_meta.ui.resourceUri`, and the plain
  `status_item` are **unchanged**. **Verified by real JSON-RPC before commit:**
  `resources/read` of the dashboard `ui://` returns the bundle (mcp-app MIME, one inline
  module script, 0 `src=`, `callServerTool` present, **no** baked-in last-id), unknown
  resource → `-32602`. Code `README.md` refreshed (the App UI is now a **bundled client
  App**; the Layout/Run/honest-boundary sections updated; the "why a client App, not static
  HTML" note added).
- T5 done [smoke] — extended `test/smoke.mjs` (every loop-#8/#9 tool assertion + the
  loop-#9 `--http` curl checks + the loop-#10 App-tool `_meta.ui` / `resources/list`
  mcp-app MIME kept as regression) and ran the `verify_command`: **`smoke PASS 65/65`,
  exit 0** (literal program output). The smoke now **builds the bundles first**
  (`node build.mjs`). New, **all by equivalence** (never a hard-coded number): each `ui://`
  resource is a **bundled client App** — exactly one inline `<script type="module">`,
  **self-contained by resource reference** (no `<script src>` / `<link href>` / `url(http…)`
  — *not* "no `http(s)://`", the load-bearing correction), ext-apps traces
  (`mcp-app`/`ui/initialize`/`callServerTool`), inline CSS, references the tools it calls,
  and — the **inversion of loop #10** — carries **no** baked-in activity id (data fetched
  live), deterministic between reads; and the **shared renderer in node**
  (`dashboardBodyHTML`/`listBodyHTML` over `buildModel`) carries the live count + real ids,
  HTML-escapes a crafted `<&"` title, and is deterministic. **Removed** the loop-#10
  "resource carries the live count" / "resource == `--http` `GET /` body" checks (the bundle
  is a client App now), **replacing** the cross-surface check with "`--http` `GET /` ==
  `renderDashboardHTML(model)`" + "the document embeds the client App's body markup".
  **Negative gate proven by a throwaway probe:** injecting an external `<script src>` /
  `<link href>` / CSS `url(http…)` each flips self-containment to FAIL, and the baked-id
  inversion discriminates — the gate bites, it is not a rubber stamp.

## Result

_(filled at completion)_

## Retro

_(filled at completion)_
