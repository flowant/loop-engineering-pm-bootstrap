# Loop #8 — Build the `status_dashboard` MCP server (first project, first BUILD)

_Activity record · 5W1H · written at completion. Previous activity:
[[activities/2026-06-30-213000-refactor-abolish-log]]. Sprint:
[[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]]._

## Human prompt (verbatim)

> Run the EIGHTH sprint (loop #8) — the FIRST project that applies this methodology to building a real product, introducing a new operation: BUILD.
>
> Create your first project namespace `wiki/projects/m1-mcp-app-dashboard/` (README + register it in the wiki index), and update the schema (CLAUDE.md) to codify the code-vs-wiki separation and add the `build` op (plus a .gitignore so build/editor artifacts and any .obsidian stay out).
>
> Then build, spec-first, a MINIMAL local **stdio MCP server** under `services/m1-mcp-app-dashboard/` that exposes a `status_dashboard` tool returning deterministic stats about THIS wiki (a pure read-only data layer over the wiki files — counts of activities, concepts, sources, skills, sprints; no LLM). Write `spec.md` (data contract + verify_command) BEFORE building. Then build the server + a smoke test over JSON-RPC; report the real PASS count.
>
> In the retro, judge skill genesis HONESTLY: this is the FIRST build, so the twice-rule has NOT fired — do NOT create a build skill yet. Close the sprint.
>
> Build-sprint rules (every step #8-15):
> - You are on git branch `validate-en/run-3-1-3-2` (already checked out). Commit step by step with rich before/after messages (this becomes video narration). Do not squash.
> - CODE LIVES OUTSIDE THE WIKI: all code goes under the repo root at `services/m1-mcp-app-dashboard/`. The wiki project namespace `wiki/projects/m1-mcp-app-dashboard/` holds only wiki artifacts (README, spec.md, sprints). Never put code under wiki/.
> - SPEC-FIRST: before building in a sprint, update the project spec.md (data/tool contract + a verify_command), then build to it.
> - DETERMINISTIC VERIFICATION: every build sprint ends with a SMOKE TEST exercised over real JSON-RPC / node, asserting and REPORTING actual PASS counts (e.g. "smoke PASS 8/8"). Never fake a count. The data layer is pure computation over the wiki files (no LLM).
> - ENGLISH ONLY for everything a viewer sees: UI strings, sample/rendered wiki data, comments, commit messages, activity records. Code identifiers may stay as-is. Never write a Korean character. Ignore MANUAL.ko.md.
> - A remote exists but DO NOT push. Never touch anything outside this folder. Be honest in the retro (no-skill / no-change are valid results).

## 5W1H

- **What** — Ran loop #8, the wiki's **first `build`** and **first project**. Created
  the first per-project namespace `wiki/projects/m1-mcp-app-dashboard/` and built —
  **spec-first** — a **minimal local stdio MCP server** under
  `services/m1-mcp-app-dashboard/` (outside the wiki) exposing one tool,
  **`status_dashboard`**, a **deterministic, read-only data layer over the wiki files**
  (counts of activities · concepts · sources · skills · sprints; **no LLM**). Proved it
  with a smoke test over **real JSON-RPC**: **`smoke PASS 14/14`, exit 0**.
- **Why** — Seven prior loops all maintained the **wiki itself** (ingest/query/lint/
  refactor). This loop is the methodology's first application to **building a software
  product** — which forces two new questions the schema had never answered: *where does
  code live relative to the wiki*, and *what makes a build loop's verification honest*.
  Answers: code lives **outside** the wiki under `services/<project-id>/` (the wiki is
  memory, code is product); a build is verified by a **deterministic smoke** whose output
  is a pure function of the wiki files, asserted by **equivalence** against an independent
  re-count (never a hard-coded number that would rot as the wiki grows).
- **Who** — The agent (Claude Code, Opus 4.8), unattended, on branch
  `validate-en/run-3-1-3-2`.
- **When** — 2026-06-30, ~21:45–22:15 (estimate; same-day, after loop #7's ~21:40).
- **Where** — **Schema:** `/CLAUDE.md` (§2 layout + lazy list, §3 `<op>` set, new **§9**)
  and new `/.gitignore`. **Wiki namespace:** `wiki/projects/m1-mcp-app-dashboard/`
  (`README.md`, `spec.md`, `{skills,concepts,sources}/` skeleton, and this loop's
  `sprints/2026-06-30-214500-build-status-dashboard/`). **Code (outside the wiki):**
  `services/m1-mcp-app-dashboard/` (`package.json`, `src/wiki-stats.js`, `src/server.js`,
  `test/smoke.mjs`, `README.md`). **Spine:** [[index]] (Projects). This activity. **Not
  touched:** `raw/` (immutable), `MANUAL.md` / `MANUAL.ko.md` (read-only).
- **How** — One project sprint, created first, then steps committed one per commit (no
  squash):
  1. **plan** — opened the first **per-project** sprint
     ([[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]]),
     recalling the spine + all seven loops + three skills + schema + MANUAL §2.3/§2.5/§3,
     and fixing the determinism constraint and honest skill verdict up front.
  2. **T1 [schema]** — codified the **code-vs-wiki separation** (new `/CLAUDE.md` §9),
     added **`build`** to the `<op>` set, named the project-creation trigger, and added
     `/.gitignore`.
  3. **T2 [project]** — created the namespace (`README.md` + `{skills,concepts,sources}/`)
     and registered it in [[index]] Projects (was `(none yet)`).
  4. **T3 [spec]** — wrote [[projects/m1-mcp-app-dashboard/spec]] (data contract +
     `verify_command`) **before any code** — committed ahead of `services/`, so `git log`
     proves spec-first.
  5. **T4 [build]** — built the dependency-free server: `src/wiki-stats.js` (pure
     read-only `computeStats`) + `src/server.js` (hand-rolled stdio JSON-RPC 2.0:
     `initialize`/`tools/list`/`tools/call`, `-32601`/`-32700` errors). Verified with a
     hand-fed round-trip.
  6. **T5 [build: smoke]** — wrote `test/smoke.mjs`, ran the `verify_command`:
     **`smoke PASS 14/14`, exit 0**, every count cross-checked against an independent
     shell re-count.
  7. **record** — this activity + registered loop #8 in [[index]].
  8. **retro** — closed loop #8 — see the sprint retro.

## Outcome (honest inventory)

- **Created:** the first project (wiki namespace + `services/` code tree, same
  `<project-id>`); the schema's §9 + `/.gitignore`; this activity. **Updated:**
  `/CLAUDE.md`, [[index]]. **Smoke:** **14/14** real PASS over JSON-RPC. **Not touched:**
  `raw/`, `MANUAL.md`, `MANUAL.ko.md`.
- **The result, in one line:** the workspace now **builds products** without polluting
  its memory — code in `services/`, contracts and records in the wiki — and the first
  product (`status_dashboard`) returns `{activities, concepts, sources, skills, sprints}`
  as a deterministic, read-only function of the wiki files, proven by an equivalence
  smoke that survives the wiki growing.
- **Skill genesis (honest):** **no build skill** — this is the **first** build, so the
  §7 twice-rule **cannot** have fired (exact symmetry with loop #1's first ingest and
  loop #4's first query, both of which deferred their skill to the second instance). A
  build skill is a candidate for the **second** build loop, not this one.
- **Honesty markers:** the smoke count `14/14` is the literal program output, not
  asserted prose; determinism is enforced in code (no `Date`/`Math.random`/LLM) and
  tested (two calls byte-identical); the spec-first ordering is provable from commit
  order, not just claimed; the `MANUAL.md` gap (it names neither `services/` nor a
  `build` op) is recorded as a manual↔schema divergence, not patched; the `When` is an
  estimate.

## Related

- Project: [[projects/m1-mcp-app-dashboard/README]] · contract:
  [[projects/m1-mcp-app-dashboard/spec]] · sprint:
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]].
- The schema it extended: `/CLAUDE.md` §9 (code-vs-wiki separation + the `build` op).
  Spine: [[index]]. Previous activity: [[activities/2026-06-30-213000-refactor-abolish-log]].
