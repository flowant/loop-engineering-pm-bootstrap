#!/usr/bin/env node
// m1 MCP server with two run modes (see wiki/projects/m1-mcp-app-dashboard/spec.md):
//   - default: an ext-apps MCP App server over newline-delimited JSON-RPC 2.0 on
//     stdin/stdout, built on @modelcontextprotocol/sdk (McpServer + StdioServerTransport)
//     + @modelcontextprotocol/ext-apps. It exposes three tools — status_dashboard /
//     status_list (App tools with a UI), status_item (plain) — and two App UI resources.
//     Each UI resource is a BUNDLED ext-apps CLIENT App (dist/<app>.html, built by
//     `npm run build`), NOT server-rendered HTML: the host opens an App session, the
//     client App connect()s + fetches the data via the tools, and renders (spec §13);
//   - `--http [port]`: a local HTTP view (GET / self-contained server-rendered HTML,
//     GET /api/status JSON) so the wiki can be eyeballed in a plain browser (spec §9) —
//     a plain browser has no MCP host to connect() to, so this view stays server-rendered.
// Both modes are backed by the SAME pure read-only data layer (wiki-stats.js); the --http
// view and the client App share the SAME pure renderer (render-html.js). The data layer
// takes no dependency; only the stdio MCP transport (the SDK) and the build step (vite) do.

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { registerAppTool, registerAppResource, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import { computeDashboard, listActivities, readActivity, buildModel, getDoc, listCategory } from './wiki-stats.js';
import { renderDashboardHTML, renderDocHTML, renderCategoryHTML } from './render-html.js';

const SERVER_NAME = 'm1-mcp-app-dashboard';
const SERVER_VERSION = '0.7.0';

// Wiki root: WIKI_ROOT env override, else ../../../wiki relative to this file
// (services/m1-mcp-app-dashboard/src/server.js -> repo wiki/).
const here = path.dirname(fileURLToPath(import.meta.url));
const WIKI_ROOT = process.env.WIKI_ROOT
  ? path.resolve(process.env.WIKI_ROOT)
  : path.resolve(here, '../../../wiki');

// The bundled client Apps live at services/m1-mcp-app-dashboard/dist/<app>.html (built by
// `npm run build`; gitignored — spec §13.3). Read the bundle for an App resource; a clear
// error if the build has not been run.
const DIST = path.resolve(here, '../dist');
function readBundle(app) {
  const file = path.join(DIST, `${app}.html`);
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    throw new Error(`UI bundle not built: ${file} — run \`npm run build\` first (spec §13.3).`);
  }
}

// The two UI resource URIs the App tools point at (spec §11.2/§13). Each maps to a bundled
// client App in dist/.
const UI_DASHBOARD = 'ui://m1-dashboard/status_dashboard.html';
const UI_LIST = 'ui://m1-dashboard/status_list.html';

