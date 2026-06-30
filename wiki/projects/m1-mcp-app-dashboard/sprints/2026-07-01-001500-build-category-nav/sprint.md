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
- [x] T1 — `spec.md` extended (§17 category nav + sort/refresh + §18 extended `verify_command`) **before** any code (`spec(T1)` `5990aa9` precedes every `build(T*)` in `git log`). [spec]
- [x] T2 — `src/wiki-stats.js` +`listCategory` (six existing functions unchanged, `+85/-0`); count↔list drift gate green in node (5/5 categories). [build: data]
- [x] T3 — `src/render-html.js` +`sortCategoryItems`/category renderer/clickable cards/sort+refresh controls (node probe 15/15). [build: sort + render]
- [x] T4 — `ui/client-runtime.js` frames + drillToCategory + re-sort + refresh; `server.js` `status_category` + `/category`; bundles rebuilt; README. [build: client App + server]
- [x] T5 — `test/smoke.mjs` extended (+28) + `verify_command` run; **smoke PASS 135/135, exit 0**. [smoke]
- [x] Record — 5W1H activity [[activities/2026-07-01-001500-build-category-nav]] + loop #13 registered in [[index]]; re-ran the smoke after the record write (activities 13→14) → still **135/135**, the drift gate tracked to 14 (equivalence held).
- [x] Retro — loop #13 closed; **[[skills/build-mcp-tool]] dogfooded → v5** (no new skill — sixth build); host click/sort/refresh boundary recorded.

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
- T1 done [spec] — extended [[projects/m1-mcp-app-dashboard/spec]] **before any code**
  (spec-first, schema §9 — `spec(T1)` `5990aa9` precedes every `build(T*)` in `git log`). Added
  **§17** (§17.1 `listCategory` + the count↔list **drift gate**; §17.2 `sortCategoryItems` +
  the content-derived `order` key with honest degradation; §17.3 the `status_category` plain
  tool; §17.4 the category renderer + clickable cards + sort/refresh controls; §17.5 the
  client App — back-stack `home↔category↔doc`, zero-refetch re-sort, refresh; §17.6 the
  `--http /category/<cat>?sort=` route; §17.7 the honest boundary) + **§18** the extended
  `verify_command`; §1 updated (four tools + the surface table + the history note).
- T2 done [build: data] — `wiki-stats.js` **+`listCategory`** (per-category enumeration of
  exactly the §3.1 count domain, sorted by `label`; content-derived `order`, never `mtime`),
  the six existing exports **byte-identical** (`git diff`: `+85/-0`). Node probe: for every
  category `list.length == computeStats[cat]` (the drift gate) AND every item ref resolves via
  `getDoc` AND deterministic — 5/5 OK; unknown → `null`.
- T3 done [build: sort + render] — `render-html.js` **+`sortCategoryItems`** (name = label asc
  / recency = order desc; a **permutation**, no-mutate, deterministic) + `categoryBodyHTML`/
  `renderCategoryHTML` + **clickable cards** (`<a … href="/category/<k>" data-cat="<k>">`) +
  sort/refresh controls + CSS, staying pure + browser-bundlable. Node probe 15/15 (orders,
  permutation, determinism, self-contained-by-resource-reference, escaping, cards clickable,
  tones regression).
