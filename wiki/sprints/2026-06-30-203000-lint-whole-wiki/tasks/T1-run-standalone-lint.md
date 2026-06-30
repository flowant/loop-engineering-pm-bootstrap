# T1 — Run the FIRST standalone whole-wiki lint [lint: run]

## Goal

Run lint as a **first-class, standalone operation over the whole wiki** (not just
one loop's new pages, which is all the embedded sub-step ever did), per
[[concepts/wiki-operations]]'s lint definition. Produce a **short report**. A clean
wiki is a valid, honest result — the job is to **run every dimension and read the
output**, not to manufacture findings.

## Dimensions (deterministic, each a runnable command)

1. **Broken / dangling wiki-links** — every `[[target]]` resolves against the
   three page forms (`wiki/<t>.md` · `wiki/<t>/SKILL.md` · `wiki/<t>/README.md`).
   The borrowed v2 checker. Re-run, do not assert.
2. **Orphan pages** — every content page (concept/source/skill/activity) has ≥2
   inbound links from the spine/peers.
3. **Spine-registration completeness** _(NEW — embedded sub-step never did this)_ —
   every content file on disk is catalogued in [[index]] (filesystem → index), and
   every [[index]] link resolves (index → filesystem).
4. **Stale placeholders** — no falsified "(none yet)"; a section that gained
   content must not still claim to be empty.
5. **Format / vocabulary consistency** _(NEW)_ — every [[log]] header matches
   `## [YYYY-MM-DD] <op> | <title>` with `<op>` from the allowed set
   {bootstrap, ingest, query, lint, sprint, skill}; every activity filename matches
   `YYYY-MM-DD-HHMMSS-<slug>.md`.
6. **English-only** — no Hangul in `wiki/` or `raw/`. Use a PCRE-capable grep
   (`rg`/`ugrep`/GNU `grep`); **do not hard-code `grep -P`** (the loop-#5 lesson).

## Verification (PASS/FAIL)

- PASS = every dimension run with its actual command, every result read; **0
  genuine** issues OR every genuine issue fixed-and-re-verified; the documented
  illustrative/placeholder backtick strings remain the known false-positive class
  (not links); the report records counts honestly.
- Record the report in this file's Result + a terse `lint` entry in [[log]] only
  **after** the commands actually run.

## Result

_(filled when the task completes)_
