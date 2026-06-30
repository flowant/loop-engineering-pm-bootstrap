# T4 — Build the stdio MCP server (pure data layer + JSON-RPC)

_Task of [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]]
(loop #8). Op: **build**. Commit 4._

## Objective

Build the server to the spec ([[projects/m1-mcp-app-dashboard/spec]]) under
`services/m1-mcp-app-dashboard/` — **outside** the wiki (schema §9). Minimal,
dependency-free, deterministic, read-only.

## Procedure

Create under `services/m1-mcp-app-dashboard/`:

1. `package.json` — `"type": "module"`, name, version, `scripts.smoke = "node test/smoke.mjs"`,
   **no dependencies**.
2. `src/wiki-stats.js` — the **pure data layer**: `computeStats(wikiRoot)` →
   `{ activities, concepts, sources, skills, sprints }`, implementing the five
   counting rules with `node:fs` only (read-only; no clock/random/LLM). Each rule a
   small named function so it is independently legible. Recursion for `sprint.md`
   walks **real directories only** (skips symlinks → no cycles).
3. `src/server.js` — a **hand-rolled stdio JSON-RPC 2.0** MCP server: read
   newline-delimited JSON from stdin, dispatch `initialize` / `notifications/initialized`
   (no reply) / `tools/list` / `tools/call`; write newline-delimited JSON responses.
   `tools/call status_dashboard` → `{ content:[{type:"text",text:<json>}],
   structuredContent:<stats> }`. Unknown tool → tool result with `isError:true`;
   unknown method → JSON-RPC error `-32601`; bad JSON → `-32700`. Resolve `WIKI_ROOT`
   from env, else `../../../wiki` relative to the server file.
4. `README.md` — how to run (`node src/server.js`) + how to smoke (`npm run smoke`).

## Output

A runnable server: `node src/server.js` answers a hand-fed `initialize` +
`tools/list` + `tools/call` over stdin (sanity-checked in T5's smoke).

## Verification (PASS/FAIL)

- [ ] All files live under `services/m1-mcp-app-dashboard/` — **nothing under `wiki/`**.
- [ ] `src/wiki-stats.js` is pure/read-only (no write calls, no `Date`/`Math.random`,
      no network/LLM).
- [ ] Server handles `initialize`, `tools/list`, `tools/call`, and the error cases.
- [ ] `package.json` has **no** dependencies. → else FAIL.
