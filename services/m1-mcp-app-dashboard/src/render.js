// Pure HTML renderers for the m1 dashboard (spec.md §9 `--http` view, §11.3 App resources).
//
// renderDashboardHTML(model) and renderListHTML(model) are PURE functions of their
// argument:
//   - no node:fs, no Date, no Math.random, no network;
//   - the output is FULLY SELF-CONTAINED — inline CSS only, with NO <script src>,
//     NO <link href>, and NO http(s):// resource URL — so the page renders with no
//     network and needs no CSP domain allowlist (spec.md §9 / §11.3 self-contained
//     guarantee);
//   - all injected wiki text (e.g. activity titles, which may contain < & ") is
//     HTML-escaped before interpolation.
// Determinism follows: two renders of the same model are byte-identical. Both renderers
// share one page shell + one <style> so the two UI resources stay visually consistent
// and there is a single self-contained surface to reason about.

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// The five count cards, in the spec.md §3.1 key order.
const CARD_KEYS = ['activities', 'concepts', 'sources', 'skills', 'sprints'];

// One inline stylesheet, shared by every page this module renders. Self-contained:
// system fonts only, no url(), no @import — nothing leaves the document.
const STYLE = `<style>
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
  @media (max-width: 640px) { .cards { grid-template-columns: repeat(2, 1fr); } }
</style>`;

// The self-contained page shell. `title`/`subtitle` are escaped; `mainHtml` is the
// already-built inner markup. Pure: no fs/Date/random, no external resource.
function page(title, subtitle, mainHtml) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
${STYLE}
</head>
<body>
<header>
  <h1>${escapeHtml(title)}</h1>
  <div class="sub">${escapeHtml(subtitle)}</div>
</header>
<main>${mainHtml}
</main>
</body>
</html>
`;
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

// The dashboard UI: the five counts + the activity timeline. Used by the `--http`
// `GET /` view (spec §9) AND the `ui://m1-dashboard/status_dashboard.html` App
// resource (spec §11.3) — the same bytes on both surfaces.
export function renderDashboardHTML(model) {
  const stats = (model && model.stats) || {};
  const activities = (model && model.activities) || [];
  return page(
    'm1 — LLM Wiki Dashboard',
    'A deterministic, read-only view of this wiki — the counts and the activity timeline. No network, no clock.',
    `${cardsHtml(stats)}${timelineHtml(activities)}`,
  );
}

// The activity-timeline UI: just the §7 list, a focused view for the
// `ui://m1-dashboard/status_list.html` App resource (spec §11.3).
export function renderListHTML(model) {
  const activities = (model && model.activities) || [];
  return page(
    'm1 — Activity Timeline',
    'The wiki activity timeline — a deterministic, read-only view rendered from the live wiki. No network, no clock.',
    timelineHtml(activities),
  );
}
