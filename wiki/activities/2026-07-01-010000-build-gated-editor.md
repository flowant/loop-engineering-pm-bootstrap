# Activity — loop #15: the gated editor, the first WRITE (eighth `build` · m1 PARITY)

_5W1H record of the fifteenth and **final** operating loop. Op: **build** (the **eighth** —
extends the existing product `m1-mcp-app-dashboard`). Previous:
[[activities/2026-07-01-003000-build-svg-charts]] (loop #14). Sprint:
[[projects/m1-mcp-app-dashboard/sprints/2026-07-01-010000-build-gated-editor/sprint]]._

## Who / When

The operator (a human validating the Loop Engineering methodology, `validate-en/run-3-1-3-2`
— the `services/` variant) + the LLM agent. The fifteenth loop, immediately after loop #14
(three inline-SVG charts). Branch `validate-en/run-3-1-3-2`; not pushed.

## What (the human asked) — prompt verbatim

> Run the FIFTEENTH and FINAL sprint (loop #15) — reaching m1 PARITY: extend the read-only
> invariant to its FIRST gated WRITE = an in-viewer "Edit" affordance that saves markdown +
> mermaid fences back to a wiki page.
>
> Add ONE new tool `status_page_save({ref, body, baseSha256, commit?})` (now 5 tools total),
> the SOLE writer, isolated in its own `src/save.js` (the read-only data layer stays
> read-only). It is a DENY-BY-DEFAULT gate with these guards, each smoke-tested NEGATIVELY:
> - G1: the save tool is registered ONLY when `ALLOW_WRITE=1` AND transport is stdio —
>   otherwise it is absent from tools/list (read-only is the default).
> - G2: resolve the ref + `realpathSync` to confine the path inside the wiki (reject `..`,
>   symlinks, anything outside the wiki).
> - G3: frontmatter is server-authoritative — a client body's forged metadata is ignored;
>   the on-disk frontmatter is re-attached.
> - G4: sha256 optimistic concurrency — if baseSha256 does not match the current file, reject
>   as a conflict.
> - G6: explicit-pathspec git (`add -- <rel>`, never `add -A`) + an append-only audit log
>   (gitignored).
> Client editor: a `canWrite` probe (a save that would be rejected proves writability),
> in-place textarea + debounced live preview, a dirty guard, and reload-after-save.
> Spec-first; smoke + verify_command; report the real PASS count; the gate negatives MUST be
> measured (OFF=0 tools, conflict rejected, path rejected, G3 authority, lossless round-trip).
> Note honestly: a real `commit:true` git write is unit-tested (buildGit*Args + audit) but not
> asserted live in smoke; and the host actually rendering/editing requires the user to set
> `"env":{"ALLOW_WRITE":"1"}`, rebuild, and restart Claude Desktop. Close the sprint AND record
> that this reaches m1 parity (read-only dashboard → gated editor).

(Plus the standing **build-sprint rules**: branch `validate-en/run-3-1-3-2`, commit step by
step with rich before/after messages, do not squash; **code lives outside the wiki** under
`services/m1-mcp-app-dashboard/`; **spec-first**; **deterministic smoke** over the real
interface reporting the real PASS count; **CSP-safe — inline SVG/CSS only, zero external
CDN/library**; **English only**; a remote exists but **do not push**; honest retro; state the
**host-render/edit honest boundary** plainly.)

## Why

Every loop #8–#14 was **read-only** — a pure data layer over the wiki files, whose whole
verification story was an **equivalence** smoke (`tool output == an independent re-count`). The
final loop ends that era and reaches **m1 PARITY**: the same surface that *shows* the wiki can
now *edit* it. The defining new technical fact: **a write has no equivalence twin** — you
cannot re-count a mutation. So, exactly as [[skills/build-mcp-tool]]'s "When to use" requires
when a product writes, the verification is **adapted**: the read-only equivalence smoke is kept
as **regression**, and the WRITE is proven by a **DENY-BY-DEFAULT gate** whose **negatives are
measured** (off ⇒ no tool; bad sha ⇒ conflict; bad path ⇒ reject; forged frontmatter ⇒
ignored) **plus a lossless round-trip**, all against a **temp fixture wiki**. The writer is
**isolated** in its own module so the read-only layer's purity — and its equivalence smoke —
survive untouched.

## How (what the LLM did) — summary

Ran it as one sprint, **spec-first**, five tasks each its own commit (no squash):

- **T1 [spec]** — extended [[projects/m1-mcp-app-dashboard/spec]] with **§21–§22** (the
  `status_page_save` contract + the deny-by-default gate family G1·G2·G3·G4·G6; the pure writer
  helpers; the client editor; the honest boundary; the extended `verify_command`), committed
  **before** any `services/` code (`git log`: `spec(T1)` `be85194` precedes every `build(T*)`).
- **T2 [build: writer]** — `src/save.js`, the **sole writer**: pure helpers (`sha256`,
  `splitFrontmatter`, `composeContent`, `buildGitAddArgs` [`add -- <rel>`, **never** `-A`],
  `buildGitCommitArgs`, `buildAuditEntry`) + the gated `savePage` (G2 resolve + `realpathSync`
  confine → G4 sha conflict → G3 re-attach on-disk frontmatter → write → append-only audit →
  G6 explicit-pathspec git on `commit:true`). The read-only `wiki-stats.js` is **byte-identical**
  (`git diff` empty); it is reused only for the pure `resolveDoc`. Node probe vs a temp fixture:
  **25/25**.
- **T3 [build: server gate]** — `src/server.js`: **G1** — `status_page_save` registered **only**
  under `ALLOW_WRITE=1` (the `--http` mode builds no MCP server, so the writer is inherently
  stdio-only). Plain tool; `{ok:false}` → in-band `isError`. Versions `0.7.0`→`0.8.0`; README
  current (5 tools; how to enable). The 4 read tools + `--http` **unchanged**. JSON-RPC probe:
  OFF ⇒ 4 tools no writer; ON ⇒ 5 tools. **3/3**.
- **T4 [build: client editor]** — `ui/client-runtime.js`: a `canWrite` **probe** (a bogus-sha
  save that **resolves** ⇒ the tool is wired ⇒ writable), the **✎ Edit** affordance injected
  into the doc iframe header (a `[data-edit]` hook — the iframe is sandboxed without
  `allow-scripts`, so the editor lives in the **parent** App document), an in-place **textarea**
  + a **debounced live preview** (the same hand-rolled `md-render`, the on-disk frontmatter
  re-attached) + a **dirty guard** + **reload-after-save** (sha256 via Web Crypto). Bundles
  rebuilt — one inline module script, self-contained, now also carrying
  `status_page_save`/`data-edit`. **Browser-only / user-verified** (not smoke-imported).
- **T5 [smoke]** — extended `test/smoke.mjs` with **23** write checks (all measured), run
  against a **temp fixture wiki** (the real wiki byte-identical, no live commit — proven by a
  sentinel hash + a no-stray-audit check): **G1** off/on, **G4** conflict, **G2**
  unknown/traversal/**symlink-escape**, **G3** authority, a **lossless round-trip**, the
  **concurrency** follow-through, and **unit-tested** git arg builders + audit (a real
  `commit:true` **not** asserted live). Ran the `verify_command`: **`smoke PASS 181/181`, exit
  0** (literal output).

## Result

**Goal met in full — m1 PARITY reached.** The m1 product gains its **first gated WRITE**: a
single new tool **`status_page_save`** (now **5 tools**), the **sole writer** isolated in
`src/save.js` (the read-only `wiki-stats.js` byte-identical), behind a **DENY-BY-DEFAULT** gate
— **G1** registered only under `ALLOW_WRITE=1` + stdio · **G2** `realpathSync` path-confine
(rejects `..`/symlink/outside) · **G3** server-authoritative frontmatter · **G4** sha256
optimistic concurrency · **G6** explicit-pathspec git (`add -- <rel>`, never `-A`) + an
append-only audit log — **each smoke-tested NEGATIVELY** against a **temp fixture wiki**. The
client viewer gained an in-place **✎ editor** (probe + textarea + debounced live preview +
dirty guard + reload-after-save). Spec **delta committed before the code**; the read-only
surfaces (4 tools + `--http`) **unchanged**; the equivalence smoke survives as **regression**;
the write path proven by **gate negatives + a lossless round-trip**: **`smoke PASS 181/181`,
exit 0** (up from 158/158, +23). **Eighth build → no new skill**; **dogfooded
[[skills/build-mcp-tool]]** (the verdict — fix-or-no-change — is in the sprint's Retro).
**Honest boundary:** the smoke proves the **server-side gate** (against a temp fixture) + the
**lossless round-trip** + the **unit-tested** git/audit; a real **`commit:true`** git write is
**not** asserted live, and whether **Claude Desktop renders the editor and saves** requires the
user to set `"env":{"ALLOW_WRITE":"1"}`, rebuild, and restart — **user-verified**, like every
prior host-render boundary (#10–#14). This is **m1 PARITY**: read-only dashboard → gated editor.
Inventory: **3 sources · 7 concepts · 4 skills · 16 activities · 15 sprints (7 common + 8
project) · 1 project · 1 code product**.

See the sprint's **Retro** for the gap accounting and the skill dogfood verdict.
