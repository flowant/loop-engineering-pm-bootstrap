# T4 — Lint the query output [query: lint]

**Goal:** health-check the wiki after the query, with the result **re-run, not
asserted**.

**Do:**
- Run the v2 broken-link checker (resolves the three page forms `<t>.md` /
  `<t>/SKILL.md` / `<t>/README.md`) — the only lint tooling the wiki has. Note that
  the ingest *skill* does not govern a query; the checker is borrowed as a tool.
- Check orphans (the new page has ≥2 inbound links), stale placeholders, and
  English-only (Hangul scan).
- Record the result honestly, including the known false-positive class
  (backtick-wrapped illustrative `[[...]]`) and the `grep -P` portability watch-item.

**Done when:** the four checks are run and the result is recorded as PASS (or fixes
made).

**Status:** done — see sprint log.
