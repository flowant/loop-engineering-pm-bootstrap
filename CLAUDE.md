# Schema — LLM Wiki + Loop Engineering

This is the **schema** (the configuration layer) for this workspace: the
instruction file the LLM CLI tool reads. It defines the wiki's structure,
naming, link syntax, and the operating loop. It is the legitimate home for the
**concrete conventions** chosen for this repo — it does not duplicate the body
of `MANUAL.md` or the source gist (`raw/llm-wiki-gist.md`); it codifies the
decisions on top of them.

- Methodology source: `MANUAL.md` (Loop Engineering — the operating loop + folder delta).
- Wiki-pattern source: `raw/llm-wiki-gist.md` (the LLM-wiki three-layer pattern; non-verbatim archive + canonical URL).
- This schema **co-evolves** with the work. When a convention changes, update it here.

---

## 1. The three layers

1. **Raw sources** — `raw/`. Immutable external originals. Read, never edit.
2. **The wiki** — `wiki/`. LLM-owned and LLM-maintained markdown. Everything the
   workspace remembers (knowledge pages, activities, sprints, skills, concepts,
   projects) lives here. The wiki is the workspace's memory.
3. **The schema** — this file (`CLAUDE.md`). Structure, conventions, workflows.

## 2. Repository layout

```
<repo-root>/
├── CLAUDE.md      # this schema
├── MANUAL.md      # the Loop Engineering methodology (read-only reference)
├── .gitignore     # ignore build/editor/OS artifacts and any .obsidian/ vault
├── raw/           # immutable external sources
├── services/<id>/ # CODE products — one folder per project-id, OUTSIDE the wiki (lazy — see §9)
└── wiki/          # LLM wiki tree (LLM-owned)
    ├── index.md   # spine: content catalog + chronological timeline (its Activities section)
    ├── activities/        # single chronological timeline (common + project) — one 5W1H file per loop
    ├── skills/            # common, project-agnostic skills  (symlink target)
    ├── projects/<id>/     # per-project isolated namespace (WIKI artifacts only — README, spec, sprints)
    ├── concepts/          # common concepts        (lazy — create when needed)
    ├── sources/           # organized external material (lazy)
    └── sprints/           # common sprints         (lazy)
```

**Bootstrap-mandatory folders** (must exist from setup): the spine (`index.md`),
the chronological timeline `activities/`, `skills/`, `projects/`, and `raw/`.
**Lazy folders** (create only when first needed, do not pre-create):
`concepts/`, `sources/`, `sprints/`, **`services/`** (the code-product root —
created when the first product is built, see §9), and any deeper category folders.

> **Note (loop #7):** the spine is **single-file** (`index.md`). The former
> `wiki/log.md` — a terse append-only log that duplicated the `activities/`
> timeline — was **abolished** in loop #7; `activities/` is now the sole
> chronological record, indexed by `index.md`'s **Activities** section. (The
> upstream `MANUAL.md` §2.1/§3 still lists `index·log` as the spine; this schema
> deliberately diverges — see §3.)

## 3. Wiki conventions (concrete)

- **Markdown** everywhere. One topic per file.
- **Wiki-links:** `[[page]]`, where `page` is a path relative to `wiki/` with
  the `.md` omitted — e.g. `[[index]]`, `[[concepts/llm-wiki]]`, `[[skills/lint]]`. Common
  assets link as `[[skills/<name>]]` / `[[concepts/<name>]]`; project-only
  assets link with their full namespaced path `[[projects/<project>/skills/<name>]]`,
  making ownership explicit (see §5).
- **`index.md`** — the **spine**: a content-oriented catalog (pages grouped by
  category, each with a one-line summary) **plus** the chronological timeline,
  carried by its **Activities** section (the activity files listed in time order).
  Update it whenever a page is added/retired and whenever a loop completes.
