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

## [2026-06-30] sprint | Loop #1 opened — ingest the "LLM Wiki" source

First operating loop. Common sprint
[[sprints/2026-06-30-192056-ingest-llm-wiki-gist/sprint]] created; goal = ingest
the lone `raw/` source into the wiki.

## [2026-06-30] ingest | "LLM Wiki" (Karpathy) → source page + 3 concepts

Ingested `raw/llm-wiki-gist.md` into [[sources/llm-wiki-karpathy]] plus
[[concepts/llm-wiki]], [[concepts/three-layer-architecture]],
[[concepts/wiki-operations]]; registered all in [[index]]. Created the lazy
folders `sources/` and `concepts/` on first use. Detailed 5W1H:
[[activities/2026-06-30-192056-ingest-llm-wiki-gist]].

## [2026-06-30] lint | Pre-emptive health-check after loop #1 ingest — clean

Ran four checks. Broken links: 0 genuine (13/13 real `[[...]]` targets resolve;
2 grep hits were illustrative backtick syntax, not links). Orphans: 0 (every new
page has ≥2 inbound links from the spine/peers). Stale placeholders: only the
genuinely-empty Skills/Projects `(none yet)` remain — correct, not stale.
English-only: clean (no Hangul). No fixes required; no skill minted (first
ingest — the §7 twice-rule has not triggered).

## [2026-06-30] sprint | Loop #2 opened — ingest "Building Effective Agents"

Second operating loop. Common sprint
[[sprints/2026-06-30-193059-ingest-building-effective-agents/sprint]] created;
goal = ingest a second source + do cross-source enrichment + (the twice-rule now
firing) mint the first skill.

## [2026-06-30] ingest | "Building Effective Agents" → source + concept + 3 enriched

Fetched via WebFetch and archived non-verbatim at `raw/building-effective-agents.md`.
Ingested into [[sources/building-effective-agents]] + the new concept
[[concepts/agentic-systems]], and — the new behaviour this loop — **cross-source
enriched** the three existing concepts ([[concepts/llm-wiki]],
[[concepts/wiki-operations]], [[concepts/three-layer-architecture]]) so one source
touched several pages. Registered all in [[index]]. Detailed 5W1H:
[[activities/2026-06-30-193059-ingest-building-effective-agents]].

## [2026-06-30] lint | Post-ingest health-check (loop #2) — clean (1 forward link pending evolve)

Four checks. **Broken links:** of 26 distinct `[[...]]` targets, 23 resolve; 2 are
illustrative backtick syntax (`` `[[...]]` ``, `` `[[page]]` ``) — the known
loop-#1 false-positive class, not real links; 1 (`[[skills/ingest-source]]`, 4
refs) is a deliberate within-loop **forward reference** to the page the evolve
step creates next (cf. T2 planting `[[concepts/agentic-systems]]` before T3).
**Orphans:** 0 — new pages have 14–15 inbound links each. **Stale placeholders:**
only Projects `(none yet)` remains (correct — no project yet); Skills flipped from
`(none yet)` to the minted skill. **English-only:** clean (no Hangul). No fixes;
the one pending link is re-verified to resolve in the evolve commit.

## [2026-06-30] skill | First skill minted — [[skills/ingest-source]]

