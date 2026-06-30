# Sprint — Ingest "Building Effective Agents" (loop #2)

_Common sprint · `sprints/2026-06-30-193059-ingest-building-effective-agents/`.
Second operating loop after bootstrap. Op kind: **ingest** (the second one)._

## Goal

Ingest a **second** source — Anthropic's "Building Effective Agents" engineering
post — into the wiki per `MANUAL.md` §2.5 / schema §7. Fetch it with WebFetch;
since a verbatim copy cannot be secured, archive a clearly-labeled **non-verbatim**
summary + the canonical URL under `raw/` (MANUAL §1). Then ingest: a source page
under `sources/`, **at least one new concept page** under `concepts/`, and —
because the wiki now holds **two** sources — perform **cross-source enrichment**:
let this source extend the *existing* concept pages, demonstrating the gist's
"one source touches several pages" pattern, not just create new ones. Register in
the spine ([[index]], [[log]]), record a 5W1H activity, and run a **lint**.

In the retro, apply skill genesis **honestly**: this is the **second** ingest, so
the schema §7 "same kind of work twice → make a skill" trigger **fires**. Mint
the first skill `ingest-source` (with a verification section) and expose it under
`wiki/skills/` per schema §6.

## Context (recall)

Recall scanned the spine + loop #1 (the prior sprint, its activity, its retro):

- **Loop #1** ([[sprints/2026-06-30-192056-ingest-llm-wiki-gist/sprint]]) ingested
  the lone raw source into [[sources/llm-wiki-karpathy]] + three concepts
  ([[concepts/llm-wiki]], [[concepts/three-layer-architecture]],
  [[concepts/wiki-operations]]). Fan-out was 4 pages — small, because the wiki was
  nascent. Lint clean. **No skill minted** — recorded as a *deliberate, tracked
  deferral*: "mint the `ingest` skill on the second ingest, when the recurring
  shape is real and the verification section can be written from two concrete runs."
- **This loop is that second ingest.** Two differences from loop #1: (a) the wiki
  now has prior content, so the **cross-source enrichment** behaviour applies
  (existing concepts get extended); (b) the skill-genesis trigger fires.
- **Non-verbatim** caveat carries over: WebFetch returns model-processed text, so
  the `raw/` archive is a labeled summary; the canonical URL is source of truth.

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. One source, a handful of small
  markdown pages + one skill file. No agent fan-out needed (volume is tiny).
- **Termination:** goal met = raw archived · source page · ≥1 new concept · ≥1
  existing concept enriched · spine updated · activity recorded · lint run &
  result recorded · `ingest-source` skill minted with a verification section &
  exposed · retro written.
- **Re-run safety:** checkpoint below; every task is an idempotent file write.

## Checkpoint

- [x] Sprint scaffold created (this file + `tasks/`).
- [x] T1 — fetch + archive the source under `raw/` (non-verbatim, labeled).
- [x] T2 — source-summary page under `sources/`.
- [x] T3 — new concept page(s) under `concepts/` (the new knowledge).
- [x] T4 — cross-source enrichment of existing concept pages.
- [x] T5 — register in spine (index, log) + 5W1H activity.
- [x] T6 — lint + record result.
- [x] Retro + **evolve**: mint `ingest-source` skill (verification section) + expose.

## Task index

- [[sprints/2026-06-30-193059-ingest-building-effective-agents/tasks/T1-fetch-and-archive]]
- [[sprints/2026-06-30-193059-ingest-building-effective-agents/tasks/T2-source-page]]
- [[sprints/2026-06-30-193059-ingest-building-effective-agents/tasks/T3-concept-agentic-systems]]
- [[sprints/2026-06-30-193059-ingest-building-effective-agents/tasks/T4-cross-source-enrichment]]
- [[sprints/2026-06-30-193059-ingest-building-effective-agents/tasks/T5-register-and-record]]
- [[sprints/2026-06-30-193059-ingest-building-effective-agents/tasks/T6-lint]]

## Log

- T1 done — WebFetch'd the canonical URL; archived `raw/building-effective-agents.md`
  as a labeled NON-VERBATIM summary + URL (verbatim copy not securable, MANUAL §1).
- T2 done — `sources/building-effective-agents.md` written (mirrors loop-#1 source
  page; includes a "how this repo relates" cross-source reading).
- T3 done — new concept `concepts/agentic-systems.md` (one rich page, not split to
  pad the count).
- T4 done — cross-source enrichment of all three loop-#1 concepts (2 strong, 1
  moderate-and-labeled-as-such); no link forced.
- T5 done — spine updated (index Activities/Skills/Concepts/Sources/Sprints; log
  sprint+ingest entries); 5W1H activity written. Lint + skill entries deferred to
  T6 / evolve so the log never claims an unrun check.
- T6 done — lint CLEAN: 23/26 distinct targets resolve, 2 illustrative
  false-positives, 1 forward link (`skills/ingest-source`) pending evolve; 0
  orphans; only legit Projects `(none yet)` left; 0 Hangul. No fixes.
