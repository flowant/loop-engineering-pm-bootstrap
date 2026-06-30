# T3 — New concept page `concepts/agent-components` (skill step 3)

**Goal:** Capture the source's genuinely new knowledge as **one rich concept
page** (skill step 3: prefer one rich page over several thin ones — do not split
to inflate a count).

`concepts/agent-components.md` — the LLM-powered-autonomous-agent decomposition:

- The equation **Agent = LLM (brain) + Planning + Memory + Tool use**.
- **Planning:** task/subgoal decomposition (CoT, Tree of Thoughts, LLM+P) and
  self-reflection (ReAct, Reflexion, Chain of Hindsight, Algorithm Distillation).
- **Memory:** sensory / short-term (in-context) / long-term (external store);
  long-term via Maximum Inner Product Search + Approximate Nearest Neighbor
  (LSH/ANNOY/HNSW/FAISS/ScaNN).
- **Tool use:** MRKL, Toolformer/TALM, HuggingGPT, API-Bank, plugins/function-calling.
- Brief **case studies** (ChemCrow; Generative Agents; AutoGPT/GPT-Engineer) and
  **challenges** (finite context; long-horizon planning; reliability of the
  natural-language interface).
- A "why this concept matters here" section tying it to this workspace and to
  [[concepts/agentic-systems]].

**Verification (skill A):** ≥1 new `concepts/<name>.md` exists.
