// 로컬 stdio MCP 서버 — 도구 3개(status_dashboard·status_list·status_item)로 이 위키 자기 상태를 노출.
// status_dashboard·status_list = ext-apps **MCP App 도구**(_meta.ui.resourceUri → 호스트가 UI 리소스를
// iframe 으로 렌더 = Claude Desktop 에서 시각 대시보드가 "열림"). status_item = JSON 전용(drill-down).
// 전송 = stdio(기본, MCP). 보너스 --http 127.0.0.1:PORT(plain HTML 뷰, dev/curl). 원격/OAuth/외부 CDN 0(spec §1).

import { existsSync } from "node:fs";
import { join } from "node:path";
import { createServer } from "node:http";
import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerAppTool, registerAppResource, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { computeWikiStats, listActivities, getActivity, defaultRepoRoot, pkgRoot } from "./wiki-stats.js";
import { renderDashboard, renderList, renderItem, render404, renderGate } from "./render.js";

const repoRoot = defaultRepoRoot();
const distFile = join(pkgRoot(), "dist", "wiki-stats.json");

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

const server = new McpServer({ name: "m1-mcp-app-dashboard", version: "0.2.0" });

// --- ext-apps UI 리소스 uri (status_dashboard·status_list 가 _meta.ui.resourceUri 로 가리킨다 = "열림"의 핵심) ---
const DASHBOARD_URI = "ui://m1-dashboard/dashboard.html"; // ui://<ns>/<app>.html
const LIST_URI = "ui://m1-dashboard/list.html";
const APP_VIEW_LABEL = "MCP App (ext-apps · Claude Desktop)";

// 도구 1: status_dashboard — ext-apps **App 도구**. 6 키 카운트 JSON(모델용 content) + _meta.ui →
// 호스트가 dashboard.html UI 리소스를 iframe 으로 렌더(사람용 시각 대시보드). 게이트 유지. (spec §3a)
registerAppTool(
  server,
  "status_dashboard",
  {
    title: "Wiki Status Dashboard",
    description:
      "이 Loop Engineering 위키의 자기 상태 통계(sprint·activity·skill·concept·source·project 카운트)를 반환한다. 결정론·LLM 0·네트워크 0. 호스트는 _meta.ui 의 UI 리소스(시각 대시보드)를 iframe 으로 렌더한다.",
    inputSchema: {},
    _meta: { ui: { resourceUri: DASHBOARD_URI } },
  },
  async () => (gateOpen() ? jsonResult(computeWikiStats(repoRoot)) : gateError())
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

// UI 리소스 ×2 — 핸들러가 위키를 **live 로 읽어 HTML 생성**(데이터 구워넣기 → iframe 이 그대로 렌더).
// render.js 재사용(itemLinks=false 정적, CSP-safe). 게이트 거짓이면 게이트 HTML(빌드 게이트 일관). (spec §4)
registerAppResource(
  server,
  "Wiki Status Dashboard (UI)",
  DASHBOARD_URI,
  { mimeType: RESOURCE_MIME_TYPE },
  async () => ({
    contents: [
      {
        uri: DASHBOARD_URI,
        mimeType: RESOURCE_MIME_TYPE,
        text: gateOpen()
          ? renderDashboard(repoRoot, { itemLinks: false, viewLabel: APP_VIEW_LABEL })
          : renderGate(distFile),
      },
    ],
  })
);
registerAppResource(
  server,
  "Activities by op (UI)",
  LIST_URI,
  { mimeType: RESOURCE_MIME_TYPE },
  async () => ({
    contents: [
      {
        uri: LIST_URI,
        mimeType: RESOURCE_MIME_TYPE,
        text: gateOpen()
          ? renderList(repoRoot, { itemLinks: false, viewLabel: APP_VIEW_LABEL })
          : renderGate(distFile),
      },
    ],
  })
);

// 도구 3: status_item — JSON 전용(drill-down — 정적 iframe·navigation 0 환경에 UI 부적합). (spec §3c)
server.registerTool(
  "status_item",
  {
    title: "Activity Item (drill-down)",
    description:
      "activity .md 1개의 파싱 meta(title·op·timestamp·related links)와 본문(raw markdown)을 반환한다. id = activity 파일명 stem.",
    inputSchema: { id: z.string().describe("activity 파일명 stem (예: 2026-06-24-172006-build-m1-mcp-dashboard)") },
  },
  async ({ id }) => {
    if (!gateOpen()) return gateError();
    const item = getActivity(repoRoot, id);
    if (!item) {
      return { isError: true, content: [{ type: "text", text: `activity 없음/잘못된 id: ${id}` }] };
    }
    return jsonResult(item);
  }
);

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
  console.error("[server] m1-mcp-app-dashboard MCP(stdio) 연결됨. App 도구: status_dashboard·status_list(_meta.ui→UI 리소스) · JSON 도구: status_item. UI 리소스 2.");
}
