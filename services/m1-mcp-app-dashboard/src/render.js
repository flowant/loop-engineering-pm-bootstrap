// Pure HTML renderer for the m1 dashboard --http view (spec.md §9).
//
// renderDashboardHTML(model) is a PURE function of its argument:
//   - no node:fs, no Date, no Math.random, no network;
//   - the output is FULLY SELF-CONTAINED — inline CSS only, with NO <script src>,
//     NO <link href>, and NO http(s):// resource URL — so the page renders with no
//     network (spec.md §9 self-contained guarantee);
//   - all injected wiki text (e.g. activity titles, which may contain < & ") is
//     HTML-escaped before interpolation.
// Determinism follows: two renders of the same model are byte-identical.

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

export function renderDashboardHTML(model) {
  const stats = (model && model.stats) || {};
  const activities = (model && model.activities) || [];

  const cards = CARD_KEYS.map(
    (k) => `
        <div class="card">
          <div class="num">${escapeHtml(stats[k] ?? 0)}</div>
          <div class="lbl">${escapeHtml(k)}</div>
        </div>`,
  ).join('');

  // Newest first for the view; the data layer keeps ascending, so reverse a copy.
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

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>m1 — LLM Wiki Dashboard</title>
<style>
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
</style>
</head>
<body>
<header>
  <h1>m1 — LLM Wiki Dashboard</h1>
  <div class="sub">A deterministic, read-only view of this wiki — the counts and the activity timeline. No network, no clock.</div>
</header>
<main>
  <div class="cards">${cards}
  </div>
  <h2>Activity timeline (${escapeHtml(activities.length)}, newest first)</h2>
  <table>
    <thead><tr><th>when</th><th>id</th><th>title</th></tr></thead>
    <tbody>${rows}
    </tbody>
  </table>
</main>
</body>
</html>
`;
}
