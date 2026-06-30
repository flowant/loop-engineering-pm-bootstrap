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

// --- loop #14 (spec §19.2): sprint-status -> a hue, for the donut. A fixed map (done /
// in-progress) + a fallback, like OP_COLORS. Colors are a deterministic function of the data,
// so they do not weaken §6's equivalence principle.
const STATUS_COLORS = { done: '#36c692', 'in-progress': '#e9b14c' };
const STATUS_FALLBACK = '#7d8794';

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
    .map(([k, c]) =>
      `  .card.tone-${k} { border-top:3px solid ${c}; } .card.tone-${k} .num { color:${c}; }\n` +
      `  .doc-header.tone-${k} { border-left:3px solid ${c}; padding-left:21px; }`)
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
          padding: 16px 16px 14px; text-align: center;
          color: inherit; text-decoration: none; display: block; cursor: pointer;
          transition: border-color .12s, background .12s; }
  a.card:hover { background: #1b1f28; border-color: #3a4150; }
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
  .toolbar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
  .toolbar .grow { flex: 1; }
  .sort-label { color: #9aa3b2; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; }
  .ctl { color: #9aa3b2; text-decoration: none; font-size: 12px; cursor: pointer;
         border: 1px solid #2a2f3a; border-radius: 7px; padding: 3px 10px; }
  .ctl:hover { color: #e6e6e6; border-color: #3a4150; }
  .ctl.active { color: #0f1115; background: #7fb2ff; border-color: #7fb2ff; font-weight: 700; }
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
  /* loop #14 charts (spec §19.2) — colors that vary per datum are presentation attributes
     (fill/stroke) on the SVG, not inline style; structural styling lives here. */
  .charts { display: grid; grid-template-columns: 1.1fr 1.6fr 1.3fr; gap: 12px; margin: 4px 0 8px; }
  .chart-card { background: #171a21; border: 1px solid #262a33; border-radius: 10px; padding: 12px 14px; }
  .chart-title { margin: 0 0 10px; font-size: 12px; color: #9aa3b2; text-transform: uppercase; letter-spacing: .04em; }
  .chart { display: block; max-width: 100%; height: auto; }
  .donut-wrap { display: flex; align-items: center; gap: 14px; }
  .donut-bg { stroke: #262a33; }
  .donut-total { fill: #e6e6e6; font: 700 22px system-ui, sans-serif; }
  .donut-cap { fill: #9aa3b2; font: 10px system-ui, sans-serif; text-transform: uppercase; letter-spacing: .04em; }
  .chart-legend { list-style: none; margin: 0; padding: 0; font-size: 12px; min-width: 0; }
  .chart-legend li { display: flex; align-items: center; gap: 7px; padding: 3px 0; color: #c7cdd8; }
  .chart-legend .swatch { flex: none; }
  .chart-legend .leg-val { margin-left: auto; color: #e6e6e6; font-weight: 700; }
  .spark-line { stroke: #4d9bf5; stroke-width: 2; }
  .spark-area { fill: #4d9bf533; stroke: none; }
  .spark-dot { fill: #7fb2ff; }
  .spark-empty { fill: #9aa3b2; font: 12px system-ui, sans-serif; }
  .chart-empty { color: #9aa3b2; font-size: 12px; padding: 8px 2px; }
  .hbar-track { fill: #20242c; }
  .hbar-label { fill: #c7cdd8; font: 12px system-ui, sans-serif; }
  .hbar-val { fill: #e6e6e6; font: 700 12px ui-monospace, Menlo, monospace; }
  /* loop #15 gated editor (spec §21.3) — the editor lives in the PARENT App document (the
     drilled-down doc iframe is sandboxed without allow-scripts, so it cannot host a live
     editor); these rules style that parent editor + the in-doc Edit affordance. */
  .editbtn { color: #7fb2ff; border-color: #34507a; }
  .editbtn:hover { color: #a9ccff; border-color: #4d77ad; }
  .editor { padding: 0; }
  .edit-toolbar { display: flex; gap: 8px; align-items: center; padding: 16px 24px; border-bottom: 1px solid #262a33; }
  .edit-toolbar .grow { flex: 1; }
  .edit-toolbar .title { font-size: 14px; color: #e6e6e6; }
  .edit-toolbar .dirty { color: #e9b14c; font-size: 12px; }
  .btn { color: #e6e6e6; background: #1b1f28; text-decoration: none; font-size: 13px; cursor: pointer;
         border: 1px solid #2a2f3a; border-radius: 7px; padding: 5px 14px; }
  .btn:hover { border-color: #3a4150; }
  .btn.primary { color: #0f1115; background: #7fb2ff; border-color: #7fb2ff; font-weight: 700; }
  .edit-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; height: calc(100vh - 64px); }
  .edit-pane { display: flex; flex-direction: column; min-width: 0; overflow: auto; }
  .edit-pane.left { border-right: 1px solid #262a33; }
  .edit-pane .pane-label { color: #9aa3b2; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; padding: 10px 16px 6px; }
  .editor textarea { flex: 1; width: 100%; resize: none; border: 0; outline: none; background: #0f1115; color: #e6e6e6;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; line-height: 1.6; padding: 8px 16px 24px; }
  .editor .preview { padding: 0 16px 24px; }
  .edit-error { color: #ff8f8f; padding: 8px 24px; }
  @media (max-width: 720px) { .charts { grid-template-columns: 1fr; } .edit-grid { grid-template-columns: 1fr; height: auto; } }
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
// Loop #13 (§17.4): each card is now a CLICKABLE link — the relative `href` drives `--http`
// navigation (GET /category/<k>), the `data-cat` drives the client App's drill-down. A
// relative href adds NO http(s):// to the page, so §9's self-containment test is unaffected.
function cardsHtml(stats) {
  const cards = CARD_KEYS.map(
    (k) => `
        <a class="card tone-${k}" href="/category/${k}" data-cat="${k}">
          <div class="num">${escapeHtml(stats[k] ?? 0)}</div>
          <div class="lbl">${escapeHtml(k)}</div>
        </a>`,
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

// --- loop #14: three hand-rolled inline-SVG charts (spec §19.2) ---
// Pure, browser-bundlable (no node:fs/Date/Math.random/network), deterministic (float coords
// are toFixed-formatted), HTML-escaped, self-contained: the <svg> carries NO `xmlns` (an inline
// SVG in an HTML document needs none), so the output holds no `http(s)://` literal, and uses no
// <script src>/<link href>/url(http…). Per-datum colors are presentation attributes (fill/stroke),
// CSP-safe. Each renderer DEGRADES GRACEFULLY (empty / single-segment / single-point) — never a
// throw, never a NaN. The numbers they draw are the data-layer aggregates (§19.1) — never faked.

// A DONUT of `segments = [{label,value,color}]`: a background ring + a stroke-dasharray arc per
// non-zero segment + a center total + a legend. total 0 -> ring + "0"; one non-zero -> a full ring.
export function donutSvg(segments, opts = {}) {
  const all = Array.isArray(segments) ? segments : [];
  const total = all.reduce((t, s) => t + (Number(s.value) || 0), 0);
  const cx = 60;
  const cy = 60;
  const r = 42;
  const sw = 16;
  const C = 2 * Math.PI * r; // circumference
  let ring = `<circle class="donut-bg" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke-width="${sw}" />`;
  let acc = 0;
  for (const s of all) {
    const v = Number(s.value) || 0;
    if (v <= 0 || total <= 0) continue; // skip zero segments (graceful)
    const arc = (v / total) * C;
    ring +=
      `<circle class="donut-seg" cx="${cx}" cy="${cy}" r="${r}" fill="none" ` +
      `stroke="${escapeHtml(s.color || '#7fb2ff')}" stroke-width="${sw}" ` +
      `stroke-dasharray="${arc.toFixed(3)} ${(C - arc).toFixed(3)}" ` +
      `stroke-dashoffset="${(-acc).toFixed(3)}" transform="rotate(-90 ${cx} ${cy})" />`;
    acc += arc;
  }
  const cap = opts.caption
    ? `<text class="donut-cap" x="${cx}" y="${cy + 16}" text-anchor="middle">${escapeHtml(opts.caption)}</text>`
    : '';
  const svg =
    `<svg class="chart chart-donut" viewBox="0 0 120 120" width="120" height="120" ` +
    `role="img" aria-label="${escapeHtml(opts.title || 'donut chart')}">${ring}` +
    `<text class="donut-total" x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central">${escapeHtml(total)}</text>${cap}</svg>`;
  const legend =
    `<ul class="chart-legend">` +
    all
      .map(
        (s) =>
          `<li><svg class="swatch" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">` +
          `<rect width="10" height="10" rx="2" fill="${escapeHtml(s.color || '#7fb2ff')}" /></svg>` +
          `<span class="leg-label">${escapeHtml(s.label)}</span><b class="leg-val">${escapeHtml(s.value)}</b></li>`,
      )
      .join('') +
    `</ul>`;
  return `<div class="donut-wrap">${svg}${legend}</div>`;
}

// A SPARKLINE of `points = [{label,value}]`: a filled area + a polyline + per-point dots, scaled
// to the box. 0 points -> "no data"; 1 point -> a single dot (no line/area); max 0 -> a flat base.
export function sparklineSvg(points, opts = {}) {
  const pts = Array.isArray(points) ? points : [];
  const W = 280;
  const H = 72;
  const pad = 9;
  const label = escapeHtml(opts.title || 'sparkline');
  if (!pts.length) {
    return (
      `<div class="spark-wrap"><svg class="chart chart-spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ` +
      `role="img" aria-label="${label}"><text class="spark-empty" x="${W / 2}" y="${H / 2}" ` +
      `text-anchor="middle" dominant-baseline="central">no data</text></svg></div>`
    );
  }
  const max = Math.max(1, ...pts.map((p) => Number(p.value) || 0));
  const n = pts.length;
  const innerW = W - 2 * pad;
  const innerH = H - 2 * pad;
  const x = (i) => (n === 1 ? W / 2 : pad + (i * innerW) / (n - 1));
  const y = (v) => H - pad - ((Number(v) || 0) / max) * innerH;
  const coords = pts.map((p, i) => `${x(i).toFixed(2)},${y(p.value).toFixed(2)}`);
  const dots = pts
    .map((p, i) => `<circle class="spark-dot" cx="${x(i).toFixed(2)}" cy="${y(p.value).toFixed(2)}" r="2.5" />`)
    .join('');
  const line = n === 1 ? '' : `<polyline class="spark-line" points="${coords.join(' ')}" fill="none" />`;
  const area =
    n === 1
      ? ''
      : `<polygon class="spark-area" points="${pad},${H - pad} ${coords.join(' ')} ${W - pad},${H - pad}" />`;
  return (
    `<div class="spark-wrap"><svg class="chart chart-spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ` +
    `role="img" aria-label="${label}">${area}${line}${dots}</svg></div>`
  );
}

// HORIZONTAL BARS of `items = [{label,value,color}]`: one bar per item, width proportional to
// value/max, fill = the item color (op palette reused). 0 items -> "no data"; max 0 -> empty bars.
export function hbarsSvg(items, opts = {}) {
  const rows = Array.isArray(items) ? items : [];
  if (!rows.length) return `<div class="hbars-wrap"><div class="chart-empty">no data</div></div>`;
  const max = Math.max(1, ...rows.map((r) => Number(r.value) || 0));
  const rowH = 22;
  const gap = 7;
  const labelW = 80;
  const valW = 30;
  const pad = 4;
  const W = 280;
  const barAreaW = W - labelW - valW - pad;
  const H = rows.length * (rowH + gap) - gap + pad * 2;
  const bars = rows
    .map((r, i) => {
      const y = pad + i * (rowH + gap);
      const w = ((Number(r.value) || 0) / max) * barAreaW;
      const color = escapeHtml(r.color || '#7fb2ff');
      return (
        `<text class="hbar-label" x="${labelW - 8}" y="${y + rowH / 2}" text-anchor="end" dominant-baseline="central">${escapeHtml(r.label)}</text>` +
        `<rect class="hbar-track" x="${labelW}" y="${y}" width="${barAreaW}" height="${rowH}" rx="4" />` +
        `<rect class="hbar-bar" x="${labelW}" y="${y}" width="${w.toFixed(2)}" height="${rowH}" rx="4" fill="${color}" />` +
        `<text class="hbar-val" x="${labelW + barAreaW + 7}" y="${y + rowH / 2}" text-anchor="start" dominant-baseline="central">${escapeHtml(r.value)}</text>`
      );
    })
    .join('');
  return (
    `<div class="hbars-wrap"><svg class="chart chart-hbars" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ` +
    `role="img" aria-label="${escapeHtml(opts.title || 'bar chart')}">${bars}</svg></div>`
  );
}

// The dashboard CHARTS section (spec §19.2/§19.3): maps the three §19.1 aggregates to renderable
// segments/points/items (status->STATUS_COLORS, op->OP_COLORS, both with a fallback), then renders
// the three chart cards. Returns '' when `charts` is falsy (a crafted model without charts renders
// no chart section — graceful, no crash).
export function chartsHtml(charts) {
  if (!charts) return '';
  const status = (charts.sprintStatus || []).map((s) => ({
    label: s.status,
    value: s.count,
    color: Object.prototype.hasOwnProperty.call(STATUS_COLORS, s.status) ? STATUS_COLORS[s.status] : STATUS_FALLBACK,
  }));
  const days = (charts.activitiesByDay || []).map((d) => ({ label: d.date, value: d.count }));
  const ops = (charts.opCounts || []).map((o) => ({
    label: o.op,
    value: o.count,
    color: Object.prototype.hasOwnProperty.call(OP_COLORS, o.op) ? OP_COLORS[o.op] : OP_FALLBACK,
  }));
  return `
  <section class="charts">
    <div class="chart-card">
      <h3 class="chart-title">Sprint status</h3>
      ${donutSvg(status, { caption: 'sprints', title: 'sprint status distribution' })}
    </div>
    <div class="chart-card">
      <h3 class="chart-title">Activity by day</h3>
      ${sparklineSvg(days, { title: 'activity count per day' })}
    </div>
    <div class="chart-card">
      <h3 class="chart-title">Activities by op</h3>
      ${hbarsSvg(ops, { title: 'activities by op' })}
    </div>
  </section>`;
}

// --- inner-body builders (spec §13.2/§15.5): the markup the CLIENT App injects ---

// A REFRESH affordance for the home view (spec §17.5) — re-pulls the live model. Both a
// `data-refresh` hook (client App) and a plain `href="/"` (so the `--http` page reloads with
// no script). Relative href -> self-contained.
function homeToolbar() {
  return `<div class="toolbar">
    <span class="grow"></span>
    <a class="ctl" data-refresh="1" href="/">&#8635; Refresh</a>
  </div>`;
}

// The dashboard body: header + a refresh toolbar + the three charts (§19.3) + the five (toned,
// CLICKABLE) counts + the (multi-color) activity timeline. The charts read model.stats.charts —
// the §19.1 aggregates carried by computeDashboard; falsy charts render nothing (graceful).
export function dashboardBodyHTML(model) {
  const stats = (model && model.stats) || {};
  const activities = (model && model.activities) || [];
  const charts = stats.charts || null;
  return `${headerHtml(
    'm1 — LLM Wiki Dashboard',
    'A deterministic, read-only view of this wiki. Charts show the live distributions; click a card to list that category, or a timeline row to open it. No network, no clock.',
  )}
<main>${homeToolbar()}${chartsHtml(charts)}${cardsHtml(stats)}${timelineHtml(activities)}
</main>`;
}

// The activity-timeline body: header + a refresh toolbar + just the §7 list (multi-color + clickable).
export function listBodyHTML(model) {
  const activities = (model && model.activities) || [];
  return `${headerHtml(
    'm1 — Activity Timeline',
    'The wiki activity timeline — a deterministic, read-only view rendered from the live wiki. Click a row to open it. No network, no clock.',
  )}
<main>${homeToolbar()}${timelineHtml(activities)}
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

// --- loop #13: the CATEGORY list (spec §17.2/§17.4) ---
// A category drill-down target rendered into the SAME single iframe (client App) AND served
// by `--http /category/<cat>`. Pure: the renderer is the single place that ORDERS items for
// display (so the client and `--http` agree); the data layer's listCategory provides the
// canonical (label-sorted) items, this re-orders by the chosen sort.

const CAT_TITLES = {
  activities: 'Activities', concepts: 'Concepts', sources: 'Sources',
  skills: 'Skills', sprints: 'Sprints',
};

// Pure ordering (spec §17.2). `name` = label ascending; `recency` = `order` descending
// (label asc tiebreak); any other value = the input order (a copy). A PERMUTATION — never
// adds/drops — and deterministic (no Date/Math.random). `order` is the item's content-derived
// recency key (timestamp for activities/sprints; the label otherwise — honest degradation).
export function sortCategoryItems(items, by) {
  const arr = (items || []).slice();
  const byRef = (a, b) => (a.ref < b.ref ? -1 : a.ref > b.ref ? 1 : 0);
  if (by === 'name') {
    arr.sort((a, b) => (a.label < b.label ? -1 : a.label > b.label ? 1 : byRef(a, b)));
  } else if (by === 'recency') {
    arr.sort((a, b) => (a.order > b.order ? -1 : a.order < b.order ? 1
      : a.label < b.label ? -1 : a.label > b.label ? 1 : byRef(a, b)));
  }
  return arr;
}

// The toolbar shared by every category page: Back, the two sort controls (the active one
// marked), a spacer, and Refresh. Each control is BOTH a `data-*` hook (client App drill /
// re-sort / refresh) AND a plain `href` (so the server-rendered `--http` page works with no
// script). Self-contained: every href is relative — no external resource.
function categoryToolbar(category, sort) {
  const c = escapeHtml(category);
  const s = escapeHtml(sort);
  const sortCtl = (key, text) =>
    `<a class="ctl${sort === key ? ' active' : ''}" data-sort="${key}" href="/category/${c}?sort=${key}">${text}</a>`;
  return `<div class="toolbar">
    <a class="ctl" data-back="1" href="/">&#8592; Back</a>
    <span class="sort-label">Sort</span>${sortCtl('name', 'Name')}${sortCtl('recency', 'Recency')}
    <span class="grow"></span>
    <a class="ctl" data-refresh="1" href="/category/${c}?sort=${s}">&#8635; Refresh</a>
  </div>`;
}

// The inner category-list body the CLIENT App injects (spec §17.4). `model` =
// { category, sort, count, items }. Rows are `data-ref` drill targets (click → the item's
// doc). All injected wiki text HTML-escaped; deterministic.
export function categoryBodyHTML(model) {
  const category = (model && model.category) || '';
  const sort = (model && model.sort) || 'recency';
  const items = (model && model.items) || [];
  const count = model && typeof model.count === 'number' ? model.count : items.length;
  const ordered = sortCategoryItems(items, sort);
  const tone = CARD_KEYS.includes(category) ? ` tone-${category}` : '';
  const title = CAT_TITLES[category] || category || 'Category';
  const rows = ordered
    .map(
      (it) => `
          <tr class="row" data-ref="${escapeHtml(it.ref)}">
            <td class="mono"><a class="wikilink" data-ref="${escapeHtml(it.ref)}" href="/doc/${escapeHtml(it.ref)}">${escapeHtml(it.label)}</a></td>
            <td>${escapeHtml(it.title)}</td>
          </tr>`,
    )
    .join('');
  return `<header class="doc-header${tone}">
  ${categoryToolbar(category, sort)}
  <h1>${escapeHtml(title)}</h1>
  <div class="sub">${escapeHtml(count)} item${count === 1 ? '' : 's'} &middot; sorted by ${escapeHtml(sort)}</div>
</header>
<main>
  <table>
    <thead><tr><th>name</th><th>title</th></tr></thead>
    <tbody>${rows}
    </tbody>
  </table>
</main>`;
}

// A category list as a full self-contained document — the `--http /category/<cat>` route
// (spec §17.6) AND the srcdoc of the client App's single iframe (spec §17.5).
export function renderCategoryHTML(model) {
  const category = (model && model.category) || '';
  const title = CAT_TITLES[category] || category || 'Category';
  return documentHTML(`m1 — ${title}`, categoryBodyHTML(model));
}
