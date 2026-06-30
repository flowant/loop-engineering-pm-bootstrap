# T3 — Register in the spine + record the 5W1H activity [query: spine + record]

## Goal

Make the query's output discoverable and recorded:

1. **`index.md`** — add [[concepts/workspace-as-agent]] under Concepts (one-line
   summary, flagged as the loop-#4 **query** synthesis, not an ingest); add the
   loop-#4 activity under Activities and the loop-#4 sprint under Sprints.
2. **`log.md`** — append the `query` entry (`## [2026-06-30] query | …`), the first
   time the `query` op appears in the log. (Sprint-open entry was logged in Plan.)
3. **Activity** — `activities/2026-06-30-200621-query-workspace-as-agent.md`, 5W1H,
   **human prompt verbatim** + LLM actions **summarized**, cross-linked to the
   previous activity ([[activities/2026-06-30-194500-ingest-llm-powered-autonomous-agents]])
   and to [[concepts/workspace-as-agent]].

## Verification

- `index.md` lists the new concept, activity, and sprint.
- `log.md` has the `query` entry with the parseable `## [YYYY-MM-DD] query | …` header.
- Activity file exists, is 5W1H, quotes the human prompt verbatim, links prev + related.
- Lint entry is **not** written yet (T4 runs the check first — the log never claims
  an unrun check).

## Result

**Done.** `index.md`: added [[concepts/workspace-as-agent]] under Concepts (flagged
"synthesized by the loop-#4 query, not ingested") + a loop-#4 note on
[[concepts/agent-components]]; added the loop-#4 activity under Activities and the
loop-#4 sprint under Sprints. `log.md`: appended the **first `query`** op entry
(parseable `## [2026-06-30] query | …` header). Activity
`activities/2026-06-30-200621-query-workspace-as-agent.md` written — 5W1H, **human
prompt verbatim**, actions summarized, linked to the previous activity + the answer.
Lint entry deliberately **not** yet in the log (T4 runs the check first).
