// 로컬 stdio MCP 서버 — 도구 3개(status_dashboard·status_list·status_item)로 이 위키 자기 상태를 노출.
// status_dashboard·status_list = ext-apps **MCP App 도구**(_meta.ui.resourceUri → 호스트가 UI 리소스를
// iframe 으로 렌더). #11: UI 리소스 = **번들된 ext-apps 클라이언트 App**(dist/<app>.html — import App→connect→
// render). #10 의 정적 구워넣은 HTML 은 클라이언트 부트스트랩이 없어 호스트가 App 세션을 못 만들어 미렌더였다.
// status_item = JSON 전용(drill-down). 전송 = stdio(기본). 보너스 --http(plain HTML 뷰). 원격/OAuth/외부 CDN 0.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createServer } from "node:http";
import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerAppTool, registerAppResource, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { computeDashboard, listActivities, getDoc, listCategory, CATEGORIES, defaultRepoRoot, pkgRoot } from "./wiki-stats.js";
import { savePage } from "./save.js";
import { renderDashboard, renderItem, renderDoc, renderCategory, render404, renderGate } from "./render.js";

const repoRoot = defaultRepoRoot();
const distDir = join(pkgRoot(), "dist");
const distFile = join(distDir, "wiki-stats.json");

// 빌드 게이트(m1 미러, spec §4): 산출물 없으면 데이터 거부. 3 도구 + HTTP 뷰 공통.
function gateOpen() {
  return existsSync(distFile);
}
function gateError() {
  return {
    isError: true,
    content: [{ type: "text", text: `빌드 산출물(${distFile}) 없음 — 'npm run build' 를 먼저 실행하세요.` }],
  };
}
function jsonResult(obj) {
  return { content: [{ type: "text", text: JSON.stringify(obj, null, 2) }] };
}

const server = new McpServer({ name: "m1-mcp-app-dashboard", version: "0.8.0" });

// #15 G1 deny-by-default 쓰기 게이트: ALLOW_WRITE===1 **그리고 stdio 전송**일 때만 쓰기 도구를 등록한다.
//   안 켜면(또는 --http) status_page_save 가 tools/list 에 **아예 없음** = 읽기전용 안전 기본. write 는 stdio 전용.
//   (parseHttpArg 는 함수 선언이라 hoist — 아래 정의를 여기서 호출 가능.)
const allowWrite = process.env.ALLOW_WRITE === "1" && !parseHttpArg(process.argv.slice(2));

// --- ext-apps UI 리소스 uri (status_dashboard·status_list 가 _meta.ui.resourceUri 로 가리킨다 = "열림"의 핵심) ---
const DASHBOARD_URI = "ui://m1-dashboard/dashboard.html"; // ui://<ns>/<app>.html
const LIST_URI = "ui://m1-dashboard/list.html";

// 도구 1: status_dashboard — ext-apps **App 도구**. 6 키 카운트 JSON(모델용 content) + _meta.ui →
// 호스트가 dashboard.html UI 리소스를 iframe 으로 렌더(사람용 시각 대시보드). 게이트 유지. (spec §3a)
registerAppTool(
  server,
  "status_dashboard",
  {
    title: "Wiki Status Dashboard",
    description:
      "이 Loop Engineering 위키의 자기 상태 통계(sprint·activity·skill·concept·source·project 카운트)와 차트 데이터(charts: sprint status 분포·일자별 activity·op 분포)를 반환한다. 결정론·LLM 0·네트워크 0. 호스트는 _meta.ui 의 UI 리소스(시각 대시보드·인라인 SVG 차트)를 iframe 으로 렌더한다.",
    inputSchema: {},
    _meta: { ui: { resourceUri: DASHBOARD_URI } },
  },
  async () => (gateOpen() ? jsonResult(computeDashboard(repoRoot)) : gateError())
);

// 도구 2: status_list — ext-apps **App 도구**. activities op별 그룹 JSON + _meta.ui →
// 호스트가 list.html UI 리소스(op 그룹 표)를 iframe 으로 렌더. 게이트 유지. (spec §3b)
registerAppTool(
  server,
  "status_list",
  {
    title: "Activity List (grouped by op)",
    description:
      "activities 를 op(event: ingest/query/lint/refactor/build/…) 별로 그룹·정렬해 리스트로 반환한다. 각 항목 = {id, timestamp, title}. 호스트는 _meta.ui 의 UI 리소스(op 그룹 표)를 iframe 으로 렌더한다.",
    inputSchema: {},
    _meta: { ui: { resourceUri: LIST_URI } },
  },
  async () => (gateOpen() ? jsonResult(listActivities(repoRoot)) : gateError())
);

