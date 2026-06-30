# T4 — Dogfood the `lint` skill on the new structure; fix what it surfaces (v2)

_Task of [[sprints/2026-06-30-211500-consolidate-timelines/sprint]] (loop #7).
Op: **lint** (dogfood) + **evolve** (skill *fix*). Commit 4._

## Objective

Verify the post-deletion wiki is clean by running [[skills/lint]] — its **second
real use** (loop #6's dogfood was the first). The skill itself still references the
now-deleted `log.md` (dim 5 greps `wiki/log.md`; Inputs/Outputs/Verification name
it), so the dogfood is expected to **surface the skill's own staleness**. Fix it to
**v2** (the evolve step's *fix* form — not a new skill), then re-run clean. This is
exactly the loop-#3 pattern, where dogfooding `ingest-source` exposed a checker bug
and fixed it v1→v2.

## Procedure

1. Run all six command blocks of [[skills/lint]] verbatim from the repo root,
   reading each output (re-verify = re-run; never assert).
2. **Expected surfaced staleness:** dim 5's `grep -nE '^## ' wiki/log.md` now
   errors / reads a missing file (log.md deleted in T3). Dims 1–4, 6 should be
   clean for the new structure (broken links 0 genuine — the in-flight loop-#7
   sprint + the not-yet-written activity are within-loop transients the record step
   closes; 0 orphans; 0 stale placeholders; 0 Hangul).
3. **Fix [[skills/lint]] → v2:** remove `log.md` from dim 5 (it checked log-header
   grammar; with `log.md` gone, dim 5 keeps only the activity-filename-format
   check, and may add an [[index]]-Activities-entry well-formedness check);
   remove `log.md` from Inputs, Outputs, the procedure's "append entry to log.md",
   and Verification D; add a v2 changelog entry. Drop the footer `[[log]]` if T2
   left it.
4. Re-run the corrected dim 5 + a full pass; record counts read, not asserted.

## Output

Lint report (six dimensions, counts, per-dimension PASS/FAIL, one verdict);
[[skills/lint]] at **v2** with no `log.md` dependency; the re-run is clean modulo
the recorded within-loop transients.

## Verification (PASS/FAIL)

- [ ] All six dimensions run on the new structure; outputs read, not asserted. → else FAIL.
- [ ] The dim-5 staleness (grep on deleted `log.md`) was **surfaced and fixed** —
      v2 no longer reads `log.md`; re-run is clean. → else FAIL.
- [ ] Broken-link MISS set = documented false-positives + within-loop transients
      (loop-#7 sprint/activity the record step registers); **0 genuine**. → else FAIL.
- [ ] [[skills/lint]] has a v2 changelog entry recording the `log.md`-abolition fix
      honestly (a skill *fix*, dogfood-surfaced — not a new skill). → else FAIL.
