# Sprint — Build the `status_dashboard` MCP server (loop #8, first BUILD)

_**Project** sprint · `projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/`.
Eighth operating loop. Op kind: **build** — the **first time this methodology is
applied to building a real software product**, and the **first per-project
namespace**. Loops #1–#3 were `ingest`, #4–#5 `query`, #6 `lint`, #7 `refactor`
— all of them maintained the **wiki itself**. This loop adds a fourth kind of
work: producing **code** that lives **outside** the wiki (`services/`) while its
**wiki artifacts** (README, spec, this sprint) live inside the per-project
namespace `projects/m1-mcp-app-dashboard/`._

## Goal

Stand up the first project, `m1-mcp-app-dashboard`, and build — **spec-first** —
a **minimal local stdio MCP server** that exposes one tool, **`status_dashboard`**,
returning **deterministic** counts about THIS wiki (activities · concepts ·
sources · skills · sprints) as a **pure, read-only data layer over the wiki
files — no LLM**. Then prove it with a **smoke test exercised over real
JSON-RPC** that reports an honest PASS count.

Five tasks, each its own commit (rich before/after messages — this history is
video narration; **do not squash**):

1. **T1 [schema]** — codify the **code-vs-wiki separation** in `/CLAUDE.md`
   (code lives at repo-root `services/<project-id>/`, never under `wiki/`; the
   wiki namespace holds only wiki artifacts), add **`build`** to the activity
   `<op>` vocabulary, name the **project-creation trigger**, and add a repo-root
   **`.gitignore`** so build/editor artifacts and any `.obsidian/` stay untracked.
2. **T2 [project]** — create the first per-project namespace
   `wiki/projects/m1-mcp-app-dashboard/` (`README.md` + `{skills,concepts,sources,sprints}/`
   per schema §5) and **register it in the spine** ([[index]] Projects section).
3. **T3 [spec]** — **before any code**, write `wiki/projects/m1-mcp-app-dashboard/spec.md`:
   the tool/data contract (counting rules per category, output shape, the
   determinism / no-LLM / read-only guarantees) **and a `verify_command`** the
   build must satisfy.
4. **T4 [build]** — build the server under `services/m1-mcp-app-dashboard/`:
   a pure data layer (`src/wiki-stats.js`) + a hand-rolled stdio JSON-RPC MCP
   server (`src/server.js`) implementing `initialize` / `tools/list` /
   `tools/call status_dashboard`. **Dependency-free** (no npm install, no network).
5. **T5 [smoke]** — write `test/smoke.mjs`: spawn the server, speak **real
   JSON-RPC over stdio**, and assert the tool's output **equals an independent
   re-count** of the wiki files (so it stays correct as the wiki grows — including
   this very loop's own additions). Run it; **report the real PASS count**.

Then **record** a 5W1H activity (human prompt verbatim, actions summarized) into
the single timeline, register loop #8 in [[index]], and write a **retro** that
judges skill genesis **honestly**.

## Context (recall)

Recall scanned the spine ([[index]] + the `activities/` timeline) + all seven
prior loops + the three skills + the schema (`/CLAUDE.md`) + `MANUAL.md` §2.3/§2.5/§3.

- **The arc so far:** bootstrap → #1–#3 ingest (3 sources, [[skills/ingest-source]],
  dogfooded → v3) → #4–#5 query (2 concepts, [[skills/query-synthesize]] v2) → #6
  first standalone lint + [[skills/lint]] v2 (operator path) → #7 first refactor
  (abolished `log.md`; single timeline). The wiki holds **3 sources · 7 concepts ·
  3 skills · 8 activities · 7 sprints**, lint-clean, **0 projects** (every loop so
  far was common-asset work).
- **This loop is a genuine "first" on two axes at once:** the first **project**
  (so §2.3/§5 per-project namespace rules get exercised for real) and the first
  **build** (the first time the loop produces a software product, not a wiki edit).
- **The compounding pattern to honor (from #1/#4/#6):** a skill is **NOT** minted
  on the **first** instance of a new operation. #1 (first ingest) and #4 (first
  query) both deferred their skill to the **second** instance; #6's lint skill came
  via the **operator-instructed** path, recorded as such. This loop is the **first**
  build → by the same rule the **build skill must NOT be minted yet** (the twice-rule
  cannot have fired). The retro states this plainly.
