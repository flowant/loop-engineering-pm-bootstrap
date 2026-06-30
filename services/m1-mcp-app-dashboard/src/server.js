#!/usr/bin/env node
// Minimal MCP server with two run modes (see wiki/projects/m1-mcp-app-dashboard/spec.md):
//   - default: newline-delimited JSON-RPC 2.0 over stdin/stdout (the MCP transport),
//     exposing three tools — status_dashboard, status_list, status_item;
//   - `--http [port]`: a local HTTP view (GET / self-contained HTML, GET /api/status
//     JSON) so the wiki can be eyeballed in a browser.
// Both modes are backed by the SAME pure read-only data layer in wiki-stats.js.
// Dependency-free (only node:* builtins).

import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeStats, listActivities, readActivity, buildModel } from './wiki-stats.js';
import { renderDashboardHTML } from './render.js';

const SERVER_NAME = 'm1-mcp-app-dashboard';
const SERVER_VERSION = '0.1.0';
const PROTOCOL_VERSION = '2025-06-18';

// Wiki root: WIKI_ROOT env override, else ../../../wiki relative to this file
// (services/m1-mcp-app-dashboard/src/server.js -> repo wiki/).
const here = path.dirname(fileURLToPath(import.meta.url));
const WIKI_ROOT = process.env.WIKI_ROOT
  ? path.resolve(process.env.WIKI_ROOT)
  : path.resolve(here, '../../../wiki');

const EMPTY_INPUT = { type: 'object', properties: {}, additionalProperties: false };

const DASHBOARD_TOOL = {
  name: 'status_dashboard',
  description:
    'Return deterministic counts about the LLM wiki: activities, concepts, ' +
    'sources, skills, sprints. Read-only; a pure function of the wiki files.',
  inputSchema: EMPTY_INPUT,
  outputSchema: {
    type: 'object',
    properties: {
      activities: { type: 'integer' },
      concepts: { type: 'integer' },
      sources: { type: 'integer' },
      skills: { type: 'integer' },
      sprints: { type: 'integer' },
    },
    required: ['activities', 'concepts', 'sources', 'skills', 'sprints'],
    additionalProperties: false,
  },
};

const LIST_TOOL = {
  name: 'status_list',
  description:
    'List the wiki activity timeline (every activity file as id/date/time/slug/title, ' +
    'oldest first). Read-only; count === status_dashboard.activities.',
  inputSchema: EMPTY_INPUT,
  outputSchema: {
    type: 'object',
    properties: {
      count: { type: 'integer' },
      activities: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            date: { type: 'string' },
            time: { type: 'string' },
            slug: { type: 'string' },
            title: { type: 'string' },
          },
          required: ['id', 'date', 'time', 'slug', 'title'],
          additionalProperties: false,
        },
      },
    },
    required: ['count', 'activities'],
    additionalProperties: false,
  },
};

const ITEM_TOOL = {
  name: 'status_item',
  description:
    'Open one activity by id and return its raw markdown (id/title/bytes/lines/content). ' +
    'Read-only and path-confined to wiki/activities/. Unknown/invalid id -> isError.',
  inputSchema: {
    type: 'object',
    properties: { id: { type: 'string' } },
    required: ['id'],
    additionalProperties: false,
  },
  outputSchema: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      title: { type: 'string' },
      bytes: { type: 'integer' },
      lines: { type: 'integer' },
      content: { type: 'string' },
    },
    required: ['id', 'title', 'bytes', 'lines', 'content'],
    additionalProperties: false,
  },
};

const TOOLS = [DASHBOARD_TOOL, LIST_TOOL, ITEM_TOOL];

// Dispatch a tools/call. Returns a normal MCP tool result. Errors are reported in-band
// with isError:true (MCP convention), not as protocol-level JSON-RPC errors.
function callTool(name, args) {
  switch (name) {
    case 'status_dashboard': {
      const stats = computeStats(WIKI_ROOT);
      return { content: [{ type: 'text', text: JSON.stringify(stats, null, 2) }], structuredContent: stats };
    }
    case 'status_list': {
      const activities = listActivities(WIKI_ROOT);
      const out = { count: activities.length, activities };
      return { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], structuredContent: out };
    }
    case 'status_item': {
      const id = args && args.id;
      const item = typeof id === 'string' ? readActivity(WIKI_ROOT, id) : null;
      if (!item) {
        return {
          content: [{ type: 'text', text: `No such activity (invalid or unknown id): ${String(id)}` }],
          isError: true,
        };
      }
      // content text is the RAW markdown (spec §8), structuredContent the metadata+body.
      return { content: [{ type: 'text', text: item.content }], structuredContent: item };
    }
    default:
      return { content: [{ type: 'text', text: `Unknown tool: ${String(name)}` }], isError: true };
  }
}

const ok = (id, result) => ({ jsonrpc: '2.0', id, result });
const fail = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });

function handle(msg) {
  const isNotification = msg.id === undefined || msg.id === null;
  const { id, method, params } = msg;

  switch (method) {
    case 'initialize':
      return ok(id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
      });

    case 'notifications/initialized':
      return null; // notification: no response

    case 'tools/list':
      return ok(id, { tools: TOOLS });

    case 'tools/call':
      return ok(id, callTool(params && params.name, (params && params.arguments) || {}));

    default:
      if (isNotification) return null; // ignore unknown notifications silently
      return fail(id, -32601, `Method not found: ${String(method)}`);
  }
}

function write(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
}

// --- mode 1: stdio newline-delimited JSON-RPC (the MCP transport) ---
function runStdio() {
  let buffer = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    buffer += chunk;
    let nl;
    while ((nl = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line) continue;
      let msg;
      try {
        msg = JSON.parse(line);
      } catch {
        write(fail(null, -32700, 'Parse error'));
        continue;
      }
      const response = handle(msg);
      if (response) write(response);
    }
  });
  process.stdin.on('end', () => process.exit(0));
}

// --- mode 2: local HTTP view (`--http [port]`) ---
// GET /            -> self-contained HTML dashboard (spec §9)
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
else runStdio();
