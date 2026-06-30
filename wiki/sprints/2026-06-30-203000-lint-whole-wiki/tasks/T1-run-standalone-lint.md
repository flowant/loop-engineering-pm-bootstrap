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
5. **Format / vocabulary consistency** _(NEW)_ — every `log.md` header matches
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
- Record the report in this file's Result + a terse `lint` entry in `log.md` only
  **after** the commands actually run.

## Result

**PASS — the whole wiki is clean. 0 genuine issues across all six dimensions.** Each
dimension was run with its actual command and the output **read, not asserted**.

| # | Dimension | Result |
|---|---|---|
| 1 | Broken / dangling wiki-links | **0 genuine** (62 targets · 54 OK · 8 MISS, all explained) |
| 2 | Orphan pages | **0** (every content page ≥2 inbound) |
| 3 | Spine-registration completeness | **0 real gaps** (1 within-loop transient, closed by T4) |
| 4 | Stale placeholders | **0** (only the legit Projects `(none yet)`, verified empty on disk) |
| 5 | Format / vocabulary consistency | **0** (all `log.md` headers + op-vocab + activity filenames conform) |
| 6 | English-only | **0 Hangul** |

**Dimension detail (honest):**

1. **Broken links — 0 genuine.** Of 62 distinct `[[...]]` targets, 54 resolve. The 8
   MISS split cleanly: **7 are the documented false-positive class** — backtick-wrapped
   illustrative syntax or the `[[^]]` regex, all living *inside docs*, not real links:
   `...`, `^`, `links`, `page`, `skills/<name>`, `wiki-links`, and **1 new this loop**
   `target` (T1's own line "every `` `[[target]]` `` resolves"). The **8th, `skills/lint`,
   is the legitimate within-loop forward link** to the skill T2 mints next (it appears
   only in the loop-#6 scaffold: this sprint's log entry + T3/T4 task files) — to be
   **re-verified to resolve after T2/T3** (re-verified = re-run, the loop-#3 lesson).
2. **Orphans — 0.** Every content page (7 concepts · 3 sources · 2 skills · 6
   activities) has ≥2 inbound links; the thinnest is the loop-#5 activity at 5.
3. **Spine-registration completeness — 0 real gaps.** Every content page on disk is
   catalogued in [[index]]. The check flagged exactly **one** item: this in-flight
   loop-#6 sprint, not yet listed — a **within-loop registration lag that T4 closes**
   (the loop-#6 activity and `skills/lint` aren't flagged because they don't exist on
   disk yet). The reverse check (every [[index]] link resolves) is clean apart from the
   `` `[[page]]` `` backtick-illustrative on index.md's own conventions line. _This
   dimension is **new** — the embedded per-loop lint sub-step never did a whole-wiki
   filesystem↔catalog reconciliation._
4. **Stale placeholders — 0.** The only live `(none yet)` is **Projects** in [[index]];
   verified genuinely empty on disk (`wiki/projects/` holds only `.gitkeep`), so it is
   **true, not stale**. (Note: a naïve `\(none yet\)` grep *under*-matches it — the live
   text is `(none yet — created …)` with no `)` after "yet" — caught and corrected
   in-task; the honest check is "find `(none yet` and confirm the section is empty.")
5. **Format / vocabulary consistency — 0.** All 23 `log.md` entry headers match
   `## [YYYY-MM-DD] <op> | <title>`; every `<op>` is in the allowed set
   {bootstrap 2 · ingest 3 · lint 5 · query 2 · skill 3 · sprint 8}. All 6 activity
   filenames match `YYYY-MM-DD-HHMMSS-<slug>.md`. _Also a **new** dimension._ A telling
   datum surfaced: **`lint` already appears 5× in the log — every one an embedded
   sub-step** of an ingest/query; this loop is the first standalone `lint`.
6. **English-only — 0 Hangul.** Scanned `wiki` + `raw` with **`rg`** (PCRE-capable);
   `grep -P` was **not** hard-coded (the loop-#5 portability lesson). Clean.

**What this run is, honestly.** It found **no bugs** — and that is the expected,
truthful result: the wiki has been pre-emptively linted as a final sub-step in all five
prior loops, so a standalone sweep *should* find it healthy. The standalone lint's value
this loop is therefore not "found defects" but (a) it exercised **two dimensions the
embedded sub-step never ran** (whole-wiki spine-registration #3 + format/vocabulary #5),
and (b) it established the canonical, repeatable procedure that T2 codifies into the
[[skills/lint]] skill. A clean result recorded as clean — not dressed up as a find.

