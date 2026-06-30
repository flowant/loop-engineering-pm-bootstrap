# T2 [build: data+render] — list/open the timeline + a pure HTML renderer

_Sprint: [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/sprint]]._

## Goal

Extend the **pure, read-only** data layer and add a **pure** renderer:

- `src/wiki-stats.js`:
  - `listActivities(wikiRoot)` → `[{ id, date, time, slug, title }]` sorted by `id`
    ascending. `title` = the file's first `# ` heading (empty if none).
  - `readActivity(wikiRoot, id)` → `{ id, title, bytes, lines, content }` or `null`.
    **Path-confined:** reject any `id` not matching `^\d{4}-\d{2}-\d{2}-\d{6}-[a-z0-9-]+$`,
    and verify the resolved path's directory is exactly `wiki/activities/`.
  - `buildModel(wikiRoot)` → `{ stats, activities }` (the model the HTTP view renders).
- `src/render.js`:
  - `renderDashboardHTML(model)` → a **fully self-contained** HTML string. Inline CSS
    only; **no** `fs`, **no** `Date`, **no** external resource URLs. HTML-escapes all
    injected wiki text (titles can contain `<`/`&`).

Keep every function a **pure function of its inputs** — no clock, no random, no write.

## Verification (PASS/FAIL)

- PASS if `node -e` can import the data layer and `listActivities().length` equals an
  independent shell re-count of activity files; `readActivity` rejects a traversal id
  (`null`) and accepts a real id; `renderDashboardHTML` output contains no
  `http(s)://`, no `<script src`, no `<link `. FAIL otherwise.

## Result

Done — see the sprint log entry for T2.
