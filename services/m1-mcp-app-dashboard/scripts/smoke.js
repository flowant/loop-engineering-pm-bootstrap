// smoke — 코드의 결정론 검증 게이트(위키 lint 에 해당). spec §5.
// A. stdio MCP: JSON-RPC tools/list(3) + tools/call(status_dashboard·status_list·status_item) + 동치 + 게이트.
// B. 로컬 HTTP 뷰: --http spawn → 실제 URL 파싱 → GET / · GET /item/<id> · 404.
// C. ext-apps MCP App: tools/list 의 _meta.ui.resourceUri + resources/list(2 uri) + resources/read 가
//    **번들된 ext-apps 클라이언트 App HTML**(<script type=module·App 흔적·인라인 CSS/SVG·외부 ref 0) 실측 (#11).
// 하나라도 FAIL 이면 exit 1 (가짜 PASS 금지, §10 정직).

import { existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { computeWikiStats, listActivities, getActivity, getDoc, defaultRepoRoot, pkgRoot } from "../src/wiki-stats.js";
import { renderMarkdown } from "../src/md-render.js";
import { mermaidToSvg } from "../src/mermaid-svg.js";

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
  // C 부(ext-apps): UI 리소스 열거 + read
  resourcesResult = await client.listResources();
  dashReadRes = await client.readResource({ uri: "ui://m1-dashboard/dashboard.html" });
  listReadRes = await client.readResource({ uri: "ui://m1-dashboard/list.html" });
} catch (e) {
  connectErr = e;
}

// A1. 핸드셰이크
check("A: 핸드셰이크(stdio connect)", !connectErr, connectErr ? connectErr.message : "");

// A2. tools/list — 정확히 3개, 이름 집합
const tools = (toolsResult && toolsResult.tools) || [];
const names = tools.map((t) => t.name).sort();
const EXPECT = ["status_dashboard", "status_item", "status_list"];
check("A: tools/list 도구 3개", tools.length === 3, `len=${tools.length}`);
check("A: 도구 이름 = {dashboard,list,item}", JSON.stringify(names) === JSON.stringify(EXPECT), names.join(","));

// A3. status_dashboard — 6 키 정수 + 동치
let dash = null;
try { dash = JSON.parse(dashRes?.content?.[0]?.text || ""); } catch { /* */ }
check("A: status_dashboard 6 키 정수 ≥ 0", dash && KEYS.every((k) => Number.isInteger(dash[k]) && dash[k] >= 0), dash ? JSON.stringify(pick(dash, KEYS)) : "(none)");
check("A: sprints ≥ 1 (sanity)", dash && dash.sprints >= 1, dash ? `sprints=${dash.sprints}` : "");
const freshStats = computeWikiStats(repoRoot);
check("A: 동치 dashboard == computeWikiStats", dash && KEYS.every((k) => dash[k] === freshStats[k]), `tool=${dash ? JSON.stringify(pick(dash, KEYS)) : "?"} fresh=${JSON.stringify(pick(freshStats, KEYS))}`);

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
check("C: status_dashboard _meta.ui.resourceUri == dashboard.html", uiUri(dashTool) === DASHBOARD_URI, uiUri(dashTool) || "(none)");
check("C: status_list _meta.ui.resourceUri == list.html", uiUri(listTool) === LIST_URI, uiUri(listTool) || "(none)");
check("C: status_item UI 리소스 없음(JSON 전용)", uiUri(itemTool) === null, String(uiUri(itemTool)));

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

try { await client.close(); } catch { /* 종료 정리 실패는 판정 무관 */ }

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

    // GET /item/<유효 id>
    if (firstId) {
      const ri = await fetch(`${base}item/${encodeURIComponent(firstId)}`);
      const ib = await ri.text();
      const expectTitle = freshItem ? freshItem.title : "";
      check("B: GET /item/<유효> → 200", ri.status === 200, `status=${ri.status}`);
      check("B: GET /item 본문에 activity title", expectTitle && ib.includes(expectTitle), expectTitle.slice(0, 30));
      // #12 (4) 본문이 raw <pre> 가 아니라 **md 렌더**(.md-body + 제목 md-h).
      check("B: GET /item md 렌더(.md-body·md-h)", ib.includes('class="md-body"') && ib.includes("md-h"), `mdBody=${ib.includes('class="md-body"')} mdH=${ib.includes("md-h")}`);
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

// ====================== 판정 ======================
const failed = checks.filter((c) => !c.ok);
if (failed.length) {
  console.error(`\nSMOKE FAIL — ${failed.length}/${checks.length} 실패: ${failed.map((c) => c.name).join("; ")}`);
  process.exit(1);
} else {
  console.error(`\nSMOKE PASS — ${checks.length}/${checks.length} 통과.`);
  process.exit(0);
}
