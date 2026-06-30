# T1 [spec] — extend the spec with the ext-apps App surface (before any code)

**Op:** build (spec-first, schema §9). **Status:** done.

Extend [[projects/m1-mcp-app-dashboard/spec]] **before** writing/changing any code, so
`git log` proves spec-first (this commit precedes the `services/` edits).

## Add (a delta — §1–§10 stay intact)

- **§11 — the ext-apps MCP App surface:**
  - The stdio server is built on `@modelcontextprotocol/sdk` (`McpServer` +
    `StdioServerTransport`) + `@modelcontextprotocol/ext-apps`.
  - `status_dashboard` and `status_list` are **App tools** (`registerAppTool`), each
    carrying `_meta.ui.resourceUri = ui://m1-dashboard/<name>.html` (the helper also
    sets the legacy `_meta["ui/resourceUri"]`). `status_item` stays a **plain** tool.
  - Two **App resources** (`registerAppResource`) serve `ui://m1-dashboard/status_dashboard.html`
    and `ui://m1-dashboard/status_list.html`, each rendered from the **live wiki** via the
    pure renderer, MIME type **`text/html;profile=mcp-app`**.
  - **Self-contained / CSP-safe:** the served HTML has **no** `<script src>`, **no**
    `<link href>`, **no** `http(s)://` resource — inline CSS only; no `_meta.ui.csp`
    domains needed (zero external).
  - **Determinism:** the resource text is a pure function of the wiki files (no
    clock/random), so two `resources/read` are byte-identical, and the dashboard resource
    is **byte-identical to the `--http` `GET /` body** (same renderer).
- **§12 — extended `verify_command`:** the smoke (still `node test/smoke.mjs`) keeps every
  prior assertion as regression and adds the App contract by **equivalence**: tool
  `_meta.ui.resourceUri`; `resources/list`/`resources/read` for both UI resources;
  served HTML self-contained + live counts; unknown resource → `-32602`.

## Verification

- [x] `spec.md` gains §11 + §12 with an **exact rule per field** + the extended
  `verify_command`. → PASS.
- [x] Committed **before** the `services/` code edits (provable from `git log`). → PASS.
