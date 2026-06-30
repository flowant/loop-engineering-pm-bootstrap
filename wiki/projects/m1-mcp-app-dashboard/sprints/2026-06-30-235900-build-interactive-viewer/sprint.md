# Sprint — Interactive multi-color viewer (loop #12, fifth BUILD)

_**Project** sprint · `projects/m1-mcp-app-dashboard/sprints/2026-06-30-235900-build-interactive-viewer/`.
Twelfth operating loop. Op kind: **build** — the **fifth** time this methodology
builds/extends a software product. Loops #1–#3 `ingest`, #4–#5 `query`, #6 `lint`,
#7 `refactor`, #8 first `build`, #9 second, #10 third (the ext-apps App surface),
#11 fourth (the bundled client App). This loop **extends** the existing product
`m1-mcp-app-dashboard`. Still **READ-ONLY** (editing is a later loop)._

## Goal

Loops #8–#11 built a **single-color, static** dashboard: five count cards + an
activity timeline, the same one shade of grey, with no way to open anything. This
loop turns it into an **interactive, MULTI-COLOR VIEWER** — still a pure,
read-only function of the wiki files. Five clauses:

1. **Multi-color redesign.** Per-**op** color chips on every timeline row (the op
   = the first `-`-segment of the activity slug: `bootstrap`/`ingest`/`query`/
   `lint`/`refactor`/`build`/…) + per-card **tones** for the five counts. The
   colors are **pure presentation** derived deterministically from the data (op
   from slug; tone from card key) — they fabricate **nothing**, so the
   equivalence gate (counts == an independent re-count) is **untouched**.
2. **Drill-down.** Clicking a timeline **item**, a **related link**, or a
   `[[ref]]` inside a rendered doc calls **`status_item`** and renders the
   resolved doc in a **SINGLE `<iframe>`** with a **home↔item back-stack**
   ("Back"), all via **event delegation** in a client-side runtime. One view
   container, swapped between the home dashboard and the drilled-down doc;
   `[[ref]]`-in-doc clicks push another frame (home → A → B → Back → A → …).
3. **A pure HAND-ROLLED markdown renderer `src/md-render.js`** — **ZERO
   libraries, no `node:fs`**: frontmatter, headings, tables, lists, code fences,
   blockquote, hr, emphasis (`**bold**`/`*italic*`/`` `code` ``), `[text](url)`,
   and **`[[wikilink]]`**. A mermaid code fence is handed to §4. Everything else
   degrades **gracefully** (escaped text, no crash). HTML-escaped, deterministic.
4. **A pure HAND-ROLLED mermaid→SVG renderer `src/mermaid-svg.js`** — pure, no
   `node:fs`: render **flowchart / graph** with direction **TD/TB/LR/RL/BT** to an
   inline **SVG string** (a simple layered layout, inline `<marker>` arrowheads —
   a fragment ref, not external). **UNSUPPORTED** diagram types (sequence, class,
   gantt, pie, …) **fall back gracefully** — an honest "unsupported, showing
   source" block, **no crash**.
5. **Read-only data layer `getDoc` / `resolveDoc`** (the existing functions
   `computeStats`/`listActivities`/`readActivity`/`buildModel` are **unchanged**)
   + **generalize `status_item`** to resolve **by stem + ref** (a legacy activity
   `{id}` **or** any wiki doc `{ref}`, path-confined) + a **`--http /doc/<ref>`**
   route that server-renders the resolved doc (md-render + mermaid-svg).

Everything stays **CSP-safe**: inline SVG/CSS only, **zero external CDN/library**
(the host iframe blocks `eval`, so no `marked`/`mermaid` libraries — that is
**why** §3/§4 are hand-rolled). The data layer + renderers stay a **pure function
of the wiki files** (no LLM, no clock, no random, no network, no write), so §6's
equivalence principle applies to every new surface.

