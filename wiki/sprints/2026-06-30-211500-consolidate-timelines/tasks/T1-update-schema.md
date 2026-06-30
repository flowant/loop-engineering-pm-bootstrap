# T1 — Update the schema: `activities/` is the spine, `log.md` abolished

_Task of [[sprints/2026-06-30-211500-consolidate-timelines/sprint]] (loop #7).
Op: **refactor** (schema). Commit 1._

## Objective

Make the schema describe **one** chronological timeline. Today `/CLAUDE.md` §2/§3
and [[concepts/wiki-operations]] both name `log.md` as half the spine; this task
abolishes it in the configuration layer, so the rest of the loop (repoint, remove,
dogfood) is executing a decision the schema already records.

## Procedure

**A. `/CLAUDE.md` (the schema).**
1. §2 layout block — remove the `log.md` line; mark `index.md` as the spine
   (catalog **+** chronological timeline via its Activities section).
2. §2 bootstrap-mandatory list — the spine is now `index.md` alone (drop
   `log.md`); `activities/` stays mandatory as the chronological record.
3. §3 wiki-link example — replace the `log.md` example with a still-valid one.
4. §3 — **delete** the `log.md` bullet; rewrite the **Activities** bullet so
   `activities/` is named as the single chronological timeline (no "distinct from
   the terse `log.md`").
5. §3 — relocate the `<op>` vocabulary (it lived on the `log.md` header rule): each
   **activity** records one operation `<op>` ∈ {bootstrap, ingest, query, lint,
   refactor, sprint, skill, …}; named in the activity and its [[index]] entry.
6. §7 — fix the "`<op>` logged in `log.md`" sentence if present.

**B. [[concepts/wiki-operations]] (the knowledge page).**
1. "The spine these operations maintain" section — drop the `log.md` bullet;
   describe `index.md` (catalog + Activities timeline) as the spine; keep the
   `<op>` notion attached to activities.
2. The "`<op>` logged in `log.md`" line in "Relation to the operating loop".
3. Footer — drop the trailing `· <log>` target so `Spine: [[index]] · …` becomes `Spine: [[index]]`.

**C. Do NOT edit** `MANUAL.md` (read-only) or `raw/` (immutable). The manual still
names `index·log`; that divergence is recorded in the retro, not patched.

## Output

`/CLAUDE.md` and [[concepts/wiki-operations]] describe a single chronological
timeline (`activities/`, indexed by [[index]]); `log.md` no longer named as a
spine file or a write target in either.

## Verification (PASS/FAIL)

- [ ] `/CLAUDE.md` contains **no** reference to `log.md` as a live spine file or
      write target (a historical/explanatory mention, if any, is clearly past-tense).
- [ ] [[concepts/wiki-operations]] "spine" section names `index.md` + activities
      timeline only; footer drops the `log.md` link.
- [ ] The `<op>` vocabulary survives, now attached to activities (not lost).
- [ ] `MANUAL.md` and `raw/` untouched. → else FAIL.
