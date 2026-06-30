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
3. Register the skill in [[index]] (Skills) + a `skill` entry in [[log]].
4. De-dup decision: state explicitly whether the two existing skills are
   refactored to delegate here now, or whether that is deferred (churn avoidance).

## Verification (PASS/FAIL)

- PASS = `wiki/skills/lint/SKILL.md` exists with all required sections **including a
  PASS/FAIL verification section**; the skill is discoverable under `wiki/skills/`;
  the schema documents both creation paths; the skill is attributed to the operator
  path honestly (no false claim that the twice-rule fired); registered in the spine.

## Result

_(filled when the task completes)_
