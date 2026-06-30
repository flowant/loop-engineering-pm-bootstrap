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

- [x] Plan — sprint scaffold created (this file + 6 task files).
- [x] T1 — `spec.md` extended (§15 viewer + §16 extended `verify_command`) **before** any code (`spec(T1)` precedes every `build(T*)` in `git log`). [spec]
- [x] T2 — `src/md-render.js` (pure, `node:fs`-free hand-rolled markdown; 30/30 node probe + all 97 wiki docs render). [build: md-render]
- [x] T3 — `src/mermaid-svg.js` (pure, `node:fs`-free hand-rolled mermaid→SVG; flowchart + 5 dirs + graceful fallback). [build: mermaid-svg]
- [x] T4 — `wiki-stats.js` +`resolveDoc`/`getDoc` (existing fns `+52/-0`); `render-html.js` +multi-color +doc renderers. [build: data + colors]
- [x] T5 — client runtime (drill-down/single iframe/back-stack/event delegation) + `server.js` `status_item`-by-ref + `/doc`; bundles rebuilt; README. [build: client App + server]
- [x] T6 — `smoke.mjs` extended (+42 assertions) + `verify_command` run; **smoke PASS 107/107, exit 0**. [smoke]
- [x] Record — 5W1H activity [[activities/2026-06-30-235900-build-interactive-viewer]] + loop #12 registered in [[index]] Activities; re-ran the smoke after the record write (activities 12→13) → still **107/107** (equivalence held).
- [x] Retro — loop #12 closed; **[[skills/build-mcp-tool]] dogfooded → v4** (no new skill — fifth build); host click→render boundary recorded.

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
- T1 done [spec] — extended [[projects/m1-mcp-app-dashboard/spec]] **before any code**
  (spec-first, schema §9 — `spec(T1)` precedes every `build(T*)` in `git log`). Added **§15**
  (§15.1 multi-color: op→chip + card tones, derived deterministically, equivalence-safe;
  §15.2 `resolveDoc`/`getDoc` + `status_item` by stem+ref, confined; §15.3 the hand-rolled
  `md-render` subset + graceful degradation; §15.4 the hand-rolled `mermaid-svg` + graceful
  unsupported; §15.5 the interactive client App — single iframe, back-stack, event
  delegation; §15.6 `--http /doc/<ref>`, self-contained **by resource reference**; §15.7 the
  honest boundary) + **§16** the extended `verify_command`. §1 history note updated.
- T2 done [build: md-render] — `src/md-render.js`, a pure leaf module (imports nothing,
  `node:fs`-free). Escape-first; code spans fenced behind **PUA sentinels via
  `String.fromCharCode`** (caught + fixed a first-draft bug where the sentinels were stripped
  on write → would have wrapped every digit in `<code>`; the rewrite keeps the source
  grep-clean — verified **0** PUA/NUL chars in source). `_italic_` only free-standing so
  `snake_case` survives. **Verified by node:** 30/30 probe (every rule, escaping, frontmatter,
  determinism, the mermaid hook) + **all 97 wiki `.md` render without throwing**.
- T3 done [build: mermaid-svg] — `src/mermaid-svg.js`, pure. `flowchart`/`graph` TD/TB/LR/RL/BT
  → a layered layout → inline SVG (inline `<marker>` arrowhead = a fragment ref; **no `xmlns`**
  → zero `http(s)://` literal). Unsupported types → a graceful fallback (names the type +
  escaped source), the whole render wrapped so it **never throws**. **Verified by node:** the
  flowchart shape, all 5 directions, edge labels, every unsupported type degrading without a
  throw (the source is escaped), escaping, determinism, self-containment.
- T4 done [build: data + colors] — `wiki-stats.js` **+`resolveDoc`/`getDoc`** (charset
  allowlist + `..`/empty-segment ban + containment backstop), the four existing functions
  **byte-identical** (`git diff`: `+52/-0`). `render-html.js` gained `opOf` + `OP_COLORS`
  (+fallback) + `CARD_TONES` (CSS generated from the maps) + `docBodyHTML`/`renderDocHTML`
  (md-render + mermaid-svg), staying pure + browser-bundlable; existing exports kept.
  **Verified by node:** 25/25 (getDoc bytes == `wc -c`, skill `SKILL.md` resolution,
  confinement → null, chip count 12 == activities 12, every op == first slug segment, the
  doc document self-contained by resource reference + deterministic + not-found graceful).
