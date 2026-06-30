# T6 — Lint, run against the skill's verification section (skill step 7)

**Goal:** Run the [[skills/ingest-source]] **Verification** section (D. Lint)
against the loop's output and record the result honestly. This is the dogfood:
run the skill's *actual* commands, not approximations.

Checks (skill D):
- **Broken links = 0 genuine.** Run the skill's `grep -rhoE '\[\[[^]]+\]\]' …`
  extractor; resolve each target OK/MISS. Backtick-wrapped illustrative syntax is
  a known false-positive class; a within-loop forward link is OK only if it
  re-resolves before close.
- **Orphans = 0.** Every new page has ≥2 inbound links.
- **No stale placeholders.** Sections that gained content no longer claim to be
  empty.
- **English only.** Run the skill's `grep -rlP '[\x{AC00}-…]' wiki raw` — must
  print nothing.

Record any friction the skill's commands cause **as-is** — that feedback is the
raw material for the retro's evolve decision.

**Verification:** all four checks pass (or any miss is fixed / honestly recorded).
