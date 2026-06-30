// A pure, HAND-ROLLED Markdown -> HTML renderer (spec.md §15.3). ZERO libraries,
// no `node:fs`, no `Date`, no `Math.random`, no network. It is HAND-ROLLED on
// purpose: the ext-apps host iframe blocks `eval`, so a bundled `marked`/CDN is not
// an option — the renderer must ship as plain, CSP-safe source. So it is a small,
// browser-bundlable leaf module (it imports NOTHING — even `escapeHtml` is local —
// so `src/render-html.js` can import it without a cycle).
//
// It covers a BOUNDED subset and is honest about it (spec §15.3):
//   blocks  — frontmatter, headings, GFM pipe tables, nested lists, code fences
//             (a `mermaid` fence is handed to opts.renderMermaid), blockquote, hr, paragraphs;
//   inline  — `code`, [[wikilink]] / [[wikilink|alias]], [text](url) (safe schemes),
//             **bold**, *italic* / _italic_ (intraword `_` left alone so snake_case survives).
// Anything OUTSIDE the subset degrades to its escaped source text — never a crash.
//
// Security/correctness: HTML-escape FIRST, then run the inline rules on the escaped
// text, so the ONLY real tags in the output are the ones this module emits.

// Private-Use-Area sentinels, built with String.fromCharCode (NOT a literal char and NOT
// a \u escape) so the SOURCE stays pure ASCII / grep-clean and never carries a raw NUL.
// They fence code spans off from the emphasis rules while those run, then are removed.
const CODE_OPEN = String.fromCharCode(0xe000);
const CODE_CLOSE = String.fromCharCode(0xe001);

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Split a table row on unescaped `|`, dropping the optional leading/trailing pipe and
// un-escaping `\|`. Pure.
function splitRow(s) {
  let t = s.trim();
  if (t.startsWith('|')) t = t.slice(1);
  if (t.endsWith('|')) t = t.slice(0, -1);
  return t.split(/(?<!\\)\|/).map((c) => c.replace(/\\\|/g, '|'));
}

// A GFM table separator line: every cell is `:?-+:?`. Pure.
function isTableSep(s) {
  if (s == null || s.indexOf('|') === -1) return false;
  const cells = splitRow(s);
  return cells.length > 0 && cells.every((c) => /^:?-+:?$/.test(c.trim()));
}

// A list-item line -> { indent, ordered, content }, else null. Pure.
function listMarker(line) {
  const m = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(line);
  if (!m) return null;
  return { indent: m[1].length, ordered: /\d/.test(m[2]), content: m[3] };
}

// Does this line begin a new block? (so a paragraph stops before it). Pure.
function isBlockStart(line, next) {
  return (
    /^\s*```/.test(line) ||
    /^(#{1,6})\s+/.test(line) ||
    /^\s*([-*_])(\s*\1){2,}\s*$/.test(line) ||
    /^\s*([-*+]|\d+[.)])\s+/.test(line) ||
    /^\s*>/.test(line) ||
    (line.indexOf('|') !== -1 && isTableSep(next))
  );
}

// Inline formatting on a RAW fragment: escape first, then apply the inline rules to the
// escaped text. Code spans are pulled out behind the PUA sentinels so emphasis never
// bleeds into code, then restored last. Pure.
function inline(raw) {
  let s = escapeHtml(raw);

  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(c);
    return `${CODE_OPEN}${codes.length - 1}${CODE_CLOSE}`;
  });

  // [[ref]] / [[ref|alias]] -> a drill-down anchor (data-ref drives the client §15.5,
  // href drives --http §15.6). ref/alias are already escaped, so they are attribute-safe.
  s = s.replace(/\[\[([^\]|]+?)(?:\|([^\]]+?))?\]\]/g, (_, ref, alias) => {
    const r = ref.trim();
    const a = (alias != null ? alias : ref).trim();
    return `<a class="wikilink" data-ref="${r}" href="/doc/${r}">${a}</a>`;
  });

  // [text](url) for SAFE schemes only; anything else is left as its escaped text.
  s = s.replace(/\[([^\]]+?)\]\(([^)\s]+?)\)/g, (m, text, url) =>
    /^(https?:|mailto:|#|\/)/i.test(url) ? `<a href="${url}" rel="noopener">${text}</a>` : m,
  );

  s = s.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*\n]+?)\*/g, '<em>$1</em>');
  // _italic_ only when free-standing (NOT intraword) so `status_dashboard` survives intact.
  s = s.replace(/(^|[^\w`])_([^_\n]+?)_(?![\w])/g, (_, pre, body) => `${pre}<em>${body}</em>`);

  const restore = new RegExp(`${CODE_OPEN}(\\d+)${CODE_CLOSE}`, 'g');
  s = s.replace(restore, (_, i) => `<code>${codes[Number(i)]}</code>`);
  return s;
}