// UI 리소스 ×2 — #11: 핸들러가 **번들된 ext-apps 클라이언트 App**(dist/<app>.html)을 readFileSync 로 읽어
// 반환한다. (#10 의 "위키 live 읽어 정적 HTML 구워넣기" 를 "번들된 클라이언트 App HTML" 로 교체 — 정적
// HTML 은 호스트가 App 세션을 못 만들어 미렌더였기 때문.) 데이터는 도구 결과(JSON)로 App 이 받아 live 렌더.
// 게이트(데이터 산출물 또는 번들 미존재)시 게이트 HTML(빌드 게이트 일관, spec §4).
const APP_BUNDLE = { [DASHBOARD_URI]: "dashboard.html", [LIST_URI]: "list.html" };
function appResourceText(uri) {
  if (!gateOpen()) return renderGate(distFile);
  const bundle = join(distDir, APP_BUNDLE[uri]);
  if (!existsSync(bundle)) return renderGate(distFile); // UI 번들 미빌드 → 게이트 HTML
  return readFileSync(bundle, "utf8"); // 번들된 클라이언트 App (vite-plugin-singlefile 단일 인라인 HTML)
}
registerAppResource(
  server,
  "Wiki Status Dashboard (UI)",
  DASHBOARD_URI,
  { mimeType: RESOURCE_MIME_TYPE },
  async () => ({
    contents: [{ uri: DASHBOARD_URI, mimeType: RESOURCE_MIME_TYPE, text: appResourceText(DASHBOARD_URI) }],
  })
);
registerAppResource(
  server,
  "Activities by op (UI)",
  LIST_URI,
  { mimeType: RESOURCE_MIME_TYPE },
  async () => ({
    contents: [{ uri: LIST_URI, mimeType: RESOURCE_MIME_TYPE, text: appResourceText(LIST_URI) }],
  })
);

// 도구 3: status_item — JSON 전용(drill-down 뷰어가 소비). #12: activity stem 뿐 아니라 **wiki ref**
// (concepts/x·skills/y·index·projects/.../README 등)도 해석(getDoc) = 뷰어의 [[ref]] 앱 내 네비 백엔드. (spec §3c)
server.registerTool(
  "status_item",
  {
    title: "Wiki Doc Item (drill-down)",
    description:
      "위키 md 문서 1개의 파싱 meta(title·op/kind·timestamp·related links)와 본문(raw markdown)을 반환한다. id = activity 파일명 stem **또는** wiki ref(예: 'concepts/wiki-operations', 'skills/build-mcp-tool', 'index'). 뷰어의 [[ref]] 네비가 이 도구를 재호출한다.",
    inputSchema: { id: z.string().describe("activity stem 또는 wiki ref (예: 2026-06-24-...-build / concepts/wiki-operations / index)") },
  },
  async ({ id }) => {
    if (!gateOpen()) return gateError();
    const item = getDoc(repoRoot, id);
    if (!item) {
      return { isError: true, content: [{ type: "text", text: `위키 문서 없음/잘못된 ref: ${id}` }] };
    }
    return jsonResult(item);
  }
);

// 도구 4: status_category — JSON 전용(status_item 동형). #13: 카운트 카드 클릭의 백엔드 = 그 카테고리 enumerate
//   목록(sprints·skills·concepts·projects). 각 {id,title,status,lastUpdated,scope,ref}. total==computeWikiStats 해당 키
//   (카운트==목록 동치). activities 는 status_list(op 그룹) 재사용 — 미포함. 잘못된 category → isError. (spec §3)
server.registerTool(
  "status_category",
  {
    title: "Wiki Category List",
    description:
      "한 카테고리(sprints·skills·concepts·projects)의 위키 항목 목록을 반환한다. 각 항목 = {id, title, status, lastUpdated, scope, ref}. total 은 status_dashboard 카운트와 동치(카운트==목록). 결정론·LLM 0·네트워크 0·read-only. activities 는 status_list 를 쓴다. 뷰어의 카드 클릭이 이 도구를 호출한다.",
    inputSchema: { category: z.string().describe("카테고리: sprints | skills | concepts | projects (그 외 = isError; activities 는 status_list 사용)") },
  },
  async ({ category }) => {
    if (!gateOpen()) return gateError();
    const payload = listCategory(repoRoot, category);
    if (!payload) {
      return { isError: true, content: [{ type: "text", text: `알 수 없는 카테고리: ${category} (가능: ${CATEGORIES.join(", ")})` }] };
    }
    return jsonResult(payload);
  }
);

