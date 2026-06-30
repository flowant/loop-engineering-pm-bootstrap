# T1 — Codify code-vs-wiki separation + the `build` op; add `.gitignore`

_Task of [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]]
(loop #8). Op: **schema**. Commit 1._

## Objective

Before the first project exists, make the **schema** describe where code lives and
what a `build` loop is — so the rest of the loop executes a decision the schema
already records (the same discipline loop #7's T1 used).

## Procedure

**A. `/CLAUDE.md`.**
1. §2 layout block — add `services/` at the repo root with a one-line note: *code
   products live here, outside the wiki, one folder per project-id*. Mark it **lazy**
   (created when the first code product is built), alongside `concepts/`/`sources/`/`sprints/`.
2. §3 — extend the activity `<op>` vocabulary to include **`build`**.
3. New section **§9 — Code products & the code-vs-wiki separation.** State the rule:
   - Code lives at repo-root `services/<project-id>/`; **never** under `wiki/`.
   - The wiki namespace `wiki/projects/<project-id>/` holds **only wiki artifacts**
     (README, spec.md, sprints, project-only skills/concepts/sources).
   - **Project-creation trigger:** create a project (namespace + `services/` folder)
     when a concrete, named product goal arrives (schema §5 / MANUAL §2.3); the
     `<project-id>` is kebab-case, user-specified or derived from the goal.
   - **`build` op discipline:** **spec-first** (write/extend the project `spec.md`
     — a data/tool contract + a `verify_command` — *before* building) and
     **deterministic smoke verification** (every build loop ends with a smoke test
     exercised over real JSON-RPC / `node`, asserting and **reporting actual PASS
     counts**; the data layer is pure computation over the wiki files, no LLM).

**B. Repo-root `.gitignore`.** Create `/.gitignore` ignoring build + editor/OS
artifacts and any Obsidian vault dir: `node_modules/`, `dist/`, `build/`, logs,
`.obsidian/`, `.DS_Store`, common editor dirs. (Keeps `services/.../node_modules`
and any `.obsidian` out; this loop installs **no** deps but the rule is set now.)

**C. Do NOT edit** `MANUAL.md` (read-only) or `raw/` (immutable). The manual does
not name `services/` or a `build` op — recorded as a manual gap in the retro, not patched.

## Output

`/CLAUDE.md` describes the code-vs-wiki separation, the `build` op, and the
project-creation trigger; `/.gitignore` exists with the artifact rules.

## Verification (PASS/FAIL)

- [ ] `/CLAUDE.md` §2 layout shows `services/`; `<op>` set includes `build`; a new
      section codifies code-vs-wiki separation + spec-first + deterministic-smoke.
- [ ] `/.gitignore` exists and ignores `node_modules/`, `dist/`, `build/`,
      `.obsidian/`, `.DS_Store`.
- [ ] `MANUAL.md` and `raw/` untouched. → else FAIL.
