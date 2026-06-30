# Wiki Log

Append-only chronological record of wiki activity. One entry per event, newest
at the bottom. Each entry header follows the parseable prefix convention:

`## [YYYY-MM-DD] <op> | <title>`

where `<op>` is the operation kind — `bootstrap`, `ingest`, `query`, `lint`,
`sprint`, `skill`, … (the catalog grows as new operations appear).

This log is the terse chronological spine of the wiki. The detailed 5W1H record
of each loop lives separately under `activities/`. See [[index]] for the
content-organized catalog.

---

## [2026-06-30] bootstrap | Wiki spine + mandatory folders created

Created the wiki spine ([[index]], [[log]]) and the bootstrap-mandatory folders
`activities/`, `skills/`, `projects/` (the lazy folders `concepts/`, `sources/`,
`sprints/` are deferred until first needed). Source layer `raw/` was archived in
the previous step.

## [2026-06-30] bootstrap | Setup complete (steps 1–3) — awaiting first user goal

Schema `/CLAUDE.md` written and skill discovery wired
(`.claude/skills → ../wiki/skills`). Bootstrap recorded in 5W1H at
[[activities/2026-06-30-190842-bootstrap-setup-complete]]. Setup ends here; the
first loop (sprint) starts only once a user goal is given.
