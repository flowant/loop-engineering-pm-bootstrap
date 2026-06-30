# Sprint — Make the dashboard an ext-apps MCP App (loop #10, third BUILD)

_**Project** sprint · `projects/m1-mcp-app-dashboard/sprints/2026-06-30-234500-build-ext-apps-app/`.
Tenth operating loop. Op kind: **build** — the **third** time this methodology
builds/extends a software product. Loops #1–#3 `ingest`, #4–#5 `query`, #6 `lint`,
#7 `refactor`, #8 the first `build`, #9 the second. This loop **extends** the
existing product `m1-mcp-app-dashboard`._

## Goal

Loop #9 added a `--http` page so the wiki can be eyeballed in a browser — but that
page is a **local HTTP server**, so it does **not** open inside an MCP host like
**Claude Desktop**. This loop makes the dashboard a real **ext-apps MCP App**: the
host can render the dashboard UI from the tool itself.

1. **Adopt the official MCP stack.** Add `@modelcontextprotocol/sdk` and
   `@modelcontextprotocol/ext-apps` as dependencies; the stdio server is now built on
   the SDK's `McpServer` + `StdioServerTransport` (the prior loops were hand-rolled,
   dependency-free — this is the first build to take a dependency, and the dogfood
   below records why).
2. **Convert two tools into App tools.** `status_dashboard` and `status_list` become
   **App tools** via `registerAppTool`, each carrying
   `_meta.ui.resourceUri = ui://m1-dashboard/<name>.html`. `status_item` stays a plain
   tool (no UI) — a deliberate contrast.
3. **Serve each UI as an App resource.** `registerAppResource` serves each
   `ui://m1-dashboard/<name>.html`, rendered from the **LIVE wiki** via our existing
   pure renderer — **static, CSP-safe**: inline CSS only, **zero** external
   CDN/library/`http(s)://` resource. MIME type `text/html;profile=mcp-app`.
