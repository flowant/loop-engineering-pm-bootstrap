# T4 — Register in the spine + record the 5W1H activity [lint: spine + record]

## Goal

Register loop #6 in the spine and write its detailed 5W1H activity record, per
schema §3 / MANUAL §2.5.

## Steps

1. **Spine — [[index]]:** add the new skill [[skills/lint]] (Skills), the loop-#6
   activity (Activities), and the loop-#6 sprint (Sprints).
2. **Spine — `log.md`:** the `sprint` (open), `lint` (T1 run), `skill` (T2 mint),
   `lint` (T3 dogfood), and `sprint` (close) entries — each appended **only after**
   its step actually ran (never log an unrun check).
3. **Activity — `activities/2026-06-30-204500-lint-whole-wiki.md`:** 5W1H, **human
   prompt verbatim**, own actions **summarized**, linked to the previous activity
   ([[activities/2026-06-30-201957-query-honesty-as-ground-truth]]) and every page
   touched ([[skills/lint]], [[concepts/wiki-operations]], the spine).

## Verification (PASS/FAIL)

- PASS = [[index]] lists the new skill + activity + sprint; `log.md` has the loop-#6
  entries; `activities/2026-06-30-204500-lint-whole-wiki.md` exists with the human
  prompt verbatim and cross-links to the previous activity. The new activity is not
  an orphan (reachable from [[index]] + `log.md`).

## Result

**PASS.** Spine registered and the 5W1H activity written.

- **[[index]]:** Activities gained the loop-#6 activity; Sprints gained the loop-#6
  sprint. (The skill [[skills/lint]] was already registered in T2.)
- **`log.md`:** carries the loop-#6 `sprint` (open), `lint` (T1 run), `skill` (T2
  mint), `lint` (T3 dogfood) entries; the closing `sprint` entry is appended in the
  retro step — each only **after** its step ran.
- **Activity** `activities/2026-06-30-204500-lint-whole-wiki.md` written: 5W1H, the
  **human prompt verbatim**, own actions **summarized**, linked to the previous
  activity [[activities/2026-06-30-201957-query-honesty-as-ground-truth]] and every
  page touched ([[skills/lint]], [[concepts/wiki-operations]], the spine, the sprint).
- **Both within-loop transients closed (re-verified by re-running, not asserted):**
  - the forward link to this activity now **resolves OK** (it exists on disk);
  - the spine-registration gap is **gone** — every content page is now catalogued in
    [[index]]. Dim 1 at close: **56 OK / 7 MISS, all 7 the documented false-positive
    class → 0 genuine broken links and 0 pending forward links.** The wiki is fully
    internally consistent at sprint close.
- **Not an orphan:** this activity is reachable from [[index]] + `log.md` + the sprint
  + [[skills/lint]].