// Build the MCP server: three tools (two App tools + one plain) + two App resources.
// Every tool/resource handler is a read of the PURE data layer over the live wiki, so
// the server adds no non-determinism of its own.
function buildMcpServer() {
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });

  // App tool: status_dashboard — the counts (spec §3) PLUS the three chart aggregates
  // (spec §19.3), with a UI (spec §11.2). The payload is computeDashboard: the five counts
  // at the top level (unchanged) + a `charts` key { sprintStatus, activitiesByDay, opCounts }.
  registerAppTool(
    server,
    'status_dashboard',
    {
      title: 'Wiki status dashboard',
      description:
        'Return deterministic counts about the LLM wiki (activities, concepts, sources, ' +
        'skills, sprints) plus three chart aggregates (sprint-status split, activities per ' +
        'day, op distribution). Read-only; a pure function of the wiki files.',
      inputSchema: {},
      _meta: { ui: { resourceUri: UI_DASHBOARD } },
    },
    async () => {
      const stats = computeDashboard(WIKI_ROOT);
      return { content: [{ type: 'text', text: JSON.stringify(stats, null, 2) }], structuredContent: stats };
    },
  );

  // App tool: status_list — the activity timeline as a list (spec §7), with a UI.
  registerAppTool(
    server,
    'status_list',
    {
      title: 'Wiki activity timeline',
      description:
        'List the wiki activity timeline (every activity file as id/date/time/slug/title, ' +
        'oldest first). Read-only; count === status_dashboard.activities.',
      inputSchema: {},
      _meta: { ui: { resourceUri: UI_LIST } },
    },
    async () => {
      const activities = listActivities(WIKI_ROOT);
      const out = { count: activities.length, activities };
      return { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], structuredContent: out };
    },
  );

  // Plain tool (no UI): status_item — open ONE wiki doc and return its raw markdown
  // (spec §8 generalized by §15.2). Resolve by `ref` (any wiki doc, getDoc) or the legacy
  // `id` (an activity, readActivity — UNCHANGED). Path-confined in the data layer; an
  // invalid/unknown id/ref (or neither given) yields an in-band isError.
  server.registerTool(
    'status_item',
    {
      title: 'Open one wiki doc',
      description:
        'Open one wiki doc by `ref` (a wiki path with the .md omitted, e.g. concepts/llm-wiki, ' +
        'skills/lint, activities/<id>) or the legacy `id` (an activity), returning its raw ' +
        'markdown (ref/path/stem/title/bytes/lines/content). Read-only and path-confined to ' +
        'wiki/. Unknown/invalid id/ref -> isError.',
      inputSchema: { id: z.string().optional(), ref: z.string().optional() },
    },
    async ({ id, ref }) => {
      let item = null;
      if (typeof ref === 'string' && ref.length) item = getDoc(WIKI_ROOT, ref);
      else if (typeof id === 'string' && id.length) item = readActivity(WIKI_ROOT, id);
      if (!item) {
        return {
          content: [
            { type: 'text', text: `No such document (invalid or unknown id/ref): ${String(ref ?? id)}` },
          ],
          isError: true,
        };
      }
      // content text is the RAW markdown (spec §8); structuredContent the metadata+body.
      return { content: [{ type: 'text', text: item.content }], structuredContent: item };
    },
  );

  // Plain tool (no UI): status_category — list ONE category's items (spec §17.3). A SECOND
  // view of what status_dashboard counts (listCategory), so count === items.length ===
  // status_dashboard.<category>. The category VIEW is rendered client-side into the shared
  // iframe (renderCategoryHTML), so this tool has no _meta.ui. Unknown category -> in-band
  // isError. Read-only.
  server.registerTool(
    'status_category',
    {
      title: 'List one wiki category',
      description:
        'List one category of the wiki (activities | concepts | sources | skills | sprints) ' +
        'as items (ref/label/title/order), each openable via status_item. Read-only; a second ' +
        'view of status_dashboard\'s counts (count === items.length). Unknown category -> isError.',
      inputSchema: { category: z.string() },
    },
    async ({ category }) => {
      const items = listCategory(WIKI_ROOT, category);
      if (!items) {
        return {
          content: [{ type: 'text', text: `No such category: ${String(category)} (expected one of activities|concepts|sources|skills|sprints).` }],
          isError: true,
        };
      }
      const out = { category, count: items.length, items };
      return { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], structuredContent: out };
    },
  );

  // App resource: the dashboard UI (spec §13.4) — the BUNDLED ext-apps client App
  // (dist/dashboard.html). Self-contained (one inline module script, inline CSS, no
  // external resource → no CSP allowlist needed). It carries NO baked-in wiki data: the
  // client App connect()s an App session and fetches the counts/timeline via the tools.
  registerAppResource(
    server,
    'm1 — Wiki Dashboard',
    UI_DASHBOARD,
    { description: 'Bundled ext-apps client App: connects an App session and renders the five counts + the activity timeline, fetched live from the tools.' },
    async () => ({
      contents: [{ uri: UI_DASHBOARD, mimeType: RESOURCE_MIME_TYPE, text: readBundle('dashboard') }],
    }),
  );

  // App resource: the activity-timeline UI (spec §13.4) — the bundled client App
  // (dist/list.html).
  registerAppResource(
    server,
    'm1 — Activity Timeline',
    UI_LIST,
    { description: 'Bundled ext-apps client App: connects an App session and renders the activity timeline, fetched live from the tools.' },
    async () => ({
      contents: [{ uri: UI_LIST, mimeType: RESOURCE_MIME_TYPE, text: readBundle('list') }],
    }),
  );

  return server;
}

