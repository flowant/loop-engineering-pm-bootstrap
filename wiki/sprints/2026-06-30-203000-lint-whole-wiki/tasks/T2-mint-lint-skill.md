# T2 — Mint the `lint` skill (operator-instructed path) [evolve: skill]

## Goal

Create the third skill, `lint`, codifying the standalone whole-wiki health check
run in T1. The skill needs the **required PASS/FAIL verification section** and must
be exposed under `wiki/skills/` (common skill → straight through the existing
`.claude/skills → ../wiki/skills` symlink; no reverse link).

## The honest crux — which path mints this skill

Two distinct skill-creation paths exist; this skill comes from the **second**:

1. **Autonomous (schema §7 twice-rule):** "same kind of work **twice or more**
   without a skill → make one." This has **NOT** fired for standalone lint — this
   is the **first** standalone lint (the five prior `lint` log entries were
   embedded sub-steps of ingest/query, not the standalone op). `ingest-source` and
   `query-synthesize` were both minted by this path, each on its operation's
   **second** instance.
2. **Operator-instructed:** the human asks for the skill directly. That is what
   happened here. It is legitimate, and it produces the skill **earlier** than the
   twice-rule would.

This task **records both paths in the schema** (§6/§7) so the distinction is
documented, not implicit, and attributes this skill honestly to path 2.

## Steps

1. Write `wiki/skills/lint/SKILL.md`: when to use · inputs/outputs · procedure
   (the 6 dimensions of T1) · **PASS/FAIL verification section** · changelog ·
   related. The skill is the **canonical owner** of the whole-wiki health check and
   the v2 broken-link checker the other two skills currently embed.
2. Update the schema (`/CLAUDE.md`) §6/§7 to document the **two** skill-creation
   paths and that the canonical *autonomous* trigger is the twice-rule.
3. Register the skill in [[index]] (Skills) + a `skill` entry in `log.md`.
4. De-dup decision: state explicitly whether the two existing skills are
   refactored to delegate here now, or whether that is deferred (churn avoidance).

## Verification (PASS/FAIL)

- PASS = `wiki/skills/lint/SKILL.md` exists with all required sections **including a
  PASS/FAIL verification section**; the skill is discoverable under `wiki/skills/`;
  the schema documents both creation paths; the skill is attributed to the operator
  path honestly (no false claim that the twice-rule fired); registered in the spine.

## Result

**PASS.** Minted [[skills/lint]] (v1) and documented both creation paths.

- **Skill file** `wiki/skills/lint/SKILL.md` written with every required section,
  **including a PASS/FAIL verification section** (A all six dimensions run · B
  read-not-asserted · C genuine vs false-positive vs forward-link, all resolved · D
  report + a verdict · E honesty). Procedure = the six dimensions of T1, each a
  runnable command; the skill is the **canonical owner** of the v2 link-checker and
  adds the two whole-wiki dimensions (spine-registration, format/vocabulary).
- **Honest provenance recorded:** the skill's header and the `log.md` `skill` entry
  both state it came from the **operator-instructed path**, and that the §7
  twice-rule did **not** fire (first standalone lint). No false claim of repetition.
- **Schema updated** (`/CLAUDE.md` §7): the Evolve bullet now names **two paths** —
  (1) the autonomous twice-rule (canonical default, the only one the manual names),
  (2) operator-instructed (a repo convention this schema adds) — with the obligation
  to **record which path** in the retro + the skill, so the compounding record stays
  truthful. Both paths must yield a complete skill *with a verification section*.
- **Exposed + discoverable:** common skill, real file under `wiki/skills/lint/`,
  surfaced straight through the existing `.claude/skills → ../wiki/skills` symlink
  (no reverse link). Verified: `.claude/skills/lint/SKILL.md` resolves, and the
  harness now **lists `lint`** as an available skill.
- **Registered in the spine:** [[index]] Skills gained [[skills/lint]]; `log.md` got
  the `skill` entry.
- **De-dup decision (deliberate, honest):** the two sibling skills keep their
  embedded checker copy this loop. Refactoring them to delegate to [[skills/lint]] is
  recorded as a **deferred follow-up**, not done now — they did not run this loop, so
  editing them would be unverified churn (the same discipline loop #5 applied to the
  `grep -P` carry). The skill's Related note states this so it is not forgotten.

