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

**PASS — wiki clean.** Ran the v2 link-checker + Hangul check for real (re-run, not
asserted):
- **Broken links = 0 genuine.** Every real `[[...]]` target resolves, including all
  loop-#4 pages ([[concepts/workspace-as-agent]], the activity, the sprint + 4
  tasks). 6 MISS, all the **documented false-positive class** (backtick-wrapped
  illustrative syntax / the `[[^]]` regex): `...`, `^`, `page`, `skills/<name>`
  (pre-existing) + **2 new this loop** — `` `[[links]]` `` (T1 task) and
  `` `[[wiki-links]]` `` (the answer page §2.2), both inside backticks, referring to
  the wiki-link *mechanism* generically, not to pages. Same phenomenon loops #1–#3
  noted; still not worth a real parser.
- **Orphans = 0.** [[concepts/workspace-as-agent]] has **12 inbound links** (5 cited
  concept pages + [[index]] + `log.md` + the activity + the sprint + 3 task files) —
  far past the ≥2 bar; the bidirectional wiring held.
- **Stale placeholders = 0.** The only live catalog `(none yet)` is Projects in
  [[index]] (correct — no project yet); every other match is prose *about* the
  convention, not a falsified entry.
- **English-only = clean.** Hangul check printed nothing.

**Portability caveat (honest, unchanged from loop #3):** the Hangul check uses
`grep -rlP`, which ran only because this host's `grep` is **ugrep 7.5.0** (supports
`-P`). On stock macOS BSD grep `-P` is unsupported; it did not bite here, so no fix
is fabricated — recorded as a standing watch-item.

**This is a query, not an ingest:** the ingest *skill* does not govern this loop;
only its v2 link-checker commands were **borrowed** as the wiki's sole lint tooling.
