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

**PASS — the skill runs.** Executed all **six** command blocks **verbatim** from
[[skills/lint]] on this host; every one ran and produced evaluable output. Unlike
loop #3's ingest dogfood (which exposed a real checker bug), this dogfood found **no
defect in the skill's commands** — an equally valid result, recorded as-is, not
dressed up.

**What the re-run confirmed (re-verified = re-run, not asserted):**

- **Dim 1 — the T1 forward link closed.** `[[skills/lint]]` now resolves **OK** (it
  was the legit within-loop MISS in T1; T2 minted the page; re-running the command —
  not assuming — confirms it). 55 OK / 8 MISS.
- **Dim 1 — a new forward link appeared, honestly.** The 8 MISS = the **7 documented
  false-positives** (`...`, `^`, `links`, `page`, `skills/<name>`, `target`,
  `wiki-links`) **+ 1 new legit forward link**: `activities/2026-06-30-204500-lint-whole-wiki`,
  the loop-#6 activity that **T4 creates next** — it is now referenced from
  [[skills/lint]]'s Related section. So **still 0 genuine broken links**; the
  forward-link target simply moved from the skill (now resolved) to the activity (T4
  resolves it). This is the loop **perturbing its own lint target** — the lint runs
  over a wiki that includes its own in-progress artifacts — and the forward-link rule
  is exactly what keeps that honest.
- **Dim 2** 0 orphans · **Dim 4** only the true Projects `(none yet)` · **Dim 5** all
  log headers + activity filenames conform · **Dim 6** 0 Hangul (via `rg`). All match
  T1.
- **Dim 3 — the check is live, not vacuous.** It still flags exactly the in-flight
  loop-#6 **sprint** (T4 registers it), and it does **not** flag `skills/lint` —
  because T2 registered the skill in [[index]]. The dimension correctly distinguishes
  a registered page from an unregistered one; the one flag is the known within-loop
  registration lag T4 closes.

**Honest note on dogfooding the same loop that mints the skill:** the run is genuine
(the exact command blocks, output read), so it is a real test of the *commands*. What
it cannot test is *generality across different wikis/loops* — that needs a future run
on a changed wiki (the same limit every first-dogfood has). Recorded as a limit, not
hidden.

