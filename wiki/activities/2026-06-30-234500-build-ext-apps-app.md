# Loop #10 — Make the dashboard an ext-apps MCP App (third BUILD)

_Activity record · 5W1H · written at completion. Previous activity:
[[activities/2026-06-30-233000-build-dashboard-views]]. Sprint:
[[projects/m1-mcp-app-dashboard/sprints/2026-06-30-234500-build-ext-apps-app/sprint]]._

## Human prompt (verbatim)

> Run the TENTH sprint (loop #10). The #9 dashboard is a local `--http` page, so it does NOT open inside Claude Desktop. Convert the tools into ext-apps MCP App tools: use `registerAppTool` with `_meta.ui.resourceUri = ui://m1-dashboard/<name>.html` for `status_dashboard`/`status_list`, and `registerAppResource` to serve each UI HTML (rendered from the LIVE wiki via your renderer; static, CSP-safe — inline CSS, zero external CDN/library). Add the @modelcontextprotocol/ext-apps dep, bump the SDK. Spec-first. DOGFOOD your `build-mcp-tool` skill; if dogfooding exposes a gap, fix the skill to v2. Smoke over JSON-RPC; report the real PASS count. Be honest: smoke proves the server-side ext-apps contract, but note that whether the host actually renders the static resource is still unverified (loop #11 will find the real cause). Close the sprint.
>
> Build-sprint rules (every step #8-15):
> - You are on git branch `validate-en/run-3-1-3-2` (already checked out). Commit step by step with rich before/after messages (this becomes video narration). Do not squash.
> - CODE LIVES OUTSIDE THE WIKI: all code under `services/m1-mcp-app-dashboard/`. The wiki namespace holds only README/spec.md/sprints. Never put code under wiki/.
> - SPEC-FIRST: update the project spec.md (contract + verify_command) before building, then build to it.
> - DETERMINISTIC VERIFICATION: each build sprint ends with a SMOKE TEST over the real interface (JSON-RPC / node / curl) asserting and REPORTING the real PASS count. Never fake a count.
> - ENGLISH ONLY for everything a viewer sees (UI strings, sample/rendered data, comments, commits, activities). Code identifiers may stay. Never write a Korean character. Ignore MANUAL.ko.md.
> - A remote exists but DO NOT push. Never touch outside this folder. Honest retro (no-skill / no-change valid). Where the HOST (Claude Desktop) actually rendering/connecting is beyond deterministic node proof, say so honestly — the server side is what your smoke proves.

## 5W1H

- **What** — Ran loop #10, the wiki's **third `build`**, extending the existing product
  `m1-mcp-app-dashboard` from "three tools + a local `--http` page" into a real
  **ext-apps MCP App**. The stdio server was rebuilt on the **official MCP stack**
  (`@modelcontextprotocol/sdk` `McpServer` + `StdioServerTransport`, plus
  `@modelcontextprotocol/ext-apps`) — the **first build to take a dependency**.
  `status_dashboard` and `status_list` became **App tools** (`registerAppTool`), each
  carrying `_meta.ui.resourceUri = ui://m1-dashboard/<name>.html`; `status_item` stayed a
  **plain** tool. Two **App resources** (`registerAppResource`) now serve each UI HTML,
  rendered from the **live wiki** via the existing pure renderer, **self-contained /
  CSP-safe** (inline CSS, zero external CDN/library), MIME `text/html;profile=mcp-app`.
  Proved it with a smoke over **real JSON-RPC**: **`smoke PASS 52/52`, exit 0**. Then —
  this being the **third** build — **dogfooded [[skills/build-mcp-tool]] and fixed it to
  v2** (no new skill).
- **Why** — Loop #9's `--http` view is a **local HTTP server**, so it does **not** open
  inside an MCP host like Claude Desktop — the dashboard was invisible to the host. An
  MCP **App** is exactly the surface that fixes this: the tool advertises a UI resource
  (`_meta.ui.resourceUri`) and the server serves that UI as an MCP **resource**, so the
  host can render it. Reproducing that contract by hand would be re-implementing the SDK,
  so this build **adopts the dependency** (the load-bearing data layer stays
  dependency-free; only the transport takes the dep). The determinism constraint is
  **unchanged** — `wiki-stats.js` and `render.js` are untouched, still pure functions of
  the wiki files — so the smoke keeps asserting by **equivalence** (output == an
  independent re-count). And because `build` has now happened **three** times, the skill
  already exists: the evolve step is a **dogfood + fix**, not a mint.
- **Who** — The agent (Claude Code, Opus 4.8), unattended, on branch
  `validate-en/run-3-1-3-2`.
- **When** — 2026-06-30, ~23:45–24:?? (estimate; same-day, after loop #9's ~23:30).
- **Where** — **Code (outside the wiki):** `services/m1-mcp-app-dashboard/` —
  `src/server.js` (stdio mode rebuilt on `McpServer` + ext-apps; `--http` kept),
  `src/render.js` (shared shell + new `renderListHTML`), `test/smoke.mjs` (extended),
  `package.json` (0.3.0 + the two deps), `package-lock.json` (new), `README.md`. The data
  layer `src/wiki-stats.js` was **not touched**. **Wiki namespace:**
  [[projects/m1-mcp-app-dashboard/spec]] (the loop-#10 delta §11–§12) and this loop's
  `sprints/2026-06-30-234500-build-ext-apps-app/`. **Skill fixed:**
  [[skills/build-mcp-tool]] → **v2** (the App-surface generalization). **Spine:**
  [[index]] (Activities · Skills · Projects). This activity. **Not touched:** `raw/`,
  `MANUAL.md` / `MANUAL.ko.md`.
- **How** — One project sprint, created first, then steps committed one per commit (no
  squash):
  1. **plan** — opened the sprint
     ([[projects/m1-mcp-app-dashboard/sprints/2026-06-30-234500-build-ext-apps-app/sprint]]),
     recalling the spine + all nine loops + four skills + schema §5/§7/§9 + the existing
     product; fixed the determinism constraint (data layer unchanged), the
     **first-dependency** decision, and the honest skill verdict (third build → dogfood +
     fix, not mint) up front. The **real ext-apps API was verified empirically by a
     throwaway stdio probe before any production code** — `registerAppTool` normalizes
     `_meta.ui` and also sets `_meta["ui/resourceUri"]`; unknown tool → `isError`,
     unknown method → `-32601`, unknown resource → `-32602`; `resources/read` returns
     `{contents:[{uri,mimeType,text}]}`.
  2. **T1 [spec]** — extended [[projects/m1-mcp-app-dashboard/spec]] **before any code**
     (§11 the App surface, §12 the extended `verify_command`) — committed ahead of the
     `services/` edits, so `git log` proves spec-first.
  3. **T2 [build: render]** — factored a shared page shell out of `renderDashboardHTML`
     and added `renderListHTML` (pure, self-contained).
  4. **T3 [build: server + deps]** — rebuilt the stdio mode on `McpServer` + ext-apps
     (two App tools + one plain tool + two App resources); added the deps + bumped to
     `0.3.0`; kept `--http`. Data layer unchanged.
  5. **T4 [smoke]** — extended `test/smoke.mjs` (the App contract by equivalence over
     real JSON-RPC, the 36 prior assertions kept as regression); ran the
     `verify_command`: **`smoke PASS 52/52`, exit 0**.
  6. **record** — this activity + registered loop #10 in [[index]].
  7. **retro + evolve** — **dogfooded [[skills/build-mcp-tool]] and fixed it to v2** (the
     wrapper may be the official SDK + ext-apps when the goal is a host-rendered App; the
     data layer / spec-first / equivalence-smoke are unchanged) and closed the sprint —
     see the sprint retro.

## Outcome (honest inventory)

- **Created:** `package-lock.json`; this activity. **Updated:** `src/server.js`,
  `src/render.js`, `test/smoke.mjs`, `package.json`, code `README.md`,
  [[projects/m1-mcp-app-dashboard/spec]] (§11–§12), [[skills/build-mcp-tool]] (→ v2),
  [[index]]. **Unchanged (deliberate):** `src/wiki-stats.js` (the pure data layer).
  **Smoke:** **52/52** real PASS over JSON-RPC (+ the `--http` curl regression).
  **Not touched:** `raw/`, `MANUAL.md`, `MANUAL.ko.md`.
- **The result, in one line:** the dashboard is now a **host-facing ext-apps MCP App** —
  two App tools advertise a UI, two App resources serve that UI rendered from the **live**
  wiki, **self-contained** and **byte-identical to the `--http` page** — every surface
  still a **deterministic, read-only** function of the wiki files, proven by an
  equivalence smoke that survives the wiki growing (creating this loop's sprint raised
  `sprints` 9→10 and the smoke stayed `52/52`).
- **Skill genesis (honest):** **no new skill** — this is the **third** build, so
  [[skills/build-mcp-tool]] already exists (minted loop #9). Dogfooding it exposed a real
  gap — v1's step 4 said "hand-rolled … **dependency-free**", which an MCP-host App
  contradicts — so it was **fixed to v2** (the schema §7 **FIX** path, mirroring
  [[skills/ingest-source]] v1→v2). One skill **fixed**, zero minted.
- **Honesty markers:** the smoke count `52/52` is literal program output; the real
  ext-apps API was **verified empirically before coding**, not assumed; determinism is
  enforced (the data layer is untouched) and tested (two `resources/read` + two `GET /`
  byte-identical; the App resource == the `--http` body); spec-first is provable from
  commit order; the `When` end time is an estimate. **Honest boundary (the load-bearing
  caveat this loop):** the smoke proves the **server side** of the ext-apps contract — the
  UI is advertised, the resource is served with the mcp-app MIME, the bytes are
  self-contained and live. It does **NOT** prove that a **host (Claude Desktop) actually
  renders** that static resource — there is no host in the verification loop. If it still
  does not render, the real cause is a **later loop's finding** (loop #11); this loop
  honestly stops at "server-side ext-apps contract satisfied".

## Related

- Project: [[projects/m1-mcp-app-dashboard/README]] · contract:
  [[projects/m1-mcp-app-dashboard/spec]] (§11–§12) · sprint:
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-234500-build-ext-apps-app/sprint]].
- Skill dogfooded + fixed: [[skills/build-mcp-tool]] (→ v2, the App-surface
  generalization). Spine: [[index]]. Previous activity:
  [[activities/2026-06-30-233000-build-dashboard-views]].
