# T2 — Wire the cited source pages back to the answer (bidirectional) [query: file-back]

**Maps to the gist's query clause:** *"file valuable findings back into the wiki as
new pages"* — the back-link half that makes the new page reachable, not an orphan.

## Goal

T1 wired the new page **outward** to its sources. This task closes the loop: each
cited source page gets a **back-link in** to [[concepts/workspace-as-agent]], so the
wiring is **bidirectional** and the new page is not an orphan.

## Scope (minimal, honest — no prose bloat)

Add a concise pointer to [[concepts/workspace-as-agent]] in the **Related** section
(or the most relevant existing section) of each page the answer genuinely draws on:

- [[concepts/agent-components]] — the lens the query applies (primary).
- [[concepts/llm-wiki]] — wiki as long-term memory.
- [[concepts/wiki-operations]] — plan/retro as planning/self-reflection.
- [[concepts/agentic-systems]] — ACI / the augmented LLM.
- [[concepts/three-layer-architecture]] — schema as operating instructions.

Keep edits surgical: a one-line cross-reference each, framed as "the loop-#4 query
that self-applies the agent-components decomposition." Do **not** rewrite the
carefully-authored prose of these pages — a query files a finding back; it does not
re-ingest the sources.

## Verification

- All 5 cited pages link to [[concepts/workspace-as-agent]] (bidirectional ⇒ 0
  orphan for the new page; it will have ≥5 inbound links).
- No source-page prose rewritten beyond the added cross-reference line.

## Result

**Done.** Added one surgical back-link line to the **Related** section of all 5
cited pages, each contextual to how the query used it:
- [[concepts/agent-components]] — "the lens";
- [[concepts/llm-wiki]] — "the strongest mapping (wiki = long-term memory)";
- [[concepts/wiki-operations]] — "plan/retro, and the sprint ⊋ planning correction";
- [[concepts/agentic-systems]] — "ACI: the loosest leg";
- [[concepts/three-layer-architecture]] — "the schema, outside Weng's components".
No source-page prose rewritten beyond the added line. Wiring is now bidirectional:
[[concepts/workspace-as-agent]] will have ≥5 inbound links + 2 from the spine ⇒ not
an orphan. (Lint in T4 confirms.)
