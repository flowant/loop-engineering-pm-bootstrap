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
import { computeStats, listActivities, readActivity, buildModel } from './wiki-stats.js';
import { renderDashboardHTML } from './render-html.js';

const SERVER_NAME = 'm1-mcp-app-dashboard';
const SERVER_VERSION = '0.4.0';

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

  // App tool: status_dashboard — the counts (spec §3), with a UI (spec §11.2).
  registerAppTool(
    server,
    'status_dashboard',
    {
      title: 'Wiki status dashboard',
      description:
        'Return deterministic counts about the LLM wiki: activities, concepts, ' +
        'sources, skills, sprints. Read-only; a pure function of the wiki files.',
      inputSchema: {},
      _meta: { ui: { resourceUri: UI_DASHBOARD } },
    },
    async () => {
      const stats = computeStats(WIKI_ROOT);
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

  // Plain tool (no UI): status_item — open one activity by id (spec §8). Path-confined
  // in the data layer; an invalid/unknown id yields an in-band isError.
  server.registerTool(
    'status_item',
    {
      title: 'Open one activity',
      description:
        'Open one activity by id and return its raw markdown (id/title/bytes/lines/content). ' +
        'Read-only and path-confined to wiki/activities/. Unknown/invalid id -> isError.',
      inputSchema: { id: z.string() },
    },
    async ({ id }) => {
      const item = typeof id === 'string' ? readActivity(WIKI_ROOT, id) : null;
      if (!item) {
        return {
          content: [{ type: 'text', text: `No such activity (invalid or unknown id): ${String(id)}` }],
          isError: true,
        };
      }
      // content text is the RAW markdown (spec §8); structuredContent the metadata+body.
      return { content: [{ type: 'text', text: item.content }], structuredContent: item };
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

// --- mode 2: local HTTP view (`--http [port]`, spec §9) ---
// GET /            -> self-contained HTML dashboard
// GET /api/status  -> JSON { stats, activities }  (the model the HTML renders from)
// anything else    -> 404
// Both routes recompute from the wiki files per request; the body is a pure function
// of those files (no clock/random), so two requests return byte-identical output.
function runHttp(argv) {
  const i = argv.indexOf('--http');
  const port = Number((i >= 0 && argv[i + 1]) || process.env.PORT || 8717);
  const server = http.createServer((req, res) => {
    const url = (req.url || '/').split('?')[0];
    if (req.method === 'GET' && url === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(renderDashboardHTML(buildModel(WIKI_ROOT)));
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
