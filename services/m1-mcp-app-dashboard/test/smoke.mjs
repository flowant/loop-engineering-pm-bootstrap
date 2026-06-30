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
// ext-apps App-tool metadata + `resources/list` (loop #10), the loop-#11 bundled CLIENT
// App surface + the shared renderer in node, AND the loop-#12 INTERACTIVE MULTI-COLOR
// VIEWER: the hand-rolled `md-render` + `mermaid-svg` asserted in node (every block/inline
// rule, escaping, a real wiki doc, the mermaid graceful fallback) AND over `--http /doc`
// via curl; `getDoc`/`resolveDoc`/`status_item`-by-ref by equivalence (== a `wc -c`
// re-count) + path-confine negatives; the multi-color chips/tones (chip count == the
// activity count, every op == the independent first-slug-segment); and the bundle now
// referencing `status_item` + an iframe drill-down runtime. The smoke BUILDS the bundles
// first (node build.mjs) so the verify_command stays a single `node test/smoke.mjs`. NOTE
// (honest boundary): this proves the SERVER-SIDE contract + the pure renderers in node; it
// does NOT prove a host opens the App session, handles a click, swaps the iframe, and
// paints (no host/browser in the loop — that is user-verified).

import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildModel, getDoc, resolveDoc, listCategory } from '../src/wiki-stats.js';
import {
  dashboardBodyHTML, listBodyHTML, renderDashboardHTML, sortCategoryItems,
  donutSvg, sparklineSvg, hbarsSvg,
} from '../src/render-html.js';
import { renderMarkdown } from '../src/md-render.js';
import { mermaidToSvg } from '../src/mermaid-svg.js';
// loop #15 — the gated WRITER's pure helpers, for the unit tests (the dangerous git args +
// the audit format), and sha256 for the concurrency tokens the JSON-RPC saves need.
import { sha256, buildGitAddArgs, buildGitCommitArgs, buildAuditEntry } from '../src/save.js';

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

// loop #12 ground truth (spec §16): a stable doc ref (the first concept) + its byte size,
// computed a DIFFERENT way than getDoc, for the status_item-by-ref / getDoc / --http /doc
// equivalence; and the op of each activity (the first '-'-segment of the slug, by shell
// sed — independent of render-html.opOf) in ascending (chronological) order.
const conceptStem = sh(`ls wiki/concepts | sort | head -1`).replace(/\.md$/, '');
const conceptRef = `concepts/${conceptStem}`;
const conceptBytes = n(`wc -c < wiki/${conceptRef}.md`);
const opTruth = sh(`${ACT_GREP} | sort | sed -E 's/^[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{6}-([a-z]+).*/\\1/'`).split('\n');

// loop #14 ground truth (spec §20): the three chart aggregates recomputed a DIFFERENT way.
// (1) Sprint status — a sprint is in-progress iff its sprint.md has an UNCHECKED checkbox
//     ("- [ ]", line-anchored); count the files that do (grep -c per file, a different code
//     path than wiki-stats.js's readFileSync + JS regex).
const sprintFilesTruth = sh('find wiki -name sprint.md').split('\n').filter(Boolean);
let inProgressTruth = 0;
for (const f of sprintFilesTruth) {
  if (parseInt(sh(`grep -cE '^[[:space:]]*- \\[ \\]' "${f}" || true`), 10) > 0) inProgressTruth += 1;
}
const doneTruth = sprintFilesTruth.length - inProgressTruth;
// (2) Activities per day — extract YYYY-MM-DD, sort | uniq -c -> a {date: count} map.
const dayTruth = Object.fromEntries(
  sh(`${ACT_GREP} | sed -E 's/^([0-9]{4}-[0-9]{2}-[0-9]{2}).*/\\1/' | sort | uniq -c | awk '{print $2"="$1}'`)
    .split('\n').filter(Boolean).map((s) => { const [d, c] = s.split('='); return [d, parseInt(c, 10)]; }),
);
// (3) Op counts — extract the op, sort | uniq -c -> a {op: count} map.
const opCountTruth = Object.fromEntries(
  sh(`${ACT_GREP} | sort | sed -E 's/^[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{6}-([a-z]+).*/\\1/' | sort | uniq -c | awk '{print $2"="$1}'`)
    .split('\n').filter(Boolean).map((s) => { const [o, c] = s.split('='); return [o, parseInt(c, 10)]; }),
);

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

// loop #15: spawn a stdio server with a CUSTOM env (a temp fixture WIKI_ROOT, ALLOW_WRITE,
// AUDIT_LOG) — same JSON-RPC client interface as startServer(), but parameterized so the
// write tests run entirely against a temp fixture, never the real wiki. Initializes the
// session before returning, so the caller can tools/list or tools/call straight away.
async function startServerWith(env) {
  const child = spawn('node', ['src/server.js'], { cwd: serviceDir, env: { ...process.env, ...env }, stdio: ['pipe', 'pipe', 'inherit'] });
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
      let m; try { m = JSON.parse(line); } catch { continue; }
      if (m.id != null && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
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
  await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'smoke-w', version: '0' } });
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }) + '\n');
  return { child, request };
}

