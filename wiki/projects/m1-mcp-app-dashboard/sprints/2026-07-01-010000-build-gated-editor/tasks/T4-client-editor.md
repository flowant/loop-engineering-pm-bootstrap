# T4 [build: client editor] — in-viewer ✎ Edit (probe + textarea + debounced preview + dirty guard)

**Op:** build. **Browser-only — user-verified, NOT smoke-imported (the honest boundary).**

## Do

Edit `services/m1-mcp-app-dashboard/ui/client-runtime.js` (and `render-html.js` only if a
shared pure helper is needed):

- **`canWrite` probe.** On connect, check `tools/list` for `status_page_save`; OR (the
  spec's framing) issue a save with a **bogus `baseSha256`** — a **conflict** `isError`
  (not an unknown-tool protocol error) proves writability. Show the **✎ Edit** affordance on
  a drilled-down doc **only when** writable.
- **In-place textarea.** Clicking ✎ swaps the rendered doc for a `<textarea>` of the raw
  markdown body + a **Save** / **Cancel** control.
- **Debounced live preview.** As the textarea changes, debounce (~250ms) and re-render the
  preview with the hand-rolled `md-render` (mermaid via `mermaid-svg`) — no server round-trip.
- **Dirty guard.** If the body differs from the loaded body, Cancel / Back / navigation
  **warns** before discarding.
- **Reload-after-save.** Save calls `status_page_save({ ref, body, baseSha256 })`; on success
  **re-fetch** the doc (fresh content + fresh sha) and show the rendered view; on a conflict
  `isError`, surface it (someone else changed the file).

## Verify (PASS/FAIL)

- [ ] `git diff` shows the editor wiring is additive (the read-only drill-down path intact).
- [ ] The bundles rebuild; the bundle smoke still sees one inline module script + the tools.
- [ ] **Honest boundary recorded:** this file is **browser-only**; the smoke does **not**
      import it — the actual ✎-click → textarea → preview → save → reload is **user-verified**
      (rebuild + restart with `ALLOW_WRITE=1`). English only.
