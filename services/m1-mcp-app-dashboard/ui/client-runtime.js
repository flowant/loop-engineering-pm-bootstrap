// The shared ext-apps CLIENT runtime for the interactive viewer (spec.md §15.5/§17.5).
// BROWSER-ONLY (it touches document/window) — it is NOT imported by the node smoke; the
// smoke proves the pure renderers + the data layer + the bundle SHAPE, while the actual
// click -> iframe -> paint / sort / refresh is user-verified (the honest boundary, §17.7).
//
// It wires, on top of the §13 client bootstrap (App + ontoolresult + connect +
// callServerTool):
//   - the MULTI-COLOR home view (rendered by the injected `homeBody` over the live model),
//     with CLICKABLE cards (loop #13);
//   - DRILL-DOWN via EVENT DELEGATION into a SINGLE reusable sandboxed <iframe> with a
//     back-stack of FRAMES (loop #13 generalizes #12's ref-only stack):
//       * a CARD click ([data-cat]) -> a CATEGORY LIST (status_category) frame;
//       * an item / related link / in-doc [[ref]] click ([data-ref]) -> a DOC frame
//         (status_item) — so the chain is home <-> category <-> doc (and deeper);
//   - SORT ([data-sort]) — a ZERO-REFETCH client-side re-sort of the held category items;
//   - REFRESH ([data-refresh]) — re-pull the current view's live data and re-render;
//   - BACK ([data-back]) — pop one frame; an empty stack restores the home view.
import { STYLE_CSS, renderDocHTML, renderCategoryHTML } from '../src/render-html.js';

const msg = (e) => (e && e.message ? e.message : String(e));

