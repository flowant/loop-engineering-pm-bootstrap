# T2 [build: render] — add `renderListHTML` + a shared page shell

**Op:** build. **Status:** done.

Extend `services/m1-mcp-app-dashboard/src/render.js` (the **pure** renderer, no `fs`/
`Date`/random). Keep the dashboard output's tested properties (the loop-#9 curl smoke
asserts the timeline heading, self-containment, and determinism).

## Do

- Factor the inline `<style>` and the `<!doctype …>` page shell out of
  `renderDashboardHTML` into shared, pure helpers (`escapeHtml`, a `STYLE` const, a
  `page(title, subtitle, mainHtml)` wrapper, `cardsHtml`, `timelineHtml`).
- Keep **`renderDashboardHTML(model)`** = cards + timeline (unchanged semantics).
- Add **`renderListHTML(model)`** = the activity-timeline UI (the §7 list) — a focused
  view for the `status_list` App resource. Self-contained, escaped, deterministic.

## Verification

- [x] Both renderers import **no `fs`** and use **no `Date`/`Math.random`** (pure). → PASS.
- [x] Output of each is **self-contained** (no `<script src>` / `<link href>` /
  `http(s)://`) and HTML-escapes injected wiki text. → PASS.
- [x] `renderDashboardHTML` still carries `Activity timeline (N, newest first)` and real
  ids (loop-#9 curl smoke stays green). → PASS (re-checked in T4).