- **Determinism is the build's load-bearing constraint.** The output must be a pure
  function of the wiki's files — **no clock, no random, no LLM** — so the smoke test
  can assert it. The trap to avoid: hard-coding expected counts (they'd break the
  moment this loop adds its own activity/sprint). The robust shape is **equivalence**:
  the tool's count == an independent re-count of the same files, computed a different
  way in the test. That invariant survives the wiki growing.

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. No external fetch, no agent
  fan-out, **no npm install** (the server is hand-rolled, dependency-free) — a schema
  edit + `.gitignore`, a project skeleton, one spec, ~3 small source files + a smoke
  test, one activity, spine edits, one retro. Node is available (`node --version` →
  v24).
- **Termination:** goal met = (1) `/CLAUDE.md` codifies code-vs-wiki separation +
  the `build` op + the project-creation trigger, and a `.gitignore` exists; (2) the
  project namespace exists with README + `{skills,concepts,sources,sprints}/` and is
  registered in [[index]]; (3) `spec.md` exists **and predates the code** in commit
  order, with a data contract + `verify_command`; (4) the server is built under
  `services/m1-mcp-app-dashboard/` and answers `initialize`/`tools/list`/`tools/call`;
  (5) the smoke test runs over real JSON-RPC and **reports an honest PASS count, with
  every count cross-checked against an independent re-count**; (6) 5W1H activity +
  [[index]] updated; (7) retro written with an **honest** skill-genesis verdict
  (first build → no build skill).
- **Re-run safety:** checkpoint below; every task is an idempotent file write; the
  smoke test is read-only and repeatable (it recounts live, so it passes before and
  after the record step adds this loop's activity).

## Checkpoint

- [x] Plan — project sprint scaffold created (this file + 5 task files). First
      per-project sprint folder. [4672e96]
- [x] T1 — `/CLAUDE.md` codifies code-vs-wiki separation (new **§9**) + `build` op
      (in §3 `<op>` set) + project trigger; repo-root `.gitignore` added. [schema]
- [x] T2 — `wiki/projects/m1-mcp-app-dashboard/` created (README + 4 subfolders);
      registered in [[index]] Projects. [project]
- [x] T3 — `spec.md` written (data contract + `verify_command`) **before** any code. [spec]
- [x] T4 — server built under `services/m1-mcp-app-dashboard/` (pure data layer +
      stdio JSON-RPC MCP server); dependency-free; hand-fed JSON-RPC round-trip OK. [build]
- [x] T5 — `test/smoke.mjs` runs over real JSON-RPC; **smoke PASS 14/14, exit 0**;
      all 5 counts cross-checked vs independent shell re-count. [build: smoke]
- [x] Record — 5W1H activity [[activities/2026-06-30-221500-build-status-dashboard]]
      (human prompt verbatim) + loop #8 registered in [[index]] Activities.
- [x] Retro — loop #8 closed; Result + Retro written; **no build skill** (honest; first
      build, twice-rule not fired). Headline gap **G-build-op-family** closed in schema §9.

## Task index

- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/tasks/T1-schema-and-gitignore]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/tasks/T2-project-namespace]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/tasks/T3-spec]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/tasks/T4-build-server]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/tasks/T5-smoke]]

## Log

_(filled as tasks complete; newest at the bottom)_

- Plan done — **first project sprint** created under the new per-project namespace
  `projects/m1-mcp-app-dashboard/sprints/`. Recall captured (spine + all seven loops +
  three skills + schema + MANUAL §2.3/§2.5/§3). This loop is the first **build** and
  the first **project**; the plan fixes the load-bearing constraint up front
  (determinism = output is a pure function of the wiki files, verified by
  count==recount **equivalence**, not hard-coded numbers) and pre-commits to the honest
  skill verdict (first build → no skill).
