// A pure, HAND-ROLLED mermaid -> inline-SVG renderer (spec.md §15.4). ZERO libraries,
// no `node:fs`, no `Date`, no `Math.random`, no network. HAND-ROLLED for the same reason
// as md-render: the ext-apps host iframe blocks `eval`, so a bundled `mermaid` library is
// not an option — the renderer must ship as plain, CSP-safe source.
//
// SUPPORTED: `flowchart` / `graph` with direction TD/TB/LR/RL/BT. Node shapes
// A[rect] / A(round) / A((circle)) / A{diamond}; edges A-->B, A-->|label|B,
// A-- label -->B, A---B. A simple LAYERED layout (longest-path rank, cycle-safe); inline
// `<marker>` arrowheads referenced by url(#…) — a same-document FRAGMENT, not external.
//
// UNSUPPORTED diagram types (sequence/class/state/gantt/pie/er/journey/…) -> a graceful
// fallback block (an honest "unsupported" note + the escaped source). NEVER throws.
//
// This is a heuristic layout, NOT Mermaid's engine; shapes are approximated. Stated so
// the boundary is honest. Pure & deterministic: node order = appearance order, ranks are
// relaxed deterministically, the marker id is fixed -> two renders are byte-identical.

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ARROW_ID = 'm1-mermaid-arrow';
const NODE_H = 38;
const MARGIN = 16;

function nodeWidth(label) {
  return Math.max(70, label.length * 8 + 24);
}

// Graceful fallback for an unsupported diagram type (or a parse we decline). No throw.
function fallback(type, src) {
  return (
    `<div class="mermaid-fallback">` +
    `<p class="mermaid-note">Unsupported mermaid diagram type: ${escapeHtml(type)} — showing source.</p>` +
    `<pre class="code"><code>${escapeHtml(src)}</code></pre></div>`
  );
}

// Parse a node token ("A", "A[Label]", "A(L)", "A((L))", "A{L}") -> id, registering it.
function parseNode(token, nodes) {
  const t = token.trim();
  const idm = /^([A-Za-z0-9_]+)/.exec(t);
  if (!idm) return null;
  const id = idm[1];
  const rest = t.slice(id.length);
  let label = id;
  let shape = 'rect';
  let m;
  if ((m = /^\(\((.*)\)\)$/.exec(rest))) { label = m[1]; shape = 'circle'; }
  else if ((m = /^\[(.*)\]$/.exec(rest))) { label = m[1]; shape = 'rect'; }
  else if ((m = /^\((.*)\)$/.exec(rest))) { label = m[1]; shape = 'round'; }
  else if ((m = /^\{\{(.*)\}\}$/.exec(rest))) { label = m[1]; shape = 'diamond'; }
  else if ((m = /^\{(.*)\}$/.exec(rest))) { label = m[1]; shape = 'diamond'; }
  label = label.replace(/^"(.*)"$/, '$1').trim() || id;
  if (!nodes.has(id)) nodes.set(id, { id, label, shape });
  else if (rest) nodes.get(id).label = label; // a later def supplies the label
  return id;
}

// Parse one statement into nodes + edges. Normalizes "A-- text -->B" to "A-->|text|B".
function parseStatement(raw, nodes, edges) {
  let stmt = raw.trim();
  if (!stmt) return;
  stmt = stmt
    .replace(/\s*--\s+(.+?)\s+--+>\s*/g, ' -->|$1| ')
    .replace(/\s*-\.\s*(.+?)\s*\.->\s*/g, ' -.->|$1| ')
    .replace(/\s*==\s+(.+?)\s+=+>\s*/g, ' ==>|$1| ');
  const m = /^(.+?)\s*(-+>|-\.->|=+>|-{2,3}|={2,3})\s*(?:\|\s*([^|]*?)\s*\|)?\s*(.+)$/.exec(stmt);
  if (m && /[A-Za-z0-9_]/.test(m[1]) && /[A-Za-z0-9_]/.test(m[4])) {
    const a = parseNode(m[1], nodes);
    const b = parseNode(m[4], nodes);
    if (a && b) edges.push({ from: a, to: b, label: (m[3] || '').trim() });
    return;
  }
  parseNode(stmt, nodes); // a lone node declaration
}

// The boundary point of target box `t` on the segment coming from (sx,sy). Pure geometry.
function edgePoint(sx, sy, t) {
  const dx = sx - t.cx;
  const dy = sy - t.cy;
  if (dx === 0 && dy === 0) return { x: t.cx, y: t.cy };
  const hw = t.w / 2 + 2;
  const hh = t.h / 2 + 2;
  const scale = 1 / Math.max(Math.abs(dx) / hw, Math.abs(dy) / hh);
  return { x: t.cx + dx * scale, y: t.cy + dy * scale };
}