4. Keep the `--http` local-view mode (loop #9) as a non-regressing local path; the
   dashboard App resource and `GET /` render from the **same** pure function, so they
   are **byte-identical** — an equivalence the smoke asserts.

Then **prove it**: a smoke over **real JSON-RPC** asserting the ext-apps **server-side**
contract (tool `_meta.ui.resourceUri`; `resources/list`/`resources/read` serve the
UI HTML with the mcp-app MIME type; the served HTML is self-contained and carries the
**live** counts; negative cases), reporting an **honest** PASS count.

This is the **third** build; the `build-mcp-tool` skill already exists (minted loop #9).
So per schema §7 the evolve step is a **dogfood**, not a mint: run the build *through*
[[skills/build-mcp-tool]] and, if dogfooding exposes a gap, **fix it to v2**. (It does:
v1 step 4 says "hand-rolled … dependency-free"; an MCP-host App **requires** the
ext-apps contract — see Retro.)

**Honest boundary (stated up front).** The smoke proves the **server side** — the tool
advertises its UI, the resource is served, the bytes are self-contained, the counts are
live. Whether the **host (Claude Desktop) actually renders** that static resource is
**not** asserted here (no host in the loop). If it still does not render, the real cause
is a later loop's finding — this loop honestly stops at "server-side ext-apps contract
satisfied".

Tasks, each its own commit (rich before/after messages — video narration; **do not squash**):

1. **T1 [spec]** — **before any code**, extend [[projects/m1-mcp-app-dashboard/spec]]:
   §11 the **ext-apps App surface** (the two App tools' `_meta.ui.resourceUri`, the two
   `ui://` resources, the mcp-app MIME type, the self-contained/CSP guarantee, the
   live-render guarantee) + §12 the extended `verify_command`. Committed **before** the
   code it governs (provable from `git log`).
2. **T2 [build: render]** — extend `src/render.js`: factor the shared inline `<style>`
   + page shell out of `renderDashboardHTML`, add **`renderListHTML(model)`** (the
   activity-timeline UI), both **pure** (no `fs`/`Date`/random) and **self-contained**.
3. **T3 [build: server + deps]** — rewrite `src/server.js`'s stdio mode onto
   `McpServer` + `StdioServerTransport`; `registerAppTool` for `status_dashboard` /
   `status_list` (with `_meta.ui.resourceUri`), plain `registerTool` for `status_item`,
   `registerAppResource` ×2 (rendered from the live wiki). Keep `--http` unchanged.
   `package.json` → deps + `0.3.0`; update code `README.md`.
4. **T4 [smoke]** — extend `test/smoke.mjs`: assert the App contract over JSON-RPC
   (`_meta.ui.resourceUri` on the two App tools; `resources/list`/`resources/read` for
   both UI resources with the mcp-app MIME type; the served HTML self-contained + live
   counts + **byte-identical to `GET /`**; unknown resource → `-32602`). Run the
   `verify_command`; **report the real PASS count**.

Then **record** a 5W1H activity (human prompt verbatim, actions summarized), register
loop #10 in [[index]], and write a **retro** that **dogfoods [[skills/build-mcp-tool]]
and fixes it to v2** (no new skill — third build), then closes the sprint.

## Context (recall)

Recall scanned the spine ([[index]] + the `activities/` timeline) + all nine prior
loops + the four skills + the schema (`/CLAUDE.md` §5/§7/§9) + the existing product
(`services/m1-mcp-app-dashboard/` + [[projects/m1-mcp-app-dashboard/spec]] §1–§10).

- **The arc so far:** bootstrap → #1–#3 ingest → #4–#5 query → #6 lint → #7 refactor →
  **#8 first build** (`status_dashboard`, counts, smoke 14/14, no skill) → **#9 second
  build** (views: `status_list`/`status_item` + `--http`, smoke 36/36, **minted
  [[skills/build-mcp-tool]]** by the autonomous twice-rule).
- **Loop #10 extends, it does not start a project.** Same `<project-id>`, same
  `services/` tree, same wiki namespace. The spec **co-evolves** (schema §3 / §9
  spec-first): an App-surface **delta** (§11–§12), committed before the code.
- **The load-bearing constraint is still determinism.** The data layer
  (`wiki-stats.js`) is **unchanged** — still a pure function of the wiki files — so the
  App tools' output and the served UI HTML stay deterministic, and the smoke can keep
  asserting by **equivalence** (output == an independent re-count), which survives the
  wiki growing within this very loop (the sprint write raises `sprints`, the activity
  write raises `activities`).
- **First dependency (honest).** Loops #8–#9 were dependency-free by choice. An MCP-host
  **App** is defined by the ext-apps contract (`_meta.ui.resourceUri` + `ui://`
  resources with the `text/html;profile=mcp-app` MIME type); reproducing that by hand
  would be re-implementing the SDK. So this build adopts `@modelcontextprotocol/sdk` +
  `@modelcontextprotocol/ext-apps`. The real exports were **verified empirically before
  coding** (a throwaway stdio probe) — `registerAppTool` normalizes `_meta.ui` and also
  sets `_meta["ui/resourceUri"]`; unknown tool → `isError`, unknown method → `-32601`,
  unknown resource → `-32602`; `resources/read` returns `{contents:[{uri,mimeType,text}]}`.
- **Skill genesis (honest): a dogfood + fix, not a mint.** `build` is now done **three**
  times; the skill exists. The evolve step runs the build through
  [[skills/build-mcp-tool]] and **fixes it to v2** because v1's step 4 ("hand-rolled …
  dependency-free") does not cover the App-surface case — exactly the schema §7 **FIX**
  path (mirrors [[skills/ingest-source]] v1→v2 dogfood-fix). No new skill this loop.

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. One `npm install` (the SDK +
  ext-apps; `node_modules` gitignored, `package.json`/`package-lock.json` committed).
  A spec delta, 1 code file rewritten (`server.js`) + 1 extended (`render.js`) + the
  smoke extended + `package.json`/README, one activity, spine edits, one retro, one
  skill **fix** (v2). No external fetch, no agent fan-out. Node v24.
- **Termination:** goal met = (1) spec extended with §11 (the App surface) + §12 (the
  extended `verify_command`), committed **before** the code; (2) `status_dashboard` /
  `status_list` are App tools carrying `_meta.ui.resourceUri`, `status_item` a plain
  tool, all answering over JSON-RPC; (3) both `ui://` resources are served via
  `resources/read` with the mcp-app MIME type, **self-contained** and rendered from the
  **live** wiki; (4) the smoke over real JSON-RPC asserts the App contract + every count
  by an **independent re-count**, **reports an honest PASS count**; (5) 5W1H activity +
  [[index]] updated; (6) retro written, **[[skills/build-mcp-tool]] dogfooded and fixed
  to v2** (no new skill — third build), with the **honest boundary** (host render
  unverified) recorded.
- **Re-run safety:** checkpoint below; every task is an idempotent file write; the smoke
  is read-only and repeatable (it recounts live, so it passes before and after the record
  step adds this loop's activity); the App resources and `--http` server are read-only.

## Checkpoint

- [x] Plan — sprint scaffold created (this file + 4 task files).
- [x] T1 — `spec.md` extended (§11 App surface + §12 extended `verify_command`) **before** any code. [spec]
- [x] T2 — `render.js` gains `renderListHTML` + a shared shell (pure, self-contained). [build: render]
- [x] T3 — `server.js` stdio mode rebuilt on `McpServer` + ext-apps (App tools + App resources); deps added; `--http` kept. [build: server + deps]
- [x] T4 — `smoke.mjs` extended (App contract over JSON-RPC); **smoke PASS 52/52, exit 0**. [smoke]
- [ ] Record — 5W1H activity + loop #10 registered in [[index]] Activities.
- [ ] Retro — loop #10 closed; **[[skills/build-mcp-tool]] dogfooded → v2** (no new skill); honest host-render boundary recorded.

## Task index

- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-234500-build-ext-apps-app/tasks/T1-spec-ext-apps]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-234500-build-ext-apps-app/tasks/T2-render-list]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-234500-build-ext-apps-app/tasks/T3-server-ext-apps]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-234500-build-ext-apps-app/tasks/T4-smoke]]

