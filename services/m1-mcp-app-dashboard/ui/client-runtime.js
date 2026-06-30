// The shared ext-apps CLIENT runtime for the interactive viewer (spec.md §15.5).
// BROWSER-ONLY (it touches document/window) — it is NOT imported by the node smoke; the
// smoke proves the pure renderers + the data layer + the bundle SHAPE, while the actual
// click -> iframe -> paint is user-verified (the honest boundary, §15.7).
//
// It wires, on top of the §13 client bootstrap (App + ontoolresult + connect +
// callServerTool):
//   - the MULTI-COLOR home view (rendered by the injected `homeBody` over the live model);
//   - DRILL-DOWN via EVENT DELEGATION into a SINGLE reusable sandboxed <iframe> with a
//     home<->item back-stack ("Back"). Clicking a timeline row, a related link, or an
//     in-doc [[ref]] (all `data-ref` elements) opens that doc in the one iframe; a [[ref]]
//     inside the iframe pushes another frame; "Back" (`data-back`) pops; an empty stack
//     restores the home view.
import { STYLE_CSS, renderDocHTML } from '../src/render-html.js';

const msg = (e) => (e && e.message ? e.message : String(e));

export async function mountViewer({ app, fetchModel, homeBody }) {
  // Inject the shared stylesheet once. The CSS lives in THIS single bundled file (it is a
  // string in render-html.js, inlined by vite-plugin-singlefile) — never an external sheet.
  const style = document.createElement('style');
  style.textContent = STYLE_CSS;
  document.head.appendChild(style);

  const root = document.getElementById('root') || document.body;

  // A home container + the ONE reusable doc iframe. The iframe is sandboxed WITHOUT
  // allow-scripts -> no `eval`, no script runs inside it (CSP-safe); allow-same-origin lets
  // the parent attach a delegated click listener to its document for in-doc [[ref]] links.
  const home = document.createElement('div');
  const frame = document.createElement('iframe');
  frame.className = 'doc-frame';
  frame.setAttribute('sandbox', 'allow-same-origin');
  frame.style.cssText = 'display:none;border:0;width:100%;height:100vh;background:#0f1115';
  root.appendChild(home);
  root.appendChild(frame);

  const stack = []; // refs of the open chain; [] = home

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

  // Fetch + render one doc into the single iframe (no stack change — the caller manages it).
  async function renderDoc(ref) {
    const r = await app.callServerTool({ name: 'status_item', arguments: { ref } });
    const doc = r && r.structuredContent;
    if (!doc || r.isError) throw new Error(`no such doc: ${ref}`);
    frame.srcdoc = renderDocHTML(doc);
    home.style.display = 'none';
    frame.style.display = '';
  }

  async function drillTo(ref) {
    try {
      await renderDoc(ref);
      stack.push(ref);
    } catch (err) {
      showState(`Could not open ${ref}: ${msg(err)}`, true);
    }
  }

  async function back() {
    stack.pop();
    if (!stack.length) {
      showHome();
      return;
    }
    try {
      await renderDoc(stack[stack.length - 1]);
    } catch {
      showHome();
    }
  }

  // Event delegation #1: clicks in the HOME view on any [data-ref] (a timeline row, a link).
  home.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('[data-ref]');
    if (el) {
      e.preventDefault();
      drillTo(el.getAttribute('data-ref'));
    }
  });

  // Event delegation #2: clicks INSIDE the iframe doc. Each srcdoc load is a fresh document,
  // so attach a fresh listener per load. A [data-back] is "Back"; a [data-ref] drills deeper.
  frame.addEventListener('load', () => {
    const fdoc = frame.contentDocument;
    if (!fdoc) return;
    fdoc.addEventListener('click', (e) => {
      const backEl = e.target.closest && e.target.closest('[data-back]');
      if (backEl) {
        e.preventDefault();
        back();
        return;
      }
      const refEl = e.target.closest && e.target.closest('[data-ref]');
      if (refEl) {
        e.preventDefault();
        drillTo(refEl.getAttribute('data-ref'));
      }
    });
  });

  // Re-render the home view when the host pushes a tool result — but only while on home,
  // so a host-pushed result does not clobber a drilled-down doc.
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
