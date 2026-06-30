# T3 [build: mermaid-svg] — the hand-rolled mermaid→SVG renderer

**Op:** build · **Goal clause #4.** Add `src/mermaid-svg.js`: a **pure**, **no
`node:fs`** mermaid→SVG renderer.

## Do

- `mermaidToSvg(src)` → string. Parse the header (`flowchart|graph` + direction
  `TD|TB|LR|RL|BT`, default `TD`). Parse node defs (`A[label]`/`A(label)`/`A{label}`/
  `A((label))`, default label = id) + edges (`A --> B`, `A -->|label| B`,
  `A -- label --> B`, `A --- B`).
- **Layered layout:** rank nodes by longest-path from the roots (cycle-safe);
  position layers along the direction (TD/TB vertical, LR/RL horizontal; RL/BT
  reverse the axis). Draw rounded `<rect>` nodes (diamond → `<polygon>`), `<text>`
  labels (escaped), edges as `<line>`/`<path>` with an inline `<marker>` arrowhead
  (`url(#…)` — a **fragment**, not external) + edge labels.
- **Unsupported diagram type** (sequence/class/state/gantt/pie/er/journey/…) → a
  **graceful fallback** string: an honest "Unsupported mermaid diagram type: <type>"
  + the **escaped source** in a `<pre>`. **Never throw, never crash.**
- Pure: no `Date`, no `Math.random`, no `node:fs`, no network. Deterministic. No
  external resource reference (the only `url(#…)` is a same-document fragment).

## Verify (PASS/FAIL) — by `node`

- [ ] `flowchart TD\n A[Start] --> B[End]` → contains `<svg`, `Start`, `End`, an
      edge (`<line`/`<path`), and a `<marker` arrowhead.
- [ ] Each of **TD/TB/LR/RL/BT** yields an `<svg` (no throw).
- [ ] `graph LR\n A -->|yes| B` → the edge label `yes` is present.
- [ ] `sequenceDiagram\n A->>B: hi` → a **graceful fallback** (contains
      "Unsupported"/"unsupported" and the source `A->>B`), **does not throw**, and is
      **not** a flowchart `<svg>` graph.
- [ ] Labels with `<`,`&`,`"` are **escaped** in the SVG text.
- [ ] Two renders identical; `grep` shows no `node:fs`/`Date`/`Math.random`; no
      `url(http` / `<script src` / `<link href` in the output.
