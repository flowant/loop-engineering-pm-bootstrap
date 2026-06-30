// Smoke test for the status_dashboard MCP server (spec.md §5 verify_command).
//
// It exercises the server over REAL JSON-RPC on stdio (a spawned child process),
// and asserts its output against an INDEPENDENT re-count of the wiki computed a
// DIFFERENT way (shell find/ls|grep|wc), so a bug in wiki-stats.js is actually
// caught rather than mirrored. It never hard-codes an expected number, so it stays
// correct as the wiki grows. Prints an honest `smoke PASS N/N` and exits non-zero
// on any failure.

import { spawn, execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const serviceDir = path.resolve(here, '..');         // services/m1-mcp-app-dashboard
const repoRoot = path.resolve(serviceDir, '../..');  // repo root
const wikiRoot = path.join(repoRoot, 'wiki');

// ---- tiny assert harness ----
let passed = 0;
let total = 0;
function check(label, cond) {
  total += 1;
  if (cond) { passed += 1; console.log(`PASS  ${label}`); }
  else { console.log(`FAIL  ${label}`); }
}

// ---- independent ground truth (shell — a different code path than wiki-stats.js) ----
const sh = (cmd) => execSync(cmd, { cwd: repoRoot, encoding: 'utf8' }).trim();
const n = (cmd) => parseInt(sh(cmd), 10);
const truth = {
  activities: n(`ls -1 wiki/activities | grep -E '^[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{6}-.+\\.md$' | wc -l`),
  concepts: n(`find wiki/concepts -maxdepth 1 -type f -name '*.md' | wc -l`),
  sources: n(`find wiki/sources -maxdepth 1 -type f -name '*.md' | wc -l`),
  skills: n(`find wiki/skills -name SKILL.md | wc -l`),
  sprints: n(`find wiki -name sprint.md | wc -l`),
};

// ---- JSON-RPC client over the spawned server ----
function startServer() {
  const child = spawn('node', ['src/server.js'], {
    cwd: serviceDir,
    env: { ...process.env, WIKI_ROOT: wikiRoot },
    stdio: ['pipe', 'pipe', 'inherit'],
  });
  const pending = new Map();
  let buf = '';
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch { continue; }
      if (msg.id != null && pending.has(msg.id)) {
        pending.get(msg.id)(msg);
        pending.delete(msg.id);
      }
    }
  });
  let nextId = 1;
  const request = (method, params) => {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`timeout: ${method}`)), 5000);
      pending.set(id, (m) => { clearTimeout(timer); resolve(m); });
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
  };
  const notify = (method, params) =>
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params }) + '\n');
  return { child, request, notify };
}

const srv = startServer();
try {
  // 1. initialize
  const init = await srv.request('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'smoke', version: '0' },
  });
  check('initialize returns protocolVersion', !!(init.result && init.result.protocolVersion));
  srv.notify('notifications/initialized', {});

  // 2. tools/list
  const list = await srv.request('tools/list', {});
  const tools = (list.result && list.result.tools) || [];
  const tool = tools.find((t) => t.name === 'status_dashboard');
  check('tools/list includes status_dashboard', !!tool);
  check('status_dashboard has an inputSchema object',
    !!(tool && tool.inputSchema && tool.inputSchema.type === 'object'));

  // 3. tools/call status_dashboard
  const call = await srv.request('tools/call', { name: 'status_dashboard', arguments: {} });
  const res = call.result || {};
  check('tools/call returns a non-error result with structuredContent',
    !res.isError && !!res.structuredContent);
  const sc = res.structuredContent || {};

  // 4. each count == the independent re-count
  for (const key of ['activities', 'concepts', 'sources', 'skills', 'sprints']) {
    check(`${key} == independent re-count (${sc[key]} == ${truth[key]})`, sc[key] === truth[key]);
  }

  // 5. all counts are non-negative integers
  check('all counts are non-negative integers',
    ['activities', 'concepts', 'sources', 'skills', 'sprints']
      .every((k) => Number.isInteger(sc[k]) && sc[k] >= 0));

  // 6. content text parses to the same counts as structuredContent
  let textCounts = null;
  try { textCounts = JSON.parse(res.content[0].text); } catch { /* leave null */ }
  check('content text parses to the same counts as structuredContent',
    !!textCounts && JSON.stringify(textCounts) === JSON.stringify(sc));

  // 7. determinism: two calls return identical structuredContent
  const call2 = await srv.request('tools/call', { name: 'status_dashboard', arguments: {} });
  check('two calls return identical structuredContent',
    !!(call2.result && JSON.stringify(call2.result.structuredContent) === JSON.stringify(sc)));

  // 8. negative: unknown tool -> isError
  const badTool = await srv.request('tools/call', { name: 'nope_not_a_tool', arguments: {} });
  check('unknown tool name yields isError', !!(badTool.result && badTool.result.isError === true));

  // 9. negative: unknown method -> JSON-RPC error -32601
  const badMethod = await srv.request('does/not/exist', {});
  check('unknown method yields JSON-RPC error -32601',
    !!(badMethod.error && badMethod.error.code === -32601));
} catch (e) {
  check(`no exception during run (${e && e.message})`, false);
} finally {
  srv.child.stdin.end();
  srv.child.kill();
}

console.log(`\nsmoke PASS ${passed}/${total}`);
process.exit(passed === total ? 0 : 1);
