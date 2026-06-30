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
//
// Loop #15 — the GATED EDITOR (spec §21.3, browser-only, user-verified):
//   - a canWrite PROBE: a save with a bogus baseSha256 that RESOLVES (an in-band conflict
//     isError) proves the write tool is wired (vs an unknown-tool reject when the gate is
//     closed) -> show the ✎ Edit affordance on a drilled-down doc only when writable;
//   - an in-place TEXTAREA (in the PARENT App document — the doc iframe is sandboxed without
//     allow-scripts, so it cannot host a live editor) + a DEBOUNCED live preview (the same
//     hand-rolled md-render, no server round-trip) + a DIRTY GUARD + RELOAD-AFTER-SAVE
//     (status_page_save with the doc's sha256, then re-fetch the doc).
import { STYLE_CSS, renderDocHTML, renderCategoryHTML } from '../src/render-html.js';
import { renderMarkdown } from '../src/md-render.js';
import { mermaidToSvg } from '../src/mermaid-svg.js';

const msg = (e) => (e && e.message ? e.message : String(e));

// sha256 hex in the browser (Web Crypto) — matches node's crypto sha256 over the same UTF-8
// bytes, so the client's baseSha256 lines up with the server's G4 check (spec §21.2).
async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(str)));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Client-side frontmatter split (mirrors save.js splitFrontmatter): the leading ---…--- block
// or '' — so the editor shows the BODY and the preview re-attaches the on-disk frontmatter
// (matching the server's G3 authority). The server is still authoritative; this is only UX.
function splitFm(content) {
  const text = String(content == null ? '' : content);
  if (!/^---[ \t]*\r?\n/.test(text)) return { fm: '', body: text };
  const nl = text.indexOf('\n');
  let i = nl + 1;
  while (i < text.length) {
    const lineEnd = text.indexOf('\n', i);
    const end = lineEnd === -1 ? text.length : lineEnd;
    if (/^---[ \t]*\r?$/.test(text.slice(i, end))) {
      const through = lineEnd === -1 ? text.length : lineEnd + 1;
      return { fm: text.slice(0, through), body: text.slice(through) };
    }
    if (lineEnd === -1) break;
    i = lineEnd + 1;
  }
  return { fm: '', body: text };
}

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
  // The EDITOR lives in the PARENT App document (loop #15) — the doc iframe is sandboxed
  // without allow-scripts, so a live textarea/preview cannot run inside it.
  const editor = document.createElement('div');
  editor.className = 'editor';
  editor.style.display = 'none';
  root.appendChild(home);
  root.appendChild(frame);
  root.appendChild(editor);

  // The back-stack is a stack of FRAMES; [] = home. A frame is one of:
  //   { kind:'category', category, sort, count, items }   (items HELD for zero-refetch sort)
  //   { kind:'doc', ref }
  const stack = [];
  const top = () => (stack.length ? stack[stack.length - 1] : null);

  // Write state (loop #15). canWrite is tri-state (null = not yet probed); currentDoc holds
  // the last doc painted into the iframe (its ref + raw content), so the editor can open it.
  let canWrite = null;
  let currentDoc = null;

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
    currentDoc = doc; // remember the open doc so the editor can load it
    showFrame(renderDocHTML(doc));
    probeCanWrite(doc); // lazy, cached — decides whether the ✎ affordance is injected on load
  }

  // canWrite PROBE (spec §21.3): a save with a BOGUS baseSha256 that RESOLVES (an in-band
  // conflict isError, G4) proves the write tool is registered and reachable; a protocol
  // reject (unknown tool) means the gate is closed. The bogus base never matches a real file,
  // so the probe never writes. Cached after the first run.
  async function probeCanWrite(doc) {
    if (canWrite !== null || !doc || !doc.ref) return;
    try {
      await app.callServerTool({
        name: 'status_page_save',
        arguments: { ref: doc.ref, body: doc.content || '', baseSha256: 'probe-not-a-real-sha256' },
      });
      canWrite = true; // resolved (even with isError) => the tool exists
    } catch {
      canWrite = false; // unknown tool / gate closed => read-only
    }
    // If we're still showing this doc, (re)inject the ✎ affordance now the verdict is in.
    const f = top();
    if (canWrite && f && f.kind === 'doc' && f.ref === doc.ref) injectEditAffordance();
  }

  // Inject a ✎ Edit control into the doc iframe's header (the iframe is sandboxed without
  // allow-scripts, so the control is a [data-edit] hook caught by the parent's delegated
  // listener — it cannot run script itself). Only ever called when canWrite is true.
  function injectEditAffordance() {
    const fdoc = frame.contentDocument;
    if (!fdoc) return;
    if (fdoc.querySelector('[data-edit]')) return; // already there
    const header = fdoc.querySelector('.doc-header');
    const back = header && header.querySelector('[data-back]');
    if (!header || !back) return;
    const btn = fdoc.createElement('a');
    btn.className = 'backlink editbtn';
    btn.setAttribute('data-edit', '1');
    btn.textContent = '✎ Edit';
    back.insertAdjacentElement('afterend', btn);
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

  // --- loop #15: the gated editor (in the PARENT App document) ---

  function exitEditToDoc(ref) {
    editor.style.display = 'none';
    editor.innerHTML = '';
    return paintDoc(ref).catch(() => showHome()); // reload-after-save: re-fetch fresh content+sha
  }

  // Open the in-place editor for the doc `ref`: fetch fresh content + its sha256 (baseSha256
  // for G4), show the BODY in a textarea, render a debounced live preview (the on-disk
  // frontmatter re-attached, matching G3), guard against discarding unsaved edits, and on Save
  // call status_page_save then reload the doc.
  async function enterEdit(ref) {
    let doc = currentDoc && currentDoc.ref === ref ? currentDoc : null;
    if (!doc) {
      try {
        const r = await app.callServerTool({ name: 'status_item', arguments: { ref } });
        doc = r && r.structuredContent;
        if (!doc || r.isError) throw new Error('not found');
      } catch (err) { showState(`Could not open ${ref}: ${msg(err)}`, true); return; }
    }
    const full = doc.content || '';
    const baseSha = await sha256Hex(full);
    const { fm, body: loadedBody } = splitFm(full);

    editor.innerHTML =
      `<div class="edit-toolbar">` +
        `<span class="title">Editing <b class="mono"></b></span>` +
        `<span class="dirty" hidden>&#9679; unsaved</span>` +
        `<span class="grow"></span>` +
        `<a class="btn" data-edit-cancel href="#">Cancel</a>` +
        `<a class="btn primary" data-edit-save href="#">Save</a>` +
      `</div>` +
      `<div class="edit-error" hidden></div>` +
      `<div class="edit-grid">` +
        `<div class="edit-pane left"><div class="pane-label">Markdown (body)</div><textarea spellcheck="false"></textarea></div>` +
        `<div class="edit-pane"><div class="pane-label">Live preview</div><div class="preview"></div></div>` +
      `</div>`;
    editor.querySelector('.title b').textContent = ref; // textContent => no injection
    const ta = editor.querySelector('textarea');
    ta.value = loadedBody; // set as a property, never via innerHTML
    const preview = editor.querySelector('.preview');
    const errEl = editor.querySelector('.edit-error');
    const dirtyEl = editor.querySelector('.dirty');

    const renderPreview = () => {
      // Preview what WILL be saved: the on-disk frontmatter (server-authoritative) + the body.
      preview.innerHTML = `<article class="doc">${renderMarkdown(fm + ta.value, { renderMermaid: mermaidToSvg })}</article>`;
    };
    renderPreview();
    const isDirty = () => ta.value !== loadedBody;
    let timer = null;
    ta.addEventListener('input', () => {
      dirtyEl.hidden = !isDirty();
      clearTimeout(timer);
      timer = setTimeout(renderPreview, 250); // debounce
    });

    const guardDiscard = () => !isDirty() || (typeof confirm !== 'function') || confirm('Discard unsaved changes?');
    editor.querySelector('[data-edit-cancel]').addEventListener('click', (e) => {
      e.preventDefault();
      if (guardDiscard()) exitEditToDoc(ref);
    });
    editor.querySelector('[data-edit-save]').addEventListener('click', async (e) => {
      e.preventDefault();
      errEl.hidden = true;
      try {
        const r = await app.callServerTool({ name: 'status_page_save', arguments: { ref, body: ta.value, baseSha256: baseSha } });
        if (r && r.isError) {
          errEl.hidden = false;
          errEl.textContent = (r.content && r.content[0] && r.content[0].text) || 'Save rejected (conflict?).';
          return;
        }
        await exitEditToDoc(ref); // reload-after-save: fresh content + fresh sha
      } catch (err) {
        errEl.hidden = false;
        errEl.textContent = `Save failed: ${msg(err)}`;
      }
    });

    home.style.display = 'none';
    frame.style.display = 'none';
    editor.style.display = '';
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
      const editEl = t.closest && t.closest('[data-edit]');
      if (editEl) { e.preventDefault(); const f = top(); if (f && f.kind === 'doc') enterEdit(f.ref); return; }
      const refreshEl = t.closest && t.closest('[data-refresh]');
      if (refreshEl) { e.preventDefault(); refresh(); return; }
      const sortEl = t.closest && t.closest('[data-sort]');
      if (sortEl) { e.preventDefault(); resortTop(sortEl.getAttribute('data-sort')); return; }
      const refEl = t.closest && t.closest('[data-ref]');
      if (refEl) { e.preventDefault(); drillToDoc(refEl.getAttribute('data-ref')); }
    });
    // Loop #15: if writable and this is a doc, add the ✎ Edit affordance to the doc header.
    const f = top();
    if (canWrite && f && f.kind === 'doc') injectEditAffordance();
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
