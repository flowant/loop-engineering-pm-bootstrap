# Activity — loop #13: card → category navigation + sort/refresh (sixth `build`)

_5W1H record of the thirteenth operating loop. Op: **build** (the **sixth** — extends the
existing product `m1-mcp-app-dashboard`). Previous:
[[activities/2026-06-30-235900-build-interactive-viewer]] (loop #12). Sprint:
[[projects/m1-mcp-app-dashboard/sprints/2026-07-01-001500-build-category-nav/sprint]]._

## Who / When

The operator (a human validating the Loop Engineering methodology, `validate-en/run-3-1-3-2`
— the `services/` variant) + the LLM agent. The thirteenth loop, immediately after loop #12
(the interactive multi-color viewer). Branch `validate-en/run-3-1-3-2`; not pushed.

## What (the human asked) — prompt verbatim

> Run the THIRTEENTH sprint (loop #13). Build on the #12 viewer with category navigation and
> ordering:
> 1. Clicking a dashboard CARD (e.g. "Concepts", "Activities") drills into a CATEGORY LIST of
>    that category's items (reusing the single-iframe back-stack from #12), each item
>    clickable through to its document.
> 2. Add SORT controls (e.g. by name / by recency) on the lists, and a REFRESH affordance
>    that re-pulls live wiki data.
> 3. Keep it all read-only, CSP-safe (inline only), hand-rolled (no libs). Extend the data
>    layer read-only as needed (existing functions unchanged).
> Spec-first; smoke + verify_command; report the real PASS count. Still READ-ONLY. Close the
> sprint.

(Plus the standing **build-sprint rules**: branch `validate-en/run-3-1-3-2`, commit step by
step with rich before/after messages, do not squash; **code lives outside the wiki** under
`services/m1-mcp-app-dashboard/`; **spec-first**; **deterministic smoke** over the real
interface reporting the real PASS count; **English only**; a remote exists but **do not
push**; honest retro; state the **host-render honest boundary** plainly.)

## Why

Loop #12 made the **timeline rows** clickable but left the five count **cards** as dead
numbers: "7 concepts" told you the count, not *which* 7, with no way to open them. This loop
makes the cards a real **navigation surface** (card → a category list → a doc, reusing the #12
single iframe, its back-stack generalized to **home↔category↔doc**) and adds **ordering**
(sort by name / by recency) + a **refresh** that re-pulls live data — while keeping every
surface a **pure function of the wiki files** (still read-only). The defining new technical
fact: `listCategory` is a **second view of exactly what `computeStats` counts**, so the
equivalence smoke becomes **self-referential** — the two internal views must agree (a
count↔list **drift gate**), not just each against shell.

## How (what the LLM did) — summary

Ran it as one sprint, **spec-first**, five tasks each its own commit (no squash):

- **T1 [spec]** — extended [[projects/m1-mcp-app-dashboard/spec]] with **§17–§18** (card→category
  navigation + sort/refresh + the extended `verify_command`), committed **before** any
  `services/` code (`git log`: `spec(T1)` precedes every `build(T*)`). §1 updated to four tools.
- **T2 [build: data]** — `src/wiki-stats.js`: **added** the pure, read-only
  `listCategory(wikiRoot, category) → {ref,label,title,order}[] | null`, in deterministic
  canonical order (sorted by `label`, no readdir-order dependence), mirroring each category's
  §3.1 count domain by an **independent code path**. The six existing exports **unchanged**
  (additive `+85/-0`). `order` is content-derived (timestamp for activities/sprints; the label
  otherwise — honest degradation, **never** `mtime`). Node probe: the count↔list drift gate +
  every ref resolves, 5/5 categories.
- **T3 [build: sort + render]** — `src/render-html.js`: **added** the pure
  `sortCategoryItems(items, by)` (name = label asc / recency = order desc; a **permutation**,
  no-mutate, deterministic) + the category renderer (`categoryBodyHTML`/`renderCategoryHTML`) +
  made the count **cards clickable** (`<a … href="/category/<k>" data-cat="<k>">`) + sort/refresh
  controls + CSS. Still pure, browser-bundlable. Node probe 15/15.
- **T4 [build: client App + server]** — `ui/client-runtime.js`: generalized the back-stack from
  refs to **FRAMES** (`category`/`doc`; [] = home) + `drillToCategory` (holds the fetched items)
  + **zero-refetch** re-sort ([data-sort]) + **refresh** ([data-refresh]) + Back. `src/server.js`:
  registered the **plain** `status_category` tool (`{category}` → `{category,count,items}`;
  unknown → in-band `isError`) + the **`--http /category/<cat>?sort=`** route (confined to the
  five categories → else 404; `?sort=name|recency`). Versions `0.5.0`→`0.6.0`; bundles rebuilt;
  README caught up (#10–#13).
- **T5 [smoke]** — extended `test/smoke.mjs` with **28** new assertions, all by **equivalence**
  (ground truth recomputed by shell, a different code path): (a) `status_category` over real
  JSON-RPC — the **drift gate** (every category: count == items.length == the dashboard count ==
  the shell re-count) + every item ref resolves + a ref round-trips through `status_item` +
  four tools + plain tool + unknown→isError; (b) `sortCategoryItems` in node (orders,
  permutation, determinism, name≠recency); (c) `--http /category/<cat>?sort=` over real curl
  (renders, self-contained by resource reference, name↔recency = same set/different order,
  unknown→404, deterministic); (d) each bundle references `status_category` + the
  `data-cat`/`data-sort`/`data-refresh` runtime; (e) all prior #8–#12 as regression. Ran the
  `verify_command`: **`smoke PASS 135/135`, exit 0** (literal output).

## Result

**Goal met in full.** The five count cards are now clickable: a card drills into a **category
list** of that category's items (back-stack generalized to **home↔category↔doc**), each item
clickable **through to its document**; the lists carry **sort** (by name / by recency, the
pure `sortCategoryItems` reused by the client and the `--http ?sort=` route) and a **refresh**
that re-pulls live data. Added the pure `listCategory` (the six existing data-layer functions
**unchanged**) + the **fourth** tool `status_category` + a `--http /category/<cat>` route.
Spec **delta committed before the code**; every surface stays a **pure function of the wiki
files**; the equivalence smoke is at **135/135** (up from 107/107), proven over real JSON-RPC
+ node + curl. The headline new gate — `listCategory` is a **second view** of what
`computeStats` counts, so `count == list length == a shell re-count` (a count↔list **drift
gate**, three ways) — held at 13/7/3/4/13. **Sixth build → no new skill**; **dogfooded
[[skills/build-mcp-tool]] → v5** (the **count↔list self-consistency / drift gate** discipline
for when a build adds a second internal view of data it already derives; the data-layer /
spec-first / equivalence core **unchanged** — the sixth consecutive build with it intact).
**Honest boundary:** the smoke proves the **server side + the pure functions in node + the
`--http` curl**; whether **Claude Desktop opens the App session, handles a card click, swaps
the iframe, re-sorts on a header click, or refreshes** is **user-verified** (rebuild +
restart) — loop #10/#11/#12's boundary, carried forward. Inventory: **3 sources · 7 concepts
· 4 skills · 14 activities · 13 sprints (7 common + 6 project) · 1 project · 1 code product**.

See the sprint's **Retro** for the gap accounting and the skill dogfood-fix detail.
