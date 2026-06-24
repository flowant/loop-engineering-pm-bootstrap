// ext-apps 클라이언트 App 의 **브라우저 뷰 라우터** — 한 iframe 안에서 home(대시보드/리스트) ↔ item(md
// 뷰어) 전환 + 백스택("뒤로"). **브라우저 전용**(document·addEventListener) — node:fs 무관(번들에만 들어감).
// 상호작용은 여기 **event delegation** 이 담당(HTML 문자열엔 인라인 핸들러 0 = CSP-safe 유지). 클릭 가로채:
//   [data-nav-back] → 뒤로 · [data-wikilink] → 그 ref 로 이동 · [data-item-id] → 그 항목으로 이동.
//   이동 = app.callServerTool({name:"status_item",arguments:{id:ref}}) → 순수 renderItemHTML 로 렌더.
import { renderItemHTML, renderItemErrorHTML } from "../src/render-html.js";

const textOf = (r) => (r?.content ?? []).find((c) => c.type === "text")?.text ?? "";

// mountApp({app, root, renderHome}) — renderHome 은 이미 받아둔 데이터로 동기 HTML 을 만든다(home 재방문 시 재계산 없음).
export function mountApp({ app, root, renderHome }) {
  const stack = [{ kind: "home" }];

  function paintHome() { root.innerHTML = renderHome(); }

  async function paintItem(ref) {
    root.innerHTML = `<div class="wrap"><p class="sub">불러오는 중… <code>${String(ref).replace(/[<&]/g, "")}</code></p></div>`;
    let item = null;
    try {
      const res = await app.callServerTool({ name: "status_item", arguments: { id: ref } });
      if (res && !res.isError) item = JSON.parse(textOf(res));
    } catch (e) { item = null; }
    const top = stack[stack.length - 1];
    if (!top || top.kind !== "item" || top.ref !== ref) return; // 그 사이 다시 클릭됨 → 무시(레이스 방지)
    root.innerHTML = item ? renderItemHTML(item) : renderItemErrorHTML(ref);
  }

  function paint() {
    const top = stack[stack.length - 1];
    if (top.kind === "home") paintHome();
    else paintItem(top.ref);
  }
  function go(ref) { if (!ref) return; stack.push({ kind: "item", ref }); paint(); }
  function back() { if (stack.length > 1) { stack.pop(); paint(); } }

  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-nav-back]");
    if (b) { e.preventDefault(); back(); return; }
    const wl = e.target.closest("[data-wikilink]");
    if (wl) { e.preventDefault(); go(wl.getAttribute("data-wikilink")); return; }
    const it = e.target.closest("[data-item-id]");
    if (it) { e.preventDefault(); go(it.getAttribute("data-item-id")); return; }
    // a.ext(외부 링크)는 기본 동작 — 호스트가 처리(가로채지 않음).
  });

  paintHome(); // 초기 화면 = home
}
