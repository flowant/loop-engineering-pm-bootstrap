// smoke — 코드의 결정론 검증 게이트(위키 lint 에 해당). spec §5.
// A. stdio MCP: JSON-RPC tools/list(3) + tools/call(status_dashboard·status_list·status_item) + 동치 + 게이트.
// B. 로컬 HTTP 뷰: --http spawn → 실제 URL 파싱 → GET / · GET /item/<id> · 404.
// C. ext-apps MCP App: tools/list 의 _meta.ui.resourceUri + resources/list(2 uri) + resources/read 가
//    **번들된 ext-apps 클라이언트 App HTML**(<script type=module·App 흔적·인라인 CSS/SVG·외부 ref 0) 실측 (#11).
// 하나라도 FAIL 이면 exit 1 (가짜 PASS 금지, §10 정직).

import { existsSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { computeWikiStats, computeDashboard, listActivities, getActivity, getDoc, listSprints, listSkills, listConcepts, listProjects, listCategory, sprintStatusCounts, activitiesByDay, opCounts, sha256, splitFrontmatter, defaultRepoRoot, pkgRoot } from "../src/wiki-stats.js";
import { buildGitAddArgs, buildGitCommitArgs } from "../src/save.js";
import { renderMarkdown } from "../src/md-render.js";
import { mermaidToSvg } from "../src/mermaid-svg.js";
import { svgDonut, svgSparkline, svgHBars } from "../src/render-html.js";

const here = dirname(fileURLToPath(import.meta.url));
const serverPath = resolve(here, "..", "src", "server.js");
const distFile = join(pkgRoot(), "dist", "wiki-stats.json");
const repoRoot = defaultRepoRoot();
const KEYS = ["sprints", "activities", "skills", "concepts", "sources", "projects"];

const checks = [];
function check(name, ok, detail = "") {
  checks.push({ name, ok: !!ok });
  console.error(`  [${ok ? "PASS" : "FAIL"}] ${name}${detail ? " — " + detail : ""}`);
}
function pick(o, ks) {
  const r = {};
  for (const k of ks) r[k] = o[k];
  return r;
}
function opCountMap(list) {
  const m = {};
  for (const g of list.groups) m[g.op] = g.count;
  return JSON.stringify(m);
}

// ====================== A. stdio MCP ======================
const transport = new StdioClientTransport({ command: process.execPath, args: [serverPath] });
const client = new Client({ name: "smoke", version: "0.2.0" });

let toolsResult, dashRes, listRes, itemRes, badItemRes, docRes, badDocRes, connectErr;
let resourcesResult, dashReadRes, listReadRes;
let catRes, badCatRes;
let firstId = null;
const DOC_REF = "concepts/wiki-operations"; // #12: activity 아닌 wiki ref(mermaid 샘플 보유) — 일반화·네비 검증
try {
  await client.connect(transport);
  toolsResult = await client.listTools();
  dashRes = await client.callTool({ name: "status_dashboard", arguments: {} });
  listRes = await client.callTool({ name: "status_list", arguments: {} });
  // status_list 결과에서 첫 항목 id 를 골라 status_item 에 사용
  const listText = listRes?.content?.[0]?.text || "";
  try {
    const parsed = JSON.parse(listText);
    firstId = parsed?.groups?.[0]?.items?.[0]?.id || null;
  } catch { /* 아래 check 가 잡음 */ }
  if (firstId) itemRes = await client.callTool({ name: "status_item", arguments: { id: firstId } });
  badItemRes = await client.callTool({ name: "status_item", arguments: { id: "9999-99-99-999999-nope" } });
  // #12 A6: status_item 일반화 — wiki ref(activity 아님)도 해석
  docRes = await client.callTool({ name: "status_item", arguments: { id: DOC_REF } });
  badDocRes = await client.callTool({ name: "status_item", arguments: { id: "concepts/does-not-exist" } });
  // #13 A8: status_category(sprints) + bogus
  catRes = await client.callTool({ name: "status_category", arguments: { category: "sprints" } });
  badCatRes = await client.callTool({ name: "status_category", arguments: { category: "nope-not-a-category" } });
  // C 부(ext-apps): UI 리소스 열거 + read
  resourcesResult = await client.listResources();
  dashReadRes = await client.readResource({ uri: "ui://m1-dashboard/dashboard.html" });
  listReadRes = await client.readResource({ uri: "ui://m1-dashboard/list.html" });
} catch (e) {
  connectErr = e;
}

// A1. 핸드셰이크
check("A: 핸드셰이크(stdio connect)", !connectErr, connectErr ? connectErr.message : "");

// A2. tools/list — 정확히 4개(#13: status_category 추가), 이름 집합
const tools = (toolsResult && toolsResult.tools) || [];
const names = tools.map((t) => t.name).sort();
const EXPECT = ["status_category", "status_dashboard", "status_item", "status_list"];
check("A: tools/list 도구 4개", tools.length === 4, `len=${tools.length}`);
check("A: 도구 이름 = {category,dashboard,item,list}", JSON.stringify(names) === JSON.stringify(EXPECT), names.join(","));
// #15 G1: gate OFF(ALLOW_WRITE 미설정) → 쓰기 도구 status_page_save **부재**(읽기전용 안전 기본).
check("A: gate OFF — status_page_save 부재(읽기전용 기본)", !names.includes("status_page_save"), names.join(","));

// A3. status_dashboard — 6 키 정수 + 동치
let dash = null;
try { dash = JSON.parse(dashRes?.content?.[0]?.text || ""); } catch { /* */ }
check("A: status_dashboard 6 키 정수 ≥ 0", dash && KEYS.every((k) => Number.isInteger(dash[k]) && dash[k] >= 0), dash ? JSON.stringify(pick(dash, KEYS)) : "(none)");
check("A: sprints ≥ 1 (sanity)", dash && dash.sprints >= 1, dash ? `sprints=${dash.sprints}` : "");
const freshStats = computeWikiStats(repoRoot);
check("A: 동치 dashboard == computeWikiStats", dash && KEYS.every((k) => dash[k] === freshStats[k]), `tool=${dash ? JSON.stringify(pick(dash, KEYS)) : "?"} fresh=${JSON.stringify(pick(freshStats, KEYS))}`);

// A-charts(#14). status_dashboard payload 가 charts(차트 데이터) 를 싣는다 + 차트 동치(Σn==카운트, 드리프트 0).
const ch = dash?.charts;
const sumN = (arr) => (arr || []).reduce((s, x) => s + x.n, 0);
check("A: status_dashboard.charts 3 섹션(sprintStatus·byDay·ops)", !!(ch && ch.sprintStatus && ch.byDay && ch.ops), ch ? Object.keys(ch).join(",") : "(none)");
check("A: charts.sprintStatus Σcounts.n == dash.sprints(동치)", !!ch && sumN(ch.sprintStatus.counts) === dash.sprints && ch.sprintStatus.total === dash.sprints, ch ? `Σ=${sumN(ch.sprintStatus.counts)} sprints=${dash?.sprints}` : "");
check("A: charts.byDay Σdays.n == dash.activities(동치)", !!ch && sumN(ch.byDay.days) === dash.activities && ch.byDay.total === dash.activities, ch ? `Σ=${sumN(ch.byDay.days)} activities=${dash?.activities}` : "");
check("A: charts.ops Σops.n == dash.activities(동치)", !!ch && sumN(ch.ops.ops) === dash.activities && ch.ops.total === dash.activities, ch ? `Σ=${sumN(ch.ops.ops)} activities=${dash?.activities}` : "");

// A4. status_list — total≥1, Σcount==total, 동치
let list = null;
try { list = JSON.parse(listRes?.content?.[0]?.text || ""); } catch { /* */ }
const sumCount = list ? list.groups.reduce((s, g) => s + g.count, 0) : -1;
check("A: status_list total ≥ 1", list && list.total >= 1, list ? `total=${list.total}` : "");
check("A: Σ groups.count == total", list && sumCount === list.total, `Σ=${sumCount} total=${list ? list.total : "?"}`);
const freshList = listActivities(repoRoot);
check("A: 동치 list == listActivities", list && list.total === freshList.total && opCountMap(list) === opCountMap(freshList), list ? opCountMap(list) : "(none)");

// A5. status_item — 유효 id drill-down + 없는 id negative
let item = null;
try { item = JSON.parse(itemRes?.content?.[0]?.text || ""); } catch { /* */ }
const freshItem = firstId ? getActivity(repoRoot, firstId) : null;
check("A: status_item(유효 id) id 일치·title·body", item && item.id === firstId && item.title && item.title.length > 0 && item.body && item.body.length > 0, item ? `id=${item.id} titleLen=${item.title?.length} bodyLen=${item.body?.length}` : "(none)");
check("A: status_item 동치(== getActivity)", item && freshItem && item.id === freshItem.id && item.bytes === freshItem.bytes, item && freshItem ? `bytes ${item.bytes}==${freshItem.bytes}` : "");
check("A: status_item(없는 id) → isError(negative)", badItemRes && badItemRes.isError === true, badItemRes ? `isError=${badItemRes.isError}` : "(none)");

// A6. status_item 일반화(#12) — wiki ref(activity 아님) drill-down + 동치(== getDoc) + bogus ref negative
let doc = null;
try { doc = JSON.parse(docRes?.content?.[0]?.text || ""); } catch { /* */ }
const freshDoc = getDoc(repoRoot, DOC_REF);
check("A: status_item(wiki ref) body 반환 + kind", doc && doc.ref === DOC_REF && doc.body && doc.body.length > 0, doc ? `ref=${doc.ref} kind=${doc.kind} bodyLen=${doc.body?.length}` : "(none)");
check("A: status_item(wiki ref) 동치(== getDoc)", doc && freshDoc && doc.bytes === freshDoc.bytes && doc.title === freshDoc.title, doc && freshDoc ? `bytes ${doc.bytes}==${freshDoc.bytes}` : "");
check("A: status_item(없는 ref) → isError(negative)", badDocRes && badDocRes.isError === true, badDocRes ? `isError=${badDocRes.isError}` : "(none)");

// A8. status_category(#13) — sprints 목록 반환 + 동치(==listSprints·==computeWikiStats.sprints) + bogus isError
let cat = null;
try { cat = JSON.parse(catRes?.content?.[0]?.text || ""); } catch { /* */ }
const freshSprints = listSprints(repoRoot);
check("A: status_category(sprints) total≥1·items 배열", cat && cat.entity === "sprints" && cat.total >= 1 && Array.isArray(cat.items) && cat.items.length === cat.total, cat ? `entity=${cat.entity} total=${cat.total} items=${cat.items?.length}` : "(none)");
check("A: status_category 동치(== listSprints·count)", cat && cat.total === freshSprints.total && cat.total === freshStats.sprints && JSON.stringify(cat.items.map((i) => i.id)) === JSON.stringify(freshSprints.items.map((i) => i.id)), cat ? `tool=${cat.total} list=${freshSprints.total} count=${freshStats.sprints}` : "");
check("A: status_category(없는 category) → isError(negative)", badCatRes && badCatRes.isError === true, badCatRes ? `isError=${badCatRes.isError}` : "(none)");

// A7. 빌드 게이트 — 산출물 존재
check("A: 빌드 산출물 dist/wiki-stats.json 존재", existsSync(distFile), distFile);

// ====================== C. ext-apps MCP App (번들 클라이언트 App UI 리소스) ======================
const DASHBOARD_URI = "ui://m1-dashboard/dashboard.html";
const LIST_URI = "ui://m1-dashboard/list.html";
const APP_MIME = "text/html;profile=mcp-app";
const uiUri = (t) => t?._meta?.ui?.resourceUri ?? t?._meta?.["ui/resourceUri"] ?? null;

// C1. tools/list 의 App 도구에 _meta.ui.resourceUri (= "열림"의 핵심)
const dashTool = tools.find((t) => t.name === "status_dashboard");
const listTool = tools.find((t) => t.name === "status_list");
const itemTool = tools.find((t) => t.name === "status_item");
const catTool = tools.find((t) => t.name === "status_category");
check("C: status_dashboard _meta.ui.resourceUri == dashboard.html", uiUri(dashTool) === DASHBOARD_URI, uiUri(dashTool) || "(none)");
check("C: status_list _meta.ui.resourceUri == list.html", uiUri(listTool) === LIST_URI, uiUri(listTool) || "(none)");
check("C: status_item UI 리소스 없음(JSON 전용)", uiUri(itemTool) === null, String(uiUri(itemTool)));
check("C: status_category UI 리소스 없음(JSON 전용·#13)", uiUri(catTool) === null, String(uiUri(catTool)));

// C2. resources/list 에 두 uri 존재
const resUris = (resourcesResult?.resources || []).map((r) => r.uri);
check("C: resources/list 에 dashboard.html·list.html", resUris.includes(DASHBOARD_URI) && resUris.includes(LIST_URI), resUris.join(",") || "(none)");

// C3. resources/read → **번들된 ext-apps 클라이언트 App HTML** 실측 (#11 핵심 — #10 "정적 구워넣기" 대비 차이).
//   CSP 의 실제 관심 = 외부 "리소스 참조"(src=/href=/url(=http) 0. 번들 lib 코드의 https 문자열
//   (json-schema $id·UA "Cloudflare" 감지 등)은 리소스 로드가 아니므로 무관 — 단순 substring 스캔 금지(false positive).
const hasExternalRef = (html) => /(?:src|href)\s*=\s*["']https?:\/\//i.test(html) || /url\(\s*["']?https?:\/\//i.test(html);
// 번들 클라이언트 App 판정: doctype + 번들 script(module) + ext-apps 클라이언트 흔적 + 인라인 CSS + 외부 ref 0 + 도구별 흔적.
function isClientAppBundle(html, ...traces) {
  if (!html || !html.startsWith("<!doctype html")) return false;
  if (!html.includes('<script type="module"')) return false; // 번들된 클라이언트 App (정적 #10 엔 없던 핵심 차이)
  if (!html.includes("callServerTool")) return false;          // ext-apps 클라이언트 흔적(번들 JS 안)
  if (!html.includes("--accent")) return false;                // 인라인 CSS(STYLE)
  if (hasExternalRef(html)) return false;                      // 외부 리소스 로드 0
  return traces.every((t) => html.includes(t));
}
const dashHtml = dashReadRes?.contents?.[0];
const listHtml = listReadRes?.contents?.[0];
check("C: resources/read(dashboard) mime text/html;profile=mcp-app", dashHtml?.mimeType === APP_MIME, dashHtml?.mimeType || "(none)");
check(
  "C: read(dashboard) = 번들 클라이언트 App(<script module·App흔적·인라인CSS·<svg·외부ref 0)",
  isClientAppBundle(dashHtml?.text, "status_dashboard") && dashHtml.text.includes("<svg"), // dashboard 만 svgBars(차트)
  dashHtml?.text ? `len=${dashHtml.text.length} script=${dashHtml.text.includes('<script type="module"')} svg=${dashHtml.text.includes("<svg")} extRef=${hasExternalRef(dashHtml.text)}` : "(none)"
);
check("C: resources/read(list) mime text/html;profile=mcp-app", listHtml?.mimeType === APP_MIME, listHtml?.mimeType || "(none)");
check(
  "C: read(list) = 번들 클라이언트 App(<script module·App흔적·인라인CSS·외부ref 0)",
  isClientAppBundle(listHtml?.text, "status_list"), // list 는 svgBars 미사용(tree-shake) → <svg 미요구
  listHtml?.text ? `len=${listHtml.text.length} script=${listHtml.text.includes('<script type="module"')} extRef=${hasExternalRef(listHtml.text)}` : "(none)"
);

// C4(#12). 번들에 상호작용 뷰어 + 다색 팔레트 흔적 — 위키링크 네비(data-wikilink)·뷰 라우터(status_item 호출·
//   data-nav-back)·op 색 토큰(--op- 템플릿; --op-build 는 런타임 생성이라 정적 번들엔 --op- 까지만). 정직.
function has12Traces(html) {
  return !!html && html.includes("data-wikilink") && html.includes("--op-") && html.includes("status_item") && html.includes("data-nav-back");
}
check(
  "C: 번들에 #12 흔적(data-wikilink·--op-·status_item·data-nav-back)",
  has12Traces(dashHtml?.text) && has12Traces(listHtml?.text),
  dashHtml?.text ? `wl=${dashHtml.text.includes("data-wikilink")} op=${dashHtml.text.includes("--op-")} item=${dashHtml.text.includes("status_item")} back=${dashHtml.text.includes("data-nav-back")}` : "(none)"
);

// C5(#13). 번들에 카드 drill-down + 정렬 + 새로고침 흔적 — data-category(카드 클릭)·data-sort(정렬 th)·
//   status_category(카드→도구 호출)·data-nav-refresh(새로고침)·data-doc-ref(목록 행→문서). (정적 번들 JS 소스 문자열.)
function has13Traces(html) {
  return !!html && html.includes("data-category") && html.includes("data-sort") && html.includes("status_category") && html.includes("data-nav-refresh") && html.includes("data-doc-ref");
}
check(
  "C: 번들에 #13 흔적(data-category·data-sort·status_category·data-nav-refresh·data-doc-ref)",
  has13Traces(dashHtml?.text) && has13Traces(listHtml?.text),
  dashHtml?.text ? `cat=${dashHtml.text.includes("data-category")} sort=${dashHtml.text.includes("data-sort")} tool=${dashHtml.text.includes("status_category")} refresh=${dashHtml.text.includes("data-nav-refresh")} doc=${dashHtml.text.includes("data-doc-ref")}` : "(none)"
);

// C6(#14). 번들(dashboard)에 차트 흔적 — chart-donut·chart-spark·chart-hbars(차트 마크업 클래스) + sprintStatus(payload 키).
//   list 번들은 charts 미사용(dashboardBody tree-shake) → dashboard 만 검사(정직). svgDonut 등 함수명은 minify
//   리네임되므로 grep 안 함 — 실제 번들에 남는 클래스/키 문자열만 판정.
function has14Traces(html) {
  return !!html && html.includes("chart-donut") && html.includes("chart-spark") && html.includes("chart-hbars") && html.includes("sprintStatus");
}
check(
  "C: 번들(dashboard)에 #14 차트 흔적(chart-donut·chart-spark·chart-hbars·sprintStatus)",
  has14Traces(dashHtml?.text),
  dashHtml?.text ? `donut=${dashHtml.text.includes("chart-donut")} spark=${dashHtml.text.includes("chart-spark")} hbars=${dashHtml.text.includes("chart-hbars")} ss=${dashHtml.text.includes("sprintStatus")}` : "(none)"
);

// C7(#15). 번들(dashboard·list 둘 다)에 게이트된 편집 흔적 — status_page_save(쓰기 도구 호출·프로브)·data-edit-textarea
//   (에디터)·data-edit-save(저장 버튼). app-runtime 이 두 번들에 공통 포함되므로 둘 다 가져야 함. (정적 번들 JS 문자열.)
function has15Traces(html) {
  return !!html && html.includes("status_page_save") && html.includes("data-edit-textarea") && html.includes("data-edit-save");
}
check(
  "C: 번들(dashboard·list)에 #15 편집 흔적(status_page_save·data-edit-textarea·data-edit-save)",
  has15Traces(dashHtml?.text) && has15Traces(listHtml?.text),
  dashHtml?.text ? `save=${dashHtml.text.includes("status_page_save")} ta=${dashHtml.text.includes("data-edit-textarea")} btn=${dashHtml.text.includes("data-edit-save")}` : "(none)"
);

try { await client.close(); } catch { /* 종료 정리 실패는 판정 무관 */ }

// ====================== F. 게이트된 쓰기(#15) — gate ON stdio(env ALLOW_WRITE=1) ======================
// gate OFF(위 A)는 도구 0(읽기전용). 여기선 별도 서버를 ALLOW_WRITE=1 로 spawn 해 쓰기 도구를 **실측**:
//   5도구 · 라운드트립 무손실 · conflict 거부 · path 거부 · G3 frontmatter 서버권위 · audit. 가짜 ok 금지(§10).
// 검증용 임시 파일 = wiki/projects/.../​.smoke-write-probe.md (computeWikiStats 미집계 위치 · finally 삭제 · git 미추적).
const probeRef = "projects/m1-mcp-app-dashboard/.smoke-write-probe";
const probeFile = join(repoRoot, "wiki", probeRef + ".md");
const auditFile = join(pkgRoot(), "dist", "save-audit.jsonl");
const PROBE_ORIG = "---\nname: probe\ndescription: smoke write 게이트 검증\n---\n# 프로브\n원본 본문\n```mermaid\ngraph TD\n A-->B\n```\n";
let wClient = null, wTransport = null;
try {
  wTransport = new StdioClientTransport({ command: process.execPath, args: [serverPath], env: { ...process.env, ALLOW_WRITE: "1" } });
  wClient = new Client({ name: "smoke-write", version: "0.1.0" });
  await wClient.connect(wTransport);
  const wt = await wClient.listTools();
  const wNames = wt.tools.map((t) => t.name).sort();
  check("F: gate ON tools/list = 5(status_page_save 포함)", wt.tools.length === 5 && wNames.includes("status_page_save"), wNames.join(","));

  writeFileSync(probeFile, PROBE_ORIG); // 임시 검증 파일 생성(실제 위키 파일은 안 건드림)
  const callSave = async (args) => { const r = await wClient.callTool({ name: "status_page_save", arguments: args }); try { return JSON.parse(r?.content?.[0]?.text || ""); } catch { return null; } };
  const loadDoc = async () => { const r = await wClient.callTool({ name: "status_item", arguments: { id: probeRef } }); try { return JSON.parse(r?.content?.[0]?.text || ""); } catch { return null; } };

  // F2. getDoc 확장 필드(편집 read 측) — sha256(64 hex)·editBody·frontmatter, split 무손실.
  const d0 = await loadDoc();
  check("F: getDoc(probe) sha256(64)·editBody·frontmatter+editBody===body", !!d0 && /^[0-9a-f]{64}$/.test(d0.sha256 || "") && d0.frontmatter + d0.editBody === d0.body, d0 ? `sha=${d0.sha256?.slice(0, 8)} fmLen=${d0.frontmatter?.length}` : "(none)");

  // F3. 라운드트립 무손실 — editBody 그대로 저장 → sha 불변(byte-동일).
  const r1 = await callSave({ ref: probeRef, body: d0.editBody, baseSha256: d0.sha256, commit: false });
  check("F: round-trip ok:true · sha 불변(byte-동일·무손실)", !!r1 && r1.ok === true && r1.sha256After === d0.sha256, r1 ? `ok=${r1.ok} after=${r1.sha256After?.slice(0, 8)} base=${d0.sha256.slice(0, 8)}` : "(none)");

  // F4. 실제 편집 — 수정 body 저장 → 재로드 editBody == 수정본.
  const d1 = await loadDoc();
  const mod = d1.editBody + "\n추가 줄(smoke 편집).\n";
  const r2 = await callSave({ ref: probeRef, body: mod, baseSha256: d1.sha256, commit: false });
  const d2 = await loadDoc();
  check("F: 실제 편집 ok:true · 재로드 editBody==수정본", !!r2 && r2.ok === true && d2.editBody === mod, r2 ? `ok=${r2.ok} match=${d2?.editBody === mod}` : "(none)");

  // F5. conflict 거부(negative) — 잘못된 baseSha → reason conflict, 파일 불변.
  const r3 = await callSave({ ref: probeRef, body: "덮어쓰기 시도", baseSha256: "deadbeefdeadbeefdeadbeefdeadbeef", commit: false });
  const d3 = await loadDoc();
  check("F: conflict 거부(잘못된 baseSha) · 파일 불변", !!r3 && r3.ok === false && r3.reason === "conflict" && d3.editBody === mod, r3 ? `reason=${r3.reason} unchanged=${d3?.editBody === mod}` : "(none)");

  // F6. path 거부(negative) — .. 탈출 ref → reason path(쓰기 0).
  const r4 = await callSave({ ref: "../../../../etc/passwd", body: "x", baseSha256: "x", commit: false });
  check("F: path 거부(.. 탈출)", !!r4 && r4.ok === false && r4.reason === "path", r4 ? `reason=${r4.reason}` : "(none)");

  // F7. G3 frontmatter 서버 권위 — body 에 가짜 frontmatter 주입 → 디스크 frontmatter(name: probe) 보존, 가짜는 body 로 흡수.
  const d4 = await loadDoc();
  const inject = "---\nname: HACKED\n---\n탈취 본문\n";
  const r5 = await callSave({ ref: probeRef, body: inject, baseSha256: d4.sha256, commit: false });
  const d5 = await loadDoc();
  check(
    "F: G3 frontmatter 서버권위(주입해도 name=probe 유지 · HACKED 는 body)",
    !!r5 && r5.ok === true && d5.frontmatter.includes("name: probe") && !d5.frontmatter.includes("HACKED") && d5.editBody.includes("HACKED"),
    d5 ? `fm=${d5.frontmatter.replace(/\n/g, "|")}` : "(none)"
  );

  // F8. audit — 성공 save 후 dist/save-audit.jsonl 마지막 줄에 ref·sha256After.
  let auditOk = false, auditDetail = "";
  try {
    const lines = readFileSync(auditFile, "utf8").trim().split("\n").filter(Boolean);
    const last = JSON.parse(lines[lines.length - 1]);
    auditOk = last.ref === probeRef && /^[0-9a-f]{64}$/.test(last.sha256After || "");
    auditDetail = `ref=${last.ref} sha=${last.sha256After?.slice(0, 8)}`;
  } catch (e) { auditDetail = e.message; }
  check("F: audit JSONL 마지막 줄(ref·sha256After)", auditOk, auditDetail);
} catch (e) {
  check("F: 게이트된 쓰기 검증", false, e.message);
} finally {
  if (wClient) try { await wClient.close(); } catch { /* */ }
  if (existsSync(probeFile)) try { rmSync(probeFile); } catch { /* */ }
  check("F: probe 임시파일 정리(삭제 — 실제 위키 무변경)", !existsSync(probeFile), probeFile);
}

// ====================== U. 쓰기 경로 단위(node, 브라우저 없이) — #15 ======================
// split 무손실·sha 결정론·**git args = explicit pathspec(-- · rel · -A/'.' 부재)**. writeFileSync 0(순수 인자 검사).
{
  const withFm = "---\nname: x\ndescription: y\n---\n# T\n본문\n", noFm = "# T\n본문만\n";
  const a = splitFrontmatter(withFm), b = splitFrontmatter(noFm);
  check("U: splitFrontmatter(fm) 무손실(frontmatter+body===content)", a.frontmatter + a.body === withFm && a.frontmatter.includes("name: x"), "");
  check("U: splitFrontmatter(noFm) 무손실 · frontmatter 빈", b.frontmatter + b.body === noFm && b.frontmatter === "", "");
  check("U: sha256 결정론 · 64 hex", sha256("abc") === sha256("abc") && /^[0-9a-f]{64}$/.test(sha256("abc")), "");
  const addA = buildGitAddArgs("/repo", "wiki/x.md");
  const ciA = buildGitCommitArgs("/repo", "wiki/x.md", "msg");
  check("U: git add explicit pathspec(-- 포함 · rel · -A/'.' 부재)", addA.includes("--") && addA.includes("wiki/x.md") && !addA.includes("-A") && !addA.includes("."), addA.join(" "));
  check("U: git commit explicit pathspec(-- 포함 · rel · -A 부재)", ciA.includes("--") && ciA.includes("wiki/x.md") && !ciA.includes("-A"), ciA.join(" "));
}

// ====================== B. 로컬 HTTP 뷰 ======================
function waitForUrl(child, timeoutMs = 5000) {
  return new Promise((res) => {
    let buf = "";
    const t = setTimeout(() => res(null), timeoutMs);
    child.stderr.on("data", (d) => {
      buf += d.toString();
      const m = buf.match(/http:\/\/127\.0\.0\.1:\d+\//);
      if (m) { clearTimeout(t); res(m[0]); }
    });
    child.on("exit", () => { clearTimeout(t); res(null); });
  });
}

let httpChild = null;
try {
  httpChild = spawn(process.execPath, [serverPath, "--http", "127.0.0.1:0"], { stdio: ["ignore", "ignore", "pipe"] });
  const base = await waitForUrl(httpChild);
  check("B: --http 서버 listen + URL 출력", !!base, base || "(URL 미수신)");

  if (base) {
    // GET /
    const r = await fetch(base);
    const body = await r.text();
    const ct = r.headers.get("content-type") || "";
    check("B: GET / → 200", r.status === 200, `status=${r.status}`);
    check("B: GET / content-type text/html", ct.includes("text/html"), ct);
    check("B: GET / 본문에 통계 카드(sprints 값)", body.includes(`<div class="n">${freshStats.sprints}</div>`), `sprints=${freshStats.sprints}`);
    check("B: GET / 본문에 op 그룹 표", body.includes("activities — op"), "");
    check("B: GET / 본문에 인라인 <svg", body.includes("<svg"), "");
    // #12 (2) sources 카드 제거(표시 5키) — 카드 라벨 'sources' 부재.
    check("B: GET / sources 카드 제거(5키 표시)", !body.includes('class="k">sources</div>'), body.includes('class="k">sources</div>') ? "sources 카드 잔존" : "제거됨");
    // #12 (1) 다색 팔레트 — op 색칩 클래스(op-build) + 카드 톤 클래스(card-sprints) 흔적.
    check("B: GET / 다색 팔레트(op-build·card-sprints)", body.includes("op-build") && body.includes("card-sprints"), `op-build=${body.includes("op-build")} card-sprints=${body.includes("card-sprints")}`);
    // #13 (1) 카운트 카드 클릭 가능 — 5키 모두 data-category + 새로고침 버튼(navbtn data-nav-refresh 또는 href).
    const allCards = ["sprints", "activities", "skills", "concepts", "projects"].every((k) => body.includes(`data-category="${k}"`));
    check("B: GET / 카드 5키 모두 data-category(클릭 가능)", allCards, `allCards=${allCards}`);
    check("B: GET / 새로고침 버튼(navbtn)", body.includes('class="navbtn"') && body.includes("새로고침"), `navbtn=${body.includes('class="navbtn"')}`);

    // #14 차트 3종 인라인 SVG — donut(<circle)·sparkline(<polyline)·hbars(<rect) 각 존재 + 외부 리소스 참조 0.
    check("B: GET / 차트 donut(chart-donut + <circle)", body.includes("chart-donut") && body.includes("<circle"), `donut=${body.includes("chart-donut")} circle=${body.includes("<circle")}`);
    check("B: GET / 차트 sparkline(chart-spark + <polyline)", body.includes("chart-spark") && body.includes("<polyline"), `spark=${body.includes("chart-spark")} polyline=${body.includes("<polyline")}`);
    check("B: GET / 차트 hbars(chart-hbars + <rect)", body.includes("chart-hbars") && body.includes("<rect"), `hbars=${body.includes("chart-hbars")} rect=${body.includes("<rect")}`);
    check("B: GET / 차트 범례(legend)", body.includes('class="legend"'), `legend=${body.includes('class="legend"')}`);
    check("B: GET / 외부 리소스 참조 0(차트 포함)", !(/(?:src|href)\s*=\s*["']https?:\/\//i.test(body)), "ext-ref");

    // GET /item/<유효 id>
    if (firstId) {
      const ri = await fetch(`${base}item/${encodeURIComponent(firstId)}`);
      const ib = await ri.text();
      const expectTitle = freshItem ? freshItem.title : "";
      check("B: GET /item/<유효> → 200", ri.status === 200, `status=${ri.status}`);
      check("B: GET /item 본문에 activity title", expectTitle && ib.includes(expectTitle), expectTitle.slice(0, 30));
      // #12 (4) 본문이 raw <pre> 가 아니라 **md 렌더**(.md-body + 제목 md-h).
      check("B: GET /item md 렌더(.md-body·md-h)", ib.includes('class="md-body"') && ib.includes("md-h"), `mdBody=${ib.includes('class="md-body"')} mdH=${ib.includes("md-h")}`);
      // #15 http 는 항상 읽기전용 — write 도구 없음 → 에딧 affordance(data-edit) 부재.
      check("B: GET /item 에딧버튼 부재(http 읽기전용)", !ib.includes("data-edit"), `data-edit=${ib.includes("data-edit")}`);
    }
    // GET /item/<bogus> → 404
    const rb = await fetch(`${base}item/9999-99-99-999999-nope`);
    check("B: GET /item/<bogus> → 404", rb.status === 404, `status=${rb.status}`);

    // #12 (5) GET /doc/<ref> — 일반 위키 문서 뷰어(getDoc) + mermaid SVG 실렌더(브라우저 없이 결정론).
    const rd = await fetch(`${base}doc/${encodeURIComponent("concepts/wiki-operations")}`);
    const db = await rd.text();
    check("B: GET /doc/<concept ref> → 200", rd.status === 200, `status=${rd.status}`);
    check("B: GET /doc 본문 md 렌더 + mermaid <svg", db.includes('class="md-body"') && db.includes("<svg") && db.includes('class="mermaid"'), `mdBody=${db.includes('class="md-body"')} svg=${db.includes("<svg")}`);
    check("B: GET /doc 위키링크 네비(data-wikilink·href=/doc/)", db.includes("data-wikilink") && db.includes('href="/doc/'), `wl=${db.includes("data-wikilink")}`);
    const rdb = await fetch(`${base}doc/${encodeURIComponent("concepts/does-not-exist")}`);
    check("B: GET /doc/<bogus> → 404", rdb.status === 404, `status=${rdb.status}`);

    // #13 (3) GET /category/sprints — 카테고리 목록(정렬 표) + 행=data-doc-ref + 정렬 th(?sort=).
    const rc = await fetch(`${base}category/sprints?sort=title&dir=asc`);
    const cb = await rc.text();
    const refsOf = (html) => [...html.matchAll(/data-doc-ref="([^"]+)"/g)].map((m) => m[1]);
    const ascRefs = refsOf(cb);
    check("B: GET /category/sprints → 200", rc.status === 200, `status=${rc.status}`);
    check("B: GET /category 본문에 정렬 th(?sort=) + 행(data-doc-ref)", cb.includes("?sort=title") && ascRefs.length >= 1, `sortTh=${cb.includes("?sort=title")} rows=${ascRefs.length}`);
    check("B: GET /category 행 수 == computeWikiStats.sprints(카운트==목록)", ascRefs.length === freshStats.sprints, `rows=${ascRefs.length} count=${freshStats.sprints}`);
    // #13 (6) 정렬 실측 — asc vs desc 가 행 순서를 정확히 역전(결정론).
    const rd2 = await fetch(`${base}category/sprints?sort=title&dir=desc`);
    const descRefs = refsOf(await rd2.text());
    check("B: GET /category 정렬 역전(asc == desc.reverse)", ascRefs.length > 1 && JSON.stringify(ascRefs) === JSON.stringify([...descRefs].reverse()), `asc[0]=${ascRefs[0]?.slice(-20)} desc[0]=${descRefs[0]?.slice(-20)}`);
    // bogus category → 404
    const rcb = await fetch(`${base}category/nope-not-a-cat`);
    check("B: GET /category/<bogus> → 404", rcb.status === 404, `status=${rcb.status}`);
  }
} catch (e) {
  check("B: HTTP 뷰 검증", false, e.message);
} finally {
  if (httpChild) try { httpChild.kill(); } catch { /* */ }
}

// ====================== D. 순수 모듈 단위(node, 브라우저 없이) — md-render ======================
// 순수 hand-rolled 마크다운 렌더가 기대 DOM 을 만드는지 결정론 단위 검증(spec §5-D). 라이브러리 0.
{
  const sample = [
    "---", "name: demo", "description: 한 줄", "---",
    "# 제목1", "## 제목2",
    "**굵게** 와 *기울임* 과 `code` 그리고 단계 3 완료.",
    "- A", "- B", "  - 중첩", "1. 첫째", "2. 둘째", "",
    "> 인용 [[concepts/wiki-operations]]", "",
    "| 키 | 값 |", "|---|---|", "| a | 1 |", "",
    "```js", "const x = 1;", "```", "",
    "---", "외부 [구글](https://example.com) · 위키 [[index]].",
  ].join("\n");
  const html = renderMarkdown(sample, { wikiHref: (r) => "/doc/" + encodeURIComponent(r) });
  const want = (label, sub) => check(`D: md-render ${label}`, html.includes(sub), sub.length > 40 ? sub.slice(0, 40) + "…" : sub);
  want("제목 h1/h2", "<h1");
  want("제목 h2", "<h2");
  want("굵게", "<strong>");
  want("기울임", "<em>");
  want("인라인 코드", "<code>");
  want("목록 ul(중첩)", "<ul");
  want("목록 ol", "<ol");
  want("표", "<table");
  want("코드펜스", "<pre");
  want("blockquote", "<blockquote");
  want("hr", "<hr");
  want("위키링크 data-wikilink", 'data-wikilink="concepts/wiki-operations"');
  want("외부 링크 anchor", 'href="https://example.com"');
  want("frontmatter 칩", "fm-chip");
  // 회귀: " 단계 3 완료" 의 숫자가 토큰 센티넬 복원에 깨지지 않아야(plain text 보존).
  check("D: md-render 텍스트 숫자 보존(센티넬 무충돌)", html.includes("단계 3 완료"), "단계 3 완료");

  // ── mermaid SVG (정직: flowchart/graph 만 SVG, 그 외 null→fallback) ──
  const flow = "graph TD\n  A[계획] --> B(실행)\n  B --> C{검증 통과?}\n  C -->|예| D((완료))\n  C -->|아니오| B";
  const fsvg = mermaidToSvg(flow);
  check("D: mermaid flowchart → SVG(non-null)", !!fsvg && fsvg.includes("<svg"), fsvg ? `len=${fsvg.length}` : "null");
  check("D: mermaid 노드 모양(rect/diamond/circle) + CJK 라벨 + 엣지 라벨", !!fsvg && fsvg.includes("<polygon") && fsvg.includes("<ellipse") && fsvg.includes("계획") && fsvg.includes("검증 통과?") && fsvg.includes(">예<"), fsvg ? `poly=${fsvg.includes("<polygon")} ell=${fsvg.includes("<ellipse")}` : "null");
  check("D: mermaid LR 방향 SVG", !!mermaidToSvg("flowchart LR\n X[입력]-->Y[출력]"), "");
  // 미지원 타입 → null (정직 fallback의 근거)
  check("D: mermaid sequenceDiagram → null(미지원·정직)", mermaidToSvg("sequenceDiagram\n  A->>B: hi") === null, String(mermaidToSvg("sequenceDiagram\n  A->>B: hi")));
  check("D: mermaid classDiagram → null(미지원·정직)", mermaidToSvg("classDiagram\n  class A") === null, "");
  // md-render 통합: ```mermaid 펜스 → 지원=SVG·미지원=라벨 코드블록 fallback
  const mdFlow = renderMarkdown("```mermaid\ngraph TD\n A-->B\n```");
  check("D: md-render ```mermaid(flowchart) → <svg(div.mermaid)", mdFlow.includes('class="mermaid"') && mdFlow.includes("<svg"), `mermaidDiv=${mdFlow.includes('class="mermaid"')}`);
  const mdSeq = renderMarkdown("```mermaid\nsequenceDiagram\n A->>B: hi\n```");
  check("D: md-render ```mermaid(미지원) → fallback 코드블록(SVG 아님)", mdSeq.includes("mermaid-fallback") && !mdSeq.includes("<svg") && mdSeq.includes("SVG 미지원"), `fallback=${mdSeq.includes("mermaid-fallback")} svg=${mdSeq.includes("<svg")}`);
}

// ====================== E. enumerate 단위(node, 브라우저 없이) — #13 ======================
// 카운트==목록 동치(드리프트 0)·status 집합·ref 라운드트립(목록↔문서 무결성). 데이터레이어 결정론 실측(spec §5-E).
{
  const fresh = computeWikiStats(repoRoot);
  const enums = [
    { key: "sprints", fn: listSprints },
    { key: "skills", fn: listSkills },
    { key: "concepts", fn: listConcepts },
    { key: "projects", fn: listProjects },
  ];
  // E15. 각 enumerate total == computeWikiStats 해당 키 (카운트==목록 동치).
  for (const { key, fn } of enums) {
    const r = fn(repoRoot);
    check(`E: ${key} 카운트==목록 동치 (total == computeWikiStats.${key})`, r.total === fresh[key] && r.items.length === r.total, `total=${r.total} items=${r.items.length} count=${fresh[key]}`);
  }
  // E15b. listCategory 디스패치 == 직접 호출 (도구 경로 동치).
  check("E: listCategory(sprints) == listSprints", JSON.stringify(listCategory(repoRoot, "sprints")) === JSON.stringify(listSprints(repoRoot)), "");
  check("E: listCategory(없는 category) == null", listCategory(repoRoot, "nope") === null, String(listCategory(repoRoot, "nope")));
  // E16. sprint status ∈ {완료,진행} · 최소 1개 완료 · lastUpdated 가 타임스탬프(정렬 가능).
  const sp = listSprints(repoRoot);
  const statusOk = sp.items.every((i) => i.status === "완료" || i.status === "진행");
  const someDone = sp.items.some((i) => i.status === "완료");
  const tsOk = sp.items.every((i) => /^\d{4}-\d{2}-\d{2}-\d{6}$/.test(i.lastUpdated));
  check("E: listSprints status ∈ {완료,진행} · 최소 1 완료", statusOk && someDone, `statusOk=${statusOk} someDone=${someDone}`);
  check("E: listSprints lastUpdated 전부 타임스탬프(정렬 가능)", tsOk, tsOk ? "ok" : sp.items.map((i) => i.lastUpdated).join(","));
  // E16b(회귀·정직 함정): 본문에 **인라인** "- [ ]"(prose 언급)가 있어도 줄머리 미완료 체크박스가 없으면 "완료".
  //   status 파서가 line-anchored 여야 함(인라인 언급에 안 속음) — 이 sprint(#13) 자체가 그 케이스.
  const self = sp.items.find((i) => i.id.includes("card-drilldown-category-refresh"));
  check("E: status line-anchored(인라인 '- [ ]' prose 에 안 속음 → #13 완료)", !!self && self.status === "완료", self ? `#13=${self.status}` : "(self not found)");
  // E17. 모든 enumerate 의 모든 ref 가 getDoc 으로 열림 (목록↔문서 라운드트립 무결성).
  const badRefs = [];
  for (const { fn } of enums) for (const it of fn(repoRoot).items) if (!getDoc(repoRoot, it.ref)) badRefs.push(it.ref);
  check("E: 모든 enumerate ref → getDoc non-null(라운드트립)", badRefs.length === 0, badRefs.length ? badRefs.join("; ") : "ALL OK");
}

// ====================== E-charts. 집계 단위(#14) — 동치·형태 불변·순수 차트 렌더 ======================
// 차트 수치 날조 0 게이트: 집계 Σn == computeWikiStats 해당 키(드리프트 0) + 단일 status/op 출처 일치 +
// 형태 불변(일자 오름차순·op 내림차순) + 순수 렌더(빈/단일점 graceful). 데이터레이어 결정론 실측(spec §5-E18~20).
{
  const fresh = computeWikiStats(repoRoot);
  const ssc = sprintStatusCounts(repoRoot);
  const abd = activitiesByDay(repoRoot);
  const opc = opCounts(repoRoot);
  const sN = (arr) => arr.reduce((s, x) => s + x.n, 0);
  // E18. 집계 3종 동치 (Σn == computeWikiStats 해당 키 == 집계 total, 드리프트 0).
  check("E: sprintStatusCounts Σn == computeWikiStats.sprints(동치)", sN(ssc.counts) === fresh.sprints && ssc.total === fresh.sprints, `Σ=${sN(ssc.counts)} sprints=${fresh.sprints}`);
  check("E: activitiesByDay Σn == computeWikiStats.activities(동치)", sN(abd.days) === fresh.activities && abd.total === fresh.activities, `Σ=${sN(abd.days)} activities=${fresh.activities}`);
  check("E: opCounts Σn == computeWikiStats.activities(동치)", sN(opc.ops) === fresh.activities && opc.total === fresh.activities, `Σ=${sN(opc.ops)} activities=${fresh.activities}`);
  // E18b. opCounts 분포 == listActivities 분포 · sprintStatusCounts 분포 == listSprints status 분포 (단일 출처 — 드리프트 0).
  const la = listActivities(repoRoot);
  const laMap = JSON.stringify(la.groups.map((g) => [g.op, g.count]).sort());
  const ocMap = JSON.stringify(opc.ops.map((o) => [o.op, o.n]).sort());
  check("E: opCounts 분포 == listActivities op 분포(단일 출처)", laMap === ocMap, ocMap);
  const sp = listSprints(repoRoot);
  const spDist = {}; for (const it of sp.items) spDist[it.status] = (spDist[it.status] || 0) + 1;
  const sscDist = Object.fromEntries(ssc.counts.map((c) => [c.status, c.n]));
  check("E: sprintStatusCounts 분포 == listSprints status 분포(단일 출처)", JSON.stringify(spDist) === JSON.stringify(sscDist), `${JSON.stringify(sscDist)} vs ${JSON.stringify(spDist)}`);
  // E19. 형태 불변: byDay 일자 오름차순 + 각 YYYY-MM-DD · opCounts n 내림차순.
  const daysAsc = JSON.stringify(abd.days.map((d) => d.day)) === JSON.stringify([...abd.days.map((d) => d.day)].sort());
  const dayFmt = abd.days.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.day));
  check("E: activitiesByDay 일자 오름차순 + YYYY-MM-DD 형식", daysAsc && dayFmt, `asc=${daysAsc} fmt=${dayFmt}`);
  const opsDesc = opc.ops.every((o, i) => i === 0 || opc.ops[i - 1].n >= o.n);
  check("E: opCounts n 내림차순", opsDesc, opc.ops.map((o) => `${o.op}:${o.n}`).join(","));
  // E20. 순수 차트 렌더 단위 — 비어있지 않은 <svg> 산출 + 빈/단일점 입력 graceful(throw 0).
  const donut = svgDonut(ssc.counts.map((c) => ({ label: c.status, n: c.n })), { total: ssc.total });
  const spark = svgSparkline(abd.days.map((d) => ({ label: d.day, n: d.n })));
  const hbars = svgHBars(opc.ops.map((o) => ({ label: o.op, n: o.n })));
  check("E: svgDonut/Sparkline/HBars → 비어있지 않은 <svg>", donut.includes("<svg") && spark.includes("<svg") && hbars.includes("<svg"), `donut=${donut.includes("<svg")} spark=${spark.includes("<svg")} hbars=${hbars.includes("<svg")}`);
  let graceful = true;
  try { svgDonut([]); svgSparkline([]); svgHBars([]); svgSparkline([{ label: "2026-06-24", n: 3 }]); } catch { graceful = false; }
  check("E: 빈/단일점 차트 입력 graceful(throw 0)", graceful, graceful ? "ok" : "threw");
}

// ====================== 판정 ======================
const failed = checks.filter((c) => !c.ok);
if (failed.length) {
  console.error(`\nSMOKE FAIL — ${failed.length}/${checks.length} 실패: ${failed.map((c) => c.name).join("; ")}`);
  process.exit(1);
} else {
  console.error(`\nSMOKE PASS — ${checks.length}/${checks.length} 통과.`);
  process.exit(0);
}
