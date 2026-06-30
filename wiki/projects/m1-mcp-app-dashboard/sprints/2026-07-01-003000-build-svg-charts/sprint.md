# Sprint — Three inline-SVG charts (loop #14, seventh BUILD)

_**Project** sprint · `projects/m1-mcp-app-dashboard/sprints/2026-07-01-003000-build-svg-charts/`.
Fourteenth operating loop. Op kind: **build** — the **seventh** time this methodology
builds/extends a software product. Loops #1–#3 `ingest`, #4–#5 `query`, #6 `lint`,
#7 `refactor`, #8 first `build`, #9 second, #10 third (ext-apps App), #11 fourth
(bundled client App), #12 fifth (interactive multi-color viewer), #13 sixth
(card→category navigation + sort/refresh). This loop **extends** the existing product
`m1-mcp-app-dashboard`. Still **READ-ONLY** (editing is the next and final loop, #15)._

## Goal

Loop #13 made the dashboard navigable, but its at-a-glance numeric layer is still
**flat** — five count cards and a timeline, no sense of *distribution*. This loop turns
the flat counts into **three meaningful inline-SVG charts** of the wiki's underlying
distributions, all hand-rolled (zero chart library), CSP-safe (inline SVG/CSS only), and
**read-only**. Three charts:

1. **A DONUT** of the live **sprint-status distribution** (done vs in-progress) —
   a `stroke-dasharray` ring + a center total + a legend; the **1-segment case degrades
   gracefully** (a full ring, never a NaN), and total-0 degrades too.
2. **A SPARKLINE** of **activity count per day** — a `<polyline>` + a filled area +
   per-point dots; 1-point degrades gracefully (a single dot, no line).
3. **HORIZONTAL BARS** of the **op distribution** — one bar per op, width ∝ count,
   each bar **colored by the existing op palette** (`OP_COLORS`, reused from the chips).

Data side: **three read-only aggregation functions** added to the data layer —
`sprintStatusCounts`, `activitiesByDay`, `opCounts` — plus a `computeDashboard` that
**layers on the existing functions** (`computeStats` + `listActivities` + the sprint
enumeration) and is the **single source** for the status/op chart data. The
`status_dashboard` payload is **extended via `computeDashboard`** (the five counts stay
at the top level for backward compatibility; a new `charts` key is added). Still
**4 tools**, the #13 **count↔list drift gate unchanged**, the **client App (`ui/`)
unchanged** (the charts render through the shared `render-html.js`, which the client App
already feeds the model to — so `ui/` is byte-identical; `git diff` proves it).

**CRITICAL — the drift gate in THREE SHAPES (zero faked chart numbers).** Each aggregate
is a partition of a scalar/list count, so its **Σ must equal that count**:

- `Σ sprintStatusCounts == computeStats.sprints` (a scalar count),
- `Σ activitiesByDay == computeStats.activities == status_list.count` (the list count),
- `Σ opCounts == computeStats.activities` (the list count).

The smoke asserts **all three Σ-equivalences** *and* each aggregate **== an independent
shell re-count** computed a different way (grep/sed/uniq), *and* that the **numbers the
charts actually render** (the donut center total, the hbar values) equal those aggregates
— so a chart cannot show a fabricated number without the smoke catching it. This is the
#13 count↔list drift gate **generalized to three aggregate shapes** (scalar-partition,
list-by-day, list-by-op), all reducing to a count via Σ.

Everything stays a **pure function of the wiki files** (no LLM, no clock, no random, no
network, no write), so §6's equivalence principle applies to every new surface.

**Spec-first** (schema §9): the §19–§20 delta is committed **before** the code it
governs (provable from `git log`). The loop ends with a **deterministic smoke** over the
real interface (JSON-RPC + `node` import + `curl`) that asserts by **equivalence** (never
a hard-coded number) and reports an **honest** PASS count.

