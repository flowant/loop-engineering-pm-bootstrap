# T1 — Synthesize the answer (new concept page, outbound-wired) [query: synthesize]

**Maps to the gist's query clause:** *"search wiki pages, synthesize an answer with
citations."*

## Goal

Answer the sprint's cross-cutting question **from the wiki alone**, with citations,
and capture the answer as **one new concept page**:
`concepts/workspace-as-agent.md`.

## What the page must contain

1. **The lens** — Weng's `Agent = LLM + Planning + Memory + Tool use`, cited to
   [[concepts/agent-components]]. Self-apply it: treat *this workspace* (the
   Loop-Engineering wiki + its operator) as one of Weng's autonomous agents.
2. **The mapping (where it holds)** — a table: each Weng component → its workspace
   analogue, each cell cited to the page it draws on. Headline answers to the
   question's three guesses: wiki = long-term memory (strongest); the sprint's
   *plan* step = task-decomposition (planning); retro/lint/evolve = self-reflection.
3. **Where it breaks (the value-add)** — the honest part, **marked as synthesis**
   on top of sourced facts, not as anything a single page already states:
   - skills ≠ tools (skills are distilled *procedure* / policy, closer to memory;
     real tools = the file/shell primitives; ACI is a BEA *principle*, not a Weng
     component) — so "skills/ACI = tool-use" conflates three things;
   - the wiki occupies the long-term-memory *slot* but rejects Weng's *fill*
     (navigation via spine + `[[links]]`, not MIPS/ANN over raw chunks);
   - "a sprint = planning" is a scale error — planning is one *step inside* the
     sprint; the sprint is the whole agent loop;
   - the **human / curation** has no slot in Weng's three components (taste:
     which sources enter, which questions get asked) — a missing component;
   - "LLM = brain" is singular, but the workspace's brain can change per loop —
     the wiki (long-term memory) is what makes the agent *brain-portable*.
4. **Verdict** — strongest at memory & planning/reflection; breaks at tool-use,
   retrieval mechanism, scale, and the missing human component.
5. **Outbound wiring** — link to every page cited; a Related section.

## Verification

- Every factual claim cites a wiki page (no un-sourced external facts; this is a
  query, not an ingest).
- Synthesis (the "breaks") is **labeled** as synthesis, not smuggled in as sourced.
- Page links out to ≥4 of the 5 primary concept pages + the spine.

## Result

**Done.** Wrote `concepts/workspace-as-agent.md`. Structure: the question → the lens
(Weng, cited [[concepts/agent-components]]) → **§1 mapping table** (6 rows, every cell
cited) → **§2 where it breaks** (5 subsections, explicitly labeled synthesis) → §3
verdict → Related. Genuinely draws on all **5** primary concept pages (the
three-layer page woven into §2.1 as the schema/operating-instructions point, not a
forced link) + [[skills/ingest-source]] (as an example of procedural memory) + the
spine. Headline answers: wiki = long-term memory = **strongest** leg; sprint = planning
= partly right (scale error, §2.3); skills/ACI = tool-use = **loosest** (conflates a
tool, a memory, a principle, §2.1). Honesty: every factual claim cites a page; the
four corrections + the missing-human-component finding (§2.4) are marked as the
query's own synthesis, not smuggled in as sourced.