- **Activities** — `activities/YYYY-MM-DD-HHMMSS-<slug>.md`, one activity per
  file, written at completion in **5W1H**, cross-linked to the previous activity
  and related pages. This is the wiki's **single chronological timeline** — both
  the time-ordered record *and* the detailed 5W1H record (there is no separate
  terse log). Each activity records exactly one operation **`<op>`** ∈ {`bootstrap`,
  `ingest`, `query`, `lint`, `refactor`, `build`, `sprint`, `skill`, …} (extend in
  this schema, not silently — `build` was added in loop #8, the first code product;
  see §9); the op is named in the activity and in its `index.md`
  entry. When recording a conversation, keep the **human's prompts verbatim** and
  **summarize the LLM's responses briefly** (accumulated human prompts are a signal
  of the human's taste).

  > **History note (loop #7):** the wiki formerly also kept `wiki/log.md`, a terse
  > append-only log with `## [YYYY-MM-DD] <op> | <title>` headers, redundant with
  > this timeline. It was abolished in loop #7 (see
  > [[activities/2026-06-30-213000-refactor-abolish-log]]); the `<op>` vocabulary it
  > defined now lives on activities, above. The read-only `MANUAL.md` still names
  > `log.md` as half the spine — a recorded **manual↔schema divergence**.
- **Sprints** — `sprints/<time-slug>/` (common) or
  `projects/<project>/sprints/<time-slug>/` (project). Contents: `sprint.md`
  (goal · context · checkpoint · task index · log · result) + `tasks/T<N>-*.md`.

## 4. Common folder rules (MANUAL §2.2)

- `wiki/{skills,concepts,sources}` are **project-agnostic common assets**,
  callable by every project.
- `wiki/activities/` is a **single timeline** (common + all project activities).
- **Default ownership = project-only.** Promote an asset to common
  (`wiki/skills` / `wiki/concepts`) **only once two or more projects use it**.
- Create detail/category folders when needed; never pre-create.

## 5. Per-project namespace rules (MANUAL §2.3)

- `wiki/projects/<project-id>/` is each project's **isolated namespace**.
  `<project-id>` = kebab-case, user-specified or derived from the goal.
- Layout: `{skills,concepts,sources,sprints}/` + `README.md` (more folders
  allowed).
- **Isolation:** no cross-project imports. One project folder never directly
  references another's contents.
- **Cross-link ownership:** common = `[[skills/<name>]]`; project-only =
  `[[projects/<project>/skills/<name>]]`.

## 6. Skill discovery (MANUAL §2.4)

- `wiki/skills/` is symlinked to the CLI tool's skill-discovery location. For
  Claude Code that is `.claude/skills → ../wiki/skills` (relative symlink, so it
  travels with the repo).
- A **common** skill keeps its real file at `wiki/skills/<name>/SKILL.md`.
- A **project-only** skill keeps its real file at
  `wiki/projects/<project>/skills/<name>/` and is exposed at the common location
  with a **reverse symlink** `wiki/skills/<name> → ../projects/<project>/skills/<name>`,
  so the tool can invoke it directly.
- **Name collision:** if a common skill and a project reverse-link collide by
  name under `wiki/skills/`, disambiguate the project one as `<project>-<name>`.

## 7. The operating loop = sprint (MANUAL §2.5)

**One loop = one sprint.** Always create the sprint **first**, then run the
steps inside it. Plan **with the user, inside the sprint.**

- **Plan** — set the goal with the user; **recall** prior sprints/activities;
  split work into tasks that each fit **one context window (≤1M tokens)**. If
  large, fan out to an agent team or a workflow and have the main loop hold only
  paths + short status.
- **Execute** — work the tasks. `sprint.md` + `tasks/T<N>-*.md`. **Resume from
  the checkpoint** if interrupted. Scope-driven: it ends when the goal is met,
  not on a clock.
- **Record (activity)** — write one 5W1H activity file at completion (§3),
  linked to the previous and related pages.
- **Retro** — at sprint end, comprehensively verify and evaluate (goal met ·
  deliverables checked · what worked / what did not); scan the activities and
  synthesize lessons into wiki knowledge pages.
- **Evolve (skill)** — create or fix a skill: `wiki/skills/<name>/SKILL.md` (or
  project-only under the project). A skill **requires**: when to use ·
  inputs/outputs · procedure · a **verification section** (how to judge PASS/FAIL
  — without it the skill is incomplete). Expose it per §6.

**Two paths to create a skill (record which one honestly).** A skill is born by
exactly one of two triggers, and the retro + the skill's provenance note must say
which — never claim the autonomous trigger fired when it did not:

1. **Autonomous — the "twice → skill" rule (the canonical default, MANUAL §2.5).**
   If you did the **same kind of work twice or more without a skill**, the evolve
   step *must* mint or fix one. This is the trigger that makes proficiency
   compound; it is the only path the manual names. `ingest-source` (2nd ingest)
   and `query-synthesize` (2nd query) were both born this way — each on its
   operation's **second** instance, never the first.
2. **Operator-instructed (a repo convention this schema adds).** The human may ask
   for a skill **directly**, before the twice-rule has fired — typically to
   consolidate a procedure that is *plainly* reusable (e.g. it has already run in
   subset form inside other loops). This is legitimate and produces the skill
   **earlier** than repetition would. It carries one honesty obligation: state in
   the retro and the skill that it came from the operator's request, **not** the
   twice-rule, so the compounding record stays truthful.

Both paths yield the *same* artifact — a complete skill **with a verification
section.** The difference is only the trigger, and it must be recorded as-is.

**Why the loop turns:** each sprint's recall pulls in the previous sprint's
activities, retro, and skills, so proficiency compounds with every loop. That
compounding is the point.

### Invariants (every loop)

- Termination conditions and a budget ceiling are defined up front.
- **Record everything** — including no-ops and failures.
- **Re-run safety** — checkpoints make a sprint resumable.

### Honesty

Do not fabricate progress. "No candidates · no lessons · no change" are valid
results, recorded as-is. Mark estimates as estimates.

## 8. Bootstrap vs. first loop (MANUAL §3)

Bootstrap (setup steps 1–3) is a **one-time pre-loop** the agent completes on
its own. The **first loop (step 4) requires a user goal** — after setup, stop
and ask for it. Do not start a sprint before there is a goal.

## 9. Code products & the code-vs-wiki separation (the `build` op)

The methodology was built to maintain a **wiki**; loop #8 added the first loop
that produces a **software product**. This section codifies how code and wiki
coexist. (`MANUAL.md` names neither `services/` nor a `build` op — a recorded
**manual↔schema divergence**, like the §3 single-spine one; the schema is the
legitimate home for a repo decision.)

- **Code lives OUTSIDE the wiki.** A project's code goes at repo-root
  `services/<project-id>/` — **never** under `wiki/`. The wiki is the workspace's
  *memory*; code is a *product* built from it. Keeping them in separate trees means
  the wiki's link-checker, lint, and timeline never trip over source files, and the
  code has a normal project layout (`package.json`, `src/`, `test/`, build output).
- **The wiki namespace holds only wiki artifacts.** `wiki/projects/<project-id>/`
  (schema §5) holds the project's **README, `spec.md`, sprints, and any project-only
  skills/concepts/sources** — prose and contracts, not implementation. The two
  trees share the **same `<project-id>`** so a reader pairs them by name.
- **Project-creation trigger.** Create a project — both `wiki/projects/<project-id>/`
  (namespace) and, when code is first built, `services/<project-id>/` — when a
  concrete, **named product goal** arrives (§5 / MANUAL §2.3). `<project-id>` is
  kebab-case, user-specified or derived from the goal. Isolation still holds (§5):
  no cross-project imports, in either tree.
- **`build` op discipline (two non-negotiables).**
  1. **Spec-first.** Before building (or extending) in a build loop, write/extend
     the project's `wiki/projects/<project-id>/spec.md` — a **data/tool contract +
     a `verify_command`** — *then* build to it. The spec is committed **before** the
     code it governs (provable from `git log`).
  2. **Deterministic smoke verification.** Every build loop ends with a **smoke
     test exercised over the real interface** (e.g. JSON-RPC over stdio, or `node`),
     asserting and **reporting an honest PASS count** (`smoke PASS N/N` — never a
     fabricated number). Where the product is a read-only data layer over the wiki,
     its output is **pure computation over the wiki files — no LLM, no clock, no
     random** — so the smoke can assert **tool-output == an independent re-count**
     (equivalence), which stays correct as the wiki grows rather than hard-coding a
     number that rots.
- **`.gitignore`.** A repo-root `.gitignore` keeps build/dependency artifacts
  (`node_modules/`, `dist/`, `build/`), editor/OS files, and any `.obsidian/` vault
  out of version control.