## Log

_(filled as tasks complete; newest at the bottom)_

- Plan done — sprint scaffold created (this file + 4 task files), extending the
  **existing** product (loops #8–#9). Recall captured (spine + all nine loops + four
  skills + schema §5/§7/§9 + the existing `services/m1-mcp-app-dashboard/` + spec
  §1–§10). Fixed up front: the determinism constraint stays (the data layer is
  **unchanged**, still pure → equivalence smoke survives); the **first-dependency**
  decision (the ext-apps contract is the SDK's job, not hand-rolled) with the real API
  **verified empirically by a throwaway stdio probe before coding**; and the honest skill
  verdict — **this is the third build, so no new skill; the evolve step dogfoods
  [[skills/build-mcp-tool]] and fixes it to v2** for the App-surface case. Honest boundary
  fixed up front: the smoke proves the **server-side** ext-apps contract, **not** whether
  a host actually renders the resource.
- T1 done [spec] — extended [[projects/m1-mcp-app-dashboard/spec]] **before any code**
  (spec-first, schema §9 — this commit precedes the `services/` edits in `git log`).
  Added **§11 the ext-apps MCP App surface** (§11.1 stack & transport: `McpServer` +
  `StdioServerTransport` + ext-apps, still newline JSON-RPC over stdio, now also
  `resources/list`/`resources/read`; §11.2 the two **App tools** with
  `_meta.ui.resourceUri = ui://m1-dashboard/<name>.html` + the normalized
  `_meta["ui/resourceUri"]`, `status_item` plain; §11.3 the two **App resources** served
  with MIME `text/html;profile=mcp-app`, rendered from the **live** wiki, self-contained /
  CSP-safe, deterministic — the dashboard resource **byte-identical to `--http` `GET /``**;
  §11.4 the **honest boundary** — server side proven, host render not) and **§12 the
  extended `verify_command`** (the App contract by equivalence + the unknown-resource
  `-32602` negative). §1 history note updated; §1–§10 left intact.
- T2 done [build: render] — factored the inline `<style>` + the `<!doctype …>` shell out
  of `renderDashboardHTML` into shared pure helpers (`STYLE`, `page()`, `cardsHtml`,
  `timelineHtml`) and added **`renderListHTML(model)`** (the activity-timeline UI for the
  `status_list` App resource). Both renderers import **no `fs`** and use **no
  `Date`/`Math.random`** — pure functions of the model. **Verified by `node` before
  commit:** both self-contained (no `http(s)://` / `<script src` / `<link `),
  deterministic, the dashboard still carries `Activity timeline (N, newest first)` + real
  ids (loop-#9 curl smoke kept green in T4).
- T3 done [build: server + deps] — rebuilt `src/server.js`'s stdio mode on the official
  stack (the data layer + renderers **unchanged**): `runStdio()` now builds an `McpServer`
  and connects a `StdioServerTransport`; `registerAppTool` for `status_dashboard` /
  `status_list` (each `_meta.ui.resourceUri = ui://m1-dashboard/<name>.html`),
  `server.registerTool` for `status_item` (`{ id: z.string() }`, no `_meta.ui`),
  `registerAppResource` ×2 serving each UI HTML from the **live** wiki with MIME
  `text/html;profile=mcp-app`. `--http` kept verbatim. `package.json` → deps +
  `0.3.0`; `package-lock.json` committed (`node_modules` gitignored); code `README.md`
  refreshed (App surface + honest boundary). **Verified by real JSON-RPC before commit:**
  `_meta.ui` on the two App tools (none on `status_item`), `resources/list`/`read` serve
  both UI HTMLs (mcp-app MIME, self-contained), unknown resource → `-32602`.
- T4 done [smoke] — extended `test/smoke.mjs` (every loop-#8/#9 assertion kept as
  regression) and ran the `verify_command`: **`smoke PASS 52/52`, exit 0** (literal
  program output). New, **all by equivalence** (never a hard-coded number): the two App
  tools' `_meta.ui.resourceUri` (+ the normalized legacy key) and `status_item` carrying
  none; `resources/list` lists both UI resources with the mcp-app MIME; `resources/read`
  each → mcp-app MIME, **self-contained**, carries the **live** timeline count + real ids,
  two reads byte-identical; the **dashboard App resource == the `--http` `GET /` body**
  (byte-identical, same renderer across two transports); unknown resource uri → `-32602`.
  **Equivalence proved live:** creating this loop's sprint folder raised `sprints` 9→10 and
  the smoke stayed green (`10 == 10`) — a hard-coded count would have failed.

## Result

_(filled at sprint end)_

## Retro

_(filled at sprint end)_
