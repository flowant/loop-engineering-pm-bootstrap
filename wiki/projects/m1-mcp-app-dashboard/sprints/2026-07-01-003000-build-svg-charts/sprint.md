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
- [x] Retro — loop #14 closed; **[[skills/build-mcp-tool]] dogfooded → v6** (no new skill — seventh build); host-render boundary recorded; the live donut flipped 13/1 → 14/0 at close.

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

**Goal met, in full — every clause.** The dashboard's flat counts are now three meaningful
inline-SVG charts of the wiki's distributions, all **read-only** and CSP-safe: (1)
[[projects/m1-mcp-app-dashboard/spec]] gained **§19–§20**, committed **before** the code
(`spec(T1)` `b411e8d` precedes every `build(T*)` in `git log`); (2) a **DONUT** of the live
sprint-status split (`stroke-dasharray` ring + center total + legend; the **1-segment case
degrades gracefully** — and does so **live** at sprint close, see the Retro), a **SPARKLINE** of
activity count per day (polyline + area + dots; 1-point graceful), and **HORIZONTAL BARS** of
the op distribution (the `OP_COLORS` palette reused); (3) three new pure read-only **aggregates**
(`sprintStatusCounts`/`activitiesByDay`/`opCounts`) + **`computeDashboard`** layering on the
existing functions (the **single source** for the status/op chart data); (4) the
**`status_dashboard` payload extended** via `computeDashboard` (the five counts at top level + a
`charts` key), **still 4 tools**, the #13 count↔list gate **unchanged**, and the **client App
(`ui/`) byte-identical** (`git diff` over `ui/` empty — the charts flow through the shared
`render-html.js`); (5) the deterministic smoke **builds the bundles** then asserts the **three Σ
drift gates** + the **real chart numbers** + graceful degradation + `GET /` charts + every prior
assertion over **real JSON-RPC + node + curl**: **`smoke PASS 158/158`, exit 0**, every value
cross-checked against an **independent shell re-count**, re-verified green after the loop's own
activity write (14→15, the list-shape gates tracking to 15); (6) 5W1H activity recorded + spine
updated; (7) **no new skill** (seventh build) — [[skills/build-mcp-tool]] **dogfooded and fixed to
v6** (the **aggregate Σ-drift gate in N shapes** + the **rendered-number honesty** for charts).
Final inventory: **3 sources · 7 concepts · 4 skills · 15 activities · 14 sprints (7 common + 7
project) · 1 project · 1 code product** (an ext-apps App: 2 App tools + 2 plain tools + 2
**chart-bearing, interactive, category-navigable** bundled client-App UIs + the `--http` view
incl. `/category` and `/doc`).

## Retro

