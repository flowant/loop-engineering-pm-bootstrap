# T5 — Smoke test over real JSON-RPC; report the honest PASS count

_Task of [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]]
(loop #8). Op: **build** (the deterministic-verification half). Commit 5._

## Objective

Prove the server works by exercising it over **real JSON-RPC on stdio** and
asserting its output against an **independent** re-count of the wiki — then report
the actual PASS count (never fabricated). This is the `verify_command` from
[[projects/m1-mcp-app-dashboard/spec]].

## Procedure

Write `services/m1-mcp-app-dashboard/test/smoke.mjs`:

1. **Spawn** `node src/server.js` as a child process; speak newline-delimited
   JSON-RPC over its stdio (a tiny request→response client keyed by `id`).
2. **Independent ground truth** — re-count the wiki a **different way** than the
   server (shell `find`/`ls | grep | wc -l` via `execSync`), so a bug in
   `wiki-stats.js` is actually caught (not a tautology).
3. **Assertions** (each one PASS/FAIL unit; print one line each, then a summary):
   - `initialize` returns a result with `protocolVersion`.
   - `tools/list` includes a tool named `status_dashboard` with an `inputSchema`.
   - `tools/call status_dashboard` returns a non-error result with `structuredContent`.
   - each of the 5 counts **== the independent re-count**.
   - the JSON text `content` block parses to the **same** counts as `structuredContent`.
   - **determinism**: two calls return identical `structuredContent`.
   - all counts are non-negative integers.
   - **negative**: an unknown tool name yields `isError:true`; an unknown method
     yields a JSON-RPC error `-32601`.
4. Print `smoke PASS N/N`; **exit non-zero if any assertion fails**.
5. **Run it** (`node test/smoke.mjs`), capture the real output, and record the real
   N/N in the sprint log + activity. If anything fails, fix the code (or the spec)
   and re-run — do not paper over it.

## Output

`test/smoke.mjs` exists and, run over real JSON-RPC, prints `smoke PASS N/N` (N=N),
exit 0. The **real** count is recorded.

## Verification (PASS/FAIL)

- [ ] The smoke spawns the actual server and round-trips real JSON-RPC (not a unit
      call into `computeStats`).
- [ ] Ground truth is computed **independently** of `wiki-stats.js`.
- [ ] Every count is cross-checked; determinism + a negative case are asserted.
- [ ] `smoke PASS N/N` printed with N=N, exit 0, and the real N recorded honestly.
      → else FAIL.
