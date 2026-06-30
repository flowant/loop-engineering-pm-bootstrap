---
name: query-synthesize
description: >-
  Answer one cross-cutting question from the LLM wiki ALONE (no new external
  source), with citations, then file the valuable finding back as a new/extended
  page wired bidirectionally, register it in the spine, and lint. Use for the
  "query" operation of an LLM-wiki / Loop-Engineering workspace. Includes a
  PASS/FAIL verification section (citation-faithfulness, value/non-redundancy,
  done-criteria).
---

# Skill — query-synthesize

_Common skill · **v2** · minted in loop #5 after the **second** query, when the
schema §7 "same kind of work twice → make a skill" rule fired (loop #4, the first
query, deliberately deferred it — the exact symmetry of [[skills/ingest-source]],
minted on the second *ingest*, not the first); **updated to v2 in loop #7** when
`log.md` was abolished (the record step no longer writes a log — see the
Changelog). Generalized from the two concrete runs it codifies:
[[sprints/2026-06-30-200621-query-workspace-as-agent/sprint]] (loop #4 →
[[concepts/workspace-as-agent]]) and
[[sprints/2026-06-30-201957-query-honesty-as-ground-truth/sprint]] (loop #5 →
[[concepts/honesty-as-ground-truth]]). The operation it hardens is described
conceptually in [[concepts/wiki-operations]] (query ≈ search + synthesize-with-
citations + file the finding back). Its verification section closes the
query-operation gaps loop #4's retro recorded (G5 no done-criteria · G6 no
citation-faithfulness test · G7 no value/redundancy criterion + unspecified
output-shape)._

## When to use

Use this when a question can be answered **from pages the wiki already holds** and
answering it would make the wiki **smarter** (not merely consulted). It is the
**query** operation of [[concepts/wiki-operations]]. Run it inside a sprint (one
query = one loop), as the sprint's `execute` phase.

Do **not** use it for: bringing a **new external source** into the wiki (that is
*ingest* → [[skills/ingest-source]]; reading a new source inside a "query" is the
single easiest way to get this wrong), or for a pure health-check (that is *lint*,
though this skill ends with one).

## Inputs

- **One cross-cutting question** — supplied by the human, or framed by the agent —
  whose answer cuts across multiple existing pages.
- The wiki's current state (the spine `index.md` — catalog + the Activities
  timeline — and the `concepts/`, `sources/`, `skills/` pages that bear on the
  question) — this is the **only** corpus a query may read.

## Outputs

- A **synthesized answer** with citations to the pages it draws on.
- Usually one new `concepts/<name>.md` (the filed-back finding) — **or** an extended
  existing page, **or**, when filing back would duplicate, an answer recorded only in
  the activity (an honest *answer-and-drop*; see step 4 / check C).
- If a page is filed back: **back-link edits** to every page it cites (bidirectional).
- Updated `index.md` (the new page catalogued + the `query` entry added to its
  Activities timeline); a 5W1H `activities/<ts>-<slug>.md`; a recorded lint result.

## Procedure

1. **Frame the question + check it is a query.** State **one** question explicitly.
   Confirm it is answerable from the wiki alone — if answering needs a new external
   source, stop: that is an *ingest*, not a query.
2. **Recall + gather the source pages.** Scan the spine and the concept/source pages
   that bear on the question; list the **primary pages** the answer will cite. Read
   them (the actual lines you will cite), so citations are grounded, not assumed.
3. **Synthesize the answer with citations.** Write the answer so a reader can tell
   **cited fact from your own inference**: every factual claim points to an existing
   page; your analysis is **labeled as synthesis**. Make the answer *add* something —
   assemble what is scattered, and/or add a "where it breaks" / limits analysis — and
   reach a **verdict** (a query has a done state; see check A). **Read the wiki only;
   never fetch.**
