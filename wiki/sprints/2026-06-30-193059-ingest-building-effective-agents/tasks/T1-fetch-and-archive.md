# T1 — Fetch + archive the source under `raw/`

**Goal:** Bring Anthropic's "Building Effective Agents" into the immutable source
layer (`raw/`), per MANUAL §1.

**Procedure:**
1. Fetch the canonical URL with WebFetch:
   `https://www.anthropic.com/engineering/building-effective-agents`.
2. WebFetch returns model-processed text, so a byte-exact copy is **not**
   securable → write a **clearly-labeled NON-VERBATIM** archive
   `raw/building-effective-agents.md`: a structured summary + the canonical URL,
   stating explicitly it is non-verbatim and the URL is source of truth.
3. `raw/` is immutable going forward — this is the only write to it.

**Output:** `raw/building-effective-agents.md` (immutable archive).

**Done when:** the archive exists, is labeled non-verbatim, and carries the URL.
