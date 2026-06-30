# T1 — Fetch + archive the source (skill step 1)

**Goal:** Fetch Lilian Weng's "LLM Powered Autonomous Agents" and archive it under
`raw/` per the skill's step 1 and MANUAL §1.

- Canonical URL: `https://lilianweng.github.io/posts/2023-06-23-agent/`
- Fetch with WebFetch. WebFetch returns model-processed (summarized) text, so a
  byte-exact copy is **not** securable → archive a **non-verbatim** summary that
  (a) opens with an explicit "NOT verbatim" banner, (b) names the canonical URL as
  source of truth, (c) records author/title/date.
- If the canonical URL is blocked, fall back to another accessible public piece on
  agent methodology and archive its labeled non-verbatim summary + URL instead
  (recorded honestly).
- Output: `raw/llm-powered-autonomous-agents.md` (immutable afterwards).

**Verification (skill A):** `raw/<slug>.md` exists, carries the "NOT verbatim"
banner **and** the canonical URL.
