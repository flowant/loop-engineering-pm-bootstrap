# T1 [spec] — extend the spec with views + two more tools (spec-first)

_Sprint: [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/sprint]].
**Spec-first (schema §9):** this task is committed **before** any code, so `git log`
proves the contract predates the build that satisfies it._

## Goal

Extend [[projects/m1-mcp-app-dashboard/spec]] (do not rewrite the m1 counts contract;
add to it) with:

- **`status_list`** — input none; result `{ count, activities: [{ id, date, time, slug, title }] }`
  sorted by `id` ascending (lexical = chronological). `count` == the `activities`
  count from `status_dashboard`.
- **`status_item`** — input `{ id }` (required string); validate against
  `^\d{4}-\d{2}-\d{2}-\d{6}-[a-z0-9-]+$` **and** path-containment under
  `wiki/activities/`; result `{ id, title, bytes, lines, content }`; invalid/unknown id
  → `isError`.
- **`--http [port]` view mode** — routes `GET /` (self-contained HTML) and
  `GET /api/status` (JSON `{ stats, activities }`); the **self-contained guarantee** (no
  `<script src>`, no `<link href>`, no `http(s)://` resource URLs); **determinism** (page
  is a pure function of the wiki files — no clock/random in output).
- **Extended `verify_command`** — the smoke now also starts `--http` and **curls** it.

## Verification (PASS/FAIL)

- PASS if `spec.md` describes both tools (exact result shapes + counting/validation
  rules), the `--http` routes + self-contained + determinism guarantees, and the
  extended `verify_command`, **and** the spec commit precedes the code commits in
  `git log`. FAIL otherwise.

## Result

Done — see the sprint log entry for T1.
