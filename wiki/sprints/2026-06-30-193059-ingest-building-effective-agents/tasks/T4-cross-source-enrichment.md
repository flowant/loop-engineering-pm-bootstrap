# T4 — Cross-source enrichment of existing concept pages

**Goal:** Demonstrate the gist's "**one source touches several pages**" pattern.
Now that the wiki holds two sources, this second source must *extend* existing
pages, not only spawn new ones.

**Candidate existing pages + the genuine connection (no forcing):**
- [[concepts/llm-wiki]] — the wiki is exactly the **memory** component of an
  *augmented LLM*; compounding memory is what turns a stateless model into one
  that improves. **Strong** → enrich.
- [[concepts/wiki-operations]] — ingest ≈ a **prompt-chaining workflow**; the
  Loop-Engineering sprint loop ≈ the **autonomous-agent loop** (act → observe
  environment ground truth [lint/tests] → iterate); lint ≈ an evaluator step.
  **Strong** → enrich.
- [[concepts/three-layer-architecture]] — raw + wiki = retrieval + memory, schema
  = the agent's instructions/guardrails; together they are the **augmented-LLM
  substrate** for this workspace, and the schema embodies the **simplicity-first**
  principle (codify minimal conventions, avoid premature framework abstraction).
  **Moderate but real** → enrich, lightly.

**Procedure:** add a clearly-marked cross-source section to each, linking to
[[concepts/agentic-systems]] and [[sources/building-effective-agents]]. If any
connection turns out forced while writing, **skip it and record that honestly**
rather than fabricate.

**Output:** edits to the three existing concept pages.

**Done when:** ≥1 existing concept page is genuinely enriched (target: all three),
each new section labeled as a cross-source addition from loop #2.
