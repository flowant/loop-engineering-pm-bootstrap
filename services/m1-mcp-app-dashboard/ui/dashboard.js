// The m1 dashboard — an interactive ext-apps CLIENT App (spec.md §13.2/§15.5).
//
// Thin entry: construct the App, define how to fetch the dashboard model from the server
// tools, and hand both to the shared client runtime (which injects the CSS, connects the
// App session, renders the multi-color home view, and wires drill-down into the single
// iframe with a home<->item back-stack). The wiki data is fetched live through the session
// — nothing is baked into the bundle.
import { App } from '@modelcontextprotocol/ext-apps';
import { dashboardBodyHTML } from '../src/render-html.js';
import { mountViewer } from './client-runtime.js';

const app = new App({ name: 'm1-dashboard', version: '0.6.0' });

// The dashboard view needs BOTH the counts (status_dashboard) and the timeline
// (status_list), so it calls both server tools and assembles the { stats, activities } model.
async function fetchModel(a) {
  const d = await a.callServerTool({ name: 'status_dashboard', arguments: {} });
  const l = await a.callServerTool({ name: 'status_list', arguments: {} });
  return {
    stats: (d && d.structuredContent) || {},
    activities: ((l && l.structuredContent) || {}).activities || [],
  };
}

await mountViewer({ app, fetchModel, homeBody: dashboardBodyHTML });
