// ext-apps **클라이언트 App** — status_list UI. dashboard.js 와 동일 패턴(home=리스트). 도구 결과(activities
// op 그룹 JSON) → 뷰 라우터 mount → 항목 클릭 drill-down(md 뷰어)·"뒤로". 외부 CDN 0. singlefile 번들.
import { App } from "@modelcontextprotocol/ext-apps";
import { renderListHTML } from "../src/render-html.js";
import { mountApp, probeCanWrite } from "./app-runtime.js";

const VIEW = "MCP App (ext-apps · Claude Desktop)";
const root = document.getElementById("app");
const app = new App({ name: "status_list", version: "0.2.0" });
const textOf = (r) => (r?.content ?? []).find((c) => c.type === "text")?.text ?? "";

let booted = false;
// home 재페치(새로고침 — status_list 다시 호출 → fresh HTML).
async function loadHome() {
  const list = JSON.parse(textOf(await app.callServerTool({ name: "status_list", arguments: {} })));
  return renderListHTML(list, { viewLabel: VIEW });
}
async function boot(result) {
  if (booted) return;
  const t = textOf(result);
  if (!t) return;
  let list;
  try { list = JSON.parse(t); } catch { return; }
  booted = true;
  const canWrite = await probeCanWrite(app); // #15: 쓰기 게이트 프로브 → ✎ 편집 affordance 노출 여부
  mountApp({ app, root, renderHome: () => renderListHTML(list, { viewLabel: VIEW }), loadHome, canWrite });
}

app.ontoolresult = boot; // 호스트가 푸시하는 초기 도구 결과 (connect 전에 등록)
app
  .connect()
  .then(() => {
    if (!booted) return app.callServerTool({ name: "status_list", arguments: {} }).then(boot);
  })
  .catch((e) => {
    root.textContent = "connect error: " + String(e);
  });
