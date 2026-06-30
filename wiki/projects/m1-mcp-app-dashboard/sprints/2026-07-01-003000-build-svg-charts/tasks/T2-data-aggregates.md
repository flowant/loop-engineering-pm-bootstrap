# T2 [build: data] — three aggregates + computeDashboard in wiki-stats.js

**Op:** build. **After T1 (spec committed).**

## Do

In `services/m1-mcp-app-dashboard/src/wiki-stats.js`, **add** (pure, read-only —
`node:fs`/`node:path` only, no `Date`/`Math.random`/network/write):

- `sprintStatusCounts(wikiRoot) → [{status, count}]` — walk every `sprint.md` (the same
  domain `countSprints` counts); a sprint is **in-progress** iff its content has ≥1
  unchecked checkbox (`^\s*- \[ \]`, line-anchored to avoid inline prose), else **done**.
  Fixed status order `['done','in-progress']` (a 0-count status still listed). Sorted/fixed
  so two calls are byte-identical. **Σ count == countSprints**.
- `activitiesByDay(wikiRoot) → [{date, count}]` — group `listActivities` by `date`,
  sorted by `date` ascending. **Σ count == countActivities == listActivities.length**.
- `opCounts(wikiRoot) → [{op, count}]` — group `listActivities` by `opOf(slug)` (the first
  `-`-segment, mirroring the renderer's chip derivation — both `slug.split('-')[0]`),
  sorted by count **descending** then op **ascending**. **Σ count == countActivities**.
- `computeDashboard(wikiRoot) → { ...computeStats, charts: { sprintStatus, activitiesByDay,
  opCounts } }` — layers on the existing functions; the single source for the chart data.
- Rewire `buildModel`'s `stats` from `computeStats` to `computeDashboard` (so both the
  App-tool path and the `--http` path carry charts). The data-access functions
  (`computeStats`/`listActivities`/`readActivity`/`getDoc`/`resolveDoc`/`listCategory`)
  stay **unchanged**.

## Verify (PASS/FAIL)

- [ ] Node probe: `Σ sprintStatusCounts == computeStats.sprints`;
      `Σ activitiesByDay == computeStats.activities`; `Σ opCounts == computeStats.activities`.
- [ ] Each aggregate `== an independent shell re-count` (grep/sed/uniq).
- [ ] Deterministic (two calls byte-identical); data-access functions unchanged (`git diff`).
- [ ] No `Date`/`Math.random`/network/write (grep the source).
