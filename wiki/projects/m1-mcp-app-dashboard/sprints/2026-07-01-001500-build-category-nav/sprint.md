# Sprint — Card → category navigation + sort/refresh (loop #13, sixth BUILD)

_**Project** sprint · `projects/m1-mcp-app-dashboard/sprints/2026-07-01-001500-build-category-nav/`.
Thirteenth operating loop. Op kind: **build** — the **sixth** time this methodology
builds/extends a software product. Loops #1–#3 `ingest`, #4–#5 `query`, #6 `lint`,
#7 `refactor`, #8 first `build`, #9 second, #10 third (ext-apps App), #11 fourth
(bundled client App), #12 fifth (interactive multi-color viewer). This loop
**extends** the existing product `m1-mcp-app-dashboard`. Still **READ-ONLY**
(editing is a later loop)._

## Goal

Loop #12 made the dashboard an interactive viewer where the **timeline rows** drill
into activity docs, but the five **count cards** were dead numbers — a count of
"7 concepts" gave you no way to see *which* 7. This loop makes the cards a real
**navigation surface** and adds **ordering** to the lists, still a pure, read-only
function of the wiki files. Three clauses (the operator's three):

1. **Card → category list.** Clicking a dashboard **card** (`Activities`,
   `Concepts`, `Sources`, `Skills`, `Sprints`) drills into a **CATEGORY LIST** of
   that category's items (reusing the **single-iframe back-stack** from #12), each
   item clickable **through to its document** (via `status_item`, the existing
   drill-down). The back-stack generalizes from `home↔doc` to
   **`home↔category↔doc`**.
2. **Sort + refresh.** Each list carries **SORT controls** — **by name** (A→Z on
   the item's logical label) and **by recency** (newest first, by a deterministic
   `order` key) — and a **REFRESH** affordance that **re-pulls live wiki data**.
   In the client App, sorting is a **zero-refetch** client-side re-sort of the
   already-fetched items; in the `--http` view it is a `?sort=` query param the
   server re-renders. Both paths call the **same pure** `sortCategoryItems`.
3. **Read-only · CSP-safe · hand-rolled.** No libraries, inline SVG/CSS only, zero
   external CDN/library. The data layer is extended **read-only** as needed
   (a new pure `listCategory`); **the existing functions
   (`computeStats`/`listActivities`/`readActivity`/`buildModel`/`getDoc`/`resolveDoc`)
   are UNCHANGED**.

Everything stays a **pure function of the wiki files** (no LLM, no clock, no random,
no network, no write), so §6's equivalence principle applies to every new surface —
**including a new self-consistency gate**: the enumerate (`listCategory`) must agree
with the existing scalar count (`computeStats`) it is a second view of —
**`listCategory(cat).length === computeStats()[cat] === an independent shell
re-count`** (a count↔list **drift gate**, computed three different ways).

**Spec-first** (schema §9): the §17–§18 delta is committed **before** the code it
governs (provable from `git log`). The loop ends with a **deterministic smoke** over
the real interface (JSON-RPC + `node` import + `curl`) that asserts by
**equivalence** (never a hard-coded number) and reports an **honest** PASS count.

**Honest boundary (stated up front).** The smoke proves the **server side + the pure
functions in node + the `--http` curl**: `status_category` returns each category's
items with `count == items.length == the dashboard count == a shell re-count`; every
item's `ref` **resolves** (so it is genuinely clickable-through); `sortCategoryItems`
orders by name/recency deterministically and is a **permutation** (same set);
`--http /category/<cat>?sort=` renders, is self-contained **by resource reference**,
404s an unknown category, and a name/recency switch **reorders the same set**; the
bundle now also references `status_category` + the `data-cat`/`data-sort`/`data-refresh`
runtime. It does **NOT** prove that **Claude Desktop opens the App session, handles a
card click, swaps the iframe, re-sorts on a header click, or refreshes** — that needs
a real host + browser, neither in a `node` smoke. That is **user-verified** (rebuild +
restart). This persists loop #10/#11/#12's boundary: the bytes now carry a
category-navigation + sort/refresh runtime, but the host's actual click→render is
still the human's part.

Tasks, each its own commit (rich before/after messages — video narration; **do not squash**):

1. **T1 [spec]** — **before any code**, extend [[projects/m1-mcp-app-dashboard/spec]]:
   **§17** card→category navigation + sort/refresh (§17.1 the data-layer
   `listCategory` per category + the **count↔list drift gate**; §17.2 the pure
   `sortCategoryItems` by name/recency + the deterministic `order` key, with the
   honest degradation for timestamp-less categories; §17.3 the `status_category`
   tool; §17.4 the category renderer + clickable cards + sort/refresh controls;
   §17.5 the interactive client App — back-stack `home↔category↔doc`, zero-refetch
   re-sort, refresh; §17.6 the `--http /category/<cat>?sort=` route; §17.7 the
   honest boundary) + **§18** the extended `verify_command`. Committed **before**
   the code (provable from `git log`).
2. **T2 [build: data]** — `src/wiki-stats.js`: **add** the pure, read-only
   `listCategory(wikiRoot, category)` (the existing functions **unchanged**),
   returning each category's items (`ref`/`label`/`title`/`order`) in a
   deterministic canonical order. Verified by `node` (count↔list drift gate; every
   ref resolves).
3. **T3 [build: sort + render]** — `src/render-html.js`: **add** the pure
   `sortCategoryItems(items, by)`, the category renderer
   (`categoryBodyHTML`/`renderCategoryHTML`), make the count **cards clickable**
   (`data-cat` + an `<a href="/category/<cat>">`), and add the **sort/refresh
   controls** + CSS — still pure + browser-bundlable. Verified by `node`.
4. **T4 [build: client App + server]** — `ui/client-runtime.js`: generalize the
   back-stack to **frames** (`home`/`category`/`doc`) + `drillToCategory` + the
   **zero-refetch re-sort** + **refresh**. `src/server.js`: register the
   **`status_category`** tool + add the **`--http /category/<cat>?sort=`** route;
   bump versions; rebuild bundles; README. Verified (bundle + JSON-RPC + curl)
   before commit.
5. **T5 [smoke]** — extend `test/smoke.mjs`: assert (a) `status_category` over real
   JSON-RPC — for **each** category `count == items.length == dashboard count == a
   shell re-count` (the **drift gate**) + every item ref resolves; (b)
   `sortCategoryItems` in node — name/recency orders, permutation, determinism,
   name≠recency where a real `order` exists; (c) `--http /category/<cat>?sort=` over
   **real curl** — renders, self-contained **by resource reference**, unknown→404, a
   sort switch reorders the same set; (d) the bundle references `status_category` +
   the `data-cat`/`data-sort`/`data-refresh` runtime; (e) every prior assertion as
   **regression**. Run the `verify_command`; **report the real PASS count**.

Then **record** a 5W1H activity (human prompt verbatim, actions summarized),
register loop #13 in [[index]], and write a **retro** that **dogfoods
[[skills/build-mcp-tool]]** (the sixth build — fix-or-no-change, decided honestly in
the retro, not pre-committed), then closes the sprint.

## Context (recall)

Recall scanned the spine ([[index]] + the `activities/` timeline) + all twelve
prior loops + the four skills + the schema (`/CLAUDE.md` §5/§7/§9) + the existing
product (`services/m1-mcp-app-dashboard/` + [[projects/m1-mcp-app-dashboard/spec]]
§1–§16).

- **The arc so far:** bootstrap → #1–#3 ingest → #4–#5 query → #6 lint → #7 refactor
  → #8 first build (`status_dashboard`, smoke 14/14, no skill) → #9 second build
  (views + `--http`, smoke 36/36, **minted [[skills/build-mcp-tool]]**) → #10 third
  build (ext-apps App, smoke 52/52, **dogfood → v2**) → #11 fourth build (bundled
  client App, smoke 65/65, **dogfood → v3**) → #12 fifth build (interactive
  multi-color viewer, smoke 107/107, **dogfood → v4**).
