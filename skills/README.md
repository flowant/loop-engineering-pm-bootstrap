# `skills/` — Reusable procedures

A skill captures a procedure done repeatedly so it can be invoked instead of re-derived.
**Evolution rule:** if a retro shows the same kind of task was done **≥ 2 times without a
skill**, create or fix a skill for it (see [`../CLAUDE.md`](../CLAUDE.md) §7).

Each skill: `skills/<name>/SKILL.md`, with the **required** parts:

- **When to use** — the trigger.
- **Inputs / outputs**.
- **Procedure** — the steps.
- **Verification** — how to judge PASS / FAIL. *Without a verification section a skill is
  incomplete.*

This folder is symlinked into Claude Code's skill-discovery location
(`.claude/skills` → `skills/`) so skills are directly invocable. For other tools, link it
into that tool's skill-discovery location.

_(no skills yet — they emerge from retros)_
