# Sprint — Gated editor: the first WRITE (loop #15, eighth BUILD · m1 PARITY)

_**Project** sprint · `projects/m1-mcp-app-dashboard/sprints/2026-07-01-010000-build-gated-editor/`.
Fifteenth and **FINAL** operating loop. Op kind: **build** — the **eighth** time this
methodology builds/extends a software product. Loops #1–#3 `ingest`, #4–#5 `query`, #6
`lint`, #7 `refactor`, #8 first `build`, #9 second, #10 third (ext-apps App), #11 fourth
(bundled client App), #12 fifth (interactive viewer), #13 sixth (category nav), #14
seventh (inline-SVG charts). This loop **extends** the existing product
`m1-mcp-app-dashboard`. It ends the **read-only era**: the first **gated WRITE** — reaching
**m1 PARITY** (read-only dashboard → gated editor)._

## Goal

Every loop #8–#14 has been **read-only** — a pure data layer over the wiki files, proven by
an equivalence smoke. This loop extends that invariant to its **first gated WRITE**: an
in-viewer **"Edit"** affordance that saves markdown + mermaid fences back to a wiki page.

Add **ONE** new tool **`status_page_save({ref, body, baseSha256, commit?})`** (now **5
tools** total), the **SOLE writer**, isolated in its own **`src/save.js`** (the read-only
data layer `wiki-stats.js` stays read-only). It is a **DENY-BY-DEFAULT** gate with these
guards, each **smoke-tested NEGATIVELY**:

- **G1 — registration gate.** The save tool is registered **only** when `ALLOW_WRITE=1`
  **AND** transport is stdio — otherwise it is **absent** from `tools/list` (read-only is the
  default).
- **G2 — realpath confine.** Resolve the `ref` + **`realpathSync`** to confine the path
  **inside the wiki** (reject `..`, **symlinks**, anything outside the wiki).
- **G3 — frontmatter is server-authoritative.** A client body's **forged** metadata is
  **ignored**; the **on-disk** frontmatter is re-attached.
- **G4 — sha256 optimistic concurrency.** If `baseSha256` does **not** match the current
  file, reject as a **conflict**.
- **G6 — explicit-pathspec git.** `git add -- <rel>` (**never** `add -A`) + an **append-only
  audit log** (gitignored).

(The gate family is numbered G1·G2·G3·G4·G6 to mirror the parity run; G5 is a reserved
slot — input-shape validation folded into G2/G3 here.)

**Client editor** (browser-only, user-verified): a **`canWrite` probe** (a save that would be
rejected — a bogus `baseSha256` — proves writability, vs an unknown-tool error), an **in-place
textarea** + **debounced live preview**, a **dirty guard**, and **reload-after-save**.

**Spec-first** (schema §9): the §21–§22 delta is committed **before** the code it governs
(provable from `git log`). The loop ends with a **deterministic smoke** over the real
interface (JSON-RPC + `node`) + a **`verify_command`**, reporting an **honest** PASS count.
The **gate negatives MUST be measured**: **OFF = 0 write tools**, **conflict rejected**,
**path rejected**, **G3 authority** (forged frontmatter ignored), **lossless round-trip**.

**This is the load-bearing honesty shift.** [[skills/build-mcp-tool]]'s "When to use" says
plainly that when a product **writes**, its determinism/equivalence verification does **not**
directly apply — so the verification is **adapted**: the read-only data layer keeps its
equivalence smoke unchanged (regression), and the WRITE path is proven by **gate negatives +
a lossless round-trip against a TEMP fixture wiki** (never the real wiki), with the parts that
cannot be asserted deterministically **recorded honestly** as such.

**Honest boundary (stated up front).** The smoke proves the **server-side gate**: the write
tool is absent without `ALLOW_WRITE=1`; with it, a save confines the path (`realpathSync`),
re-attaches the on-disk frontmatter (G3), rejects a sha conflict (G4), and round-trips
losslessly — all against a **temp fixture wiki**. It does **NOT** assert a real `commit:true`
git write live (that would mutate this repo); instead the **git arg builders**
(`buildGitAddArgs`/`buildGitCommitArgs` — `add -- <rel>`, never `-A`) **and** the audit-entry
formatter are **unit-tested**. And whether **Claude Desktop actually renders the editor and
saves** requires the user to set `"env":{"ALLOW_WRITE":"1"}`, rebuild, and restart — that is
**user-verified**. The read-only surfaces (the 4 prior tools, `--http`) are **unchanged**.