- **Loop #13 extends, it does not start a project.** Same `<project-id>`, same
  `services/` tree, same wiki namespace. The spec **co-evolves** (schema §3 / §9
  spec-first): a §17–§18 delta committed before the code.
- **What is new here, mechanically.** The first build to add a **second view of
  data the product already counts** — `listCategory` enumerates exactly what
  `computeStats` counts — which makes the equivalence gate **self-referential**:
  the two internal representations must agree (the **drift gate**), not just each
  against shell. And the first **navigation generalization**: the #12 single-iframe
  back-stack grows from `home↔doc` to **`home↔category↔doc`**, with **sort** (a pure
  transform reused by the server route and the client) and **refresh** (re-pull).
- **The load-bearing constraint is still determinism.** Existing data-layer
  functions are **unchanged**; `listCategory` is new but pure (sorts its output, no
  readdir-order dependence) + reuses the existing path-confinement via `getDoc` for
  drill-through; `sortCategoryItems` is a pure transform (no fs/clock/random);
  recency uses a **content-derived `order`** (the embedded timestamp for
  activities/sprints; the label for the timestamp-less categories — **honest
  degradation, documented, NOT filesystem mtime** which would break determinism).
  So every new surface is assertable by **equivalence**.
- **Skill genesis (honest): a dogfood, decided in the retro.** `build` is now done
  **six** times; the skill exists. The evolve step runs the build *through*
  [[skills/build-mcp-tool]]; whether the dogfood surfaces a real gap (a candidate:
  the skill names the equivalence gate as "output == an independent re-count" but
  not the **count↔list self-consistency / drift gate** for a second view of the
  same data; another: the honest handling of a **derived field that degrades** —
  recency where no timestamp exists) → **fix**, or surfaces none → **no-change**,
  is decided **honestly in the retro**, not pre-committed. No new skill this loop
  (sixth build).

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. **No new runtime dependency**
  (sort/render are hand-rolled; `vite`/`vite-plugin-singlefile` devDeps already
  present). A spec delta; 1 new pure data export (`listCategory`); 1 new pure render
  trio (`sortCategoryItems`/`categoryBodyHTML`/`renderCategoryHTML`) + clickable
  cards; 1 edited `ui/client-runtime.js` (frames + drillToCategory + re-sort +
  refresh); 1 edited `server.js` (`status_category` + `/category`); the smoke
  extended; README; one activity; spine edits; one retro; the build skill
  dogfooded. No external fetch, no agent fan-out. Node v24.