**Spec-first** (schema §9): the §15–§16 delta is committed **before** the code it
governs (provable from `git log`). The loop ends with a **deterministic smoke**
over the real interface (JSON-RPC + `node` import + `curl`) that asserts by
**equivalence** (never a hard-coded number) and reports an **honest** PASS count.

**Honest boundary (stated up front).** The smoke proves the **server side + the
pure renderers in node**: `md-render`/`mermaid-svg` produce the right strings
(asserted directly in node **and** over `--http /doc` via `curl`); `getDoc`/
`resolveDoc`/`status_item`-by-ref resolve + confine correctly; the multi-color
chips/tones are present and the chip count == the activity count; the bundle is
still a self-contained client App that now also references `status_item` + the
drill-down runtime. It does **NOT** prove that **Claude Desktop actually opens the
App session, handles a click, swaps the iframe, and paints** — the interactive
drill-down (clicks, the single iframe, the back-stack, event delegation in a real
DOM) needs a real host + browser, neither in a `node` smoke. That is
**user-verified** (rebuild + restart the host). This persists loop #10/#11's
boundary, one layer deeper: the bytes now carry an interactive runtime, but the
host's actual click→render is still the human's part.

Tasks, each its own commit (rich before/after messages — video narration; **do not squash**):

1. **T1 [spec]** — **before any code**, extend [[projects/m1-mcp-app-dashboard/spec]]:
   **§15** the interactive multi-color viewer (§15.1 multi-color: op→chip + card
   tones, derived deterministically, equivalence-safe; §15.2 the data-layer
   `resolveDoc`/`getDoc` + `status_item` generalized by stem+ref, path-confined;
   §15.3 the hand-rolled `src/md-render.js` supported subset + graceful
   degradation; §15.4 the hand-rolled `src/mermaid-svg.js` supported
   flowchart/graph + directions, unsupported→graceful; §15.5 the interactive
   client App — single iframe, home↔item back-stack, event delegation, honest
   boundary; §15.6 the `--http /doc/<ref>` route, **self-contained by resource
   reference**, confined) + **§16** the extended `verify_command`. Committed
   **before** the code (provable from `git log`).
2. **T2 [build: md-render]** — `src/md-render.js`: the pure, **dependency-free**,
   `node:fs`-free hand-rolled markdown renderer (the §15.3 subset + graceful
   degradation + HTML-escaping + determinism). Verified by `node`.
3. **T3 [build: mermaid-svg]** — `src/mermaid-svg.js`: the pure, **dependency-free**,
   `node:fs`-free hand-rolled mermaid→SVG renderer (flowchart/graph + TD/TB/LR/RL/BT
   → inline SVG; unsupported → graceful fallback, no crash). Verified by `node`.
4. **T4 [build: data + colors]** — `src/wiki-stats.js`: **add** `resolveDoc` +
   `getDoc` (the existing functions **unchanged**). `src/render-html.js`: add the
   op→color + card-tone maps + the multi-color chips/tones, and the doc renderers
   (`docBodyHTML` / `renderDocHTML`, using md-render + mermaid-svg) — still pure,
   browser-bundlable. Verified by `node`.
5. **T5 [build: client App + server]** — a shared `ui/` client runtime that wires
   the drill-down (single iframe, back-stack, event delegation, `callServerTool`
   `status_item`); both client Apps mount it. `src/server.js`: **generalize
   `status_item`** (accept `{id}` legacy **or** `{ref}`, confined via the data
   layer) + add the **`--http /doc/<ref>`** route (server-rendered, confined,
   self-contained by resource reference). Rebuild the bundles. README updated.
