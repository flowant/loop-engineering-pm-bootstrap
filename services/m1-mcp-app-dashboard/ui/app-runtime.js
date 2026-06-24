// ext-apps 클라이언트 App 의 **브라우저 뷰 라우터** — 한 iframe 안에서 home(대시보드/리스트) ↔ category(카테고리
// 목록) ↔ item(md 뷰어/✎ 편집) 전환 + 백스택("뒤로") + 새로고침 + 정렬. **브라우저 전용**(document·addEventListener) —
// node:fs 무관(번들에만 들어감). 상호작용은 **event delegation** 이 담당(HTML 문자열엔 인라인 핸들러 0 = CSP-safe).
// 가로채는 클릭(#13 + #15 편집 확장):
//   [data-nav-back] → 뒤로 · [data-nav-refresh] → 현재 뷰 도구 재호출·재렌더 · [data-sort] → 카테고리 재정렬(재페치 0)
//   [data-category] → 그 카테고리 목록으로 · [data-doc-ref]/[data-wikilink]/[data-item-id] → 그 문서로(status_item)
//   #15: [data-edit] → 편집 진입 · [data-edit-save] → status_page_save · [data-edit-cancel] → 편집 취소(dirty 가드).
import { renderItemHTML, renderItemEditHTML, renderItemErrorHTML, renderCategoryHTML, renderActivitiesViewHTML, renderEditPreview } from "../src/render-html.js";

const textOf = (r) => (r?.content ?? []).find((c) => c.type === "text")?.text ?? "";
const parseResult = (res) => {
  try { return res && !res.isError ? JSON.parse(textOf(res)) : null; } catch { return null; }
};

// canWrite 프로브(#15) — connect 후 1회. 의도적으로 거부될 save(존재하지 않는 ref → resolveDoc null → reason:"path",
//   **실파일 0 위험**)를 호출: 도구 존재(결과 반환)=writable · 도구 없음(gate OFF → throw)=read-only.
export async function probeCanWrite(app) {
  try {
    await app.callServerTool({ name: "status_page_save", arguments: { ref: "___canwrite_probe___", body: "", baseSha256: "0" } });
    return true; // 도구가 등록돼 있어 결과(ok:false path)를 반환 → 쓰기 가능
  } catch {
    return false; // 도구 미등록(ALLOW_WRITE OFF) → throw → 읽기전용
  }
}

