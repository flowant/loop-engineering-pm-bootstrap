# T4 [build: client App + server] — client runtime frames + status_category + /category

**Op:** build (spec §17.3/§17.5/§17.6).

## Do

- `ui/client-runtime.js` (browser-only; not smoke-imported): generalize the
  back-stack from refs to **frames** — `{kind:'category',category,sort,items}` /
  `{kind:'doc',ref}`; `[]` = home. Add:
  - `drillToCategory(category)` — `callServerTool status_category`, hold the items,
    render `renderCategoryHTML` into the single iframe, push the category frame.
  - **zero-refetch re-sort** — a `[data-sort]` click updates the top frame's `sort`
    and re-renders from the HELD items (no refetch).
  - **refresh** — a `[data-refresh]` click re-pulls the current view's data
    (home → re-fetch model; category → re-fetch items; doc → re-fetch doc) and
    re-renders.
  - `[data-cat]` clicks in the home view → `drillToCategory`; `[data-ref]` in a
    category page → drill into the doc; `[data-back]` → pop one frame.
- `src/server.js`: register the **plain** tool `status_category` (input
  `{category}`, result `{category,count,items}` via `listCategory`; unknown category
  → in-band `isError`); add the **`--http /category/<cat>?sort=`** route
  (`renderCategoryHTML({category,sort,count,items})`, confined, self-contained by
  resource reference; unknown category → 404). Bump versions (`0.5.0`→`0.6.0`).
  Rebuild the bundles. Update the README.

## Verify (PASS/FAIL)

- [ ] `status_category` over real JSON-RPC returns `{category,count,items}`; unknown
      category → `isError`; it is a **plain** tool (no `_meta.ui`).
- [ ] `--http /category/<cat>` over real curl: renders, self-contained by resource
      reference, `?sort=name` vs `?sort=recency` reorders the same set, unknown→404.
- [ ] Each `dist/<app>.html` still self-contained + now references `status_category`
      + `data-cat`/`data-sort`/`data-refresh`.