**Honest boundary (stated up front).** The smoke proves the **server side + the pure
functions/renderers in node + the `--http` curl**: the three aggregates' Σ == their
counts (three ways), each aggregate == a shell re-count, the chart renderers
(`donutSvg`/`sparklineSvg`/`hbarsSvg`) produce the right SVG markup with the **real**
numbers, render deterministically, escape injected text, are self-contained, and degrade
gracefully (1-segment donut / 1-point sparkline / empty input → no crash); `GET /` now
carries the three charts and stays self-contained; the bundle is unchanged in shape. It
does **NOT** prove that **Claude Desktop opens the App session and paints the charts** —
that needs a real host + browser, neither in a `node` smoke. That is **user-verified**
(rebuild + restart). This persists loop #10–#13's boundary: the bytes now carry chart
markup, but the host's actual render is still the human's part.

Tasks, each its own commit (rich before/after messages — video narration; **do not squash**):

1. **T1 [spec]** — **before any code**, extend [[projects/m1-mcp-app-dashboard/spec]]:
   **§19** the three charts (§19.1 the three aggregation functions + `computeDashboard`
   + the **Σ drift gate in three shapes**; §19.2 the chart renderers donut/sparkline/
   hbars, with graceful degradation; §19.3 the extended `status_dashboard` payload +
   `dashboardBodyHTML`/`--http` carrying the charts; §19.4 the honest boundary) +
   **§20** the extended `verify_command`. Committed **before** the code.
2. **T2 [build: data]** — `src/wiki-stats.js`: **add** the pure read-only
   `sprintStatusCounts` / `activitiesByDay` / `opCounts` + `computeDashboard` (layering
   on `computeStats` + `listActivities` + the sprint enumeration); rewire `buildModel`'s
   `stats` to `computeDashboard` (so both surfaces carry charts). The data-access
   functions (`computeStats`/`listActivities`/`readActivity`/`getDoc`/`resolveDoc`/
   `listCategory`) stay **unchanged**. Verified by `node` (the three Σ drift gates; each
   aggregate == a shell re-count).
3. **T3 [build: chart renderers]** — `src/render-html.js`: **add** the pure
   `donutSvg` / `sparklineSvg` / `hbarsSvg` (inline SVG, no xmlns → no `http(s)://`
   literal, CSP-safe), a `chartsHtml(charts)` section (mapping status→colors,
   op→`OP_COLORS`), render it into `dashboardBodyHTML`, + chart CSS — still pure +
   browser-bundlable. Verified by `node`.
4. **T4 [build: server + bundles]** — `src/server.js`: `status_dashboard` returns
   `computeDashboard`; `--http GET /` + `/api/status` carry the charts (via the rewired
   `buildModel`); bump versions `0.6.0`→`0.7.0`; rebuild bundles; README. The client
   App (`ui/`) is **untouched**. Verified (JSON-RPC + curl) before commit.
5. **T5 [smoke]** — extend `test/smoke.mjs`: assert (a) the three Σ **drift gates** over
   real JSON-RPC + each aggregate == a shell re-count; (b) the chart renderers in node —
   right markup, the **real numbers** (donut total, hbar values), determinism, escaping,
   self-containment, **graceful degradation** (1-seg / 1-pt / empty); (c) `dashboardBody`
   + `GET /` carry the three charts and stay self-contained; (d) every prior assertion as
   **regression**. Run the `verify_command`; **report the real PASS count**.

Then **record** a 5W1H activity (human prompt verbatim, actions summarized), register
loop #14 in [[index]], and write a **retro** that **dogfoods [[skills/build-mcp-tool]]**
(the seventh build — fix-or-no-change, decided honestly in the retro, not pre-committed),
then closes the sprint.

## Context (recall)

Recall scanned the spine ([[index]] + the `activities/` timeline) + all thirteen prior
loops + the four skills + the schema (`/CLAUDE.md` §5/§7/§9) + the existing product
(`services/m1-mcp-app-dashboard/` + [[projects/m1-mcp-app-dashboard/spec]] §1–§18).