export function mermaidToSvg(src) {
  const text = String(src == null ? '' : src);
  try {
    const lines = text
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('%%'));
    if (!lines.length) return fallback('empty', text);

    const header = /^(flowchart|graph)\b\s*(TB|TD|BT|RL|LR)?/i.exec(lines[0]);
    if (!header) return fallback(lines[0].split(/\s+/)[0] || 'unknown', text);
    const dir = (header[2] || 'TD').toUpperCase();

    // Statements: the remainder of line 0 after the header + every later line, split on `;`.
    const nodes = new Map();
    const edges = [];
    const stmts = [lines[0].slice(header[0].length), ...lines.slice(1)]
      .join('\n')
      .split(/[;\n]/);
    for (const s of stmts) parseStatement(s, nodes, edges);
    if (!nodes.size) return fallback(header[1], text);

    const order = [...nodes.keys()];

    // Longest-path layer assignment, cycle-safe (capped relaxation).
    const layer = new Map(order.map((id) => [id, 0]));
    for (let iter = 0; iter < order.length; iter += 1) {
      let changed = false;
      for (const e of edges) {
        if (nodes.has(e.from) && nodes.has(e.to) && layer.get(e.to) < layer.get(e.from) + 1) {
          layer.set(e.to, layer.get(e.from) + 1);
          changed = true;
        }
      }
      if (!changed) break;
    }

    // Group by layer (insertion order within a layer).
    const maxLayer = Math.max(0, ...order.map((id) => layer.get(id)));
    const byLayer = [];
    for (let L = 0; L <= maxLayer; L += 1) byLayer.push(order.filter((id) => layer.get(id) === L));
    const maxNodeW = Math.max(...order.map((id) => nodeWidth(nodes.get(id).label)));
    const horizontal = dir === 'LR' || dir === 'RL';

    // Position each node deterministically along the direction.
    const pos = new Map();
    const slot = horizontal ? NODE_H + 22 : maxNodeW + 34;
    const step = horizontal ? maxNodeW + 80 : NODE_H + 64;
    byLayer.forEach((idsRaw, L) => {
      const ids = idsRaw;
      const lr = dir === 'RL' || dir === 'BT' ? maxLayer - L : L;
      ids.forEach((id, k) => {
        const w = nodeWidth(nodes.get(id).label);
        const along = MARGIN + lr * step + (horizontal ? maxNodeW : NODE_H) / 2;
        const across = MARGIN + k * slot + slot / 2;
        const cx = horizontal ? along : across;
        const cy = horizontal ? across : along;
        pos.set(id, { ...nodes.get(id), cx, cy, w, h: NODE_H });
      });
    });

    // Canvas size.
    let width = 0;
    let height = 0;
    for (const p of pos.values()) {
      width = Math.max(width, p.cx + p.w / 2 + MARGIN);
      height = Math.max(height, p.cy + p.h / 2 + MARGIN);
    }
    width = Math.ceil(width);
    height = Math.ceil(height);

    // Draw edges (under the nodes).
    const edgeSvg = edges
      .map((e) => {
        const s = pos.get(e.from);
        const t = pos.get(e.to);
        if (!s || !t) return '';
        const a = edgePoint(t.cx, t.cy, s);
        const b = edgePoint(s.cx, s.cy, t);
        const mid = `${(a.x + b.x) / 2}`;
        const midy = `${(a.y + b.y) / 2}`;
        const lbl = e.label
          ? `<text class="medge-label" x="${mid}" y="${midy}" text-anchor="middle" dominant-baseline="middle">${escapeHtml(e.label)}</text>`
          : '';
        return (
          `<line class="medge" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" ` +
          `marker-end="url(#${ARROW_ID})" />${lbl}`
        );
      })
      .join('');

    // Draw nodes.
    const nodeSvg = order
      .map((id) => {
        const p = pos.get(id);
        const x = p.cx - p.w / 2;
        const y = p.cy - p.h / 2;
        const label = `<text class="mnode-label" x="${p.cx}" y="${p.cy}" text-anchor="middle" dominant-baseline="middle">${escapeHtml(p.label)}</text>`;
        let shape;
        if (p.shape === 'diamond') {
          shape = `<polygon class="mnode mnode-diamond" points="${p.cx},${y} ${x + p.w},${p.cy} ${p.cx},${y + p.h} ${x},${p.cy}" />`;
        } else {
          const rx = p.shape === 'round' || p.shape === 'circle' ? p.h / 2 : 6;
          shape = `<rect class="mnode" x="${x}" y="${y}" width="${p.w}" height="${p.h}" rx="${rx}" ry="${rx}" />`;
        }
        return shape + label;
      })
      .join('');

    // No xmlns: inline SVG inside an HTML document needs none, and omitting it keeps the
    // output free of any `http(s)://` literal (the SVG is embedded, never a standalone file).
    return (
      `<svg class="mermaid-svg" ` +
      `viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" ` +
      `aria-label="flowchart ${dir}">` +
      `<defs><marker id="${ARROW_ID}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" ` +
      `markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" /></marker></defs>` +
      edgeSvg +
      nodeSvg +
      `</svg>`
    );
  } catch (err) {
    // Honest: never crash. Any unexpected parse/layout error -> the graceful fallback.
    return fallback('render-error', text);
  }
}