6. **T6 [smoke]** — extend `test/smoke.mjs`: assert (a) `md-render` over real wiki
   docs + crafted cases (structures, escaping, `[[wikilink]]`→`data-ref`,
   determinism, pure); (b) `mermaid-svg` flowchart per direction + edge labels +
   **graceful unsupported fallback** + determinism + pure; (c) `getDoc`/
   `resolveDoc` + `status_item`-by-ref over real JSON-RPC == `wc -c` re-count +
   path-confine negatives; (d) `--http /doc/<ref>` over **real curl** (renders,
   self-contained **by resource reference**, confined, deterministic); (e)
   multi-color chips/tones present, chip count == activity count; (f) the bundle
   references `status_item` + the drill-down runtime; (g) every prior assertion as
   **regression**. Run the `verify_command`; **report the real PASS count**.

Then **record** a 5W1H activity (human prompt verbatim, actions summarized),
register loop #12 in [[index]], and write a **retro** that **dogfoods
[[skills/build-mcp-tool]]** (the fifth build — fix-or-no-change, decided honestly
in the retro, not pre-committed), then closes the sprint.

## Context (recall)

Recall scanned the spine ([[index]] + the `activities/` timeline) + all eleven
prior loops + the four skills + the schema (`/CLAUDE.md` §5/§7/§9) + the existing
product (`services/m1-mcp-app-dashboard/` + [[projects/m1-mcp-app-dashboard/spec]]
§1–§14).

- **The arc so far:** bootstrap → #1–#3 ingest → #4–#5 query → #6 lint → #7
  refactor → #8 first build (`status_dashboard`, smoke 14/14, no skill) → #9
  second build (views + `--http`, smoke 36/36, **minted [[skills/build-mcp-tool]]**)
  → #10 third build (ext-apps App surface, smoke 52/52, **dogfood → v2**) → #11
  fourth build (bundled client App, smoke 65/65, **dogfood → v3**).
- **Loop #12 extends, it does not start a project.** Same `<project-id>`, same
  `services/` tree, same wiki namespace. The spec **co-evolves** (schema §3 / §9
  spec-first): a §15–§16 delta committed before the code.
- **What is new here, mechanically.** The first build with substantial
  **hand-rolled pure renderers** (`md-render`, `mermaid-svg`) — forced by the
  CSP/`eval` ban, which rules out `marked`/`mermaid` — and the first **read-only
  drill-down/navigation** interaction (single iframe + back-stack + event
  delegation). The data layer stays pure; the renderers are pure (no `node:fs`),
  so they are unit-testable in **node** and the smoke asserts them directly + over
  `--http /doc` via `curl`.
- **The load-bearing constraint is still determinism.** Existing data-layer
  functions are **unchanged**; `resolveDoc`/`getDoc` are new but pure + confined;
  the colors are deterministic functions of the data; the renderers are pure. So
  every new surface is assertable by **equivalence** (output == an independent
  re-count), which survives the wiki growing within this loop.
- **Skill genesis (honest): a dogfood, decided in the retro.** `build` is now done
  **five** times; the skill exists. The evolve step runs the build *through*
  [[skills/build-mcp-tool]]; whether the dogfood surfaces a real gap (e.g. the
  skill names no honesty discipline for a **hand-rolled renderer under a CSP ban** —
  document the supported subset, test graceful degradation, don't claim a full
  engine) → **fix**, or surfaces none → **no-change**, is decided **honestly in the
  retro**, not pre-committed. No new skill this loop (fifth build).

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. No new runtime dependency (the
  renderers are hand-rolled; `vite`/`vite-plugin-singlefile` devDeps already
  present). A spec delta; 2 new pure modules (`md-render.js`, `mermaid-svg.js`); 2
  edited src files (`wiki-stats.js` +`getDoc`/`resolveDoc`, `render-html.js`
  +colors/doc); a shared `ui/` client runtime + 2 thin entry `.js`; 1 edited
  `server.js` (`status_item` by ref + `/doc`); the smoke extended; README; one
  activity; spine edits; one retro; the build skill dogfooded. No external fetch,
  no agent fan-out. Node v24.
