---
name: lint
description: >-
  Run a deterministic, multi-dimension health check over the WHOLE LLM wiki —
  broken/dangling wiki-links, orphan pages, spine-registration completeness, stale
  placeholders, format/vocabulary consistency, and English-only — then report what
  it found (a clean wiki is a valid result) and fix or honestly record any genuine
  issue. Use for the "lint" operation of an LLM-wiki / Loop-Engineering workspace.
  This skill is the canonical owner of the wiki's link-checker. Includes a PASS/FAIL
  verification section.
---

# Skill — lint

_Common skill · **v2** · minted in loop #6 via the **operator-instructed**
skill-creation path (schema §7 path 2), **not** the autonomous "twice → skill"
rule; **fixed to v2 in loop #7** when dogfooding it on the post-`log.md` wiki
surfaced its own staleness — dimension 5 grepped the deleted `wiki/log.md` (see
the Changelog). Honest provenance: this was the **first** time `lint` ran as a standalone
operation, so the twice-rule had **not** fired — the operator asked for the skill
directly, to consolidate a procedure that had already run, in subset form, as the
final sub-step of all five prior loops. Codifies the standalone lint run in
[[sprints/2026-06-30-203000-lint-whole-wiki/sprint]] (loop #6) and generalizes the
embedded lint sub-steps of [[skills/ingest-source]] §D and [[skills/query-synthesize]]
§E. The operation it hardens is described conceptually in [[concepts/wiki-operations]]
(lint ≈ self-reflection reading the trajectory's ground truth)._

## When to use

Use this to **health-check the whole wiki** — on demand, or as the final step of
any loop that changed wiki content (ingest, query, build, refactor, …). It is the
**lint** operation of [[concepts/wiki-operations]]. It is read-only over the
content: it *reports* problems and you fix them; it does not rewrite pages on its
own.

Do **not** use it to bring in a new source (that is *ingest* →
[[skills/ingest-source]]) or to answer a question from existing pages (that is
*query* → [[skills/query-synthesize]]). Those two skills **embed a subset** of this
check (the broken-link checker + the Hangul scan) as their own inline
self-verification; this skill is the **canonical, whole-wiki superset**.

## Inputs

- The wiki tree (`wiki/`) and the immutable sources (`raw/`) — read-only.
- The spine (`index.md` — the catalog **and** the chronological timeline, carried
  by its Activities section) — the registration and format ground truth the check
  reconciles against.
- No external input; **a lint never fetches** and never reads a new source.

## Outputs

- A **short report**: each of the six dimensions, its count, and a per-dimension
  PASS/FAIL — recorded in the calling task/sprint (and, when run standalone, noted
  in the loop's activity and its `index.md` Activities entry).
- **Fixes** for any *genuine* issue found (re-verified by re-running the relevant
  check), **or** an explicit honest no-op where the issue is a documented
  false-positive / a within-loop transient that a later step closes.
- A single **PASS/FAIL verdict** for the wiki.

## Procedure — the six dimensions

Run every dimension. Run the command, **read the output, do not assume** the result
("re-verified = re-run" — the loop-#3 lesson). Run from the repo root.

**1. Broken / dangling wiki-links.** Every `[[target]]` must resolve against the
**three page forms** a link can take (schema §3/§6/§5): an ordinary page
`wiki/<t>.md`, a **skill page** `wiki/<t>/SKILL.md`, or a **project-namespace page**
`wiki/<t>/README.md`. A `` `[[skills/<name>]]` `` link resolves to `<name>/SKILL.md`,
**not** `<name>.md` (the v1-checker bug loop #3 caught). Backtick-wrapped
illustrative syntax (`` `[[page]]` ``, `` `[[...]]` ``) and the documented regex
`[[^]]` are a **known false-positive class**, not links — count them out by hand. A
*within-loop forward link* (a page a later step of the same loop creates) is
acceptable **only if** re-verified to resolve before the sprint closes.

```sh
# prints each distinct wiki-link target as OK / MISS (resolves if ANY of the 3 forms exists)
grep -rhoE '\[\[[^]]+\]\]' wiki --include='*.md' \
  | sed -E 's/^\[\[//; s/\]\]$//; s/\|.*$//; s/#.*$//' | sort -u \
  | while read -r t; do
      if [ -f "wiki/$t.md" ] || [ -f "wiki/$t/SKILL.md" ] || [ -f "wiki/$t/README.md" ]
      then echo "OK   $t"; else echo "MISS $t"; fi
    done
```

**2. Orphan pages.** Every content page (concept / source / skill / activity) must
have **≥2 inbound links** from the spine/peers, so it is reachable.

```sh
for f in wiki/concepts/*.md wiki/sources/*.md wiki/activities/*.md wiki/skills/*/SKILL.md; do
  t="${f#wiki/}"; t="${t%.md}"; t="${t%/SKILL}"
  n=$(grep -rhoE "\[\[$t(\||\]|#)" wiki --include='*.md' | wc -l | tr -d ' ')
  [ "$n" -lt 2 ] && echo "ORPHAN ($n) $t"
done   # blank output = 0 orphans
```

**3. Spine-registration completeness** _(whole-wiki only — the embedded sub-step
never did this)_. Every content file on disk must be catalogued in `index.md`
(filesystem → catalog); and every `index.md` link must resolve (catalog →
filesystem, covered by dimension 1). A page may be legitimately *not yet* registered
**only** as a within-loop transient that the same loop's register step closes.

```sh
for f in wiki/concepts/*.md wiki/sources/*.md wiki/activities/*.md \
         wiki/skills/*/SKILL.md wiki/sprints/*/sprint.md; do
  t="${f#wiki/}"; t="${t%.md}"; t="${t%/SKILL}"
  grep -qE "\[\[$t(\||\]|#)" wiki/index.md || echo "UNREGISTERED: $t"
done   # blank output = every page catalogued
```

**4. Stale placeholders.** No falsified "(none yet)": a catalog section that gained
content must no longer claim to be empty. **Caveat (learned in loop #6):** the live
placeholder text is `(none yet — …)` with **no `)` right after "yet"**, so a naïve
`\(none yet\)` grep *under*-matches it. Search for the open form and then **verify
the section is genuinely empty on disk**.

```sh
grep -nE '\(none yet' wiki/index.md          # list live placeholders
find wiki/projects -type f ! -name '.gitkeep'  # e.g. empty => Projects "(none yet)" is TRUE
```

**5. Format / vocabulary consistency** _(whole-wiki only — new in loop #6)_. Every
activity filename matches `YYYY-MM-DD-HHMMSS-<slug>.md`, and every activity records
one operation `<op>` from the allowed set {`bootstrap`, `ingest`, `query`, `lint`,
`refactor`, `sprint`, `skill`} (extend the set in the schema, not silently). The
machine-checkable invariant is the **filename format**; the `<op>` is named in prose
on each activity and its `index.md` Activities entry, so it is reviewed by eye, not
regex-enforced.

```sh
# activity filenames that do NOT conform (blank = all conform):
for f in wiki/activities/*.md; do b="${f##*/}"; \
  echo "$b" | grep -qE '^[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{6}-[a-z0-9-]+\.md$' || echo "BAD NAME: $b"; done
```

> **v2 note (loop #7):** v1 also grepped `wiki/log.md` for log-header grammar.
> `log.md` was **abolished** in loop #7, so that sub-check is **retired** — and
> dogfooding v1 on the new structure is exactly what surfaced it (the grep errored:
> _"wiki/log.md: No such file or directory"_). The single chronological timeline is
> now `activities/`, cataloged by `index.md`; its machine-checkable format is the
> activity filename above.

**6. English-only.** No Hangul anywhere in `wiki/` or `raw/`. **Do not hard-code
`grep -P`** — BSD/macOS `grep` lacks PCRE and *errors* on `-P` (confirmed in loop
#5). Use a PCRE-capable tool (`rg` / `ugrep` / GNU `grep` / `ggrep`).

```sh
rg -l '[\x{AC00}-\x{D7A3}\x{1100}-\x{11FF}\x{3130}-\x{318F}]' wiki raw -g '*.md'
# ^ must print nothing. (Equivalent: a PCRE grep with -P; never ASSUME -P exists.)
```

Then **report** (the six counts + per-dimension PASS/FAIL + one overall verdict),
**fix** any genuine issue and re-run the relevant check, and — when run standalone —
record the result in the loop's activity and its `index.md` Activities entry only
**after** the run (never before). English only. Commit step by step. Never push.

## Verification (how to judge PASS / FAIL)

A **lint run PASSES** when the procedure was actually carried out and the wiki is
clean (or every genuine issue was fixed-and-re-verified). It FAILS if a dimension
was skipped, a result was asserted instead of run, or a genuine issue was left
unfixed and unrecorded.

**A. All six dimensions were run.**
- [ ] Each of the six commands above was **executed** and its output captured — not
      skipped, not assumed. → else FAIL.

**B. Results were read, not asserted (re-run discipline).**
- [ ] Every reported count comes from **this run's** output. A "still clean" claim
      with no fresh command output is a FAIL (the loop-#2→#3 lesson: an asserted
      "resolves" hid a real bug for a whole loop). → else FAIL.

**C. Genuine issues separated from the false-positive class, and resolved.**
- [ ] Each broken-link MISS is classified: **genuine** (a real `[[...]]` whose
      target has no page) vs **documented false-positive** (backtick-illustrative
      syntax / the `[[^]]` regex) vs **legit within-loop forward link** (re-verified
      to resolve before the sprint closes). → else FAIL.
- [ ] Every **genuine** issue (dims 1–6) is either **fixed and the check re-run to
      confirm**, or recorded as an explicit, honest no-op the rule allows (a true
      `(none yet)`; a within-loop registration lag a later step closes). → else FAIL.

**D. Reported + a verdict reached.**
- [ ] A short report exists with the six counts and **one overall PASS/FAIL
      verdict** for the wiki (a lint has a done state). When standalone, the result
      was recorded in the loop's activity / `index.md` Activities entry **after** the
      run (never before). → else FAIL.

**E. Honesty.**
- [ ] A clean wiki is recorded **as clean** — not padded with manufactured
      "findings." Within-loop transients (forward links, registration lag) are
      labeled as transients, not bugs. The Hangul scan did **not** hard-code
      `grep -P`. Estimates are marked as estimates. → else FAIL.

## Changelog

- **v1** (loop #6) — minted via the **operator-instructed** path (schema §7 path 2;
  the twice-rule had not fired — first standalone lint). Consolidates the v2
  broken-link checker the two prior skills embed, and **adds two whole-wiki
  dimensions** the embedded sub-step never ran: spine-registration completeness (3)
  and format/vocabulary consistency (5). Bakes in three earned lessons —
  "re-verified = re-run" (loop #3), "do not hard-code `grep -P`" (loop #5), and the
  `(none yet —` under-match caveat (loop #6, dim 4).
- **v2** (loop #7, second dogfood) — **removed the `log.md` dependency.** Loop #7
  abolished `wiki/log.md`; dogfooding v1 on the new structure surfaced the skill's
  own staleness — dim 5's `grep -nE '^## ' wiki/log.md` errored on the missing file
  (_"No such file or directory"_). v2 **retires** the log-header grammar sub-check
  (its target no longer exists) and keeps dim 5's activity-filename-format check; the
  `<op>` vocabulary it guarded now lives on activities + their `index.md` entries.
  Inputs · Outputs · the procedure's record line · Verification D updated so the
  standalone-lint result is recorded in the loop's activity / `index.md`, not a log.
  **No change** to the other five dimensions or the link-checker. (Symmetry with
  [[skills/ingest-source]]'s loop-#3 v1→v2: both fixes were **dogfood-surfaced**, the
  evolve step's *fix* form — not a new skill.)

## Related

- Operation concept: [[concepts/wiki-operations]] (lint). Sibling skills, whose
  inline self-verification embeds a **subset** of this check:
  [[skills/ingest-source]] (§D) · [[skills/query-synthesize]] (§E) — this skill is
  their canonical whole-wiki superset and the link-checker's home. **De-dup note
  (honest):** the two siblings still carry their own embedded copy; refactoring them
  to delegate here is a deferred follow-up (avoiding unverified churn on skills that
  did not run this loop — the same discipline loop #5 applied to the `grep -P` fix),
  to be done the next time each runs. Agentic framing: [[concepts/agentic-systems]] ·
  [[concepts/agent-components]]. Pattern: [[concepts/llm-wiki]]. Structure:
  [[concepts/three-layer-architecture]].
- Run that seeded this skill: loop #6
  [[sprints/2026-06-30-203000-lint-whole-wiki/sprint]] (the first standalone lint) →
  [[activities/2026-06-30-204500-lint-whole-wiki]]. Spine: [[index]].
