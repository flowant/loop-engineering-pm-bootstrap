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
const ACT_GREP = `ls -1 wiki/activities | grep -E '^[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{6}-.+\\.md$'`;
const truth = {
  activities: n(`${ACT_GREP} | wc -l`),
  concepts: n(`find wiki/concepts -maxdepth 1 -type f -name '*.md' | wc -l`),
  sources: n(`find wiki/sources -maxdepth 1 -type f -name '*.md' | wc -l`),
  skills: n(`find wiki/skills -name SKILL.md | wc -l`),
  sprints: n(`find wiki -name sprint.md | wc -l`),
};
// Timeline ground truth (loop #9): first/last id (sorted = chronological) and the byte
// size of the last activity file, all computed a DIFFERENT way than wiki-stats.js.
const firstId = sh(`${ACT_GREP} | sort | head -1`).replace(/\.md$/, '');
const lastId = sh(`${ACT_GREP} | sort | tail -1`).replace(/\.md$/, '');
const lastBytes = n(`wc -c < wiki/activities/${lastId}.md`);

// ---- curl helper (loop #9 --http check): returns { status, body } ----
function curl(url) {
  const out = execSync(`curl -s -w '\\n__STATUS__%{http_code}' ${url}`, { encoding: 'utf8' });
  const at = out.lastIndexOf('\n__STATUS__');
  return { body: out.slice(0, at), status: parseInt(out.slice(at + '\n__STATUS__'.length), 10) };
}

// Spawn the server in --http mode on an ephemeral port (--http 0) and resolve with the
// actual bound port once it logs `listening`.
function startHttpServer() {
  const child = spawn('node', ['src/server.js', '--http', '0'], {
    cwd: serviceDir,
    env: { ...process.env, WIKI_ROOT: wikiRoot },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  return new Promise((resolve, reject) => {
    let out = '';
    const timer = setTimeout(() => reject(new Error('http server did not start')), 5000);
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      out += chunk;
      const m = /m1-http listening on (\d+)/.exec(out);
      if (m) { clearTimeout(timer); resolve({ child, port: Number(m[1]) }); }
    });
    child.on('error', reject);
  });
}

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
let httpChild = null;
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

  // ---- loop #9: status_list (the activity timeline) over JSON-RPC ----
  const listCall = await srv.request('tools/call', { name: 'status_list', arguments: {} });
  const listSc = (listCall.result && listCall.result.structuredContent) || {};
  const listed = listSc.activities || [];
  check('tools/list now includes all three tools',
    ['status_dashboard', 'status_list', 'status_item'].every((nm) => tools.some((t) => t.name === nm)));
  check(`status_list count == independent re-count (${listSc.count} == ${truth.activities})`,
    listSc.count === truth.activities);
  check(`status_list count == status_dashboard.activities (${listSc.count} == ${sc.activities})`,
    listSc.count === sc.activities);
  check('status_list count == activities array length',
    listSc.count === listed.length);
  check('status_list is sorted ascending by id',
    JSON.stringify(listed.map((a) => a.id)) === JSON.stringify(listed.map((a) => a.id).slice().sort()));
  check(`status_list first id == shell head (${listed[0] && listed[0].id} == ${firstId})`,
    !!(listed[0] && listed[0].id === firstId));
  check(`status_list last id == shell tail (${listed[listed.length - 1] && listed[listed.length - 1].id} == ${lastId})`,
    !!(listed[listed.length - 1] && listed[listed.length - 1].id === lastId));
  let listText = null;
  try { listText = JSON.parse(listCall.result.content[0].text); } catch { /* null */ }
  check('status_list content text == structuredContent',
    !!listText && JSON.stringify(listText) === JSON.stringify(listSc));

  // ---- loop #9: status_item (open one activity, path-confined) over JSON-RPC ----
  const itemCall = await srv.request('tools/call', { name: 'status_item', arguments: { id: lastId } });
  const itemSc = (itemCall.result && itemCall.result.structuredContent) || {};
  check(`status_item bytes == wc -c of the file (${itemSc.bytes} == ${lastBytes})`,
    itemSc.bytes === lastBytes);
  check('status_item content is non-empty and starts with a heading',
    typeof itemSc.content === 'string' && itemSc.content.startsWith('#'));
  check('status_item content text == structuredContent.content',
    !!(itemCall.result && itemCall.result.content[0].text === itemSc.content));
  const itemTraversal = await srv.request('tools/call', { name: 'status_item', arguments: { id: '2026-06-30-000000-../../CLAUDE' } });
  check('status_item traversal id yields isError (path-confined)',
    !!(itemTraversal.result && itemTraversal.result.isError === true));
  const itemUnknown = await srv.request('tools/call', { name: 'status_item', arguments: { id: '2099-01-01-000000-nope' } });
  check('status_item unknown id yields isError',
    !!(itemUnknown.result && itemUnknown.result.isError === true));

  // ---- loop #9: the --http view over REAL curl ----
  const http = await startHttpServer();
  httpChild = http.child;
  const base = `http://127.0.0.1:${http.port}`;
  const root = curl(`${base}/`);
  check(`GET / -> 200 (got ${root.status})`, root.status === 200);
  check(`GET / body carries the live timeline count (${listSc.count})`,
    root.body.includes(`Activity timeline (${listSc.count}`));
  check('GET / body includes a real activity id',
    root.body.includes(firstId) && root.body.includes(lastId));
  check('GET / is self-contained (no http(s)://, no <script src>, no <link>)',
    !/https?:\/\//.test(root.body) && !/<script\s+src/i.test(root.body) && !/<link\s/i.test(root.body));
  const root2 = curl(`${base}/`);
  check('GET / is deterministic (two requests byte-identical)', root2.body === root.body);
  const api = curl(`${base}/api/status`);
  check(`GET /api/status -> 200 (got ${api.status})`, api.status === 200);
  let apiJson = null;
  try { apiJson = JSON.parse(api.body); } catch { /* null */ }
  check('GET /api/status stats == status_dashboard tool output',
    !!apiJson && JSON.stringify(apiJson.stats) === JSON.stringify(sc));
  check('GET /api/status activities == status_list tool output',
    !!apiJson && JSON.stringify(apiJson.activities) === JSON.stringify(listed));
  const notFound = curl(`${base}/nope`);
  check(`GET /nope -> 404 (got ${notFound.status})`, notFound.status === 404);
} catch (e) {
  check(`no exception during run (${e && e.message})`, false);
} finally {
  srv.child.stdin.end();
  srv.child.kill();
  if (httpChild) httpChild.kill();
}

console.log(`\nsmoke PASS ${passed}/${total}`);
process.exit(passed === total ? 0 : 1);
