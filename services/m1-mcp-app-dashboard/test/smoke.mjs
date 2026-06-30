// Smoke test for the m1 ext-apps MCP App server (spec.md §5/§10/§12 verify_command).
//
// It exercises the server over REAL JSON-RPC on stdio (a spawned child process),
// and asserts its output against an INDEPENDENT re-count of the wiki computed a
// DIFFERENT way (shell find/ls|grep|wc), so a bug in wiki-stats.js is actually
// caught rather than mirrored. It never hard-codes an expected number, so it stays
// correct as the wiki grows. Prints an honest `smoke PASS N/N` and exits non-zero
// on any failure.
//
// Coverage: the three tools (loop #8/#9), the `--http` view over real curl (loop #9), the
// ext-apps App-tool metadata + `resources/list` (loop #10), AND the loop-#11 bundled
// CLIENT App surface — each `ui://` resource is the bundled client App (one inline module
// script, ext-apps traces, inline CSS, ZERO external resource references, referencing the
// tools it calls, NO baked-in wiki data, deterministic) PLUS the shared renderer run in
// node over the live model. The smoke BUILDS the bundles first (node build.mjs) so the
// verify_command stays a single `node test/smoke.mjs`. NOTE (honest boundary): this proves
// the SERVER-SIDE bundled-client-App contract + the node renderer; it does NOT prove a host
// actually opens the App session and paints the DOM (no host/browser in the loop).

import { spawn, execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildModel } from '../src/wiki-stats.js';
import { dashboardBodyHTML, listBodyHTML, renderDashboardHTML } from '../src/render-html.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const serviceDir = path.resolve(here, '..');         // services/m1-mcp-app-dashboard
const repoRoot = path.resolve(serviceDir, '../..');  // repo root
const wikiRoot = path.join(repoRoot, 'wiki');

