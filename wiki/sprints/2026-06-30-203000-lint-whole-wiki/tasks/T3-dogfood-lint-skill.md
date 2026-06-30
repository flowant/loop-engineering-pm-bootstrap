# T3 — Dogfood the `lint` skill [lint: dogfood]

## Goal

Run the freshly-minted [[skills/lint]] **once, by its own codified commands**, to
confirm it actually runs end-to-end — the same dogfood discipline that, in loop #3,
caught a real bug in [[skills/ingest-source]]'s checker (a false MISS on every link
to a skill). Dogfooding a skill on the **same** loop that mints it is honest only
if the run is genuine: I re-run the skill's exact command blocks and report what
they print, **including any discrepancy** — I do not pre-declare success.

## Steps

1. Follow [[skills/lint]]'s procedure step by step, executing each dimension's
   command block verbatim from the SKILL.md.
2. Read every output; compare against the T1 report (the dogfood should reproduce
   T1's clean result, since no wiki content changed between T1 and now except the
   loop-#6 pages themselves).
3. If the skill's written commands fail to run, or disagree with T1, that is a
   **dogfood finding** → record it honestly and fix the skill (the loop-#3
   pattern). If they run clean, record that — equally valid.

## Verification (PASS/FAIL)

- PASS = every command block in [[skills/lint]] **executes** as written on this
  host and the skill's own PASS/FAIL verification can be evaluated from their
  output; the result is recorded honestly (clean, or a finding + fix).

## Result

_(filled when the task completes)_
