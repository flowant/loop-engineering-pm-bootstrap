# T3 [build: chart renderers] — donut / sparkline / hbars in render-html.js

**Op:** build. **After T2.**

## Do

In `services/m1-mcp-app-dashboard/src/render-html.js`, **add** (pure, browser-bundlable —
no `node:fs`/`Date`/`Math.random`/network; HTML-escaped; deterministic; self-contained —
**no xmlns**, so no `http(s)://` literal; CSP-safe inline SVG):

- `donutSvg(segments, opts) → HTML` — segments `[{label, value, color}]`; a background
  ring + a `stroke-dasharray` arc per non-zero segment + a center **total** + a legend.
  Graceful: total 0 → ring + "0"; **1 segment → a full ring** (no NaN).
- `sparklineSvg(points, opts) → HTML` — points `[{label, value}]`; a `<polyline>` + a
  filled area + per-point dots, scaled to the SVG box. Graceful: 0 points → placeholder;
  **1 point → a single dot** (no line).
- `hbarsSvg(items, opts) → HTML` — items `[{label, value, color}]`; one horizontal bar per
  item, width ∝ value/max, `fill` = the item color (**op colors reused from `OP_COLORS`**),
  + label + value text. Graceful: 0 items / max 0 → no crash.
- `chartsHtml(charts) → HTML` — a `.charts` section of three titled chart cards, mapping
  `sprintStatus`→donut segments (status→fixed color map), `activitiesByDay`→sparkline
  points, `opCounts`→hbars items (op→`OP_COLORS`, fallback for unknown). Returns `''` if
  `charts` is falsy (graceful).
- Render `chartsHtml(model.stats.charts)` into `dashboardBodyHTML` (after the toolbar,
  before/around the cards). Add chart CSS to `STYLE_CSS` (keep `grid-template-columns` +
  `#0f1115`). **Do NOT** use the `chip` class in chart markup (the smoke counts chips).

## Verify (PASS/FAIL)

- [ ] Node probe: each renderer emits `<svg`; donut has `stroke-dasharray` + the total;
      hbars use the op colors; sparkline has a `<polyline>`/dots.
- [ ] **Graceful degradation**: 1-segment donut / 1-point sparkline / empty input → no throw.
- [ ] Deterministic (two renders identical); injected text HTML-escaped; self-contained
      (no `<script src>`/`<link href>`/`url(http)`/`http(s)://`).
- [ ] `dashboardBodyHTML` over the live model includes the three charts; chip count unchanged.
