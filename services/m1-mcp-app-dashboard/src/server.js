#!/usr/bin/env node
// m1 MCP server with two run modes (see wiki/projects/m1-mcp-app-dashboard/spec.md):
//   - default: an ext-apps MCP App server over newline-delimited JSON-RPC 2.0 on
//     stdin/stdout, built on @modelcontextprotocol/sdk (McpServer + StdioServerTransport)
//     + @modelcontextprotocol/ext-apps. It exposes three tools — status_dashboard /
//     status_list (App tools with a UI), status_item (plain) — and two App UI resources
//     (spec §11);
//   - `--http [port]`: a local HTTP view (GET / self-contained HTML, GET /api/status
//     JSON) so the wiki can be eyeballed in a plain browser (spec §9).
// Both modes are backed by the SAME pure read-only data layer (wiki-stats.js) and the
// SAME pure renderers (render.js). The data layer takes no dependency; only the stdio
// MCP transport does (the App contract is the SDK's job, not hand-rolled).

import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { registerAppTool, registerAppResource, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import { computeStats, listActivities, readActivity, buildModel } from './wiki-stats.js';
import { renderDashboardHTML, renderListHTML } from './render-html.js';

const SERVER_NAME = 'm1-mcp-app-dashboard';
const SERVER_VERSION = '0.3.0';

// Wiki root: WIKI_ROOT env override, else ../../../wiki relative to this file
// (services/m1-mcp-app-dashboard/src/server.js -> repo wiki/).
const here = path.dirname(fileURLToPath(import.meta.url));
const WIKI_ROOT = process.env.WIKI_ROOT
  ? path.resolve(process.env.WIKI_ROOT)
  : path.resolve(here, '../../../wiki');

// The two UI resource URIs the App tools point at (spec §11.2/§11.3).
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

  // App resource: the dashboard UI (spec §11.3). Rendered from the LIVE wiki at read
  // time; self-contained (inline CSS, no external resource), so no CSP allowlist needed.
  // Byte-identical to the `--http` GET / body (same renderer over the same model).
  registerAppResource(
    server,
    'm1 — Wiki Dashboard',
    UI_DASHBOARD,
    { description: 'Self-contained dashboard UI: the five counts + the activity timeline, rendered from the live wiki.' },
    async () => ({
      contents: [{ uri: UI_DASHBOARD, mimeType: RESOURCE_MIME_TYPE, text: renderDashboardHTML(buildModel(WIKI_ROOT)) }],
    }),
  );

  // App resource: the activity-timeline UI (spec §11.3).
  registerAppResource(
    server,
    'm1 — Activity Timeline',
    UI_LIST,
    { description: 'Self-contained activity-timeline UI, rendered from the live wiki.' },
    async () => ({
      contents: [{ uri: UI_LIST, mimeType: RESOURCE_MIME_TYPE, text: renderListHTML(buildModel(WIKI_ROOT)) }],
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
