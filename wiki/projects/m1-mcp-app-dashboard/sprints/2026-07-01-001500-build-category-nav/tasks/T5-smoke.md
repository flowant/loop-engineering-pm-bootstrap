# T5 [smoke] — extend test/smoke.mjs + run the verify_command

**Op:** build (spec §18). Deterministic equivalence smoke over the real interface.

## Do

Extend `services/m1-mcp-app-dashboard/test/smoke.mjs` (all by **equivalence**, never
a hard-coded number):

- **(a) `status_category` over real JSON-RPC (the drift gate).** For **each** of the
  five categories: `count === items.length === status_dashboard.<category> === a
  shell re-count` (computed three different ways); **every** item `ref` resolves
  (round-trip via `status_item {ref}` non-error / `getDoc` in node); unknown category
  → `isError`; `status_category` is a **plain** tool (no `_meta.ui`).
- **(b) `sortCategoryItems` in node.** name = label asc; recency = `order` desc; both
  a **permutation** of the input (same set, same length); deterministic; name≠recency
  for activities (a real `order`).
- **(c) `--http /category/<cat>?sort=` over real curl.** `GET /category/concepts`
  → 200, renders a table, carries the count, self-contained **by resource
  reference**; `?sort=name` vs `?sort=recency` on `activities` → **same ref set,
  different order**; `GET /category/<unknown>` → 404; deterministic (two requests
  identical).
- **(d) Bundle.** Each `dist/<app>.html` references `status_category` +
  `data-cat`/`data-sort`/`data-refresh` (the new runtime), still self-contained by
  resource reference, no baked-in id.
- **(e) Regression.** Every prior assertion (#8–#12) still passes; `tools/list` now
  has **four** tools.

Run `cd services/m1-mcp-app-dashboard && node test/smoke.mjs`; **report the real
`smoke PASS N/N`** (literal output), exit 0.

## Verify (PASS/FAIL)

- [ ] `smoke PASS N/N` with both numbers equal, exit 0, real count reported.
- [ ] The drift gate, sort, the `/category` curl, the bundle traces, and all prior
      regression are asserted by equivalence.
- [ ] Negative cases fire (unknown category → `isError`/404; sort is a permutation).