// Build the bundled client Apps FIRST (loop #11): the server serves dist/<app>.html, so the
// bundles must exist before it is spawned. Building here keeps the verify_command a single
// self-contained command and proves the build is reproducible from source each run.
console.log('building the client App bundles (node build.mjs) ...');
execSync('node build.mjs', { cwd: serviceDir, stdio: 'inherit' });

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

  // ---- loop #10: the ext-apps App surface (spec §11) over JSON-RPC ----
  const UI_DASH = 'ui://m1-dashboard/status_dashboard.html';
  const UI_LIST = 'ui://m1-dashboard/status_list.html';
  const MCP_APP_MIME = 'text/html;profile=mcp-app';
  const dashTool = tools.find((t) => t.name === 'status_dashboard');
  const listTool = tools.find((t) => t.name === 'status_list');
  const itemTool = tools.find((t) => t.name === 'status_item');

  // App tools advertise a UI; the plain tool does not.
  check('status_dashboard is an App tool (_meta.ui.resourceUri == ui://…/status_dashboard.html)',
    !!(dashTool && dashTool._meta && dashTool._meta.ui && dashTool._meta.ui.resourceUri === UI_DASH));
  check('status_dashboard carries the normalized legacy _meta["ui/resourceUri"]',
    !!(dashTool && dashTool._meta && dashTool._meta['ui/resourceUri'] === UI_DASH));
  check('status_list is an App tool (_meta.ui.resourceUri == ui://…/status_list.html)',
    !!(listTool && listTool._meta && listTool._meta.ui && listTool._meta.ui.resourceUri === UI_LIST));
  check('status_item is a plain tool (no _meta.ui)',
    !!(itemTool && (!itemTool._meta || !itemTool._meta.ui)));

  // resources/list advertises both UI resources with the mcp-app MIME type.
  const resList = await srv.request('resources/list', {});
  const resources = (resList.result && resList.result.resources) || [];
  const dashResEntry = resources.find((r) => r.uri === UI_DASH);
  const listResEntry = resources.find((r) => r.uri === UI_LIST);
  check('resources/list includes the dashboard UI resource (mcp-app MIME)',
    !!(dashResEntry && dashResEntry.mimeType === MCP_APP_MIME));
  check('resources/list includes the list UI resource (mcp-app MIME)',
    !!(listResEntry && listResEntry.mimeType === MCP_APP_MIME));

  // ---- loop #11: resources/read each UI resource is the BUNDLED CLIENT App ----
  // It is NOT server-rendered HTML: it is a single self-contained file that imports the
  // ext-apps App runtime, connect()s, and fetches the data via the tools at runtime. So we
  // assert the bundle's CLIENT-App properties, and the INVERSION of loop #10 — it carries
  // NO baked-in wiki data (the data is fetched live through the App session).
  //
  // Self-containment here is judged by RESOURCE REFERENCE (no <script src>/<link href>/
  // url(http)), NOT by "no http(s)://": a bundle that inlines its libraries legitimately
  // contains library URL strings (spec URLs, schema $ids), so a bare-URL test is wrong.
  function assertBundle(name, html, tools) {
    const moduleScripts = (html.match(/<script\s+type="module"/gi) || []).length;
    check(`${name} resource is a bundle: exactly one inline <script type="module">`, moduleScripts === 1);
    check(`${name} resource is self-contained by resource reference (no <script src> / <link href> / url(http))`,
      !/<script\b[^>]*\bsrc=/i.test(html) && !/<link\b[^>]*\bhref=/i.test(html) && !/url\(\s*['"]?https?:/i.test(html));
    check(`${name} resource carries ext-apps client traces (mcp-app / ui/initialize / callServerTool)`,
      html.includes('mcp-app') && html.includes('ui/initialize') && html.includes('callServerTool'));
    check(`${name} resource has inline CSS (a STYLE_CSS token is present in-file)`,
      html.includes('grid-template-columns') && html.includes('#0f1115'));
    check(`${name} resource references the server tools it calls (${tools.join(', ')})`,
      tools.every((t) => html.includes(t)));
    check(`${name} resource carries NO baked-in activity id (data is fetched live — the inversion of loop #10)`,
      !html.includes(firstId) && !html.includes(lastId));
  }

  const readDash = await srv.request('resources/read', { uri: UI_DASH });
  const dashContent = (readDash.result && readDash.result.contents && readDash.result.contents[0]) || {};
  const dashHtml = dashContent.text || '';
  check('dashboard resource mimeType is the mcp-app MIME', dashContent.mimeType === MCP_APP_MIME);
  assertBundle('dashboard', dashHtml, ['status_dashboard', 'status_list']);
  const readDash2 = await srv.request('resources/read', { uri: UI_DASH });
  check('dashboard resource is deterministic (two reads byte-identical)',
    ((readDash2.result && readDash2.result.contents && readDash2.result.contents[0]) || {}).text === dashHtml);

  const readList = await srv.request('resources/read', { uri: UI_LIST });
  const listContent = (readList.result && readList.result.contents && readList.result.contents[0]) || {};
  const listHtml = listContent.text || '';
  check('list resource mimeType is the mcp-app MIME', listContent.mimeType === MCP_APP_MIME);
  assertBundle('list', listHtml, ['status_list']);

  // ---- loop #11: the SHARED renderer run in NODE over the live model ----
  // This is the exact function the client App runs in the browser, asserted deterministically
  // here against the live wiki (the bundle itself carries no data; the renderer is what turns
  // the fetched model into markup).
  const model = buildModel(wikiRoot);
  const dashBody = dashboardBodyHTML(model);
  const listBody = listBodyHTML(model);
  check(`node renderer: dashboardBodyHTML carries the live timeline count (${listSc.count})`,
    dashBody.includes(`Activity timeline (${listSc.count}`));
  check('node renderer: dashboardBodyHTML includes the first and last real activity ids',
    dashBody.includes(firstId) && dashBody.includes(lastId));
  check(`node renderer: listBodyHTML carries the live timeline count + a real id`,
    listBody.includes(`Activity timeline (${listSc.count}`) && listBody.includes(lastId));
  // Deterministic escaping check on a crafted title with <, &, " (a hole would show raw markup).
  const escBody = listBodyHTML({ activities: [{ id: 'x', date: 'd', time: 't', slug: 's', title: 'a<b>&"c' }] });
  check('node renderer: HTML-escapes injected wiki text (<, &, ")',
    escBody.includes('a&lt;b&gt;&amp;&quot;c') && !escBody.includes('a<b>&"c'));
  check('node renderer: deterministic (two renders identical)',
    dashboardBodyHTML(model) === dashBody);

  // Negative: an unknown resource uri -> JSON-RPC error -32602 (per the SDK).
  const badRes = await srv.request('resources/read', { uri: 'ui://m1-dashboard/nope.html' });
  check('unknown resource uri yields JSON-RPC error -32602',
    !!(badRes.error && badRes.error.code === -32602));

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
  // Cross-surface equivalence (loop #11): the --http GET / body is the SERVER-RENDERED
  // document of the same shared renderer over the same wiki — `renderDashboardHTML(model)`.
  // (Loop #10's "App resource == GET / body" check is GONE: the App resource is now the
  // bundled client App, which carries no rendered data — a different surface by design.)
  check('--http GET / body == renderDashboardHTML(model) (server-rendered, same renderer)',
    root.body === renderDashboardHTML(model));
  // And the server-rendered document embeds the very body markup the client App renders.
  check('--http GET / body embeds the client App body markup (dashboardBodyHTML)',
    root.body.includes(dashBody));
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
