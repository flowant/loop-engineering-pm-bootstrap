# Wiki Index

Content-oriented catalog of this LLM wiki. Every wiki page is listed here under
a category with a one-line summary; new knowledge is filed here as it is
created. For the time-ordered record of activity, see the **Activities** section
below — the wiki's single chronological timeline.

Conventions for this wiki are defined in the schema (`/CLAUDE.md`). Wiki-links
use `[[page]]` (paths are relative to `wiki/`, the `.md` extension omitted).

## Meta
- [[index]] — this catalog **and** the chronological timeline (its Activities
  section below). The spine is single-file: there is no separate log.

## Activities
_The wiki's **single chronological timeline** — all activity records (common +
project) under `activities/`, named `YYYY-MM-DD-HHMMSS-<slug>.md`, newest at the
bottom; each records one operation `<op>`. This section **is** the time-ordered
spine. (The former terse `log.md`, a redundant second timeline, was **abolished**
in loop #7 — see [[activities/2026-06-30-213000-refactor-abolish-log]].)_
- [[activities/2026-06-30-190842-bootstrap-setup-complete]] — bootstrap setup (steps 1–3) complete; awaiting first user goal.
- [[activities/2026-06-30-192056-ingest-llm-wiki-gist]] — loop #1: ingested the "LLM Wiki" source into a source page + 3 concept pages; pre-emptive lint clean.
- [[activities/2026-06-30-193059-ingest-building-effective-agents]] — loop #2: ingested "Building Effective Agents" (new source + 1 new concept + cross-source enrichment of 3 existing concepts); minted the first skill.
- [[activities/2026-06-30-194500-ingest-llm-powered-autonomous-agents]] — loop #3: ingested "LLM Powered Autonomous Agents" (Weng) as the **first dogfood** of the `ingest-source` skill — new source + 1 new concept (`agent-components`) + cross-source enrichment of 3 existing concepts (1 candidate skipped honestly); evolve verdict in the retro.
- [[activities/2026-06-30-200621-query-workspace-as-agent]] — loop #4: the **first `query`** operation — asked one cross-cutting question (self-apply Weng's components to this workspace), answered it from the wiki with citations, and filed the finding back as [[concepts/workspace-as-agent]], wired bidirectionally; no new source, no skill (first query).
- [[activities/2026-06-30-201957-query-honesty-as-ground-truth]] — loop #5 (**capstone**): the **second `query`** — asked whether the **honesty invariant** maps to agent design, answered from the wiki with citations, filed back as [[concepts/honesty-as-ground-truth]] (bidirectional); then — query being the **twice-repeated** op — **minted the second skill** [[skills/query-synthesize]], and closed the five-sprint arc.
- [[activities/2026-06-30-204500-lint-whole-wiki]] — loop #6: the **first standalone `lint`** — a six-dimension whole-wiki health check (clean: 0 genuine issues), then — by the **operator-instructed** path, not the twice-rule — **minted the third skill** [[skills/lint]] and dogfooded it. Completes the three-operation triangle ingest · query · **lint**.
- [[activities/2026-06-30-213000-refactor-abolish-log]] — loop #7 (**first refactor**): **abolished `wiki/log.md`** (a deliberate `git rm`), consolidating the two parallel chronological records into one — `activities/` (this section) is now the sole timeline. Repointed/de-linked all 69 `[[log]]` links (zero dangling), and dogfooding [[skills/lint]] surfaced its own `log.md` dependency → fixed it **v1→v2** (also `ingest-source`→v3, `query-synthesize`→v2). **No new skill** (first refactor; twice-rule not fired).
- [[activities/2026-06-30-221500-build-status-dashboard]] — loop #8 (**first project + first `build`**): created the first per-project namespace [[projects/m1-mcp-app-dashboard/README]] and built — **spec-first** ([[projects/m1-mcp-app-dashboard/spec]]) — a minimal local **stdio MCP server** under `services/m1-mcp-app-dashboard/` (code **outside** the wiki, schema §9) exposing `status_dashboard`, a **deterministic read-only** data layer over the wiki files (counts; no LLM). Smoke over real JSON-RPC: **`smoke PASS 14/14`** (each count == an independent re-count). Schema gained §9 (code-vs-wiki separation) + the `build` op + `.gitignore`. **No build skill** (first build; twice-rule not fired — honest, symmetric with #1/#4).
- [[activities/2026-06-30-233000-build-dashboard-views]] — loop #9 (**second `build`**): grew `m1-mcp-app-dashboard` into a **usable minimal view** — added two read-only tools (**`status_list`** lists the activity timeline, **`status_item`** opens one activity by id, **path-confined**) on the same pure data layer, plus a **`--http`** local-view mode serving a **fully self-contained** inline-HTML dashboard (no external CDN/library). Spec **delta first** ([[projects/m1-mcp-app-dashboard/spec]] §7–§10), then build, then a smoke over **real JSON-RPC + a `curl`** of the view: **`smoke PASS 36/36`**. Being the **second** build, the §7 **twice-rule fired** → minted [[skills/build-mcp-tool]].
- [[activities/2026-06-30-234500-build-ext-apps-app]] — loop #10 (**third `build`**): made the dashboard a real **ext-apps MCP App** so a host (Claude Desktop) can render it — the `--http` page is local-only and never opened in a host. Rebuilt the stdio server on the **official MCP stack** (`@modelcontextprotocol/sdk` `McpServer` + `…/ext-apps`, the **first** build to take a dependency); `status_dashboard`/`status_list` became **App tools** (`registerAppTool`, `_meta.ui.resourceUri = ui://m1-dashboard/<name>.html`), `status_item` stayed plain; two **App resources** (`registerAppResource`) serve each UI HTML, rendered from the **live wiki**, **self-contained / CSP-safe**, MIME `text/html;profile=mcp-app`. Data layer **unchanged** (still pure). Spec **delta first** ([[projects/m1-mcp-app-dashboard/spec]] §11–§12), smoke over **real JSON-RPC**: **`smoke PASS 52/52`**. Third build → **no new skill**; **dogfooded [[skills/build-mcp-tool]] → v2** (the App-surface generalization). **Honest boundary:** the smoke proves the **server-side** ext-apps contract, **not** that a host actually renders the resource (a later loop's finding).

## Skills
_Common, project-agnostic skills under `skills/` (each `<name>/SKILL.md`). This
folder is the symlink target the CLI tool discovers skills through._
- [[skills/ingest-source]] — **v3** · ingest one external source into the wiki (source page → concept page(s) → cross-source enrichment → spine → lint), with a PASS/FAIL verification section. Minted in loop #2 (first skill — the "twice → skill" trigger); **dogfooded in loop #3, which exposed a checker bug and fixed it to v2** (the link-checker now resolves skill/namespace pages, not just `<name>.md`); **v3 in loop #7** — its record step no longer writes the abolished `log.md` (now the Activities timeline + `index.md`).
- [[skills/query-synthesize]] — **v2** · answer one cross-cutting question from the wiki **alone** (no new source), with citations → file the valuable finding back as a page wired bidirectionally → spine → lint. With a PASS/FAIL verification section. **The second skill — minted in loop #5 by the same "twice → skill" rule, on the second `query`** (loop #4 deferred it); its verification section closes the query-operation gaps G5–G7 (done-criteria · citation-faithfulness · value/non-redundancy) and refuses to hard-code `grep -P`. **v2 in loop #7** — its record step no longer writes the abolished `log.md`.
- [[skills/lint]] — **v2** · run a deterministic **whole-wiki** health check across six dimensions (broken links · orphans · **spine-registration completeness** · stale placeholders · **format/vocabulary consistency** · English-only), report, and fix-or-honestly-record. With a PASS/FAIL verification section. **The third skill — minted in loop #6 via the OPERATOR-INSTRUCTED path** (schema §7 path 2), **not** the twice-rule (this was the first standalone lint, so the rule had not fired). The canonical owner of the wiki's link-checker, which [[skills/ingest-source]] §D and [[skills/query-synthesize]] §E embed as a subset; it adds the two whole-wiki dimensions those sub-steps never ran. **v2 in loop #7** — its **second dogfood** surfaced that dim 5 grepped the now-abolished `log.md`; the log-header sub-check was retired (dogfood-surfaced *fix*, like `ingest-source` v1→v2).
- [[skills/build-mcp-tool]] — **v2** · build (or extend) a local MCP tool/server as a code product **outside** the wiki, **spec-first** (contract + `verify_command` committed before code), over a **pure read-only** data layer (no LLM/clock/random), proven by a **deterministic equivalence smoke** over the real interface (output == an independent re-count, never hard-coded) that reports an honest PASS count. With a PASS/FAIL verification section. **The fourth skill — minted in loop #9 by the AUTONOMOUS twice-rule** (schema §7 path 1), on the **second** build (loop #8, the first build, deferred it) — the exact symmetry of [[skills/ingest-source]] (2nd ingest) and [[skills/query-synthesize]] (2nd query). The `build` counterpart of the three wiki-operation skills, generalized from loops #8–#9. **v2 in loop #10** — its **first dogfood** (the third build) exposed that step 4's "hand-rolled … dependency-free" did not cover a host-rendered **ext-apps App**; generalized the wrapper (hand-rolled JSON-RPC **or** the official SDK + ext-apps) — the data layer / spec-first / equivalence-smoke unchanged (a dogfood-surfaced *fix*, like [[skills/ingest-source]] v1→v2).

## Concepts
_Common concept pages under `concepts/`. (Folder created in loop #1.)_
- [[concepts/llm-wiki]] — the LLM-wiki pattern: a compounding, LLM-maintained markdown KB vs. classic re-retrieval RAG. _(loop #2: the wiki as an augmented LLM's memory; loop #3: the wiki as Weng's_ long-term _memory — curated pages vs. MIPS-retrieved raw chunks.)_
- [[concepts/three-layer-architecture]] — raw sources / wiki / schema, and how this repo instantiates each layer. _(loop #2: cross-enriched — the augmented-LLM substrate. Loop #3 considered it and skipped — the link would be forced.)_
- [[concepts/wiki-operations]] — ingest / query / lint, the operations that keep the wiki current. _(loop #2: operations as agentic workflows; loop #3: plan/retro as Weng's planning/self-reflection.)_
- [[concepts/agentic-systems]] — workflows vs. agents, the augmented LLM, the five workflow patterns, and the three implementation principles (from "Building Effective Agents"). _(loop #3: cross-enriched — Weng's finer agent-components decomposition.)_
- [[concepts/agent-components]] — the **Agent = LLM + Planning + Memory + Tool use** decomposition with concrete techniques per component (from Weng's "LLM Powered Autonomous Agents"); the inside view of the augmented LLM. _(loop #4: the lens the first query self-applies.)_
- [[concepts/workspace-as-agent]] — **synthesized by the loop-#4 query** (not ingested): self-applies Weng's components to this workspace — wiki = long-term memory (strongest), plan/retro = planning/reflection — and stress-tests where the mapping **breaks** (skills ≠ tools; navigation ≠ MIPS; sprint ⊋ planning; no slot for the human curator).
- [[concepts/honesty-as-ground-truth]] — **synthesized by the loop-#5 query** (not ingested): the methodology's honesty invariant **is** the agent-design principle of anchoring the loop in ground truth (Reflexion / observe-ground-truth / Transparency) — but because the agent **authors its own memory**, "never fabricate" becomes a self-imposed substitute for an external ground-truth **oracle**, broader than failure-recovery and load-bearing where the loop has no oracle.

## Sources
_Organized external material derived from `raw/`, under `sources/`. (Folder
created in loop #1.)_
- [[sources/llm-wiki-karpathy]] — summary of Karpathy's "LLM Wiki" (the pattern this whole workspace is built on); raw archive is non-verbatim, canonical URL is source of truth.
- [[sources/building-effective-agents]] — summary of Anthropic's "Building Effective Agents" (Schluntz & Zhang, 2024); the second source — agentic-systems vocabulary; raw archive non-verbatim, canonical URL is source of truth.
- [[sources/llm-powered-autonomous-agents]] — summary of Lilian Weng's "LLM Powered Autonomous Agents" (2023); the third source, and the second on agents — the LLM+planning+memory+tool-use decomposition; raw archive non-verbatim, canonical URL is source of truth.

## Sprints
_Common sprint records under `sprints/<time-slug>/`. (Folder created in loop #1.)_
- [[sprints/2026-06-30-192056-ingest-llm-wiki-gist/sprint]] — loop #1: ingest the "LLM Wiki" source. **Result: goal met** (source + 3 concepts, spine updated, lint clean, no skill yet — honest).
- [[sprints/2026-06-30-193059-ingest-building-effective-agents/sprint]] — loop #2: ingest "Building Effective Agents" + cross-source enrichment + mint the first skill. **Result: goal met** (see sprint retro).
- [[sprints/2026-06-30-194500-ingest-llm-powered-autonomous-agents/sprint]] — loop #3: ingest "LLM Powered Autonomous Agents" (Weng) + dogfood the `ingest-source` skill + (evolve) decide skill v2 or "no change". **Result: see sprint retro.**
- [[sprints/2026-06-30-200621-query-workspace-as-agent/sprint]] — loop #4: the first **query** — ask one cross-cutting question, answer from the wiki with citations, file the finding back as a new concept page wired bidirectionally, lint; honest evolve = no skill (first query). **Result: see sprint retro.**
- [[sprints/2026-06-30-201957-query-honesty-as-ground-truth/sprint]] — loop #5 (**capstone**): the second **query** (honesty invariant → agent design) + the **twice→skill** evolve firing for query → mint [[skills/query-synthesize]] + a retro that closes the five-sprint arc. **Result: see sprint retro.**
- [[sprints/2026-06-30-203000-lint-whole-wiki/sprint]] — loop #6: the **first standalone `lint`** (six-dimension whole-wiki health check) + mint the third skill [[skills/lint]] via the **operator-instructed** path (schema §7 now documents both creation paths) + dogfood. **Result: see sprint retro.**
- [[sprints/2026-06-30-211500-consolidate-timelines/sprint]] — loop #7 (**first refactor**): consolidate the two chronological timelines by **abolishing `wiki/log.md`** — update the schema, repoint/de-link all 69 `[[log]]` links (zero dangling), `git rm` the file, dogfood [[skills/lint]] (which fixed its own `log.md` dep → v2). No new skill (first refactor). **Result: see sprint retro.**

## Projects
_Per-project isolated namespaces under `projects/<project-id>/` (WIKI artifacts
only — README, spec, sprints). Each project's **code** lives outside the wiki at
repo-root `services/<project-id>/` (schema §9)._
- [[projects/m1-mcp-app-dashboard/README]] — **the first project** (loop #8, extended
  loops #9–#10): a local **ext-apps MCP App server** over a deterministic read-only data
  layer for THIS wiki. **Three tools** — `status_dashboard` (counts) and `status_list`
  (the activity timeline) are **App tools** carrying `_meta.ui.resourceUri`, `status_item`
  (open one activity, path-confined) is plain — plus **two App UI resources** (served from
  the live wiki, MIME `text/html;profile=mcp-app`, self-contained) and a **`--http`**
  self-contained browser view. Contract: [[projects/m1-mcp-app-dashboard/spec]] (§1–§6 m1
  counts; §7–§10 the loop-#9 views delta; §11–§12 the loop-#10 ext-apps App delta); code
  at `services/m1-mcp-app-dashboard/`. Smoke over JSON-RPC (+ curl): **`smoke PASS 52/52`**.
