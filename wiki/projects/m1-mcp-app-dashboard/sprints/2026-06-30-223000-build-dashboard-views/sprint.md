# Sprint — Grow the dashboard: views + two more tools (loop #9, second BUILD)

_**Project** sprint · `projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/`.
Ninth operating loop. Op kind: **build** — the **second** time this methodology
builds a software product (loop #8 was the first). Loops #1–#3 `ingest`, #4–#5
`query`, #6 `lint`, #7 `refactor`, #8 the first `build`. This loop extends the
**existing** product `m1-mcp-app-dashboard` rather than starting a new one._

## Goal

Grow `status_dashboard` from a single-count tool into a **usable minimal view**:

1. **Two more read-only tools** on the same pure data layer:
   - **`status_list`** — list the **activity timeline** (every activity file as
     `{ id, date, time, slug, title }`, chronological).
   - **`status_item`** — **open one activity** by `id`, returning its raw markdown
     (+ `bytes`/`lines`/`title`). Path-confined, read-only.
2. **A `--http` local-view mode** — `node src/server.js --http [port]` starts a
   local HTTP server that renders a **fully self-contained** inline-HTML dashboard
   (the five counts + the activity timeline). **No external CDN/library** — all CSS
   inlined; no `<script src>`, no `<link href>`, no `http(s)://` resource URLs — so it
   can be eyeballed in a browser with no network.

Then **prove it**: a smoke test over **real JSON-RPC** (the two new tools asserted by
**equivalence** against an independent re-count) **plus a `curl` check** of the
`--http` view, reporting an **honest** PASS count.

This is the **second build**, so per schema §7 the **"same kind of work twice →
skill" trigger FIRES**: the retro mints the **`build-mcp-tool`** skill (spec-first →
build → equivalence-smoke), with a PASS/FAIL verification section, exposed under
`wiki/skills/`. (Loop #8, the first build, correctly deferred it — symmetric with
loop #1/#4 deferring their skills to the second instance.)

Tasks, each its own commit (rich before/after messages — this history is video
narration; **do not squash**):

1. **T1 [spec]** — **before any code**, extend
   [[projects/m1-mcp-app-dashboard/spec]]: the `status_list`/`status_item` contracts,
   the `--http` view (routes, self-contained guarantee, determinism), and the
   extended `verify_command` (JSON-RPC smoke **+ curl**). Spec committed **before** the
   code it governs (provable from `git log`).
2. **T2 [build: data+render]** — extend `src/wiki-stats.js` with `listActivities`
   and `readActivity` (pure, read-only, **path-confined**); add `src/render.js`, a
   **pure** HTML renderer (no `fs`, no `Date`, no external resources).
3. **T3 [build: server]** — extend `src/server.js`: register the two tools in
   `tools/list`/`tools/call`, and add the **`--http`** mode (HTTP server serving
   `GET /` HTML + `GET /api/status` JSON from the same data layer).
4. **T4 [smoke]** — extend `test/smoke.mjs`: assert the new tools by **equivalence**
   over JSON-RPC, then start `--http` on a test port, **`curl`** `GET /` and
   `GET /api/status`, assert 200 + live counts + self-contained, shut down. Run it;
   **report the real PASS count**.

Then **record** a 5W1H activity (human prompt verbatim, actions summarized),
register loop #9 in [[index]], and write a **retro** that **mints the
`build-mcp-tool` skill** (twice-rule) and closes the sprint.

## Context (recall)

Recall scanned the spine ([[index]] + the `activities/` timeline) + all eight prior
loops + the three skills + the schema (`/CLAUDE.md` §5/§7/§9) + the existing product
(`services/m1-mcp-app-dashboard/` + [[projects/m1-mcp-app-dashboard/spec]]).

- **The arc so far:** bootstrap → #1–#3 ingest ([[skills/ingest-source]] v3) → #4–#5
  query ([[skills/query-synthesize]] v2) → #6 lint ([[skills/lint]] v2) → #7 refactor
  (abolished `log.md`) → **#8 first build** ([[projects/m1-mcp-app-dashboard/README]]:
  `status_dashboard`, a deterministic read-only stdio MCP server, **smoke 14/14**, **no
  build skill** — first build).
