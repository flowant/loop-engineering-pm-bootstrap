# T6 [smoke] — extend the deterministic smoke; report the real count

**Op:** build · **Goal clause: deterministic verification (schema §9).** Extend
`test/smoke.mjs`, all by **equivalence** (never a hard-coded number), then run the
`verify_command` and **report the real `smoke PASS N/N`**.

## Do — new assertions

- **(a) `md-render` in node** — import `renderMarkdown`: the §15.3 structures from
  crafted input (h1/h2, table, ul/ol, fence, blockquote, hr, frontmatter, bold,
  italic, code, `[[ref]]`→`data-ref`), HTML-escaping of a crafted `<script>`,
  determinism; **and over a real wiki doc** (`getDoc` the spec/a concept) renders
  without throwing and yields `<h1>`/`<table>`.
- **(b) `mermaid-svg` in node** — import `mermaidToSvg`: a flowchart → `<svg` + node
  labels + an edge + `<marker`; each direction TD/TB/LR/RL/BT → `<svg`; an edge
  label present; an **unsupported** type → a graceful fallback (no throw, contains
  "nsupported" + source); escaping; determinism.
- **(c) data layer over real JSON-RPC** — `status_item { ref: <conceptRef> }`
  `.bytes` == shell `wc -c`; `{ id: lastId }` legacy still works; `{ ref: 'a/../b' }`
  + `{ ref: <conceptRef>+'-nope' }` → `isError`. `getDoc`/`resolveDoc` in node ==
  `wc -c` re-count + `null` on traversal/unknown.
- **(d) `--http /doc/<ref>` over real curl** — `GET /doc/<conceptRef>` → `200`,
  renders (`<h1>`/`<h2>`), **self-contained by resource reference** (no `<script
  src>`/`<link href>`/`url(http…)` — note: it MAY contain external hyperlink hrefs),
  deterministic; `GET /doc/<traversal>` + `/doc/<unknown>` → `404`.
- **(e) multi-color** — `dashboardBodyHTML(model)` contains an op chip per timeline
  row; the number of op chips == the activity count (independent shell re-count);
  the 5 card tones present.
- **(f) bundle** — each `dist/<app>.html` now also references `status_item` and a
  drill-down trace (`iframe`); still self-contained by resource reference + no
  baked-in id (regression).
- **(g) regression** — every loop-#8/#9/#10/#11 assertion still passes.

## Verify (PASS/FAIL)

- [ ] The smoke **spawns the real server** (JSON-RPC + curl) + imports the **pure
      renderers in node**; no value is hard-coded.
- [ ] Negative/confine cases fire (unknown tool/method/resource, traversal ref/id,
      unsupported mermaid graceful).
- [ ] Final line **`smoke PASS N/N`**, two numbers equal, **exit 0** — the reported
      `N` is the literal program output.
