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
- [x] Record — 5W1H activity [[activities/2026-06-30-234500-build-ext-apps-app]] + loop #10 registered in [[index]] Activities.
- [x] Retro — loop #10 closed; **[[skills/build-mcp-tool]] dogfooded → v2** (no new skill); honest host-render boundary recorded.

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

**Goal met, in full — spec-first delta + the ext-apps App surface + deterministic smoke +
record + retro + the skill dogfood-fix.** The first product is now a **host-facing ext-apps
MCP App**: (1) [[projects/m1-mcp-app-dashboard/spec]] gained §11–§12 (the App surface + the
extended `verify_command`), committed **before** the code (spec-first, provable from
`git log` — `18819ac` precedes the `services/` commits); (2) `status_dashboard` and
`status_list` are **App tools** (`registerAppTool`) carrying
`_meta.ui.resourceUri = ui://m1-dashboard/<name>.html`, `status_item` stays a **plain** tool,
all over the official SDK's stdio transport; (3) two **App resources** (`registerAppResource`)
serve each UI HTML rendered from the **live** wiki, **self-contained / CSP-safe**, MIME
`text/html;profile=mcp-app`; (4) the smoke over **real JSON-RPC** reported **`smoke PASS
52/52`, exit 0**, every count cross-checked against an **independent re-count computed a
different way**, the dashboard App resource proven **byte-identical to the `--http` `GET /`**;
(5) 5W1H activity [[activities/2026-06-30-234500-build-ext-apps-app]] recorded (human prompt
verbatim) + loop #10 registered in [[index]]; (6) **no new skill** (third build) —
[[skills/build-mcp-tool]] **dogfooded and fixed to v2** (the App-surface generalization).
Final inventory: **3 sources · 7 concepts · 4 skills · 11 activities · 10 sprints (7 common +
3 project) · 1 project · 1 code product** (now an ext-apps App: 2 App tools + 1 plain tool +
2 UI resources + the `--http` view). **0 genuine** dangling wiki-links. English-only clean.

## Retro