- **Loop #9 extends, it does not start a project.** Same `<project-id>`, same
  `services/` tree, same wiki namespace. The spec **co-evolves** (schema §3 / §9
  spec-first): this is a spec **delta**, committed before the code that satisfies it.
- **The load-bearing constraint is still determinism.** Both new tools and the
  `--http` page must be **pure functions of the wiki files** — no clock, no random, no
  LLM — so the smoke can assert by **equivalence** (output == an independent re-count),
  which survives the wiki growing within this very loop (recording loop #9 raises
  `activities` 9→10; the equivalence smoke stays green where a hard-coded number would
  rot).
- **Skill genesis is now DUE (honest).** Loop #8 deferred the build skill because one
  build is not a pattern. This is the **second** build → the §7 twice-rule fires → the
  retro **mints `build-mcp-tool`** with a verification section. This mirrors
  `ingest-source` (minted on the 2nd ingest) and `query-synthesize` (2nd query): a skill
  per operation on its **second** instance. Recorded as the **autonomous twice-rule**
  path, not the operator-instructed one.
- **New honest risk this loop introduces (path safety).** `status_item` takes an
  untrusted `id`. The data layer must **confine** it to `wiki/activities/` (strict id
  regex forbidding `/`,`\`,`..` + a path-containment check) so the read-only product
  cannot be walked out of the wiki. Verified by a negative smoke case.

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. No external fetch, no agent
  fan-out, **no npm install** (still dependency-free; `--http` uses `node:http`). A spec
  delta, ~2 small code files touched + 1 new (`render.js`), a smoke extension, one
  activity, spine edits, one retro, one skill. Node available (v24).
- **Termination:** goal met = (1) spec extended with both tools + the `--http` view +
  the extended `verify_command`, committed **before** the code; (2) `status_list` and
  `status_item` answer over JSON-RPC, read-only and path-confined; (3) `--http` serves a
  **self-contained** HTML dashboard + a JSON endpoint, both pure functions of the wiki;
  (4) the smoke runs over real JSON-RPC **and** curls the `--http` view, **reports an
  honest PASS count**, every count cross-checked against an independent re-count;
  (5) 5W1H activity + [[index]] updated; (6) retro written and the **`build-mcp-tool`
  skill minted** (twice-rule) with a PASS/FAIL verification section, exposed under
  `wiki/skills/`.
- **Re-run safety:** checkpoint below; every task is an idempotent file write; the
  smoke is read-only and repeatable (it recounts live, so it passes before and after the
  record step adds this loop's activity); the `--http` server binds a test port and is
  killed at the end of the smoke.

## Checkpoint

- [x] Plan — sprint scaffold created (this file + 4 task files).
- [x] T1 — `spec.md` extended (two tools + `--http` view + extended `verify_command`)
      **before** any code. [spec]
- [x] T2 — `wiki-stats.js` gains `listActivities`/`readActivity` (pure, path-confined);
      `render.js` added (pure HTML, no fs/Date/external refs). [build: data+render]
- [x] T3 — `server.js` registers `status_list`/`status_item` + adds `--http` mode. [build: server]
- [x] T4 — `smoke.mjs` extended (JSON-RPC equivalence for new tools + curl `--http`);
      **smoke PASS 36/36, exit 0**. [smoke]
- [x] Record — 5W1H activity [[activities/2026-06-30-233000-build-dashboard-views]]
      (human prompt verbatim) + loop #9 registered in [[index]] Activities.
- [x] Retro — loop #9 closed; **[[skills/build-mcp-tool]] minted** (autonomous twice-rule)
      with a PASS/FAIL verification section, a common skill under `wiki/skills/`.

## Task index

- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/tasks/T1-spec-views]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/tasks/T2-data-and-render]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/tasks/T3-server-tools-and-http]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/tasks/T4-smoke]]

## Log

_(filled as tasks complete; newest at the bottom)_

- Plan done — sprint scaffold created (this file + 4 task files), extending the
  **existing** product (loop #8) rather than starting a new project. Recall captured
  (spine + all eight loops + three skills + schema §5/§7/§9 + the existing
  `services/m1-mcp-app-dashboard/` + spec). Fixed up front: the determinism constraint
  (pure functions of the wiki files → equivalence smoke), the `status_item` path-safety
  obligation, and the honest skill verdict — **this is the second build, so the
  twice-rule FIRES and the retro mints `build-mcp-tool`**.
- T1 done [spec] — extended [[projects/m1-mcp-app-dashboard/spec]] **before any code**
  (spec-first, schema §9 — this commit precedes the `services/` edits in `git log`).
  Added: §1 now lists **three tools + the `--http` view** (table) with a history note
  marking §7–§10 as the loop-#9 delta; §2 `tools/list` returns a descriptor per tool;
  **§7 `status_list`** (the `{ count, activities:[{id,date,time,slug,title}] }` contract,
  sorted ascending, invariant `count === status_dashboard.activities`); **§8
  `status_item`** (input `{ id }`, the `^…-[a-z0-9-]+$` regex + path-containment guard,
  `{ id,title,bytes,lines,content }` result, invalid/unknown → `isError`, read-only);
  **§9 the `--http` view** (routes `GET /` HTML + `GET /api/status` JSON + `404`; the
  **self-contained** guarantee — no `<script src>`/`<link href>`/`http(s)://`; the
  determinism guarantee — pure function of the files, no clock/random in output;
  escaping); **§10** the extended `verify_command` (all three tools over JSON-RPC +
  **curl** the view, all by equivalence). §1–§6 (the m1 counts contract) left intact.