- Evolve done — first skill [[skills/ingest-source]] minted (procedure +
  verification section), exposed via the existing skill-discovery symlink; CLI
  discovery confirmed; forward link re-verified → 0 genuine dangling. Goal met.

## Result

**Goal met, in full.** Anthropic's "Building Effective Agents" was fetched
(WebFetch), archived non-verbatim at `raw/building-effective-agents.md`, and
ingested into [[sources/building-effective-agents]] + the new concept
[[concepts/agentic-systems]]. The loop-#2 signature — **cross-source enrichment** —
was exhibited: the one source extended **three** existing concepts
([[concepts/llm-wiki]], [[concepts/wiki-operations]],
[[concepts/three-layer-architecture]]). Spine updated; 5W1H activity recorded
([[activities/2026-06-30-193059-ingest-building-effective-agents]]); lint clean.
The "twice → skill" trigger fired and the workspace's **first skill** was minted —
[[skills/ingest-source]], with a PASS/FAIL verification section, exposed through
the existing skill-discovery symlink.

## Retro

**Verify & evaluate (goal · deliverables · what worked / what didn't).**
- **Goal:** every clause satisfied — WebFetch + non-verbatim archive · source page
  · new concept · **cross-source enrichment of existing pages** · spine · lint ·
  **first skill with verification** · honest retro.
- **Deliverables checked:** 1 source → 6 pages touched (1 source, 1 new concept, 3
  enriched concepts, + spine). Lint: 23/26 distinct targets resolve at lint time;
  the lone genuine pending link `skills/ingest-source` was a within-loop forward
  reference and now **resolves** (re-verified in the evolve commit) → 0 genuine
  dangling. 0 orphans (new pages 14–15 inbound). 0 Hangul. Re-run safety held
  (idempotent writes; checkpoint tracked).
- **What worked:** (a) loop #1's *tracked deferral* paid off exactly as designed —
  the skill's verification section was written from **two** concrete runs, not a
  guess. The loop compounded. (b) Cross-source enrichment surfaced three genuine
  connections by reading the *first* source through the *second's* vocabulary
  (the wiki as an augmented LLM's memory; the operations as agentic workflows).
  (c) Committing per task kept the history a clean narration; deferring lint/skill
  log entries until they ran kept the log truthful.
- **What didn't / honest caveats:**
  1. **Forward-link debt is recurring.** For the second loop running, a page was
     referenced before it was created ([[concepts/agentic-systems]] in T2;
     [[skills/ingest-source]] in T5). It is benign (closed within the loop, lint
     re-verified) and arguably good narration, but it means a mid-loop lint can
     never be *unconditionally* clean. The skill's verification section now
     codifies the rule (a within-loop forward link is OK **only if** re-verified
     before close) so this is a documented convention, not an accident.
  2. **The link-lint false-positive class grew.** Writing a skill that *documents*
     the link-checker put `[[...]]`-shaped strings in code (`[[^]]` regex,
     `[[page]]`) that the naïve grep flags. Recorded honestly; still not worth
     building a real parser for (loop #1's standing judgement). A future lint could
     strip fenced code blocks before extracting links — noted, not acted on.
  3. **Enrichment-strength asymmetry.** Two of the three cross-links are strong,
     one (three-layer-architecture) is moderate; rather than hide that, it is
     labeled as the weakest **inside the page itself**. Honest density, not padded.
- **Lessons → knowledge pages:** the cross-source reading was filed *into* the
  pages it belongs to (the enrichment sections) rather than as a separate
  meta-page — that is the correct home for it. No standalone lesson page warranted
  this loop. Recorded as a deliberate choice.

**Evolve (skill genesis) — the trigger FIRED; first skill minted.**
- The schema §7 / MANUAL §2.5 rule mints a skill after the **same kind of work is
  done twice without one**. Ingest has now run **twice** (loop #1 + loop #2) → the
  rule fired. Minted [[skills/ingest-source]] capturing the 7-step procedure, with
  the **required verification section** (PASS/FAIL over artifacts · cross-source
  behaviour · spine+record · a runnable lint · honesty). Exposed as a **common**
  skill through the existing `.claude/skills → ../wiki/skills` symlink (no reverse
  link needed; that is only for project-only skills). Discovery confirmed (the CLI
  now lists `ingest-source`).
- The verification section is written from the **two** runs' commonalities, so it
  generalizes rather than over-fitting loop #2: e.g. it carries the *first-source*
  exception (nothing to enrich) **and** the *≥2-source* requirement (must enrich),
  because the two loops exercised both cases.

**Next loop's recall** will pull this sprint + the new skill, so loop #3 — if it is
another ingest — should **invoke [[skills/ingest-source]] and run its verification
checklist** rather than re-deriving the procedure. That is the compounding the
methodology is built for.