- **Termination:** goal met = (1) spec §17–§18 committed **before** the code; (2)
  `listCategory` added (old functions unchanged), `count == items.length == the
  dashboard count` for every category; (3) `sortCategoryItems` orders by
  name/recency, deterministic, a permutation; (4) the cards are clickable and drill
  into a category list, each item clickable through to its doc, via the
  `home↔category↔doc` back-stack; (5) `status_category` tool live + `--http
  /category/<cat>?sort=` route live (renders, confined, self-contained by resource
  reference); (6) the smoke asserts the drift gate + sort + the route + the bundle +
  all prior regression by **equivalence**, **reports an honest PASS count**; (7)
  5W1H activity + [[index]] updated; (8) retro written,
  **[[skills/build-mcp-tool]] dogfooded** (fix-or-no-change, honest; no new skill),
  the **honest boundary** (host click→render still user-verified) recorded.
- **Re-run safety:** checkpoint below; every task is an idempotent file write; the
  smoke rebuilds `dist/` and is read-only over the wiki (it recounts live, so it
  passes before and after the record step adds this loop's activity).
  `node_modules`/`dist` gitignored; `git add` uses explicit pathspecs (no
  `.obsidian`/junk).

## Checkpoint

- [x] Plan — sprint scaffold created (this file + 5 task files).
- [ ] T1 — `spec.md` extended (§17 category nav + sort/refresh + §18 extended `verify_command`) **before** any code. [spec]
- [ ] T2 — `src/wiki-stats.js` +`listCategory` (existing functions unchanged); count↔list drift gate green in node. [build: data]
- [ ] T3 — `src/render-html.js` +`sortCategoryItems`/category renderer/clickable cards/sort+refresh controls. [build: sort + render]
- [ ] T4 — `ui/client-runtime.js` frames + drillToCategory + re-sort + refresh; `server.js` `status_category` + `/category`; bundles rebuilt; README. [build: client App + server]
- [ ] T5 — `test/smoke.mjs` extended + `verify_command` run; **smoke PASS N/N, exit 0** (real count). [smoke]
- [ ] Record — 5W1H activity + loop #13 registered in [[index]]; re-ran the smoke after the record write (equivalence held).
- [ ] Retro — loop #13 closed; **[[skills/build-mcp-tool]] dogfooded** (fix-or-no-change, honest); host click→render boundary recorded.

## Task index

- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-001500-build-category-nav/tasks/T1-spec-category-nav]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-001500-build-category-nav/tasks/T2-data-list-category]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-001500-build-category-nav/tasks/T3-sort-and-render]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-001500-build-category-nav/tasks/T4-client-app-and-server]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-001500-build-category-nav/tasks/T5-smoke]]

## Log

_(filled as tasks complete; newest at the bottom)_

- Plan done — sprint scaffold created (this file + 5 task files), extending the
  **existing** product (loops #8–#12). Recall captured (spine + all twelve loops +
  four skills + schema §5/§7/§9 + the existing `services/m1-mcp-app-dashboard/` +
  spec §1–§16). Fixed up front: the data layer grows **read-only** (a new pure
  `listCategory`; the six existing functions untouched); recency is a
  **content-derived `order`** (timestamp where it exists, label otherwise —
  **never** filesystem mtime, which would break determinism); sort is a **pure
  transform** reused by the server route and the client (zero-refetch); the new
  **count↔list drift gate** makes the equivalence smoke self-referential; the
  **honest skill verdict decided in the retro** (sixth build → no new skill; dogfood
  [[skills/build-mcp-tool]], fix-or-no-change honestly); and the honest boundary up
  front — the smoke proves the **server side + the pure functions in node + the
  `--http` curl**, **not** whether a host handles a card click, swaps the iframe,
  re-sorts, or refreshes (that is user-verified).

## Result

_(filled at close)_

## Retro

_(filled at close)_
