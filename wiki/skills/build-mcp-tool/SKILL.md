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

_Common skill · **v2** · minted in loop #9 after the **second** build, when the schema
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
A dogfood-surfaced **fix**, like [[skills/ingest-source]] v1→v2._

## When to use

Use this when a loop's goal is to **build or extend a software product** — a local MCP
tool/server (or its companion view) — as opposed to maintaining the wiki's own pages.
It is the **build** operation. Run it inside a sprint (one build = one loop), as the
sprint's `execute` phase.

The product this skill is shaped for is the honest, verifiable kind: a **read-only data
layer over the wiki files** exposed over a real protocol. If the product needs an LLM, a
clock, randomness, the network, or **writes** to the wiki, this skill's determinism /
equivalence verification does **not** directly apply — adapt the verification (record
honestly what you could and could not assert deterministically) before relying on it.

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
     `text/html;profile=mcp-app` (`RESOURCE_MIME_TYPE`), its `text` rendered from the **live**
     data by your **pure renderer**. **Verify the real API empirically (a throwaway stdio
     probe) before production code** — do not assume export names or wire shapes. Taking a
     dependency here is honest; keep the **data layer itself dependency-free**.

   Either way: companion modes (e.g. a `--http` view) dispatch on argv and reuse the
   **same** data layer + renderer. **Confine untrusted input:** any id/path from a caller
   must be validated by a strict regex (forbidding `/`, `\`, `..`) **and** a resolved-path
   containment check, so a read-only product cannot be walked out of its tree. Any served
   view **or** App resource HTML must be **self-contained** (no external
   CDN/library/resource URL → no CSP allowlist needed) and itself deterministic.
5. **Smoke over the real interface, by equivalence.** Write `test/smoke.mjs`: **spawn
   the actual server** and exercise it over the **real transport** (JSON-RPC over stdio;
   `curl` for an HTTP view) — not a unit call. Assert the product's output **==** an
   **independent re-count computed a DIFFERENT way** (shell `find`/`ls`/`wc`, `curl`), so
   a data-layer bug is **caught, not mirrored**. **Never hard-code an expected number** —
   equivalence survives the wiki growing (including the loop's own activity/sprint
   writes). Also assert **determinism** (two calls/requests identical), **negative
   cases** (unknown tool/method/id → the right error), and the **path-confine** (a
   traversal id → `isError`/`null`). Run the `verify_command`; the printed `smoke PASS
   N/N` is the **literal program output**.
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
- [ ] **Negative cases** fire: unknown method → `-32601`, unknown tool → `isError`,
      malformed input → the right error; and **untrusted input is confined** (a traversal
      id → `isError`/`null`). (With the SDK wrapper the exact codes are the SDK's — verify
      them with the probe, e.g. unknown resource → `-32602`.) → else FAIL.
- [ ] **App-surface contract (only when an ext-apps App is built, v2).** The smoke asserts,
      over the real JSON-RPC: each App tool carries `_meta.ui.resourceUri` == its `ui://`
      uri (and the normalized `_meta["ui/resourceUri"]`); `resources/list`/`resources/read`
      serve every UI resource with MIME `text/html;profile=mcp-app`; the served HTML is
      **self-contained** and carries the **live** data (asserted by equivalence, never a
      hard-coded number); two reads are byte-identical; an unknown `ui://` uri → the SDK's
      error. If the App resource shares a renderer with a `--http` view, assert they are
      **byte-identical** (one renderer, two transports). → else FAIL.
- [ ] The run prints **`smoke PASS N/N`** with the two numbers **equal**, exits **0**,
      and the reported `N` is the **literal program output** — never fabricated. → else
      FAIL.

**D. Code-vs-wiki separation (schema §9).**
- [ ] All code is under `services/<id>/`; **nothing executable is under `wiki/`**; the
      wiki namespace `wiki/projects/<id>/` holds only artifacts (README, spec, sprints,
      project-only skills). Both trees share the `<id>`. → else FAIL.

**E. Self-contained view / App resource (only when a view OR an App UI is built).**
- [ ] The served page **or** App resource HTML contains **no** `<script src>`, **no**
      `<link href>`, and **no** `http(s)://` resource URL — all assets inlined, renders with
      no network (so no `_meta.ui.csp` allowlist is needed); injected wiki text is
      **HTML-escaped**. Asserted by the smoke against the served body / the `resources/read`
      text. → else FAIL.

**F. Honesty.** Report the real `smoke PASS N/N`; record **no-skill** (first instance of
a kind) / **no-change** / **estimates-as-estimates** as-is. State the **honest boundary**
of what was verified (e.g. the server + the served bytes are verified; whether a host MCP
client or a browser *renders* it is the human's part, not asserted unless a headless
check actually ran). **For an ext-apps App specifically (v2):** the smoke proves the
**server side** — the tool advertises `_meta.ui.resourceUri`, the resource is served with
the mcp-app MIME, the bytes are self-contained and live — but it does **NOT** prove a host
actually *renders* that resource (there is no host in the loop). Say so plainly; do not let
"exposes an App UI" be read as "opens in the host". → else FAIL.

## Changelog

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
  [[activities/2026-06-30-234500-build-ext-apps-app]]. Spine: [[index]].
