// The m1 activity-timeline — an interactive ext-apps CLIENT App (spec.md §13.2/§15.5).
//
// Same thin shape as dashboard.js, but the timeline view needs only the activity list, so
// it calls just `status_list`. The shared client runtime injects the CSS, connects the App
// session, renders the multi-color timeline, and wires drill-down into the single iframe.
import { App } from '@modelcontextprotocol/ext-apps';
import { listBodyHTML } from '../src/render-html.js';
import { mountViewer } from './client-runtime.js';

const app = new App({ name: 'm1-list', version: '0.6.0' });

async function fetchModel(a) {
  const l = await a.callServerTool({ name: 'status_list', arguments: {} });
  return { activities: ((l && l.structuredContent) || {}).activities || [] };
}

await mountViewer({ app, fetchModel, homeBody: listBodyHTML });
