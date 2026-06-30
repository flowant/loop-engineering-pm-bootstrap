---
name: build-mcp-tool
description: >-
  Build (or extend) a local MCP tool/server as a code product OUTSIDE the wiki,
  spec-first: write the data/tool contract + a verify_command before any code, build a
  PURE read-only data layer over the wiki files (no LLM/clock/random) wrapped in a stdio
  JSON-RPC server — hand-rolled and dependency-free, OR the official @modelcontextprotocol
  SDK + ext-apps when it must render inside an MCP host as an App (optionally a
  self-contained --http view) — then prove it with a DETERMINISTIC smoke over the real
  interface that asserts output == an independent re-count (never a hard-coded number) and
  reports an honest PASS count.
  Use for the "build" operation of an LLM-wiki / Loop-Engineering workspace. Includes a
  PASS/FAIL verification section.
---

# Skill — build-mcp-tool

_Common skill · **v7** · minted in loop #9 after the **second** build, when the schema
§7 "same kind of work twice → make a skill" rule fired — the **autonomous twice-rule**
(path 1), the exact symmetry of [[skills/ingest-source]] (minted on the 2nd *ingest*)
and [[skills/query-synthesize]] (minted on the 2nd *query*). Loop #8, the **first**
build, deliberately deferred it (one build is not a pattern). The operator also
requested the skill this loop, but the twice-rule had **already** legitimately fired, so
the canonical trigger recorded is the autonomous one. Generalized from the two concrete
runs it codifies:
[[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]]
(loop #8 → `status_dashboard`) and
[[projects/m1-mcp-app-dashboard/sprints/2026-06-30-223000-build-dashboard-views/sprint]]
(loop #9 → `status_list` / `status_item` / the `--http` view). The operation it hardens
is codified in the schema's **§9** (code-vs-wiki separation + the `build` op's two
non-negotiables: spec-first + deterministic smoke). **v2 (loop #10, the first dogfood —
the third build):** dogfooding exposed that step 4's "hand-rolled … **dependency-free**"
was too narrow — a host-rendered **ext-apps MCP App** is defined by the SDK's App contract
(`_meta.ui.resourceUri` tool metadata + `ui://` resources served via `resources/read`),
which cannot be hand-rolled without re-implementing the SDK. Step 4 + §C/§E/§F were
generalized to allow the **official `@modelcontextprotocol/sdk` + `@modelcontextprotocol/ext-apps`**
wrapper for that case; the data layer, spec-first, and equivalence-smoke are **unchanged**.
A dogfood-surfaced **fix**, like [[skills/ingest-source]] v1→v2. **v3 (loop #11, the second
dogfood — the fourth build):** dogfooding exposed that v2 still described the App UI resource
as **server-rendered self-contained HTML** (its `text` rendered live by the pure renderer)
and used "no `http(s)://`" as the self-containment test — **both wrong** for an ext-apps App
that a host actually renders. A host renders a UI resource by opening an **App session** with
a **bundled CLIENT App** inside it (imports the App runtime, `connect()`s, fetches via
`callServerTool`, renders into the DOM); a static blob gives the host nothing to connect. And
a bundle that inlines its libraries contains **library URL strings**, so self-containment must
be judged by **resource references** (no `<script src>`/`<link href>`/`url(http…)`), not bare
URLs. Step 4 + §C/§E/§F were generalized for the **bundled client App** (vite-plugin-singlefile
→ one self-contained `dist/<app>.html`, served as static bytes via `readFileSync`; data fetched
live, **not** baked in); the data layer / spec-first / equivalence-smoke remain **unchanged**.
Generalized from the fourth build,
[[activities/2026-06-30-235500-build-bundle-client-app]]. **v4 (loop #12, the third dogfood —
the fifth build):** dogfooding the **interactive multi-color viewer** exposed that the skill
named no discipline for a **hand-rolled renderer forced by a CSP/`eval` ban** — when the host
iframe blocks `eval`, the obvious library (`marked`, `mermaid`) **cannot** be bundled, so a rich
UI must hand-roll its renderers. A hand-rolled renderer is honest **only** if it (a) documents
its **bounded** supported subset, (b) **tests graceful degradation** — unsupported input renders
as escaped text / an honest fallback, **never a crash** — and (c) does not claim a full engine.
Two verification-hygiene notes came with it: keep the **source grep-clean** (no literal NUL/PUA
sentinels — build them with `String.fromCharCode`, or a verify-grep trips), and assert
**runtime-generated tokens on the built artifact**, not the source. And the host boundary
extended from "renders" to **"handles interaction"**: a read-only **drill-down** (a click → a
single iframe swap → paint, via event delegation) is **user-verified**, one layer deeper than a
static render. Step 3 + §C/§E/§F were generalized; the **data layer / spec-first /
equivalence-smoke core is unchanged** — the **fifth** consecutive build with it intact.
Generalized from the fifth build, [[activities/2026-06-30-235900-build-interactive-viewer]].
**v5 (loop #13, the fourth dogfood — the sixth build):** dogfooding the **card → category
navigation** build exposed that the skill framed the equivalence gate only as "product output
== an **external** re-count (shell)" and named **no discipline** for when a build adds a
**second internal view of data it already derives** — here `listCategory` enumerates exactly
what `computeStats` counts. The honest move is a **self-consistency / drift gate**: assert the
**two internal views agree** (`count == list length`) **in addition to** each == an
independent shell re-count, so a drift between a derived count and its enumeration is **caught,
not mirrored**, and stays correct as the wiki grows. §C (and step 3/5) gained this rule; the
**data layer / spec-first / equivalence-smoke core is unchanged** — the **sixth** consecutive
build with it intact. A dogfood-surfaced **fix**, like v2/v3/v4. Generalized from the sixth
build, [[activities/2026-07-01-001500-build-category-nav]].
**v6 (loop #14, the fifth dogfood — the seventh build):** dogfooding the **three inline-SVG
charts** build exposed two real gaps. First, v5's drift-gate rule was framed for an
**enumeration** (`list.length == the count`, a 1:1 view) and only **gestured** at aggregates
("a scalar + its aggregate"); loop #14 is the first build to actually expose an **aggregate** —
`sprintStatusCounts`/`activitiesByDay`/`opCounts` each **partition** a count, where `list.length
≠ count` and the honest invariant is **`Σ values == the count`**, and where **one count
partitions in multiple shapes** (activities → by-day AND by-op). Second — genuinely new — the
build **renders a number from data** (a donut's center total, a bar's value): a chart can **lie
visually** in a way a tool's JSON cannot, so the smoke must assert the **figure the chart draws
== the underlying aggregate** ("**zero faked chart numbers**"). **Step 5 + §C** were generalized
(the drift gate now reads `Σ aggregate == the count`, in N shapes, **and** the rendered-number
honesty); **§F** notes the host-paint boundary extends to chart pixels. v4's hand-rolled-renderer
+ graceful-degradation rule **transferred unchanged** to the charts (they ARE hand-rolled
renderers under the CSP/`eval` ban). The **data layer / spec-first / equivalence-smoke core is
unchanged** — the **seventh** consecutive build with it intact. A dogfood-surfaced **fix**, like
v2/v3/v4/v5. Generalized from the seventh build, [[activities/2026-07-01-003000-build-svg-charts]].
**v7 (loop #15, the sixth dogfood — the eighth build):** dogfooding the **gated editor** — the
product's **first WRITE** — exposed that the skill only **flagged** writes in "When to use"
("determinism/equivalence does not directly apply — adapt it") but named **no concrete
discipline** for one. A write has **no equivalence twin** (you cannot re-count a mutation), so
the honest discipline is a **DENY-BY-DEFAULT gate** whose **negatives are measured**: **G1** a
**registration gate** (the writer is registered **only** behind an explicit opt-in env + the
right transport, so read-only is the **default** and the tool is **absent** from `tools/list`
otherwise); **G2** a **realpath confine** (`realpathSync`, rejecting `..` / a **symlink-escape**
/ anything outside the data root); **G3** **server-authoritative** metadata (re-attach the
on-disk frontmatter; a client body's forged metadata is **ignored**); **G4** **optimistic
concurrency** (a `baseSha256` mismatch ⇒ a **conflict**, never a blind overwrite); **G6**
**explicit-pathspec git** (`add -- <rel>`, **never** `add -A`) + an **append-only audit log**
(gitignored) — plus a **lossless round-trip**, **all run against a TEMP FIXTURE** (`mkdtempSync`,
never the real data, **no live commit**), with the real data proven **byte-identical** after.
The **writer is isolated** in its own module so the **read-only data layer's purity + its
equivalence smoke survive as regression** (the equivalence core is literally *kept*, not
replaced). The parts that **cannot** be asserted deterministically — a real `commit:true` git
write, the host actually editing — are **unit-tested** (the git arg builders + the audit
formatter) and **user-verified**, and **said so plainly**. Step 3 + step 4 + step 5 + §C/§F were
generalized for the gated write; the **data layer / spec-first / equivalence-smoke core is
unchanged** — the **eighth** consecutive build with it intact. A dogfood-surfaced **fix**, like
v2/v3/v4/v5/v6. Generalized from the eighth build,
[[activities/2026-07-01-010000-build-gated-editor]]._

## When to use

Use this when a loop's goal is to **build or extend a software product** — a local MCP
tool/server (or its companion view) — as opposed to maintaining the wiki's own pages.
It is the **build** operation. Run it inside a sprint (one build = one loop), as the
sprint's `execute` phase.

The product this skill is shaped for is the honest, verifiable kind: a **read-only data
layer over the wiki files** exposed over a real protocol. If the product needs an LLM, a
clock, randomness, or the network, this skill's determinism / equivalence verification does
**not** directly apply — adapt the verification (record honestly what you could and could
not assert deterministically) before relying on it. **For a WRITE (v7)** the adaptation is
now concrete, not just a warning: a write has **no equivalence twin**, so verify it with a
**DENY-BY-DEFAULT gate whose negatives are measured + a lossless round-trip**, run against a
**temp fixture** — keeping the read-only equivalence smoke as **regression** (see step 3's
*gated-write* rule, the §C *gate-negatives* checkbox, and §F).

Do **not** use it for: bringing in a new external source (*ingest* →
[[skills/ingest-source]]), answering a question from the wiki (*query* →
[[skills/query-synthesize]]), a whole-wiki health check (*lint* → [[skills/lint]]), or a
structural wiki change (*refactor*). Those operate **on the wiki**; build produces
**code that lives outside it**.

## Inputs

- **A concrete, named product goal** — a tool/server to build or an existing one to
  extend (the project-creation trigger, schema §5 / §9). `<project-id>` is kebab-case.
- The wiki's current state (the spine `index.md` + the pages the product reads) — for a
  data-layer product, the wiki files **are** the product's input domain.
- The existing project, if extending: its `services/<id>/` code tree and its
  `wiki/projects/<id>/spec.md` contract (this skill **co-evolves** the spec, schema §3).

## Outputs

- `wiki/projects/<id>/spec.md` — written/extended **first**: the data/tool contract
  (exact rule per field, output shape, guarantees) **+ a `verify_command`**.
- Code under **`services/<id>/`** (outside the wiki): a **pure read-only** data layer, a
  stdio JSON-RPC server (hand-rolled **or** SDK + ext-apps for a host App), optionally a
  self-contained view / App UI resource, a smoke test.
- A **deterministic smoke** run reporting an honest **`smoke PASS N/N`** (exit 0).
- A 5W1H `activities/<ts>-<slug>.md`; updated `index.md` (the `build` entry on the
  Activities timeline + the project/spec catalog); a retro with an honest skill verdict.

## Procedure

1. **Confirm the project + recall.** Create or identify the project (both
   `wiki/projects/<id>/` for artifacts and `services/<id>/` for code — same `<id>`,
   schema §9). Recall the spine, prior build loops, this skill, and (if extending) the
   existing spec + code. Fix the **determinism constraint** up front.
2. **Spec-first (commit before any code).** Write or extend
   `wiki/projects/<id>/spec.md`: the **exact rule per field** (so a value is reproducible
   by hand), the **output shape**, the **guarantees** (deterministic / read-only /
   relocatable), and a **`verify_command`**. **Commit the spec before the code it
   governs** — `git log` must show the spec commit preceding the `services/` commits.
3. **Build the pure data layer.** Under `services/<id>/src/`, write the data layer as a
   **pure function of the wiki files**: `node:fs`/`node:path` only, **no `Date`, no
   `Math.random`, no LLM, no network, never a write**. Keep **representation separate
   from data** (e.g. a `render.js` that takes a model and returns HTML, importing no
   `fs`). Two calls on an unchanged wiki must return byte-identical results.
   **Hand-rolled renderers under a CSP/`eval` ban (v4).** When the UI renders inside a host
   iframe that blocks `eval` (an ext-apps App), a bundled `marked`/`mermaid`/CDN is **not an
   option** — render rich content (markdown, mermaid, …) with **hand-rolled, pure, leaf
   modules** (`node:fs`-free, so they bundle into the client App and are unit-testable in
   node). A hand-rolled renderer is honest **only** if it: **documents its bounded supported
   subset**; **degrades gracefully** — unsupported input becomes escaped text or an honest
   "unsupported — showing source" fallback, **never a crash/throw**; and **does not claim a
   full engine** (say "a heuristic layout", "a subset", not "CommonMark"). Keep the **source
   grep-clean**: if you need an in-band sentinel, build it with `String.fromCharCode(0xE000)`
   (a Private-Use-Area char) — **never a literal NUL or a raw PUA char in the source**, which
   would trip a verify-grep and is invisible/uneditable.
   **A GATED WRITE, when the product must mutate the data (v7).** A write has **no equivalence
   twin**, so do **not** weaken the read-only core — **add an isolated writer** in its own module
   (e.g. `src/save.js`) that the read-only data layer never imports for writing (the read-only
   module stays **byte-identical**, so its equivalence smoke survives as **regression**). Make
   the writer **DENY-BY-DEFAULT** with a gate whose **negatives you will measure**: **G1** a
   **registration gate** — register the write tool **only** behind an explicit opt-in env (e.g.
   `ALLOW_WRITE=1`) + the right transport, so read-only is the **default** and the tool is
   **absent** otherwise; **G2** a **realpath confine** — resolve the caller's id/ref **then
   `realpathSync`** and assert the real path is inside the data root (rejects `..`, a
   **symlink-escape**, anything outside); **G3** **server-authoritative** metadata — re-attach the
   on-disk frontmatter and **discard** any the client supplied (a client cannot forge metadata);
   **G4** **optimistic concurrency** — require a `baseSha256` that must equal the current file's
   hash or the save is a **conflict** (never a blind overwrite); **G6** **explicit-pathspec git**
   (`add -- <rel>`, **never** `add -A`, which could stage a vault / unrelated junk) + an
   **append-only audit log** (gitignored). Keep the dangerous bits **pure + unit-testable** (the
   git arg builders, the audit-line formatter, the frontmatter split/compose), and use the clock
   **only** in the side-effecting writer (the audit `ts`), never in the read-only layer.
4. **Wrap it in the real interface.** A **stdio newline-delimited JSON-RPC 2.0** server:
   `initialize` / `notifications/initialized` (no reply) / `tools/list` / `tools/call`.
   Report **tool** errors in-band (`isError: true`); **protocol** errors as JSON-RPC
   (`-32601` unknown method, `-32700` parse error). Two wrappers are legitimate — **pick by
   the target surface, and record which** (v2):
   - **Hand-rolled, dependency-free** (only `node:*`) — the default for a tool/server with
     no host UI; the simplest honest thing (loops #8–#9).
   - **The official `@modelcontextprotocol/sdk` (`McpServer` + `StdioServerTransport`) +
     `@modelcontextprotocol/ext-apps`** — when the product must render **inside an MCP host**
     (e.g. Claude Desktop) as an **App**. The App contract is the SDK's job, not
     hand-rolled: `registerAppTool(server, name, { _meta: { ui: { resourceUri:
     'ui://<app>/<name>.html' } }, … }, cb)` gives a tool a UI (the helper also sets the
     legacy `_meta["ui/resourceUri"]`); `registerAppResource(server, name, uri, cfg, readCb)`
     serves that UI as an MCP **resource** (`resources/read`) with MIME
     `text/html;profile=mcp-app` (`RESOURCE_MIME_TYPE`).
     **The UI resource is a bundled CLIENT App, not server-rendered HTML (v3).** A host
     renders a UI resource by opening an **App session** with a client App inside it — so the
     resource `text` is a **bundled client App**, not a server-rendered snapshot. Author the
     client under `ui/<app>.{html,js}`: the `.js` imports `App` from
     `@modelcontextprotocol/ext-apps`, registers a result handler (`app.ontoolresult = …`)
     **before** connecting, `await app.connect()` (the `ui/initialize` handshake that makes
     the host open the session), fetches the model with `app.callServerTool({ name,
     arguments })` **at runtime**, and renders into the DOM with your **pure browser-bundlable
     renderer** (no `node:fs`). Bundle **each** entry with **`vite` + `vite-plugin-singlefile`**
     into **one self-contained** `dist/<app>.html` (one inline `<script type="module">`, inline
     CSS, **zero external resource references**); the server's `readCb` returns
     `readFileSync(dist/<app>.html)`. The bundle carries **no** baked-in data — the data is
     fetched live through the session — so a `--http` companion view stays the *server-rendered*
     surface (a plain browser has no host to `connect()` to). `dist/` is a gitignored build
     artifact the `verify_command` rebuilds. **Verify the real client API AND the bundler
     toolchain empirically (a throwaway probe) before production code** — do not assume export
     names, wire shapes, or that the bundler emits one self-contained file. Taking the SDK +
     bundler deps is honest; keep the **data layer itself dependency-free**.

   Either way: companion modes (e.g. a `--http` view) dispatch on argv and reuse the
   **same** data layer + renderer. **Confine untrusted input:** any id/path from a caller
   must be validated by a strict regex (forbidding `/`, `\`, `..`) **and** a resolved-path
   containment check, so a read-only product cannot be walked out of its tree. Any served
   view **or** bundled App resource must be **self-contained by resource reference** — no
   `<script src>`, no `<link href>`, no CSS `url(http…)` → loads no external resource, needs
   no CSP allowlist. **Do NOT test self-containment by the absence of bare `http(s)://`
   (v3):** a bundle that inlines its libraries legitimately contains library URL strings, so
   that test gives false failures — test for external **resource references**.
5. **Smoke over the real interface, by equivalence.** Write `test/smoke.mjs`: **spawn
   the actual server** and exercise it over the **real transport** (JSON-RPC over stdio;
   `curl` for an HTTP view) — not a unit call. Assert the product's output **==** an
   **independent re-count computed a DIFFERENT way** (shell `find`/`ls`/`wc`, `curl`), so
   a data-layer bug is **caught, not mirrored**. **When the build adds a SECOND internal view
   of data it already derives (v5/v6)** — an *enumeration* of exactly what another tool *counts*,
   **or an aggregate that partitions a count** — also assert the **two views agree**, and pick
   the right reduction: for an **enumeration** (a 1:1 view) `list.length == the count`; for an
   **aggregate** (a partition — e.g. a status split, a by-day or by-op histogram) **`Σ values ==
   the count`** (v6), since `list.length ≠ count` there. A single count may **partition in
   multiple shapes** (one activity count → by-day AND by-op); assert each. In every case both
   sides also `== an independent shell re-count` (three code paths). This **self-consistency /
   drift gate** catches a drift between the two internal representations that an each-against-shell
   check alone could miss, and stays correct as the wiki grows. **When the build RENDERS A NUMBER
   from that data (a chart, a gauge — v6)**, assert the **figure the visualization draws == the
   underlying aggregate** (e.g. a donut's center total == `Σ` segments == the count; the bar
   values == the per-key counts): a chart can **lie visually** in a way a tool's JSON cannot, so
   "**zero faked chart numbers**" must be a *checked* property, not a slogan.
   **Never hard-code an expected number** —
   equivalence survives the wiki growing (including the loop's own activity/sprint
   writes). Also assert **determinism** (two calls/requests identical), **negative
   cases** (unknown tool/method/id → the right error), and the **path-confine** (a
   traversal id → `isError`/`null`).
   **For a GATED WRITE (v7)**, a write has no equivalence twin, so assert the **gate's
   NEGATIVES** instead — all against a **TEMP FIXTURE** built with `mkdtempSync` (a page with
   frontmatter, a page without, a **symlink escaping the fixture**), **never the real data, no
   live commit**: **G1** OFF (no opt-in env ⇒ the write tool is **absent** from `tools/list`) /
   ON (present); **G4** a wrong `baseSha256` ⇒ a **conflict** `isError`, the file **unchanged**;
   **G2** an unknown / traversal / **symlink-escape** ref ⇒ `isError`, the escape target
   untouched; **G3** a **forged-frontmatter** body ⇒ the on-disk frontmatter re-attached, the
   forgery gone; a **lossless round-trip** (save the page's own body back ⇒ **byte-identical**,
   the returned sha a re-hash) + the **concurrency follow-through** (a real edit ⇒ a new sha; the
   old sha now conflicts). **Unit-test** the dangerous pure parts the live smoke must *not* run —
   the git arg builders (`add -- <rel>`, **never** `-A`) + the audit-line formatter — and assert
   the **audit log was appended**; a real `commit:true` is **not** asserted live. Prove
   **isolation**: snapshot a **real-data sentinel** hash before/after and assert it is unchanged
   (the write smoke touched only the fixture). Keep every read-only assertion as **regression**.
   Run the `verify_command`; the printed `smoke PASS N/N` is the **literal program output**.
6. **Record + register + retro.** Write the 5W1H activity (**human prompt verbatim**,
   actions summarized), add the `build` entry to `index.md`'s Activities timeline + the
   project/spec to the catalog, and write a retro with an **honest** skill verdict
   (first instance of a new kind → defer; second → the twice-rule fires; no-change is
   valid). Re-run the smoke after the record step to show the equivalence held as the
   wiki grew.

Commit step by step (one commit per task) with rich before/after messages; do not
squash. English only. A repo-root `.gitignore` keeps `node_modules/`/`dist/`/build &
editor/OS artifacts out. Never push.

## Verification (how to judge PASS / FAIL)

The build **PASSES** only if every check passes; otherwise it **FAILS** and the failing
item must be fixed (or its absence recorded as a deliberate, honest no-op where the rule
allows — e.g. *no skill on a first build*, *no view mode this loop*).

**A. Spec-first is real, not claimed.**
- [ ] `wiki/projects/<id>/spec.md` exists with an **exact rule per field**, the output
      shape, the guarantees, and a **`verify_command`**. → else FAIL.
- [ ] The spec commit **precedes** the `services/` code commits in `git log`. → else
      FAIL (it was code-first dressed up as spec-first).

**B. Determinism & purity (the load-bearing constraint).**
- [ ] The data layer reads the wiki files only — **no `Date`, no `Math.random`, no LLM,
      no network** — and **never writes**. Grep the source to confirm. → else FAIL.
- [ ] Two invocations on an unchanged wiki return **byte-identical** output (asserted in
      the smoke for both the tool and any served view). → else FAIL.
- [ ] Representation is separable from data (a renderer imports no `fs`), so the view is
      a pure function of the model. → else FAIL (only if a view exists).

**C. Equivalence smoke over the real interface (the verification gate).**
- [ ] The smoke **spawns the real server** and speaks the **real transport** (JSON-RPC
      over stdio; `curl` for an HTTP view) — not an in-process unit call. → else FAIL.
- [ ] Every asserted value is checked **== an independent re-count computed a DIFFERENT
      way** (shell/`curl`), and **no expected number is hard-coded**. → else FAIL (a
      hard-coded count rots the moment the wiki grows — including this loop's own writes).
- [ ] **Second-view self-consistency / drift gate (only when a build adds a second view of
      data it already derives, v5/v6).** When the product exposes both a derived **count** and a
      second view of the same domain, the smoke asserts they **agree** with the right reduction —
      an **enumeration** (1:1) → `list.length == the count`; an **aggregate** (a partition: a
      status split, a by-day/by-op histogram) → **`Σ values == the count`** (v6, since
      `list.length ≠ count`) — **and** both `== an independent shell re-count` (three ways). A
      single count may **partition in multiple shapes** (assert each). So a drift between the two
      internal views is **caught, not mirrored**, and survives the wiki growing (incl. this loop's
      own writes). → else FAIL.
- [ ] **Rendered-number honesty (only when a build renders a NUMBER from data — a chart/gauge,
      v6).** The smoke asserts the **figure the visualization draws == the underlying aggregate**
      (e.g. the donut center total == `Σ` segments == the count; the bar values == the per-key
      counts) — so a chart cannot display a fabricated figure ("**zero faked chart numbers**" is
      *checked*, not claimed). The renderer's **graceful degradation** (empty / single-segment /
      single-point → no throw, no NaN) is asserted too (this composes with the v4 hand-rolled
      renderer gate — a chart IS one). → else FAIL.
- [ ] **Gated-write negatives (only when a build WRITES, v7).** A write has no equivalence twin,
      so the smoke proves a **DENY-BY-DEFAULT gate** against a **TEMP FIXTURE** (`mkdtempSync`,
      never the real data, no live commit): **G1** OFF (no opt-in env ⇒ the write tool **absent**
      from `tools/list`) / ON (present); **G4** wrong `baseSha256` ⇒ a **conflict** `isError`,
      file **unchanged**; **G2** unknown / traversal / **symlink-escape** ref ⇒ `isError`, escape
      target untouched; **G3** a forged-frontmatter body ⇒ on-disk frontmatter re-attached,
      forgery gone; a **lossless round-trip** (own body back ⇒ byte-identical, sha a re-hash) +
      the concurrency follow-through (a real edit ⇒ new sha; old sha now conflicts). The git arg
      builders (`add -- <rel>`, **never** `-A`) + the audit formatter are **unit-tested** (a real
      `commit:true` is **not** asserted live); the **audit log** is asserted appended; a
      **real-data sentinel** hash is unchanged before/after (isolation); every read-only assertion
      stays as **regression**. → else FAIL.
- [ ] **Negative cases** fire: unknown method → `-32601`, unknown tool → `isError`,
      malformed input → the right error; and **untrusted input is confined** (a traversal
      id → `isError`/`null`). (With the SDK wrapper the exact codes are the SDK's — verify
      them with the probe, e.g. unknown resource → `-32602`.) → else FAIL.
- [ ] **App-surface contract (only when an ext-apps App is built, v3).** The smoke
      **builds the bundles first**, then asserts over the real JSON-RPC: each App tool
      carries `_meta.ui.resourceUri` == its `ui://` uri (and the normalized
      `_meta["ui/resourceUri"]`); `resources/list`/`resources/read` serve every UI resource
      with MIME `text/html;profile=mcp-app`; and each resource is the **bundled client App** —
      **exactly one** inline `<script type="module">`, **ext-apps traces** (`mcp-app` /
      `ui/initialize` / `callServerTool`), **inline CSS**, **references the server tools it
      calls**, **self-contained by resource reference** (no `<script src>`/`<link
      href>`/`url(http…)` — **not** "no `http(s)://`"), and — the load-bearing inversion —
      carries **NO baked-in live data** (the data is fetched at runtime via the session); two
      reads are byte-identical; an unknown `ui://` uri → the SDK's error. The **pure renderer**
      the client App runs is asserted **separately in node** over the live model (live values
      by equivalence + escaping + determinism) — that, not the bundle, is where the live data
      is checked. → else FAIL.
- [ ] **Hand-rolled renderer (only when one is built, v4).** The smoke imports the **pure
      renderer in node** and asserts each supported construct produces the right markup,
      injected text is **HTML-escaped**, output is **deterministic**, and — the load-bearing
      honesty check — **unsupported input degrades gracefully** (escaped text / a fallback,
      **no throw**); it also renders a **real wiki doc** without throwing. The same renderer
      is exercised over the real transport too (e.g. a `--http /doc/<ref>` curl). Tokens that
      exist only **after** a build (bundle contents) are asserted on the **built artifact**,
      not the source. → else FAIL.
- [ ] The run prints **`smoke PASS N/N`** with the two numbers **equal**, exits **0**,
      and the reported `N` is the **literal program output** — never fabricated. → else
      FAIL.

**D. Code-vs-wiki separation (schema §9).**
- [ ] All code is under `services/<id>/`; **nothing executable is under `wiki/`**; the
      wiki namespace `wiki/projects/<id>/` holds only artifacts (README, spec, sprints,
      project-only skills). Both trees share the `<id>`. → else FAIL.

**E. Self-contained view / App resource (only when a view OR an App UI is built).**
- [ ] The served page **or** bundled App resource contains **no** `<script src>`, **no**
      `<link href>`, and **no** CSS `url(http(s)://…)` — all assets inlined, renders with no
      network (so no `_meta.ui.csp` allowlist is needed). **Judge by resource reference, NOT
      by the absence of bare `http(s)://` (v3)** — a bundle that inlines its libraries contains
      library URL strings, so a bare-URL test gives false failures. Injected wiki text is
      **HTML-escaped** (asserted in the *server-rendered* surface against its body, and in the
      *pure renderer in node* for a bundled client App, whose bundle carries no rendered data).
      A **server-rendered doc page** (e.g. `--http /doc/<ref>` rendering wiki markdown) is judged
      self-contained by **resource reference** too, **not** by "no `http(s)://`": rendered content
      legitimately carries external **hyperlink hrefs** (`<a href="https://…">`), which load nothing
      (v4). → else FAIL.

**F. Honesty.** Report the real `smoke PASS N/N`; record **no-skill** (first instance of
a kind) / **no-change** / **estimates-as-estimates** as-is. State the **honest boundary**
of what was verified (e.g. the server + the served bytes are verified; whether a host MCP
client or a browser *renders* it is the human's part, not asserted unless a headless
check actually ran). **For an ext-apps App specifically (v3):** the smoke proves the
**server side** — the tool advertises `_meta.ui.resourceUri`, and the resource is served with
the mcp-app MIME as a **bundled client App** (one inline module script, ext-apps traces,
inline CSS, zero external resource references, referencing the tools it calls) — plus the
**pure renderer in node**. It does **NOT** prove that a host actually opens the **App
session** and **paints the DOM** (running the client App's `connect()` + `callServerTool` +
render needs a real host + browser, neither in a `node` smoke). Say so plainly — *exposing a
bundled client App* is not *the host rendering it*; that is **user-verified** (rebuild +
restart the host). Note too that "exposed but not rendered" already bit once: loop #10 served
the resource as static HTML and it did not open, which is why v3 makes it a client App. **For
an interactive client App (v4):** the boundary goes one layer deeper than *renders* — a
read-only **drill-down** (a click → a single-iframe swap → paint, via event delegation) is
**user-verified** too: the smoke proves the **pure renderers** (in node + over the real
transport) and the **bundle shape** (it references the tools + the drill-down runtime), but a
`node` smoke drives no DOM, so *handling a click* is the human's part, stated plainly. **For a
data visualization (a chart, v6):** the boundary extends to **pixels** — the smoke proves the
chart **strings** (right markup + the **real numbers** == the aggregate + graceful degradation +
self-containment, in node and over `--http` curl), but whether the host **paints** the donut /
sparkline / bars is **user-verified**. A read-only chart can also be **self-referentially live**
(e.g. a sprint-status donut that flips as the loop's own sprint closes) — that is *correct*
precisely because the gate is an **equivalence to a live re-count**, never a hard-coded number;
say so, and never assert a fixed figure. **For a GATED WRITE (v7):** the smoke proves the
**server-side gate** against a **temp fixture** — the write tool is **absent** without the opt-in
env (G1); with it, a save is path-confined (`realpathSync`, incl. a symlink-escape — G2),
re-attaches the on-disk frontmatter (G3), rejects a sha conflict (G4), and round-trips losslessly
— and the **real data is byte-identical after** (a sentinel hash). It does **NOT** assert a real
**`commit:true`** git write live (that would mutate the repo), so the **git arg builders** (`add
-- <rel>`, never `-A`) **and** the audit formatter are **unit-tested** instead, and the
audit-append is asserted on a save. And whether the **host actually renders the editor and saves**
is **user-verified** (set the opt-in env, rebuild, restart). Say all of this plainly — *proving a
gate's negatives + a lossless round-trip on a fixture* is not *committing to the real repo* and is
not *the host editing*. → else FAIL.

## Changelog

- **v7** (loop #15, the **sixth dogfood** — the eighth build) — running the **gated editor** (the
  product's **first WRITE**) *through* this skill exposed that it only **flagged** writes in "When
  to use" ("determinism/equivalence does not directly apply — adapt it") but named **no concrete
  discipline** for one. A write has **no equivalence twin**, so the adaptation is now explicit: an
  **isolated writer** (the read-only data layer stays byte-identical, its equivalence smoke kept as
  **regression**) behind a **DENY-BY-DEFAULT gate whose negatives are measured** — **G1**
  registration (opt-in env + transport; tool **absent** by default) · **G2** `realpathSync` confine
  (`..` / symlink-escape / outside) · **G3** server-authoritative frontmatter · **G4** sha256
  optimistic concurrency · **G6** explicit-pathspec git (`add -- <rel>`, never `-A`) + an
  append-only audit log — **plus a lossless round-trip**, all run against a **TEMP FIXTURE**
  (never the real data, no live commit; a real-data sentinel proven unchanged). The parts that
  **cannot** be asserted deterministically — a real `commit:true`, the host editing — are
  **unit-tested** (the git arg builders + audit) and **user-verified**, said plainly. Generalized
  **step 3** (the gated-write rule), **step 4/5**, the **§C** gate-negatives checkbox, and **§F**
  (the gated-write boundary). The **data layer / spec-first / equivalence-smoke core is unchanged**
  — the **eighth** consecutive build with it intact; a dogfood-surfaced **fix**, like
  v2/v3/v4/v5/v6. Generalized from the eighth build,
  [[activities/2026-07-01-010000-build-gated-editor]].
- **v6** (loop #14, the **fifth dogfood** — the seventh build) — running the **three inline-SVG
  charts** build *through* this skill exposed two gaps. (1) v5's drift-gate rule was framed for an
  **enumeration** (`list.length == the count`, a 1:1 view) and only **gestured** at aggregates;
  loop #14 is the first build to expose an **aggregate** (`sprintStatusCounts`/`activitiesByDay`/
  `opCounts` each **partition** a count), where `list.length ≠ count` and the honest invariant is
  **`Σ values == the count`** — and where one count **partitions in multiple shapes**. (2) The
  build **renders a number from data** (a donut total, a bar value), and a chart can **lie
  visually**, so the smoke must assert the **figure the chart draws == the underlying aggregate**
  ("**zero faked chart numbers**"). Generalized **step 5** + the **§C** drift-gate checkbox (the
  `Σ aggregate == the count` reduction, in N shapes) + a new **§C** rendered-number checkbox, and
  **§F** (the host-paint boundary extends to chart pixels; a read-only chart may be
  **self-referentially live**, which is safe *because* the gate is an equivalence, never a
  hard-coded figure). v4's hand-rolled-renderer + graceful-degradation rule **transferred
  unchanged** (a chart IS a hand-rolled renderer). The **data layer / spec-first /
  equivalence-smoke core is unchanged** — the **seventh** consecutive build with it intact; a
  dogfood-surfaced **fix**, like v2/v3/v4/v5. Generalized from the seventh build,
  [[activities/2026-07-01-003000-build-svg-charts]].
- **v5** (loop #13, the **fourth dogfood** — the sixth build) — running the **card → category
  navigation + sort/refresh** build *through* this skill exposed that it framed the equivalence
  gate only as "product output **== an external re-count (shell)**" and named **no discipline**
  for when a build adds a **second internal view of data it already derives**: loop #13's
  `listCategory` enumerates **exactly** what `computeStats` counts, so the honest gate is to
  assert the **two internal views agree** (`list.length == the count`) **in addition to** each
  `== an independent shell re-count` (three ways) — a **self-consistency / drift gate** that
  catches a count↔enumeration drift an each-against-shell check alone could miss, and survives
  the wiki growing. Generalized **step 5** (the drift-gate rule) and added a **§C** checkbox for
  it. The **data layer / spec-first / equivalence-smoke core is unchanged** — the **sixth**
  consecutive build with it intact; a dogfood-surfaced **fix**, like v2/v3/v4. Generalized from
  the sixth build, [[activities/2026-07-01-001500-build-category-nav]].
- **v4** (loop #12, the **third dogfood** — the fifth build) — running the **interactive
  multi-color viewer** build *through* this skill exposed that it named **no discipline for a
  hand-rolled renderer forced by a CSP/`eval` ban**. A host iframe that blocks `eval` cannot
  bundle `marked`/`mermaid`, so a rich UI must hand-roll its renderers; the skill must say a
  hand-rolled renderer is honest only if it **documents its bounded subset**, **tests graceful
  degradation** (unsupported input → escaped/fallback, never a crash), and **does not claim a
  full engine**. Generalized **step 3** (the hand-rolled-renderer-under-CSP rule + keep the
  **source grep-clean**: `String.fromCharCode` sentinels, never a literal NUL/PUA char), the
  **§C** smoke gate (assert the pure renderer in node — supported constructs + escaping +
  determinism + **graceful degradation** + a real wiki doc — and over the real transport; assert
  build-only tokens on the **built artifact**), **§E** (a server-rendered doc page is
  self-contained by **resource reference**, since rendered content carries external hyperlink
  hrefs), and **§F** (the host boundary extends from *renders* to **handles interaction** — a
  read-only drill-down's click→iframe→paint is **user-verified**). The data layer / spec-first /
  equivalence-smoke core is **unchanged** — the **fifth** consecutive build with it intact; a
  dogfood-surfaced **fix**, like this skill's v1→v2→v3. Generalized from the fifth build,
  [[activities/2026-06-30-235900-build-interactive-viewer]].
- **v3** (loop #11, the **second dogfood** — the fourth build) — running the build *through*
  this skill exposed that v2 still described the App UI resource as **server-rendered
  self-contained HTML** (its `text` rendered live by the pure renderer) and tested
  self-containment by the **absence of bare `http(s)://`** — both **wrong** for an ext-apps
  App a host actually renders. A host renders a UI resource by opening an **App session** with
  a **bundled CLIENT App** inside it (imports the App runtime, sets `ontoolresult`,
  `connect()`s, fetches via `callServerTool`, renders into the DOM); a static blob gives the
  host nothing to connect (loop #10's non-render, now explained). And a bundle inlines library
  **URL strings**, so self-containment must be judged by **resource references**. Generalized
  step 4 (the App UI is a **bundled client App** built with `vite` + `vite-plugin-singlefile`
  into one self-contained `dist/<app>.html`, served as static bytes via `readFileSync`; data
  fetched **live** through the session, not baked in; `--http` stays the *server-rendered*
  surface), the §C App-surface gate (assert the bundle's client-App properties + **no
  baked-in data** + the **pure renderer separately in node**), §E (self-containment by
  **resource reference**, not bare URL), and §F (host **render** — the App session + paint —
  is **user-verified**, one layer deeper than v2's "host render not proven"). Added: **verify
  the client API AND the bundler toolchain empirically before coding.** The data layer /
  spec-first / equivalence-smoke are **unchanged** — a dogfood-surfaced **fix**, like
  [[skills/ingest-source]] v1→v2 and this skill's own v1→v2. Generalized from the fourth build,
  [[activities/2026-06-30-235500-build-bundle-client-app]].
- **v2** (loop #10, the **first dogfood** — the third build) — running the build *through*
  this skill exposed that step 4 (and §C/§E/§F) assumed a **hand-rolled, dependency-free**
  wrapper, which a host-rendered **ext-apps MCP App** contradicts: the App contract
  (`_meta.ui.resourceUri` + `ui://` resources via `resources/read`, MIME
  `text/html;profile=mcp-app`) is the SDK's job. Generalized the wrapper to **two honest
  options** (hand-rolled **or** the official `@modelcontextprotocol/sdk` + `…/ext-apps`,
  picked by target surface and recorded), added the **App-surface contract** to the §C
  smoke gate, widened §E to App resource HTML, and sharpened §F's honest boundary
  (server-side proven, **host render not**). The data layer / spec-first / equivalence-smoke
  are **unchanged** — a dogfood-surfaced **fix**, like [[skills/ingest-source]] v1→v2.
  Also adds: **verify the real SDK/host API empirically (a throwaway probe) before
  production code.** Generalized from the third build,
  [[activities/2026-06-30-234500-build-ext-apps-app]].
- **v1** (loop #9) — minted from the two builds of loops #8–#9: the 6-step procedure +
  the PASS/FAIL verification section. The verification section is the skill's reason to
  exist — it turns schema §9's two non-negotiables (spec-first · deterministic smoke)
  into checkable done-criteria: spec-first **provable from commit order** (A), purity /
  determinism **enforced and tested** (B), an **equivalence** smoke over the **real
  transport** that never hard-codes a count and proves the path-confine + negative cases
  (C), the code-vs-wiki separation (D), the self-contained-view rule (E), and the honest
  reporting of counts / boundaries / deferrals (F). Mirrors how [[skills/ingest-source]]
  and [[skills/query-synthesize]] were each written from **two** runs, not one.

## Related

- Operation & rules: schema **§9** (code-vs-wiki separation + the `build` op) and **§5**
  (per-project namespace). Sibling operation skills: [[skills/ingest-source]] ·
  [[skills/query-synthesize]] · [[skills/lint]] — this is their `build` counterpart,
  minted by the same twice-rule. Agentic framing: [[concepts/agentic-systems]] ·
  [[concepts/agent-components]].
- The project it was generalized from: [[projects/m1-mcp-app-dashboard/README]] ·
  contract [[projects/m1-mcp-app-dashboard/spec]]. Runs that seeded it: loop #8
  [[activities/2026-06-30-221500-build-status-dashboard]] · loop #9
  [[activities/2026-06-30-233000-build-dashboard-views]] · loop #10 (first dogfood → v2)
  [[activities/2026-06-30-234500-build-ext-apps-app]] · loop #11 (second dogfood → v3)
  [[activities/2026-06-30-235500-build-bundle-client-app]] · loop #12 (third dogfood → v4)
  [[activities/2026-06-30-235900-build-interactive-viewer]] · loop #13 (fourth dogfood → v5)
  [[activities/2026-07-01-001500-build-category-nav]] · loop #14 (fifth dogfood → v6)
  [[activities/2026-07-01-003000-build-svg-charts]] · loop #15 (sixth dogfood → v7, the first
  WRITE / m1 parity) [[activities/2026-07-01-010000-build-gated-editor]]. Spine: [[index]].
