# T3 [build: sort + render] — sortCategoryItems + category renderer + clickable cards

**Op:** build. Pure, browser-bundlable presentation (spec §17.2/§17.4).

## Do

In `services/m1-mcp-app-dashboard/src/render-html.js` (no `node:fs`):

- `sortCategoryItems(items, by)` — `by==='name'` → copy sorted by `label` asc;
  `by==='recency'` → copy sorted by `order` desc (`label` asc tiebreak); else →
  the input order. Pure, deterministic, a **permutation** (no add/drop).
- `categoryBodyHTML(model)` (model `{category,sort,count,items}`) — header (category
  title + count + tone + **Back** + **Refresh**) + **sort controls**
  (`data-sort="name"`/`data-sort="recency"`, active one marked) + a table of rows
  (`<tr class="row" data-ref="<ref>">`, label as a `data-ref` wikilink + title),
  ordered by `sortCategoryItems(items, sort)`. All injected text HTML-escaped.
- `renderCategoryHTML(model)` — the full self-contained document (for the iframe
  srcdoc + `--http /category`).
- Make the count **cards clickable**: each card becomes
  `<a class="card tone-<k>" href="/category/<k>" data-cat="<k>">` (relative href →
  `--http` navigation; `data-cat` → client drill). Add the sort/refresh/card CSS to
  `STYLE_CSS` (self-contained — no `url()`, no external).
- Existing exports (`dashboardBodyHTML`/`listBodyHTML`/`renderDocHTML`/…) keep
  working; the timeline/doc renderers are unchanged in behavior.

## Verify (PASS/FAIL)

- [ ] In node: `sortCategoryItems` name/recency orders correct, deterministic, a
      permutation (same set); name≠recency for an item set with a real `order`.
- [ ] `renderCategoryHTML` self-contained by resource reference (no `<script src>`/
      `<link href>`/`url(http)`), deterministic, escapes a crafted `<&"` label.
- [ ] Cards carry `data-cat` + `href="/category/<k>"`; the dashboard body still
      renders the timeline + tones (regression).
