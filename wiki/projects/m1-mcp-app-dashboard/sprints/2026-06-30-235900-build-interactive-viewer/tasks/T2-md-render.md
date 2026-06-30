# T2 [build: md-render] — the hand-rolled markdown renderer

**Op:** build · **Goal clause #3.** Add `src/md-render.js`: a **pure**, **zero
library**, **no `node:fs`** markdown→HTML renderer.

## Do

- `renderMarkdown(md, opts)` → HTML string. Block parser (frontmatter, headings,
  GFM pipe tables, nested lists, code fences, blockquote, hr, paragraphs) + inline
  formatter (escaped-first, then `` `code` ``, `[[wikilink]]`/`[[a|b]]`,
  `[text](url)` safe-scheme, `**bold**`, `*italic*`/`_italic_`).
- A `mermaid` code fence is rendered via the §15.4 renderer (injected through
  `opts.renderMermaid` so this module imports nothing — stays leaf/pure). Absent
  the hook, a mermaid fence degrades to a normal `<pre><code>` block.
- `[[ref]]` → `<a class="wikilink" data-ref="<ref>" href="/doc/<ref>">alias</a>`.
- **HTML-escape everything first**; my generated tags are the only real tags.
- **Graceful degradation:** any unsupported construct → escaped text, **no throw**.
- Pure: no `Date`, no `Math.random`, no `node:fs`, no network. Deterministic.

## Verify (PASS/FAIL) — by `node`

- [ ] `# H1` → `<h1>`; `## H2` → `<h2>`; a pipe table → `<table>` with `<th>`/`<td>`;
      `- a` → `<ul><li>`; `1. a` → `<ol><li>`; a fence → `<pre><code>`; `> q` →
      `<blockquote>`; `---` → `<hr>`; frontmatter → a rendered frontmatter block.
- [ ] `**b**` → `<strong>`; `*i*` → `<em>`; `` `c` `` → `<code>`.
- [ ] `[[concepts/llm-wiki]]` → an anchor with `data-ref="concepts/llm-wiki"`.
- [ ] `<script>alert(1)</script>` in source → **escaped** (`&lt;script&gt;`), no live tag.
- [ ] Renders a **real wiki doc** (the spec / a concept) without throwing; output
      contains `<h1>`/`<h2>` and `<table>`.
- [ ] Two renders of one input are **byte-identical**; `grep` shows no
      `node:fs`/`Date`/`Math.random`.