Tasks, each its own commit (rich before/after messages — video narration; **do not squash**):

1. **T1 [spec]** — **before any code**, extend [[projects/m1-mcp-app-dashboard/spec]]:
   **§21** the gated write (§21.1 the `status_page_save` contract + the deny-by-default gate
   family G1·G2·G3·G4·G6; §21.2 the pure writer helpers — `sha256`/`splitFrontmatter`/
   `composeContent`/`buildGitAddArgs`/`buildGitCommitArgs`/`buildAuditEntry`; §21.3 the client
   editor — `canWrite` probe + textarea + debounced preview + dirty guard + reload-after-save;
   §21.4 the honest boundary) + **§22** the extended `verify_command` (the gate negatives +
   the lossless round-trip + the unit-tested git/audit, against a temp fixture). Committed
   **before** the code.
2. **T2 [build: writer]** — `src/save.js` (NEW, the **sole writer**): the pure helpers
   (`sha256`, `splitFrontmatter`, `composeContent`, `buildGitAddArgs`, `buildGitCommitArgs`,
   `buildAuditEntry`) + the gated `savePage({wikiRoot, ref, body, baseSha256, commit})`
   enforcing G2 (resolve + `realpathSync` confine) · G3 (re-attach on-disk frontmatter) · G4
   (sha conflict) · G6 (explicit-pathspec git on `commit:true` + append-only audit). The
   read-only `wiki-stats.js` stays **unchanged**. Verified by a `node` probe against a **temp
   fixture wiki**.
3. **T3 [build: server gate]** — `src/server.js`: register `status_page_save` **only** when
   `ALLOW_WRITE=1` **AND** stdio (G1); the tool calls `savePage`; in-band `isError` on any
   gate rejection. Bump versions `0.7.0`→`0.8.0`; README. The 4 read tools + `--http` are
   **unchanged**. Verified (JSON-RPC, ALLOW_WRITE on/off) before commit.
4. **T4 [build: client editor]** — `ui/client-runtime.js` (+ `render-html.js` if needed): a
   `canWrite` probe (status_page_save present ⇒ show ✎ Edit), an in-place textarea + a
   **debounced live preview** (reuse the hand-rolled md-render), a **dirty guard** (warn on
   discard), and **reload-after-save** (re-fetch the doc, refresh its sha). **Browser-only**
   (user-verified, not smoke-imported). Rebuild the bundles. Verified by `git diff` shape +
   the bundle smoke.
5. **T5 [smoke]** — extend `test/smoke.mjs`: build a **temp fixture wiki** (a page with
   frontmatter, a page without, an escaping symlink), then assert the **gate negatives**:
   (a) **OFF** — no `ALLOW_WRITE` ⇒ `tools/list` has the 4 read tools, **no** `status_page_save`;
   (b) **ON** ⇒ 5 tools; (c) **G4 conflict** — wrong `baseSha256` ⇒ `isError`, file **unchanged**;
   (d) **G2 path** — unknown / traversal / **symlink-escape** ref ⇒ `isError`; (e) **G3 authority**
   — a forged-frontmatter body ⇒ on-disk frontmatter re-attached, forgery gone; (f) **lossless
   round-trip** — save the same body back ⇒ file byte-identical, sha matches; (g) a real edit
   ⇒ new sha, old sha now conflicts; (h) **unit-test** `buildGitAddArgs`/`buildGitCommitArgs`
   (`add -- <rel>`, never `-A`) + `buildAuditEntry` + the audit log appended; (i) every prior
   assertion as **regression**. Run the `verify_command`; **report the real PASS count**.

Then **record** a 5W1H activity (human prompt verbatim, actions summarized), register loop
#15 in [[index]], and write a **retro** that **dogfoods [[skills/build-mcp-tool]]** (the
eighth build — the first WRITE; fix-or-no-change decided honestly in the retro), records that
this reaches **m1 parity**, and closes the **final** sprint.

## Context (recall)