4. **Decide the output shape, then file the valuable finding back.** If the finding
   is a **reusable concept**, file it as a new `concepts/<name>.md` (the default —
   both seed runs did this); a refinement of one page may instead **extend** that
   page; a thin or one-off finding may stay **answer-only** in the activity. **Do not
   file back a near-duplicate** of an existing page (check C). When you do file a
   page, wire it **bidirectionally**: it links **out** to every page it cites, and
   each cited page gains **one surgical back-link line** (do not rewrite source prose
   — a query files a finding back, it does not re-ingest).
5. **Register in the spine.** Add the new page to `index.md` under its category (+ the
   activity and sprint), and add the loop's `query` entry to its **Activities**
   timeline (the activity written in step 6 is that entry's detail). There is no
   separate log to append to. Defer recording the `lint` (and any `skill`) result
   until that step runs — never record an unrun check.
6. **Record the activity (→ `activities/`).** Write the 5W1H record at completion:
   **human prompt verbatim**, own actions **summarized**, linked to the previous
   activity and every page touched.
7. **Lint.** Run the verification below; record the result (clean, or fixes made).

Commit step by step (one commit per task) with before/after messages; do not
squash. English only. Never push.

## Verification (how to judge PASS / FAIL)

The query **PASSES** only if every check below passes; otherwise it **FAILS** and the
failing item must be fixed (or its absence recorded as a deliberate, honest no-op
where the rule explicitly allows — e.g. *answer-and-drop* with no new page).

**A. Question + answer exist and are closed (the "done" criteria — closes G5).**
- [ ] Exactly **one** cross-cutting question is stated explicitly. → else FAIL.
- [ ] The answer is present and reaches a **verdict** (not left open-ended). → else
      FAIL.

**B. Citation-faithfulness (closes G6).**
- [ ] **Every factual claim cites an existing wiki page** — no uncited assertion of
      fact. → else FAIL.
- [ ] **Synthesis is labeled as synthesis**, visibly distinct from cited fact, so a
      reader can tell grounded from inferred. → else FAIL.
- [ ] **Spot-check faithfulness:** re-read each cited page's relevant line and confirm
      it actually supports the claim attached to it (do **not** assume — the loop-#3
      lesson: *re-verified means re-checked*). → else FAIL.
- [ ] **No new external source was read.** A query reads the wiki only. Verify `raw/`
      and `sources/` are untouched (e.g. `git status` shows no add/edit under them).
      → else it was an ingest, not a query: FAIL.

**C. Value / non-redundancy + output shape (closes G7).**
- [ ] The answer **adds something no single existing page already holds** — it
      assembles scattered pieces and/or adds a limits/"where it breaks" analysis. If
      it merely restates one page, **do not file it back**: record an honest
      *answer-and-drop* in the activity instead. → else FAIL (redundant page).
- [ ] The **output shape is chosen deliberately** and recorded: new `concepts/` page
      (reusable finding, default) · extension of an existing page · answer-only. → else
      FAIL.

**D. Filed back + wired (only when a page is filed back).**
- [ ] The new/extended page links **out** to every page it cites, and **each cited
      page links back** → ≥2 inbound links, so the page is **not an orphan**. → else
      FAIL.
- [ ] `index.md` lists the new page (+ activity + sprint) **and** carries the
      loop's `query` entry in its Activities timeline (the `lint` result added only
      after the lint runs); `activities/<ts>-<slug>.md` exists with the **human
      prompt verbatim**. → else FAIL.

