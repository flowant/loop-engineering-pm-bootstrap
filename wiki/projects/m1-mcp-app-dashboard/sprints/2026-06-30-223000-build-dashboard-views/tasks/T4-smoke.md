# T4 [smoke] — extend the smoke over JSON-RPC + curl the `--http` view

_Sprint: [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/sprint]].
This is the build loop's **deterministic verification gate** (schema §9)._

## Goal

Extend `test/smoke.mjs` (keep all loop-#8 assertions as regression) with:

- **`status_list` over JSON-RPC** — `count` == the independent shell re-count of
  activity files == `status_dashboard.activities`; the list is sorted ascending; the
  first/last `id` match `ls | sort | head/tail`.
- **`status_item` over JSON-RPC** — for a real id, `bytes` == `wc -c` of that file
  (independent re-count) and `content` is non-empty; for a **traversal** id
  (e.g. `../../CLAUDE`) and an unknown id → `isError`.
- **`--http` via real `curl`** — spawn `node src/server.js --http <testPort>`, wait for
  the `listening` line, then:
  - `curl GET /` → `200`, body carries the live `activities` count and ≥1 activity
    title, and is **self-contained** (no `http(s)://`, no `<script src`, no `<link `).
  - `curl GET /api/status` → `200`, JSON whose `stats`/`activities.length` equal the
    JSON-RPC tool output.
  - `curl GET /nope` → `404`.
  - kill the HTTP child afterward.

Never hard-code a count — assert by **equivalence** so it survives the wiki growing.

## Verification (PASS/FAIL)

- PASS = the `verify_command` (`node test/smoke.mjs`) prints `smoke PASS N/N` with the
  two numbers **equal** and exits `0`; the reported `N` is the literal assertion count,
  not fabricated. FAIL = any assertion fails (non-zero exit) or the count is faked.

## Result

Done — see the sprint log entry for T4 (records the real `smoke PASS N/N`).
