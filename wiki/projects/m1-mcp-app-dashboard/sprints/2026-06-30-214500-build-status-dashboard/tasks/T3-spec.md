# T3 — Write `spec.md` (data contract + verify_command) BEFORE building

_Task of [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]]
(loop #8). Op: **spec** (the spec-first half of a `build` loop). Commit 3._

## Objective

Pin the **contract before the code** (schema §9 spec-first). The build (T4) and the
smoke (T5) must satisfy exactly what this file says — so it must be precise enough
to verify against.

## Procedure

Write `wiki/projects/m1-mcp-app-dashboard/spec.md` covering:

1. **Transport & shape** — local **stdio MCP server**, newline-delimited JSON-RPC
   2.0. Methods: `initialize`, `tools/list`, `tools/call`. One tool: `status_dashboard`,
   empty input, returns the counts both as a JSON text `content` block **and** as
   `structuredContent`.
2. **Data contract — the exact counting rule per category** (so the count is
   reproducible by inspection):
   - `activities` — files under `wiki/activities/` matching `^\d{4}-\d{2}-\d{2}-\d{6}-.+\.md$`.
   - `concepts` — `*.md` files directly under `wiki/concepts/`.
   - `sources` — `*.md` files directly under `wiki/sources/`.
   - `skills` — subdirectories of `wiki/skills/` that contain a `SKILL.md`
     (skills live at `<name>/SKILL.md`, not `<name>.md`).
   - `sprints` — every `sprint.md` anywhere under `wiki/` (common **and** project).
3. **Guarantees** — **deterministic** (output is a pure function of the wiki files;
   **no clock, no random, no LLM**), **read-only** (the server never writes), and the
   wiki root is resolvable/overridable via `WIKI_ROOT`.
4. **`verify_command`** — the exact command the build must pass:
   `node test/smoke.mjs` (run from `services/m1-mcp-app-dashboard/`), which must print
   `smoke PASS N/N` with N=N and exit 0.
5. **Verification principle** — the smoke asserts tool-output **== an independent
   re-count** of the same files (a different code path), **never** a hard-coded
   number — so it stays correct as the wiki grows (including loop #8's own activity
   and sprint).

## Output

`spec.md` present, precise enough that T4/T5 are checkable against it; committed
**before** any file under `services/`.

## Verification (PASS/FAIL)

- [ ] `spec.md` defines all 5 counting rules, the determinism/read-only/no-LLM
      guarantees, and a runnable `verify_command`.
- [ ] It is committed in an **earlier** commit than the `services/` code (spec-first,
      provable from `git log`). → else FAIL.
