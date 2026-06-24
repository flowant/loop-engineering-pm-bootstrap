// ext-apps 클라이언트 App 의 **브라우저 뷰 라우터** — 한 iframe 안에서 home(대시보드/리스트) ↔ category(카테고리
// 목록) ↔ item(md 뷰어) 전환 + 백스택("뒤로") + 새로고침 + 정렬. **브라우저 전용**(document·addEventListener) —
// node:fs 무관(번들에만 들어감). 상호작용은 **event delegation** 이 담당(HTML 문자열엔 인라인 핸들러 0 = CSP-safe).
// 가로채는 클릭(#13 확장):
//   [data-nav-back] → 뒤로 · [data-nav-refresh] → 현재 뷰 도구 재호출·재렌더 · [data-sort] → 카테고리 재정렬(재페치 0)
//   [data-category] → 그 카테고리 목록으로 · [data-doc-ref]/[data-wikilink]/[data-item-id] → 그 문서로(status_item).
import { renderItemHTML, renderItemErrorHTML, renderCategoryHTML, renderActivitiesViewHTML } from "../src/render-html.js";

const textOf = (r) => (r?.content ?? []).find((c) => c.type === "text")?.text ?? "";
const parseResult = (res) => {
  try { return res && !res.isError ? JSON.parse(textOf(res)) : null; } catch { return null; }
};

// mountApp({app, root, renderHome, loadHome}). renderHome = 이미 받은 데이터로 동기 HTML(초기·뒤로 시 재계산 0).
//   loadHome = (선택) 새로고침 시 home 데이터를 재페치해 HTML 반환(async). 없으면 새로고침이 renderHome 재호출.
export function mountApp({ app, root, renderHome, loadHome }) {
  const stack = [{ kind: "home" }];
  const top = () => stack[stack.length - 1];

  const setLoading = (label) =>
    (root.innerHTML = `<div class="wrap"><p class="sub">불러오는 중… <code>${String(label).replace(/[<&]/g, "")}</code></p></div>`);

  function paintHome() { root.innerHTML = renderHome(); }

  // category 프레임: {kind:"category", category, entity, payload, sort}. payload 는 캐시(정렬은 재페치 없이).
  async function fetchCategory(frame) {
    if (frame.category === "activities") {
      frame.payload = parseResult(await app.callServerTool({ name: "status_list", arguments: {} }));
      frame.entity = "activities";
    } else {
      frame.payload = parseResult(await app.callServerTool({ name: "status_category", arguments: { category: frame.category } }));
      frame.entity = frame.category;
    }
  }
  function renderCategoryFrame(frame) {
    if (!frame.payload) { root.innerHTML = renderItemErrorHTML(frame.category); return; }
    root.innerHTML = frame.entity === "activities"
      ? renderActivitiesViewHTML(frame.payload)
      : renderCategoryHTML(frame.payload, { sort: frame.sort });
  }
  async function paintCategory(frame, { refetch = false } = {}) {
    if (refetch || !frame.payload) {
      setLoading("카테고리: " + frame.category);
      await fetchCategory(frame);
      if (top() !== frame) return; // 그새 다른 데로 네비됨 → 무시(레이스 방지)
    }
    renderCategoryFrame(frame);
  }

  async function paintItem(frame) {
    const ref = frame.ref;
    setLoading(ref);
    const item = parseResult(await app.callServerTool({ name: "status_item", arguments: { id: ref } }));
    if (top() !== frame) return; // 레이스 방지
    root.innerHTML = item ? renderItemHTML(item) : renderItemErrorHTML(ref);
  }

  function paint(opts = {}) {
    const t = top();
    if (t.kind === "home") paintHome();
    else if (t.kind === "category") paintCategory(t, opts);
    else paintItem(t);
  }

  function goItem(ref) { if (!ref) return; stack.push({ kind: "item", ref }); paint(); }
  function goCategory(category) { if (!category) return; stack.push({ kind: "category", category, entity: null, payload: null, sort: null }); paint(); }
  function back() { if (stack.length > 1) { stack.pop(); paint(); } }

  async function refresh() {
    const t = top();
    if (t.kind === "home") {
      if (loadHome) { setLoading("새로고침"); const html = await loadHome(); if (top() === t) root.innerHTML = html; }
      else paintHome();
    } else if (t.kind === "category") {
      paintCategory(t, { refetch: true });
    } else {
      paintItem(t); // item = 도구 재호출(이미 매 paint 마다 status_item)
    }
  }

  // 정렬: 같은 데이터(payload)로 재정렬만(재페치 0). activities op-그룹은 정렬 비대상.
  function setSort(col, dir) {
    const t = top();
    if (t.kind !== "category" || t.entity === "activities" || !t.payload || !col) return;
    t.sort = { col, dir: dir === "desc" ? "desc" : "asc" };
    renderCategoryFrame(t);
  }

  root.addEventListener("click", (e) => {
    const back0 = e.target.closest("[data-nav-back]"); if (back0) { e.preventDefault(); back(); return; }
    const refr = e.target.closest("[data-nav-refresh]"); if (refr) { e.preventDefault(); refresh(); return; }
    const srt = e.target.closest("[data-sort]"); if (srt) { e.preventDefault(); setSort(srt.getAttribute("data-sort"), srt.getAttribute("data-dir")); return; }
    const cat = e.target.closest("[data-category]"); if (cat) { e.preventDefault(); goCategory(cat.getAttribute("data-category")); return; }
    const doc = e.target.closest("[data-doc-ref]"); if (doc) { e.preventDefault(); goItem(doc.getAttribute("data-doc-ref")); return; }
    const wl = e.target.closest("[data-wikilink]"); if (wl) { e.preventDefault(); goItem(wl.getAttribute("data-wikilink")); return; }
    const it = e.target.closest("[data-item-id]"); if (it) { e.preventDefault(); goItem(it.getAttribute("data-item-id")); return; }
    // a.ext(외부 링크)는 기본 동작 — 호스트가 처리(가로채지 않음).
  });

  paintHome(); // 초기 화면 = home
}
