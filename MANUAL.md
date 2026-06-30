# Loop Engineering — An Agent-Driven Project-Management Methodology

> This is an **agent-driven project-management methodology** (codename Loop Engineering). The core idea: run work not as one-off tasks but as a **repeating loop (= a sprint)**, where every loop raises your proficiency using the experience of the previous loop. It runs on top of an LLM wiki.
>
> This manual **does not re-explain the LLM wiki itself.** First you build the LLM wiki (Step 1, linked), and on top of it you add **only the operating loop + folder rules (the delta)**. The wiki's canonical source is the linked document; this manual does not duplicate its content. It is not tied to any specific LLM CLI tool (Claude Code, Codex, etc.).

## 1. First — build the LLM wiki structure (the starting point)

→ https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f

Following the pattern of the linked document (the spirit of the raw/wiki/schema three layers), **make it concrete** for this project — the gist is intentionally abstract, so you reasonably decide the exact folder names, file formats, and wiki-link syntax. **Write the concrete conventions you settle on into the instruction file (the schema, `CLAUDE.md`/`AGENTS.md`)** — this is the legitimate place for them, distinct from "duplication," which means copying the manual or gist body verbatim (duplication forbidden = copying body text; concretization = codifying conventions in the schema is OK). Archive the foundational sources (including this gist) under `raw/` — if a verbatim copy cannot be secured, keep a summary plus the canonical URL and state explicitly that it is non-verbatim.

## 2. What this manual adds on top (the delta)

### 2.1 Folder structure — common + per-project namespace

`wiki/` is the LLM-owned wiki tree, and activities, sprints, skills, concepts, and projects **all live inside it** (only the original sources stay immutable at the repo root `raw/`). All activity and sprint progress records are stored inside the wiki — the wiki is the workspace's memory.

```
<repo-root>/
├── CLAUDE.md or AGENTS.md         # instruction file (schema) of the LLM CLI tool you use — records the §2.2~§2.5 conventions
├── MANUAL.md                      # this methodology
├── raw/                           # external original sources (immutable — read, never edit)
└── wiki/                          # LLM wiki tree (LLM-owned)
    ├── index.md · log.md          # wiki spine (linked-document convention)
    ├── (common knowledge pages)
    ├── skills/                    # common skills (project-agnostic)
    ├── concepts/                  # common concepts
    ├── sources/                   # organized external material
    ├── activities/                # activity records — common + project, single timeline
    ├── sprints/                   # common sprints
    └── projects/<project-id>/     # per-project isolated namespace
        ├── README.md
        └── skills/ · concepts/ · sources/ · sprints/
```

### 2.2 Common folder rules

- `wiki/{skills,concepts,sources}` = **project-agnostic common assets** (callable by every project).
- `wiki/activities/` = **a single activity timeline** (common + all project activities in one stream).
- **Create detail/category folders when they become needed** (do not pre-create them). For the **mandatory folders created during bootstrap, see §3.**
- **Default = project-only**. When the same asset is **used by two or more projects, promote it to common (`wiki/skills`·`wiki/concepts`)**.

### 2.3 Per-project (namespace) folder rules

- `wiki/projects/<project-id>/` = each project's **isolated namespace** (`<project-id>` = kebab-case, user-specified or derived from the goal).
- Structure = `{skills, concepts, sources, sprints}/` + `README.md` (additional per-project folders allowed).
- **Isolation between projects** — no cross-project imports. One project folder does not directly reference another project folder.
- cross-link: common is `[[skills/<name>]]`; project-only is `[[projects/<project>/skills/<name>]]`, making the ownership explicit.

### 2.4 Skill discovery (connecting the CLI tool)

