# Sprint — First standalone whole-wiki lint + mint the `lint` skill (loop #6)

_Common sprint · `sprints/2026-06-30-203000-lint-whole-wiki/`. Sixth operating
loop. Op kind: **lint** — and the **first time lint runs as a standalone,
first-class operation**. In loops #1–#5 lint appeared only as a quick,
pre-emptive **final sub-step** of an ingest or a query (the `log` shows five
`lint` entries, all embedded). This loop runs lint on its own, over the **whole
wiki**, as a deterministic multi-dimension health check — completing the
three-operation triangle (ingest · query · **lint**) the gist names._

## Goal

Three deliverables.

**1) Run the FIRST standalone whole-wiki lint.** A deterministic, multi-dimension
health check over **all** of `wiki/` (not just one loop's new pages, as the
embedded sub-step did): broken/dangling wiki-links · orphan pages ·
**spine-registration completeness** · stale placeholders · **vocabulary/format
consistency** · English-only. Produce a **short report** of what it found — and
if it found nothing, say so honestly (a clean wiki is a valid result, not a
failure to find bugs).

**2) Evolve — mint the third skill, `lint` — via the OPERATOR-INSTRUCTED path.**
This is the deliberate, **honest** crux of the loop. The schema §7 autonomous
trigger is "same kind of work **twice or more** without a skill → make one." That
trigger has **NOT** fired for standalone lint: this is the **first** standalone
lint (the five prior `lint` log entries were embedded sub-steps, not the
standalone operation). So under the autonomous rule alone, **no** lint skill
would be minted this loop. Instead the skill is created by the **other path**:
the **operator asked for it directly**. Both paths are legitimate; this loop
**records both in the schema (§6/§7) and the retro**, and is explicit that this
skill comes from the operator path, not the twice-rule. Independent justification
that the skill is real and not premature: lint is **plainly a reusable
procedure** (it has run, in subset form, in every one of the five prior loops),
and loop #5's capstone retro already flagged that the two existing skills
**duplicate the same borrowed link-checker** — a `lint` skill is the canonical
home for it. The skill needs the required **PASS/FAIL verification section** and
must be exposed under `wiki/skills/`.