// Frontmatter (the leading ---...--- block) -> a small key/value table. Naive top-level
// YAML: `key: value` rows; any other line is shown raw (graceful). Pure.
function renderFrontmatter(fmLines) {
  const rows = [];
  for (const l of fmLines) {
    const m = /^([A-Za-z0-9_.-]+):\s*(.*)$/.exec(l);
    if (m) rows.push(`<tr><th>${escapeHtml(m[1])}</th><td>${inline(m[2])}</td></tr>`);
    else if (l.trim()) rows.push(`<tr><td colspan="2">${inline(l)}</td></tr>`);
  }
  return `<table class="frontmatter"><tbody>${rows.join('')}</tbody></table>`;
}

// A contiguous list starting at `start` -> { html, next }. Nesting is by indentation
// (a more-indented item attaches to the previous item). Pure.
function parseList(lines, start) {
  const first = listMarker(lines[start]);
  const baseIndent = first.indent;
  const tag = first.ordered ? 'ol' : 'ul';
  const items = [];
  let i = start;
  while (i < lines.length) {
    const m = listMarker(lines[i]);
    if (!m || m.indent < baseIndent) break;
    if (m.indent > baseIndent) {
      const nested = parseList(lines, i);
      if (items.length) items[items.length - 1].children.push(nested.html);
      else items.push({ content: '', children: [nested.html] });
      i = nested.next;
      continue;
    }
    items.push({ content: m.content, children: [] });
    i += 1;
  }
  const lis = items.map((it) => `<li>${inline(it.content)}${it.children.join('')}</li>`).join('');
  return { html: `<${tag}>${lis}</${tag}>`, next: i };
}

// renderMarkdown(md, opts) -> HTML string. opts.renderMermaid(src) (optional, injected so
// this stays a leaf) renders a `mermaid` fence; without it a mermaid fence degrades to a
// normal code block. Pure: deterministic, no node:fs / Date / Math.random / network.
export function renderMarkdown(md, opts = {}) {
  const renderMermaid = opts && opts.renderMermaid;
  const lines = String(md == null ? '' : md).replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0;

  // Frontmatter: ONLY when the very first line is `---` and a closing `---` exists.
  if (lines[0] === '---') {
    let j = 1;
    const fm = [];
    while (j < lines.length && lines[j] !== '---') {
      fm.push(lines[j]);
      j += 1;
    }
    if (j < lines.length) {
      out.push(renderFrontmatter(fm));
      i = j + 1;
    }
  }

  while (i < lines.length) {
    const line = lines[i];

    if (/^\s*$/.test(line)) {
      i += 1;
      continue;
    }

    // Code fence (``` optionally with a lang). A `mermaid` fence -> opts.renderMermaid.
    const fence = /^\s*```(.*)$/.exec(line);
    if (fence) {
      const lang = fence[1].trim();
      const body = [];
      i += 1;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        body.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1; // consume the closing ```
      const code = body.join('\n');
      if (lang.toLowerCase() === 'mermaid' && typeof renderMermaid === 'function') {
        out.push(`<div class="mermaid">${renderMermaid(code)}</div>`);
      } else {
        const cls = lang ? ` class="lang-${escapeHtml(lang)}"` : '';
        out.push(`<pre class="code"><code${cls}>${escapeHtml(code)}</code></pre>`);
      }
      continue;
    }

    // Horizontal rule (3+ of -, *, or _ alone on the line).
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      out.push('<hr>');
      i += 1;
      continue;
    }

    // ATX heading.
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      out.push(`<h${level}>${inline(h[2].replace(/\s+#+\s*$/, ''))}</h${level}>`);
      i += 1;
      continue;
    }

    // GFM pipe table (this line has a pipe and the next is a separator).
    if (line.indexOf('|') !== -1 && isTableSep(lines[i + 1])) {
      const header = splitRow(line).map((c) => c.trim());
      i += 2; // skip header + separator
      const rows = [];
      while (i < lines.length && lines[i].indexOf('|') !== -1 && !/^\s*$/.test(lines[i])) {
        rows.push(splitRow(lines[i]).map((c) => c.trim()));
        i += 1;
      }
      const thead = `<thead><tr>${header.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody>`;
      out.push(`<table>${thead}${tbody}</table>`);
      continue;
    }

    // Blockquote (recurse on the stripped inner text).
    if (/^\s*>/.test(line)) {
      const q = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        q.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      out.push(`<blockquote>${renderMarkdown(q.join('\n'), opts)}</blockquote>`);
      continue;
    }

    // List.
    if (listMarker(line)) {
      const parsed = parseList(lines, i);
      out.push(parsed.html);
      i = parsed.next;
      continue;
    }

    // Paragraph (until a blank line or the start of another block).
    const para = [];
    while (i < lines.length && !/^\s*$/.test(lines[i]) && !isBlockStart(lines[i], lines[i + 1])) {
      para.push(lines[i]);
      i += 1;
    }
    out.push(`<p>${inline(para.join('\n').trim()).replace(/\n/g, '<br>\n')}</p>`);
  }

  return out.join('\n');
}
