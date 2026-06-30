# T1 [spec] — extend spec.md (§17 category nav + sort/refresh, §18 verify_command)

**Op:** build (spec-first). **Before any code** (schema §9; provable from `git log`).

## Do

Extend [[projects/m1-mcp-app-dashboard/spec]] with the loop-#13 delta:

- **§17 — card→category navigation + sort/refresh.**
  - **§17.1** the data-layer `listCategory(wikiRoot, category)` — items per category
    (`ref`/`label`/`title`/`order`), pure read-only, deterministic canonical order;
    the existing functions UNCHANGED; the **count↔list drift gate**
    (`listCategory(cat).length === computeStats()[cat]`).
  - **§17.2** the pure `sortCategoryItems(items, by)` — `name` (label asc) /
    `recency` (`order` desc); the deterministic `order` key (timestamp for
    activities/sprints, label otherwise — honest degradation, **not** mtime).
  - **§17.3** the `status_category` tool (input `{category}`; result
    `{category,count,items}`; unknown category → in-band `isError`; a **plain**
    tool, no `_meta.ui`).
  - **§17.4** the category renderer (`categoryBodyHTML`/`renderCategoryHTML`) +
    clickable cards (`data-cat` + `<a href="/category/<cat>">`) + sort/refresh
    controls (`data-sort`/`data-refresh`), self-contained.
  - **§17.5** the interactive client App — back-stack `home↔category↔doc`,
    **zero-refetch** re-sort, **refresh** (re-pull).
  - **§17.6** the `--http /category/<cat>?sort=` route (server-rendered,
    confined, self-contained **by resource reference**, unknown→404).
  - **§17.7** the honest boundary (server side + node + curl proven; host
    click/sort/refresh user-verified).
- **§18 — the extended `verify_command`** (the loop-#13 additions, all by
  equivalence).
- Update the §1 history note + the surface table.

## Verify (PASS/FAIL)

- [ ] spec.md has §17 (all of §17.1–§17.7) + §18, each with an exact rule.
- [ ] `git log` shows the `spec(T1)` commit **before** every `build(T*)` commit.
