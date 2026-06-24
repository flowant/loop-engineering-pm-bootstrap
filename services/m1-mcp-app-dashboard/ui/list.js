// ext-apps **클라이언트 App** — status_list UI. dashboard.js 와 동일 패턴(다른 render).
// 도구 결과(activities op 그룹 JSON) → renderListHTML → root.innerHTML. 외부 CDN 0. singlefile 번들.
import { App } from "@modelcontextprotocol/ext-apps";
import { renderListHTML } from "../src/render-html.js";

const VIEW = "MCP App (ext-apps · Claude Desktop)";
const root = document.getElementById("app");
const app = new App({ name: "status_list", version: "0.1.0" });

const textOf = (r) => (r?.content ?? []).find((c) => c.type === "text")?.text ?? "";
let started = false;

function draw(result) {
  if (started) return;
  const t = textOf(result);
  if (!t) return;
  let list;
  try { list = JSON.parse(t); } catch { return; }
  started = true;
  root.innerHTML = renderListHTML(list, { viewLabel: VIEW });
}

app.ontoolresult = draw; // 호스트가 푸시하는 초기 도구 결과 (connect 전에 등록)
app
  .connect()
  .then(() => {
    if (!started) return app.callServerTool({ name: "status_list", arguments: {} }).then(draw);
  })
  .catch((e) => {
    root.textContent = "connect error: " + String(e);
  });
