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
- [x] Record — 5W1H activity [[activities/2026-06-30-235500-build-bundle-client-app]] + loop #11 registered in [[index]] Activities.
- [x] Retro — loop #11 closed; **[[skills/build-mcp-tool]] dogfooded → v3** (no new skill); honest host-render boundary recorded.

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

**Goal met, in full — spec-first delta + the bundled client App + deterministic smoke +
record + retro + the skill dogfood-fix.** The App UI is now a real client App: (1)
[[projects/m1-mcp-app-dashboard/spec]] gained §13–§14 (the bundled client App surface,
**superseding** §11.3's resource content + the extended `verify_command`), committed
**before** the code (spec-first, provable from `git log` — `da935f5` precedes the
`services/` commits); (2) `src/render.js` → **`src/render-html.js`**, pure and
**browser-bundlable** (`STYLE_CSS` + body builders + document wrappers), shared by the
server (`--http`, server-rendered) and the client App; (3) `ui/{dashboard,list}.{html,js}`
import the ext-apps `App`, set `ontoolresult`, `connect()`, fetch via `callServerTool`, and
render into the DOM; (4) `build.mjs` (vite + `vite-plugin-singlefile`) bundles **each** into
one **self-contained** `dist/<app>.html` (inline module script, inline CSS, zero external
resource references); (5) the server serves each App resource via
**`readFileSync(dist/<app>.html)`**, the `--http` view stays server-rendered; (6) the smoke
**builds the bundles** then asserts the bundled-client-App contract + the node renderer +
every prior server-side assertion over **real JSON-RPC + curl**: **`smoke PASS 65/65`, exit
0**, every count cross-checked against an **independent re-count**, the negative
self-containment gate **proven to bite**; (7) 5W1H activity
[[activities/2026-06-30-235500-build-bundle-client-app]] recorded (human prompt verbatim) +
loop #11 registered in [[index]]; (8) **no new skill** (fourth build) —
[[skills/build-mcp-tool]] **dogfooded and fixed to v3** (the bundled-client-App
generalization). Final inventory: **3 sources · 7 concepts · 4 skills · 12 activities · 11
sprints (7 common + 4 project) · 1 project · 1 code product** (an ext-apps App: 2 App tools +
1 plain tool + **2 bundled client-App UI resources** + the `--http` view). **0 genuine**
dangling wiki-links (the 3 the checker flags are the `[[page]]` convention example and the
backticked verbatim `[[log]]` history mentions — documented permanent false-positives).
English-only clean.

## Retro

**Verify & evaluate (goal · deliverables · what worked / what didn't).**

- **Goal:** every clause satisfied (see Result). Spec delta committed before code · the App
  UI is a **bundled client App** (imports the runtime, `connect()`s, fetches via
  `callServerTool`, renders) · one self-contained `dist/<app>.html` per view, served via
  `readFileSync` · `--http` stays server-rendered · smoke at `65/65` over the real interface
  · 5W1H activity (human prompt verbatim) · spine updated · **build-mcp-tool dogfooded →
  v3** (no new skill).
- **Deliverables checked (by count, not asserted):** **1** spec delta (§13–§14); **4** new
  code files (`ui/dashboard.{html,js}`, `ui/list.{html,js}`) + `build.mjs` + the renamed
  `render-html.js` (from `render.js`); **3** edited (`server.js`, `smoke.mjs`, `package.json`
  + lock + `README.md`); the data layer (`wiki-stats.js`) **deliberately untouched**; **1**
  skill **fixed** (`build-mcp-tool` v2→v3); **1** activity; [[index]] (Activities + Skills +
  Projects). Smoke: **65/65** real PASS, exit 0, re-verified green as the wiki grew within
  the loop — sprint write (`sprints` 10→11), activity write (`activities` 11→12) — each time
  the equivalence assertion tracked the change. `dist/` is a gitignored build artifact
  (rebuilt by the verify_command, never committed).

**What worked (loop #11):**
1. **De-risking the toolchain empirically before coding paid off — twice.** A throwaway probe
   bundled a minimal `App`-importing entry *before* any production code or the spec's
   `verify_command`. It confirmed `vite-plugin-singlefile` yields one self-contained file with
   an inline module script + ext-apps traces — and it **surfaced the load-bearing gotcha**:
   the bundle embeds **library URL strings**, so "no `http(s)://`" (the loops #9/#10
   self-containment test) would give a **false failure**. Catching that *before* writing the
   spec meant §13.3 / §14 stated the **right** test (zero external resource references) from
   the start, not as a later patch.
2. **The equivalence machinery survived a SECOND surface change.** From loop #10's
   server-rendered HTML resource to loop #11's bundled client App, the verification stayed
   coherent: the data layer + renderer stayed pure, the **node-renderer check** now carries
   the live-data equivalence (the bundle is pure shape), and the smoke stayed green through
   the loop's own writes. The single loop-#8 design choice (assert by equivalence, never a
   hard-coded number) has now held across **four** builds and **two** surface rewrites.
3. **The second dogfood of `build-mcp-tool` did its job.** Running the build *through* the
   skill exposed that v2's §E/§F still described the App resource as server-rendered
   self-contained HTML with the wrong self-containment test — both latent assumptions a
   dogfood is meant to catch. The fix to v3 was honest and minimal (generalize the App UI to a
   bundled client App; redefine self-containment; leave the data-layer / spec-first /
   equivalence core unchanged). The **fix-path** compounding reproduced on `build` a **second**
   time.
4. **The honest boundary got SHARPER, not vaguer.** Loop #10 said "host render not proven."
   Loop #11 explains **why** loop #10 didn't render (a static blob is the wrong byte shape —
   the host has no App session to open) and proves the bytes are now the **right** shape (a
   real client App), while still stopping honestly before the host's actual `connect()` +
   paint. The boundary moved one layer deeper and became more precise.

**What didn't / honest caveats (loop #11):**
1. **Host render still NOT proven — the persistent, load-bearing caveat.** The smoke proves
   the resource is a **bundled client App** (one inline module script, ext-apps traces,
   self-contained, references its tools) and that the **shared renderer** is correct in node.
   It does **not** run an MCP host or a browser, so the client App's actual `connect()` +
   `callServerTool` + DOM paint is **unverified here** — **user-verified** by rebuilding and
   restarting Claude Desktop. This is the boundary the operator asked to state plainly, now
   one layer deeper than loop #10's.
2. **"Exposed on the server" ≠ "renders in the host" — the lesson made explicit.** Loop #10
   served *correct, self-contained* bytes and they still did not render, because they were the
   *wrong kind* of bytes (static, not a client App). So serving correct bytes is **necessary
   but not sufficient**; the byte **shape** (a client App that bootstraps a session) is the
   other necessary half — and even both together a `node` smoke can only assert *up to the
   shape*, never the paint. This is the deterministic-smoke discipline being honest about its
   reach for a host-rendered product.
3. **First build with a build STEP, a build ARTIFACT, and dev-dependencies (honest).** This is
   the first build whose `verify_command` must **build** an artifact (the bundle) before
   asserting, and the first to add **devDeps** (`vite` + `vite-plugin-singlefile`, ~20
   packages). The smoke proves the **observable behavior** of the server + the **shape** of
   the bundle, not the integrity of the toolchain tree. `package-lock.json` is committed;
   `node_modules`/`dist` stay gitignored; the **data layer remains dependency-free**.
4. **Carry-overs, unchanged (honest):** [[skills/ingest-source]]'s D.4 still uses `grep -rlP`
   (a standing item for the next *ingest* dogfood); **G-cross-skill-dedup** (the link-checker
   living in multiple skill copies) is neither widened nor closed; the project's
   `{concepts,sources}/` remain intentionally empty.

**Gap accounting (honest — the point of this validation run).**
- **G-build-dogfood-fixes-skill (headline) — the fix mechanism reproduces a SECOND time on
  `build`.** The schema §7 "evolve = create **or** fix" now has its **second** `build` dogfood
  fix: the fourth build, run *through* [[skills/build-mcp-tool]], exposed a real narrowness
  (v2's server-rendered-HTML App resource + the bare-URL self-containment test) → **v3**. With
  loop #10's first dogfood (v1→v2), `build` now mirrors [[skills/ingest-source]] (dogfooded
  twice) and [[skills/lint]]: a skill's dogfoods keep surfacing latent assumptions and fixing
  them. The compounding mechanism's **fix** path is now shown to reproduce **repeatedly** on a
  code-build op — the loop's positive finding.
- **G-surface/transport-selection (from loops #9–#10) — corrected and genuinely closed at the
  skill level.** Loop #9 opened it; loop #10 "closed it at the skill level" but with a **wrong
  rule** (host App → server-rendered static HTML resource). Loop #11 shows that rule was wrong
  and **corrects** it: the host-App surface is a **bundled client App** (the only thing a host
  renders), `--http` is the server-rendered local surface. So the skill-level close is now
  *correct*, not merely present. **Still open at the schema/MANUAL**, which name no
  surface/transport criterion — the selection lives in [[skills/build-mcp-tool]] v3, not the
  methodology.
- **G-server-exposure-vs-host-render (NEW, the load-bearing finding) — a real boundary of the
  deterministic-smoke discipline, now characterized.** Loop #10 flagged that a `node` smoke
  cannot drive a host renderer (G-host-render-unverifiable). Loop #11 **characterizes** the
  boundary precisely: "served, self-contained, correct bytes" and "renderable by the host" are
  **distinct** properties; the smoke can prove the former and the **shape** of the latter (the
  bytes are a client App that bootstraps a session), but **never the paint**. The honest
  practice — assert the bundle's client-App shape + the renderer in node, then explicitly hand
  the host's connect+paint to user verification — is recorded in v3/§13.7 but **not** in schema
  §9. Flagged for §9 to consider naming this boundary for host-rendered build products.
- **G-self-containment-test (NEW, minor but sharp) — an imprecision the bundle surfaced.** "No
  external CDN/library" was operationalized in loops #9–#10 as "no `http(s)://`". A bundle that
  inlines its libraries contains library URL strings, so that test gives **false failures**.
  The correct, general test is "no external **resource reference**" (`<script src>` / `<link
  href>` / `url(http…)`). Fixed in v3 §C/§E and spec §13.3; recorded so the imprecision does
  not recur.
- **G-build-artifact-in-verify (NEW, minor) — schema §9 silence on a build step.** Schema §9's
  `build` non-negotiables (spec-first + deterministic smoke) say nothing about a build **step**
  that must run **before** the smoke, nor about a **gitignored artifact** the verify_command
  rebuilds. This loop's honest practice — the smoke builds the bundle itself so
  `node test/smoke.mjs` stays one self-contained command, and the artifact is never committed —
  is in v3/§14 but not the schema. Flagged for §9.

**Evolve (skill) — DOGFOODED + FIXED [[skills/build-mcp-tool]] v2→v3 (no new skill; honest).**
This is the **fourth** build, so the skill already exists (minted loop #9; → v2 loop #10); the
§7 evolve step is therefore a **dogfood**, and the dogfood surfaced real gaps (v2's §E/§F
described the App resource as server-rendered self-contained HTML and used "no `http(s)://`"
as the self-containment test — both wrong for a bundled client App), so the skill was **fixed
to v3**: step 4's SDK option now builds a **bundled client App** (`vite` +
`vite-plugin-singlefile` → one self-contained `dist/<app>.html`, served via `readFileSync`,
data fetched live), the §C smoke gate asserts the **bundle's client-App properties + no
baked-in data + the pure renderer separately in node**, §E redefines self-containment as **zero
external resource references**, §F sharpens the **host-render** boundary (the App session +
paint is **user-verified**), and a new instruction — **verify the client API AND the bundler
toolchain empirically before coding** — is captured. The data layer / spec-first /
equivalence-smoke core is **unchanged**. **Zero skills minted, one fixed** — the truthful
state, exactly the schema §7 **FIX** path, the **second** time it has fired on `build`.

**Close.** Loop #11 is the methodology's fourth `build` and the one that makes the App UI
actually a **client App**: each `ui://` resource is now a bundled ext-apps client App that
imports the App runtime, `connect()`s an App session, fetches the live wiki via
`callServerTool`, and renders into the DOM — one self-contained `dist/<app>.html` (inline
module script, inline CSS, zero external resource references), served by the server via
`readFileSync`, with the `--http` view kept as the server-rendered local surface. It did so
while keeping every surface a **deterministic, read-only** function of the wiki files (the data
layer untouched), proven by an equivalence smoke that survived a **second surface rewrite** and
the loop's own two writes at `65/65`. The honest signature: a spec **delta** committed before
the code, the real client API **and** the bundler toolchain **verified empirically before
coding** (catching the bundle's library-URL-string gotcha *before* the spec), the **second
dogfood** of the build skill fixing two latent assumptions to **v3**, and — the load-bearing
caveat, now sharper — a smoke that proves the bytes are a **real client App** (the right shape,
the fix for loop #10's non-render) while stating plainly that **whether the host opens the App
session and paints is user-verified**. The workspace now holds **3 sources · 7 concepts · 4
skills · 12 activities · 11 sprints · 1 project · 1 code product** (an ext-apps App with bundled
client-App UIs), **0 genuine** lint issues, and a methodology whose **fix**-path compounding has
now reproduced **twice** on a code-build op.
