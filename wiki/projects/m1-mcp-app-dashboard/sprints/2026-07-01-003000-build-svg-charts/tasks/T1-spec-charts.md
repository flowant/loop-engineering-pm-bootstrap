# T1 [spec] — extend spec.md with §19 (three inline-SVG charts) + §20 (verify_command)

**Op:** build (spec-first, schema §9). **Before any code.**

## Do

Extend [[projects/m1-mcp-app-dashboard/spec]] with the loop-#14 delta, committed
**before** the code it governs (provable from `git log`):

- **§19.1 — the three aggregation functions + `computeDashboard` + the Σ drift gate.**
  Exact per-field rule for `sprintStatusCounts` (done vs in-progress, by unchecked
  checkbox), `activitiesByDay` (per-`date` count), `opCounts` (per-op count); the
  `computeDashboard` shape (the 5 counts + a `charts` key); and the **drift gate in three
  shapes**: `Σ each aggregate == the corresponding scalar/list count`.
- **§19.2 — the chart renderers** (`donutSvg`/`sparklineSvg`/`hbarsSvg`): inline SVG, no
  xmlns (so no `http(s)://` literal), CSP-safe, deterministic, HTML-escaped, **graceful
  degradation** (1-segment donut / 1-point sparkline / empty input → no crash), op colors
  reused from `OP_COLORS`.
- **§19.3 — the extended payload:** `status_dashboard` returns `computeDashboard` (5
  counts at top level + `charts`); `dashboardBodyHTML` + `--http GET /` + `/api/status`
  carry the charts; still 4 tools; the #13 count↔list gate **unchanged**; the client App
  (`ui/`) **unchanged**.
- **§19.4 — the honest boundary** (server side + node + curl proven; host paint
  user-verified).
- **§20 — the extended `verify_command`** (the three Σ drift gates + each == a shell
  re-count + the real chart numbers + graceful degradation + `GET /` charts + all prior
  regression, by equivalence).
- Update **§1** (the surface table / history note) to mention the charts.

## Verify (PASS/FAIL)

- [ ] §19–§20 present with an **exact rule per field** + the Σ drift gate stated three ways.
- [ ] The spec commit **precedes** the `services/` code commits in `git log`.
- [ ] English only.
