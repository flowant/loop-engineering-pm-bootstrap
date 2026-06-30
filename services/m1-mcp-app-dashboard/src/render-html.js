// Pure HTML renderers for the m1 dashboard — shared by BOTH surfaces:
//   - the server's `--http` view (spec.md §9) renders the FULL document
//     (`renderDashboardHTML` / `renderListHTML`) server-side;
//   - the bundled client App (spec.md §13) renders the INNER body
//     (`dashboardBodyHTML` / `listBodyHTML`) into `document.body` in the browser,
//     after fetching the model from the server tools over the App session.
//
// This module is a PURE function of its argument and is **browser-bundlable**:
//   - NO `node:fs`, NO `Date`, NO `Math.random`, NO network — so it bundles into the
//     client App with `vite-plugin-singlefile` and runs identically in node and the browser;
//   - every injected wiki value (titles, ids — which may contain `<`, `&`, `"`) is
//     HTML-escaped before interpolation;
//   - two renders of the same model are byte-identical.
// `STYLE_CSS` is the single source of truth for the styling: the `--http` document inlines
// it in a `<style>`, and the client App injects it into a `<style>` element at runtime — so
// the styling is always in the single served file, never external.

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// The five count cards, in the spec.md §3.1 key order.
const CARD_KEYS = ['activities', 'concepts', 'sources', 'skills', 'sprints'];

// The raw CSS (single source of truth). Self-contained: system fonts only, no url(),
// no @import — nothing leaves the document. Exported so the client App can inject it
// into a <style> element (spec §13.2) and the --http document can inline it (§13.5).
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
          padding: 16px; text-align: center; }
  .num { font-size: 30px; font-weight: 700; }
  .lbl { color: #9aa3b2; font-size: 12px; text-transform: uppercase; letter-spacing: .04em; }
  h2 { font-size: 14px; color: #9aa3b2; text-transform: uppercase; letter-spacing: .04em;
       margin: 28px 0 10px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #20242c; vertical-align: top; }
  th { color: #9aa3b2; font-size: 12px; text-transform: uppercase; }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #b9c2d0; white-space: nowrap; }
  .state { color: #9aa3b2; padding: 24px; }
  .state.error { color: #ff8f8f; }
  @media (max-width: 640px) { .cards { grid-template-columns: repeat(2, 1fr); } }
`;

// The page header (escaped). Shared by both body builders.
function headerHtml(title, subtitle) {
  return `<header>
  <h1>${escapeHtml(title)}</h1>
  <div class="sub">${escapeHtml(subtitle)}</div>
</header>`;
}

// The five count cards (spec.md §3.1), as a `.cards` grid.
function cardsHtml(stats) {
  const cards = CARD_KEYS.map(
    (k) => `
        <div class="card">
          <div class="num">${escapeHtml(stats[k] ?? 0)}</div>
          <div class="lbl">${escapeHtml(k)}</div>
        </div>`,
  ).join('');
  return `
  <div class="cards">${cards}
  </div>`;
}

// The activity timeline (spec.md §7), newest first, as a heading + table. The data
// layer keeps ascending order, so reverse a copy for the view.
function timelineHtml(activities) {
  const rows = activities
    .slice()
    .reverse()
    .map(
      (a) => `
          <tr>
            <td class="mono">${escapeHtml(a.date)} ${escapeHtml(a.time)}</td>
            <td class="mono">${escapeHtml(a.id)}</td>
            <td>${escapeHtml(a.title)}</td>
          </tr>`,
    )
    .join('');
  return `
  <h2>Activity timeline (${escapeHtml(activities.length)}, newest first)</h2>
  <table>
    <thead><tr><th>when</th><th>id</th><th>title</th></tr></thead>
    <tbody>${rows}
    </tbody>
  </table>`;
}

// --- inner-body builders (spec §13.2): the markup the CLIENT App injects into <body> ---

// The dashboard body: header + the five counts + the activity timeline.
export function dashboardBodyHTML(model) {
  const stats = (model && model.stats) || {};
  const activities = (model && model.activities) || [];
  return `${headerHtml(
    'm1 — LLM Wiki Dashboard',
    'A deterministic, read-only view of this wiki — the counts and the activity timeline. No network, no clock.',
  )}
<main>${cardsHtml(stats)}${timelineHtml(activities)}
</main>`;
}

// The activity-timeline body: header + just the §7 list.
export function listBodyHTML(model) {
  const activities = (model && model.activities) || [];
  return `${headerHtml(
    'm1 — Activity Timeline',
    'The wiki activity timeline — a deterministic, read-only view rendered from the live wiki. No network, no clock.',
  )}
<main>${timelineHtml(activities)}
</main>`;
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
