# `sprints/` — Work containers (one loop = one sprint)

When starting work, **create a sprint first**: `sprints/<timestamp-slug>/`. Plan, execute,
record, retro, and evolve *inside* it (see [`../CLAUDE.md`](../CLAUDE.md) §7).

Layout of a sprint:

```
sprints/<YYYY-MM-DD-HHMMSS-slug>/
  sprint.md            # goal · context · checkpoint · task index · log · result
  tasks/
    T1-<slug>.md       # one task = one file, each fitting a single ≤1M-token context
    T2-<slug>.md
```

Sprints are **scope-driven** (end when the goal is met), not time-boxed. If interrupted,
resume from the `sprint.md` checkpoint. Every sprint records into `activities/` and feeds
the next loop's recall.