Recall scanned the spine ([[index]] + the `activities/` timeline) + all fourteen prior loops
+ the four skills + the schema (`/CLAUDE.md` §5/§7/§9) + the existing product
(`services/m1-mcp-app-dashboard/` + [[projects/m1-mcp-app-dashboard/spec]] §1–§20).

- **The arc so far:** bootstrap → #1–#3 ingest → #4–#5 query → #6 lint → #7 refactor → #8
  first build (`status_dashboard`, 14/14, no skill) → #9 second build (views + `--http`,
  36/36, **minted [[skills/build-mcp-tool]]**) → #10 third (ext-apps App, 52/52, **v2**) →
  #11 fourth (bundled client App, 65/65, **v3**) → #12 fifth (interactive viewer, 107/107,
  **v4**) → #13 sixth (category nav, 135/135, **v5**) → #14 seventh (inline-SVG charts,
  158/158, **v6**). **Every one read-only.**
- **Loop #15 extends, it does not start a project.** Same `<project-id>`, same `services/`
  tree, same wiki namespace. The spec **co-evolves** (schema §3 / §9 spec-first): a §21–§22
  delta committed before the code.
- **What is new here, mechanically — the FIRST WRITE.** Loops #8–#14 were a read-only data
  layer; the equivalence smoke (`tool output == an independent re-count`) was the whole
  verification story. A **write** has **no equivalence twin** — the honest discipline becomes
  a **deny-by-default gate** whose **negatives** are measured (off ⇒ no tool; bad sha ⇒
  conflict; bad path ⇒ reject; forged frontmatter ⇒ ignored) **plus** a **lossless
  round-trip**. The writer is **isolated** (`src/save.js`) so the read-only layer's purity is
  untouched and its equivalence smoke survives as regression.
- **The load-bearing honesty shift.** [[skills/build-mcp-tool]]'s "When to use" explicitly
  says writes do **not** fit the determinism/equivalence verification — *adapt it, record what
  you can and cannot assert deterministically*. This loop is the first to actually hit that
  clause. The parts that cannot be asserted live — a real `commit:true` git write, the host
  rendering the editor — are **unit-tested** (the git arg builders + audit) and **user-verified**
  (rebuild + restart), and **said so plainly**.
- **m1 parity.** "m1" was the smallest honest slice (one tool, counts). The arc grew it into a
  charted, navigable, interactive viewer — but still read-only. The gated editor closes the
  loop: the same surface that *shows* the wiki can now *edit* it, behind a deny-by-default
  gate. That is **m1 parity** — read-only dashboard → gated editor.
