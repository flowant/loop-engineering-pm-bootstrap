// ext-apps **클라이언트 App** — status_dashboard UI. 호스트(Claude Desktop 등)와 핸드셰이크해 App 세션을
// 만들고, 도구 결과(JSON)를 받아 render-html 로 HTML 을 그린다(root.innerHTML). 이게 #10 정적 HTML 과의
// 핵심 차이 = 호스트가 이 클라이언트 부트스트랩으로 App 세션을 만들어 iframe 에 렌더한다.
// 차트=인라인 SVG(render-html.svgBars), 외부 CDN 0. vite-plugin-singlefile 이 ext-apps 클라이언트 + 이 JS +
// CSS 를 dist/dashboard.html 단일 인라인 파일로 번들.
import { App } from "@modelcontextprotocol/ext-apps";
import { renderDashboardHTML } from "../src/render-html.js";

const VIEW = "MCP App (ext-apps · Claude Desktop)";
const root = document.getElementById("app");
const app = new App({ name: "status_dashboard", version: "0.1.0" });

// 도구 결과(CallToolResult)에서 text content 추출.
const textOf = (r) => (r?.content ?? []).find((c) => c.type === "text")?.text ?? "";
let started = false;

// 초기 status_dashboard 결과(stats) → status_list(op 표)도 받아 → 대시보드(카운트+차트+표) 렌더.
async function draw(dashResult) {
  if (started) return;
  const t = textOf(dashResult);
  if (!t) return;
  let stats;
  try { stats = JSON.parse(t); } catch { return; }
  started = true;
  let list = null;
  try {
    list = JSON.parse(textOf(await app.callServerTool({ name: "status_list", arguments: {} })));
  } catch {
    // status_list 미수신 — 카운트·차트만(dashboardBody 가 정직히 표 생략 note).
  }
  root.innerHTML = renderDashboardHTML({ stats, list }, { viewLabel: VIEW });
}

app.ontoolresult = draw; // 호스트가 푸시하는 초기 도구 결과 (connect 전에 등록)
app
  .connect()
  .then(() => {
    // 호스트가 초기 결과를 푸시하지 않았으면 직접 호출(폴백).
    if (!started) return app.callServerTool({ name: "status_dashboard", arguments: {} }).then(draw);
  })
  .catch((e) => {
    root.textContent = "connect error: " + String(e);
  });