- T2 done [build: data+render] — extended the **pure read-only** data layer
  `src/wiki-stats.js`: `listActivities()` (the §7.1 timeline, sorted ascending; members
  are exactly what `countActivities()` counts → `length === activities` by construction),
  `readActivity()` (the §8 open-one, **path-confined** — `ACTIVITY_ID_RE` rejects
  `/`,`\`,`..` before any FS access, plus a resolved-dir containment backstop), and
  `buildModel()` (`{ stats, activities }` for the view); shared `headingOf`/`firstHeading`
  helpers (first `# ` heading). Added `src/render.js` — `renderDashboardHTML(model)`, a
  **pure** function (no `fs`, no `Date`, no random) returning **fully self-contained**
  HTML (inline CSS only; HTML-escapes all injected wiki text). **Verified by `node -e`
  before commit:** `listActivities().length` (9) == shell re-count (9); `readActivity`
  `bytes` == `wc -c`; **traversal/absolute/unknown ids all → `null`**; the HTML has **no**
  `http(s)://` / `<script src` / `<link `, includes a real activity id, and is
  byte-identical across two renders (deterministic).
- T3 done [build: server] — extended `src/server.js` (still dependency-free, only
  `node:*`): replaced the single `TOOL` with **three descriptors** (`DASHBOARD_TOOL`,
  `LIST_TOOL`, `ITEM_TOOL`) + a `TOOLS` array + a `callTool(name,args)` dispatcher;
  `tools/list` now returns all three and `tools/call` routes through `callTool`
  (`status_item`'s `content` text is the **raw markdown** per spec §8, unknown/invalid →
  `isError`). Added **mode dispatch** at entry: `runStdio()` (the unchanged loop-#8
  JSON-RPC transport) vs `runHttp(argv)` when `--http` is present — a `node:http` server
  (`GET /` self-contained HTML, `GET /api/status` JSON, else `404`), port from
  `--http <port>` / `PORT` / default `8717`, reporting the **actual** bound port on
  stdout. `package.json` → `0.2.0` + an `http` script. **Verified by hand before commit:**
  stdio `tools/list` = `status_dashboard, status_list, status_item`; `status_list` count 9,
  ascending; `status_item` real id → 105 lines / 8142 bytes with `content` text == raw
  markdown; **traversal id → `isError`**. HTTP via **real curl**: `GET /` → **200**,
  self-contained (`http(s)://`/`<script src`/`<link ` all **0**), `<h2>Activity timeline
  (9, newest first)</h2>`; `/api/status` → 200 JSON; `/nope` → **404**; two `GET /`
  byte-identical.
- T4 done [smoke] — extended `test/smoke.mjs` (loop-#8's 14 assertions kept as
  regression) and ran the `verify_command`: **`smoke PASS 36/36`, exit 0** (literal
  program output). New, **all by equivalence** (never a hard-coded number): `status_list`
  count == shell re-count (9) == `status_dashboard.activities`, sorted ascending,
  first/last id == `ls|sort|head/tail`, content-text parity; `status_item` `bytes` ==
  `wc -c` (8142), content text == structured content, **traversal id → `isError`**,
  unknown id → `isError`; the **`--http` view over real `curl`** — `GET /` → 200, body
  carries the live timeline count + real ids + is **self-contained**, two `GET /`
  byte-identical; `/api/status` → 200 with `stats`/`activities` **equal to the JSON-RPC
  tool output**; `/nope` → 404. **Equivalence proved live:** creating this loop's sprint
  folder raised `sprints` **8→9** and the smoke stayed green (`9 == 9`) — a hard-coded
  count would have failed. Also updated the code `README.md` (three tools + the `--http`
  view + `render.js` in the layout). Ground truth is computed a **different way** (shell
  `find`/`ls`/`wc` + `curl`) than `wiki-stats.js`, so a data-layer bug is caught, not
  mirrored.
- Record done — wrote the 5W1H activity
  [[activities/2026-06-30-233000-build-dashboard-views]] (human prompt **verbatim**,
  actions summarized, linked to the previous activity + every page touched) and registered
  loop #9 in [[index]] (Activities). **Re-verified the equivalence claim a second time:**
  re-ran the smoke **after** adding the activity — `activities` and `status_list.count`
  are now **10 == 10** and the run stayed **`smoke PASS 36/36`, exit 0**. The counts the
  data layer reports moved with the wiki (sprint write 8→9, activity write 9→10) and the
  test stayed green — the re-run-safety invariant demonstrated, not asserted.

## Result

**Goal met, in full — spec-first delta + two read-only tools + a self-contained `--http`
view + deterministic smoke + record + retro + the build skill.** The first product is now
a **usable minimal view**: (1) [[projects/m1-mcp-app-dashboard/spec]] gained §7–§10 (the
two tools + the view + the extended `verify_command`), committed **before** the code
(spec-first, provable from `git log` — `9fac1a8` precedes the `services/` commits); (2)
`status_list` lists the activity timeline and `status_item` opens one activity by id,
both **read-only**, the latter **path-confined** to `wiki/activities/`; (3) `--http`
serves a **fully self-contained** HTML dashboard (`GET /`) + a JSON endpoint
(`GET /api/status`), both **pure functions of the wiki files** (no clock/random); (4) the
smoke over **real JSON-RPC + a real `curl`** reported **`smoke PASS 36/36`, exit 0**,
every count cross-checked against an **independent re-count computed a different way**;
(5) 5W1H activity [[activities/2026-06-30-233000-build-dashboard-views]] recorded (human
prompt verbatim) + loop #9 registered in [[index]]; (6) the **fourth skill**
[[skills/build-mcp-tool]] minted by the **autonomous twice-rule**. Final inventory:
**3 sources · 7 concepts · 4 skills · 10 activities · 9 sprints (8 common + 1 project) ·
1 project · 1 code product** (now 3 tools + a view). **0 genuine** dangling wiki-links
(the MISS tokens are the documented `[[page]]`/`[[log]]`/`[[skills/<name>]]`/regex
false-positive class). English-only clean.

## Retro

**Verify & evaluate (goal · deliverables · what worked / what didn't).**

- **Goal:** every clause satisfied (see Result). Spec delta committed before code · two
  tools answer over JSON-RPC, read-only, `status_item` path-confined · `--http` serves a
  self-contained HTML view + JSON · smoke over real JSON-RPC **and** curl at `36/36` ·
  5W1H activity (human prompt verbatim) · spine updated · **build-mcp-tool minted**
  (twice-rule, with a verification section).
- **Deliverables checked (by count, not asserted):** **1** spec delta (§7–§10); **1** new
  code file (`render.js`) + **4** edited (`wiki-stats.js`, `server.js`, `smoke.mjs`,
  `package.json`) + **2** READMEs; **1** new skill (`build-mcp-tool`, a common real dir);
  **1** activity; [[index]] (Activities + Skills + Projects). Smoke: **36/36** real PASS,
  exit 0, re-verified green **three times** as the wiki grew within the loop — sprint
  write (`sprints` 8→9), activity write (`activities` 9→10), skill mint (`skills` 3→4) —
  each time the equivalence assertion tracked the change where a hard-coded number would
  have failed.

**What worked (loop #9):**
1. **The equivalence smoke paid off again, live and three times.** The single design
   choice from loop #8 — assert tool output **== an independent re-count**, never a
   hard-coded number — meant the test stayed green through the loop's *own* three writes
   (`sprints` 8→9, `activities` 9→10, `skills` 3→4). A product that counts a growing
   corpus and a test that hard-codes the count are incompatible; equivalence is the shape
   that survives. The new `status_list.count === status_dashboard.activities` invariant
   adds a **cross-tool** check on top of the cross-implementation one.
2. **Reusing the one pure data layer across stdio + HTTP kept determinism free.** Both the
   MCP tools and the `--http` page call the **same** `wiki-stats.js`; the renderer
   (`render.js`) is a pure function of a model with **no `fs`**. So "the view is
   deterministic and self-contained" was provable by the same equivalence machinery, not a
   second verification regime — two `GET /` byte-identical, `/api/status` == the JSON-RPC
   output.
3. **Path-confinement made an untrusted-input tool safe and the safety testable.**
   `status_item` is the first tool to take a caller-supplied id; the strict-regex +
   resolved-dir-containment guard turned "don't walk out of the wiki" into a **negative
   smoke case** (`../../CLAUDE` → `isError`) rather than a hope.
4. **Spec-first held under extension, not just first build.** The contract was a **delta**
   (§7–§10 appended, §1–§6 untouched) committed before the code — co-evolution (schema §3)
   working exactly as intended, and still provable from commit order.

**What didn't / honest caveats (loop #9):**
1. **"Usable view" is verified only up to the served bytes.** The smoke proves the server
   returns `200`, a self-contained body, the live counts, and a deterministic page. It
   does **not** run a browser, so "you can eyeball it" is asserted at the HTTP layer, not
   at the pixel layer — a host/browser actually rendering it is the human's part (honest
   boundary, inherited from loop #8's "server verified, host not").
2. **Self-containment is checked by absence, which is necessary but not sufficient.** The
   smoke greps the body for `http(s)://` / `<script src` / `<link ` and finds none — that
   catches an accidental CDN link, but a hypothetical inline `@import url(...)` or a
   data-fetch in inline script would need its own check. None exist here (CSS only, no
   script at all), but the guarantee is "no external refs of the forms we check," stated
   as such.
3. **`status_item` title/heading parsing is heuristic.** `title` is the first `# ` line;
   an activity with no H1 yields `""` (handled), and a `#` inside a fenced code block
   before the real H1 could mislead it. Acceptable for a display field; noted so it is not
   mistaken for a guarantee.
4. **Carry-overs, unchanged (honest):** [[skills/ingest-source]]'s D.4 still uses
   `grep -rlP` (a standing item for the next *ingest* dogfood — untouched here, a build);
   **G-cross-skill-dedup** (the link-checker living in multiple skill copies) is neither
   widened nor closed; the project's `{concepts,sources}/` remain intentionally empty.

**Gap accounting (honest — the point of this validation run).**
- **G-build-twice-rule-confirmed (headline) — a methodology invariant re-confirmed, not a
  gap.** The schema §7 "same kind of work **twice** → skill" rule has now fired for a
  **fourth** operation — `build` — exactly on its **second** instance, mirroring
  `ingest-source` (2nd ingest), `query-synthesize` (2nd query), and the deferral pattern
  of loops #1/#4. The compounding mechanism is therefore **operation-agnostic**: it holds
  even for `build`, an op `MANUAL.md` does not name (it is a schema §9 extension). This is
  the loop's positive finding — the proficiency curve the manual promises reproduces on a
  code-build op, not just wiki ops.
- **G-transport/view-selection (NEW) — manual & schema gap.** This loop added a `--http`
  view, but **neither `MANUAL.md` nor the schema gives a criterion for *which* surfaces or
  transports a product should expose** (stdio MCP vs a local HTTP view vs an MCP-host UI).
  The view was added because the **operator asked**; absent that, there is no rule for
  when a build is "done" at one surface vs owes another. Schema §9 pins *how* a build is
  verified (spec-first + equivalence smoke) but not *what shape* the product should take.
  Named here for a future loop to decide whether the schema should carry a surface/transport
  selection note. (The **self-contained-view** rule itself now lives in the spec §9 and
  [[skills/build-mcp-tool]] §E, not the schema — a smaller instance of the same gap.)
- **G-skill-trigger-coincidence (NEW, minor) — schema §7 clarity.** Schema §7 frames the
  two skill-genesis paths (autonomous twice-rule vs operator-instructed) as **alternatives**;
  this loop is the first where **both** applied — the operator asked for the skill *and*
  the twice-rule had already fired (build #2). Recorded honestly as **autonomous** (path 1),
  because it would have fired regardless of the request; the operator-ask only set the
  timing. The schema does not say which to record when both coincide — a one-line clarity
  gap (the honest default: the trigger that would have fired on its own).
- **G-operation-skill-ownership (NEW, minor) — schema §4 clarity.** [[skills/build-mcp-tool]]
  was placed as a **common** real-dir skill, like the three existing operation skills,
  **despite** §4's "promote to common only once **two or more projects** use it" (only one
  project exists). The honest reasoning: §4's rule governs **project-specific helper assets**
  (a concept/sub-skill born inside project A that B might reuse), whereas the methodology's
  **operation skills** (`ingest`/`query`/`lint`/now `build`) are project-agnostic **from
  birth** — a `build` skill is no more "owned" by m1 than `ingest-source` is owned by the
  first source. The schema does not distinguish these two skill classes; the placement
  follows the operation-skill precedent and is flagged for §4 to clarify. (A reverse-symlink
  project-only placement was rejected: it would also diverge the dashboard's `skills` count,
  since `find wiki/skills -name SKILL.md` does not follow symlinks but the server's
  `countSkills` does — the equivalence smoke would break.)

**Evolve (skill) — MINTED [[skills/build-mcp-tool]] (autonomous twice-rule; honest).** This
is the **second** build, so the §7 "same kind of work **twice** → skill" trigger
**fires** — exact symmetry with [[skills/ingest-source]] (2nd ingest) and
[[skills/query-synthesize]] (2nd query); loop #8 (first build) correctly deferred it. The
skill generalizes the **spec-first → pure-data-layer → real-interface → equivalence-smoke**
procedure from the **two** concrete builds (loops #8–#9), and its reason to exist is the
**PASS/FAIL verification section** (six checks: spec-first provable from commit order ·
purity/determinism enforced and tested · equivalence smoke over the real transport ·
code-vs-wiki separation · self-contained view · honest reporting). Recorded as the
**autonomous** path even though the operator also asked (see G-skill-trigger-coincidence):
the twice-rule had already fired, so the request only set the timing, not the trigger.
**One skill minted, zero fixed** — and that is the truthful state.

**Close.** Loop #9 is the methodology's second `build`, and the first to **extend** a
product rather than start one. It grew `status_dashboard` from a single count into a
**usable minimal view** — list/open the timeline over MCP, or eyeball the whole wiki in a
**self-contained** browser page — while keeping every surface a **deterministic, read-only**
function of the wiki files, proven by an equivalence smoke that survived the loop's own
three writes (`sprints` 8→9, `activities` 9→10, `skills` 3→4) at `36/36`. The honest
signature: a spec **delta** committed before the code, an untrusted-input tool made safe by
a **path-confine** proved with a negative test, a view whose self-containment is **asserted
against the served bytes**, and — on the **second** build — the **build-mcp-tool** skill
minted by the same twice-rule that compounds every other operation. The workspace now holds
**3 sources · 7 concepts · 4 skills · 10 activities · 9 sprints · 1 project · 1 code
product** (3 tools + a view), **0 genuine** lint issues, and a methodology whose
proficiency curve has now been shown to reproduce on a code-build op the manual never named.
