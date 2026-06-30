# T1 — Source-summary page under `sources/`

**Goal.** Create the wiki's organized-derivative page for the archived source,
distinct from the immutable `raw/` original.

**Plan.**
- Create the lazy folder `wiki/sources/` (first use).
- Write `wiki/sources/llm-wiki-karpathy.md`: a structured summary of the source
  (core concept, three layers, operations, spine, why-it-works), each section a
  short paraphrase, with a pointer to `raw/llm-wiki-gist.md` and the canonical
  URL, and forward links to the concept pages T2 produces.
- Mark the page as derived from a **non-verbatim** raw archive.

**Output.** `wiki/sources/llm-wiki-karpathy.md`.

**Result.** DONE. Created `wiki/sources/` (lazy folder, first use) and wrote
`sources/llm-wiki-karpathy.md`: structured summary (core idea · three layers ·
operations · spine · why-it-works · how this repo instantiates it), pointer to
`raw/llm-wiki-gist.md` + canonical URL, flagged non-verbatim, with forward links
to the three T2 concept pages (intentionally created next — they are dangling
until T2 lands; resolved and checked in T4 lint).
