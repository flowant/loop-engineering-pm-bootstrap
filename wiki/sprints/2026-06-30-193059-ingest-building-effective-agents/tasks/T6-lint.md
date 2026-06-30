# T6 — Lint (health-check the wiki after the ingest)

**Goal:** Catch dangling links / orphans / stale claims / Hangul before they
accumulate (MANUAL: lint = periodic health-check; pre-emptive after an ingest).

**Checks:**
1. **Broken links** — every `[[...]]` target resolves to a real page (distinguish
   genuine links from illustrative backtick syntax, the known loop-#1
   false-positive class).
2. **Orphans** — every new page has ≥2 inbound links from the spine/peers.
3. **Stale placeholders** — no falsified "(none yet)" left; the Skills section in
   particular must flip from "(none yet)" once the skill is minted.
4. **English-only** — no Hangul anywhere in `wiki/` or `raw/`.

**Output:** lint result appended to `log.md` + the sprint log; fixes if any.

**Done when:** all four checks run and their result is recorded honestly (clean or
with fixes listed).