// --- mode 1: stdio MCP (the ext-apps App transport) ---
async function runStdio() {
  const server = buildMcpServer();
  await server.connect(new StdioServerTransport());
}

// --- mode 2: local HTTP view (`--http [port]`, spec §9/§15.6/§17.6) ---
// GET /                       -> self-contained HTML dashboard (server-rendered; three SVG
//                                charts + clickable cards + the timeline)
// GET /category/<cat>?sort=   -> self-contained HTML list of one category (status_category's
//                                items, ordered by ?sort=name|recency, default recency);
//                                unknown category -> 404
// GET /doc/<ref>              -> self-contained server-rendered HTML of one wiki doc (md-render +
//                                mermaid-svg over the confined getDoc); unknown/invalid ref -> 404
// GET /api/status             -> JSON { stats, activities }  (the model the HTML renders from)
// anything else               -> 404
// Every route recomputes from the wiki files per request; the body is a pure function
// of those files (no clock/random), so two requests return byte-identical output.
function runHttp(argv) {
  const i = argv.indexOf('--http');
  const port = Number((i >= 0 && argv[i + 1]) || process.env.PORT || 8717);
  const server = http.createServer((req, res) => {
    const reqUrl = req.url || '/';
    const url = reqUrl.split('?')[0];
    if (req.method === 'GET' && url === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(renderDashboardHTML(buildModel(WIKI_ROOT)));
    } else if (req.method === 'GET' && url.startsWith('/category/')) {
      // The category is the path segment after /category/ (decoded). listCategory confines
      // it to the five known categories; anything else -> 404. ?sort= picks the display
      // order (server-rendered here; the client App re-sorts the held items with no refetch).
      let category = '';
      try { category = decodeURIComponent(url.slice('/category/'.length)); } catch { category = ''; }
      const items = listCategory(WIKI_ROOT, category);
      if (!items) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        res.end('Not found\n');
        return;
      }
      const sort = new URLSearchParams(reqUrl.split('?')[1] || '').get('sort') || 'recency';
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(renderCategoryHTML({ category, sort, count: items.length, items }));
    } else if (req.method === 'GET' && url.startsWith('/doc/')) {
      // The ref is the URL path after /doc/ (decoded; slashes kept). getDoc confines it;
      // a missing/invalid ref -> 404. Self-contained by RESOURCE REFERENCE (the rendered
      // doc MAY carry external hyperlink hrefs, by design — spec §15.6).
      let ref = '';
      try { ref = decodeURIComponent(url.slice('/doc/'.length)); } catch { ref = ''; }
      const doc = getDoc(WIKI_ROOT, ref);
      if (!doc) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        res.end('Not found\n');
        return;
      }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(renderDocHTML(doc));
    } else if (req.method === 'GET' && url === '/api/status') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(buildModel(WIKI_ROOT), null, 2));
    } else {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Not found\n');
    }
  });
  server.listen(port, '127.0.0.1', () => {
    // Startup log on stdout (process output, NOT page output) so a client knows the
    // bound port — report the actual port so `--http 0` (ephemeral) also works.
    process.stdout.write(`m1-http listening on ${server.address().port}\n`);
  });
}

// --- entry: pick the mode from argv ---
const argv = process.argv.slice(2);
if (argv.includes('--http')) runHttp(argv);
else runStdio().catch((err) => { process.stderr.write(`fatal: ${err && err.stack ? err.stack : err}\n`); process.exit(1); });
