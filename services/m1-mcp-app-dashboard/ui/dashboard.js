// ext-apps **클라이언트 App** — status_dashboard UI. 호스트와 핸드셰이크(connect)해 App 세션을 만들고
// 초기 도구 결과(stats)를 받아 status_list 도 가져온 뒤 **뷰 라우터(mountApp)** 를 띄운다 = home(대시보드)에서
// 항목/위키링크 클릭 → item(md 뷰어) drill-down → "뒤로". 차트=인라인 SVG, 외부 CDN 0. singlefile 번들.
import { App } from "@modelcontextprotocol/ext-apps";
import { renderDashboardHTML } from "../src/render-html.js";
import { mountApp, probeCanWrite } from "./app-runtime.js";

const VIEW = "MCP App (ext-apps · Claude Desktop)";
const root = document.getElementById("app");
const app = new App({ name: "status_dashboard", version: "0.2.0" });
const textOf = (r) => (r?.content ?? []).find((c) => c.type === "text")?.text ?? "";

let booted = false;
// home 데이터 재페치(새로고침 — status_dashboard + status_list 다시 호출 → fresh HTML).
async function loadHome() {
  const stats = JSON.parse(textOf(await app.callServerTool({ name: "status_dashboard", arguments: {} })));
  let list = null;
  try { list = JSON.parse(textOf(await app.callServerTool({ name: "status_list", arguments: {} }))); } catch { /* 카운트·차트만 */ }
  return renderDashboardHTML({ stats, list }, { viewLabel: VIEW });
}
// 초기 status_dashboard 결과(stats) → status_list 도 받아 → 뷰 라우터 mount(home=대시보드).
async function boot(dashResult) {
  if (booted) return;
  const t = textOf(dashResult);
  if (!t) return;
  let stats;
  try { stats = JSON.parse(t); } catch { return; }
  booted = true;
  let list = null;
  try {
    list = JSON.parse(textOf(await app.callServerTool({ name: "status_list", arguments: {} })));
  } catch {
    // status_list 미수신 — 카운트·차트만(dashboardBody 가 정직히 표 생략 note).
  }
  // #15: 쓰기 게이트 프로브 — ALLOW_WRITE ON(도구 존재)이면 canWrite=true → 뷰어에 ✎ 편집 affordance.
  const canWrite = await probeCanWrite(app);
  mountApp({ app, root, renderHome: () => renderDashboardHTML({ stats, list }, { viewLabel: VIEW }), loadHome, canWrite });
}

app.ontoolresult = boot; // 호스트가 푸시하는 초기 도구 결과 (connect 전에 등록)
app
  .connect()
  .then(() => {
    if (!booted) return app.callServerTool({ name: "status_dashboard", arguments: {} }).then(boot);
  })
  .catch((e) => {
    root.textContent = "connect error: " + String(e);
  });