- T4 done [build: client App + server] — `ui/client-runtime.js` back-stack generalized to
  **FRAMES** (`category`/`doc`; [] = home) + `drillToCategory` (holds the items) +
  **zero-refetch** re-sort + **refresh**; `render-html.js` home gained a Refresh affordance.
  `server.js`: registered the **plain** `status_category` (`{category}` → `{category,count,
  items}`; unknown → in-band `isError`) + the **`--http /category/<cat>?sort=`** route
  (confined → else 404). Versions `0.5.0`→`0.6.0`; bundles rebuilt (both reference
  `status_category` + `data-cat`/`data-sort`/`data-refresh`); README caught up (#10–#13).
  Manual end-to-end: 4 tools, plain `status_category`, unknown→isError; `/category` 200
  self-contained, `?sort=name` vs `?sort=recency` = same set/different order, unknown→404.
- T5 done [smoke] — extended `test/smoke.mjs` with **28** assertions, all by **equivalence**
  (ground truth recomputed by shell), ran the `verify_command`: **`smoke PASS 135/135`, exit 0**
  (literal output) — the drift gate (count == items.length == dashboard == shell, per category),
  `sortCategoryItems` (orders/permutation/determinism), `--http /category?sort=` curl (renders,
  self-contained, same-set/different-order, unknown→404), the bundle traces, all prior as
  regression. Negatives fire (unknown category → isError/404).
- Record done — wrote [[activities/2026-07-01-001500-build-category-nav]] (human prompt
  verbatim) + registered loop #13 in [[index]] (Activities + Skills v5 + Projects). **Re-ran
  the smoke after the activity write** (activities 13→14): the drift gate tracked to
  14==14==14==14, **still `135/135`** — the equivalence assertion (never hard-coded) survived
  the loop's own write, the sixth time this gate has held across a wiki change.
- Retro done — **[[skills/build-mcp-tool]] dogfooded → v5** (no new skill — sixth build); the
  honest boundary recorded (host click/sort/refresh is user-verified). Sprint closed.

## Result

**Goal met, in full — every clause.** The five count cards are now a navigation surface, the
lists are ordered, and a refresh re-pulls live data — all **read-only**: (1)
[[projects/m1-mcp-app-dashboard/spec]] gained **§17–§18**, committed **before** the code
(`spec(T1)` `5990aa9` precedes every `build(T*)` in `git log`); (2) **card → category list** —
a card click drills into a **category list** of that category's items via the new plain tool
`status_category`, in the **single iframe** with the back-stack generalized from `home↔doc` to
**`home↔category↔doc`** (event delegation in `ui/client-runtime.js`), each item clickable
**through to its doc** (every item `ref` resolves — asserted); (3) **sort + refresh** — the
lists carry **sort** (by name / by recency, the pure `sortCategoryItems` — a permutation,
deterministic — reused by the client (zero-refetch re-sort) and the `--http ?sort=` route) and
a **refresh** affordance (re-pull, on the home + every category list); (4) **read-only ·
CSP-safe · hand-rolled** — no libraries, inline CSS only, self-contained by resource
reference; the data layer grew read-only (`listCategory`) with the **six existing functions
unchanged** (`+85/-0`); (5) the deterministic smoke **builds the bundles** then asserts the
drift gate + sort + the `/category` route + the bundle + every prior assertion over **real
JSON-RPC + node + curl**: **`smoke PASS 135/135`, exit 0**, every value cross-checked against
an **independent re-count**, re-verified green after the loop's own activity write (13→14, the
drift gate tracking to 14); (6) 5W1H activity recorded + spine updated; (7) **no new skill**
(sixth build) — [[skills/build-mcp-tool]] **dogfooded and fixed to v5** (the count↔list
self-consistency / drift gate). Final inventory: **3 sources · 7 concepts · 4 skills · 14
activities · 13 sprints (7 common + 6 project) · 1 project · 1 code product** (an ext-apps App:
2 App tools + 2 plain tools + 2 **interactive, category-navigable** bundled client-App UIs +
the `--http` view incl. `/category` and `/doc`).

## Retro

