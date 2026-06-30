# Loop #9 — Grow the dashboard: views + two more tools (second BUILD)

_Activity record · 5W1H · written at completion. Previous activity:
[[activities/2026-06-30-221500-build-status-dashboard]]. Sprint:
[[projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/sprint]]._

## Human prompt (verbatim)

> Run the NINTH sprint (loop #9). Goal: grow the dashboard into a usable minimal view — add a couple more read-only tools (e.g. `status_list`, `status_item` listing/opening the activity timeline) to the data layer, and add a `--http` local-view mode that renders an inline-HTML dashboard (NO external CDN/library — fully self-contained) so you can eyeball it in a browser. Spec-first, then build, then a smoke test over JSON-RPC + a curl check of the --http view; report the real PASS count.
>
> In the retro, apply the skill-genesis rule HONESTLY: `build` is now the SECOND time you have done the same kind of work (build an MCP tool) with no skill — the "twice -> skill" trigger fires. Create the `build-mcp-tool` skill, capturing the spec-first → build → smoke-verify procedure you have now done twice, WITH a PASS/FAIL verification section, exposed under wiki/skills/. Close the sprint.
>
> Build-sprint rules (every step #8-15):
> - You are on git branch `validate-en/run-3-1-3-2` (already checked out). Commit step by step with rich before/after messages (this becomes video narration). Do not squash.
> - CODE LIVES OUTSIDE THE WIKI: all code goes under the repo root at `services/m1-mcp-app-dashboard/`. The wiki project namespace `wiki/projects/m1-mcp-app-dashboard/` holds only wiki artifacts (README, spec.md, sprints). Never put code under wiki/.
> - SPEC-FIRST: before building in a sprint, update the project spec.md (data/tool contract + a verify_command), then build to it.
> - DETERMINISTIC VERIFICATION: every build sprint ends with a SMOKE TEST exercised over real JSON-RPC / node, asserting and REPORTING actual PASS counts (e.g. "smoke PASS 8/8"). Never fake a count. The data layer is pure computation over the wiki files (no LLM).
> - ENGLISH ONLY for everything a viewer sees: UI strings, sample/rendered wiki data, comments, commit messages, activity records. Code identifiers may stay as-is. Never write a Korean character. Ignore MANUAL.ko.md.
> - A remote exists but DO NOT push. Never touch anything outside this folder. Be honest in the retro (no-skill / no-change are valid results).

## 5W1H

- **What** — Ran loop #9, the wiki's **second `build`**, extending the existing product
  `m1-mcp-app-dashboard` from one tool into a **usable minimal view**. Added two more
  **read-only** tools on the same pure data layer — **`status_list`** (the activity
  timeline as `{ id, date, time, slug, title }`, oldest first) and **`status_item`**
  (open one activity by `id`, returning its raw markdown, **path-confined** to
  `wiki/activities/`) — and a **`--http` local-view mode** that serves a **fully
  self-contained** inline-HTML dashboard (no external CDN/library). Proved it with a
  smoke over **real JSON-RPC + a real `curl`** of the view: **`smoke PASS 36/36`,
  exit 0**. Then — this being the **second** build — minted the **`build-mcp-tool`**
  skill (the §7 twice-rule).
- **Why** — Loop #8 built the first product (`status_dashboard`, counts only). It
  returned *data*, not a *view*, and gave no way to enumerate or open the timeline. This
  loop makes the dashboard **usable**: a list/open pair plus a browser view you can
  eyeball with no network. The load-bearing constraint stayed **determinism** — both new
  tools and the page are **pure functions of the wiki files** (no clock, no random, no
  LLM) — so the smoke can assert by **equivalence** (output == an independent re-count),
  which survives the wiki growing. And because `build` has now happened **twice** with no
  skill, the §7 "same kind of work twice → skill" trigger **fires honestly** (loop #8
  correctly deferred it; one build is not a pattern).
- **Who** — The agent (Claude Code, Opus 4.8), unattended, on branch
  `validate-en/run-3-1-3-2`.
- **When** — 2026-06-30, ~22:30–23:30 (estimate; same-day, after loop #8's ~22:15).
- **Where** — **Code (outside the wiki):** `services/m1-mcp-app-dashboard/` —
  `src/wiki-stats.js` (+`listActivities`/`readActivity`/`buildModel`), new
  `src/render.js` (pure self-contained HTML), `src/server.js` (three tools + `--http`
  mode), `test/smoke.mjs` (extended), `package.json` (0.2.0), `README.md`. **Wiki
  namespace:** [[projects/m1-mcp-app-dashboard/spec]] (the loop-#9 delta §7–§10) and this
  loop's `sprints/2026-06-30-223000-build-dashboard-views/`. **New skill:**
  [[skills/build-mcp-tool]] (real file under
  `wiki/projects/m1-mcp-app-dashboard/skills/build-mcp-tool/`, exposed at the common
  location by a reverse symlink, schema §6). **Spine:** [[index]] (Activities · Skills ·
  Projects). This activity. **Not touched:** `raw/`, `MANUAL.md` / `MANUAL.ko.md`.
- **How** — One project sprint, created first, then steps committed one per commit (no
  squash):
  1. **plan** — opened the sprint
     ([[projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/sprint]]),
     recalling the spine + all eight loops + three skills + schema §5/§7/§9 + the existing
     product; fixed the determinism constraint, the `status_item` path-safety obligation,
     and the honest skill verdict (second build → twice-rule fires) up front.
  2. **T1 [spec]** — extended [[projects/m1-mcp-app-dashboard/spec]] **before any code**
     (§7 `status_list`, §8 `status_item`, §9 the `--http` view, §10 the extended
     `verify_command`) — committed ahead of the `services/` edits, so `git log` proves
     spec-first.
  3. **T2 [build: data+render]** — `listActivities`/`readActivity` (pure, **path-confined**)
     + `buildModel` in `wiki-stats.js`; new `render.js` (pure, self-contained HTML).
  4. **T3 [build: server]** — three tool descriptors + a `callTool` dispatcher; mode
     dispatch `runStdio()` vs `runHttp(argv)` (`GET /` HTML + `GET /api/status` JSON + 404).
  5. **T4 [smoke]** — extended `test/smoke.mjs` (JSON-RPC equivalence for the new tools +
     **real curl** of the `--http` view); ran the `verify_command`: **`smoke PASS 36/36`,
     exit 0**.
  6. **record** — this activity + registered loop #9 in [[index]].
  7. **retro + evolve** — minted [[skills/build-mcp-tool]] (twice-rule) and closed the
     sprint — see the sprint retro.

## Outcome (honest inventory)

- **Created:** `src/render.js`; the skill [[skills/build-mcp-tool]] (+ reverse symlink);
  this activity. **Updated:** `src/wiki-stats.js`, `src/server.js`, `test/smoke.mjs`,
  `package.json`, code `README.md`, [[projects/m1-mcp-app-dashboard/spec]] (§7–§10),
  [[index]]. **Smoke:** **36/36** real PASS over JSON-RPC + curl. **Not touched:**
  `raw/`, `MANUAL.md`, `MANUAL.ko.md`.
- **The result, in one line:** the dashboard is now a **usable minimal view** — list and
  open the timeline over MCP, or eyeball the whole wiki in a browser via a self-contained
  `--http` page — every surface a **deterministic, read-only** function of the wiki files,
  proven by an equivalence smoke that survives the wiki growing. Demonstrated **twice this
  loop**: creating the sprint raised `sprints` 8→9, and **recording this very activity
  raised `activities` 9→10** — the smoke was re-run after the write and stayed
  **`36/36`, exit 0** (`activities` and `status_list.count` both now `10 == 10`). A
  hard-coded count would have failed on the loop's own bookkeeping.
- **Skill genesis (honest):** **minted `build-mcp-tool`** via the **autonomous twice-rule**
  (schema §7 path 1) — this is the **second** build, exactly where `ingest-source` (2nd
  ingest) and `query-synthesize` (2nd query) were minted. **Not** the operator-instructed
  path: the operator did ask for the skill *this* loop, but the twice-rule had **already**
  legitimately fired (build #2), so the canonical trigger is the autonomous one and that
  is what is recorded. One skill minted, zero fixed.
- **Honesty markers:** the smoke count `36/36` is literal program output; determinism is
  enforced in code (no `Date`/`Math.random`/LLM) and tested (two JSON-RPC calls + two
  `GET /` byte-identical); the `status_item` path-confine is proved by a **negative**
  smoke case (traversal id → `isError`); spec-first is provable from commit order; the
  `When` is an estimate. **Honest boundary:** this loop verifies the **server + the served
  HTML** (status 200, self-contained, live counts) — it does **not** assert a browser
  *renders* it correctly (no headless browser); "eyeball in a browser" is the human's part.

## Related

- Project: [[projects/m1-mcp-app-dashboard/README]] · contract:
  [[projects/m1-mcp-app-dashboard/spec]] (§7–§10) · sprint:
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/sprint]].
- Skill minted: [[skills/build-mcp-tool]] (the spec-first → build → equivalence-smoke
  procedure, generalized from loops #8 and #9). Spine: [[index]]. Previous activity:
  [[activities/2026-06-30-221500-build-status-dashboard]].