- **Symbolically link `wiki/skills/` to the place where the LLM CLI tool you use looks for skills** (e.g. Claude Code `.claude/skills → wiki/skills`; for Codex etc., that tool's skill-discovery location).
- For a project-only skill, keep the real file at `wiki/projects/<project>/skills/<name>` and expose it at the common location with a **reverse symbolic link** `wiki/skills/<name> → ../projects/<project>/skills/<name>`, so the tool can invoke it directly.
- If a common skill (real file) and a project skill (reverse link) collide by name under `wiki/skills/`, disambiguate the project one as `<project>-<name>`.

### 2.5 The operating loop = sprint

**One loop = one sprint.** When you start work, **create a sprint first** (common: `wiki/sprints/<time-slug>/`; project-only: `wiki/projects/<project>/sprints/<time-slug>/`), and run the steps below inside it. Plan **with the user inside the sprint**, not outside it.

- **Plan**: inside the sprint, set the goal together with the user and **recall** (consult the experience of prior sprints and activities), then **split the work into tasks that do not exceed a single context window (1M tokens).** If the volume is large — since even a single sub-agent can hit 1M again — divide it across **an agent team (parallel fan-out) or a workflow**, and have the main loop retrieve only paths and short status.
- **Execute**: process the tasks. `sprint.md` (goal · context · checkpoint · task index · log · result) + `tasks/T<N>-*.md`. If interrupted, **resume from the checkpoint**. Scope-driven (not time-driven — it ends when the goal is met).
- **Record (activity)**: `wiki/activities/YYYY-MM-DD-HHMMSS-<slug>.md`, one activity per file, 5W1H, recorded at completion, linked to the previous and related pages via wiki-links. (Separate from the wiki's own `log.md`/catalog, `activities/` is the loop's detailed 5W1H record layer.) When recording a conversation, **keep the human's prompts entirely verbatim and summarize the LLM's responses briefly** — accumulated human prompts are a signal of the human's taste. **recall** = scan the time-ordered file names under `activities/` plus the wiki `index`/catalog, or grep; integrate a search tool once it grows large.
- **Retro**: at sprint end, **comprehensively verify and evaluate the sprint** (goal met · deliverables checked · what worked and what did not) → scan the activities and synthesize the lessons into wiki knowledge pages.
- **Evolve (skill)**: in the retro, **if you did work of the same kind two or more times without a skill**, make it into a skill or fix one. A skill = `wiki/skills/<name>/SKILL.md` (or, if project-only, `wiki/projects/<project>/skills/`); required = when to use · inputs/outputs · procedure · **a verification section** (how to judge PASS/FAIL; without it, it is incomplete). Expose it to the CLI tool per §2.4.

**Why the loop turns** — the next sprint's recall pulls in the previous sprint's activities, retro, and skills, so **proficiency improves with every loop**. This compounding is the purpose of Loop Engineering.

Common to every loop:
- **invariants**: termination conditions · budget ceiling · "record everything (including no-ops and failures)" · re-run safety (checkpoints).
- **honesty**: do not fabricate progress. "No candidates · no lessons · no change" are valid results too, recorded as-is. Mark estimates as estimates.

## 3. Bootstrap order (what to do now)

> **Bootstrap = a one-time pre-loop.** **Finish setup (1~3) on your own as the agent**, but **starting the first loop (4) requires a user goal** — after finishing step 3, stop and ask the user for the first goal.

1. **Build the LLM wiki structure first, via the Step 1 link.** The **mandatory folders created during bootstrap = the wiki spine (`index`·`log`) · `activities/` · `skills/` (the symlink target) · `projects/` (the namespace base) · `raw/`**. The rest (`concepts/`·`sprints/`, etc.) are lazy (created when needed).
2. Write the §2.2~§2.5 conventions into the instruction file (schema) of the LLM CLI tool you use, and symbolically link `wiki/skills/` to that tool's skill-discovery location.
3. Record the bootstrap completion in `wiki/activities/` in 5W1H → **setup ends here. Ask the user for the first goal.**
4. **(After receiving the user goal)** create the first sprint, and inside it plan together with the user (1M task split; if the volume is large, use an agent team or a workflow). From then on, every sprint (= loop) consults the previous loop's experience to raise proficiency.

> On top of the canonical wiki (the Step 1 link), add **only the operating loop + folder-rule delta** — no duplication of wiki content, not tied to a specific LLM. One loop = one sprint, and proficiency accumulates as the loop repeats.
