# T2 — Extract a pure, browser-bundlable `render-html.js`

_Task of [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235500-bundle-client-app/sprint]]._

**Op:** build (render). **Status:** done.

## Goal

Rename `src/render.js` → **`src/render-html.js`** and refactor it so the **same** pure
module is used by both the server (`--http`, server-rendered) and the client App (DOM
render). Still pure: **no `node:fs`, no `Date`, no `Math.random`, no network**.

- Export a `STYLE_CSS` string (the raw CSS, no `<style>` tags) — single source of truth.
- Export **body builders**: `dashboardBodyHTML(model)` / `listBodyHTML(model)` — the inner
  `<header>…</header><main>…</main>` markup the client App injects into `document.body`.
- Keep **full-document wrappers**: `renderDashboardHTML(model)` / `renderListHTML(model)`
  — wrap the body + `<style>${STYLE_CSS}</style>` into a `<!doctype html>` document, used by
  the `--http` view. Behavior of `--http` `GET /` is **unchanged** (byte-identical output).
- Update `server.js`'s import (`./render.js` → `./render-html.js`).

## Verification

- [x] `render-html.js` imports **no `node:fs`** (greppable) → browser-bundlable.
- [x] `renderDashboardHTML(buildModel(...))` byte-identical to the old `render.js` output
      (so the `--http` smoke stays green) — checked by `node`.
- [x] Body builders return inner markup (no `<!doctype>`); injected wiki text HTML-escaped.
- [x] Deterministic: two renders of the same model identical.

## Result

Done — `render.js` → `render-html.js`, split into `STYLE_CSS` + body builders + document
wrappers; pure and browser-bundlable; `--http` unchanged. See the sprint Log.