- **The arc so far:** bootstrap → #1–#3 ingest → #4–#5 query → #6 lint → #7 refactor
  → #8 first build (`status_dashboard`, smoke 14/14, no skill) → #9 second build (views +
  `--http`, smoke 36/36, **minted [[skills/build-mcp-tool]]**) → #10 third (ext-apps App,
  52/52, **v2**) → #11 fourth (bundled client App, 65/65, **v3**) → #12 fifth (interactive
  multi-color viewer, 107/107, **v4**) → #13 sixth (card→category nav + sort/refresh,
  135/135, **v5**).
- **Loop #14 extends, it does not start a project.** Same `<project-id>`, same `services/`
  tree, same wiki namespace. The spec **co-evolves** (schema §3 / §9 spec-first): a §19–§20
  delta committed before the code.
- **What is new here, mechanically.** The first build to add **derived aggregates** (not
  just a count or a 1:1 enumeration): a sprint-status partition, an activities-by-day
  histogram, an op histogram. The #13 drift gate generalizes from "count == list length"
  to "**Σ aggregate == the count**", in **three shapes**. And the first build to render
  **data visualizations** — three hand-rolled inline-SVG charts, the visual sibling of #12's
  hand-rolled doc/mermaid renderers (pure, no library, CSP-safe, graceful degradation).
- **The load-bearing constraint is still determinism.** The data-access functions are
  **unchanged**; the new aggregates derive op/day from `listActivities` (single source =
  the timeline the dashboard already shows) and status from the sprint files; chart numbers
  are **never fabricated** — they are the aggregates, asserted == Σ == count. Colors are a
  **deterministic function of the data** (status→fixed map, op→`OP_COLORS`), so they do not
  weaken §6. So every new surface is assertable by **equivalence**.
- **Skill genesis (honest): a dogfood, decided in the retro.** `build` is now done **seven**
  times; the skill exists (minted #9; v2 #10, v3 #11, v4 #12, v5 #13). The evolve step runs
  the build *through* [[skills/build-mcp-tool]]; whether the dogfood surfaces a real gap (a
  candidate: the skill's drift-gate rule v5 names a count vs a 1:1 enumeration, not a count
  vs a **Σ-reducible aggregate** / a **chart that must render the real number**) → **fix**,
  or surfaces none → **no-change**, is decided **honestly in the retro**, not pre-committed.
  No new skill this loop (seventh build).

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. **No new runtime dependency** (charts
  are hand-rolled inline SVG; `vite`/`vite-plugin-singlefile` devDeps already present). A
  spec delta; 3 new pure data aggregates + `computeDashboard` + a `buildModel` rewire; 3 new
  pure chart renderers + a `chartsHtml` section + CSS in `render-html.js`; an edited
  `server.js` (`status_dashboard` payload + `--http` charts); the smoke extended; README;
  one activity; spine edits; one retro; the build skill dogfooded. **`ui/` untouched.** No
  external fetch, no agent fan-out. Node v24.
- **Termination:** goal met = (1) spec §19–§20 committed **before** the code; (2) the three
  aggregates + `computeDashboard` added (data-access functions unchanged), each `Σ == the
  count` (three shapes) and `== a shell re-count`; (3) the three chart renderers render the
  **real** aggregate numbers, deterministically, escaped, self-contained, with graceful
  degradation; (4) `status_dashboard` payload extended via `computeDashboard` (5 counts +
  `charts`), still 4 tools, the #13 drift gate unchanged, `ui/` unchanged; (5) `GET /` +
  `/api/status` carry the charts and stay self-contained; (6) the smoke asserts the three Σ
  drift gates + the chart numbers + graceful degradation + all prior regression by
  **equivalence**, **reports an honest PASS count**; (7) 5W1H activity + [[index]] updated;
  (8) retro written, **[[skills/build-mcp-tool]] dogfooded** (fix-or-no-change, honest; no
  new skill), the **honest boundary** (host render still user-verified) recorded.
- **Re-run safety:** checkpoint below; every task is an idempotent file write; the smoke
  rebuilds `dist/` and is read-only over the wiki (it recounts live, so it passes before and
  after the record step adds this loop's activity — and the sprint-status donut tracks the
  loop's own sprint flipping in-progress→done as its checkpoint is completed).
  `node_modules`/`dist` gitignored; `git add` uses explicit pathspecs (no `.obsidian`/junk).

## Checkpoint

- [x] Plan — sprint scaffold created (this file + 5 task files).
- [x] T1 — `spec.md` extended (§19 charts + §20 `verify_command`) **before** any code. [spec]
- [x] T2 — `src/wiki-stats.js` + aggregates + `computeDashboard` (data-access functions unchanged); three Σ drift gates green in node. [build: data]
- [x] T3 — `src/render-html.js` + chart renderers + `chartsHtml` + CSS (node probe 22/22). [build: chart renderers]
- [x] T4 — `server.js` payload + `--http` charts; bundles rebuilt; versions bumped; README; `ui/` untouched. [build: server + bundles]
- [x] T5 — `test/smoke.mjs` extended (+23) + `verify_command` run; **smoke PASS 158/158, exit 0**. [smoke]
- [x] Record — 5W1H activity + loop #14 registered in [[index]]; re-ran the smoke after the record write (activities 14→15) → still **158/158**.
- [ ] Retro — loop #14 closed; **[[skills/build-mcp-tool]] dogfood verdict** (fix-or-no-change, honest); host-render boundary recorded.

## Task index

- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-003000-build-svg-charts/tasks/T1-spec-charts]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-003000-build-svg-charts/tasks/T2-data-aggregates]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-003000-build-svg-charts/tasks/T3-chart-renderers]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-003000-build-svg-charts/tasks/T4-server-and-bundles]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-003000-build-svg-charts/tasks/T5-smoke]]

