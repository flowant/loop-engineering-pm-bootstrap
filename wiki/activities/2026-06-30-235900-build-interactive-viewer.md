# Activity — loop #12: build the interactive multi-color viewer (fifth `build`)

_5W1H record of the twelfth operating loop. Op: **build** (the **fifth** — extends the
existing product `m1-mcp-app-dashboard`). Previous:
[[activities/2026-06-30-235500-build-bundle-client-app]] (loop #11). Sprint:
[[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235900-build-interactive-viewer/sprint]]._

## Who / When

The operator (a human validating the Loop Engineering methodology, `validate-en/run-3-1-3-2`
— the `services/` variant) + the LLM agent. The twelfth loop, immediately after loop #11
(the bundled client App). Branch `validate-en/run-3-1-3-2`; not pushed.

## What (the human asked) — prompt verbatim

> Run the TWELFTH sprint (loop #12). Turn the static single-color read-only view into an
> interactive, MULTI-COLOR VIEWER:
> 1. Multi-color redesign: per-op color chips + card tones.
> 2. Drill-down: clicking an item / a related link / a `[[ref]]` calls `status_item` and
>    renders it in a SINGLE iframe with a home<->item back-stack ("Back"), via event
>    delegation in a client-side runtime.
> 3. A pure HAND-ROLLED markdown renderer `src/md-render.js` — ZERO libraries, no `node:fs`:
>    headings, tables, lists, code fences, blockquote, hr, frontmatter, emphasis, `[[wikilink]]`.
> 4. A pure HAND-ROLLED mermaid->SVG renderer `src/mermaid-svg.js`: render flowchart / graph
>    (TD/TB/LR/RL/BT) to an SVG string; UNSUPPORTED diagram types fall back gracefully
>    (honest, no crash).
> 5. Read-only data-layer `getDoc`/`resolveDoc` (existing functions unchanged) + generalize
>    `status_item` (by stem + ref) + a `--http /doc/<ref>` route.
> Everything CSP-safe: inline SVG/CSS only, zero external CDN/library (the host iframe blocks
> eval, so no marked/mermaid libs). Spec-first; smoke + verify_command; report the real
> count. Still READ-ONLY (editing comes in a later loop). Close the sprint.

(Plus the standing **build-sprint rules**: branch `validate-en/run-3-1-3-2`, commit step by
step with rich before/after messages, do not squash; **code lives outside the wiki** under
`services/m1-mcp-app-dashboard/`; **spec-first**; **deterministic smoke** over the real
interface reporting the real PASS count; **English only**; a remote exists but **do not
push**; honest retro; state the **host-render honest boundary** plainly.)

## Why

Loops #8–#11 grew a deterministic, read-only MCP App over the wiki, but its UI was a
**static, single-grey** dashboard with nothing clickable — you could see the counts and the
timeline, but not **open** anything, and color carried no meaning. This loop makes it an
**interactive, multi-color viewer** while keeping every surface a **pure function of the
wiki files** (still read-only; editing is a later loop). The renderers are **hand-rolled**
because the ext-apps host iframe blocks `eval` — a bundled `marked`/`mermaid` is impossible
(CSP-safe = plain, inline source only). That constraint is the loop's defining technical fact.

## How (what the LLM did) — summary

Ran it as one sprint, **spec-first**, six tasks each its own commit (no squash):

- **T1 [spec]** — extended [[projects/m1-mcp-app-dashboard/spec]] with **§15–§16** (the
  interactive multi-color viewer + the extended `verify_command`), committed **before** any
  `services/` code (`git log`: `spec(T1)` precedes every `build(T*)`).
- **T2 [build]** — `src/md-render.js`: a pure, leaf, `node:fs`-free hand-rolled markdown→HTML
  renderer (frontmatter, headings, GFM tables, nested lists, code fences [a `mermaid` fence
  → an injected hook], blockquote, hr, emphasis, `[text](url)`, `[[wikilink]]`→`data-ref`
  anchor). HTML-escape-first; code spans fenced behind **PUA sentinels built with
  `String.fromCharCode`** (so the source stays grep-clean — no literal NUL/PUA — and
  emphasis never bleeds into code; `_italic_` only free-standing so `snake_case` survives).
  Graceful: anything outside the subset → escaped text, never a crash.
- **T3 [build]** — `src/mermaid-svg.js`: a pure hand-rolled mermaid→inline-SVG renderer —
  `flowchart`/`graph` TD/TB/LR/RL/BT, a layered layout, inline `<marker>` arrowheads
  (`url(#…)` = a same-document fragment, not external), no `xmlns` so **zero `http(s)://`
  literal**. **Unsupported** diagram types → a graceful fallback (names the type + the
  escaped source), **never throws** (the whole render is wrapped).
- **T4 [build]** — `wiki-stats.js`: **added** `resolveDoc`/`getDoc` (path-confined: a
  charset allowlist + a `..`/empty-segment ban + a containment backstop), the four existing
  functions **unchanged** (diff `+52/-0`). `render-html.js`: multi-color (op chips via
  `opOf(slug)` + `OP_COLORS`+fallback, card tones via `CARD_TONES`, CSS generated from the
  maps) + `docBodyHTML`/`renderDocHTML` (md-render + mermaid-svg); still pure, browser-bundlable.
- **T5 [build]** — a shared **`ui/client-runtime.js`** wires the interactive viewer: the
  multi-color home view + **drill-down via event delegation** into **one reusable sandboxed
  `<iframe>`** (no `allow-scripts` → no `eval`) with a **home↔item back-stack** ("Back").
  `dashboard.js`/`list.js` became thin entries. `server.js`: **`status_item` generalized**
  (`{id}` legacy **or** `{ref}` any wiki doc) + a **`--http /doc/<ref>`** route
  (server-rendered, self-contained **by resource reference**). Versions → `0.5.0`; bundles
  rebuilt.
- **T6 [smoke]** — extended `test/smoke.mjs` with **42** new assertions, all by
  **equivalence** (the ground truth — a concept's byte size, each activity's op — recomputed
  by shell `ls`/`wc`/`sed`, a different code path): md-render + mermaid-svg in node, the
  data layer + `status_item`-by-ref over real JSON-RPC, `--http /doc` over real curl, the
  multi-color (chip count == activities; every op == the independent first-slug-segment),
  the bundle now referencing `status_item` + an iframe runtime, and every prior assertion as
  regression. Ran the `verify_command`: **`smoke PASS 107/107`, exit 0** (literal output).

## Result

**Goal met in full.** The m1 App UI is now an interactive, multi-color, read-only viewer —
per-op chips + card tones, drill-down into any wiki doc (rendered by the two hand-rolled
pure renderers) in a single iframe with a home↔item back-stack, plus `getDoc`/`resolveDoc`,
a generalized `status_item`, and a `--http /doc/<ref>` route. Spec **delta committed before
the code**; the data layer + renderers stay a **pure function of the wiki files**; the
equivalence smoke is at **107/107** (up from 65/65), proven over real JSON-RPC + node import
+ curl. **Fifth build → no new skill**; **dogfooded [[skills/build-mcp-tool]] → v4** (the
hand-rolled-renderer-under-CSP discipline + the interactive-runtime boundary; the data-layer
/ spec-first / equivalence core **unchanged**). **Honest boundary:** the smoke proves the
server side + the pure renderers in node + the `--http /doc` curl; whether **Claude Desktop
opens the App session, handles a click, swaps the iframe, and paints** is **user-verified**
(rebuild + restart) — loop #10/#11's boundary, one layer deeper (from "renders" to "handles
interaction"). Inventory: **3 sources · 7 concepts · 4 skills · 13 activities · 12 sprints
(7 common + 5 project) · 1 project · 1 code product**.

See the sprint's **Retro** for the gap accounting and the skill dogfood-fix detail.
