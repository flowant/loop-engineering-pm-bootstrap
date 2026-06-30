// The m1 dashboard — an ext-apps CLIENT App (spec.md §13.2).
//
// This is NOT static HTML: a host renders an ext-apps UI resource by opening an App
// SESSION with a client App running inside it. So this module:
//   1. imports the ext-apps App runtime,
//   2. registers `ontoolresult` BEFORE connecting (so a host-pushed result re-renders),
//   3. `connect()`s — the `ui/initialize` handshake that makes the host open the session,
//   4. fetches the model from the server tools at runtime via `callServerTool`, and
//   5. renders into the DOM with the SAME pure renderer the server's --http view uses.
// The wiki data is fetched live through the session — nothing is baked into the bundle.
import { App } from '@modelcontextprotocol/ext-apps';
import { STYLE_CSS, dashboardBodyHTML } from '../src/render-html.js';

const VERSION = '0.4.0';

// Inject the shared stylesheet once. The CSS lives in THIS single bundled file (it is a
// string in render-html.js, inlined by vite-plugin-singlefile) — never an external sheet.
const style = document.createElement('style');
style.textContent = STYLE_CSS;
document.head.appendChild(style);

const root = document.getElementById('root') || document.body;
const showState = (msg, isError) => {
  root.innerHTML = `<div class="state${isError ? ' error' : ''}">${msg}</div>`;
};

const app = new App({ name: 'm1-dashboard', version: VERSION });

// The dashboard view needs BOTH the counts (status_dashboard) and the timeline
// (status_list), so it calls both server tools and assembles the { stats, activities }
// model render-html.js expects.
async function fetchModel() {
  const d = await app.callServerTool({ name: 'status_dashboard', arguments: {} });
  const l = await app.callServerTool({ name: 'status_list', arguments: {} });
  return {
    stats: (d && d.structuredContent) || {},
    activities: ((l && l.structuredContent) || {}).activities || [],
  };
}

async function refresh() {
  try {
    root.innerHTML = dashboardBodyHTML(await fetchModel());
  } catch (err) {
    showState(`Could not load the dashboard: ${err && err.message ? err.message : err}`, true);
  }
}

// Re-render whenever the host pushes a tool result (e.g. the tool that opened this App).
app.ontoolresult = () => { refresh(); };

showState('Connecting…', false);
try {
  await app.connect();
  await refresh();
} catch (err) {
  showState(`Could not connect to the host: ${err && err.message ? err.message : err}`, true);
}