## Log

_(filled as tasks complete; newest at the bottom)_

- Plan done — sprint scaffold created (this file + 5 task files), extending the **existing**
  product (loops #8–#13). Recall captured (spine + all thirteen loops + four skills + schema
  §5/§7/§9 + the existing `services/m1-mcp-app-dashboard/` + spec §1–§18). Fixed up front: the
  data-access layer stays unchanged; three new pure aggregates derive from `listActivities`
  (op/day) + the sprint files (status); `computeDashboard` is the single source for the chart
  data; chart numbers are the aggregates (never fabricated) and colors are a deterministic
  function of the data; the **Σ drift gate in three shapes** makes the equivalence smoke cover
  aggregates; `ui/` is untouched (the charts render through the shared `render-html.js`); and the
  honest boundary up front — the smoke proves the **server side + the pure functions/renderers in
  node + the `--http` curl**, **not** whether a host paints the charts (user-verified).
- T1 done [spec] — extended [[projects/m1-mcp-app-dashboard/spec]] **before any code** (spec-first,
  schema §9). Added **§19** (§19.1 the three aggregates `sprintStatusCounts`/`activitiesByDay`/
  `opCounts` + `computeDashboard` + the **Σ drift gate in three shapes**; §19.2 the chart renderers
  `donutSvg`/`sparklineSvg`/`hbarsSvg` with graceful degradation + CSP-safe inline SVG; §19.3 the
  extended `status_dashboard` payload + `dashboardBodyHTML`/`--http` carrying the charts + `ui/`
  unchanged; §19.4 the honest boundary) + **§20** the extended `verify_command`; §1 history note
  updated. Committed before the code (provable from `git log`).
