# T4 — Lint the query output [query: health-check]

## Goal

Health-check the wiki after the query, per [[concepts/wiki-operations]]'s lint
definition (broken links · orphans · stale claims · English-only). **Reuse the v2
link-checker** from [[skills/ingest-source]] — it is the only lint tooling the wiki
has — while being explicit that the **ingest skill does not govern a query**; only
its checker commands are borrowed.

## Checks

1. **Broken links** — every `[[...]]` target in the new + edited pages resolves
   (v2 checker resolves `<t>.md` · `<t>/SKILL.md` · `<t>/README.md`). Re-run the
   command (per the v2 lesson "re-verified = re-run"), do not assert.
2. **Orphans** — the new page [[concepts/workspace-as-agent]] has ≥2 inbound links
   (T2 wires ≥5 from the cited pages + the spine).
3. **Stale placeholders** — only the legitimate Projects `(none yet)` may remain.
4. **English-only** — no Hangul anywhere in the touched files.

## Verification (PASS/FAIL)

- PASS = 0 genuine broken links (documented illustrative/placeholder backtick
  strings are the known false-positive class, not links) · 0 orphans for the new
  page · 0 stale placeholders beyond the legit one · 0 Hangul.
- Record the result honestly in the sprint log **and** `log.md` only **after** the
  command actually runs.

## Result

_(filled on completion)_