- **Skill genesis (honest): a dogfood, decided in the retro.** `build` is now done **eight**
  times; the skill exists (minted #9; v2 #10, v3 #11, v4 #12, v5 #13, v6 #14). The evolve step
  runs the build *through* [[skills/build-mcp-tool]]; whether the dogfood surfaces a real gap
  (a strong candidate: the skill has **no** discipline for a **gated write** — the deny-by-default
  gate family, negative-tested, writer-isolated, temp-fixture-proven — its "When to use" only
  *flags* the gap) → **fix**, or surfaces none → **no-change**, is decided **honestly in the
  retro**, not pre-committed. No new skill this loop (eighth build).

## Budget & termination

- **Budget ceiling (estimate):** ≤1 context window. **No new runtime dependency** (`node:crypto`
  + `node:child_process` are built-in; `vite`/`vite-plugin-singlefile` devDeps already present).
  A spec delta; a new `src/save.js` writer (pure helpers + the gated `savePage`); an edited
  `server.js` (conditional registration + the tool); an edited `ui/client-runtime.js` (the
  editor) + a rebuild; the smoke extended with a temp-fixture write harness; README; one
  activity; spine edits; one retro; the build skill dogfooded. **`wiki-stats.js` untouched.**
  No external fetch, no agent fan-out. Node v24.
- **Termination:** goal met = (1) spec §21–§22 committed **before** the code; (2) `src/save.js`
  is the **sole writer** (the read-only layer unchanged), enforcing G2·G3·G4·G6; (3)
  `status_page_save` registered **only** under `ALLOW_WRITE=1` + stdio (G1), now **5 tools**;
  (4) the client editor (probe + textarea + debounced preview + dirty guard +
  reload-after-save), bundles rebuilt; (5) the smoke measures **every gate negative** (off ⇒ 0
  write tools; conflict; path incl. symlink-escape; G3 authority; lossless round-trip; a real
  edit's new/old-sha behavior) **against a temp fixture wiki**, unit-tests the git arg builders
  + audit, keeps all prior assertions as **regression**, and **reports an honest PASS count**;
  (6) 5W1H activity + [[index]] updated; (7) retro written, **[[skills/build-mcp-tool]]
  dogfooded** (fix-or-no-change, honest), **m1 parity** recorded, the **honest boundary** (real
  commit unit-tested only; host editor user-verified) stated.
- **Re-run safety:** checkpoint below; every task is an idempotent file write; the write smoke
  runs entirely against a **temp fixture wiki** (`fs.mkdtempSync`) and never mutates the real
  wiki or this repo (no live `commit:true`), so the smoke is safe to re-run; the read-only
  equivalence smoke recounts live and survives this loop's own activity/sprint writes.
  `node_modules`/`dist`/the audit log gitignored; `git add` uses explicit pathspecs.

## Checkpoint

- [x] Plan — sprint scaffold created (this file + 5 task files).
- [x] T1 — `spec.md` extended (§21 gated write + §22 `verify_command`) **before** any code. [spec]
- [x] T2 — `src/save.js` writer (pure helpers + gated `savePage`; G2·G3·G4·G6); node probe 25/25. [build: writer]
- [x] T3 — `server.js` registers `status_page_save` only under ALLOW_WRITE=1+stdio (G1); 5 tools; read surfaces unchanged. [build: server gate]
- [x] T4 — `ui/client-runtime.js` editor (probe + textarea + debounced preview + dirty guard + reload-after-save); bundles rebuilt. [build: client editor]
- [x] T5 — `test/smoke.mjs` extended (+23: temp-fixture gate negatives + round-trip + unit-tested git/audit) + `verify_command` run; **smoke PASS 181/181, exit 0**. [smoke]
- [x] Record — 5W1H activity + loop #15 registered in [[index]]; re-ran the smoke after the record write → still **181/181**.
- [x] Retro — loop #15 closed; **[[skills/build-mcp-tool]] dogfooded → v7** (no new skill; honest FIX path); **m1 parity** recorded; honest boundary stated. **Final loop of the validation run.**

## Task index

- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-010000-build-gated-editor/tasks/T1-spec-gated-write]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-010000-build-gated-editor/tasks/T2-writer-save]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-010000-build-gated-editor/tasks/T3-server-gate]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-010000-build-gated-editor/tasks/T4-client-editor]]
- [[projects/m1-mcp-app-dashboard/sprints/2026-07-01-010000-build-gated-editor/tasks/T5-smoke]]

## Log

_(filled as tasks complete; newest at the bottom)_

- Plan done — sprint scaffold created (this file + 5 task files), extending the **existing**
  product (loops #8–#14) into its **first gated WRITE** (m1 parity). Recall captured (spine +
  all fourteen loops + four skills + schema §5/§7/§9 + the existing
  `services/m1-mcp-app-dashboard/` + spec §1–§20). Fixed up front: the read-only `wiki-stats.js`
  stays unchanged (purity + its equivalence smoke survive as regression); the writer is
  **isolated** in `src/save.js`; the write path is **deny-by-default** (G1 registration · G2
  realpath confine · G3 server-authoritative frontmatter · G4 sha concurrency · G6
  explicit-pathspec git + audit), each **negative-tested**; the write smoke runs against a
  **temp fixture wiki** (never the real wiki, no live commit); and the honest boundary up front
  — a real `commit:true` is **unit-tested** (git arg builders + audit), the host editor is
  **user-verified**.
- T1 done [spec] — extended [[projects/m1-mcp-app-dashboard/spec]] **before any code**
  (spec-first, schema §9; `git log`: `spec(T1)` `be85194` precedes every `build(T*)`). Added
  **§21** (§21.1 the `status_page_save` contract + the deny-by-default gate family
  G1·G2·G3·G4·G6; §21.2 the pure writer helpers; §21.3 the client editor; §21.4 the honest
  boundary) + **§22** the extended `verify_command`; §1 surface table → 5 tools + the loop-#15
  history note.