- T1 done [schema] — `/CLAUDE.md`: §2 layout now shows `services/<id>/` (code, outside
  the wiki) and `.gitignore`; `services/` added to the **lazy** list; §3 `<op>` set
  extended with **`build`**; new **§9 "Code products & the code-vs-wiki separation"**
  codifies (a) code lives at `services/<project-id>/`, never under `wiki/`; (b) the wiki
  namespace holds only wiki artifacts; (c) the project-creation trigger; (d) the `build`
  op's two non-negotiables — **spec-first** (spec committed before code) and
  **deterministic smoke** (`smoke PASS N/N`, tool-output == independent re-count). Added
  repo-root `/.gitignore` (`node_modules/`, `dist/`, `build/`, `.obsidian/`, `.DS_Store`,
  editor dirs). `MANUAL.md`/`raw/` untouched (the manual names neither `services/` nor
  `build` — recorded divergence). Task:
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/tasks/T1-schema-and-gitignore]].
- T2 done [project] — created the **first per-project namespace**
  `wiki/projects/m1-mcp-app-dashboard/`: `README.md` (product summary + the code↔wiki
  split table + §5 isolation rule + status) and the §5 skeleton `{skills,concepts,sources}/`
  (each with a `.gitkeep`; `sprints/` already held this sprint). Registered it in [[index]]
  — the **Projects** section no longer says `(none yet)`; it links the README + names
  the spec and the `services/` code location. Task:
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/tasks/T2-project-namespace]].
- T3 done [spec] — wrote [[projects/m1-mcp-app-dashboard/spec]] **before any code**
  (spec-first, schema §9 — provable from `git log`: this commit precedes the `services/`
  commit). It pins: the stdio newline-delimited JSON-RPC transport + the four methods +
  the error codes (`-32601`/`-32700`); the `status_dashboard` tool (empty input; counts
  returned as both `content` text and `structuredContent`; unknown-tool → `isError`); the
  **exact counting rule per key** (activities pattern, concepts/sources `*.md`, skills =
  `<name>/SKILL.md` dirs, sprints = every `sprint.md` whole-wiki); the **deterministic /
  read-only / `WIKI_ROOT`-relocatable** guarantees; the `verify_command`
  (`node test/smoke.mjs` → `smoke PASS N/N`, exit 0); and the **equivalence** verification
  principle (assert == independent re-count, never hard-code — so it survives the wiki
  growing this very loop). Task:
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/tasks/T3-spec]].
- T4 done [build] — built the server under `services/m1-mcp-app-dashboard/` (outside the
  wiki, schema §9): `package.json` (`type:module`, **no dependencies**, scripts
  start/smoke); `src/wiki-stats.js` — the **pure read-only data layer** `computeStats()`
  (the five counting rules, `node:fs` only, no `Date`/`Math.random`/write; `sprint.md`
  walk recurses real dirs only → no cycles); `src/server.js` — a hand-rolled
  **stdio newline-delimited JSON-RPC 2.0** MCP server (`initialize` / `notifications/
  initialized` no-reply / `tools/list` / `tools/call`; unknown tool → `isError`, unknown
  method → `-32601`, bad JSON → `-32700`; `WIKI_ROOT` override); plus a code `README.md`.
  **Hand-fed JSON-RPC round-trip verified** before commit: init/list/call all correct,
  counts `{activities:8, concepts:7, sources:3, skills:3, sprints:8}`, both negative cases
  fire. Formal smoke is T5. Task:
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/tasks/T4-build-server]].
- T5 done [build: smoke] — wrote `test/smoke.mjs` and ran the spec's `verify_command`:
  **`smoke PASS 14/14`, exit 0** (real output, not fabricated). It spawns the actual
  server and round-trips **real JSON-RPC over stdio**, and computes ground truth a
  **different way** (shell `find`/`ls|grep|wc`) so a `wiki-stats.js` bug would be caught,
  not mirrored. The 14 assertions: `initialize` protocolVersion · `tools/list` has the
  tool · `inputSchema` object · non-error `tools/call` with `structuredContent` · **all 5
  counts == the independent re-count** (8/7/3/3/8) · non-negative integers · `content`
  text == `structuredContent` · **determinism** (two calls identical) · **negative**
  unknown-tool → `isError` · **negative** unknown-method → `-32601`. No hard-coded count —
  so it will still pass after the record step adds this loop's activity (activities 8→9).
  Task: [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/tasks/T5-smoke]].
- Record done — wrote the 5W1H activity
  [[activities/2026-06-30-221500-build-status-dashboard]] (human prompt **verbatim**,
  actions summarized, linked to the previous activity + every page touched) and registered
  loop #8 in [[index]] (Activities). **Re-verified the equivalence claim:** re-ran the
  smoke **after** adding the activity — `activities` is now **9 == 9** and `sprints` **8 ==
  8**, **`smoke PASS 14/14`, exit 0**. The count the data layer reports moved with the
  wiki and the test stayed green — exactly what a hard-coded number could not do. This is
  the re-run-safety invariant demonstrated, not asserted.

## Result