- **Termination:** goal met = (1) spec §15–§16 committed **before** the code; (2)
  `src/md-render.js` pure + `node:fs`-free, the §15.3 subset + graceful
  degradation; (3) `src/mermaid-svg.js` pure + `node:fs`-free, flowchart/graph +
  5 directions → SVG, unsupported → graceful; (4) `resolveDoc`/`getDoc` added (old
  functions unchanged), `status_item` resolves by stem+ref + confined, multi-color
  chips/tones in the render, `--http /doc/<ref>` route live; (5) the client App is
  an interactive viewer (single iframe + back-stack + event delegation) bundled
  self-contained; (6) the smoke asserts the renderers (node + `--http /doc` curl) +
  data layer + multi-color + the bundle + all prior regression by **equivalence**,
  **reports an honest PASS count**; (7) 5W1H activity + [[index]] updated; (8)
  retro written, **[[skills/build-mcp-tool]] dogfooded** (fix-or-no-change, honest;
  no new skill), the **honest boundary** (host click→render still user-verified)
  recorded.
- **Re-run safety:** checkpoint below; every task is an idempotent file write; the
  smoke rebuilds `dist/` and is read-only over the wiki (it recounts live, so it
  passes before and after the record step adds this loop's activity).
  `node_modules`/`dist` gitignored; `git add` uses explicit pathspecs (no
  `.obsidian`/junk).

## Checkpoint

- [ ] Plan — sprint scaffold created (this file + 6 task files).
- [ ] T1 — `spec.md` extended (§15 viewer + §16 extended `verify_command`) **before** any code. [spec]
- [ ] T2 — `src/md-render.js` (pure, `node:fs`-free hand-rolled markdown). [build: md-render]
- [ ] T3 — `src/mermaid-svg.js` (pure, `node:fs`-free hand-rolled mermaid→SVG). [build: mermaid-svg]
- [ ] T4 — `wiki-stats.js` +`resolveDoc`/`getDoc`; `render-html.js` +colors/doc renderers. [build: data + colors]
- [ ] T5 — client runtime (drill-down/iframe/back-stack) + `server.js` `status_item`-by-ref + `/doc`; bundles rebuilt; README. [build: client App + server]
- [ ] T6 — `smoke.mjs` extended + `verify_command` run; **smoke PASS N/N, exit 0**. [smoke]
- [ ] Record — 5W1H activity + loop #12 registered in [[index]] Activities.
- [ ] Retro — loop #12 closed; **[[skills/build-mcp-tool]] dogfooded** (fix-or-no-change, honest; no new skill); host-render boundary recorded.

## Task index

- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235900-build-interactive-viewer/tasks/T1-spec-viewer]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235900-build-interactive-viewer/tasks/T2-md-render]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235900-build-interactive-viewer/tasks/T3-mermaid-svg]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235900-build-interactive-viewer/tasks/T4-data-and-colors]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235900-build-interactive-viewer/tasks/T5-client-app-and-server]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-235900-build-interactive-viewer/tasks/T6-smoke]]

## Log

_(filled as tasks complete; newest at the bottom)_

- Plan done — sprint scaffold created (this file + 6 task files), extending the
  **existing** product (loops #8–#11). Recall captured (spine + all eleven loops +
  four skills + schema §5/§7/§9 + the existing `services/m1-mcp-app-dashboard/` +
  spec §1–§14). Fixed up front: the renderers are **hand-rolled** because the
  CSP/`eval` ban rules out `marked`/`mermaid`; the determinism constraint (existing
  data-layer functions untouched, new functions pure + confined, colors
  deterministic, renderers pure → equivalence smoke survives); the **honest skill
  verdict decided in the retro** (fifth build → no new skill; dogfood
  [[skills/build-mcp-tool]], fix-or-no-change honestly); and the honest boundary up
  front — the smoke proves the **server side + the pure renderers in node + the
  `--http /doc` curl**, **not** whether a host handles a click, swaps the iframe,
  and paints (that is user-verified).

## Result

_(filled at close)_

## Retro

_(filled at close)_