**Verify & evaluate (goal · deliverables · what worked / what didn't).**

- **Goal:** every clause satisfied (see Result). Spec delta committed before code · card →
  category list (home↔category↔doc back-stack, each item clickable through) · sort (name /
  recency, a pure permutation) + refresh (re-pull) · read-only · CSP-safe · hand-rolled · data
  layer extended read-only (six existing functions unchanged) · smoke `135/135` over the real
  interface · 5W1H activity (human prompt verbatim) · spine updated · **build-mcp-tool
  dogfooded → v5** (no new skill).
- **Deliverables checked (by count, not asserted):** **1** spec delta (§17–§18); **1** new
  data export (`listCategory`, `+85/-0`); **1** new render trio (`sortCategoryItems` +
  category renderer) + clickable cards + sort/refresh CSS; **4** edited
  (`wiki-stats.js`, `render-html.js`, `ui/client-runtime.js`, `src/server.js`) + the version
  bumps (`ui/{dashboard,list}.js`, `package.json`) + the README + `test/smoke.mjs`; **1** skill
  **fixed** (`build-mcp-tool` v4→v5); **1** activity; [[index]] (Activities + Skills + Projects).
  Smoke: **135/135** real PASS (up from 107/107 — +28 assertions), exit 0, re-verified green as
  the wiki grew within the loop (activities 13→14). `dist/` is a gitignored build artifact
  (rebuilt by the verify_command, never committed).

**What worked (loop #13):**
1. **The count↔list DRIFT gate made the equivalence machinery self-referential — and caught a
   real class of bug at the gate.** `listCategory` is a *second view* of what `computeStats`
   counts, so the smoke could assert the two **internal** views agree (`count == list length`)
   **and** both == the shell re-count — three independent code paths. A drift between a derived
   count and its enumeration (e.g. `countSkills` follows symlinks, so `listSkillNames` had to
   too) is **caught, not mirrored**. The gate held at 13/7/3/4/13 and tracked to 14 on the
   loop's own activity write — the sixth time the equivalence discipline has survived a live
   wiki change.
2. **The #12 back-stack generalized cleanly from refs to frames.** Turning `stack: ref[]` into
   `stack: {kind:'category'|'doc', …}[]` was a small, local change that added a whole
   navigation tier (home↔category↔doc) without touching the data layer or the doc renderer.
   The single-iframe + event-delegation shape from #12 absorbed category pages, sort, and
   refresh with no new iframe and no new transport.
3. **Sort as a pure transform paid off twice.** `sortCategoryItems` is one pure function reused
   by the `--http ?sort=` route (server-rendered) **and** the client App (zero-refetch
   re-sort) — so the order logic is asserted once in node (orders + permutation + determinism)
   and exercised again over real curl, even though the client's click→re-sort is not. "Pure,
   shared, tested once" is the same lever that kept the renderers in reach in #12.
4. **The fourth dogfood of `build-mcp-tool` found a real, NEW gap on a fresh axis.** v2/v3 were
   the App/bundle surface, v4 the hand-rolled renderer; v5 is a *data-shape* axis — the
   self-consistency gate for a **second internal view of derived data**. The skill had framed
   equivalence only as output-vs-shell; the build exercised output-vs-output, so the fix is
   genuinely additive. The **fix-path** compounding reproduced a **fourth** time on `build`,
   each on a distinct axis.

**What didn't / honest caveats (loop #13):**
1. **Host interaction still NOT proven — the persistent caveat, now over more surface.** The
   `node` smoke drives no DOM: it cannot click a card, swap the iframe, click a column to
   re-sort, or click refresh. The client-runtime's frame back-stack + zero-refetch re-sort +
   refresh are **authored to the contract and unit-reasoned, but their live behavior is
   user-verified** (rebuild + restart Claude Desktop). The smoke proves the renderers + the
   data layer + the route + the bundle's *shape* (it references `status_category` +
   `data-cat`/`data-sort`/`data-refresh`); the interaction is the human's part — loop
   #10/#11/#12's boundary, carried to the new surface.
2. **"Recency" honestly degrades for the timestamp-less categories — said out loud.** Only
   activities and sprints embed a `YYYY-MM-DD-HHMMSS` timestamp; for concepts/sources/skills
   the `order` key **is the label**, so "by recency" coincides with reverse-"by name" there.
   There is **no** honest content-derived recency for a timestamp-less page, and `mtime` is
   forbidden by the determinism guarantee — so the degradation is documented (spec §17.2), not
   hidden. A future loop could add a real ordering signal (e.g. a frontmatter date) if the
   pages grow one.
3. **The activities card is partly redundant with the home timeline.** Clicking the
   "Activities" card opens a category list of activities, which overlaps the timeline already
   on the home view (the category list has no op chips; it is the generic label+title shape).
   Kept uniform on purpose (every card drills the same way); a future loop could special-case
   the activities card or fold chips into the category list.
4. **Carry-overs, unchanged (honest):** [[skills/ingest-source]]'s D.4 still uses `grep -rlP`
   (a standing item for the next *ingest* dogfood); **G-cross-skill-dedup** (the link-checker
   living in multiple skill copies) is neither widened nor closed; the project's
   `{concepts,sources}/` remain intentionally empty; no wiki doc contains a `mermaid` fence
   yet, so #12's mermaid renderer is still proven only on crafted + graceful real-doc input.

**Gap accounting (honest — the point of this validation run).**
- **G-build-dogfood-fixes-skill (headline) — the fix mechanism reproduces a FOURTH time on
  `build`, on a NEW axis.** #10/#11 fixed the App/bundle surface (v2/v3), #12 the hand-rolled
  renderer (v4); #13 fixes a *data-shape* axis — the **count↔list self-consistency / drift
  gate** for a second internal view of derived data. Four dogfoods, four real fixes, each on a
  distinct axis — the compounding `build` skill keeps surfacing latent assumptions the moment a
  build exercises new ground. The loop's positive finding.
- **G-second-view-self-consistency (NEW) — equivalence-vs-external generalizes to
  equivalence-vs-internal.** Every build #8–#12 asserted *product output == an external shell
  re-count*. #13 is the first to expose a **second internal view of the same truth** (a count
  AND an enumeration), where the honest gate is to assert **the two internal views agree**, not
  only each vs shell. Now in skill v5 / spec §17.1 (the drift gate), but **not** in schema §9,
  whose `build` non-negotiables name only "deterministic smoke … tool-output == an independent
  re-count" — i.e. external equivalence. Flagged for §9 to consider naming the internal /
  self-consistency case.