**Verify & evaluate (goal · deliverables · what worked / what didn't).**

- **Goal:** every clause satisfied (see Result). Spec delta committed before code · three
  hand-rolled inline-SVG charts (donut / sparkline / hbars) with graceful degradation · three
  read-only aggregates + `computeDashboard` (single source) · `status_dashboard` extended (4
  tools, #13 gate unchanged, `ui/` byte-identical) · **the Σ drift gate in three shapes** with
  **zero faked chart numbers** · read-only · CSP-safe · smoke `158/158` over the real interface ·
  5W1H activity (human prompt verbatim) · spine updated · **build-mcp-tool dogfooded → v6** (no
  new skill).
- **Deliverables checked (by count, not asserted):** **1** spec delta (§19–§20); **3** new data
  aggregates + `computeDashboard` (`+80/-3`, the `-3` a `buildModel` rewire); **3** new chart
  renderers + `chartsHtml` + chart CSS; **4** edited code files (`wiki-stats.js`, `render-html.js`,
  `server.js`, `test/smoke.mjs`) + the version bumps (`package.json` + `SERVER_VERSION`) + the
  README; **1** skill **fixed** (`build-mcp-tool` v5→v6); **1** activity; [[index]] (Activities +
  Projects + Skills). **`ui/` untouched** (`git diff` empty). Smoke: **158/158** real PASS (up
  from 135/135 — +23 assertions), exit 0, re-verified green as the wiki grew within the loop
  (activities 14→15). `dist/` is a gitignored build artifact (rebuilt by the verify_command).

**What worked (loop #14):**
1. **The drift gate generalized from enumeration to AGGREGATE, in three shapes — and the chart
   numbers were tied to it.** #13 asserted `count == list length`; #14 asserts **`Σ aggregate ==
   the count == a shell re-count`** for three different partitions of two counts (sprints →
   status; activities → by-day AND by-op). Crucially the smoke also asserts the **numbers the
   charts draw** equal those aggregates (donut total == sprints; Σ hbar values == activities), so
   **a chart cannot display a fabricated figure** — "zero faked chart numbers" became a checkable
   property, not a slogan.
2. **The self-referential live dynamic — the donut tracked the loop's own sprint to completion.**
   Mid-build the sprint-status donut read **13 done / 1 in-progress** (this very sprint). When the
   sprint closed (all checkpoints `[x]`), it flipped to **14 done / 0 in-progress** — a **live**
   exercise of the **1-segment graceful** path the goal called for, on production data. The Σ
   drift gate (equivalence, never hard-coded) held at every state.
3. **Extending the payload at the TOP LEVEL kept the client App byte-identical.** Putting the
   five counts at the top of `computeDashboard` (with `charts` alongside) meant every prior
   `status_dashboard` assertion held as **regression** and the client App's existing `fetchModel`
   carried the charts through with **zero `ui/` edits** — a minimal, additive extension proven by
   an empty `git diff` over `ui/`.
4. **v4's hand-rolled-renderer discipline transferred to charts with zero friction.** The charts
   ARE hand-rolled renderers under the CSP/`eval` ban; v4's rule (document the bounded subset,
   **test graceful degradation**, no library) applied unchanged — every renderer was tested for
   the empty / 1-segment / 1-point degenerate cases. The skill's prior axis held; the NEW axis
   (below) is what the dogfood surfaced.
5. **The fifth dogfood of `build-mcp-tool` found a real, NEW-axis fix.** v2/v3 = App/bundle, v4 =
   hand-rolled renderer, v5 = count↔enumeration; **v6 = aggregate-reduction + rendered-number
   honesty**. The fix mechanism reproduced a **fifth** time on `build`, each on a distinct axis.

**What didn't / honest caveats (loop #14):**
1. **Host paint still NOT proven — the persistent caveat, now over chart pixels.** The `node`
   smoke draws no DOM: it proves the chart **strings** (markup + the real numbers + graceful
   degradation + self-containment) in node and over `--http` curl, but **whether Claude Desktop
   opens the App session and paints the donut / sparkline / bars is user-verified** (rebuild +
   restart). Loop #10–#13's boundary, carried to the chart surface.
2. **The charts are honest but small — the wiki is two days old.** The sparkline is a **2-point**
   line (2 distinct days), the donut **2** statuses, the op bars **6** ops. Nothing is faked or
   padded; the charts will grow real shape as the wiki does. Said out loud so the smallness is
   not mistaken for a rendering bug.
3. **"Replace the single count-bar" was read as ADD-not-remove.** This variant never had a literal
   single bar; the count **cards** became navigation in #13. So the charts were added as the
   home's headline visualization **above** the (still-clickable) cards, rather than deleting
   anything — deleting the cards would have regressed #13's navigation (and the bundle/`GET /`
   assertions). Recorded as a deliberate interpretation, not a silent deviation.
4. **Carry-overs, unchanged (honest):** [[skills/ingest-source]]'s D.4 still uses `grep -rlP` (a
   standing item for the next *ingest* dogfood); **G-cross-skill-dedup** (the link-checker in
   multiple skill copies) is neither widened nor closed; the project's `{concepts,sources}/`
   remain intentionally empty; no wiki doc contains a `mermaid` fence yet (so #12's mermaid
   renderer is still proven only on crafted + graceful real-doc input).

**Gap accounting (honest — the point of this validation run).**
- **G-build-dogfood-fixes-skill (headline) — the fix mechanism reproduces a FIFTH time on
  `build`, on a NEW axis.** #10/#11 fixed the App/bundle surface (v2/v3), #12 the hand-rolled
  renderer (v4), #13 a count↔enumeration view (v5); #14 fixes **aggregate-reduction + rendered
  visualization**. Five dogfoods, five real fixes, each on a distinct axis — the compounding
  `build` skill keeps surfacing latent assumptions the moment a build exercises new ground.
- **G-aggregate-drift-gate (NEW) — the drift gate generalizes from `list.length == count` to
  `Σ aggregate == count`, in N shapes.** v5 named the **enumeration** case (a 1:1 view, where
  `list.length == count`) and only **gestured** at aggregates ("a scalar + its aggregate") while
  giving the enumeration formula. #14 is the **first build to actually expose an aggregate**,
  where `list.length ≠ count` and the honest invariant is **`Σ values == count`** — and where a
  **single count partitions in multiple shapes** (activities → by-day AND by-op). Now precise in
  skill **v6** / spec §19.1, but **not** in schema §9 (which still names only external
  equivalence). Flagged for §9.
- **G-rendered-number-honesty (NEW) — a chart that renders a number must render the REAL one.**
  Builds #8–#13 asserted *tool output == a re-count* and (v4) *renderer markup correct + degrades*.
  #14 is the first to **render a NUMBER derived from data** (the donut's center total, the bar
  values). A chart can **lie visually** — a mistyped total, a wrong-width bar — in a way a tool's
  JSON cannot. The honest gate: assert the **figure the chart draws == the underlying aggregate**
  ("zero faked chart numbers"). Neither v1 nor v4 covered it; now in skill **v6** (§C + step 5).
- **G-self-referential-live-dynamic (positive, observed) — the equivalence gate is correct *because*
  it is live.** The sprint-status donut changing 13/1 → 14/0 as this very loop closed is only safe
  because the gate is an **equivalence to a live re-count**, never a hard-coded number — the same
  property that has now held across **seven** within-loop wiki changes (#8–#14). Recorded as
  confirmation, not a gap.

**Evolve (skill) — DOGFOODED + FIXED [[skills/build-mcp-tool]] v5→v6 (no new skill; honest).**
The **seventh** build, so the skill already exists (minted loop #9; v2 #10, v3 #11, v4 #12, v5
#13); the §7 evolve step is a **dogfood**, and it surfaced a real gap: v5's drift-gate rule was
framed for an **enumeration** (`list.length == the count`) and only gestured at aggregates, and
the skill had **no** discipline for a build that **renders a number from data** (a chart). So the
skill was **fixed to v6**: step 5 + §C now state the **aggregate Σ-drift gate** (`Σ aggregate ==
the count`, in N shapes) **and** the **rendered-number honesty** (the figure a chart draws ==
the underlying aggregate — zero faked chart numbers); §F notes the host-paint boundary extends to
chart pixels. The data layer / spec-first / equivalence-smoke core is **unchanged** — the
**seventh** consecutive build with it intact. **Zero skills minted, one fixed** — the truthful
state, the schema §7 **FIX** path, the **fifth** time it has fired on `build`.

**Close.** Loop #14 is the methodology's seventh `build` and the one that makes the read-only m1
App **legible at a glance**: the flat count cards gain three hand-rolled inline-SVG charts — a
sprint-status donut, an activities-per-day sparkline, an op-distribution bar chart — each fed by a
read-only aggregate and drawn with the **real** number. It did so while keeping every surface a
**deterministic, read-only** function of the wiki files (the data-access functions untouched, the
client App byte-identical), proven by an equivalence smoke whose drift gate **generalized from
enumeration to aggregate, in three shapes**, survived the loop's own writes at **158/158**, and —
the self-referential flourish — watched its own sprint-status donut flip **13/1 → 14/0** at close,
exercising the 1-segment graceful path on live data. The honest signature: a spec **delta**
committed before the code; the data layer extended **additively**; the **fifth dogfood** of the
build skill fixing a genuinely **new** axis to **v6**; and — the load-bearing caveat, carried
forward — a smoke that proves the **server side + the pure functions/renderers in node + the
`--http` curl** while stating plainly that **whether the host paints the charts is user-verified**.
The workspace now holds **3 sources · 7 concepts · 4 skills · 15 activities · 14 sprints · 1
project · 1 code product** (an ext-apps App with **chart-bearing, interactive, category-navigable**
bundled client-App UIs), **0 genuine** lint issues, and a methodology whose **fix**-path
compounding has now reproduced **five times** on a code-build op — each on a distinct axis. Loop
#15 (the announced final loop) turns to **editing** — the read-only era ends next.
