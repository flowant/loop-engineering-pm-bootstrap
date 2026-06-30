---
name: ingest-source
description: >-
  Ingest one external source into the LLM wiki — archive it under raw/, derive a
  source page, extract/extend concept pages (including cross-source enrichment of
  existing pages once the wiki holds ≥2 sources), register everything in the spine,
  and lint. Use for the "ingest" operation of an LLM-wiki / Loop-Engineering
  workspace. Includes a PASS/FAIL verification section.
---

# Skill — ingest-source

_Common skill · **v3** · minted in loop #2 after the **second** ingest, when the
schema §7 "same kind of work twice → make a skill" rule fired; **fixed to v2 in
loop #3** when dogfooding the skill exposed a defect in its own link-checker;
**updated to v3 in loop #7** when `log.md` was abolished (the record step no
longer writes a log — see the Changelog). Codifies the procedure run in
[[sprints/2026-06-30-192056-ingest-llm-wiki-gist/sprint]] (loop #1),
[[sprints/2026-06-30-193059-ingest-building-effective-agents/sprint]] (loop #2),
and [[sprints/2026-06-30-194500-ingest-llm-powered-autonomous-agents/sprint]]
(loop #3, first dogfood). The operation it hardens is described conceptually in
[[concepts/wiki-operations]] (ingest ≈ a prompt-chaining workflow, per
[[concepts/agentic-systems]])._

## When to use

Use this when a **new external source** (article, paper, gist, doc, post) should
enter the wiki. It is the **ingest** operation of [[concepts/wiki-operations]].
Run it inside a sprint (one ingest = one loop), typically as the sprint's
`execute` phase.

Do **not** use it for: answering from already-ingested pages (that is *query*),
or health-checking the wiki (that is *lint* — though this skill ends with a lint).

## Inputs

- **A source**, as a URL to fetch or a file already in `raw/`.
- The wiki's current state (the spine `index.md` — catalog + the Activities
  timeline — and existing `concepts/` and `sources/` pages) — needed so the source
  can *enrich* what already exists, not just append.

## Outputs

- `raw/<slug>.md` — immutable archive (verbatim if securable; otherwise a
  **clearly-labeled non-verbatim** summary + canonical URL, per MANUAL §1).
- `sources/<slug>.md` — the LLM-owned source-summary page.
- One or more `concepts/<name>.md` — new concept page(s) for genuinely new ideas.
- **Edits to existing concept pages** the source touches (cross-source enrichment).
- Updated `index.md` (new pages catalogued + the `ingest` entry added to its
  Activities timeline); a 5W1H `activities/<ts>-<slug>.md`; a recorded lint result.

## Procedure

1. **Fetch + archive (→ `raw/`).** Fetch the source. If a byte-exact copy is
   securable, archive it verbatim; otherwise archive a **non-verbatim** summary
   that (a) opens with an explicit "NOT verbatim" banner, (b) names the **canonical
   URL as source of truth**, (c) records author/title/date. `raw/` is immutable
   afterwards.
2. **Source page (→ `sources/<slug>.md`).** Derive an LLM-owned summary: canonical
   URL · raw pointer · non-verbatim caveat (if any) · a structured summary of the
   source · forward links to the concept page(s) you will write.
3. **Extract concept page(s) (→ `concepts/`).** Capture the source's genuinely new
   ideas as one or more concept pages. Prefer **one rich page over several thin
   ones** — do not split to inflate a count.
4. **Cross-source enrichment (the "one source touches several pages" step).** If
   the wiki already holds other sources, find existing pages this source genuinely
   extends and add a clearly-labeled cross-source section to each, cross-linking
   the new source/concept. **Only real connections** — if one is forced, skip it
   and say so. (On the *first-ever* ingest there is nothing to enrich; record that
   honestly and move on.)
5. **Register in the spine.** Add new pages to `index.md` under their categories,
   and add the loop's `ingest` entry to its **Activities** timeline (the activity
   written in step 6 is that entry's detail). There is no separate log to append
   to. Defer recording the `lint` (and any `skill`) result until that step actually
   runs — never record an unrun check.
6. **Record the activity (→ `activities/`).** Write the 5W1H record at completion:
   **human prompt verbatim**, own actions **summarized**, linked to the previous
   activity and every page touched.
7. **Lint.** Run the verification below; record the result (clean, or fixes made).

Commit step by step (one commit per task) with before/after messages; do not
squash. English only. Never push.

## Verification (how to judge PASS / FAIL)

The ingest **PASSES** only if every check below passes; otherwise it **FAILS** and
the failing item must be fixed (or its absence recorded as a deliberate, honest
no-op where the rule explicitly allows — e.g. no cross-source enrichment on the
first-ever source).

**A. Artifacts exist.**
- [ ] `raw/<slug>.md` exists. If non-verbatim, it carries the "NOT verbatim"
      banner **and** the canonical URL. → else FAIL.
- [ ] `sources/<slug>.md` exists, cites the canonical URL, and forward-links to
      the concept page(s). → else FAIL.
- [ ] ≥1 new `concepts/<name>.md` **or** ≥1 existing concept page enriched. → else
      FAIL.

**B. Cross-source behaviour (only when the wiki already had ≥2 sources counting
this one).**
- [ ] ≥1 existing page genuinely enriched, each new section labeled as a
      cross-source addition — **or** an explicit honest note in the activity/retro
      explaining why no genuine connection existed. → else FAIL.

**C. Spine + record.**
- [ ] `index.md` lists every new page under the right category **and** carries the
      loop's `ingest` entry in its Activities timeline (the `lint` result added only
      after the lint actually runs). → else FAIL.
- [ ] `activities/<ts>-<slug>.md` exists with the **human prompt verbatim**. → else
      FAIL.

**D. Lint (run these and read the result honestly).**
- [ ] **Broken links = 0 genuine.** Extract targets and resolve them against the
      **three page forms** a link can take (schema §3/§6/§5): an ordinary page
      `wiki/<t>.md`, a **skill page** `wiki/<t>/SKILL.md`, or a **project-namespace
      page** `wiki/<t>/README.md`. In particular a `[[skills/<name>]]` link resolves
      to `<name>/SKILL.md`, **not** to `<name>.md` — the v1 checker tested only
      `<t>.md` and so reported a *false MISS* on every link to a skill (the bug
      loop #3's dogfood caught). Backtick-wrapped illustrative syntax
      (`` `[[page]]` ``, `` `[[...]]` ``) and the documented regex `[[^]]` are a
      known false-positive class, not links. A *within-loop forward link* (a page a
      later step of the same loop creates) is acceptable **only if** re-verified to
      resolve before the sprint closes — and *re-verified* means **re-run this
      command**, not assume "the file exists now, so the link must resolve" (that
      assumption is exactly what hid the v1 bug for a whole loop).
      ```sh
      # from repo root — prints each distinct wiki-link target as OK / MISS.
      # A target resolves if ANY of the three page forms exists.
      grep -rhoE '\[\[[^]]+\]\]' wiki --include='*.md' \
        | sed -E 's/^\[\[//; s/\]\]$//; s/\|.*$//; s/#.*$//' | sort -u \
        | while read -r t; do
            if [ -f "wiki/$t.md" ] || [ -f "wiki/$t/SKILL.md" ] || [ -f "wiki/$t/README.md" ]
            then echo "OK   $t"; else echo "MISS $t"; fi
          done
      ```
- [ ] **Orphans = 0.** Every new page has ≥2 inbound links from the spine/peers.
- [ ] **No stale placeholders.** No falsified "(none yet)" — a section that gained
      content must no longer say it is empty; a genuinely empty one may.
- [ ] **English only.** No Hangul in `wiki/` or `raw/`:
      ```sh
      grep -rlP '[\x{AC00}-\x{D7A3}\x{1100}-\x{11FF}\x{3130}-\x{318F}]' wiki raw --include='*.md'
      # ^ must print nothing
      ```

**E. Honesty.** Fan-out is recorded as-is (not inflated); estimates marked as
estimates; any skipped enrichment / no-op recorded explicitly. → else FAIL.

## Changelog

- **v1** (loop #2) — minted from the two ingests of loops #1–#2: 7-step procedure
  + the PASS/FAIL verification section.
- **v2** (loop #3, first dogfood) — **fixed the D.1 broken-link checker.** v1's
  resolution rule `[ -f "wiki/$t.md" ]` could not resolve a link *to a skill*,
  because skill pages live at `wiki/skills/<name>/SKILL.md` (schema §6), not
  `wiki/skills/<name>.md`. Running v1's own checker over the wiki therefore
  reported a **false MISS** on `[[skills/ingest-source]]` (23 references). v2
  resolves all three page forms (`<t>.md` · `<t>/SKILL.md` · `<t>/README.md`) and
  the prose now says *re-verified means re-run the command* (the unverified
  "it exists now, so it resolves" assumption is what let the v1 bug survive loop
  #2's retro). No change to the procedure, the cross-source/skip rules, or the
  other three checks — the dogfood found exactly one defect and it was in D.1. The
  illustrative-syntax false-positive class is intentionally left documented, not
  parsed away (loop #1's standing judgement: not worth a real parser).
- **v3** (loop #7) — **`log.md` abolished.** Loop #7 removed the wiki's redundant
  `log.md` timeline; the `activities/` timeline (cataloged by `index.md`'s
  Activities section) is now the sole chronological spine. So this skill's record
  step no longer appends to `log.md`: step 5 registers new pages in `index.md` and
  adds the loop's `ingest` entry to its Activities timeline; the activity (step 6)
  is that entry's detail. Inputs · Outputs · Verification C updated to match. **No
  change** to the 7-step shape, the cross-source/skip rules, or the D.1 checker.
  *Honest carry-over (unchanged):* D.4's Hangul scan still uses the `grep -rlP`
  form — the standing carry to fix on the next *ingest* dogfood ([[skills/lint]]
  dim 6 already has the correct non-`-P` form). This loop is a refactor, not an
  ingest, so that carry is left as-is rather than churned blind.

## Related

- Operation concept: [[concepts/wiki-operations]]. Agentic framing (ingest as a
  prompt-chaining workflow): [[concepts/agentic-systems]]; finer agent
  decomposition: [[concepts/agent-components]]. Pattern: [[concepts/llm-wiki]].
  Structure: [[concepts/three-layer-architecture]].
- Runs that seeded this skill: loop #1
  [[activities/2026-06-30-192056-ingest-llm-wiki-gist]] · loop #2
  [[activities/2026-06-30-193059-ingest-building-effective-agents]]. First dogfood
  (and the v2 fix): loop #3
  [[activities/2026-06-30-194500-ingest-llm-powered-autonomous-agents]]. Spine:
  [[index]].
