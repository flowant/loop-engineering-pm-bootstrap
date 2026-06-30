// Pure HTML renderers for the m1 dashboard — shared by BOTH surfaces:
//   - the server's `--http` view (spec.md §9/§15.6) renders the FULL document
//     (`renderDashboardHTML` / `renderListHTML` / `renderDocHTML`) server-side;
//   - the bundled client App (spec.md §13/§15.5) renders the INNER body
//     (`dashboardBodyHTML` / `listBodyHTML` / `docBodyHTML`) into the DOM in the browser,
//     after fetching the model from the server tools over the App session.
//
// This module is a PURE function of its argument and is **browser-bundlable**:
//   - NO `node:fs`, NO `Date`, NO `Math.random`, NO network — it imports only the two
//     pure, leaf renderers `md-render.js` + `mermaid-svg.js`, so it bundles into the
//     client App with `vite-plugin-singlefile` and runs identically in node and the browser;
//   - every injected wiki value (titles, ids, op names) is HTML-escaped before interpolation;
//   - two renders of the same model are byte-identical.
// `STYLE_CSS` is the single source of truth for the styling: the `--http` document inlines
// it in a `<style>`, and the client App injects it into a `<style>` element at runtime — so
// the styling is always in the single served file, never external.
//
// Loop #12: the view becomes MULTI-COLOR (per-op chips + per-card tones, derived
// deterministically from the data — §15.1) and gains a DOC renderer (`docBodyHTML` /
// `renderDocHTML`) that turns a wiki doc's raw markdown into HTML via the hand-rolled
// `md-render` (mermaid fences via `mermaid-svg`) for drill-down (§15.5) and `--http /doc`
// (§15.6).

import { renderMarkdown } from './md-render.js';
import { mermaidToSvg } from './mermaid-svg.js';

export function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// The five count cards, in the spec.md §3.1 key order.
const CARD_KEYS = ['activities', 'concepts', 'sources', 'skills', 'sprints'];

// --- loop #12 multi-color (spec §15.1): pure functions of the data ---
// op -> a hue. The schema §3 known ops + a fallback hue for any future/unknown op, so an
// unrecognized op still renders (honestly, in the fallback hue). `opOf(slug)` = the first
// '-'-segment of the activity slug — a pure function of the §7.1 slug; NO new data-layer field.
export const OP_COLORS = {
  bootstrap: '#9b8cff',
  ingest: '#36c692',
  query: '#4d9bf5',
  lint: '#e9b14c',
  refactor: '#e07bc4',
  build: '#ef6b78',
  sprint: '#27c2c2',
  skill: '#a7b0bd',
};
const OP_FALLBACK = '#7d8794';

// card key -> a tone (one per §3.1 count).
const CARD_TONES = {
  activities: '#4d9bf5',
  concepts: '#36c692',
  sources: '#e9b14c',
  skills: '#e07bc4',
  sprints: '#9b8cff',
};

export function opOf(slug) {
  return String(slug || '').split('-')[0] || '';
}
function opClass(op) {
  return Object.prototype.hasOwnProperty.call(OP_COLORS, op) ? `op-${op}` : 'op-other';
}

// Build the per-op chip CSS + per-card tone CSS from the maps (DRY, deterministic). The
// `${c}22`/`${c}55` are 8-digit-hex alpha variants — same hue, low-alpha fill/border.
function chipRulesCss() {
  const rules = Object.entries(OP_COLORS).map(
    ([op, c]) => `  .chip.op-${op} { color:${c}; background:${c}22; border-color:${c}55; }`,
  );
  rules.push(
    `  .chip.op-other { color:#aeb6c2; background:${OP_FALLBACK}22; border-color:${OP_FALLBACK}55; }`,
  );
  return rules.join('\n');
}
function toneRulesCss() {
  return Object.entries(CARD_TONES)
    .map(([k, c]) => `  .card.tone-${k} { border-top:3px solid ${c}; } .card.tone-${k} .num { color:${c}; }`)
    .join('\n');
}

