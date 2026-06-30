#!/usr/bin/env node
// Minimal stdio MCP server: newline-delimited JSON-RPC 2.0 over stdin/stdout.
// Exposes one tool, status_dashboard, backed by the pure read-only data layer in
// wiki-stats.js. Dependency-free. See wiki/projects/m1-mcp-app-dashboard/spec.md.

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeStats } from './wiki-stats.js';

const SERVER_NAME = 'm1-mcp-app-dashboard';
const SERVER_VERSION = '0.1.0';
const PROTOCOL_VERSION = '2025-06-18';

// Wiki root: WIKI_ROOT env override, else ../../../wiki relative to this file
// (services/m1-mcp-app-dashboard/src/server.js -> repo wiki/).
const here = path.dirname(fileURLToPath(import.meta.url));
const WIKI_ROOT = process.env.WIKI_ROOT
  ? path.resolve(process.env.WIKI_ROOT)
  : path.resolve(here, '../../../wiki');

const TOOL = {
  name: 'status_dashboard',
  description:
    'Return deterministic counts about the LLM wiki: activities, concepts, ' +
    'sources, skills, sprints. Read-only; a pure function of the wiki files.',
  inputSchema: { type: 'object', properties: {}, additionalProperties: false },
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
      return ok(id, { tools: [TOOL] });

    case 'tools/call': {
      const name = params && params.name;
      if (name !== TOOL.name) {
        // Unknown tool: report as an in-band execution error (MCP convention).
        return ok(id, {
          content: [{ type: 'text', text: `Unknown tool: ${String(name)}` }],
          isError: true,
        });
      }
      const stats = computeStats(WIKI_ROOT);
      return ok(id, {
        content: [{ type: 'text', text: JSON.stringify(stats, null, 2) }],
        structuredContent: stats,
      });
    }

    default:
      if (isNotification) return null; // ignore unknown notifications silently
      return fail(id, -32601, `Method not found: ${String(method)}`);
  }
}

function write(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
}

// --- stdio framing: exactly one JSON-RPC message per line ---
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