- T5 done [build: client App + server] — a shared `ui/client-runtime.js` (browser-only) wires
  the interactive viewer: multi-color home + **drill-down via event delegation** into **one
  reusable sandboxed `<iframe>`** (no `allow-scripts` → no `eval`) with a **home↔item
  back-stack** ("Back"); `dashboard.js`/`list.js` became thin entries. `server.js`:
  `status_item` generalized (`{id}` legacy **or** `{ref}` getDoc) + a **`--http /doc/<ref>`**
  route; versions → `0.5.0`. **Verified before commit:** the two bundles are self-contained +
  now reference `status_item` + an iframe trace (16/16); `status_item`-by-ref over real
  JSON-RPC (8/8); `/doc` over real curl (renders, self-contained, traversal/unknown → 404).
  README refreshed.
- T6 done [smoke] — extended `test/smoke.mjs` with **42** assertions, all by **equivalence**
  (ground truth recomputed by shell `ls`/`wc`/`sed`), ran the `verify_command`: **`smoke PASS
  107/107`, exit 0** (literal output) — md-render + mermaid-svg in node, `status_item`-by-ref
  + `getDoc`/`resolveDoc`, `--http /doc` curl, multi-color, the bundle, all prior as
  regression. The negative/confine cases fire (unknown tool/method/resource, traversal
  ref/id, unsupported-mermaid graceful, `/doc` traversal → 404).
- Record done — wrote [[activities/2026-06-30-235900-build-interactive-viewer]] (human prompt
  verbatim) + registered loop #12 in [[index]] (Activities + Skills v4 + Projects). **Re-ran
  the smoke after the activity write** (activities 12→13): the chip count tracked to 13, the
  timeline count to 13, **still `107/107`** — the equivalence assertion (never hard-coded)
  survived the loop's own write, the fifth time this gate has held across a wiki change.
- Retro done — **[[skills/build-mcp-tool]] dogfooded → v4** (no new skill — fifth build); the
  honest boundary recorded (host click→render is user-verified). Sprint closed.

## Result

**Goal met, in full — every clause.** The m1 App UI is now an interactive, multi-color,
**read-only** viewer: (1) [[projects/m1-mcp-app-dashboard/spec]] gained **§15–§16**, committed
**before** the code (`spec(T1)` `0c50a37` precedes every `build(T*)` in `git log`); (2)
**multi-color** — per-op chips (`opOf(slug)` + `OP_COLORS`+fallback) + per-card tones,
generated from the maps, **pure presentation derived from the data** (the §6 equivalence gate
untouched; chip count == activities); (3) **drill-down** — a shared client runtime renders any
wiki doc in a **single sandboxed `<iframe>`** with a **home↔item back-stack** ("Back") via
**event delegation** (home view + in-iframe), calling `status_item`; (4) **`src/md-render.js`**
— a pure, **zero-library, `node:fs`-free** hand-rolled markdown renderer (the §15.3 subset +
graceful degradation; all 97 wiki docs render without throwing); (5) **`src/mermaid-svg.js`** —
a pure, `node:fs`-free hand-rolled flowchart/graph→SVG renderer (TD/TB/LR/RL/BT; **unsupported
types fall back gracefully, no crash**); (6) data layer **`getDoc`/`resolveDoc`** added (the
four existing functions **unchanged**, `+52/-0`), **`status_item` generalized** by stem+ref
(confined), a **`--http /doc/<ref>`** route (self-contained **by resource reference**); (7) the
deterministic smoke **builds the bundles** then asserts the renderers (node + `/doc` curl) +
the data layer + the multi-color + the bundle + every prior assertion over **real JSON-RPC +
node + curl**: **`smoke PASS 107/107`, exit 0**, every value cross-checked against an
**independent re-count**, re-verified green after the loop's own activity write (12→13); (8)
5W1H activity recorded + spine updated; (9) **no new skill** (fifth build) —
[[skills/build-mcp-tool]] **dogfooded and fixed to v4**. Everything stays **CSP-safe** (inline
SVG/CSS only, zero external CDN/library) and **read-only**. Final inventory: **3 sources · 7
concepts · 4 skills · 13 activities · 12 sprints (7 common + 5 project) · 1 project · 1 code
product** (an ext-apps App: 2 App tools + 1 plain tool + 2 **interactive** bundled client-App
UIs + the `--http` view incl. `/doc`).

## Retro