- **G-derived-field-honest-degradation (NEW, minor) — a derived field with no honest signal
  must degrade visibly.** "Recency" has no content-derived value for a timestamp-less page;
  the honest move is to degrade it to the label and **document** it (spec §17.2), not invent a
  signal or reach for non-deterministic `mtime`. This is the data-field analogue of v4's
  graceful-degradation rule (which was about rendering). Recorded; not (yet) a skill change —
  it is arguably covered by v4's honesty principle applied to data.

**Evolve (skill) — DOGFOODED + FIXED [[skills/build-mcp-tool]] v4→v5 (no new skill; honest).**
The **sixth** build, so the skill already exists (minted loop #9; v2 #10, v3 #11, v4 #12); the
§7 evolve step is a **dogfood**, and it surfaced a real gap (the equivalence gate was framed
only as output-vs-external-shell, with no discipline for a **second internal view of derived
data**), so the skill was **fixed to v5**: step 5 gained the drift-gate rule and §C a checkbox
for it (assert `list.length == the count` **and** both == a shell re-count — three ways). The
data layer / spec-first / equivalence-smoke core is **unchanged** — the sixth consecutive build
with it intact. **Zero skills minted, one fixed** — the truthful state, the schema §7 **FIX**
path, the **fourth** time it has fired on `build`.

**Close.** Loop #13 is the methodology's sixth `build` and the one that makes the read-only m1
App **navigable**: the five count cards stop being dead numbers and become a way in — a card →
a category list → a doc, in the same single iframe whose back-stack now spans
**home↔category↔doc**, with the lists **sortable** (by name / by recency) and a **refresh** that
re-pulls live data. It did so while keeping every surface a **deterministic, read-only** function
of the wiki files (the six existing data-layer functions untouched), proven by an equivalence
smoke that grew a **self-referential** tier — the count↔list **drift gate** — and survived the
loop's own writes at **135/135**. The honest signature: a spec **delta** committed before the
code; the data layer extended **additively** (`+85/-0`); the **fourth dogfood** of the build
skill fixing a genuinely **new** (data-shape) axis to **v5**; and — the load-bearing caveat,
carried forward — a smoke that proves the **server side + the pure functions in node + the
`--http` curl** while stating plainly that **whether the host handles a card click, swaps the
iframe, re-sorts, or refreshes is user-verified**. The workspace now holds **3 sources · 7
concepts · 4 skills · 14 activities · 13 sprints · 1 project · 1 code product** (an ext-apps App
with **interactive, category-navigable** bundled client-App UIs), **0 genuine** lint issues, and
a methodology whose **fix**-path compounding has now reproduced **four times** on a code-build
op — each on a distinct axis.
