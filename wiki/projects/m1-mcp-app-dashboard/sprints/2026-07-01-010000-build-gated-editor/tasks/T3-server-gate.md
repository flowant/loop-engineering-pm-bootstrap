# T3 [build: server gate] — register status_page_save only under ALLOW_WRITE=1 + stdio (G1)

**Op:** build. **The 4 read tools + the `--http` view stay UNCHANGED.**

## Do

Edit `services/m1-mcp-app-dashboard/src/server.js`:

- **G1 registration gate.** In `buildMcpServer()` (the stdio path only), register
  `status_page_save` **only when** `process.env.ALLOW_WRITE === '1'`. The `--http` mode never
  builds the MCP server, so the tool is inherently stdio-only; the env check makes read-only
  the default even on stdio. When the gate is closed the tool is **absent** from `tools/list`.
- **The tool.** `status_page_save({ ref, body, baseSha256, commit? })` → call
  `savePage({ wikiRoot: WIKI_ROOT, ref, body, baseSha256, commit })`; on `ok:false` return an
  in-band `isError` tool result naming the reason (conflict / not-found / outside-wiki); on
  success return `{ content:[{type:'text',text:JSON.stringify(out)}], structuredContent: out }`.
  Input schema: `{ ref: z.string(), body: z.string(), baseSha256: z.string(),
  commit: z.boolean().optional() }`.
- Bump versions `0.7.0`→`0.8.0` (`package.json` + `SERVER_VERSION` + the description). Bring
  the README current (5 tools; the gated editor; how to enable: `"env":{"ALLOW_WRITE":"1"}`).

## Verify (PASS/FAIL)

- [ ] With **no** `ALLOW_WRITE`: `tools/list` has the **4** read tools, **no** `status_page_save`.
- [ ] With `ALLOW_WRITE=1`: `tools/list` has **5** tools incl. `status_page_save` (a plain
      tool, no `_meta.ui`).
- [ ] The 4 read tools + `--http` are unchanged (`git diff` shows only the additive gate +
      version/README). English only.
