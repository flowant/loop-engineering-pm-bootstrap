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

- [ ] Plan — sprint scaffold created (this file + 5 task files).
- [ ] T1 — `spec.md` extended (§21 gated write + §22 `verify_command`) **before** any code. [spec]
- [ ] T2 — `src/save.js` writer (pure helpers + gated `savePage`; G2·G3·G4·G6); node probe green. [build: writer]
- [ ] T3 — `server.js` registers `status_page_save` only under ALLOW_WRITE=1+stdio (G1); 5 tools; read surfaces unchanged. [build: server gate]
- [ ] T4 — `ui/client-runtime.js` editor (probe + textarea + debounced preview + dirty guard + reload-after-save); bundles rebuilt. [build: client editor]
- [ ] T5 — `test/smoke.mjs` extended (temp-fixture gate negatives + round-trip + unit-tested git/audit) + `verify_command` run; **smoke PASS N/N, exit 0**. [smoke]
- [ ] Record — 5W1H activity + loop #15 registered in [[index]]; re-ran the smoke after the record write.
- [ ] Retro — loop #15 closed; **[[skills/build-mcp-tool]] dogfooded** (verdict honest); **m1 parity** recorded; honest boundary stated.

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

## Result

_(to be filled at sprint close.)_

## Retro

_(to be filled at sprint close.)_