// mountApp({app, root, renderHome, loadHome, canWrite}). renderHome = 이미 받은 데이터로 동기 HTML(초기·뒤로 시 재계산 0).
//   loadHome = (선택) 새로고침 시 home 데이터를 재페치해 HTML 반환(async). canWrite = 에딧 affordance 노출 여부.
export function mountApp({ app, root, renderHome, loadHome, canWrite = false }) {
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

  // item 프레임: {kind:"item", ref, item, editing, editText, dirty}. editing 이면 편집 뷰(재페치 없이 캐시 item 사용).
  async function paintItem(frame) {
    if (frame.editing && frame.item) { renderEditFrame(frame); return; } // 편집 모드 유지
    const ref = frame.ref;
    setLoading(ref);
    const item = parseResult(await app.callServerTool({ name: "status_item", arguments: { id: ref } }));
    if (top() !== frame) return; // 레이스 방지
    frame.item = item;
    root.innerHTML = item ? renderItemHTML(item, { canWrite }) : renderItemErrorHTML(ref);
  }

  // ── #15 편집 프레임 렌더 — textarea.value·preview.innerHTML 는 여기서 채운다(HTML 에 본문 인라인 안 함).
  //   입력 시 **preview pane 만** 디바운스 갱신(textarea 포커스/커서 보존 — 전체 재렌더 안 함).
  function renderEditFrame(frame) {
    root.innerHTML = renderItemEditHTML(frame.item);
    const ta = root.querySelector("[data-edit-textarea]");
    const prev = root.querySelector("[data-edit-preview]");
    if (!ta || !prev) return;
    ta.value = frame.editText;
    const origin = frame.item.editBody ?? "";
    let timer = null;
    const repaint = () => { prev.innerHTML = renderEditPreview(frame.item, frame.editText); };
    ta.addEventListener("input", () => {
      frame.editText = ta.value;
      frame.dirty = ta.value !== origin;
      if (timer) clearTimeout(timer);
      timer = setTimeout(repaint, 180);
    });
    repaint(); // 초기 미리보기
  }

  function enterEdit() {
    const t = top();
    if (t.kind !== "item" || !t.item || !canWrite) return;
    t.editing = true;
    t.editText = t.item.editBody ?? "";
    t.dirty = false;
    renderEditFrame(t);
  }

  async function saveEdit() {
    const t = top();
    if (t.kind !== "item" || !t.editing || !t.item) return;
    const ta = root.querySelector("[data-edit-textarea]");
    const statusEl = root.querySelector("[data-edit-status]");
    const text = ta ? ta.value : (t.editText ?? "");
    if (statusEl) { statusEl.className = "save-status"; statusEl.textContent = "저장 중…"; }
    let res = null;
    try {
      res = parseResult(await app.callServerTool({ name: "status_page_save", arguments: { ref: t.item.ref, body: text, baseSha256: t.item.sha256, commit: false } }));
    } catch { res = null; }
    if (top() !== t) return; // 레이스
    if (res && res.ok) {
      t.editing = false; t.dirty = false;
      await paintItem(t); // 재페치(새 sha)·뷰 복귀
    } else {
      const reason = (res && res.reason) ? res.reason : "error";
      const hint = reason === "conflict" ? " (다른 곳에서 변경됨 — 취소 후 다시 열기)"
        : reason === "path" ? " (경로 거부)"
        : reason === "gate" ? " (빌드 산출물 없음)" : "";
      const el = root.querySelector("[data-edit-status]");
      if (el) { el.className = "save-status err"; el.textContent = "저장 실패: " + reason + hint; }
    }
  }

  function cancelEdit() {
    const t = top();
    if (t.kind !== "item") return;
    if (blockedByDirty()) return;
    t.editing = false; t.dirty = false;
    if (t.item) root.innerHTML = renderItemHTML(t.item, { canWrite });
    else paintItem(t);
  }

  // dirty 가드 — 편집 중 미저장 변경이 있으면 confirm. true 반환 = **차단**(나가지 마라).
  function blockedByDirty() {
    const t = top();
    if (t.kind === "item" && t.editing && t.dirty) {
      const confirmFn = (typeof globalThis !== "undefined" && typeof globalThis.confirm === "function") ? globalThis.confirm.bind(globalThis) : null;
      if (confirmFn) return !confirmFn("저장하지 않은 변경이 있습니다. 나가시겠어요?");
    }
    return false;
  }

  function paint(opts = {}) {
    const t = top();
    if (t.kind === "home") paintHome();
    else if (t.kind === "category") paintCategory(t, opts);
    else paintItem(t);
  }

  function goItem(ref) { if (!ref || blockedByDirty()) return; stack.push({ kind: "item", ref, item: null, editing: false, editText: "", dirty: false }); paint(); }
  function goCategory(category) { if (!category || blockedByDirty()) return; stack.push({ kind: "category", category, entity: null, payload: null, sort: null }); paint(); }
  function back() { if (blockedByDirty()) return; if (stack.length > 1) { stack.pop(); paint(); } }

  async function refresh() {
    const t = top();
    if (t.kind === "home") {
      if (loadHome) { setLoading("새로고침"); const html = await loadHome(); if (top() === t) root.innerHTML = html; }
      else paintHome();
    } else if (t.kind === "category") {
      paintCategory(t, { refetch: true });
    } else {
      if (t.editing) return; // 편집 중 새로고침은 무시(변경 보호)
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
    // #15 편집 액션 — data-edit(진입)·data-edit-save·data-edit-cancel (각각 별개 속성).
    const edit = e.target.closest("[data-edit]"); if (edit) { e.preventDefault(); enterEdit(); return; }
    const save = e.target.closest("[data-edit-save]"); if (save) { e.preventDefault(); saveEdit(); return; }
    const cancel = e.target.closest("[data-edit-cancel]"); if (cancel) { e.preventDefault(); cancelEdit(); return; }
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