// The base CSS (single source of truth). Self-contained: system fonts only, no url(),
// no @import — nothing leaves the document. Keeps `grid-template-columns` and `#0f1115`
// (asserted by the smoke). The chip/tone rules are generated from the §15.1 maps; the
// `.doc …` rules style a drilled-down document (§15.5/§15.6).
export const STYLE_CSS = `
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 15px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
         background: #0f1115; color: #e6e6e6; }
  header { padding: 24px; border-bottom: 1px solid #262a33; }
  h1 { margin: 0; font-size: 20px; }
  .sub { color: #9aa3b2; font-size: 13px; margin-top: 4px; }
  main { padding: 24px; max-width: 920px; margin: 0 auto; }
  .cards { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; }
  .card { background: #171a21; border: 1px solid #262a33; border-radius: 10px;
          padding: 16px 16px 14px; text-align: center; }
  .num { font-size: 30px; font-weight: 700; }
  .lbl { color: #9aa3b2; font-size: 12px; text-transform: uppercase; letter-spacing: .04em; }
  h2 { font-size: 14px; color: #9aa3b2; text-transform: uppercase; letter-spacing: .04em;
       margin: 28px 0 10px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #20242c; vertical-align: top; }
  th { color: #9aa3b2; font-size: 12px; text-transform: uppercase; }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #b9c2d0; white-space: nowrap; }
  tr.row { cursor: pointer; }
  tr.row:hover { background: #161a22; }
  .chip { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 11px;
          font-weight: 700; text-transform: uppercase; letter-spacing: .03em; border: 1px solid transparent; }
${chipRulesCss()}
${toneRulesCss()}
  a.wikilink { color: #7fb2ff; text-decoration: none; border-bottom: 1px dotted #3b6ea5; cursor: pointer; }
  a.wikilink:hover { color: #a9ccff; }
  .state { color: #9aa3b2; padding: 24px; }
  .state.error { color: #ff8f8f; }
  .doc-header { display: flex; flex-direction: column; gap: 6px; }
  .backlink { align-self: flex-start; color: #9aa3b2; text-decoration: none; font-size: 13px;
              border: 1px solid #2a2f3a; border-radius: 7px; padding: 3px 10px; cursor: pointer; }
  .backlink:hover { color: #e6e6e6; border-color: #3a4150; }
  article.doc { font-size: 15px; }
  article.doc h1 { font-size: 24px; margin: 18px 0 8px; }
  article.doc h2 { font-size: 19px; color: #e6e6e6; text-transform: none; letter-spacing: 0; margin: 22px 0 8px; }
  article.doc h3 { font-size: 16px; margin: 18px 0 6px; }
  article.doc h4, article.doc h5, article.doc h6 { font-size: 14px; margin: 14px 0 6px; color: #c7cdd8; }
  article.doc p { margin: 10px 0; }
  article.doc code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 90%;
                     background: #1b1f27; border: 1px solid #262c36; border-radius: 4px; padding: 1px 5px; }
  article.doc pre.code { background: #14171d; border: 1px solid #242a34; border-radius: 8px;
                         padding: 12px 14px; overflow: auto; }
  article.doc pre.code code { background: none; border: 0; padding: 0; }
  article.doc blockquote { margin: 10px 0; padding: 4px 14px; border-left: 3px solid #3a4150; color: #b9c2d0; }
  article.doc hr { border: 0; border-top: 1px solid #262a33; margin: 18px 0; }
  article.doc table { margin: 12px 0; }
  article.doc table.frontmatter { width: auto; background: #14171d; border: 1px solid #242a34; border-radius: 8px; }
  article.doc table.frontmatter th { color: #8aa0c0; }
  article.doc .mermaid { margin: 14px 0; overflow: auto; }
  article.doc ul, article.doc ol { margin: 8px 0; padding-left: 22px; }
  .mermaid-svg .mnode { fill: #171a21; stroke: #4d9bf5; stroke-width: 1.4; }
  .mermaid-svg .mnode-diamond { fill: #1b1626; stroke: #e07bc4; }
  .mermaid-svg .mnode-label { fill: #e6e6e6; font: 12px system-ui, sans-serif; }
  .mermaid-svg .medge { stroke: #6b7686; stroke-width: 1.5; fill: none; }
  .mermaid-svg .medge marker, .mermaid-svg marker path { fill: #6b7686; }
  .mermaid-svg .medge-label { fill: #c7cdd8; font: 11px system-ui, sans-serif; }
  .mermaid-fallback .mermaid-note { color: #e9b14c; font-size: 13px; }
  @media (max-width: 640px) { .cards { grid-template-columns: repeat(2, 1fr); } }
`;

// The page header (escaped). Shared by both body builders.
function headerHtml(title, subtitle) {
  return `<header>
  <h1>${escapeHtml(title)}</h1>
  <div class="sub">${escapeHtml(subtitle)}</div>
</header>`;
}

// The five count cards (spec.md §3.1), as a `.cards` grid, each with its §15.1 tone.
function cardsHtml(stats) {
  const cards = CARD_KEYS.map(
    (k) => `
        <div class="card tone-${k}">
          <div class="num">${escapeHtml(stats[k] ?? 0)}</div>
          <div class="lbl">${escapeHtml(k)}</div>
        </div>`,
  ).join('');
  return `
  <div class="cards">${cards}
  </div>`;
}