// 도구 5(게이트): status_page_save — **유일한 쓰기 도구**(#15). G1 으로 allowWrite 일 때만 등록(위 deny-by-default).
//   클라는 body(editBody)만 보냄 → 서버가 디스크 frontmatter 재부착(G3) · baseSha256 낙관 동시성(G4) · realpath
//   경로 confine(G2) · audit/explicit-pathspec git(G6) = savePage. 가짜 ok 금지(거부는 실제 ok:false). (spec §3)
if (allowWrite) {
  server.registerTool(
    "status_page_save",
    {
      title: "Save Wiki Page (gated write)",
      description:
        "위키 .md 문서 1개의 본문(body=editBody, frontmatter 뒤)을 저장한다. **게이트 쓰기**: frontmatter 는 서버 권위(클라가 못 건드림 — 서버가 디스크 것 재부착), baseSha256 낙관 동시성(불일치=conflict 거부), 경로 confine(wiki/ 밖·심링크·.. 거부=path). ALLOW_WRITE=1·stdio 전송일 때만 노출(안 켜면 읽기전용). 반환 {ok:true,bytesAfter,sha256After,committed} 또는 {ok:false,reason:'conflict'|'path'|'gate'}.",
      inputSchema: {
        ref: z.string().describe("위키 ref (예: concepts/wiki-operations · projects/<id>/README · index)"),
        body: z.string().describe("editBody = frontmatter 뒤 본문(서버가 디스크 frontmatter 를 재부착). mermaid 펜스 포함 가능."),
        baseSha256: z.string().describe("로드 시 getDoc.sha256 (전체 파일). 현재 디스크 sha 와 불일치 → conflict(낙관 동시성)."),
        commit: z.boolean().optional().describe("git 커밋 여부(기본 false — 데모 스팸 방지). true 면 변경 파일만 explicit pathspec 커밋."),
      },
    },
    async ({ ref, body, baseSha256, commit }) => {
      if (!gateOpen()) return jsonResult({ ok: false, reason: "gate" }); // 빌드 산출물 없음 = gate
      return jsonResult(savePage(repoRoot, { ref, body, baseSha256, commit: commit === true, distDir }));
    }
  );
}

// --- 전송 분기 ---
function parseHttpArg(argv) {
  const i = argv.indexOf("--http");
  if (i === -1) return null;
  const addr = argv[i + 1] || "127.0.0.1:0";
  const [host, portStr] = addr.includes(":") ? addr.split(":") : ["127.0.0.1", addr];
  return { host: host || "127.0.0.1", port: Number(portStr) || 0 };
}

const httpAddr = parseHttpArg(process.argv.slice(2));

if (httpAddr) {
  // (2) 로컬 HTTP 뷰 모드 — 같은 데이터레이어를 plain HTML 로 렌더. 외부 네트워킹 0.
  const httpServer = createServer((req, res) => {
    const send = (status, html) =>
      res.writeHead(status, { "content-type": "text/html; charset=utf-8" }).end(html);
    const url = new URL(req.url, "http://localhost");
    if (req.method !== "GET") return send(405, render404(req.url));
    if (!gateOpen()) return send(503, renderGate(distFile));
    if (url.pathname === "/") return send(200, renderDashboard(repoRoot, { buildArtifactPresent: true }));
    const m = url.pathname.match(/^\/item\/(.+)$/);
    if (m) {
      const html = renderItem(repoRoot, decodeURIComponent(m[1]));
      return html ? send(200, html) : send(404, render404(m[1]));
    }
    // #12 /doc/<ref> — 일반 위키 문서 뷰어(getDoc). [[ref]] 네비를 브라우저 없이 결정론 검증(smoke B).
    const d = url.pathname.match(/^\/doc\/(.+)$/);
    if (d) {
      const html = renderDoc(repoRoot, decodeURIComponent(d[1]));
      return html ? send(200, html) : send(404, render404(d[1]));
    }
    // #13 /category/<cat>?sort=&dir= — 카테고리 목록(정렬 표). 카드 클릭·정렬을 브라우저 없이 결정론 검증(smoke B).
    const c = url.pathname.match(/^\/category\/([^/]+)$/);
    if (c) {
      const sort = { col: url.searchParams.get("sort"), dir: url.searchParams.get("dir") };
      const html = renderCategory(repoRoot, decodeURIComponent(c[1]), { sort: sort.col ? sort : null });
      return html ? send(200, html) : send(404, render404(c[1]));
    }
    return send(404, render404(url.pathname));
  });
  httpServer.listen(httpAddr.port, httpAddr.host, () => {
    const { address, port } = httpServer.address();
    const host = address === "::" || address === "0.0.0.0" ? "127.0.0.1" : address;
    // smoke 가 이 줄을 파싱해 실제 포트를 얻는다(포트 0 → OS 할당).
    console.error(`[http] LISTENING http://${host}:${port}/`);
  });
} else {
  // (1) stdio MCP 모드(기본)
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`[server] m1-mcp-app-dashboard MCP(stdio) 연결됨. App 도구: status_dashboard·status_list(_meta.ui→번들 클라이언트 App) · JSON 도구: status_item·status_category. UI 리소스 2(dist/<app>.html). 쓰기(status_page_save): ${allowWrite ? "활성(ALLOW_WRITE=1)" : "비활성(읽기전용 — ALLOW_WRITE 미설정)"}.`);
}