- T2 done [build: writer] — `src/save.js`, the **sole writer**: pure helpers (`sha256`,
  `splitFrontmatter`, `composeContent`, `buildGitAddArgs` [`add -- <rel>`, never `-A`],
  `buildGitCommitArgs`, `buildAuditEntry`) + the gated `savePage` (G2 resolve+`realpathSync` →
  G4 sha conflict → G3 compose → write → audit append → G6 git on `commit:true`). The
  read-only `wiki-stats.js` is **byte-identical** (`git diff` empty). `AUDIT_LOG` resolved at
  call-time so a test can redirect it. Node probe against a **temp fixture wiki**: **25/25**
  (round-trip, conflict, unknown/traversal/symlink-escape, G3 authority, concurrency, git args,
  audit).
- T3 done [build: server gate] — `server.js`: **G1** — `status_page_save` registered **only**
  when `ALLOW_WRITE=1` (plain tool, no `_meta.ui`); maps `{ok:false}` → in-band `isError`.
  Versions `0.7.0`→`0.8.0`; README brought current (5 tools, the editor, how to enable). The 4
  read tools + `--http` **unchanged** (additive diff). JSON-RPC probe: OFF ⇒ 4 tools no writer;
  ON ⇒ 5 tools. **3/3**.
- T4 done [build: client editor] — `ui/client-runtime.js`: a `canWrite` **probe** (a bogus-sha
  save that resolves ⇒ writable), the **✎ Edit** affordance injected into the doc iframe header
  (a `[data-edit]` hook caught by the parent's delegated listener), an in-place **textarea** +
  a **debounced live preview** (the same hand-rolled `md-render`, the on-disk frontmatter
  re-attached) + a **dirty guard** + **reload-after-save** (sha256 via Web Crypto, then
  re-fetch). The editor lives in the **parent** App document (the sandboxed iframe can't host
  it). `render-html.js`: additive editor CSS. Bundles rebuilt — each still one inline module
  script, self-contained, now also carrying `status_page_save`/`data-edit`/`editbtn`.
  **Browser-only / user-verified** (not smoke-imported).
- T5 done [smoke] — extended `test/smoke.mjs` with **23** write checks, all measured, run
  against a **temp fixture wiki** (no real-wiki/repo mutation, proven by a sentinel hash + a
  no-stray-audit check). Gate negatives over real JSON-RPC: **G1** OFF (4 tools, no writer) /
  ON (5 tools); **G4** conflict (file unchanged); **G2** unknown/traversal/**symlink-escape**
  (escape target untouched); **G3** authority (forged frontmatter ignored); a **lossless
  round-trip**; the **concurrency** follow-through; **unit-tested** git arg builders + audit
  (a real `commit:true` **not** asserted live). Ran the `verify_command`: **`smoke PASS
  181/181`, exit 0** (literal output).
- Record done — wrote [[activities/2026-07-01-010000-build-gated-editor]] (human prompt
  verbatim) + registered loop #15 in [[index]] (Activities + Projects). **Re-ran the smoke
  after the activity write** (the read-only equivalence side tracked the wiki growing): still
  **`smoke PASS 181/181`, exit 0** — the **eighth** time the verification survived a live
  within-loop wiki change, and the first time it did so with a write path present (the write
  tests are temp-fixture-isolated, so they are invariant to the real wiki growing).

## Result

**Goal met, in full — every clause.** The read-only era ends: the m1 product gains its **first
gated WRITE**, reaching **m1 PARITY** (read-only dashboard → gated editor). (1)
[[projects/m1-mcp-app-dashboard/spec]] gained **§21–§22**, committed **before** the code
(`spec(T1)` `be85194` precedes every `build(T*)`); (2) **`src/save.js`** is the **sole writer**
— the read-only `wiki-stats.js` is byte-identical — enforcing the **deny-by-default** gate **G2**
(`realpathSync` confine, incl. rejecting a symlink-escape) · **G3** (server-authoritative
frontmatter) · **G4** (sha256 optimistic concurrency) · **G6** (explicit-pathspec `git add --
<rel>`, never `-A`, + an append-only gitignored audit log); (3) **`status_page_save`** is
registered **only** under `ALLOW_WRITE=1` + stdio (**G1**) — now **5 tools**, the 4 read tools
+ `--http` unchanged; (4) the client viewer gained an in-place **✎ editor** (probe + textarea +
debounced live preview + dirty guard + reload-after-save), bundles rebuilt + self-contained;
(5) the deterministic smoke measures **every gate negative** + a **lossless round-trip** +
**unit-tested** git/audit, all against a **temp fixture wiki** (the real wiki byte-identical,
no live commit), keeping the 158 read-only assertions as **regression**: **`smoke PASS
181/181`, exit 0**, re-verified green after the loop's own activity write; (6) 5W1H activity
recorded + spine updated; (7) retro below — **[[skills/build-mcp-tool]] dogfooded** (verdict
honest), **m1 parity** recorded, the **honest boundary** stated. Final inventory: **3 sources ·
7 concepts · 4 skills · 16 activities · 15 sprints (7 common + 8 project) · 1 project · 1 code
product** (an ext-apps App: 4 read-only tools + **1 gated write tool** + 2 interactive,
chart-bearing, category-navigable, **editable** bundled client-App UIs + the read-only `--http`
view).

## Retro

**Verify & evaluate (goal · deliverables · what worked / what didn't).**

- **Goal:** every clause satisfied (see Result). Spec delta committed before code · one new
  tool `status_page_save` (5 tools), the sole writer in `src/save.js` · the read-only
  `wiki-stats.js` byte-identical · the deny-by-default gate G1·G2·G3·G4·G6, **each smoke-tested
  negatively** · the client ✎ editor (probe + textarea + debounced preview + dirty guard +
  reload-after-save) · the gate negatives measured (OFF=0 write tools, conflict, path incl.
  symlink-escape, G3 authority, lossless round-trip) against a **temp fixture** · smoke
  `181/181` over the real interface · 5W1H activity (human prompt verbatim) · spine updated ·
  **build-mcp-tool dogfooded → v7** (no new skill) · **m1 parity** recorded.
- **Deliverables checked (by count, not asserted):** **1** spec delta (§21–§22); **1** new code
  file (`src/save.js`, the sole writer); **4** edited code files (`server.js`,
  `render-html.js`, `ui/client-runtime.js`, `test/smoke.mjs`) + the version bumps
  (`package.json` + `SERVER_VERSION`) + the README + `.gitignore` (the audit log); **1** skill
  **fixed** (`build-mcp-tool` v6→v7); **1** activity; [[index]] (Activities + Projects + Skills).
  **`wiki-stats.js` untouched** (`git diff` empty). Smoke: **181/181** real PASS (up from
  158/158 — +23 write checks), exit 0, re-verified green after the loop's own activity write.
  `dist/` + the audit log are gitignored.

**What worked (loop #15):**
1. **A write was made honest by INVERTING the verification — not by faking an equivalence.**
   Loops #8–#14's whole story was `tool output == an independent re-count`. A mutation has no
   such twin, so instead of pretending, the smoke proves a **deny-by-default gate by its
   negatives** (off ⇒ no tool; bad sha ⇒ conflict; bad path ⇒ reject; forged frontmatter ⇒
   ignored) **plus a lossless round-trip**. That is the correct shape for "verify a write" and
   it is what the build skill's "When to use" had been *asking for* since v1.
2. **Isolating the writer kept every read-only guarantee intact.** `src/save.js` is the only
   writer; `wiki-stats.js` is byte-identical, so its purity and its **158** equivalence
   assertions survived **verbatim as regression**. The new axis was added without weakening the
   old one — the eighth consecutive build with the determinism core untouched.
3. **The temp-fixture harness made the write smoke safe AND deterministic.** All writes hit a
   `mkdtempSync` fixture (with a frontmatter page, a no-frontmatter page, and a symlink escaping
   the fixture); the real wiki is proven **byte-identical** by a sentinel hash and there is **no
   stray audit log**. The smoke is fully re-runnable and never mutates the repo — re-verified
   `181/181` after the loop's own activity write.
4. **`realpathSync` is what actually closes the symlink hole.** The string-level confine
   (`resolveDoc`'s `..`/charset allowlist) passes a symlink whose *link path* is inside the wiki
   — only `realpathSync` (following the link to its outside target) catches it. The smoke proves
   it with a real escaping symlink, so G2 is a *checked* property, not a claim.
5. **The sixth dogfood of `build-mcp-tool` found a real, NEW-axis fix.** v2/v3 = App/bundle, v4 =
   hand-rolled renderer, v5 = count↔enumeration, v6 = aggregate Σ + rendered-number; **v7 = the
   gated write**. The fix mechanism reproduced a **sixth** time on `build`, each on a distinct
   axis — and v7 turned the skill's longest-standing *flag* ("writes don't fit; adapt it") into
   a concrete discipline.

**What didn't / honest caveats (loop #15):**
1. **A real `commit:true` git write is NOT asserted live — the headline caveat.** Committing in
   the smoke would mutate this repo (and needs a clean tree / a real git dir, which the temp
   fixture is not). So the dangerous parts are **unit-tested** instead — the git arg builders
   (`add -- <rel>`, never `-A`) + the audit-line formatter — and the audit-append is asserted on
   a save. The `commit` path itself runs only when a user passes `commit:true` at runtime;
   `savePage` writes the file first and treats a git failure as non-fatal (`committed:false`).
   Said plainly: *the git args are proven; the live commit is not.*
2. **The host actually rendering/editing is user-verified — the persistent boundary, now over a
   WRITE.** The `node` smoke drives no DOM and runs no host: the ✎ editor (`ui/client-runtime.js`)
   is **browser-only and not smoke-imported**. To use it the user must set
   `"env":{"ALLOW_WRITE":"1"}`, rebuild the bundles, and restart Claude Desktop. The smoke proves
   the server-side gate + the bundle *shape* (it references `status_page_save`/`data-edit`); the
   actual ✎-click → textarea → preview → save → reload is the human's part. Loop #10–#14's
   boundary, carried to the write surface.
3. **The editor edits the BODY; frontmatter is server-authoritative by design.** A user can type
   in the frontmatter region, but G3 strips it and re-attaches the on-disk block — so a
   frontmatter-only "edit" silently reverts on reload. This is correct (the server owns
   metadata), but it is a UX sharp edge worth naming, not a bug.
4. **Carry-overs, unchanged (honest):** [[skills/ingest-source]]'s D.4 still uses `grep -rlP`
   (a standing item for the next *ingest* dogfood); **G-cross-skill-dedup** (the link-checker in
   multiple skill copies) is neither widened nor closed; the project's `{concepts,sources}/`
   remain intentionally empty; no wiki doc contains a `mermaid` fence yet (so #12's mermaid
   renderer is still proven only on crafted + graceful real-doc input — the editor's live
   preview would exercise it for real, but that is user-verified).

**Gap accounting (honest — the point of this validation run).**
- **G-build-dogfood-fixes-skill (headline) — the fix mechanism reproduces a SIXTH time on
  `build`, on a NEW axis.** #10/#11 fixed the App/bundle surface (v2/v3), #12 the hand-rolled
  renderer (v4), #13 count↔enumeration (v5), #14 aggregate Σ + rendered-number (v6); #15 fixes
  the **gated write** (v7). Six dogfoods, six real fixes, each on a distinct axis — the
  compounding `build` skill keeps surfacing latent assumptions the moment a build breaks new
  ground. This run's strongest evidence that the **twice-rule + dogfood/FIX cycle** (schema §7)
  makes proficiency compound on a *code* op exactly as it did on the wiki ops.
- **G-gated-write-discipline (NEW) — the methodology had no rule for a code product that
  WRITES.** Schema §9's `build` op names exactly two non-negotiables (spec-first · deterministic
  *equivalence* smoke) — both shaped for a **read-only** data layer. A write has no equivalence
  twin; the honest discipline (an isolated writer; a deny-by-default gate whose **negatives** are
  measured: registration · realpath confine · server-authoritative metadata · optimistic
  concurrency · explicit-pathspec git + audit; a lossless round-trip against a **temp fixture**;
  the un-assertable parts unit-tested + user-verified) is now in skill **v7** but **not** in
  schema §9 (which still implies read-only). **Flagged for §9** — the clearest schema gap this
  loop opened.
- **G-write-verification-asymmetry (NEW, refinement) — "deterministic smoke" ≠ "equivalence
  smoke" once a product mutates.** §9's second non-negotiable reads as if *deterministic* and
  *equivalence* are the same thing. They are not: a write IS deterministic given its inputs, but
  its correctness is proven by **gate negatives + a round-trip**, not by re-counting an output.
  §9 should separate "deterministic + honestly verified" (the invariant) from "verified **by
  equivalence**" (a *read-only* special case). Noted alongside G-gated-write-discipline.
- **G-host-edit-unverifiable (carried, deepened) — the host boundary now spans a WRITE.** Since
  #10 the smoke has proven the server side while the host's render stayed user-verified; #15
  extends that to *editing* — the most consequential user action yet is still the part a `node`
  smoke cannot reach. The boundary is **stable and honestly stated** every loop; recorded as a
  standing property of this product class, not a new gap.

**Evolve (skill) — DOGFOODED + FIXED [[skills/build-mcp-tool]] v6→v7 (no new skill; honest).**
The **eighth** build, so the skill already exists (minted loop #9; v2 #10, v3 #11, v4 #12, v5
#13, v6 #14); the §7 evolve step is a **dogfood**, and it surfaced a real gap: the skill only
**flagged** writes ("determinism/equivalence does not directly apply — adapt it") but named
**no concrete discipline** for one — and #15 is the first build to actually write. So the skill
was **fixed to v7**: "When to use" + step 3 (the gated-write rule) + step 4/5 + the §C
gate-negatives checkbox + §F now state the **isolated writer + deny-by-default gate
(G1·G2·G3·G4·G6) whose negatives are measured + a lossless round-trip against a temp fixture**,
with the un-assertable parts (a real `commit:true`, the host editing) **unit-tested +
user-verified**. The data layer / spec-first / equivalence-smoke core is **unchanged** — the
**eighth** consecutive build with it intact (the read-only equivalence smoke is literally *kept*
as regression). **Zero skills minted, one fixed** — the truthful state, the schema §7 **FIX**
path, the **sixth** time it has fired on `build`.

**Close — the final loop.** Loop #15 is the methodology's eighth `build` and the one that ends
the **read-only era**: the m1 product, grown across loops #8–#14 into a charted, navigable,
interactive viewer, now also **writes** — an in-viewer ✎ editor saving markdown back to a wiki
page through a single new tool `status_page_save`, the **sole writer**, behind a
**deny-by-default** gate (G1 registration · G2 `realpathSync` confine · G3 server-authoritative
frontmatter · G4 sha256 optimistic concurrency · G6 explicit-pathspec git + audit). It reaches
**m1 PARITY** — read-only dashboard → gated editor — while keeping the read-only data layer
**byte-identical** and its equivalence smoke alive as **regression**, proven by a smoke that
**inverts** its verification for the write (gate negatives + a lossless round-trip against a temp
fixture) and lands at **`smoke PASS 181/181`**, exit 0. The honest signature, carried to the
end: a spec **delta** committed before the code; the writer **isolated** so nothing read-only
regressed; the **sixth dogfood** of the build skill fixing a genuinely **new** axis (the gated
write) to **v7**; and the load-bearing caveat stated plainly — a real `commit:true` is
**unit-tested**, not asserted live, and whether the **host renders the editor and saves** is
**user-verified**. Across the whole run the **fix-path compounding** has now reproduced **six
times** on the code-build op, each on a distinct axis, and the §7 dogfood/FIX cycle is the
clearest validated mechanism by which this methodology turns repetition into proficiency. The
workspace now holds **3 sources · 7 concepts · 4 skills · 16 activities · 15 sprints · 1 project
· 1 code product** (an ext-apps App with 4 read-only tools + **1 gated write tool** + interactive,
chart-bearing, category-navigable, **editable** bundled client-App UIs + a read-only `--http`
view), **0 genuine** lint issues, and a methodology validated end-to-end across **eight**
operations — ingest · query · lint · refactor · build (×8, read-only → **gated write**) — with
its honesty invariant intact at every step. **The validation run closes here.**
