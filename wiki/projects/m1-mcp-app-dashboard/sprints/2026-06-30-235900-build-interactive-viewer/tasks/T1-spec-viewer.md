# T1 [spec] — the interactive multi-color viewer contract (spec-first)

**Op:** build · **Goal clause:** spec-first (schema §9). **Before any code**, extend
[[projects/m1-mcp-app-dashboard/spec]] with the loop-#12 delta, committed **before**
the `services/` edits (provable from `git log`).

## Do

- **§15** — the interactive multi-color viewer:
  - **§15.1 Multi-color.** The op-derivation rule (`op` = the first `-`-segment of
    the activity slug), the op→color map (known ops + a fallback for unknown), the
    card-key→tone map. State it is **pure presentation derived deterministically
    from the data** (no fabrication) → the §6 equivalence gate is **unchanged**;
    add the honest gate: one op chip per timeline row, so **chip count == activity
    count**.
  - **§15.2 Data layer.** `resolveDoc(wikiRoot, ref)` — resolve a ref (path
    relative to `wiki/`, `.md` omitted) to a file, trying `<ref>.md` then
    `<ref>/SKILL.md`, **path-confined** (reject `..`/leading-`/`/backslash via a
    charset allowlist **and** a resolved-path containment backstop). `getDoc(...)`
    → `{ ref, path, stem, title, bytes, lines, content }` or `null`. The existing
    `computeStats`/`listActivities`/`readActivity`/`buildModel` are **unchanged**.
    `status_item` is **generalized**: input `{ id }` (legacy activity, prepends
    `activities/`) **or** `{ ref }` (any wiki doc) → the §8 result shape (now a
    superset). Untrusted-input confine restated.
  - **§15.3 `src/md-render.js`.** Pure, **zero libraries, no `node:fs`**. The
    **supported subset**: frontmatter, headings, GFM pipe tables, ordered/unordered
    (nested) lists, code fences (a `mermaid` fence → §15.4), blockquote, hr,
    emphasis (`**bold**`/`*italic*`/`_italic_`/`` `code` ``), `[text](url)` (safe
    schemes only), `[[wikilink]]`/`[[wikilink|alias]]` → `<a data-ref="ref"
    href="/doc/ref">`. Everything is **HTML-escaped first**, then inline rules run
    on escaped text. **Graceful degradation:** anything outside the subset renders
    as escaped text — **no crash**. Deterministic.
  - **§15.4 `src/mermaid-svg.js`.** Pure, no `node:fs`. `mermaidToSvg(src)` renders
    **`flowchart`/`graph`** with direction **TD/TB/LR/RL/BT** to an inline **SVG
    string** (a simple layered layout; node boxes; edges with inline `<marker>`
    arrowheads — a **fragment** ref `url(#…)`, not external; edge labels). **All
    OTHER diagram types** (sequence/class/state/gantt/pie/er/…) → a **graceful
    fallback** (an honest "unsupported diagram type — showing source" block with the
    escaped source) — **no crash, no throw**. Deterministic.
  - **§15.5 The interactive client App.** One shared client runtime: a multi-color
    home view + **drill-down** — a click on a timeline **item**, a **related link**,
    or an in-doc `[[ref]]` calls `status_item` (`callServerTool`) and renders the
    resolved doc (md-render + mermaid-svg) into a **SINGLE `<iframe>`** (sandboxed,
    **no** `allow-scripts` → CSP-safe), with a **home↔item back-stack** ("Back") via
    **event delegation**. The honest boundary (the click→iframe→paint is
    user-verified; the smoke proves the renderers + data + bundle shape).
  - **§15.6 `--http /doc/<ref>`.** A server-rendered, self-contained doc page
    (md-render + mermaid-svg over the confined `getDoc`). **Self-containment is by
    RESOURCE REFERENCE** (no `<script src>`/`<link href>`/`url(http…)`) — **not** the
    bare-`http(s)://` test, because rendered wiki markdown legitimately contains
    external **hyperlink hrefs** (loop #11's lesson, applied to rendered content).
    Invalid/unknown ref → `404`.
- **§16** — the extended `verify_command`: the smoke now also asserts the renderers
  (node + `--http /doc` curl), `getDoc`/`resolveDoc`/`status_item`-by-ref (== `wc -c`
  re-count + confine negatives), the multi-color (chips/tones + chip count ==
  activity count), and the bundle (references `status_item` + the drill-down
  runtime), all by **equivalence**; prior assertions kept as **regression**. The
  honest boundary restated (host click→render user-verified).

## Verify (PASS/FAIL)

- [ ] §15.1–§15.6 + §16 present, each with an **exact, hand-reproducible rule**.
- [ ] States the renderers are **hand-rolled because CSP forbids the library**, and
      that each renderer has a **bounded** supported set with **graceful degradation**.
- [ ] States `getDoc`/`resolveDoc` are **new** and the four existing data-layer
      functions are **unchanged**.
- [ ] The §15.6 `/doc` self-containment is **by resource reference**, not bare URL.
- [ ] The commit lands **before** any `services/` code edit (git log order).
