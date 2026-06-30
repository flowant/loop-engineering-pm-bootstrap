# T4 [build: data + colors] — data layer getDoc/resolveDoc + multi-color render

**Op:** build · **Goal clauses #1 + #5 (data half).**

## Do

- **`src/wiki-stats.js` — ADD (existing functions UNCHANGED):**
  - `resolveDoc(wikiRoot, ref)` → absolute file path within `wiki/` or `null`.
    Reject a ref that is empty, contains a `..` path segment, starts with `/`, or is
    outside the charset allowlist (`[A-Za-z0-9._/-]`, must start alnum); try
    `<ref>.md` then `<ref>/SKILL.md`; require the resolved path to be **contained**
    in `wiki/` (the belt-and-suspenders backstop). Read-only.
  - `getDoc(wikiRoot, ref)` → `{ ref, path, stem, title, bytes, lines, content }`
    or `null` (`stem` = last `/`-segment of ref; `path` = wiki-relative posix path;
    `title` = first H1; `bytes`/`lines` from the content). Pure read-only.
  - `computeStats`/`listActivities`/`readActivity`/`buildModel` — **untouched**.
- **`src/render-html.js` — ADD (stays pure, browser-bundlable, no `node:fs`):**
  - `opOf(slug)` (first `-`-segment), an `OP_COLORS` map (the 6 known ops + a
    fallback), a `CARD_TONES` map (one tone per card key). Pure functions of the data.
  - Multi-color: each timeline row gets an **op chip** (colored by `opOf`); each
    count card gets its **tone**. Extend `STYLE_CSS` with the chip/tone classes
    (still self-contained — no `url()`/external).
  - `docBodyHTML(doc)` (inner markup: a header with the doc title/ref/path + a
    "Back"/home affordance + `renderMarkdown(doc.content, { renderMermaid:
    mermaidToSvg })`) and `renderDocHTML(doc)` (the full self-contained `<!doctype>`
    document the `--http /doc` route + the client iframe use). Imports `md-render`
    + `mermaid-svg` (both pure) — render-html stays `node:fs`-free.
  - Existing exports (`STYLE_CSS`, `dashboardBodyHTML`, `listBodyHTML`,
    `renderDashboardHTML`, `renderListHTML`, `escapeHtml`) **kept** (regression).

## Verify (PASS/FAIL) — by `node`

- [ ] `getDoc(wiki, 'concepts/llm-wiki').bytes` == `wc -c` of that file; `.stem` ==
      `llm-wiki`; `getDoc(wiki, 'skills/lint')` resolves `skills/lint/SKILL.md`.
- [ ] `resolveDoc(wiki, '../../CLAUDE')` / `'a/../../b'` → `null` (confined);
      `getDoc(wiki, 'concepts/nope')` → `null`.
- [ ] The four pre-existing data-layer functions are byte-identical to before
      (diff shows only additions).
- [ ] `dashboardBodyHTML(model)` still contains `Activity timeline (N` + first/last
      ids (regression) **and** now an op chip per row (chip count == activity count)
      + card tones.
- [ ] `renderDocHTML(getDoc(wiki, 'projects/m1-mcp-app-dashboard/spec'))` renders
      (contains `<h1>`/`<table>`), is **self-contained by resource reference** (no
      `<script src>`/`<link href>`/`url(http…)`), deterministic.