**Verify & evaluate (goal · deliverables · what worked / what didn't).**

- **Goal:** every clause satisfied (see Result). Spec delta committed before code · multi-color
  (chips + tones, equivalence-safe) · drill-down (single iframe + back-stack + event
  delegation) · two hand-rolled pure renderers (markdown + mermaid, graceful) · `getDoc`/
  `resolveDoc` + `status_item` by stem+ref + `--http /doc` · smoke `107/107` over the real
  interface · 5W1H activity (human prompt verbatim) · spine updated · **build-mcp-tool
  dogfooded → v4** (no new skill).
- **Deliverables checked (by count, not asserted):** **1** spec delta (§15–§16); **3** new code
  files (`md-render.js`, `mermaid-svg.js`, `ui/client-runtime.js`); **4** edited
  (`wiki-stats.js` +getDoc/resolveDoc, `render-html.js` +color/doc, `server.js`,
  `test/smoke.mjs`) + the thinned `ui/{dashboard,list}.js` + `package.json`/README; **1** skill
  **fixed** (`build-mcp-tool` v3→v4); **1** activity; [[index]] (Activities + Skills + Projects).
  Smoke: **107/107** real PASS (up from 65/65 — +42 assertions), exit 0, re-verified green as
  the wiki grew within the loop (activities 12→13). `dist/` is a gitignored build artifact
  (rebuilt by the verify_command, never committed).

**What worked (loop #12):**
1. **Pure, leaf, hand-rolled renderers were the right shape for the CSP constraint — and stayed
   deterministically provable.** `md-render`/`mermaid-svg` import nothing, touch no `node:fs`,
   and are unit-testable in **node** — so the heaviest new logic (a markdown parser, a flowchart
   layout) is asserted directly + over `--http /doc` via curl, even though the host's actual
   click→paint is not. The CSP/`eval` ban that **forced** hand-rolling also kept the renderers
   in the deterministic-smoke's reach. All **97** wiki docs render without throwing — graceful
   degradation made real, not claimed.
2. **The equivalence machinery survived a THIRD kind of surface — an interactive one.** From
   counts (#8) → views (#9) → App resource (#10) → bundled client App (#11) → an interactive
   viewer (#12), the gate held: the data layer + renderers stayed pure, the new colors are
   deterministic functions of the data, and the smoke stayed green through the loop's own writes
   at `107/107`. The single loop-#8 choice (assert by equivalence, never a hard-coded number)
   has now held across **five** builds.
3. **The third dogfood of `build-mcp-tool` found a real, NEW gap (not a re-find).** v2/v3 were
   about the App/bundle surface; v4 is about a different axis entirely — **how to hand-roll a
   renderer honestly when a library is forbidden**. The skill had no rule for it, and the build
   exercised it heavily, so the fix (bounded subset + graceful-degradation testing + grep-clean
   source + the interaction boundary) is genuinely additive. The **fix-path** compounding
   reproduced a **third** time on `build`, on a fresh axis.
4. **The honest boundary got one layer deeper AND more precise.** #11 said "host render not
   proven (the App session + paint)". #12 says: even granting the paint, **handling a click —
   the delegated listener, the iframe swap, the back-stack pop — is also unproven by a `node`
   smoke**. The smoke proves the renderers + the bundle's *shape* (it references `status_item` +
   an iframe runtime); the interaction is the human's part. Stated plainly in spec §15.7, the
   activity, the README, and skill §F.

**What didn't / honest caveats (loop #12):**
1. **Host interaction still NOT proven — the persistent, now-deeper caveat.** The smoke runs no
   DOM: it cannot click a row, swap an iframe, or pop the back-stack. The client-runtime's event
   delegation + single-iframe drill-down is **authored to the contract and unit-reasoned, but
   its live behavior is user-verified** (rebuild + restart Claude Desktop). This is the boundary
   the operator asked to state plainly, one layer past #11.
2. **The hand-rolled renderers are a BOUNDED subset, by design — said out loud.** `md-render` is
   not CommonMark (setext headings, reference links, HTML blocks, deep-nesting edge cases degrade
   to escaped text); `mermaid-svg` renders **only** flowchart/graph with a **heuristic** layout
   (shapes approximated; sequence/class/gantt/… → an honest fallback). The value is that the
   boundary is **documented and tested** (graceful, no crash), not that the renderers are
   complete. A future loop could widen either subset.
3. **A real first-draft bug, caught by node before commit (honest).** The first `md-render` draft
   used bare numeric placeholders for code spans (the PUA sentinels were silently stripped on
   write) — which would have wrapped **every digit** in the text in `<code>`. The node probe's
   "digits NOT wrapped" check caught it; the fix builds the sentinels with `String.fromCharCode`
   and the source was verified **0** PUA/NUL chars. The verify-before-commit discipline did its
   job; the lesson is now in skill v4 (grep-clean source).
4. **Carry-overs, unchanged (honest):** [[skills/ingest-source]]'s D.4 still uses `grep -rlP` (a
   standing item for the next *ingest* dogfood); **G-cross-skill-dedup** (the link-checker living
   in multiple skill copies) is neither widened nor closed; the project's `{concepts,sources}/`
   remain intentionally empty; no wiki doc actually contains a `mermaid` fence yet, so the
   mermaid renderer is proven on **crafted** input + graceful real-doc rendering, not on a live
   wiki diagram (honest — the renderer is ready for when one appears).

**Gap accounting (honest — the point of this validation run).**
- **G-build-dogfood-fixes-skill (headline) — the fix mechanism reproduces a THIRD time on
  `build`, on a NEW axis.** Loops #10/#11 fixed the App/bundle surface (v2/v3); loop #12 fixes a
  *different* dimension — **hand-rolling a renderer honestly under a CSP/`eval` ban** (bounded
  subset + graceful degradation + grep-clean source) and the **interaction** boundary. Three
  dogfoods, three real fixes, each on a distinct axis — the compounding `build` skill keeps
  surfacing latent assumptions the moment a build exercises new ground. The loop's positive
  finding.
- **G-renderer-under-CSP (NEW) — a genuinely new build pattern the methodology had not met.**
  Every build #8–#11 either took no UI-rendering dep or rendered with its own tiny string
  templates. #12 is the first to need a **real renderer** (markdown, a graph layout) where the
  obvious library is **forbidden** (the host blocks `eval`). The honest practice — hand-roll a
  pure, leaf, `node:fs`-free renderer with a **documented bounded subset** and a **graceful-
  degradation smoke** — is now in skill v4 / spec §15.3–§15.4, but **not** in schema §9, which
  says nothing about UI-rendering under a CSP constraint. Flagged for §9 to consider.
- **G-interaction-boundary (NEW) — the deterministic-smoke boundary, characterized one layer
  deeper.** #10 found a `node` smoke can't drive a host renderer; #11 characterized "served ≠
  rendered"; #12 characterizes "**rendered ≠ interactive**": even a host that paints the bundle
  must still run the delegated click handlers + iframe swap, which a `node` smoke never
  exercises. The honest practice — prove the renderers + the bundle's *shape* (it references the
  tools + an iframe runtime), then hand the click→paint to user verification — is in v4/§15.7
  but not schema §9. Flagged.
- **G-verify-grep-source-hygiene (NEW, minor but sharp) — a verification-hygiene rule the PUA
  bug surfaced.** A smoke/verify that greps source for forbidden tokens is only honest if the
  source is **grep-clean**: an in-band sentinel must be built with `String.fromCharCode`, never
  a **literal NUL or raw PUA char** (invisible, uneditable, and it would defeat the grep). And
  build-only tokens must be asserted on the **built artifact**, not the source. Fixed in v4 §3/§C;
  recorded so it does not recur.

**Evolve (skill) — DOGFOODED + FIXED [[skills/build-mcp-tool]] v3→v4 (no new skill; honest).**
The **fifth** build, so the skill already exists (minted loop #9; v2 #10, v3 #11); the §7 evolve
step is a **dogfood**, and it surfaced a real gap (no discipline for a hand-rolled renderer under
a CSP/`eval` ban), so the skill was **fixed to v4**: step 3 gained the hand-rolled-renderer rule
(bounded subset · graceful degradation · don't-claim-a-full-engine · grep-clean source), §C the
renderer smoke gate (node + real transport + graceful degradation + assert-on-built-artifact), §E
the rendered-doc self-containment-by-resource-reference note, and §F the **interaction** boundary
(click→iframe→paint is user-verified). The data layer / spec-first / equivalence-smoke core is
**unchanged** — the fifth consecutive build with it intact. **Zero skills minted, one fixed** —
the truthful state, the schema §7 **FIX** path, the **third** time it has fired on `build`.

**Close.** Loop #12 is the methodology's fifth `build` and the one that makes the read-only m1
App **interactive and legible**: per-op color chips + card tones make the six wiki operations
visible at a glance, and a click on any row / link / `[[ref]]` opens that doc — rendered by two
**hand-rolled, dependency-free, pure** renderers (markdown + mermaid→SVG, forced hand-rolled by
the host's `eval` ban) — in a **single sandboxed iframe** with a home↔item back-stack, all via
event delegation. It did so while keeping every surface a **deterministic, read-only** function
of the wiki files (the four existing data-layer functions untouched), proven by an equivalence
smoke that survived a **third kind of surface** (interactive) and the loop's own writes at
**107/107**. The honest signature: a spec **delta** committed before the code; a real first-draft
bug **caught by node before commit**; the **third dogfood** of the build skill fixing a genuinely
**new** axis to **v4**; and — the load-bearing caveat, now deeper — a smoke that proves the
**renderers + the bundle shape** while stating plainly that **whether the host handles a click,
swaps the iframe, and paints is user-verified**. The workspace now holds **3 sources · 7
concepts · 4 skills · 13 activities · 12 sprints · 1 project · 1 code product** (an ext-apps App
with **interactive** bundled client-App UIs), **0 genuine** lint issues, and a methodology whose
**fix**-path compounding has now reproduced **three times** on a code-build op — each on a
distinct axis.