The schema §7 "same kind of work twice → make a skill" rule fired on this second
ingest (loop #1 deferred it on purpose). Minted [[skills/ingest-source]]: when to
use · inputs/outputs · 7-step procedure · a required **PASS/FAIL verification
section** (artifacts · cross-source behaviour · spine+record · a runnable lint ·
honesty). Common skill, so its real file `wiki/skills/ingest-source/SKILL.md` is
exposed straight through the existing `.claude/skills → ../wiki/skills` symlink
(no reverse link needed). Forward link [[skills/ingest-source]] now resolves →
0 genuine dangling links. (Documenting the link-checker added 2 illustrative
`[[...]]`-shaped strings inside code — `[[^]]` regex, `[[page]]` — the known
false-positive class, not links.)

## [2026-06-30] sprint | Loop #3 opened — ingest "LLM Powered Autonomous Agents" (dogfood the skill)

Third operating loop, and the **first run that dogfoods [[skills/ingest-source]]**.
Common sprint [[sprints/2026-06-30-194500-ingest-llm-powered-autonomous-agents/sprint]]
created; goal = ingest a third source (Lilian Weng's "LLM Powered Autonomous
Agents") **by following the skill's procedure step by step and running its
PASS/FAIL verification** — then, in the retro, fix the skill to v2 if dogfooding
exposed a real flaw, or honestly record "no change" if it held up.

## [2026-06-30] ingest | "LLM Powered Autonomous Agents" (Weng) → source + concept + 3 enriched, 1 skipped

Fetched via WebFetch and archived non-verbatim at
`raw/llm-powered-autonomous-agents.md`. Ingested into
[[sources/llm-powered-autonomous-agents]] + the new concept
[[concepts/agent-components]] (Agent = LLM + Planning + Memory + Tool use), then
**cross-source enriched** the three concepts it genuinely extends
([[concepts/agentic-systems]] — the two agent sources meeting;
[[concepts/llm-wiki]] — the wiki as long-term memory; [[concepts/wiki-operations]]
— plan/retro as planning/self-reflection) and **honestly skipped**
[[concepts/three-layer-architecture]] as a forced link (the skill's step-4 skip
clause, exercised for the first time). Registered all in [[index]]. Run entirely
**by dogfooding [[skills/ingest-source]]** step by step. Detailed 5W1H:
[[activities/2026-06-30-194500-ingest-llm-powered-autonomous-agents]].

## [2026-06-30] lint | Post-ingest health-check (loop #3) — wiki clean, but dogfood found a checker bug

Ran the skill's **actual** verification commands. **Orphans:** 0 (the two new
pages have 7–8 inbound links each). **Stale placeholders:** only Projects
`(none yet)` remains (correct). **English-only:** clean (Hangul check empty).
**Broken links — the dogfood payoff:** of the distinct `[[...]]` targets, 3 are
the known false-positive class (illustrative `` `[[...]]` `` / `` `[[page]]` `` /
the documented regex `[[^]]`, all inside docs) — but **1, `[[skills/ingest-source]]`
(23 real references), is a FALSE MISS caused by a genuine bug in the skill's own
checker**: skill pages live at `wiki/skills/<name>/SKILL.md` (schema §6), yet the
command only tests `wiki/<t>.md`, so it can never resolve a link *to a skill*. The
wiki has **0 genuine broken links** (the link is valid, the target file exists);
the defect is in the verification command. Loop #2's retro had *asserted* this link
"now resolves" without re-running the checker — dogfooding caught that. Fix
deferred to the **evolve** step → skill v2.

## [2026-06-30] skill | [[skills/ingest-source]] fixed to v2 — dogfood-exposed checker bug

The **evolve** step, in its *fix* form (loop #2 was the *create* form). Dogfooding
the skill in this loop exposed one real defect: v1's D.1 broken-link checker tested
only `wiki/<t>.md`, so it could not resolve a link **to a skill** (skills live at
`wiki/skills/<name>/SKILL.md`, schema §6) — a false MISS on `[[skills/ingest-source]]`
(23 references). v2 resolves all three page forms (`<t>.md` · `<t>/SKILL.md` ·
`<t>/README.md`) and adds the rule that *re-verified* means *re-run the command*
(the unverified assumption is what hid the bug through loop #2). Procedure + the
other three checks unchanged — an honest minimal fix. Re-ran the corrected checker:
`skills/ingest-source` now resolves; **0 genuine broken links** (the 4 remaining
MISS are all the documented illustrative/placeholder false-positive class). Goal of
loop #3 met.

## [2026-06-30] sprint | Loop #4 opened — first QUERY operation

Fourth operating loop, and the **first `query`** in this run (loops #1–#3 were all
`ingest`). Common sprint [[sprints/2026-06-30-200621-query-workspace-as-agent/sprint]]
created; goal = run the gist's **query** operation — ask one cross-cutting question
(*self-apply Weng's `Agent = LLM + Planning + Memory + Tool use` to this workspace:
what maps, and where does it break?*), answer it **from the wiki with citations**
(no new external source), and **file the finding back** as a new concept page wired
**bidirectionally** to its sources; then lint. In the retro: **no skill** (first
query — the §7 twice-rule has not fired) + record any gap the schema/manual leaves
about the query operation.

## [2026-06-30] query | Self-apply Weng's components → new concept workspace-as-agent

The **first `query`** in this run. Asked one cross-cutting question and answered it
**from the wiki's own pages with citations** (no new external source): self-apply
Weng's `Agent = LLM + Planning + Memory + Tool use` ([[concepts/agent-components]])
to this workspace. Filed the finding back as [[concepts/workspace-as-agent]] — a
6-row mapping table (every cell cited) + a "where it breaks" analysis (skills ≠
tools; the wiki rejects Weng's MIPS/ANN fill; a sprint ⊋ planning; no slot for the
human curator) — and wired it **bidirectionally** to the five concept pages it drew
on ([[concepts/agent-components]] · [[concepts/llm-wiki]] · [[concepts/wiki-operations]]
· [[concepts/agentic-systems]] · [[concepts/three-layer-architecture]]). Registered
in [[index]]; 5W1H at [[activities/2026-06-30-200621-query-workspace-as-agent]]. Lint
+ retro entries deferred until the check actually runs.

## [2026-06-30] lint | Post-query health-check (loop #4) — wiki clean

Re-ran the v2 link-checker + Hangul check (re-run, not asserted). **Broken links:**
0 genuine — every real `[[...]]` target resolves, including all loop-#4 pages; the 6
MISS are all the documented false-positive class (backtick-wrapped illustrative
syntax / the `[[^]]` regex), of which 2 are new this loop (`` `[[links]]` `` /
`` `[[wiki-links]]` ``, referring to the wiki-link mechanism, not pages). **Orphans:**
0 — [[concepts/workspace-as-agent]] has 12 inbound links (the bidirectional wiring
held). **Stale placeholders:** only the legit Projects `(none yet)` remains.
**English-only:** clean. The lint **borrowed** the ingest skill's checker as the
wiki's only lint tooling; the ingest *skill* does not govern a query. Portability
watch-item carried over (Hangul check needs `grep -P`; ran via ugrep here).

## [2026-06-30] sprint | Loop #4 closed — first query met its goal; NO skill (honest)

Retro done. Goal met in full: first `query` asked one cross-cutting question,
answered it from the wiki with citations, filed the finding back as
[[concepts/workspace-as-agent]] (bidirectional, 12 inbound, 0 orphan), lint clean.
**Evolve = no skill** — the §7 twice-rule has **not** fired on the **first** query
(exact symmetry with loop #1 deferring the ingest skill to loop #2); a future second
query would trigger it. Recorded three honest **query-operation gaps** (G5 query has
no verification / "done" criteria — `MANUAL.md` defines none of the three ops and the
gist's query spec is one line; G6 no citation-faithfulness test; G7 no value/
redundancy criterion and unspecified output-shape) — one family: "query is the
least-specified of the three operations," correctly closed by a *second* query, not
this one. Sprint [[sprints/2026-06-30-200621-query-workspace-as-agent/sprint]].

## [2026-06-30] sprint | Loop #5 opened — SECOND query + (twice→skill) mint query-synthesize · CAPSTONE

Fifth and **final** operating loop of the demo arc, and the **second `query`** (loop
#4 was the first). Common sprint
[[sprints/2026-06-30-201957-query-honesty-as-ground-truth/sprint]] created; goal =
(1) run a second query — *does the methodology's **honesty invariant** (record
no-ops/failures, never fabricate, treat "none" as valid) map to something in agent
design, and where does it break?* — answered **from the wiki with citations**, filed
back as a new concept page wired bidirectionally; (2) because query is now the
**twice-repeated** operation, the §7 evolve rule fires → **mint the second skill
[[skills/query-synthesize]]** with a PASS/FAIL verification section (closing the
deferral loop #4's retro made and gaps G5–G7); (3) a **capstone retro** closing the
five-sprint arc. Deliberate symmetry: `ingest-source` was minted on the second
ingest, this on the second query.

## [2026-06-30] query | Honesty invariant → agent design → new concept honesty-as-ground-truth

The **second `query`** in this run. Asked one cross-cutting question and answered it
**from the wiki's own pages with citations** (no new external source): *does the
honesty invariant — record no-ops/failures, never fabricate, "none" is valid — map to
agent design, and where does it break?* Filed the finding back as
[[concepts/honesty-as-ground-truth]] — a 6-row cited mapping table (**yes**: honesty =
anchor the loop in ground truth, not the model's claims — [[concepts/agentic-systems]]
ground-truth feedback + Transparency; [[concepts/agent-components]] Reflexion +
ChemCrow; [[concepts/wiki-operations]] retro/lint = self-reflection;
[[concepts/llm-wiki]] trustworthy-not-rotting) + a labeled four-part **"where it
breaks"** (the agent **authors its own memory**, so honesty is a self-imposed
substitute for an external ground-truth oracle; broader than failure-recovery; "none"
has no clean agent-design name; ChemCrow → honesty must sit outside self-assessment,
serving the human curator [[concepts/workspace-as-agent]] §2.4 named). Wired
**bidirectionally** to the six pages it drew on; registered in [[index]]; 5W1H at
[[activities/2026-06-30-201957-query-honesty-as-ground-truth]]. Lint + evolve + retro
entries deferred until each step actually runs.

## [2026-06-30] lint | Post-query health-check (loop #5) — wiki clean; the grep -P watch-item bit

Re-ran the v2 link-checker + Hangul check (re-run, not asserted). **Broken links:** of
55 distinct targets, 48 OK / 7 MISS → **0 genuine** — 6 MISS are the documented
false-positive class (backtick-wrapped illustrative syntax + the `[[^]]` regex +
the `[[skills/<name>]]` placeholder), and the 7th (`skills/query-synthesize`) is the
**legit within-loop forward link** to the skill the evolve step mints next (re-verified
after evolve, below). **Orphans:** 0 — [[concepts/honesty-as-ground-truth]] has **10**
inbound links. **Stale placeholders:** 0 (only legit Projects `(none yet)`).
**English-only:** clean. **Honest first:** the carried portability watch-item **bit** —
`command grep` (BSD grep) **errored on `-P`** for the Hangul scan and only the harness's
**ugrep** wrapper supplied it; the watch-item is confirmed real, and the query skill
must not hard-code `grep -P`.

## [2026-06-30] skill | Second skill minted — [[skills/query-synthesize]] (twice-rule fires for query)

The **evolve** step, in its *create* form. The schema §7 "same kind of work twice →
make a skill" rule fired on the **second** query (loop #4, the first query, deferred
it — the exact symmetry of [[skills/ingest-source]], minted on the second *ingest*).
Minted [[skills/query-synthesize]] (v1): when to use · inputs/outputs · a 7-step
procedure (frame → recall → synthesize-with-citations → file-back/output-shape →
spine → record → lint) · a required **PASS/FAIL verification section** generalized from
the **two** query runs (loops #4–#5). That section deliberately closes the
query-operation gaps loop #4 recorded: **G5** done-criteria (one question + a verdict),
**G6** citation-faithfulness (every fact cited · synthesis labeled · spot-check each
cited line · no external fetch), **G7** value/non-redundancy + a deliberate output
shape (new page / extend / answer-and-drop) — and **E.3 forbids hard-coding `grep -P`**
(the watch-item that bit this loop). Common skill, so its real file
`wiki/skills/query-synthesize/SKILL.md` is exposed straight through the existing
`.claude/skills → ../wiki/skills` symlink (no reverse link; the harness discovered it).
The within-loop forward link [[skills/query-synthesize]] now resolves → **0 genuine
broken links** (re-run, not asserted). The wiki now has **two** skills, one per
demonstrated operation — the compounding the loop was built to show.

## [2026-06-30] sprint | Loop #5 closed — second query met its goal; second skill minted; FIVE-SPRINT ARC COMPLETE

Capstone retro done. Loop #5 goal met in full: second `query` answered the honesty
question from the wiki with citations → [[concepts/honesty-as-ground-truth]]
(bidirectional, 10 inbound, 0 orphan), lint clean; and the §7 twice-rule **fired** →
second skill [[skills/query-synthesize]] minted with a PASS/FAIL section closing G5–G7.
**Arc summary (bootstrap → 3 ingests → 2 queries):** 3 sources · 7 concepts · **2
skills** · 6 activities · 5 sprints — verified by count, not asserted. **Proficiency
compounded:** the twice-rule produced exactly two skills, one per operation, each on
its **second** instance (ingest on loop #2, query on loop #5 — identical behaviour, so
the rule is an invariant, not ad-hoc), and `ingest-source` was dogfooded → fixed
(v1→v2); the verification discipline ("re-verify = re-run"; "don't hard-code `grep -P`")
propagated from one skill into the next. **Honest open items:** the two skills duplicate
the borrowed link-checker (resolved by a future `lint` skill — deferred, twice-rule not
yet fired for standalone lint); `ingest-source` v2 still has the `grep -P` form (fix on
next ingest dogfood); `projects/` still `(none yet)` by design. Sprint
[[sprints/2026-06-30-201957-query-honesty-as-ground-truth/sprint]].

## [2026-06-30] sprint | Loop #6 opened — the FIRST standalone lint + mint the `lint` skill

Sixth operating loop, and the **first time `lint` runs as a standalone, first-class
operation** (loops #1–#5 ran it only as an embedded final sub-step — the five prior
`lint` entries above). Common sprint
[[sprints/2026-06-30-203000-lint-whole-wiki/sprint]] created; goal = (1) run a
**whole-wiki** multi-dimension health check (broken links · orphans ·
**spine-registration completeness** · stale placeholders · **format/vocabulary
consistency** · English-only) and report what it finds; (2) **evolve** — mint the
third skill [[skills/lint]] with a PASS/FAIL verification section, via the
**operator-instructed** skill-creation path (the §7 twice-rule has **not** fired for
standalone lint — this is the first — so the skill is honestly attributed to the
operator's direct request, not the rule), and record **both** creation paths in the
schema; (3) **dogfood** the new skill once + a retro closing loop #6. This completes
the three-operation triangle ingest · query · **lint**.

## [2026-06-30] lint | First standalone whole-wiki health-check (loop #6) — clean

The wiki's **first standalone `lint`** (the five `lint` entries above were all embedded
sub-steps of an ingest/query). Ran **six dimensions** over all of `wiki/`, each command
re-run and read: **broken links 0 genuine** (62 distinct targets · 54 OK · 8 MISS = 7
documented false-positives — backtick illustrative syntax / the `[[^]]` regex — + 1
legit within-loop **forward link** `skills/lint` to the skill the evolve step mints
next); **orphans 0** (every content page ≥2 inbound); **spine-registration complete**
(every page catalogued in [[index]] except this in-flight sprint, which T4 registers —
a within-loop lag, not a gap); **stale placeholders 0** (only the true Projects
`(none yet)`, verified empty on disk); **format/vocabulary 0** (all 23 [[log]] headers
match the grammar, every op in the allowed set, all activity filenames conform);
**English-only 0 Hangul** (scanned with `rg`, not hard-coded `grep -P`). **Dimensions 3
and 5 are new** — the embedded per-loop sub-step never did a whole-wiki filesystem↔catalog
reconciliation or a format/vocabulary sweep. **No bugs found**, the honest expected
result for a wiki pre-emptively linted in every prior loop. Report:
[[sprints/2026-06-30-203000-lint-whole-wiki/tasks/T1-run-standalone-lint]].

## [2026-06-30] skill | Third skill minted — [[skills/lint]] (operator-instructed path, NOT the twice-rule)

The **evolve** step, in its *create* form — but via the **second** skill-creation path
the schema now names. **Honest provenance:** the §7 "twice → skill" rule did **NOT**
fire — this is the **first** standalone `lint`, so repetition has not yet earned the
skill; the **operator asked for it directly** to consolidate a plainly-reusable
procedure (lint had already run, in subset form, as the final sub-step of all five
prior loops). Minted [[skills/lint]] (v1): when to use · inputs/outputs · a 6-dimension
procedure (each a runnable command) · a required **PASS/FAIL verification section**
(all dimensions run · results read-not-asserted · genuine issues separated from the
false-positive class and resolved · a verdict reached · honesty) · changelog · related.
It is the **canonical owner** of the v2 broken-link checker that [[skills/ingest-source]]
§D and [[skills/query-synthesize]] §E embed, and adds the two whole-wiki dimensions the
embedded sub-step never ran (spine-registration completeness · format/vocabulary
consistency). Schema **§7 updated to document both creation paths** (autonomous
twice-rule · operator-instructed) with the honesty rule "record which one." Common
skill → exposed straight through `.claude/skills → ../wiki/skills` (no reverse link; the
harness discovered it and now lists `lint`). The within-loop forward link [[skills/lint]]
now **resolves** (re-verified in the dogfood below). **De-dup decision (honest):** the two
sibling skills keep their embedded copy this loop; delegating them to [[skills/lint]] is
a deferred follow-up (no unverified churn on skills that did not run) — same discipline
loop #5 applied to the `grep -P` carry.

## [2026-06-30] lint | Dogfood the new [[skills/lint]] skill (loop #6) — skill runs clean

Ran all **six command blocks verbatim** from [[skills/lint]] on this host — the loop-#3
dogfood discipline, a genuine second execution. **No defect in the skill's commands**
(loop #3's ingest dogfood exposed a checker bug; this one did not — an equally valid,
honestly-recorded result). Re-verified (re-run, not asserted): the T1 within-loop
forward link `skills/lint` **now resolves OK**; the 8 MISS are the **7 documented
false-positives + 1 new** legit forward link to the loop-#6 activity that T4 creates
([[activities/2026-06-30-204500-lint-whole-wiki]]) — the loop perturbing its own lint
target, kept honest by the forward-link rule. Dim 3 still flags only the in-flight
sprint and does **not** flag `skills/lint` (T2 registered it) → the check is live, not
vacuous. Honest limit: dogfooding the same loop that mints the skill tests the
*commands*, not *generality across wikis* — that waits for a future run on a changed
wiki. Detail: [[sprints/2026-06-30-203000-lint-whole-wiki/tasks/T3-dogfood-lint-skill]].

## [2026-06-30] sprint | Loop #6 closed — first standalone lint done; third skill minted; the three-op triangle is complete

Retro done. Loop #6 goal met in full: the wiki's **first standalone `lint`** ran across
**six dimensions** (two of them — spine-registration completeness, format/vocabulary
consistency — new vs the embedded sub-step) and reported **0 genuine issues** (a clean
wiki recorded as clean); the **third skill** [[skills/lint]] was minted with a PASS/FAIL
section and exposed, then dogfooded (it runs; no checker bug). **Triangle complete:**
ingest · query · **lint** each now has a hardened skill — the wiki holds 3 sources · 7
concepts · **3 skills** · 7 activities · 6 sprints, lint-clean at close (56 OK / 7 MISS =
0 genuine). **Honest gap accounting:** **G-skill-paths** (headline, new) — the manual
names only the autonomous twice-rule; this loop used the **operator-instructed** path and
closed the gap **in the schema §7** (the manual still lacks it); **G-lint-underspecified**
— the manual defines no done-criteria for *lint* (as for ingest/query), so the skill's
verification section supplies them — now demonstrated for all three ops, *the manual
delegates every op's done-criteria to the skill that hardens it*; **G-cross-skill-dedup**
(new) — minting the skill made the checker duplication **resolvable but not dissolved**
(3 copies now, not 1); the sibling refactor is **deferred** (no unverified churn).
**Honest framing:** the skill was **requested, not earned** by repetition — a legitimate
path, but a weaker proficiency signal than the twice-rule loops #2/#5 demonstrated; the
twice-rule for standalone lint **still has not fired**. Carry-overs: `ingest-source` v2's
`grep -P` (now correctly avoided in [[skills/lint]]); `projects/` still `(none yet)` by
design. Sprint [[sprints/2026-06-30-203000-lint-whole-wiki/sprint]].