// The activity timeline (spec.md §7), newest first, as a heading + table. Each row carries
// a colored op chip (§15.1) and is a drill-down target (`data-ref` = the activity's doc ref);
// the id is also a wikilink. The data layer keeps ascending order, so reverse a copy.
function timelineHtml(activities) {
  const rows = activities
    .slice()
    .reverse()
    .map((a) => {
      const op = opOf(a.slug);
      const ref = `activities/${a.id}`;
      return `
          <tr class="row" data-ref="${escapeHtml(ref)}">
            <td><span class="chip ${opClass(op)}">${escapeHtml(op)}</span></td>
            <td class="mono">${escapeHtml(a.date)} ${escapeHtml(a.time)}</td>
            <td class="mono"><a class="wikilink" data-ref="${escapeHtml(ref)}" href="/doc/${escapeHtml(ref)}">${escapeHtml(a.id)}</a></td>
            <td>${escapeHtml(a.title)}</td>
          </tr>`;
    })
    .join('');
  return `
  <h2>Activity timeline (${escapeHtml(activities.length)}, newest first)</h2>
  <table>
    <thead><tr><th>op</th><th>when</th><th>id</th><th>title</th></tr></thead>
    <tbody>${rows}
    </tbody>
  </table>`;
}

// --- inner-body builders (spec §13.2/§15.5): the markup the CLIENT App injects ---

// The dashboard body: header + the five (toned) counts + the (multi-color) activity timeline.
export function dashboardBodyHTML(model) {
  const stats = (model && model.stats) || {};
  const activities = (model && model.activities) || [];
  return `${headerHtml(
    'm1 — LLM Wiki Dashboard',
    'A deterministic, read-only view of this wiki — the counts and the activity timeline. Click a row to open it. No network, no clock.',
  )}
<main>${cardsHtml(stats)}${timelineHtml(activities)}
</main>`;
}

// The activity-timeline body: header + just the §7 list (also multi-color + clickable).
export function listBodyHTML(model) {
  const activities = (model && model.activities) || [];
  return `${headerHtml(
    'm1 — Activity Timeline',
    'The wiki activity timeline — a deterministic, read-only view rendered from the live wiki. Click a row to open it. No network, no clock.',
  )}
<main>${timelineHtml(activities)}
</main>`;
}

// The drilled-down DOC body (spec §15.5/§15.6): a header (title/ref + a Back affordance) +
// the doc's markdown rendered by the hand-rolled md-render (mermaid fences via mermaid-svg).
function docHeaderHtml(doc) {
  const title = doc.title || doc.stem || doc.ref;
  return `<header class="doc-header">
  <a class="backlink" data-back="1" href="/">&#8592; Back</a>
  <h1>${escapeHtml(title)}</h1>
  <div class="sub mono">${escapeHtml(doc.ref)} &middot; ${escapeHtml(doc.bytes)} bytes &middot; ${escapeHtml(doc.lines)} lines</div>
</header>`;
}

export function docBodyHTML(doc) {
  if (!doc) {
    return `${headerHtml('Not found', 'No such document.')}
<main><div class="state error">No such document.</div></main>`;
  }
  const body = renderMarkdown(doc.content, { renderMermaid: mermaidToSvg });
  return `${docHeaderHtml(doc)}
<main><article class="doc">${body}</article></main>`;
}

// --- full-document wrappers (spec §13.5): what the --http view serves, server-rendered ---

// Wrap an already-built inner body into a self-contained `<!doctype html>` document with
// the inline `<style>`. `title` is escaped. Pure: no fs/Date/random, no external resource.
function documentHTML(title, bodyInner) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>${STYLE_CSS}</style>
</head>
<body>
${bodyInner}
</body>
</html>
`;
}

// The dashboard UI as a full document — the `--http` `GET /` view (spec §9 / §13.6).
export function renderDashboardHTML(model) {
  return documentHTML('m1 — LLM Wiki Dashboard', dashboardBodyHTML(model));
}

// The activity-timeline UI as a full document (parity with the dashboard view).
export function renderListHTML(model) {
  return documentHTML('m1 — Activity Timeline', listBodyHTML(model));
}

// A drilled-down doc as a full self-contained document — the `--http /doc/<ref>` route
// (spec §15.6) AND the srcdoc of the client App's single iframe (spec §15.5).
export function renderDocHTML(doc) {
  const title = doc && (doc.title || doc.stem || doc.ref) ? doc.title || doc.stem || doc.ref : 'Not found';
  return documentHTML(`m1 — ${title}`, docBodyHTML(doc));
}
