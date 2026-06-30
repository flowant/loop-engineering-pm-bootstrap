# T5 [build: client App + server] — interactive drill-down + server routes

**Op:** build · **Goal clauses #2 + #5 (server half).**

## Do

- **`ui/` client runtime (shared, browser-only — DOM; not imported by the smoke):**
  - A `mountViewer({ app, root, homeBodyHTML, fetchHome })` that renders the
    multi-color **home** view, creates **ONE** reusable sandboxed `<iframe>` (no
    `allow-scripts` → CSP-safe), maintains a **back-stack** (`[]` = home), and wires
    **event delegation**: one delegated `click` listener on the App root for
    home-view `[data-ref]` items/links, plus a listener on the iframe's
    `contentDocument` (after load) for in-doc `[[ref]]` `[data-ref]` links →
    `drillTo(ref)`.
  - `drillTo(ref)` = `await app.callServerTool({ name: 'status_item', arguments: {
    ref } })` → `renderDocHTML(structuredContent)` → set as the iframe `srcdoc`,
    push `ref`, show the iframe + a **"Back"** control. **Back** pops; empty stack →
    show home, hide the iframe. Honest **Connecting…/error** states retained.
  - `ui/dashboard.js` / `ui/list.js` become thin: import `App` + the runtime + the
    shared renderer, then `mountViewer`. The dashboard home = cards+chips+timeline;
    the list home = the timeline. Both fetch live via `callServerTool` (no baked data).
- **`src/server.js`:**
  - **Generalize `status_item`:** `inputSchema` accepts `id` **or** `ref` (both
    optional strings); resolve `{ ref }` via `getDoc`, `{ id }` via `readActivity`
    (legacy, unchanged), confined; invalid/unknown → in-band `isError`.
  - Add the **`--http /doc/<ref>`** route: `GET /doc/<ref>` → `200 text/html` =
    `renderDocHTML(getDoc(WIKI_ROOT, ref))` (decode the path after `/doc/`);
    unknown/invalid ref → `404`. Self-contained by resource reference. `GET /` +
    `/api/status` unchanged.
  - Rebuild the bundles (`npm run build`). Update the code `README.md` (interactive
    viewer; the honest boundary).

## Verify (PASS/FAIL)

- [ ] `status_item { ref: 'concepts/llm-wiki' }` over real JSON-RPC → non-error,
      `bytes` == `wc -c`; `status_item { id: <lastId> }` still works (regression);
      `status_item { ref: 'a/../b' }` and `{ ref: 'concepts/nope' }` → `isError`.
- [ ] `curl /doc/concepts/llm-wiki` → `200`, body renders (`<h1>`/`<h2>`),
      self-contained by resource reference; `curl /doc/a/../b` and `/doc/nope` → `404`.
- [ ] `npm run build` yields `dist/{dashboard,list}.html`, each still **one** inline
      module script, self-contained by resource reference, ext-apps traces, inline
      CSS, **no** baked-in id, and now also references `status_item` + a drill-down
      trace (`iframe`/`srcdoc`/`callServerTool`).