**E. Lint (run these and read the result honestly — re-run, do not assert).** The wiki's
only lint tooling is the v2 broken-link checker, which the **ingest** skill owns; a
query may **borrow** it (the ingest skill does not *govern* a query).
- [ ] **Broken links = 0 genuine.** Resolve each target against the three page forms
      (`wiki/<t>.md` · `wiki/<t>/SKILL.md` · `wiki/<t>/README.md`); a `[[skills/<name>]]`
      link resolves to `<name>/SKILL.md`. Backtick-wrapped illustrative syntax and the
      `[[^]]` regex are the documented false-positive class. A within-loop **forward
      link** (e.g. to a skill the same loop mints) is acceptable **only if** re-verified
      to resolve before the sprint closes — *re-verified = re-run the command*.
      ```sh
      # from repo root — prints each distinct wiki-link target as OK / MISS.
      grep -rhoE '\[\[[^]]+\]\]' wiki --include='*.md' \
        | sed -E 's/^\[\[//; s/\]\]$//; s/\|.*$//; s/#.*$//' | sort -u \
        | while read -r t; do
            if [ -f "wiki/$t.md" ] || [ -f "wiki/$t/SKILL.md" ] || [ -f "wiki/$t/README.md" ]
            then echo "OK   $t"; else echo "MISS $t"; fi
          done
      ```
- [ ] **Orphans = 0** (covered by D for a filed-back page).
- [ ] **English only.** No Hangul in `wiki/` or `raw/`. **Do not hard-code `grep -P`:**
      BSD/macOS `grep` lacks PCRE and **errors on `-P`** (confirmed in loop #5, when
      `command grep` failed the Hangul scan and only a ugrep wrapper supplied it). Use a
      PCRE-capable grep (`ugrep` / GNU `grep` / `ggrep`) or `rg`:
      ```sh
      rg -l '[\x{AC00}-\x{D7A3}\x{1100}-\x{11FF}\x{3130}-\x{318F}]' wiki raw -g '*.md'
      # ^ must print nothing. (Equivalent: a PCRE grep with -P; never assume -P exists.)
      ```

**F. Honesty.** Record the fan-out as-is — a query **converges** (many existing pages
→ one synthesis, then back-links) where an ingest **radiates** (one new source → many
pages); do not inflate the count. *Answer-and-drop*, *no new page*, *no skill yet*,
and *estimates marked as estimates* are all valid results recorded as-is. → else FAIL.

## Changelog

- **v1** (loop #5) — minted from the two queries of loops #4–#5: the 7-step
  procedure + the PASS/FAIL verification section. The verification section is the
  skill's reason to exist: it turns the gist's **one-line** query spec (and the open
  gaps G5–G7) into checkable done-criteria — citation-faithfulness (B),
  value/non-redundancy + output-shape (C), bidirectional file-back (D), and a lint
  that **does not hard-code `grep -P`** (E), the portability watch-item that *bit* in
  loop #5. Mirrors how [[skills/ingest-source]] was written from loops #1–#2, not a
  single run.
- **v2** (loop #7) — **`log.md` abolished.** Loop #7 removed the wiki's redundant
  `log.md` timeline; the `activities/` timeline (cataloged by `index.md`'s
  Activities section) is now the sole chronological spine. So this skill's record
  step no longer appends to `log.md`: step 5 registers the new page in `index.md`
  and adds the loop's `query` entry to its Activities timeline; the activity (step
  6) is that entry's detail. Inputs · Outputs · Verification D updated to match.
  **No change** to the 7-step shape, the synthesis/citation/value rules, or the
  borrowed checker (E already uses the correct non-`grep -P` Hangul scan).

## Related

- Operation concept: [[concepts/wiki-operations]] (query). Sibling skill:
  [[skills/ingest-source]] (the *ingest* operation; this skill is its query
  counterpart, minted by the same twice-rule one loop later). Agentic framing:
  [[concepts/agentic-systems]] · [[concepts/agent-components]]. Pattern:
  [[concepts/llm-wiki]]. Structure: [[concepts/three-layer-architecture]].
- Runs that seeded this skill: loop #4
  [[activities/2026-06-30-200621-query-workspace-as-agent]] (→
  [[concepts/workspace-as-agent]]) · loop #5
  [[activities/2026-06-30-201957-query-honesty-as-ground-truth]] (→
  [[concepts/honesty-as-ground-truth]]). Spine: [[index]].