**Goal met, in full — schema + project + spec-first build + deterministic smoke +
record + retro.** The workspace now **builds software products without polluting its
memory**: (1) `/CLAUDE.md` gained **§9** (code lives at `services/<project-id>/`,
**outside** the wiki; the wiki namespace holds only artifacts; project-creation
trigger; the `build` op's two non-negotiables — spec-first + deterministic smoke),
the `<op>` set gained `build`, and a repo-root `/.gitignore` was added; (2) the first
per-project namespace `wiki/projects/m1-mcp-app-dashboard/` exists (README + `spec.md`
+ `{skills,concepts,sources,sprints}/`) and is registered in [[index]]; (3)
[[projects/m1-mcp-app-dashboard/spec]] was written and committed **before** any code
(spec-first, provable from `git log`); (4) the server was built under
`services/m1-mcp-app-dashboard/` — a **dependency-free** stdio JSON-RPC MCP server
(`src/server.js`) over a **pure read-only** data layer (`src/wiki-stats.js`); (5) the
smoke test over **real JSON-RPC** reported **`smoke PASS 14/14`, exit 0**, each of the
five counts cross-checked against an **independent shell re-count**. Final inventory:
**3 sources · 7 concepts · 3 skills · 9 activities · 8 sprints (7 common + 1 project) ·
1 project · 1 code product** (`services/`, outside the wiki). **0 genuine** dangling
wiki-links in the loop's pages (103 links checked; the two flagged tokens are the
documented `[[log]]`/`[[page]]` false-positive class from loop #7). **No build skill** —
honest (first build).

## Retro

**Verify & evaluate (goal · deliverables · what worked / what didn't).**

- **Goal:** every clause satisfied (see Result). Schema §9 + `build` op + `.gitignore` ·
  project namespace created and registered · `spec.md` committed before code · server
  built outside the wiki · smoke over real JSON-RPC at `14/14` · 5W1H activity (human
  prompt verbatim) recorded · spine updated · honest retro.
- **Deliverables checked (by count, not asserted):** **1** project (two trees, same
  `<project-id>`); **1** schema section added (§9) + `<op>` + `/.gitignore`; **4** wiki
  artifacts (README, spec, sprint, 5 task files); **5** code files (`package.json`,
  `wiki-stats.js`, `server.js`, `smoke.mjs`, code README); **1** activity; [[index]]
  (Projects + Activities). Smoke: **14/14** real PASS, exit 0, re-verified green after
  the record step moved `activities` 8→9. Re-run safety held (idempotent writes; the
  smoke is read-only and repeatable; the equivalence assertion survived the wiki
  growing within the loop).

**What worked (loop #8):**
1. **Spec-first turned the build into a checklist, and the order is provable.** Writing
   the data contract + `verify_command` *before* the code (committed one commit earlier)
   meant T4/T5 were executing a fixed target, not inventing one — and `git log` shows the
   spec commit (`d97f46a`) precedes the code commit (`4100718`), so "spec-first" is a
   fact, not a claim.
2. **Determinism + equivalence is the honest verification shape for a data product.** The
   data layer has **no clock, no random, no LLM** (enforced in code), so its output is a
   pure function of the wiki files; the smoke then asserts that output **== an independent
   re-count computed a different way** (shell `find`/`ls|grep|wc`), never a hard-coded
   number. The payoff was demonstrated, not argued: the **record step added this loop's
   own activity** (8→9) and the smoke **stayed green** (`9 == 9`) — a hard-coded `8` would
   have failed on the loop's own bookkeeping.
3. **The code-vs-wiki separation kept both trees clean.** Code under `services/` (normal
   `package.json`/`src`/`test` layout) and artifacts under `wiki/projects/` (prose +
   contract) means the wiki's link-checker never trips over source files and the build has
   a normal home. Pairing by `<project-id>` keeps them associated without entangling them.
4. **A real protocol test, not a unit shortcut.** The smoke **spawns the actual server**
   and round-trips newline-delimited JSON-RPC over stdio (initialize/list/call + both
   error paths), so it exercises the framing and dispatch a `computeStats()` unit call
   would have skipped.

**What didn't / honest caveats (loop #8):**
1. **"Minimal" is doing real work in this verdict.** The server hand-rolls JSON-RPC and
   implements only the three methods the one tool needs — no MCP SDK, no `resources`, no
   `prompts`, no streaming. That is deliberate (m1 = smallest honest slice, dependency-
   free, no network) but it means the server is **not** a full MCP implementation; it is
   exactly enough to satisfy the spec, and the spec says so.
2. **The smoke's "independence" is strong but not total.** Ground truth is computed a
   different way (shell vs `node:fs`), which catches a logic bug in `wiki-stats.js`. But
   both sides read the **same filesystem**, so a wrong *rule we both agreed on* (e.g. if
   the spec itself mis-defined "skill") would pass. The defense is that the rule is
   pinned in `spec.md` in prose precise enough to check by hand — the human reviewer is
   the backstop the test cannot be.
3. **Honest boundary of what was verified.** This loop verifies the **server** end-to-end
   over real JSON-RPC. It does **not** verify the dashboard inside a host MCP client
   (Claude Desktop etc.) — there is no UI in m1; `status_dashboard` returns data, not a
   view. Wiring into a host and any rendering are out of scope for this loop and not
   claimed.
4. **Carry-overs, unchanged (honest):** [[skills/ingest-source]]'s D.4 still uses
   `grep -rlP` (standing item for the next *ingest* dogfood — untouched here, this is a
   build); **G-cross-skill-dedup** (the link-checker living in 3 skill copies) is neither
   widened nor closed; the project's `{skills,concepts,sources}/` are intentionally empty
   (`.gitkeep`) — nothing reusable has appeared yet, let alone twice.

**Gap accounting (honest — the point of this validation run).**
- **G-build-op-family (headline, NEW) — manual gap, closed in the schema.** `MANUAL.md`
  knows only the **wiki**: §2.1's tree has no `services/`, §2.5's operations are
  wiki-maintenance only, and the op set it names (ingest/query/lint) has no `build`
  (refactor and build are both schema extensions). So the manual gives **no** rule for
  (a) **where code lives** relative to the wiki, (b) **what a `build` op is**, or (c)
  **how a code product is verified** (its only verification notion, `lint`, is wiki
  health — useless for a server). This loop supplied all three **in `/CLAUDE.md` §9**
  (the legitimate home for a repo decision the read-only manual cannot carry): code at
  `services/<project-id>/` outside the wiki; `build` in the `<op>` set; spec-first +
  deterministic smoke as the verification gate. The manual still lacks them — recorded as
  the headline manual gap for the validation summary.
- **G-project-trigger — confirms the under-specification, now for project creation.**
  MANUAL §2.3 says a project is created "when a goal arrives" but never crisply
  distinguishes *project* work from *common* work, nor names the `services/`↔namespace
  pairing. Here the operator named the project, so the trigger was unambiguous in
  practice; the schema §9 now states the trigger and the two-tree pairing. As with every
  prior op, **the manual delegates the operation's specifics to the loop/schema that runs
  it** — the same gap family seen for ingest/query/lint/refactor, now for build.
- **G-verification-gate-duality — NEW, structural.** The workspace now has **two** kinds
  of verification gate with different shapes: `lint` (whole-wiki health, the existing
  skill) and the **build smoke** (a product's real interface, asserted by equivalence).
  They are not interchangeable and the manual anticipates neither for code. Named here so
  a future loop can decide whether the build smoke deserves its own skill (see Evolve).

**Evolve (skill) — NO new skill (honest; first build, twice-rule not fired).** This is
the **first** build operation, so the §7 "same kind of work **twice** → make a skill"
trigger **cannot** have fired — exact symmetry with loop #1 (first ingest → no skill,
minted on the 2nd) and loop #4 (first query → no skill, minted on the 2nd). There is a
clear *candidate* — a `build-mcp-tool` skill capturing spec-first + the stdio JSON-RPC
scaffold + the equivalence-smoke pattern — but minting it now would be dishonest: a
skill generalizes from **repetition**, and there has been exactly one build. It is
deferred to the **second** build loop, where the twice-rule will legitimately fire. What
this loop did instead is what a first instance should: build the artifact carefully and
**record the pattern in the spec + this retro** so the second build has something to
generalize from. **Zero skills minted, zero fixed** — and that is the truthful state.

**Close.** Loop #8 is the methodology's first step beyond maintaining its own memory: it
**built a product**. The honest signature — a contract written and committed before the
code, a determinism guarantee enforced in code and proven by an equivalence smoke that
survived the loop's own bookkeeping (`activities` 8→9, still `14/14`), code cleanly
separated from the wiki, and a build skill **deferred** because one build is not yet a
pattern. The workspace now holds **3 sources · 7 concepts · 3 skills · 9 activities · 8
sprints · 1 project · 1 code product**, **0 genuine** lint issues in the loop's pages,
and a schema that — for the first time — knows what code is and where it lives.
