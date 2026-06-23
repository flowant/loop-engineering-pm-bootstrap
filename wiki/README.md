# `wiki/` — Wiki knowledge layer

LLM-generated markdown **knowledge pages**: source summaries, entity pages, concept pages,
comparisons, and synthesis documents.

- Fully **agent-owned**; humans read it. Built and maintained from the raw sources in
  [`../raw/`](../raw/).
- One page per file, `<kebab-case-topic>.md`. Each page: a `# Title`, a one-line summary,
  the body, and a `## Sources` section. Cross-link related pages with `[[page-name]]`.
- Catalogued in [`../index.md`](../index.md); changes recorded in [`../log.md`](../log.md).

_(empty — no knowledge pages yet)_
