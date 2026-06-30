// The m1 activity-timeline — an ext-apps CLIENT App (spec.md §13.2).
//
// Same client bootstrap as dashboard.js (import App -> ontoolresult -> connect ->
// callServerTool -> render into the DOM), but this view needs only the timeline, so it
// calls just `status_list`. The data is fetched live through the App session; nothing is
// baked into the bundle.
import { App } from '@modelcontextprotocol/ext-apps';
import { STYLE_CSS, listBodyHTML } from '../src/render-html.js';

const VERSION = '0.4.0';

const style = document.createElement('style');
style.textContent = STYLE_CSS;
document.head.appendChild(style);

const root = document.getElementById('root') || document.body;
const showState = (msg, isError) => {
  root.innerHTML = `<div class="state${isError ? ' error' : ''}">${msg}</div>`;
};

const app = new App({ name: 'm1-list', version: VERSION });

async function fetchModel() {
  const l = await app.callServerTool({ name: 'status_list', arguments: {} });
  return { activities: ((l && l.structuredContent) || {}).activities || [] };
}

async function refresh() {
  try {
    root.innerHTML = listBodyHTML(await fetchModel());
  } catch (err) {
    showState(`Could not load the timeline: ${err && err.message ? err.message : err}`, true);
  }
}

app.ontoolresult = () => { refresh(); };

showState('Connecting…', false);
try {
  await app.connect();
  await refresh();
} catch (err) {
  showState(`Could not connect to the host: ${err && err.message ? err.message : err}`, true);
}