**Verify & evaluate (goal · deliverables · what worked / what didn't).**

- **Goal:** every clause satisfied (see Result). Spec delta committed before code · two App
  tools advertise a UI + one plain tool · two App resources serve self-contained, live UI
  HTML over real JSON-RPC · smoke at `52/52` · 5W1H activity (human prompt verbatim) · spine
  updated · **build-mcp-tool dogfooded → v2** (no new skill).
- **Deliverables checked (by count, not asserted):** **1** spec delta (§11–§12); **0** new
  code files + **5** edited (`server.js`, `render.js`, `smoke.mjs`, `package.json`,
  `README.md`) + **1** new (`package-lock.json`) + the data layer (`wiki-stats.js`)
  **deliberately untouched**; **1** skill **fixed** (`build-mcp-tool` v1→v2); **1** activity;
  [[index]] (Activities + Skills + Projects). Smoke: **52/52** real PASS, exit 0, re-verified
  green **twice** as the wiki grew within the loop — sprint write (`sprints` 9→10), activity
  write (`activities` 10→11) — each time the equivalence assertion tracked the change.

**What worked (loop #10):**
1. **The equivalence machinery is wrapper-agnostic.** Switching the stdio wrapper from
   hand-rolled JSON-RPC to the official `McpServer` + ext-apps changed **nothing** about how
   the product is verified: the data layer stayed pure and untouched, so the smoke kept
   asserting tool output **== an independent re-count**, and it stayed green through the
   loop's own two writes. The single design choice from loop #8 (assert by equivalence, never
   a hard-coded number) survived a transport swap — strong evidence it is the right shape.
2. **Verifying the real API empirically before coding paid off.** A throwaway stdio probe
   pinned the exact wire behavior (`registerAppTool` normalizes `_meta.ui` **and** sets the
   legacy `_meta["ui/resourceUri"]`; unknown tool → `isError`, unknown method → `-32601`,
   unknown resource → `-32602`; `resources/read` shape). The smoke's negative cases assert
   **observed** behavior, not guessed behavior — the honesty discipline applied to a
   third-party API, not just our own code.
3. **One renderer, two transports, proven identical.** The dashboard App resource and the
   `--http` `GET /` body come from the **same** pure `renderDashboardHTML(buildModel(...))`,
   and the smoke asserts they are **byte-identical**. The new App surface inherited the
   self-contained / deterministic guarantees for free, with a cross-transport equivalence
   check on top.
4. **The first dogfood of `build-mcp-tool` did its job.** Running the build *through* the
   skill surfaced a genuine narrowness (its step 4 mandated a hand-rolled, dependency-free
   wrapper) the moment the goal needed a host App — exactly the kind of latent assumption a
   dogfood is meant to catch. The fix to v2 was honest and minimal (generalize the wrapper;
   leave the data-layer / spec-first / equivalence core unchanged).

**What didn't / honest caveats (loop #10):**
1. **Server-side proven, host render NOT — the load-bearing caveat.** The smoke proves the
   tool advertises its UI, the resource is served with the mcp-app MIME, and the bytes are
   self-contained and live. It does **not** run an MCP host, so whether **Claude Desktop
   actually renders** the resource is **unverified** here. This is the honest boundary the
   operator asked to state plainly. (Foreshadowing, not a claim: a static HTML resource being
   *served* may not be sufficient for a host to *render* it — if it still does not open, the
   real cause is a **later loop's finding**, loop #11.)
2. **First dependency = a new trust + supply-chain surface (honest).** Loops #8–#9 were
   dependency-free; this build pulls in `@modelcontextprotocol/{sdk,ext-apps}` (95 packages
   transitively). The smoke proves the **observable behavior** of our server, not the
   integrity of that tree. `package-lock.json` is committed for reproducibility; `node_modules`
   stays gitignored. The **data layer itself remains dependency-free** — the dep is confined
   to the transport wrapper.
3. **Self-containment is still checked by absence.** As in loop #9, the smoke greps the served
   HTML for `http(s)://` / `<script src` / `<link ` and finds none — necessary, not exhaustive
   (an inline `@import url(...)` would need its own check). None exist here (CSS only, no
   script), but the guarantee is "no external refs of the forms we check," stated as such.
4. **Carry-overs, unchanged (honest):** [[skills/ingest-source]]'s D.4 still uses `grep -rlP`
   (a standing item for the next *ingest* dogfood); **G-cross-skill-dedup** (the link-checker
   living in multiple skill copies) is neither widened nor closed; the project's
   `{concepts,sources}/` remain intentionally empty.

**Gap accounting (honest — the point of this validation run).**
- **G-build-dogfood-fixes-skill (headline) — the dogfood mechanism re-confirmed on `build`.**
  The schema §7 "evolve = create **or** fix a skill" now has its first **fix** on the `build`
  op: the third build, run *through* [[skills/build-mcp-tool]], exposed a real narrowness (v1's
  dependency-free wrapper assumption) → **v2**. This is the exact symmetry of
  [[skills/ingest-source]] (first dogfood, loop #3, v1→v2) and [[skills/lint]] (second dogfood,
  loop #7, →v2): a skill's **first dogfood tends to surface a latent assumption and fix it**.
  The compounding mechanism's *fix* path — not just its *mint* path — reproduces on a code-build
  op. This is the loop's positive finding.
- **G-transport/view-selection (from loop #9) — advanced to skill-level, still open at the
  schema.** Loop #9 named the gap that *neither MANUAL nor the schema gives a criterion for
  which surfaces/transports a product should expose*. This loop **closes it at the skill
  level**: `build-mcp-tool` step 4 (v2) now says **pick the wrapper by target surface and
  record which** — host App → SDK + ext-apps; local eyeball → `--http`; no UI →
  hand-rolled/dependency-free. But the **schema/MANUAL still carry no such rule** — the
  selection lives in a skill, not the methodology. Carried forward for a future loop to decide
  whether schema §9 should name a surface/transport criterion.
- **G-first-dependency (NEW, minor) — schema §9 silence.** This is the first build to take a
  **dependency**, yet schema §9's `build` rules (spec-first + deterministic smoke) say nothing
  about *when* a build may/should take one, or how to keep the determinism guarantee honest
  across it. The honest practice applied here — **dep confined to the transport wrapper, data
  layer dependency-free, lockfile committed, behavior (not supply-chain) verified** — is recorded
  in [[skills/build-mcp-tool]] v2 but not in the schema. Flagged for §9 to consider.
- **G-host-render-unverifiable (NEW) — a boundary of the deterministic-smoke discipline.** The
  schema §9 mandates a **deterministic smoke over the real interface**; for an ext-apps App the
  *real* end-to-end interface includes a **host renderer** that a `node` smoke cannot drive. So
  there is an irreducible slice of "does it actually work for the user" that the discipline
  **cannot** assert — recorded honestly as the loop's boundary, and as the seed for loop #11.
  (This is not a flaw in the smoke; it is the smoke being honest about its reach.)

**Evolve (skill) — DOGFOODED + FIXED [[skills/build-mcp-tool]] v1→v2 (no new skill; honest).**
This is the **third** build, so the skill already exists (minted loop #9 by the twice-rule);
the §7 evolve step is therefore a **dogfood**, and the dogfood surfaced a real gap (step 4's
"hand-rolled … dependency-free" wrapper does not cover a host-rendered App), so the skill was
**fixed to v2**: the wrapper generalizes to **hand-rolled OR the official SDK + ext-apps**
(picked by surface, recorded), the §C smoke gate gains the **App-surface contract**, §E covers
App resource HTML, §F sharpens the **host-render honest boundary**, and a new instruction —
**verify the real API empirically before coding** — is captured. The data layer / spec-first /
equivalence-smoke core is **unchanged**. **Zero skills minted, one fixed** — the truthful state,
exactly the schema §7 **FIX** path.

**Close.** Loop #10 is the methodology's third `build` and the first to make the product
**host-facing** — an **ext-apps MCP App** whose two App tools advertise a UI and whose two App
resources serve that UI rendered from the **live** wiki, self-contained and byte-identical to
the `--http` page. It did so while keeping every surface a **deterministic, read-only** function
of the wiki files (the data layer untouched), proven by an equivalence smoke that survived a
**transport swap** and the loop's own two writes at `52/52`. The honest signature: a spec
**delta** committed before the code, the first **dependency** confined to the transport wrapper,
the real third-party API **verified empirically before coding**, the first **dogfood** of the
build skill fixing a latent assumption to **v2**, and — the load-bearing caveat — a smoke that
proves the **server side** of the App contract while stating plainly that **whether a host
renders it is unverified** (loop #11's territory). The workspace now holds **3 sources · 7
concepts · 4 skills · 11 activities · 10 sprints · 1 project · 1 code product** (an ext-apps App),
**0 genuine** lint issues, and a methodology whose **fix**-path compounding has now been shown to
reproduce on a code-build op.