**3) Dogfood the new skill + retro.** Run the `lint` skill **once** by its own
codified commands to confirm it actually runs (the same dogfood discipline that,
in loop #3, caught a real bug in `ingest-source`'s checker). Then a retro: close
loop #6 honestly, record the gaps the standalone-lint operation exposes, and
state the de-duplication decision (do the two existing skills get refactored now,
or is that deferred as churn?) as a deliberate, honest call.

## Context (recall)

Recall scanned the spine ([[index]], [[log]]) + all five prior loops + the two
existing skills, whose embedded lint sub-steps this standalone lint generalizes:

- **The arc so far:** bootstrap → loop #1 ingest, loop #2 ingest + first skill
  [[skills/ingest-source]], loop #3 ingest + dogfood→skill v2, loop #4 first query
  → [[concepts/workspace-as-agent]], loop #5 second query → mint
  [[skills/query-synthesize]] (capstone). The wiki holds **3 sources, 7 concepts,
  2 skills, 6 activities, 5 sprints** — a corpus large enough that a *whole-wiki*
  health check is now a meaningful, distinct operation.
- **Loop #5's capstone retro explicitly queued this loop.** Its "what didn't"
  note: _"The two skills now embed the **same** borrowed link-checker … The clean
  resolution is a **third skill for the `lint` operation**, but **lint has never
  run as a standalone operation twice**, so the twice-rule has **not** fired for
  it. So: **no lint skill this loop** — recorded as a tracked deferral."_ This
  loop mints that skill — but, honestly, **not** by the twice-rule (still not
  fired); by the **operator-instructed path** the user invoked.
- **Lint has run five times already, always embedded.** [[skills/ingest-source]]
  §D and [[skills/query-synthesize]] §E each end with a lint, and both embed the
  **same** v2 broken-link checker (`<t>.md` · `<t>/SKILL.md` · `<t>/README.md`
  resolution) + a Hangul scan. The standalone lint **owns and extends** that
  check: it adds two dimensions the embedded sub-step never ran — **whole-wiki
  spine-registration completeness** (every file on disk is catalogued in
  [[index]]) and **format/vocabulary consistency** (every [[log]] header matches
  the schema grammar `## [YYYY-MM-DD] <op> | <title>` with an op from the allowed
  set; every activity filename matches `YYYY-MM-DD-HHMMSS-<slug>.md`).
- **Lint is the operation concept of [[concepts/wiki-operations]]** ("lint =
  self-reflection reading the trajectory's ground truth"), the third of the gist's
  ingest/query/lint triad — the only one not yet hardened into a skill.

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. No external fetch, no agent
  fan-out — one report task file, one new skill file, a small schema edit, one
  dogfood run, one activity, two spine edits, one retro. Volume is small.
- **Termination:** goal met = (1) the standalone whole-wiki lint **run across all
  six dimensions**, each result **read not asserted**, with a short report
  recorded; (2) the **`lint` skill minted** with a required PASS/FAIL verification
  section, exposed under `wiki/skills/`, **and** the schema (§6/§7) updated to
  document **both** skill-creation paths (autonomous twice-rule · operator
  instruction), with this skill honestly attributed to the operator path; (3) the
  skill **dogfooded once** (its own commands re-run; result recorded, including
  any discrepancy honestly); spine updated; 5W1H activity recorded; retro written
  with honest gap accounting and the de-dup decision stated.
- **Re-run safety:** checkpoint below; every task is an idempotent file write.

## Checkpoint

- [x] Plan — sprint scaffold (this file + `tasks/`) created and sprint-open logged.
- [x] T1 — run the FIRST standalone whole-wiki lint (6 dimensions) → short report. **PASS — wiki clean** (0 genuine issues; 1 legit forward link to the not-yet-minted skill). [lint: run]
- [x] T2 — mint the `lint` skill (operator-instructed path) + schema §7 records both paths. **Minted [[skills/lint]]** v1 w/ PASS/FAIL section; exposed via the existing symlink (harness lists it). [evolve: skill — operator path]
- [x] T3 — dogfood the `lint` skill (re-run its own codified commands) + record. **PASS — skill runs**; re-verified the T1 forward link now resolves; no checker bug (cf. loop #3 found one). [lint: dogfood]
- [x] T4 — register in spine (index, log) + 5W1H activity. Both within-loop forward links/registration lag **closed** (re-run: 56 OK / 7 MISS = all false-positives → 0 genuine). [lint: spine + record]
- [ ] Retro — close loop #6; honest gap accounting; the de-dup decision; sprint closed.

## Task index

- [[sprints/2026-06-30-203000-lint-whole-wiki/tasks/T1-run-standalone-lint]]
- [[sprints/2026-06-30-203000-lint-whole-wiki/tasks/T2-mint-lint-skill]]
- [[sprints/2026-06-30-203000-lint-whole-wiki/tasks/T3-dogfood-lint-skill]]
- [[sprints/2026-06-30-203000-lint-whole-wiki/tasks/T4-register-and-record]]

## Log

_(filled as tasks complete; newest at the bottom)_

- Plan done — sprint scaffold created; recall captured (spine + loops #1–#5 + the
  two skills' embedded lint sub-steps this standalone lint generalizes + loop #5's
  explicit deferral of the lint skill). This loop is the **first standalone lint**,
  and the skill it mints comes from the **operator-instructed path**, not the §7
  twice-rule (which has not fired for lint). Sprint-open entry appended to [[log]].
- T1 done [lint: run] — **PASS, wiki clean.** Ran all **6 dimensions** over the whole
  wiki, each command re-run and read (not asserted): **broken links 0 genuine** (62
  targets, 54 OK, 8 MISS = 7 documented false-positives + 1 legit forward link
  `skills/lint` to the skill T2 mints); **orphans 0**; **spine-registration** clean bar
  one within-loop transient (this sprint not yet in [[index]] — T4 closes it);
  **stale placeholders 0** (only the true Projects `(none yet)`); **format/vocabulary 0**
  (all [[log]] headers + op-vocab + activity filenames conform); **English-only 0
  Hangul** (via `rg`, not hard-coded `grep -P`). Two of the six dimensions
  (spine-registration #3, format/vocabulary #5) are **new** vs the embedded sub-step.
  No bugs found — the honest, expected result for a wiki pre-emptively linted every
  loop. Report: [[sprints/2026-06-30-203000-lint-whole-wiki/tasks/T1-run-standalone-lint]].
- T2 done [evolve: skill — operator path] — minted the **third skill** [[skills/lint]]
  (v1): a 6-dimension procedure + a PASS/FAIL verification section, the canonical home
  of the v2 broken-link checker the two sibling skills embed, plus the two whole-wiki
  dimensions (spine-registration, format/vocabulary) the embedded sub-step never ran.
  **Honest crux:** the §7 twice-rule did **not** fire (first standalone lint) — the
  skill comes from the **operator-instructed** path, and the schema **§7 now documents
  both paths** with the rule "record which one." Common skill → exposed straight
  through the existing symlink; the harness discovered it (it now lists `lint`).
  De-dup of the two siblings' embedded copies **deferred** (no churn on un-run skills).
  Task: [[sprints/2026-06-30-203000-lint-whole-wiki/tasks/T2-mint-lint-skill]].
- T3 done [lint: dogfood] — ran all **6 command blocks verbatim** from [[skills/lint]]
  on this host; every one executed. **No checker bug** (loop #3's ingest dogfood found
  one; this one didn't — equally valid). Re-verified (re-run, not asserted) that the
  T1 forward link `skills/lint` **now resolves OK**; the 8 MISS are 7 documented
  false-positives + **1 new** legit forward link to the loop-#6 activity T4 creates
  (the loop perturbing its own lint target). Dim 3 still flags only the in-flight
  sprint and does **not** flag `skills/lint` (T2 registered it) — proof the check is
  live. Task: [[sprints/2026-06-30-203000-lint-whole-wiki/tasks/T3-dogfood-lint-skill]].
- T4 done [lint: spine + record] — registered the loop-#6 activity + sprint in [[index]]
  (skill registered in T2); wrote the 5W1H activity
  [[activities/2026-06-30-204500-lint-whole-wiki]] (human prompt verbatim, actions
  summarized, linked to the previous activity + every page touched). **Both within-loop
  transients closed, re-verified by re-running:** the forward link to this activity now
  resolves; the spine-registration gap is gone. Dim 1 at close: **56 OK / 7 MISS, all 7
  the documented false-positive class → 0 genuine broken links, 0 pending forward
  links.** Task: [[sprints/2026-06-30-203000-lint-whole-wiki/tasks/T4-register-and-record]].

## Result

_(filled at sprint close)_

## Retro

_(filled at sprint close)_