const srv = startServer();
let httpChild = null;
let writeOff = null; // loop #15 write-smoke servers (temp fixture) + the temp dir
let writeOn = null;
let tmpRoot = null;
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

  // ---- loop #12: status_item generalized by ref (spec §15.2/§16c), by equivalence ----
  const itemByRef = await srv.request('tools/call', { name: 'status_item', arguments: { ref: conceptRef } });
  const refSc = (itemByRef.result && itemByRef.result.structuredContent) || {};
  check(`status_item by ref bytes == wc -c (${refSc.bytes} == ${conceptBytes})`, refSc.bytes === conceptBytes);
  check('status_item by ref carries ref/path/stem',
    refSc.ref === conceptRef && typeof refSc.path === 'string' && refSc.stem === conceptStem);
  check('status_item by ref content text == structuredContent.content',
    !!(itemByRef.result && itemByRef.result.content[0].text === refSc.content));
  const itemSkill = await srv.request('tools/call', { name: 'status_item', arguments: { ref: 'skills/lint' } });
  check('status_item by ref resolves a skill <name>/SKILL.md',
    !!(itemSkill.result && itemSkill.result.structuredContent && itemSkill.result.structuredContent.path === 'skills/lint/SKILL.md'));
  const itemRefTraversal = await srv.request('tools/call', { name: 'status_item', arguments: { ref: 'a/../../CLAUDE' } });
  check('status_item traversal ref yields isError (path-confined)',
    !!(itemRefTraversal.result && itemRefTraversal.result.isError === true));
  const itemRefUnknown = await srv.request('tools/call', { name: 'status_item', arguments: { ref: 'concepts/__nope__' } });
  check('status_item unknown ref yields isError',
    !!(itemRefUnknown.result && itemRefUnknown.result.isError === true));
  const itemNeither = await srv.request('tools/call', { name: 'status_item', arguments: {} });
  check('status_item with neither id nor ref yields isError',
    !!(itemNeither.result && itemNeither.result.isError === true));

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
    check(`${name} resource references status_item + an iframe drill-down runtime (loop #12)`,
      html.includes('status_item') && /iframe/i.test(html));
    check(`${name} resource references status_category + a category-nav/sort/refresh runtime (loop #13)`,
      html.includes('status_category') && /data-cat/.test(html) && /data-sort/.test(html) && /data-refresh/.test(html));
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

  // ---- loop #12 (a): the hand-rolled md-render in node (spec §16a) ----
  check('md-render: # H1 -> <h1>', renderMarkdown('# Hi').includes('<h1>Hi</h1>'));
  const mdTable = renderMarkdown('| a | b |\n| --- | --- |\n| 1 | 2 |');
  check('md-render: pipe table -> <table>/<th>/<td>',
    mdTable.includes('<table>') && mdTable.includes('<th>a</th>') && mdTable.includes('<td>2</td>'));
  check('md-render: unordered list -> <ul><li>', renderMarkdown('- a\n- b').includes('<ul><li>a</li><li>b</li></ul>'));
  check('md-render: ordered list -> <ol><li>', renderMarkdown('1. a\n2. b').includes('<ol><li>a</li>'));
  check('md-render: code fence -> <pre><code>', renderMarkdown('```\nx\n```').includes('<pre class="code"><code>'));
  check('md-render: blockquote -> <blockquote>', renderMarkdown('> q').includes('<blockquote>'));
  check('md-render: hr -> <hr>', renderMarkdown('---\n').includes('<hr>'));
  const mdFm = renderMarkdown('---\nname: foo\n---\n# B');
  check('md-render: frontmatter -> a frontmatter table', mdFm.includes('frontmatter') && mdFm.includes('<th>name</th>'));
  const mdEm = renderMarkdown('a **b** *c* `d`');
  check('md-render: **bold** / *italic* / `code`',
    mdEm.includes('<strong>b</strong>') && mdEm.includes('<em>c</em>') && mdEm.includes('<code>d</code>'));
  check('md-render: [[ref]] -> a data-ref anchor', renderMarkdown('see [[concepts/llm-wiki]]').includes('data-ref="concepts/llm-wiki"'));
  check('md-render: snake_case NOT italicized', !renderMarkdown('call status_dashboard now').includes('<em>'));
  const mdEsc = renderMarkdown('<script>alert(1)</script>');
  check('md-render: HTML-escapes injected text (<script>)', mdEsc.includes('&lt;script&gt;') && !mdEsc.includes('<script>'));
  check('md-render: deterministic', renderMarkdown('# A\ntext') === renderMarkdown('# A\ntext'));
  const realDoc = getDoc(wikiRoot, conceptRef);
  check('md-render: a REAL wiki doc renders (has <h1>)',
    renderMarkdown(realDoc.content, { renderMermaid: mermaidToSvg }).includes('<h1>'));

  // ---- loop #12 (b): the hand-rolled mermaid-svg in node (spec §16b) ----
  const flow = mermaidToSvg('flowchart TD\n  A[Start] --> B[End]');
  check('mermaid: flowchart -> <svg> + node labels + edge + <marker> arrowhead',
    flow.includes('<svg') && flow.includes('>Start</text>') && flow.includes('>End</text>') &&
    flow.includes('<line') && flow.includes('<marker'));
  check('mermaid: all directions TD/TB/LR/RL/BT -> <svg>',
    ['TD', 'TB', 'LR', 'RL', 'BT'].every((d) => mermaidToSvg(`graph ${d}\n A-->B`).includes('<svg')));
  check('mermaid: edge label rendered', mermaidToSvg('graph LR\n A -->|yes| B').includes('>yes</text>'));
  let mermThrew = false;
  let mermFb = '';
  try { mermFb = mermaidToSvg('sequenceDiagram\n A->>B: hi'); } catch { mermThrew = true; }
  check('mermaid: unsupported type -> graceful fallback (no throw, names type, not a graph svg)',
    !mermThrew && /Unsupported/.test(mermFb) && mermFb.includes('sequenceDiagram') && !mermFb.includes('<svg'));
  check('mermaid: labels HTML-escaped', mermaidToSvg('flowchart TD\n A["x<y>&z"] --> B').includes('x&lt;y&gt;&amp;z'));
  check('mermaid: deterministic', mermaidToSvg('flowchart LR\n A-->B-->C') === mermaidToSvg('flowchart LR\n A-->B-->C'));
  check('mermaid: self-contained (no <script src>/<link href>/url(http))',
    !/<script\b[^>]*\bsrc=/i.test(flow) && !/<link\b[^>]*\bhref=/i.test(flow) && !/url\(\s*['"]?https?:/i.test(flow));

  // ---- loop #12 (c): getDoc / resolveDoc in node, by equivalence (spec §16c) ----
  check(`getDoc(${conceptRef}).bytes == wc -c (${getDoc(wikiRoot, conceptRef).bytes} == ${conceptBytes})`,
    getDoc(wikiRoot, conceptRef).bytes === conceptBytes);
  check('getDoc skill resolves <name>/SKILL.md',
    (() => { const d = getDoc(wikiRoot, 'skills/lint'); return !!d && d.path === 'skills/lint/SKILL.md'; })());
  check('resolveDoc/getDoc confine traversal/leading-slash/unknown -> null',
    resolveDoc(wikiRoot, 'a/../../CLAUDE') === null &&
    resolveDoc(wikiRoot, '/etc/passwd') === null &&
    getDoc(wikiRoot, 'concepts/__nope__') === null);

  // ---- loop #12 (e): multi-color (spec §16e), by equivalence ----
  const dashChips = (dashBody.match(/class="chip /g) || []).length;
  check(`multi-color: one op chip per timeline row (chips ${dashChips} == activities ${truth.activities})`,
    dashChips === truth.activities);
  check('multi-color: all 5 card tones present',
    ['activities', 'concepts', 'sources', 'skills', 'sprints'].every((k) => dashBody.includes(`tone-${k}`)));
  const renderedOps = [...dashBody.matchAll(/class="chip op-([a-z]+)"/g)].map((m) => m[1]).reverse();
  check('multi-color: every rendered op == the independent first-slug-segment',
    JSON.stringify(renderedOps) === JSON.stringify(opTruth));

  // ---- loop #13 (a): status_category over real JSON-RPC — the count<->list DRIFT gate ----
  // listCategory is a SECOND view of what status_dashboard counts, so for EVERY category
  // count == items.length == status_dashboard.<category> == the independent shell re-count
  // (`truth`, computed a different way). A drift between the two views is caught, not mirrored.
  const CATS = ['activities', 'concepts', 'sources', 'skills', 'sprints'];
  check('tools/list now includes all FOUR tools',
    ['status_dashboard', 'status_list', 'status_item', 'status_category'].every((nm) => tools.some((t) => t.name === nm)));
  const catTool = tools.find((t) => t.name === 'status_category');
  check('status_category is a plain tool (no _meta.ui)',
    !!(catTool && (!catTool._meta || !catTool._meta.ui)));
  for (const cat of CATS) {
    const r = await srv.request('tools/call', { name: 'status_category', arguments: { category: cat } });
    const csc = (r.result && r.result.structuredContent) || {};
    const items = csc.items || [];
    check(`status_category ${cat}: count == items.length == dashboard == shell (${csc.count}==${items.length}==${sc[cat]}==${truth[cat]})`,
      csc.count === items.length && csc.count === sc[cat] && csc.count === truth[cat]);
    check(`status_category ${cat}: every item ref resolves (clickable-through)`,
      items.length > 0 && items.every((it) => getDoc(wikiRoot, it.ref) !== null));
  }
  // A category item ref round-trips through status_item over the real interface (the drill path).
  const concItems = ((await srv.request('tools/call', { name: 'status_category', arguments: { category: 'concepts' } }))
    .result.structuredContent.items) || [];
  const rt = await srv.request('tools/call', { name: 'status_item', arguments: { ref: concItems[0].ref } });
  check('status_category item ref round-trips through status_item (the drill path)',
    !!(rt.result && !rt.result.isError && rt.result.structuredContent && rt.result.structuredContent.ref === concItems[0].ref));
  const badCat = await srv.request('tools/call', { name: 'status_category', arguments: { category: 'nope' } });
  check('status_category unknown category yields isError', !!(badCat.result && badCat.result.isError === true));

  // ---- loop #13 (b): sortCategoryItems in node (spec §18b), by equivalence ----
  const actItems = listCategory(wikiRoot, 'activities');
  const sName = sortCategoryItems(actItems, 'name');
  const sRec = sortCategoryItems(actItems, 'recency');
  const labelsAsc = actItems.map((i) => i.label).slice().sort();
  check('sortCategoryItems name == label ascending',
    JSON.stringify(sName.map((i) => i.label)) === JSON.stringify(labelsAsc));
  check('sortCategoryItems recency == order descending',
    JSON.stringify(sRec.map((i) => i.order)) === JSON.stringify(actItems.map((i) => i.order).slice().sort().reverse()));
  const setKey = (a) => JSON.stringify(a.map((i) => i.ref).slice().sort());
  check('sortCategoryItems is a permutation (same set + length, both modes)',
    setKey(sName) === setKey(actItems) && setKey(sRec) === setKey(actItems)
      && sName.length === actItems.length && sRec.length === actItems.length);
  check('sortCategoryItems deterministic (two sorts identical)',
    JSON.stringify(sortCategoryItems(actItems, 'recency')) === JSON.stringify(sRec));
  check('sortCategoryItems name != recency for activities (a real differing order)',
    JSON.stringify(sName.map((i) => i.ref)) !== JSON.stringify(sRec.map((i) => i.ref)));

  // ---- loop #14 (a): status_dashboard charts — the Σ DRIFT GATE in three shapes ----
  // status_dashboard now returns computeDashboard: the five counts at top level (asserted
  // above, regression) + a `charts` object. Each aggregate is a PARTITION of a count the
  // layer already derives, so Σ aggregate == that count == an independent shell re-count —
  // three different code paths, three shapes (scalar-partition / list-by-day / list-by-op).
  const charts = sc.charts || {};
  const sumCounts = (a) => (a || []).reduce((t, x) => t + (x.count || 0), 0);
  check('status_dashboard carries charts {sprintStatus, activitiesByDay, opCounts}',
    !!charts.sprintStatus && !!charts.activitiesByDay && !!charts.opCounts);
  // shape 1 — sprint-status partition: Σ == sprints == shell, and each status == a shell re-count.
  check(`Σ sprintStatus == sprints == shell (${sumCounts(charts.sprintStatus)}==${sc.sprints}==${truth.sprints})`,
    sumCounts(charts.sprintStatus) === sc.sprints && sc.sprints === truth.sprints);
  const segDone = (charts.sprintStatus.find((s) => s.status === 'done') || {}).count;
  const segProg = (charts.sprintStatus.find((s) => s.status === 'in-progress') || {}).count;
  check(`sprintStatus done/in-progress == shell re-count (${segDone}/${segProg} == ${doneTruth}/${inProgressTruth})`,
    segDone === doneTruth && segProg === inProgressTruth);
  // shape 2 — activities-by-day partition: Σ == activities == shell, every day matches, sorted asc.
  check(`Σ activitiesByDay == activities == shell (${sumCounts(charts.activitiesByDay)}==${sc.activities}==${truth.activities})`,
    sumCounts(charts.activitiesByDay) === sc.activities && sc.activities === truth.activities);
  check(`activitiesByDay == shell per-day re-count (${charts.activitiesByDay.length} days, sorted ascending)`,
    charts.activitiesByDay.length === Object.keys(dayTruth).length
      && charts.activitiesByDay.every((d) => d.count === dayTruth[d.date])
      && JSON.stringify(charts.activitiesByDay.map((d) => d.date))
        === JSON.stringify(charts.activitiesByDay.map((d) => d.date).slice().sort()));
  // shape 3 — op partition: Σ == activities == shell, every op matches, sorted by count desc.
  check(`Σ opCounts == activities == shell (${sumCounts(charts.opCounts)}==${sc.activities}==${truth.activities})`,
    sumCounts(charts.opCounts) === sc.activities && sc.activities === truth.activities);
  check(`opCounts == shell per-op re-count (${charts.opCounts.length} ops, sorted by count desc)`,
    charts.opCounts.length === Object.keys(opCountTruth).length
      && charts.opCounts.every((o) => o.count === opCountTruth[o.op])
      && charts.opCounts.every((o, i) => i === 0 || charts.opCounts[i - 1].count >= o.count));

  // ---- loop #14 (b): the three chart renderers in node (spec §20b) ----
  // Right markup carrying the REAL numbers; graceful degradation (1-seg / 1-pt / empty -> no
  // throw, no NaN); HTML-escaping; determinism; self-containment.
  const selfContainedSvg = (h) => !/<script\b[^>]*\bsrc=/i.test(h) && !/<link\b[^>]*\bhref=/i.test(h)
    && !/url\(\s*['"]?https?:/i.test(h) && !/https?:\/\//.test(h);
  const donutSeg = [{ label: 'done', value: 13, color: '#36c692' }, { label: 'in-progress', value: 1, color: '#e9b14c' }];
  const donut = donutSvg(donutSeg, { caption: 'sprints' });
  check('donutSvg: <svg + stroke-dasharray + center total == Σ segments (14) + legend',
    donut.includes('<svg') && donut.includes('stroke-dasharray') && /donut-total[^>]*>14</.test(donut)
      && donut.includes('>done<') && donut.includes('>in-progress<'));
  check('donutSvg: 1-segment degrades gracefully (full ring, no NaN/throw)',
    (() => { try { const d = donutSvg([{ label: 'done', value: 14, color: '#36c692' }, { label: 'in-progress', value: 0, color: '#e9b14c' }]); return d.includes('stroke-dasharray') && !/NaN/.test(d) && /donut-total[^>]*>14</.test(d); } catch { return false; } })());
  check('donutSvg: empty degrades gracefully (total 0, no NaN/throw)',
    (() => { try { const d = donutSvg([]); return /donut-total[^>]*>0</.test(d) && !/NaN/.test(d); } catch { return false; } })());
  const spark = sparklineSvg([{ label: 'd1', value: 13 }, { label: 'd2', value: 1 }]);
  check('sparklineSvg: <svg + <polyline + one dot per point',
    spark.includes('<svg') && spark.includes('<polyline') && (spark.match(/spark-dot/g) || []).length === 2);
  check('sparklineSvg: 1-point degrades gracefully (a dot, no polyline, no NaN)',
    (() => { try { const s = sparklineSvg([{ label: 'x', value: 5 }]); return s.includes('spark-dot') && !s.includes('<polyline') && !/NaN/.test(s); } catch { return false; } })());
  check('sparklineSvg: empty degrades gracefully (no data, no throw)',
    (() => { try { return sparklineSvg([]).includes('no data'); } catch { return false; } })());
  const hb = hbarsSvg([{ label: 'build', value: 6, color: '#ef6b78' }, { label: 'ingest', value: 3, color: '#36c692' }]);
  check('hbarsSvg: <svg + bars + op colors + the real values',
    hb.includes('<svg') && hb.includes('hbar-bar') && hb.includes('#ef6b78')
      && /hbar-val[^>]*>6</.test(hb) && /hbar-val[^>]*>3</.test(hb));
  check('hbarsSvg: empty / max-0 degrade gracefully (no throw, no NaN)',
    (() => { try { return hbarsSvg([]).includes('no data') && !/NaN/.test(hbarsSvg([{ label: 'x', value: 0, color: '#fff' }])); } catch { return false; } })());
  check('charts: HTML-escape injected labels (<, &, ")',
    hbarsSvg([{ label: 'a<b>&"c', value: 1, color: '#fff' }]).includes('a&lt;b&gt;&amp;&quot;c'));
  check('charts: deterministic (two renders identical, each renderer)',
    donutSvg(donutSeg, { caption: 'sprints' }) === donut
      && sparklineSvg([{ label: 'd1', value: 13 }, { label: 'd2', value: 1 }]) === spark
      && hbarsSvg([{ label: 'build', value: 6, color: '#ef6b78' }, { label: 'ingest', value: 3, color: '#36c692' }]) === hb);
  check('charts: self-contained (no <script src>/<link href>/url(http)/http(s)://)',
    selfContainedSvg(donut) && selfContainedSvg(spark) && selfContainedSvg(hb));

  // ---- loop #14 (c): the live charts in dashboardBodyHTML carry the real aggregate numbers ----
  // `dashBody` is dashboardBodyHTML(buildModel) from the loop-#11 node-renderer section above.
  check('dashboardBodyHTML carries all three charts (donut/spark/hbars)',
    dashBody.includes('chart-donut') && dashBody.includes('chart-spark') && dashBody.includes('chart-hbars'));
  check(`dashboardBodyHTML donut total == sprints (${truth.sprints}) — zero faked numbers`,
    new RegExp(`donut-total[^>]*>${truth.sprints}<`).test(dashBody));
  const liveHbarVals = [...dashBody.matchAll(/hbar-val[^>]*>(\d+)</g)].map((m) => Number(m[1]));
  check(`dashboardBodyHTML Σ hbar values == activities (${liveHbarVals.reduce((a, b) => a + b, 0)} == ${truth.activities})`,
    liveHbarVals.reduce((a, b) => a + b, 0) === truth.activities);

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
  // loop #14 (c): GET / carries the three charts with the real numbers (and stays
  // self-contained — covered by the "no http(s)://" check above, which the no-xmlns SVGs pass).
  check('GET / carries all three charts (donut/spark/hbars)',
    root.body.includes('chart-donut') && root.body.includes('chart-spark') && root.body.includes('chart-hbars'));
  check(`GET / donut total == sprints (${truth.sprints}) — zero faked numbers`,
    new RegExp(`donut-total[^>]*>${truth.sprints}<`).test(root.body));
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

  // ---- loop #12 (d): the --http /doc/<ref> route over REAL curl (spec §16d) ----
  const docResp = curl(`${base}/doc/${conceptRef}`);
  check(`GET /doc/${conceptRef} -> 200 (got ${docResp.status})`, docResp.status === 200);
  check('GET /doc renders the doc (has <h1>/<h2>)', /<h1>|<h2>/.test(docResp.body));
  // Self-contained by RESOURCE REFERENCE (not "no http(s)://": a rendered wiki doc
  // legitimately carries external hyperlink hrefs — spec §15.6, loop #11's correction).
  check('GET /doc is self-contained by resource reference (no <script src>/<link href>/url(http))',
    !/<script\b[^>]*\bsrc=/i.test(docResp.body) &&
    !/<link\b[^>]*\bhref=/i.test(docResp.body) &&
    !/url\(\s*['"]?https?:/i.test(docResp.body));
  const docResp2 = curl(`${base}/doc/${conceptRef}`);
  check('GET /doc is deterministic (two requests byte-identical)', docResp2.body === docResp.body);
  const docUnknown = curl(`${base}/doc/concepts/__nope__`);
  check(`GET /doc/<unknown> -> 404 (got ${docUnknown.status})`, docUnknown.status === 404);
  // An ENCODED traversal so curl cannot normalize it away client-side — the server decodes
  // it to `a/../../CLAUDE` and getDoc confines it.
  const docTrav = curl(`'${base}/doc/a%2F..%2F..%2FCLAUDE'`);
  check(`GET /doc/<encoded traversal> -> 404 (got ${docTrav.status})`, docTrav.status === 404);

  // ---- loop #13 (c): the --http /category/<cat>?sort= route over REAL curl (spec §18c) ----
  const catResp = curl(`'${base}/category/concepts'`);
  check(`GET /category/concepts -> 200 (got ${catResp.status})`, catResp.status === 200);
  check(`GET /category renders a table + carries the count (${truth.concepts} items)`,
    /<table>/.test(catResp.body) && catResp.body.includes(`${truth.concepts} item`));
  // Self-contained by RESOURCE REFERENCE (a list MAY carry https:// text in an escaped title,
  // so the §9 "no http(s)://" test is the wrong test here — spec §17.6, loop #11's correction).
  check('GET /category is self-contained by resource reference (no <script src>/<link href>/url(http))',
    !/<script\b[^>]*\bsrc=/i.test(catResp.body)
      && !/<link\b[^>]*\bhref=/i.test(catResp.body)
      && !/url\(\s*['"]?https?:/i.test(catResp.body));
  // A sort switch reorders the SAME set: extract the per-row <tr> refs (each ref also appears
  // in the row's <a>, so anchor on the <tr> to get one per item).
  const trRefs = (body) => [...body.matchAll(/<tr class="row" data-ref="([^"]+)"/g)].map((m) => m[1]);
  const nameOrder = trRefs(curl(`'${base}/category/activities?sort=name'`).body);
  const recOrder = trRefs(curl(`'${base}/category/activities?sort=recency'`).body);
  check(`GET /category sort: name vs recency = SAME set (${nameOrder.length} items)`,
    nameOrder.length > 0 && nameOrder.length === recOrder.length
      && JSON.stringify(nameOrder.slice().sort()) === JSON.stringify(recOrder.slice().sort()));
  check('GET /category sort: name vs recency = DIFFERENT order',
    JSON.stringify(nameOrder) !== JSON.stringify(recOrder));
  const catUnknown = curl(`'${base}/category/nope'`);
  check(`GET /category/<unknown> -> 404 (got ${catUnknown.status})`, catUnknown.status === 404);
  const catResp2 = curl(`'${base}/category/concepts'`);
  check('GET /category is deterministic (two requests byte-identical)', catResp2.body === catResp.body);

  // ---- loop #15: the GATED WRITE — gate negatives + lossless round-trip (spec §22) ----
  // A write has no equivalence twin, so the discipline is a DENY-BY-DEFAULT gate whose
  // NEGATIVES are measured, plus a lossless round-trip. EVERYTHING here runs against a TEMP
  // FIXTURE wiki (mkdtempSync) with its own AUDIT_LOG — the real wiki and this repo are NEVER
  // mutated (no live commit:true). We snapshot a real-wiki sentinel to prove that isolation.
  const realSentinelBefore = sha256(fs.readFileSync(path.join(wikiRoot, 'index.md'), 'utf8'));

  tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'm1smoke-'));
  const fxWiki = path.join(tmpRoot, 'wiki');
  fs.mkdirSync(path.join(fxWiki, 'concepts'), { recursive: true });
  fs.mkdirSync(path.join(fxWiki, 'skills', 'demo'), { recursive: true });
  const FX_NOFM = '# Fixture\n\nA plain concept page (no frontmatter).\n';
  const FX_WITHFM = '---\nname: demo\ndescription: a demo skill\n---\n# Skill demo\n\nbody.\n';
  fs.writeFileSync(path.join(fxWiki, 'concepts', 'fixture.md'), FX_NOFM);
  fs.writeFileSync(path.join(fxWiki, 'skills', 'demo', 'SKILL.md'), FX_WITHFM);
  // A file OUTSIDE the wiki + a symlink inside the wiki that points at it (the G2 realpath case).
  const outsideFile = path.join(tmpRoot, 'OUTSIDE.md');
  const OUTSIDE = '# secret outside the wiki\n';
  fs.writeFileSync(outsideFile, OUTSIDE);
  fs.symlinkSync(outsideFile, path.join(fxWiki, 'concepts', 'escape.md'));
  const fxAudit = path.join(tmpRoot, 'audit.log');
  const fxPath = path.join(fxWiki, 'concepts', 'fixture.md');
  const skPath = path.join(fxWiki, 'skills', 'demo', 'SKILL.md');
  const readFx = () => fs.readFileSync(fxPath, 'utf8');

  // (a) G1 OFF — no ALLOW_WRITE ⇒ the 4 read tools, NO status_page_save (read-only default).
  writeOff = await startServerWith({ WIKI_ROOT: fxWiki });
  const offList = ((await writeOff.request('tools/list', {})).result || {}).tools || [];
  const offNames = offList.map((t) => t.name).sort();
  check(`G1 OFF: tools/list has the 4 read tools, NO status_page_save (${offNames.join(',')})`,
    offNames.length === 4 && !offNames.includes('status_page_save')
      && ['status_category', 'status_dashboard', 'status_item', 'status_list'].every((t) => offNames.includes(t)));

  // (b) G1 ON — ALLOW_WRITE=1 ⇒ 5 tools incl. status_page_save (plain, no _meta.ui).
  writeOn = await startServerWith({ WIKI_ROOT: fxWiki, ALLOW_WRITE: '1', AUDIT_LOG: fxAudit });
  const onList = ((await writeOn.request('tools/list', {})).result || {}).tools || [];
  const saveTool = onList.find((t) => t.name === 'status_page_save');
  check(`G1 ON: tools/list has 5 tools incl. status_page_save (${onList.length})`,
    onList.length === 5 && !!saveTool);
  check('G1 ON: status_page_save is a plain tool (no _meta.ui)',
    !!saveTool && (!saveTool._meta || !saveTool._meta.ui));
  const callSave = (args) => writeOn.request('tools/call', { name: 'status_page_save', arguments: args });

  // (c) G4 conflict — wrong baseSha256 ⇒ isError; the file is UNCHANGED.
  const fxBefore = readFx();
  const conflict = await callSave({ ref: 'concepts/fixture', body: '# hijacked\n', baseSha256: 'deadbeef' });
  check('G4: wrong baseSha256 ⇒ isError (conflict)', !!(conflict.result && conflict.result.isError === true));
  check('G4: the rejected save left the file byte-identical', readFx() === fxBefore);

  // (d) G2 path — unknown / traversal / symlink-escape ⇒ each isError; the escape target untouched.
  const sha = (s) => sha256(s);
  const pUnknown = await callSave({ ref: 'concepts/__nope__', body: 'x', baseSha256: 'x' });
  const pTrav = await callSave({ ref: 'a/../../CLAUDE', body: 'x', baseSha256: 'x' });
  const pEsc = await callSave({ ref: 'concepts/escape', body: '# pwned\n', baseSha256: sha(OUTSIDE) });
  check('G2: unknown ref ⇒ isError', !!(pUnknown.result && pUnknown.result.isError === true));
  check('G2: traversal ref ⇒ isError', !!(pTrav.result && pTrav.result.isError === true));
  check('G2: symlink-escape ref ⇒ isError (realpath confine)', !!(pEsc.result && pEsc.result.isError === true));
  check('G2: the symlink target OUTSIDE the wiki is untouched', fs.readFileSync(outsideFile, 'utf8') === OUTSIDE);

  // (e) G3 authority — a forged-frontmatter body ⇒ success, but the on-disk frontmatter is
  // re-attached and the forgery is gone.
  const g3 = await callSave({ ref: 'skills/demo', body: '---\nname: HACKED\n---\n# New skill body\n', baseSha256: sha(FX_WITHFM) });
  const skAfter = fs.readFileSync(skPath, 'utf8');
  check('G3: forged-frontmatter save succeeds (not isError)', !!(g3.result && !g3.result.isError && g3.result.structuredContent));
  check('G3: the ON-DISK frontmatter is re-attached (name: demo), forgery absent',
    skAfter.startsWith('---\nname: demo\ndescription: a demo skill\n---\n') && !skAfter.includes('HACKED') && skAfter.includes('# New skill body'));

  // (f) lossless round-trip — save the page's OWN body back ⇒ byte-identical, sha matches.
  const rtrip = await callSave({ ref: 'concepts/fixture', body: FX_NOFM, baseSha256: sha(fxBefore) });
  const rtripSc = (rtrip.result && rtrip.result.structuredContent) || {};
  check('round-trip: save succeeds', !!(rtrip.result && !rtrip.result.isError));
  check('round-trip: file byte-identical after re-saving its own body', readFx() === fxBefore);
  check(`round-trip: returned sha256 == a re-hash (${(rtripSc.sha256 || '').slice(0, 12)}…)`,
    rtripSc.sha256 === sha(FX_NOFM) && rtripSc.path === 'concepts/fixture.md' && rtripSc.committed === false);

  // (g) concurrency follow-through — a real edit ⇒ new sha; the OLD sha now conflicts; the NEW sha works.
  const edited = await callSave({ ref: 'concepts/fixture', body: '# Edited\n\nnew text.\n', baseSha256: sha(FX_NOFM) });
  const editedSc = (edited.result && edited.result.structuredContent) || {};
  check('concurrency: a real edit succeeds ⇒ a NEW sha', !!(edited.result && !edited.result.isError) && editedSc.sha256 !== sha(FX_NOFM));
  const staleSave = await callSave({ ref: 'concepts/fixture', body: '# again\n', baseSha256: sha(FX_NOFM) });
  check('concurrency: re-saving with the OLD sha now ⇒ conflict', !!(staleSave.result && staleSave.result.isError === true));
  const freshSave = await callSave({ ref: 'concepts/fixture', body: '# again\n', baseSha256: editedSc.sha256 });
  check('concurrency: re-saving with the NEW sha ⇒ success', !!(freshSave.result && !freshSave.result.isError));

  // (h) unit-test the git arg builders + the audit format (a real commit:true is NOT asserted
  // live — honest boundary §21.4), and the audit log was appended after the saves above.
  check('git: buildGitAddArgs is an EXPLICIT pathspec, never -A',
    JSON.stringify(buildGitAddArgs('wiki/concepts/fixture.md')) === JSON.stringify(['add', '--', 'wiki/concepts/fixture.md']));
  check('git: buildGitCommitArgs == [commit, -m, msg]',
    JSON.stringify(buildGitCommitArgs('m')) === JSON.stringify(['commit', '-m', 'm']));
  check('audit: buildAuditEntry is a pure JSON line',
    buildAuditEntry({ ts: 'T', ref: 'r', path: 'p', shaBefore: 'a', shaAfter: 'b', bytes: 1, commit: false, committed: false })
      === JSON.stringify({ ts: 'T', ref: 'r', path: 'p', shaBefore: 'a', shaAfter: 'b', bytes: 1, commit: false, committed: false }) + '\n');
  const auditLines = fs.existsSync(fxAudit) ? fs.readFileSync(fxAudit, 'utf8').trim().split('\n').filter(Boolean) : [];
  check(`audit: the append-only log got ≥3 successful-save lines (${auditLines.length}), all valid JSON`,
    auditLines.length >= 3 && auditLines.every((l) => { try { JSON.parse(l); return true; } catch { return false; } }));

  // (i) isolation — the REAL wiki sentinel is byte-identical (the write smoke touched only the
  // temp fixture), and the default service-dir audit log was never created.
  check('isolation: the real wiki (index.md) is byte-identical after the write smoke',
    sha256(fs.readFileSync(path.join(wikiRoot, 'index.md'), 'utf8')) === realSentinelBefore);
  check('isolation: no default audit log written into the service dir',
    !fs.existsSync(path.join(serviceDir, 'm1-write-audit.log')));
} catch (e) {
  check(`no exception during run (${e && e.message})`, false);
} finally {
  srv.child.stdin.end();
  srv.child.kill();
  if (httpChild) httpChild.kill();
  // loop #15: tear down the write-smoke servers + remove the temp fixture wiki (so the smoke
  // leaves nothing behind and never mutated the real wiki).
  if (writeOff) { writeOff.child.stdin.end(); writeOff.child.kill(); }
  if (writeOn) { writeOn.child.stdin.end(); writeOn.child.kill(); }
  if (tmpRoot) { try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch { /* best effort */ } }
}

console.log(`\nsmoke PASS ${passed}/${total}`);
process.exit(passed === total ? 0 : 1);