- T2 done [build: data] — `wiki-stats.js` **+`sprintStatusCounts`/`activitiesByDay`/`opCounts`/
  `computeDashboard`** (the data-access functions byte-identical; only `buildModel`'s `stats` rewired
  to `computeDashboard`; `git diff` `+80/-3`). Node probe **10/10**: the three Σ drift gates
  (`Σ sprintStatus==sprints 14==14`, `Σ activitiesByDay==activities 14==14`, `Σ opCounts==activities
  14==14`), each aggregate **== an independent shell re-count** (sprint status by grep-unchecked =
  **13 done / 1 in-progress**; per-day by `sed|uniq -c` = 2 days; per-op by shell extraction = 6 ops),
  canonical ordering, determinism, the 5 counts at top level + `charts`. Pure (no Date/random/
  network/write — grep clean).
- T3 done [build: chart renderers] — `render-html.js` **+`donutSvg`/`sparklineSvg`/`hbarsSvg`/
  `chartsHtml`** + a `STATUS_COLORS` map + chart CSS, rendered into `dashboardBodyHTML` (after the
  toolbar, before the cards; reads `model.stats.charts`). Inline SVG with **no `xmlns`** (so no
  `http(s)://` literal) and **presentation-attribute** colors (CSP-safe). Node probe **22/22**:
  right markup (donut `stroke-dasharray` + center total; sparkline `<polyline>` + dots; hbars + op
  colors + values); the **real numbers** (donut total == sprints; Σ hbar values == activities);
  **graceful degradation** (1-segment donut full ring, 1-point sparkline single dot, empty input →
  no throw / no NaN); HTML-escaping; determinism; self-containment; and the **chip count
  unchanged** (14==14 — the charts did not pollute the `chip` count).
- T4 done [build: server + bundles] — `server.js`: `status_dashboard` now returns
  `computeDashboard` (5 counts + `charts`); `--http GET /` + `/api/status` carry the charts
  automatically (both flow through the rewired `buildModel`). Versions `0.6.0`→`0.7.0`
  (`package.json` + `SERVER_VERSION` + description); bundles rebuilt; README brought current
  (the charts **and** the #13-stale `status_category`/`/category` — 4 tools). **`ui/` untouched**
  (`git diff` empty — the client App is byte-identical; the charts flow through the shared
  `render-html.js`). Regression: the existing smoke stayed **135/135**. E2E (JSON-RPC + curl):
  4 tools; `status_dashboard` carries the 3 charts with `Σ == count` for all three (14/14/14);
  `GET /` carries all 3 charts and is self-contained; `/api/status.stats` carries `charts`.
- T5 done [smoke] — extended `test/smoke.mjs` with **23** assertions, all by **equivalence**
  (ground truth recomputed by shell — a different code path), ran the `verify_command`:
  **`smoke PASS 158/158`, exit 0** (literal output). The three **Σ drift gates** over real
  JSON-RPC (`Σ sprintStatus == sprints == shell 14==14==14`, done/in-progress `13/1` == shell;
  `Σ activitiesByDay == activities == shell 14==14==14`, 2 days; `Σ opCounts == activities ==
  shell 14==14==14`, 6 ops); the chart renderers in node (right markup, the **real numbers**,
  graceful degradation, escaping, determinism, self-containment); `dashboardBodyHTML` + `GET /`
  carry the three charts with the donut total == sprints + Σ hbar == activities (zero faked
  numbers); all prior 135 as **regression**.
- Record done — wrote [[activities/2026-07-01-003000-build-svg-charts]] (human prompt verbatim) +
  registered loop #14 in [[index]] (Activities + Projects). **Re-ran the smoke after the activity
  write** (activities 14→15): the list-shape Σ gates tracked to **15==15==15** (`activitiesByDay`
  and `opCounts`), the scalar gate held at **14==14==14** (`sprintStatus`, sprint still
  in-progress), the live `dashboardBodyHTML` Σ hbar tracked to 15 — **still `158/158`**. The
  **seventh** time the equivalence discipline survived a live wiki change within a loop.

## Result

_(to be written at sprint close)_

## Retro

_(to be written at sprint close)_