export async function mountViewer({ app, fetchModel, homeBody }) {
  // Inject the shared stylesheet once. The CSS lives in THIS single bundled file (it is a
  // string in render-html.js, inlined by vite-plugin-singlefile) — never an external sheet.
  const style = document.createElement('style');
  style.textContent = STYLE_CSS;
  document.head.appendChild(style);

  const root = document.getElementById('root') || document.body;

  // A home container + the ONE reusable doc/category iframe. The iframe is sandboxed WITHOUT
  // allow-scripts -> no `eval`, no script runs inside it (CSP-safe); allow-same-origin lets
  // the parent attach a delegated click listener to its document for in-frame links.
  const home = document.createElement('div');
  const frame = document.createElement('iframe');
  frame.className = 'doc-frame';
  frame.setAttribute('sandbox', 'allow-same-origin');
  frame.style.cssText = 'display:none;border:0;width:100%;height:100vh;background:#0f1115';
  root.appendChild(home);
  root.appendChild(frame);

  // The back-stack is a stack of FRAMES; [] = home. A frame is one of:
  //   { kind:'category', category, sort, count, items }   (items HELD for zero-refetch sort)
  //   { kind:'doc', ref }
  const stack = [];
  const top = () => (stack.length ? stack[stack.length - 1] : null);

  const showState = (text, isError) => {
    home.style.display = '';
    frame.style.display = 'none';
    home.innerHTML = `<div class="state${isError ? ' error' : ''}">${text}</div>`;
  };

  async function renderHome() {
    try {
      home.innerHTML = homeBody(await fetchModel(app));
    } catch (err) {
      showState(`Could not load: ${msg(err)}`, true);
    }
  }

  function showHome() {
    frame.style.display = 'none';
    home.style.display = '';
  }

  function showFrame(srcdoc) {
    frame.srcdoc = srcdoc;
    home.style.display = 'none';
    frame.style.display = '';
  }

  // Fetch one doc and paint it into the single iframe (no stack change — the caller manages it).
  async function paintDoc(ref) {
    const r = await app.callServerTool({ name: 'status_item', arguments: { ref } });
    const doc = r && r.structuredContent;
    if (!doc || r.isError) throw new Error(`no such doc: ${ref}`);
    showFrame(renderDocHTML(doc));
  }

  // Paint a category frame from its HELD items (zero refetch) — the renderer re-orders by sort.
  function paintCategory(f) {
    showFrame(renderCategoryHTML({ category: f.category, sort: f.sort, count: f.count, items: f.items }));
  }

  // Re-paint whatever frame is on top (used by Back).
  async function paintFrame(f) {
    if (f.kind === 'doc') await paintDoc(f.ref);
    else paintCategory(f);
  }

  async function drillToDoc(ref) {
    try {
      await paintDoc(ref);
      stack.push({ kind: 'doc', ref });
    } catch (err) {
      showState(`Could not open ${ref}: ${msg(err)}`, true);
    }
  }

  async function drillToCategory(category) {
    try {
      const r = await app.callServerTool({ name: 'status_category', arguments: { category } });
      const sc = r && r.structuredContent;
      if (!sc || r.isError) throw new Error(`no such category: ${category}`);
      const f = { kind: 'category', category: sc.category, sort: 'recency', count: sc.count, items: sc.items || [] };
      paintCategory(f);
      stack.push(f);
    } catch (err) {
      showState(`Could not open ${category}: ${msg(err)}`, true);
    }
  }

  // Zero-refetch sort: only meaningful on a category frame — re-order the HELD items.
  function resortTop(by) {
    const f = top();
    if (f && f.kind === 'category') {
      f.sort = by;
      paintCategory(f);
    }
  }

  // Refresh: re-pull the CURRENT view's live data (home / category / doc) and re-render.
  async function refresh() {
    const f = top();
    try {
      if (!f) { await renderHome(); return; }
      if (f.kind === 'doc') { await paintDoc(f.ref); return; }
      const r = await app.callServerTool({ name: 'status_category', arguments: { category: f.category } });
      const sc = r && r.structuredContent;
      if (!sc || r.isError) throw new Error(`could not refresh ${f.category}`);
      f.count = sc.count;
      f.items = sc.items || [];
      paintCategory(f); // keeps the current sort
    } catch (err) {
      showState(`Could not refresh: ${msg(err)}`, true);
    }
  }

  async function back() {
    stack.pop();
    const f = top();
    if (!f) { showHome(); return; }
    try {
      await paintFrame(f);
    } catch {
      showHome();
    }
  }

  // Event delegation #1: clicks in the HOME view. A card -> a category; a [data-ref] -> a doc;
  // [data-refresh] -> re-pull the home model.
  home.addEventListener('click', (e) => {
    const t = e.target;
    const refreshEl = t.closest && t.closest('[data-refresh]');
    if (refreshEl) { e.preventDefault(); refresh(); return; }
    const catEl = t.closest && t.closest('[data-cat]');
    if (catEl) { e.preventDefault(); drillToCategory(catEl.getAttribute('data-cat')); return; }
    const refEl = t.closest && t.closest('[data-ref]');
    if (refEl) { e.preventDefault(); drillToDoc(refEl.getAttribute('data-ref')); }
  });

  // Event delegation #2: clicks INSIDE the iframe (a category list or a doc). Each srcdoc load
  // is a fresh document, so attach a fresh listener per load. Order matters: back/refresh/sort
  // before the generic data-ref drill.
  frame.addEventListener('load', () => {
    const fdoc = frame.contentDocument;
    if (!fdoc) return;
    fdoc.addEventListener('click', (e) => {
      const t = e.target;
      const backEl = t.closest && t.closest('[data-back]');
      if (backEl) { e.preventDefault(); back(); return; }
      const refreshEl = t.closest && t.closest('[data-refresh]');
      if (refreshEl) { e.preventDefault(); refresh(); return; }
      const sortEl = t.closest && t.closest('[data-sort]');
      if (sortEl) { e.preventDefault(); resortTop(sortEl.getAttribute('data-sort')); return; }
      const refEl = t.closest && t.closest('[data-ref]');
      if (refEl) { e.preventDefault(); drillToDoc(refEl.getAttribute('data-ref')); }
    });
  });

  // Re-render the home view when the host pushes a tool result — but only while on home,
  // so a host-pushed result does not clobber a drilled-down view.
  app.ontoolresult = () => {
    if (!stack.length) renderHome();
  };

  showState('Connecting&hellip;', false);
  try {
    await app.connect();
    await renderHome();
  } catch (err) {
    showState(`Could not connect to the host: ${msg(err)}`, true);
  }
}
