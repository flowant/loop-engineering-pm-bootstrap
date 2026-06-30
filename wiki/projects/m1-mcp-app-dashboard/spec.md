# Spec — `status_dashboard` (m1)

_Project: [[projects/m1-mcp-app-dashboard/README]]. The **contract**, written
**before** the code (schema §9 spec-first). The build
([[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]])
and its smoke test must satisfy exactly what this file says. Code lives at
`services/m1-mcp-app-dashboard/` — outside the wiki._

## 1. Product

A **local stdio MCP server** over a **pure, read-only data layer over the wiki files**
— no LLM, no clock, no random — exposing **four read-only tools** and a **local browser
view**, plus (as of loop #15) **one gated WRITE tool** isolated in its own writer module:

| surface | what it gives you |
| --- | --- |
| `status_dashboard` (§3) | deterministic **counts** about THIS wiki |
| `status_list` (§7) | the **activity timeline** as a list (`id`/`date`/`time`/`slug`/`title`) |
| `status_item` (§8, generalized §15.2) | **opens one wiki doc** by `id` (an activity) or `ref` (any wiki doc), path-confined |
| `status_category` (§17.3) | **lists one category's items** (`ref`/`label`/`title`/`order`) — a second view of what `status_dashboard` counts |
| `status_page_save` (§21.1) | **the SOLE writer** — saves a markdown body back to one wiki page; **DENY-BY-DEFAULT** (registered only under `ALLOW_WRITE=1` + stdio), path-confined by `realpathSync`, frontmatter server-authoritative, sha256 optimistic concurrency, explicit-pathspec git + audit |
| `--http` view (§9, + `/doc` §15.6, `/category` §17.6) | a **fully self-contained** inline-HTML dashboard/doc/category browser (**read-only** — the editor is a host-App surface, §21.3) |

> **History.** §1–§6 are the loop-#8 m1 contract (one tool, counts). §7–§10 are the
> **loop-#9 delta** — two more read-only tools + the `--http` view. §11–§12 are the
> **loop-#10 delta** — the **ext-apps MCP App surface** (the two App tools' UI metadata +
> the two `ui://` resources, served from the live wiki, so a host can render the
> dashboard). §13–§14 are the **loop-#11 delta** — the `ui://` resources become **bundled
> ext-apps CLIENT Apps** (a static HTML blob is not renderable by a host; a client App that
> `connect()`s an App session is), **superseding** §11.3's server-rendered resource content.
> §15–§16 are the **loop-#12 delta** — the static, single-color view becomes an
> **interactive, multi-color VIEWER**: per-op color chips + card tones, **drill-down**
> (click an item / a related link / a `[[ref]]` → `status_item` → render in a **single
> iframe** with a home↔item back-stack), two **hand-rolled** pure renderers (markdown →
> HTML, mermaid → SVG; hand-rolled because the host iframe blocks `eval`, so no
> `marked`/`mermaid` libraries), `getDoc`/`resolveDoc` + a `--http /doc/<ref>` route. Still
> **READ-ONLY**.
> §17–§18 are the **loop-#13 delta** — the count **cards become a navigation surface**:
> clicking a card drills into a **CATEGORY LIST** of that category's items (back-stack
> generalized to home↔category↔doc), each clickable through to its doc; the lists gain
> **SORT** (by name / by recency, a pure `sortCategoryItems` reused by the client and the
> `--http ?sort=` route) and a **REFRESH** affordance (re-pull live data). Adds the pure
> `listCategory` data export (existing functions **unchanged**) + the `status_category`
> tool + a `--http /category/<cat>` route. The new honest gate: `listCategory` is a second
> view of what `computeStats` counts, so `count == list length == a shell re-count` (a
> count↔list **drift gate**). Still **READ-ONLY**.
> §19–§20 are the **loop-#14 delta** — the dashboard's flat counts gain **three
> hand-rolled inline-SVG charts** of the wiki's distributions: a **DONUT** of the
> sprint-status split (done vs in-progress), a **SPARKLINE** of activity count per day,
> and **HORIZONTAL BARS** of the op distribution (the op palette reused). Adds three pure
> read-only **aggregates** (`sprintStatusCounts`/`activitiesByDay`/`opCounts`) + a
> `computeDashboard` layering on the existing functions; the `status_dashboard` payload is
> **extended** via `computeDashboard` (the five counts stay at top level + a `charts` key).
> Still **4 tools**, the #13 drift gate **unchanged**, the client App (`ui/`) **unchanged**.
> The new honest gate generalizes #13's: each aggregate is a **partition of a scalar/list
> count**, so **Σ aggregate == that count == a shell re-count** (the **drift gate in three
> shapes** — zero faked chart numbers). Still **READ-ONLY**.
> §21–§22 are the **loop-#15 delta** — the product's **first WRITE**, reaching **m1
> PARITY** (read-only dashboard → gated editor). A single new tool **`status_page_save`**
> (now **5 tools**), the **SOLE writer**, isolated in `src/save.js` (the read-only data
> layer stays read-only). It is **DENY-BY-DEFAULT**: registered only under `ALLOW_WRITE=1`
> + stdio (**G1**), the path confined by `realpathSync` (**G2**), the frontmatter
> server-authoritative (**G3**), sha256 optimistic concurrency (**G4**), explicit-pathspec
> git + an append-only audit log (**G6**). Because a write has **no equivalence twin**, the
> verification is **adapted** (as [[skills/build-mcp-tool]]'s "When to use" requires): the
> read-only equivalence smoke survives as **regression**, and the WRITE is proven by the
> **gate negatives + a lossless round-trip against a TEMP fixture wiki** (never the real
> wiki). A real `commit:true` is **unit-tested** (git arg builders + audit), not asserted
> live; the host editor is **user-verified**. This delta is **not** read-only — but it is
> isolated so everything before it remains so.
> Each delta is added spec-first (committed **before** the code that satisfies
> it). Everything stays a **pure function of the wiki files**, so the smoke can assert by
> equivalence.

## 2. Transport & protocol

- **Transport:** stdio. The server reads **newline-delimited JSON-RPC 2.0** messages
  from `stdin` and writes newline-delimited JSON-RPC responses to `stdout`. One JSON
  object per line; no embedded newlines; no `Content-Length` framing.
- **Methods implemented:**
  - `initialize` → `{ protocolVersion, capabilities: { tools: {} }, serverInfo: { name, version } }`.
  - `notifications/initialized` → **no response** (it is a notification; has no `id`).
  - `tools/list` → `{ tools: [ <descriptor per tool> ] }` — `status_dashboard` (§3),
    `status_list` (§7), `status_item` (§8).
  - `tools/call` → see §3 (`status_dashboard`), §7 (`status_list`), §8 (`status_item`).
- **Errors:**
  - Unknown **method** → JSON-RPC error object, `code: -32601` ("Method not found").
  - Malformed JSON line → JSON-RPC error, `code: -32700` ("Parse error").
  - A request **with** an `id` always gets exactly one response; a notification
    (no `id`) gets none.

## 3. The `status_dashboard` tool

- **Name:** `status_dashboard`
- **Input:** none — `inputSchema = { type: "object", properties: {}, additionalProperties: false }`.
- **Result** (`tools/call`): a normal MCP tool result carrying the counts **twice**,
  for robustness:
  - `content: [ { type: "text", text: <pretty-printed JSON of the counts object> } ]`
  - `structuredContent: <the counts object>`
  - `isError` is **absent/false** on success.
- **Unknown tool name** in `tools/call` → a tool result with `isError: true` and a
  `content` text explaining the unknown tool (an *execution* error reported in-band,
  per MCP — not a protocol-level `-32601`).

### 3.1 The counts object (the data contract)

A JSON object with exactly these five integer keys:

```json
{ "activities": <int>, "concepts": <int>, "sources": <int>, "skills": <int>, "sprints": <int> }
```

**Exact counting rule per key** (so the value is reproducible by hand):

| key | rule |
| --- | --- |
| `activities` | count of entries directly in `wiki/activities/` whose name matches `^\d{4}-\d{2}-\d{2}-\d{6}-.+\.md$` |
| `concepts`   | count of `*.md` files directly in `wiki/concepts/` |
| `sources`    | count of `*.md` files directly in `wiki/sources/` |
| `skills`     | count of immediate subdirectories of `wiki/skills/` that contain a `SKILL.md` (skills live at `<name>/SKILL.md`, **not** `<name>.md`; symlinked skill dirs count) |
| `sprints`    | count of **every** `sprint.md` found anywhere under `wiki/` (common **and** per-project), walking **real directories only** (symlinks are not traversed → no cycles) |

Notes that make the rule unambiguous:
- `activities` is filtered by the activity filename pattern, so a stray `README.md`
  in that folder would **not** be counted.
- `concepts`/`sources` count only direct `*.md` children (no recursion, dirs excluded).
- `sprints` is intentionally **whole-wiki** so this project's own sprint is counted.

## 4. Guarantees

- **Deterministic** — the result is a pure function of the wiki files at read time.
  **No `Date`, no `Math.random`, no LLM, no network.** Calling the tool twice on an
  unchanged wiki yields **byte-identical** `structuredContent`.
- **Read-only** — the server never writes, creates, or deletes anything. It only
  reads directory listings and tests file existence.
- **Relocatable** — the wiki root is `WIKI_ROOT` from the environment if set,
  otherwise resolved relative to the server file as `../../../wiki` (repo `wiki/`).

## 5. `verify_command`

```
cd services/m1-mcp-app-dashboard && node test/smoke.mjs
```

Must print a final line **`smoke PASS N/N`** with the two numbers equal, and exit
with status **0**. (Equivalently `npm run smoke`.) As of loop #9 the smoke covers
**all three tools over JSON-RPC** *and* **curls the `--http` view** (§9, §10).

## 6. Verification principle (why the smoke stays honest)

The smoke test computes the **ground truth independently** of the server — it
re-counts the same wiki files via a **different code path** (shell `find` / `ls |
grep | wc -l`), then asserts the tool's output **equals** that re-count, key by key.

It therefore **never hard-codes** an expected number. This matters because the wiki
**grows** — including within this very loop: recording loop #8's activity raises
`activities`, and creating this project's sprint already raised `sprints`. A
hard-coded assertion would rot on the next file added; an **equivalence** assertion
stays correct. The smoke also asserts **determinism** (two calls identical),
**content/structuredContent consistency**, **non-negative integers**, and a
**negative case** (unknown tool / unknown method error). The reported `N/N` is the
real assertion count — never fabricated.

---

# Loop-#9 delta — views + two more tools

_Added **spec-first**: this section is committed **before** the code that satisfies
it (provable from `git log`). Everything here is the same kind of object as §3 — a
**pure, read-only** function of the wiki files — so §6's equivalence principle applies
unchanged._

## 7. The `status_list` tool — the activity timeline as a list

- **Name:** `status_list`
- **Input:** none — `inputSchema = { type: "object", properties: {}, additionalProperties: false }`.
- **Result** (`tools/call`): counts twice, like §3 —
  - `structuredContent`: a `{ count, activities }` object (the data contract below);
  - `content: [ { type: "text", text: <pretty-printed JSON of that object> } ]`;
  - `isError` absent/false on success.

### 7.1 The list object (the data contract)

```json
{ "count": <int>, "activities": [ { "id": <str>, "date": <str>, "time": <str>, "slug": <str>, "title": <str> }, ... ] }
```

**Exact rule** (so it is reproducible by hand):
- The members are exactly the entries counted by `activities` in §3.1 — files directly
  in `wiki/activities/` matching `^\d{4}-\d{2}-\d{2}-\d{6}-.+\.md$`.
- `id` = the filename **without** the `.md`. `date` = the leading `YYYY-MM-DD`,
  `time` = the `HHMMSS`, `slug` = the remainder after `…-HHMMSS-` (parsed from `id`).
- `title` = the text of the file's **first `# ` heading**, trimmed; `""` if none.
- The array is sorted by `id` **ascending** (lexical order = chronological, because the
  filename is zero-padded `YYYY-MM-DD-HHMMSS`). Newest entry is **last**.
- **Invariant:** `count === activities.length === status_dashboard.activities`.

## 8. The `status_item` tool — open one activity (path-confined)

- **Name:** `status_item`
- **Input:** `inputSchema = { type: "object", properties: { id: { type: "string" } }, required: ["id"], additionalProperties: false }`.
- **Validation (untrusted input → confine to the activities folder):** the `id` is
  accepted **only** if it matches `^\d{4}-\d{2}-\d{2}-\d{6}-[a-z0-9-]+$` **and** the
  resolved path `wiki/activities/<id>.md`'s directory is exactly `wiki/activities/`.
  The regex forbids `/`, `\`, and `..`, so traversal (`../../CLAUDE`) is rejected before
  any filesystem access; the directory check is the belt-and-suspenders backstop.
- **Result on a valid, existing id:**
  - `structuredContent`: `{ id, title, bytes, lines, content }` where `content` = the
    raw UTF-8 markdown, `bytes` = `Buffer.byteLength(content)`, `lines` =
    `content.split("\n").length`, `title` = first `# ` heading (as in §7.1).
  - `content: [ { type: "text", text: content } ]` (the raw markdown, for display).
- **Invalid id, or id that does not resolve to a file** → a tool result with
  `isError: true` and a `content` text explaining it (in-band execution error, per MCP —
  not a protocol `-32601`). **Read-only**: the tool never writes.

## 9. The `--http` local-view mode

- **Invocation:** `node src/server.js --http [port]`. Port resolution: the positional
  arg after `--http`, else the `PORT` env var, else **`8717`**. In `--http` mode the
  process **does not** attach the stdio JSON-RPC loop; it only listens on HTTP.
- **Routes** (all read-only; each request recomputes from the wiki files):
  - `GET /` → `200 text/html; charset=utf-8` — the dashboard page: the five counts
    (§3.1) as cards **and** the activity timeline (§7, newest first) as a table of
    `id` + `title`.
  - `GET /api/status` → `200 application/json` — `{ stats, activities }`, i.e. the
    §3.1 counts plus the §7.1 list. This is the model the HTML is rendered from, exposed
    for scripted checks.
  - any other path/method → `404`.
- **Self-contained guarantee (no external CDN/library).** The served HTML contains
  **no** `<script src=…>`, **no** `<link rel="stylesheet" href=…>`, and **no**
  `http://` / `https://` resource URL. All styling is inlined in a single `<style>`.
  The page therefore renders with **no network**.
- **Determinism.** The page body is a **pure function of the wiki files** — **no
  `Date`, no `Math.random`** in the output — so two `GET /` requests on an unchanged
  wiki return **byte-identical** bodies. (A one-line `m1-http listening on <port>`
  startup log on stdout is process output, **not** page output.)
- **Escaping.** All injected wiki text (e.g. activity titles, which may contain `<`,
  `&`, `"`) is HTML-escaped before interpolation.

## 10. `verify_command` (loop-#9 — extends §5)

The smoke (`node test/smoke.mjs`) keeps every §5/§6 assertion as **regression** and
adds, **all by equivalence** (never a hard-coded number):

- **`status_list`** over JSON-RPC: `count` == the independent shell re-count of
  activity files == `status_dashboard.activities`; the list is sorted ascending; the
  first/last `id` match `ls | sort | head/tail`.
- **`status_item`** over JSON-RPC: for a real id, `bytes` == `wc -c` of that file and
  `content` is non-empty; a **traversal** id and an **unknown** id both → `isError`.
- **`--http`** over **real `curl`**: spawn `--http` on a test port, then
  - `GET /` → `200`, body carries the live `activities` count and ≥1 activity title and
    is **self-contained** (no `http(s)://`, no `<script src`, no `<link `);
  - `GET /api/status` → `200`, its `stats`/`activities` equal the JSON-RPC output;
  - `GET /nope` → `404`;
  - the HTTP child is killed afterward.

`smoke PASS N/N`, two numbers equal, exit `0`. The reported `N` is the literal
assertion count — never fabricated.

---

# Loop-#10 delta — the ext-apps MCP App surface

_Added **spec-first**: this section is committed **before** the code that satisfies it
(provable from `git log`). The product gains a **host-facing** surface — an
[ext-apps](https://github.com/modelcontextprotocol) MCP **App** — so an MCP host (e.g.
Claude Desktop) can render the dashboard UI from the tool itself. The loop-#9 `--http`
view (§9) is a **local** HTTP server and does **not** open inside such a host; this delta
adds the surface that does. The **data layer (§3.1/§4) is unchanged** — still a pure,
read-only function of the wiki files — so §6's equivalence principle applies to the App
surface too._

## 11. The ext-apps MCP App surface

### 11.1 Stack & transport

- The default (stdio) mode is now built on the **official MCP SDK**: `McpServer` +
  `StdioServerTransport` from `@modelcontextprotocol/sdk`, plus
  `@modelcontextprotocol/ext-apps` for the App helpers. (Loops #8–#9 hand-rolled the
  JSON-RPC loop; this is the first build to take a dependency — see the project README /
  the loop-#10 retro for why: the App contract is the SDK's job, not hand-rolled.)
- The wire protocol is unchanged in kind: **newline-delimited JSON-RPC 2.0 over stdio**.
  The methods `initialize` / `notifications/initialized` / `tools/list` / `tools/call`
  keep their §2 semantics; the SDK additionally serves `resources/list` / `resources/read`
  (used by §11.3). The server advertises `tools` **and** `resources` capabilities.

### 11.2 App tools (`registerAppTool`)

`status_dashboard` (§3) and `status_list` (§7) are registered as **App tools**. Each is
identical in input/result to its §3/§7 contract **plus** a UI pointer in `_meta`:

| tool | `_meta.ui.resourceUri` |
| --- | --- |
| `status_dashboard` | `ui://m1-dashboard/status_dashboard.html` |
| `status_list` | `ui://m1-dashboard/status_list.html` |

- `registerAppTool` normalizes the metadata: `tools/list` carries **both**
  `_meta.ui.resourceUri` **and** the legacy `_meta["ui/resourceUri"]` (same value), for
  host backward-compatibility.
- `status_item` (§8) stays a **plain** tool (`server.registerTool`) — **no** `_meta.ui`.
  (A deliberate contrast: not every tool needs a view.)
- Tool **results** are exactly as in §3/§7/§8 (counts twice; raw markdown; in-band
  `isError`). Unknown **tool** → `isError` (in-band, per the SDK); unknown **method** →
  JSON-RPC `-32601` (§2 unchanged).

### 11.3 App resources (`registerAppResource`)

Two **App resources** serve the UI HTML the tools point at:

| resource uri | rendered by | content |
| --- | --- | --- |
| `ui://m1-dashboard/status_dashboard.html` | `renderDashboardHTML` | the five counts (§3.1) + the activity timeline (§7) |
| `ui://m1-dashboard/status_list.html` | `renderListHTML` | the activity timeline (§7) as a focused list |

- **`resources/read` result:** `{ contents: [ { uri, mimeType, text } ] }` where
  `mimeType` = **`text/html;profile=mcp-app`** (`RESOURCE_MIME_TYPE`) and `text` = the
  rendered HTML. `resources/list` lists both with the same MIME type.
- **Live render.** Each read renders from the **live wiki** — `renderHTML(buildModel(WIKI_ROOT))`
  at read time — so the UI reflects the wiki as it is now, not a snapshot.
- **Self-contained / CSP-safe (no external CDN/library).** The served HTML contains **no**
  `<script src=…>`, **no** `<link rel="stylesheet" href=…>`, and **no** `http(s)://`
  resource URL — all CSS inlined. No `_meta.ui.csp` domain allowlist is needed because the
  page loads **zero** external resources.
- **Determinism.** The text is a **pure function of the wiki files** (no `Date`, no
  `Math.random`), so two `resources/read` of the same uri return **byte-identical** text,
  and the `status_dashboard` resource is **byte-identical to the §9 `--http` `GET /`** body
  (the same renderer over the same model). All injected wiki text is HTML-escaped.

### 11.4 Honest boundary (what this delta does and does not prove)

This delta makes the product expose the **server side** of the ext-apps App contract:
the tool advertises its UI (`_meta.ui.resourceUri`), the UI resource is served
(`resources/read`, mcp-app MIME), and the served bytes are self-contained and live. It
does **not** prove that an MCP **host** actually *renders* that resource — there is no
host in the verification loop. "Opens inside Claude Desktop" is therefore asserted only up
to **the bytes the server returns**, not the pixels a host draws (§12 reflects this).

## 12. `verify_command` (loop-#10 — extends §5/§10)

The smoke (`node test/smoke.mjs`) keeps every §5/§6/§10 assertion as **regression** and
adds the App contract, **all by equivalence** (never a hard-coded number):

- **App tool metadata** over JSON-RPC: `status_dashboard` and `status_list` carry
  `_meta.ui.resourceUri` == the §11.2 `ui://` uri (and the normalized
  `_meta["ui/resourceUri"]`); `status_item` carries **no** `_meta.ui`.
- **`resources/list`** includes both §11.3 uris with MIME `text/html;profile=mcp-app`.
- **`resources/read`** of each uri → `contents[0].mimeType` is the mcp-app MIME; `text` is
  **self-contained** (no `http(s)://` / `<script src` / `<link `) and carries the **live**
  timeline count + ≥1 real activity id; two reads are **byte-identical**.
- **Cross-surface equivalence:** the `status_dashboard` resource `text` == the `--http`
  `GET /` body (same renderer, same wiki).
- **Negative:** `resources/read` of an unknown `ui://` uri → JSON-RPC `-32602`.

`smoke PASS N/N`, two numbers equal, exit `0`. The reported `N` is the literal assertion
count — never fabricated. The **honest boundary** (§11.4) stands: the server side is
proven; the host render is not.

---

# Loop-#11 delta — the UI resource is a bundled ext-apps CLIENT App

_Added **spec-first**: this section is committed **before** the code that satisfies it
(provable from `git log`). It **supersedes §11.3's resource content**: the `ui://`
resources stop being server-rendered static HTML and become **bundled ext-apps client
Apps**. The data layer (§3.1/§4) and the `--http` view (§9) are **unchanged** — still pure
functions of the wiki files — so §6's equivalence principle still applies (now to the
`--http` view and to the shared renderer run in node)._

## 13. The bundled client App surface

### 13.1 Why (the real cause loop #10 seeded)

Loop #10 served each `ui://` resource as **server-rendered static HTML** (the counts +
timeline already baked into the bytes, inline CSS). That resource is **served** but does
**not render** in an MCP host (e.g. Claude Desktop), because an ext-apps App UI resource is
**not** a static document — the host renders a UI resource by creating an **App session**
with a **client App** running inside it. A client App must:

1. **import the ext-apps App runtime** (`App` from `@modelcontextprotocol/ext-apps`),
2. **register a tool-result handler** (`app.ontoolresult = …`) **before** connecting,
3. **`await app.connect()`** — perform the `ui/initialize` handshake with the host (this is
   what makes the host open an App session),
4. **fetch data from the server tools** at runtime via **`app.callServerTool({ name,
   arguments })`**, and
5. **render into the DOM**.

A static HTML blob does none of this, so the host has nothing to connect to. This delta
makes the resource a real client App.

### 13.2 The `ui/` client App source

Authored (not bundled) under `services/m1-mcp-app-dashboard/ui/`:

| file | role |
| --- | --- |
| `ui/dashboard.html` | entry document — a root element + `<script type="module" src="./dashboard.js">` |
| `ui/dashboard.js`   | the dashboard client App (bootstrap below) |
| `ui/list.html`      | entry document for the list App |
| `ui/list.js`        | the list client App |

**Client bootstrap contract** (both Apps):

- Import `App` from `@modelcontextprotocol/ext-apps` and the shared **pure** renderer
  (`STYLE_CSS` + a body builder) from `../src/render-html.js` (§13.5).
- Inject `STYLE_CSS` once (a `<style>` element) — the styling is in the **single file**,
  not external.
- Construct `const app = new App({ name, version })`; set `app.ontoolresult = …` **before**
  `connect` (so a host-pushed tool result re-fetches + re-renders); `await app.connect()`.
- Build the model from the server tools via `callServerTool`:
  - **dashboard** → `{ stats, activities }` from `status_dashboard` **and** `status_list`
    (the dashboard view needs both counts and the timeline);
  - **list** → `{ activities }` from `status_list`.
- Render the model into the DOM with the body builder. Show an honest **"Connecting…"**
  state before data and a **visible error** message if a `callServerTool` rejects.

The model the client App renders is **exactly** the §3.1 counts + §7.1 timeline — the same
shape the `--http` view renders — so the displayed numbers are the live wiki, fetched
through the App session.

### 13.3 The bundle (`vite-plugin-singlefile` → `dist/<app>.html`)

- A build step (`build.mjs`, run by `npm run build`) bundles **each** `ui/<app>.html` entry
  with **`vite` + `vite-plugin-singlefile`** into **one self-contained file**
  `dist/<app>.html`:
  - exactly one **inline `<script type="module">`** (all JS — the App runtime, the SDK, the
    shared renderer — inlined; **no** `<script src>`);
  - **inline CSS** (the `STYLE_CSS` string is inlined into that script);
  - **zero external resource references.**
- **Self-containment redefined (the load-bearing correction to §9/§11.3).** A bundle that
  inlines its libraries legitimately contains **library URL strings** (spec URLs, JSON-schema
  `$id`s, comments) — so a bare-`http(s)://` test is **wrong** here. Self-containment is
  judged by **resource references**: the file contains **no** `<script src=…>`, **no** `<link
  … href=…>`, and **no** CSS `url(http(s)://…)`. The page therefore loads **no external
  resource** and needs no CSP allowlist — even though it contains URL strings inside the
  inlined library code.
- `dist/` is a **build artifact**: gitignored (schema §9). It is **not** committed; the
  `verify_command` (§14) **rebuilds** it. Only `ui/`, `build.mjs`, and `package.json` /
  `package-lock.json` (the `vite` + `vite-plugin-singlefile` **devDeps**, the `build`
  script) are committed.

### 13.4 The server serves the bundle (supersedes §11.3 content)

- Each `registerAppResource` `resources/read` callback now returns the **bundle bytes**:
  `readFileSync(<server-dir>/../dist/<app>.html, 'utf8')`, MIME
  `text/html;profile=mcp-app` (`RESOURCE_MIME_TYPE`, **unchanged**). If the bundle is
  missing (build not run), the read fails with a clear error.
- **Consequence (intended):** the resource bytes now carry **no** baked-in wiki data — no
  counts, no activity ids. The data arrives **at runtime** through the App session
  (`callServerTool`). This is the opposite of §11.3, and it is the point: the resource is a
  **client App**, not a snapshot. The loop-#10 assertions "the resource carries the live
  count" and "the dashboard resource == the `--http` `GET /` body" therefore **no longer
  hold and are removed** (§14).
- The App tools' `_meta.ui.resourceUri` (§11.2) and the plain `status_item` tool (§8) are
  **unchanged**. `resources/list` still advertises both `ui://` resources with the mcp-app
  MIME.

### 13.5 The shared `render-html.js` (pure, browser-bundlable)

`src/render.js` is renamed to **`src/render-html.js`** and split so the **same** pure module
serves both surfaces — **no `node:fs`, no `Date`, no `Math.random`, no network**:

- `STYLE_CSS` — the raw CSS string (single source of truth);
- `dashboardBodyHTML(model)` / `listBodyHTML(model)` — the **inner** markup the **client
  App** injects into `document.body`;
- `renderDashboardHTML(model)` / `renderListHTML(model)` — the **full `<!doctype html>`
  document** (body + `<style>${STYLE_CSS}</style>`) the **`--http` view** serves
  (server-rendered) — **byte-identical** to the loop-#10 `render.js` output, so the §9/§10
  `--http` checks are unchanged.

All injected wiki text stays HTML-escaped; two renders of one model are byte-identical.

### 13.6 The `--http` view is unchanged

The `--http` view (§9) stays **server-rendered**: `GET /` returns
`renderDashboardHTML(buildModel(WIKI_ROOT))` (self-contained, live counts, deterministic),
`GET /api/status` the JSON model. A plain browser has **no MCP host** to `connect()` to, so
a client App would hang there — the server-rendered page is the right local-eyeball surface.
The client App (§13.2) is **only** for a host that opens an App session.

### 13.7 Honest boundary (what this delta does and does not prove)

The smoke proves the **server side**: each `ui://` resource is a **bundled client App** —
one inline module script, ext-apps traces, inline CSS, zero external resource references,
referencing the tools it calls — served with the mcp-app MIME, deterministic; and the
**shared renderer**, run in **node**, renders the live model correctly. It does **NOT**
prove that **Claude Desktop actually opens the App session and paints the DOM** — running
the client App's `connect()` + `callServerTool` + render needs a real host and a browser,
neither of which a `node` smoke drives. That is **user-verified** (rebuild + restart the
host). Loop #10's boundary persists, one layer deeper: the bytes are now a real client App,
but the host's render remains the human's part.

## 14. `verify_command` (loop-#11 — extends §5/§10/§12)

The `verify_command` is unchanged in form (`node test/smoke.mjs`, equivalently `npm run
smoke`); the smoke now **builds the bundles first** (runs `node build.mjs`) so
`dist/<app>.html` exists, then asserts — **all by equivalence**, never a hard-coded number:

- **(a) Bundled client App** — `resources/read` of each `ui://`: MIME
  `text/html;profile=mcp-app`; **exactly one** inline `<script type="module">`; **ext-apps
  traces** (`mcp-app` / `ui/initialize` / `callServerTool`); **inline CSS** (a `STYLE_CSS`
  token present in-file); **references** the server tools it calls (`status_dashboard` /
  `status_list`); **self-contained by resource reference** (no `<script src>` / `<link
  href>` / `url(http…)`) — **not** the bare-`http(s)://` test; **deterministic** (two reads
  byte-identical). It is asserted that the bundle carries **no** baked-in live data (the
  inversion of §11.3).
- **(b) Shared renderer in node** — import `render-html.js`; `dashboardBodyHTML` /
  `listBodyHTML` over `buildModel(WIKI_ROOT)` carry the **live** timeline count + the
  first/last real ids, HTML-escape injected text, two renders identical.
- **(c) Regression** — every §5/§6 tool assertion, the §10 `--http` curl checks (still
  server-rendered, self-contained, live, deterministic), and the §12 App-tool
  `_meta.ui.resourceUri` + `resources/list` mcp-app MIME. The §12 "resource carries the
  live count" / "resource == `--http` `GET /` body" checks are **removed** (§13.4).
- **Negative** (kept): unknown tool → `isError`, unknown method → `-32601`, unknown
  resource → `-32602`, traversal id → `isError`.

`smoke PASS N/N`, two numbers equal, exit `0`. The reported `N` is the literal assertion
count — never fabricated. The **honest boundary** (§13.7) stands: the server-side
bundled-client-App contract + the node renderer are proven; the host's actual render is
user-verified.

---

# Loop-#12 delta — the interactive, multi-color VIEWER

_Added **spec-first**: this section is committed **before** the code that satisfies it
(provable from `git log`). The static, single-color view (§9/§13) becomes an
**interactive, multi-color viewer** — per-op color chips + card tones, and **drill-down**
into any wiki doc rendered by two **hand-rolled** pure renderers. It is **READ-ONLY**
(editing is a later loop). The **data layer stays pure** (§4) — the existing functions are
**unchanged**; the new `resolveDoc`/`getDoc` are pure + path-confined; the colors are a
**deterministic function of the data**; the renderers are pure (no `node:fs`, no `Date`, no
`Math.random`, no network) — so §6's equivalence principle applies to every new surface._

## 15. The interactive multi-color viewer

### 15.1 Multi-color (per-op chips + card tones) — pure presentation, equivalence-safe

- **Op derivation.** Every activity has an **op** ∈ the schema §3 vocabulary
  (`bootstrap`/`ingest`/`query`/`lint`/`refactor`/`build`/`sprint`/`skill`/…). The op is the
  **first `-`-delimited segment of the activity `slug`** (`opOf(slug) = slug.split('-')[0]`).
  This is a pure function of the §7.1 `slug` the data layer already produces; **no new
  data-layer field is required** and the existing functions stay unchanged.
- **Color maps.** `OP_COLORS` maps each **known** op to a CSS color (and provides a
  **fallback** color for an op outside the known set, so an unknown/future op still renders —
  honestly, in the fallback hue). `CARD_TONES` maps each of the five §3.1 card keys
  (`activities`/`concepts`/`sources`/`skills`/`sprints`) to a tone. Both maps are **fixed
  literals** in the renderer.
- **Rendering.** Each timeline row carries a colored **op chip** (the op text, tinted by
  `OP_COLORS`); each count card carries its **tone** (`CARD_TONES`). The CSS for the chips and
  tones is added to `STYLE_CSS` (still self-contained — no `url()`, no external).
- **Why this does not weaken §6.** The colors **fabricate nothing**: the op is *derived* from
  the slug, the tone is *keyed* by the card name — both are deterministic lookups over data the
  smoke already cross-checks by equivalence. The honest gate added in §16: **exactly one op chip
  per timeline row**, so the **chip count == the §3.1 `activities` count** (an independent
  re-count), and every rendered op equals the independently-computed first-slug-segment.

### 15.2 Data layer — `resolveDoc` / `getDoc`, and `status_item` generalized (by stem + ref)

The four existing exports — `computeStats`, `listActivities`, `readActivity`, `buildModel`
(§3.1/§7.1/§8/§9) — are **unchanged**. Two **new**, pure, read-only exports are added:

- **`resolveDoc(wikiRoot, ref) → <absolute file path within wiki/> | null`.** `ref` is a path
  **relative to `wiki/`** with the `.md` omitted (the same shape a `[[wikilink]]` uses, e.g.
  `index`, `concepts/llm-wiki`, `skills/lint`, `activities/<id>`,
  `projects/m1-mcp-app-dashboard/spec`). **Confinement (untrusted input):** `ref` is rejected
  unless it is non-empty, contains **no `..` path segment**, does **not** start with `/`, and
  matches the charset allowlist `^[A-Za-z0-9][A-Za-z0-9._/-]*$` (so `/`, `\`, backtick, space,
  NUL are all rejected before any filesystem access). It then tries, in order, **`<ref>.md`**
  then **`<ref>/SKILL.md`** (so `skills/<name>` resolves the skill page, which lives at
  `<name>/SKILL.md`, not `<name>.md`); the chosen path must be **contained in `wiki/`**
  (`path.resolve` then a `startsWith(wikiRoot + sep)` backstop). Returns the first existing
  file, else `null`. Read-only.
- **`getDoc(wikiRoot, ref) → { ref, path, stem, title, bytes, lines, content } | null`.**
  `resolveDoc` + read. `path` = the wiki-relative POSIX path of the resolved file; `stem` = the
  doc's **logical name** = the last `/`-segment of `ref` (`skills/lint` → `lint`); `title` = the
  first `# ` heading (as §7.1); `bytes` = `Buffer.byteLength(content)`; `lines` =
  `content.split("\n").length`; `content` = the raw UTF-8 markdown. Pure, read-only.
- **`status_item` generalized (supersedes §8's input).** Input becomes
  `{ id?: string, ref?: string }` (`additionalProperties: false`; both optional). Resolution:
  a **`ref`** → `getDoc(WIKI_ROOT, ref)`; otherwise an **`id`** → the **legacy** `readActivity`
  path (prepends `activities/`, §8, **byte-for-byte unchanged**). On a hit the result is the §8
  shape **plus** `ref`/`path`/`stem` for a `ref` lookup (a superset — the §8 fields
  `id`?/`title`/`bytes`/`lines`/`content` for the `id` path are unchanged). An invalid/unknown
  `id` **or** `ref`, or neither given, → an in-band `isError` tool result (per MCP — not a
  protocol error). **Read-only**: the tool never writes. ("by **stem + ref**": a caller may open
  a doc by its activity stem/`id` *or* by any wiki `ref`; the `stem` is surfaced in the result.)

### 15.3 `src/md-render.js` — a hand-rolled markdown renderer (pure, ZERO libraries, no `node:fs`)

`renderMarkdown(md, opts) → HTML string`. **Hand-rolled because the host iframe blocks `eval`**
(no `marked`/CDN). A **block** pass then an **inline** pass; **HTML-escape first**, so the only
real tags in the output are the ones this module emits.

- **Supported blocks:** **frontmatter** (a leading `---`…`---` → a rendered key/value block),
  **headings** (`#`…`######` → `<h1>`…`<h6>`), **GFM pipe tables** (header + `|---|` separator +
  rows → `<table>`), **lists** (unordered `-`/`*`/`+` and ordered `1.`, **nested** by indent →
  `<ul>`/`<ol>`), **code fences** (```` ``` ```` → `<pre><code>`; a **`mermaid`** fence is handed
  to `opts.renderMermaid(src)` — §15.4 — and inlined; with no hook it degrades to a normal code
  block), **blockquote** (`>` → `<blockquote>`), **hr** (`---`/`***`/`___` alone → `<hr>`),
  **paragraphs**.
- **Supported inline (run on already-escaped text):** `` `code` `` → `<code>`;
  **`[[wikilink]]`** / **`[[wikilink|alias]]`** → `<a class="wikilink" data-ref="<ref>"
  href="/doc/<ref>">alias</a>` (the `data-ref` drives client drill-down §15.5, the `href` drives
  `--http` §15.6); `[text](url)` for **safe schemes only** (`http`/`https`/`mailto`/`#`/`/`) →
  `<a href="url">text</a>` (anything else stays text); `**bold**` → `<strong>`; `*italic*` /
  `_italic_` → `<em>`.
- **Graceful degradation (honest, bounded).** This is **not** a CommonMark engine — it covers the
  subset above. Anything outside it (e.g. setext headings, reference links, HTML blocks, deep
  nesting edge cases) renders as its **escaped source text** — **never a crash, never a thrown
  error**. The supported set is stated here so the boundary is honest.
- **Pure / deterministic.** No `node:fs`, no `Date`, no `Math.random`, no network. Two renders of
  one input are byte-identical. All injected text is HTML-escaped.

### 15.4 `src/mermaid-svg.js` — a hand-rolled mermaid→SVG renderer (pure, no `node:fs`)

`mermaidToSvg(src) → SVG string` (or a graceful fallback string). **Hand-rolled** for the same
CSP reason (no `mermaid` library).

- **Supported:** **`flowchart`** / **`graph`** with direction **`TD`/`TB`/`LR`/`RL`/`BT`**
  (missing/unknown direction defaults to `TD`). Parses node defs (`A[label]` rect, `A(label)`
  round, `A{label}` diamond, `A((label))` circle; default label = id) and edges (`A --> B`,
  `A -->|label| B`, `A -- label --> B`, `A --- B`). **Layout:** a simple **layered** assignment
  (longest-path rank from the roots, cycle-safe) positioned along the direction (TD/TB vertical,
  LR/RL horizontal; RL/BT reverse the axis); nodes drawn as rounded `<rect>` (diamond →
  `<polygon>`) with centered `<text>`; edges as `<line>`/`<path>` with an **inline `<marker>`
  arrowhead** referenced by `url(#…)` — a **same-document fragment**, **not** an external
  resource — and optional edge-label `<text>`. The result is a self-contained inline `<svg>`.
- **Unsupported → graceful fallback.** Any other diagram type
  (`sequenceDiagram`/`classDiagram`/`stateDiagram`/`gantt`/`pie`/`erDiagram`/`journey`/
  `mindmap`/…) returns an **honest fallback** block — a message naming the unsupported type +
  the **escaped source** in a `<pre>` — **no throw, no crash**. (Layout is a heuristic, not
  Mermaid's engine; shapes are approximated. This is stated so the boundary is honest.)
- **Pure / deterministic / self-contained.** No `node:fs`, no `Date`, no `Math.random`, no
  network; node order = appearance order, ranks are deterministic → two renders byte-identical;
  the output has **no** `<script src>` / `<link href>` / `url(http…)`. Text is HTML-escaped.

### 15.5 The interactive client App (single iframe + back-stack + event delegation)

Both bundled client Apps (§13.2) become **interactive viewers** sharing one client runtime
(`ui/`), built on the §13 bootstrap (`App` + `ontoolresult` + `connect` + `callServerTool`):

- **Multi-color home view.** The dashboard home = the §3.1 cards (with §15.1 tones) + the §7
  timeline (with §15.1 op chips); the list home = the timeline. Rendered live via the tools.
- **Drill-down via event delegation.** A **single** delegated `click` listener on the App root
  intercepts clicks on any element carrying **`data-ref`** (a timeline item, a related link, or
  — inside a rendered doc — a `[[ref]]` link) and calls **`drillTo(ref)`**.
- **`drillTo(ref)`** = `app.callServerTool({ name: 'status_item', arguments: { ref } })` →
  `renderDocHTML(structuredContent)` (the §15.6 self-contained document) → set as the **`srcdoc`
  of ONE reusable sandboxed `<iframe>`** (sandbox **without** `allow-scripts` → no `eval`,
  CSP-safe), push `ref` onto the **back-stack**, and show the iframe + a **"Back"** control. A
  `[[ref]]` clicked **inside** the iframe pushes another frame (home → A → B → …); **Back** pops
  one; an empty stack restores the home view. In-iframe `[data-ref]` clicks are caught by a
  listener the parent attaches to the iframe's `contentDocument` after load (allowed by
  `allow-same-origin`; no script runs *inside* the frame).
- **Honest "Connecting…/error" states** retained; the bundle carries **no baked-in data** (all
  fetched live through the session — §13.4 inversion preserved).
- **Honest boundary (§15.7 restates).** The smoke proves the renderers + the data layer + the
  bundle **shape** (it references `status_item` + an `iframe` drill-down runtime). It does
  **NOT** prove that a host handles a click, swaps the iframe, runs the delegated listeners, and
  paints — that needs a real host + browser and is **user-verified**.

### 15.6 The `--http /doc/<ref>` route (server-rendered doc page)

- **Route.** `GET /doc/<ref>` → `200 text/html; charset=utf-8` = `renderDocHTML(getDoc(WIKI_ROOT,
  ref))`, where `<ref>` is the URL path **after** `/doc/` (URL-decoded; slashes kept, e.g.
  `/doc/concepts/llm-wiki`, `/doc/skills/lint`, `/doc/activities/<id>`). The page = a header (doc
  title + `ref` + `path` + a home link) + the markdown body rendered by §15.3 (mermaid via
  §15.4). An **invalid/unknown** `ref` (confinement fails, or `getDoc` → `null`) → `404`. `GET /`
  and `GET /api/status` (§9) are **unchanged**.
- **Self-containment is by RESOURCE REFERENCE, not bare `http(s)://`.** The doc page contains
  **no** `<script src>`, **no** `<link href>`, **no** CSS `url(http…)` → it loads **no external
  resource**. But — unlike the §9 dashboard — a rendered wiki doc **legitimately contains external
  hyperlink hrefs** (`<a href="https://…">` from `[text](url)`) and `https://` substrings in its
  prose. So the §9 "no `http(s)://`" test is the **wrong** test for `/doc` (exactly loop #11's
  correction, §13.3, applied to rendered content); `/doc` is judged self-contained by **resource
  reference**. Determinism + HTML-escaping per §15.3/§15.4.

### 15.7 Honest boundary (what this delta does and does not prove)

The smoke proves the **server side + the pure renderers in node**: `md-render`/`mermaid-svg`
produce the right strings (asserted in **node** *and* over `--http /doc` via **`curl`**, plus the
**graceful fallback** for an unsupported mermaid type); `resolveDoc`/`getDoc`/`status_item`-by-ref
resolve + **confine** correctly (== a `wc -c` re-count; traversal/unknown → `isError`/`null`/`404`);
the **multi-color** chips/tones are present and the **chip count == the activity count**; the
**bundle** is still a self-contained client App that now also references `status_item` + an
`iframe` drill-down runtime. It does **NOT** prove that **Claude Desktop opens the App session,
handles a click, swaps the single iframe, runs the delegated listeners, and paints** — the
interactive drill-down needs a real host + browser, neither in a `node` smoke. That is
**user-verified** (rebuild + restart). This persists loop #10/#11's boundary one layer deeper:
the bytes now carry an interactive runtime, but the host's actual click→render is the human's part.

## 16. `verify_command` (loop-#12 — extends §5/§10/§12/§14)

The `verify_command` is unchanged in form (`node test/smoke.mjs`, equivalently `npm run smoke`;
it still builds the bundles first). The smoke now also asserts — **all by equivalence**, never a
hard-coded number:

- **(a) `md-render` in node.** Crafted inputs exercise each §15.3 block/inline rule (h1/h2, pipe
  table, ordered+unordered list, code fence, blockquote, hr, frontmatter, `**bold**`, `*italic*`,
  `` `code` ``, `[[ref]]` → an anchor with `data-ref="<ref>"`); a crafted `<script>` is **escaped**;
  two renders are identical. **And a real wiki doc** (`getDoc` the spec / a concept) renders
  **without throwing**, yielding `<h1>` + `<table>`.
- **(b) `mermaid-svg` in node.** A flowchart → `<svg` + both node labels + an edge (`<line`/`<path`)
  + a `<marker` arrowhead; **each** of TD/TB/LR/RL/BT → `<svg`; an edge label is present; an
  **unsupported** type → the **graceful fallback** (contains "nsupported" + the source, **no
  throw**, not a graph `<svg>`); a crafted `<&"` label is escaped; two renders identical.
- **(c) Data layer over real JSON-RPC + node.** `status_item { ref: <conceptRef> }` → non-error,
  `bytes` == shell `wc -c`; `status_item { id: <lastId> }` (legacy) still returns the activity;
  a **traversal** `ref` (`a/../b`) and an **unknown** `ref` → `isError`. In node, `getDoc`/
  `resolveDoc` of a real ref == the `wc -c` re-count; a traversal/unknown → `null`. The existing
  §8 `status_item { id }` assertions stay as regression.
- **(d) `--http /doc/<ref>` over real `curl`.** `GET /doc/<conceptRef>` → `200`, renders (`<h1>`
  /`<h2>`), **self-contained by resource reference** (no `<script src>` / `<link href>` /
  `url(http…)` — it MAY carry external hyperlink hrefs, by design), two requests byte-identical;
  `GET /doc/<traversal>` and `GET /doc/<unknown>` → `404`.
- **(e) Multi-color.** `dashboardBodyHTML(model)` carries an op chip per timeline row; the op-chip
  count **==** the §3.1 `activities` count (independent shell re-count); the five card tones are
  present.
- **(f) Bundle.** Each `dist/<app>.html` still has exactly one inline `<script type="module">`, is
  self-contained by resource reference, carries the ext-apps traces + inline CSS + **no** baked-in
  id, **and now also references** `status_item` + an `iframe` drill-down trace.
- **(g) Regression.** Every §5/§6 tool assertion, the §10 `--http` checks, the §12 App-tool
  `_meta.ui` + `resources/list`, and the §14 bundled-client-App + node-renderer checks still pass.

`smoke PASS N/N`, two numbers equal, exit `0`. The reported `N` is the literal assertion count —
never fabricated. The **honest boundary** (§15.7) stands: the server side + the pure renderers in
node are proven; the host's actual click→render is user-verified.

---

# Loop-#13 delta — card → category navigation + sort/refresh

_Added **spec-first**: this section is committed **before** the code that satisfies it
(provable from `git log`). Loop #12 made the **timeline rows** drill into docs but left the
five count **cards** as dead numbers. This delta makes the cards a **navigation surface**:
clicking a card drills into a **CATEGORY LIST** (reusing the §15.5 single-iframe back-stack,
generalized to **home↔category↔doc**), each item clickable **through to its document**; the
lists gain **SORT** (by name / by recency) and a **REFRESH** (re-pull live data). It is
**READ-ONLY**. The **data layer stays pure** (§4): the six existing exports
(`computeStats`/`listActivities`/`readActivity`/`buildModel`/`getDoc`/`resolveDoc`) are
**UNCHANGED**; the new `listCategory` is pure + reuses the existing path-confinement for
drill-through; `sortCategoryItems` is a pure transform; recency uses a **content-derived
`order`** (no clock, no `mtime`) — so §6's equivalence principle applies to every new
surface, now with an added **count↔list drift gate**._

## 17. Card → category navigation + sort/refresh

### 17.1 The data layer — `listCategory` (a second view of what `computeStats` counts)

The six existing exports are **unchanged**. One **new**, pure, read-only export is added:

- **`listCategory(wikiRoot, category) → item[] | null`.** `category` is one of the five
  §3.1 keys (`activities`/`concepts`/`sources`/`skills`/`sprints`); anything else → `null`.
  Each **item** is `{ ref, label, title, order }`:
  - `ref` — a wiki ref (the §15.2 `[[wikilink]]` shape, with `.md` omitted) that
    **`getDoc`/`status_item` resolve** — so every item is **clickable through to its doc**;
  - `label` — the item's **logical name** (the A→Z sort key);
  - `title` — the doc's first `# ` heading (`''` if none), HTML-escaped at render;
  - `order` — a **deterministic recency key** (see §17.2).
  - **The per-category rule** (so each value is reproducible by hand):

    | category | members (== the §3.1 count's domain) | `ref` | `label` | `order` |
    | --- | --- | --- | --- | --- |
    | `activities` | the §7.1 timeline entries | `activities/<id>` | `<id>` | `<id>` (timestamp) |
    | `concepts` | `*.md` directly in `wiki/concepts/` | `concepts/<stem>` | `<stem>` | `<stem>` |
    | `sources` | `*.md` directly in `wiki/sources/` | `sources/<stem>` | `<stem>` | `<stem>` |
    | `skills` | immediate subdirs of `wiki/skills/` with a `SKILL.md` (mirrors §3.1) | `skills/<name>` | `<name>` | `<name>` |
    | `sprints` | every `sprint.md` under `wiki/` (mirrors §3.1; real dirs only) | `<reldir>/sprint` | `<folder basename>` | `<folder basename>` (timestamp-prefixed) |
- **Deterministic canonical order.** `listCategory` returns its items sorted by `label`
  **ascending** — it does **not** depend on `readdir` order. Pure read-only: `node:fs`/
  `node:path` only, **no `Date`, no `Math.random`, no network, no write**; two calls on an
  unchanged wiki return byte-identical arrays.
- **The count↔list drift gate (the load-bearing new invariant).** `listCategory` enumerates
  **exactly** what `computeStats` (§3.1) counts, by an **independent code path**. Therefore,
  for every category: **`listCategory(wikiRoot, cat).length === computeStats(wikiRoot)[cat]`**.
  The smoke (§18) asserts this **and** `=== an independent shell re-count` — three ways — so a
  drift between the count and the list is **caught, not mirrored**. This is the §6 equivalence
  principle made *self-referential*: a second view of the same data must agree with the first.

### 17.2 `sortCategoryItems` — pure ordering (by name / by recency)

- **`sortCategoryItems(items, by) → item[]`** (a new pure export in `render-html.js`,
  browser-bundlable — **no `node:fs`**):
  - `by === 'name'` → a **copy** sorted by `label` **ascending** (A→Z).
  - `by === 'recency'` → a **copy** sorted by `order` **descending** (newest first), with
    `label` ascending as the tiebreak.
  - any other value → the input order (a copy), unchanged.
- **Guarantees.** Pure / deterministic (no clock/random); a **permutation** — it never adds
  or drops an item, so the sorted set equals the input set and `sorted.length ===
  items.length`. Two sorts of one input+mode are byte-identical.
- **The `order` key, honestly.** `order` is **content-derived**, never filesystem `mtime`
  (which is non-deterministic across checkouts and would break §6). For **activities** and
  **sprints** the name embeds a `YYYY-MM-DD-HHMMSS` timestamp, so `order` is a true recency
  key. For **concepts/sources/skills** there is **no content timestamp**, so `order` is the
  `label` — meaning *for those categories `by:'recency'` coincides with reverse-`name`*. This
  is **documented degradation**, not a hidden fudge: there is no honest content-derived
  recency for a timestamp-less page, and `mtime` is forbidden by the determinism guarantee.

### 17.3 The `status_category` tool

- **Name:** `status_category`. A **plain** tool (`server.registerTool`) — **no** `_meta.ui`
  (the category VIEW is rendered client-side into the shared §15.5 iframe via
  `renderCategoryHTML`, not as its own ext-apps App resource; only `status_dashboard`/
  `status_list` are App tools, §11.2).
- **Input:** `inputSchema = { category: <string> }` (`additionalProperties: false`).
- **Result on a valid category:**
  - `structuredContent`: `{ category, count, items }` where `items = listCategory(WIKI_ROOT,
    category)` (§17.1, canonical order) and `count === items.length`.
  - `content: [ { type: "text", text: <pretty-printed JSON of that object> } ]`.
  - `isError` absent/false. **Invariant:** `count === status_dashboard.<category>` (§17.1).
- **Unknown/invalid category** (or missing) → an in-band `isError` tool result (per MCP — not
  a protocol `-32601`). **Read-only**: the tool never writes.

### 17.4 The category renderer + clickable cards + sort/refresh controls

Added to `render-html.js` (pure, browser-bundlable; injected text HTML-escaped; output
deterministic; self-contained — no `url()`, no external resource):

- **Clickable cards (supersedes §15.1's `cardsHtml` markup).** Each of the five count cards
  becomes `<a class="card tone-<k>" href="/category/<k>" data-cat="<k>">…</a>`: the
  **relative `href`** drives `--http` navigation (§17.6), the **`data-cat`** drives the client
  drill-down (§17.5). The tones (§15.1) are unchanged. (A relative href adds **no**
  `http(s)://` to `GET /`, so §9's self-containment test is unaffected.)
- **`categoryBodyHTML(model)`** (model `{ category, sort, count, items }`) — the inner markup:
  a **header** (the category title + count + its §15.1 card tone + a **Back** affordance
  `data-back="1"` + a **Refresh** affordance `data-refresh="1"`), the **sort controls** (two
  controls `data-sort="name"` / `data-sort="recency"`, the active one marked, each also a
  plain `?sort=` link for `--http`), and a **table** of rows
  `<tr class="row" data-ref="<ref>">` (the `label` as a `data-ref` wikilink + the `title`),
  ordered by **`sortCategoryItems(items, sort)`** (the renderer is the single place that
  orders for display, so the client and `--http` agree).
- **`renderCategoryHTML(model)`** — the full self-contained `<!doctype html>` document
  (header + body + inline `<style>`), used as **both** the `--http /category` response **and**
  the **srcdoc** of the client App's single iframe (§17.5).

### 17.5 The interactive client App — back-stack `home↔category↔doc`, zero-refetch sort, refresh

The shared client runtime (`ui/client-runtime.js`, browser-only — **not** smoke-imported)
generalizes the §15.5 drill-down:

- **The back-stack becomes a stack of FRAMES** (was: refs). A frame is
  `{ kind:'category', category, sort, items }` **or** `{ kind:'doc', ref }`; `[]` = the home
  view. So the navigation is **home↔category↔doc** (and deeper: a `[[ref]]` inside a doc
  pushes another doc frame).
- **Card → category.** A delegated click on a home `[data-cat]` calls
  **`drillToCategory(category)`** = `app.callServerTool({ name:'status_category', arguments:{
  category } })` → render `renderCategoryHTML({ category, sort:'recency', count, items })`
  into the **one** reusable sandboxed iframe → push the category frame (**holding** the
  fetched `items`). Default sort is `recency` (newest first).
- **Item → doc.** A `[data-ref]` click inside the category iframe drills into the doc (the
  §15.5 `drillTo` path, `status_item { ref }`), pushing a doc frame.
- **Zero-refetch re-sort.** A `[data-sort]` click on a category page updates the **top
  frame's** `sort` and re-renders the iframe **from the HELD `items`** via
  `sortCategoryItems` — **no `callServerTool`, no refetch**.
- **Refresh.** A `[data-refresh]` click **re-pulls** the current view's live data and
  re-renders: home → re-fetch the model; category → re-`status_category`; doc → re-`status_item`.
- **Back.** `[data-back]` pops one frame and renders the new top (doc / category / home).
- Honest **"Connecting…/error"** states retained; the bundle carries **no baked-in data**
  (all fetched live through the session — the §13.4 inversion preserved).

### 17.6 The `--http /category/<cat>` route (server-rendered, sortable)

- **Route.** `GET /category/<cat>` (optionally `?sort=name|recency`) →
  `200 text/html; charset=utf-8` = `renderCategoryHTML({ category:<cat>, sort, count, items })`
  where `items = listCategory(WIKI_ROOT, <cat>)` and `sort` is the `?sort=` value (default
  `recency`; an unrecognized value falls back to canonical order, §17.2). An **unknown**
  category (`listCategory` → `null`) → **`404`**. `GET /` (with its now-clickable cards),
  `GET /doc/<ref>` (§15.6), and `GET /api/status` (§9) are **unchanged**.
- **Self-containment is by RESOURCE REFERENCE, not bare `http(s)://`** (as §15.6): the page
  contains **no** `<script src>`, **no** `<link href>`, **no** CSS `url(http…)` → it loads
  **no external resource**. A category list MAY carry `https://` text inside an escaped
  `title`, so the §9 "no `http(s)://`" test is the wrong test here. Determinism +
  HTML-escaping per §17.4. (`?sort=name` vs `?sort=recency` returns the **same item set in a
  different order** — proven in §18.)

### 17.7 Honest boundary (what this delta does and does not prove)

The smoke proves the **server side + the pure functions in node + the `--http` curl**:
`status_category` returns each category's `{ category, count, items }` with **`count ==
items.length == status_dashboard.<category> == an independent shell re-count`** (the drift
gate) and **every** item `ref` **resolves** (so it is genuinely clickable-through);
`sortCategoryItems` orders by name/recency, is **deterministic** + a **permutation**, and
name≠recency where a real `order` exists; `--http /category/<cat>?sort=` renders, is
self-contained by resource reference, 404s an unknown category, and a name↔recency switch
**reorders the same set**; the bundle is still a self-contained client App that now also
references `status_category` + the `data-cat`/`data-sort`/`data-refresh` runtime. It does
**NOT** prove that **Claude Desktop opens the App session, handles a card click, swaps the
iframe, re-sorts on a header click, or refreshes** — that needs a real host + browser,
neither in a `node` smoke. That is **user-verified** (rebuild + restart). This persists loop
#10/#11/#12's boundary: the bytes now carry a category-navigation + sort/refresh runtime, but
the host's actual click→render is still the human's part.

## 18. `verify_command` (loop-#13 — extends §5/§10/§12/§14/§16)

The `verify_command` is unchanged in form (`node test/smoke.mjs`, equivalently `npm run
smoke`; it still builds the bundles first). The smoke now also asserts — **all by
equivalence**, never a hard-coded number:

- **(a) `status_category` over real JSON-RPC — the count↔list drift gate.** For **each** of
  the five categories: `count === items.length === status_dashboard.<category> === an
  independent shell re-count` (three different code paths); **every** item `ref` resolves
  (round-trip `status_item { ref }` non-error / `getDoc` in node); a `tools/list` now carries
  **four** tools; `status_category` is a **plain** tool (no `_meta.ui`); an **unknown**
  category → `isError`.
- **(b) `sortCategoryItems` in node.** `name` = label ascending; `recency` = `order`
  descending; both a **permutation** of the input (same set, same length); **deterministic**
  (two sorts identical); `name` ≠ `recency` for `activities` (a real, differing `order`).
- **(c) `--http /category/<cat>?sort=` over real curl.** `GET /category/concepts` → `200`,
  renders a table, carries the `count`, **self-contained by resource reference** (no `<script
  src>`/`<link href>`/`url(http…)`); `GET /category/activities?sort=name` vs `?sort=recency` →
  **same ref set, different order**; `GET /category/<unknown>` → `404`; two requests
  byte-identical.
- **(d) Bundle.** Each `dist/<app>.html` still has exactly one inline `<script
  type="module">`, is self-contained by resource reference, and **now also references**
  `status_category` + the `data-cat`/`data-sort`/`data-refresh` runtime, carrying **no**
  baked-in id.
- **(e) Regression.** Every §5/§6/§10/§12/§14/§16 assertion still passes.

`smoke PASS N/N`, two numbers equal, exit `0`. The reported `N` is the literal assertion
count — never fabricated. The **honest boundary** (§17.7) stands: the server side + the pure
functions in node + the `--http` curl are proven; the host's actual click/sort/refresh is
user-verified.

---

# Loop-#14 delta — three inline-SVG charts of the wiki's distributions

_Added **spec-first**: this section is committed **before** the code that satisfies it
(provable from `git log`). Loops #8–#13 presented the wiki's numbers as a flat row of count
**cards** + a timeline — totals, no sense of **distribution**. This delta turns those flat
counts into **three hand-rolled, inline-SVG charts** (zero chart library, CSP-safe inline
SVG/CSS only) of the underlying distributions, and adds the **read-only aggregates** that feed
them. It is **READ-ONLY** (editing is the next loop). The **data layer stays pure** (§4): the
data-access functions (`computeStats`/`listActivities`/`readActivity`/`buildModel`/`getDoc`/
`resolveDoc`/`listCategory`) are **unchanged** except `buildModel`, whose `stats` is rewired to
the new `computeDashboard`; the three new aggregates are pure (derive op/day from
`listActivities` — the single source the timeline already uses — and status from the sprint
files); the chart numbers are **the aggregates** (never fabricated); the colors are a
**deterministic function of the data** (status→a fixed map, op→`OP_COLORS`). So §6's
equivalence principle applies to every new surface, with the count↔list drift gate (§17.1)
**generalized to a Σ-drift gate in three shapes**._

## 19. Three inline-SVG charts + the read-only aggregates

### 19.1 The data layer — three aggregates + `computeDashboard` (the Σ drift gate, three shapes)

The data-access functions are **unchanged** (except `buildModel`, §19.3). **Three new**, pure,
read-only exports are added, each a **partition of a count the product already derives**:

- **`sprintStatusCounts(wikiRoot) → [{ status, count }]`.** Walks **every** `sprint.md` under
  `wiki/` (the same domain `countSprints`/§3.1 `sprints` counts — real dirs only). A sprint is
  classified **in-progress** iff its content has **≥1 unchecked checkbox** — a line matching
  `^\s*- \[ \]` (anchored at line start, leading whitespace allowed, so an inline `- [ ]` in
  prose is **not** matched) — **else done** (including the degenerate no-checkbox case). The
  result is the **fixed-order** array `[{status:'done', count:D}, {status:'in-progress',
  count:P}]` (a 0-count status is still listed, so the shape is stable). **Σ count == D+P ==
  `computeStats(wikiRoot).sprints`** (shape 1: a scalar-count partition).
- **`activitiesByDay(wikiRoot) → [{ date, count }]`.** Groups `listActivities(wikiRoot)` by its
  `date` field (the leading `YYYY-MM-DD`), **sorted by `date` ascending** (chronological). **Σ
  count == `listActivities.length` == `computeStats.activities`** (shape 2: a list-by-day
  partition).
- **`opCounts(wikiRoot) → [{ op, count }]`.** Groups `listActivities(wikiRoot)` by **`opOf(slug)`**
  = the first `-`-segment of the activity `slug` (the **same** derivation the renderer's per-row
  chip uses — both are `slug.split('-')[0]`; the data `slug` has a single source, `listActivities`).
  **Sorted by `count` descending, then `op` ascending** (a deterministic tiebreak; biggest bar
  first, good for the hbars). **Σ count == `computeStats.activities`** (shape 3: a list-by-op
  partition).
- **`computeDashboard(wikiRoot) → { activities, concepts, sources, skills, sprints, charts }`** —
  `{ ...computeStats(wikiRoot), charts: { sprintStatus: sprintStatusCounts(wikiRoot),
  activitiesByDay: activitiesByDay(wikiRoot), opCounts: opCounts(wikiRoot) } }`. It **layers on**
  the existing functions and is the **single source** for the status/op chart data. The five
  counts stay at the **top level** (so every §3.1/§7.1 invariant and every prior assertion holds
  unchanged); the aggregates live under `charts`.
- **Pure / deterministic.** `node:fs`/`node:path` only — **no `Date`, no `Math.random`, no
  network, no write**. Each aggregate is sorted into a canonical order, so two calls on an
  unchanged wiki return **byte-identical** arrays.
- **The Σ drift gate, in three shapes (the load-bearing new invariant).** Each aggregate
  enumerates a partition of a count `computeStats` already derives, by an **independent code
  path**. Therefore: **`Σ sprintStatusCounts == sprints`**, **`Σ activitiesByDay == activities`**,
  **`Σ opCounts == activities`**. The smoke (§20) asserts each Σ-equivalence **and** each
  aggregate `== an independent shell re-count` (grep/sed/uniq) **and** that the **numbers the
  charts render** equal those aggregates — so a chart cannot display a fabricated number. This is
  the §17.1 count↔list drift gate **generalized**: a count and a Σ-reducible aggregate of it must
  agree, in three shapes, and stay correct as the wiki grows (including this loop's own writes —
  the sprint-status donut tracks the loop's own sprint flipping in-progress→done as its checkpoint
  completes).

### 19.2 The chart renderers (`donutSvg` / `sparklineSvg` / `hbarsSvg`) — pure, CSP-safe

Three **new** pure renderers in `render-html.js` (browser-bundlable — **no `node:fs`/`Date`/
`Math.random`/network**; injected text HTML-escaped; **deterministic**; **self-contained** — the
`<svg>` carries **no `xmlns`** [an inline SVG in an HTML document needs none], so the output holds
**no `http(s)://` literal**, and uses **no** `<script src>`/`<link href>`/`url(http…)`):

- **`donutSvg(segments, opts) → HTML`.** `segments = [{ label, value, color }]`. A background ring
  + one **`stroke-dasharray`** arc per **non-zero** segment (colored by `color`, a presentation
  attribute — CSP-safe) + a **center total** (`Σ value`) + a **legend** (swatch + label + value).
  **Graceful degradation:** `total == 0` → the background ring + a `0` total (no division by zero);
  **exactly one non-zero segment → a full ring** (a single arc spanning the whole circle, **never a
  NaN**).
- **`sparklineSvg(points, opts) → HTML`.** `points = [{ label, value }]`. A `<polyline>` of the
  values scaled to the SVG box + a filled **area** under it + a **dot** per point. **Graceful
  degradation:** 0 points → an honest placeholder (no crash); **1 point → a single dot** (no line);
  `max == 0` → a flat baseline (no division by zero).
- **`hbarsSvg(items, opts) → HTML`.** `items = [{ label, value, color }]`. One **horizontal bar**
  per item, width ∝ `value / max`, `fill` = the item's `color` (**reused from `OP_COLORS`**), +
  the label + the value. **Graceful degradation:** 0 items → a placeholder; `max == 0` → zero-width
  bars with labels (no crash).
- **`chartsHtml(charts) → HTML`.** A `.charts` section of three titled chart cards: maps
  `charts.sprintStatus`→donut segments (a fixed `STATUS_COLORS` map: done / in-progress),
  `charts.activitiesByDay`→sparkline points, `charts.opCounts`→hbars items (op→`OP_COLORS`, with the
  `OP_FALLBACK` hue for an unknown op). Returns `''` when `charts` is falsy (graceful — a crafted
  model without charts renders no chart section, no crash). Chart markup uses **distinct** classes
  (never the `chip` class, which the multi-color smoke counts).

The chart CSS is added to `STYLE_CSS` (still self-contained — system fonts, no `url()`, no external;
keeps `grid-template-columns` + `#0f1115`). Colors that vary per datum are **presentation attributes**
(`fill`/`stroke`), not the `style` attribute — CSP-safe.

### 19.3 The extended `status_dashboard` payload (+ `dashboardBodyHTML` + `--http`)

- **`status_dashboard`** now returns **`computeDashboard(WIKI_ROOT)`**: `structuredContent` =
  `{ activities, concepts, sources, skills, sprints, charts }` (the five counts **unchanged at top
  level** + the `charts` object), `content[0].text` = its pretty-printed JSON. Every §3/§4 guarantee
  holds (deterministic, read-only, content==structuredContent, two calls byte-identical). It stays a
  **plain count tool** with a UI (§11.2) — **no new tool** (still **4**: `status_dashboard`,
  `status_list`, `status_item`, `status_category`).
- **`dashboardBodyHTML(model)`** renders `chartsHtml(model.stats.charts)` (after the refresh toolbar,
  before the count cards), so the home view shows the three charts above the (still-clickable, #13)
  navigation cards + the timeline. The **client App (`ui/`) is unchanged**: its `fetchModel` already
  sets `model.stats = status_dashboard.structuredContent` (now carrying `charts`) and passes the
  model to `dashboardBodyHTML` — so the charts flow through with **zero `ui/` edits** (`git diff`
  proves `ui/` byte-identical).
- **`buildModel(wikiRoot)`** is rewired so its `stats` is `computeDashboard(wikiRoot)` (was
  `computeStats`). Consequently the **`--http GET /`** view (`renderDashboardHTML(buildModel)`) and
  **`/api/status`** (the JSON model) both carry the charts. `GET /` stays **self-contained** by the
  §9 strict test (no `http(s)://` — the chart SVGs carry no xmlns/URL); `/api/status.stats ==
  status_dashboard` output. `GET /category`/`/doc` (§17.6/§15.6) are **unchanged**.

### 19.4 Honest boundary (what this delta does and does not prove)

The smoke proves the **server side + the pure functions/renderers in node + the `--http` curl**:
the three aggregates' **Σ == their counts (three ways)** and each **== a shell re-count**; the chart
renderers produce the right SVG markup carrying the **real** aggregate numbers (donut total == Σ
segments; hbar values == `opCounts`), render **deterministically**, **HTML-escape** injected text,
are **self-contained**, and **degrade gracefully** (1-segment donut / 1-point sparkline / empty input
→ no throw, no NaN); `dashboardBodyHTML` + `--http GET /` carry the three charts and stay
self-contained; the bundle is **unchanged in shape**. It does **NOT** prove that **Claude Desktop
opens the App session and paints the charts** — that needs a real host + browser, neither in a `node`
smoke. That is **user-verified** (rebuild + restart). This persists loop #10–#13's boundary one
notch: the bytes now carry chart markup, but the host's actual render is still the human's part.

## 20. `verify_command` (loop-#14 — extends §5/§10/§12/§14/§16/§18)

The `verify_command` is unchanged in form (`node test/smoke.mjs`, equivalently `npm run smoke`; it
still builds the bundles first). The smoke now also asserts — **all by equivalence**, never a
hard-coded number:

- **(a) The three Σ drift gates over real JSON-RPC.** `status_dashboard.structuredContent.charts`
  carries `sprintStatus`/`activitiesByDay`/`opCounts`; for each:
  - `Σ sprintStatus.count == sc.sprints == an independent shell sprint count`, and **done** /
    **in-progress** each `== a shell re-count` (grep the unchecked-checkbox pattern per `sprint.md`);
  - `Σ activitiesByDay.count == sc.activities == shell`, and the per-day counts `== ls|sed|sort|uniq -c`;
  - `Σ opCounts.count == sc.activities == shell`, and the per-op counts `== the shell op extraction`.
- **(b) The chart renderers in node.** `donutSvg`/`sparklineSvg`/`hbarsSvg`: each emits `<svg`; the
  donut has a `stroke-dasharray` arc + a center **total that == Σ segments**; the hbars carry the
  **`opCounts` values** with the op colors; the sparkline has a `<polyline>` + dots == the number of
  days. **Graceful degradation:** a **1-segment** donut → a full ring (no NaN, no throw); a
  **1-point** sparkline → a dot, no line; **empty** input to each → an honest placeholder, **no
  throw**. Injected `<&">` text is **HTML-escaped**; two renders are **byte-identical**;
  self-contained (no `<script src>`/`<link href>`/`url(http…)`/`http(s)://`).
- **(c) The live charts are rendered with real numbers.** `dashboardBodyHTML(buildModel)` carries the
  three charts and the **donut total == sc.sprints**, the **hbar values sum == sc.activities**; the
  `--http GET /` body (real curl) carries the three charts and stays self-contained by the §9 strict
  test; `/api/status.stats == status_dashboard` output (now including `charts`).
- **(d) Regression.** Every §5/§6/§10/§12/§14/§16/§18 assertion still passes — the five counts at top
  level == the shell re-count; the #13 count↔list drift gate (4 tools, each category) unchanged; the
  bundle still a self-contained client App referencing its tools + runtime; `ui/` untouched.

`smoke PASS N/N`, two numbers equal, exit `0`. The reported `N` is the literal assertion count —
never fabricated. The **honest boundary** (§19.4) stands: the server side + the pure
functions/renderers in node + the `--http` curl are proven; the host's actual paint of the charts is
user-verified.

---

# Loop-#15 delta — the gated editor: the first WRITE (m1 PARITY)

_Added **spec-first**: this section is committed **before** the code that satisfies it
(provable from `git log`). Loops #8–#14 were **all read-only** — a pure data layer over
the wiki files, proven by an equivalence smoke (`tool output == an independent re-count`).
This delta adds the product's **first WRITE**: an in-viewer **"Edit"** affordance that
saves a markdown + mermaid body back to a wiki page. A write has **no equivalence twin**,
so — exactly as [[skills/build-mcp-tool]]'s "When to use" requires — the verification is
**adapted**: the read-only smoke is kept as **regression**, and the WRITE is proven by a
**DENY-BY-DEFAULT gate** whose **negatives are measured** + a **lossless round-trip**
against a **temp fixture wiki**. The read-only data layer (`wiki-stats.js`, §3.1/§4) is
**unchanged**; the writer is **isolated** in a new `src/save.js`. This reaches **m1
PARITY**: the same surface that *shows* the wiki can now *edit* it, behind the gate._

## 21. The gated editor

### 21.1 The `status_page_save` tool + the deny-by-default gate family

- **Name:** `status_page_save`. A **plain** tool (`server.registerTool`) — **no** `_meta.ui`
  (the editor is rendered client-side into the existing viewer, §21.3). It is the **only**
  tool in the product that writes; every other tool stays read-only.
- **Input:** `inputSchema = { ref: <string>, body: <string>, baseSha256: <string>,
  commit?: <boolean> }` (`additionalProperties: false`). `ref` is a wiki ref (the
  `[[wikilink]]` shape, `.md` omitted) of an **existing** page; `body` is the new markdown
  **body** (frontmatter, if any, is ignored — G3); `baseSha256` is the sha256 the client read
  (G4); `commit` (default `false`) requests a real git commit (G6).
- **Result on a successful save:**
  - `structuredContent`: `{ ref, path, bytes, sha256, committed }` where `path` is the
    wiki-relative POSIX path, `bytes = Buffer.byteLength(newContent)`, `sha256` the digest of
    the **new** content, `committed` whether a git commit ran.
  - `content: [ { type: "text", text: <pretty-printed JSON of that object> } ]`.
  - `isError` absent/false.
- **Any gate rejection** → an in-band `isError` tool result naming the reason
  (`conflict` / `not found` / `outside wiki`), per MCP — **not** a protocol error. The file is
  **not** written on any rejection.

**The DENY-BY-DEFAULT gate (each guard is smoke-tested NEGATIVELY, §22):**

| guard | rule |
| --- | --- |
| **G1 — registration gate** | The tool is registered **only** when `process.env.ALLOW_WRITE === '1'` **AND** the transport is **stdio** (the `--http` mode never builds the MCP server, so it is inherently writer-free). Otherwise the tool is **absent** from `tools/list` — **read-only is the default**. |
| **G2 — realpath confine** | The `ref` is resolved by the read-only `resolveDoc` (charset allowlist, no `..`, contained in `wiki/`) to an **existing** file; the resolved path is then passed through **`fs.realpathSync`** and its real path must start with the wiki's **own** `realpathSync` + `path.sep`. A **symlink** whose target escapes the wiki is therefore rejected (the link path passes the string check but its real path does not). Unknown / traversal / outside ⇒ reject. |
| **G3 — frontmatter server-authoritative** | The new content is `composeContent(splitFrontmatter(current).frontmatter, body)`: the **on-disk** frontmatter (the leading `---…---` block, if any) is **re-attached**, and **any frontmatter the client supplied is stripped and discarded**. A client cannot forge, add, or remove a page's metadata. |
| **G4 — sha256 optimistic concurrency** | The current file is hashed (`sha256`); if `baseSha256 !== currentSha` the save is rejected as a **conflict** (someone changed the file since the client read it). The empty/absent base never matches a real file, so a probe with a bogus base is always a conflict (this powers the `canWrite` probe, §21.3). |
| **G6 — explicit-pathspec git + audit** | Every save appends a line to an **append-only audit log** (gitignored; `AUDIT_LOG` env, default `<service>/m1-write-audit.log`). On `commit:true` the writer runs **`git add -- <rel>`** (an **explicit pathspec** — **never** `git add -A`, which could stage unrelated junk / a vault) then **`git commit -m <msg>`** from the repo root. The args are built by the pure `buildGitAddArgs`/`buildGitCommitArgs` so they are reproducible by hand and unit-testable. |

(The family is numbered G1·G2·G3·G4·G6 to mirror the parity run; **G5 is a reserved slot**
— input-shape validation, folded into G2/G3 here.)

### 21.2 The pure writer helpers (`src/save.js`, unit-testable)

`src/save.js` is the **sole writer**. Its helpers are **pure** (no side effects) so the
smoke can unit-test the dangerous parts (the git args) without running git:

- **`sha256(str) → hex`** — `node:crypto` `createHash('sha256')` over the UTF-8 string.
- **`splitFrontmatter(content) → { frontmatter, body }`** — if `content` begins with a `---`
  line, `frontmatter` is the leading block through the next `---` line **plus** its trailing
  newline (delimiters included), and `body` is the remainder; else `frontmatter = ''` and
  `body = content`. Pure.
- **`composeContent(onDiskFrontmatter, clientBody) → string`** — strip any frontmatter from
  `clientBody` (`splitFrontmatter(clientBody).body`), then `onDiskFrontmatter + thatBody`.
  This is G3 made concrete: the server's frontmatter always wins.
- **`buildGitAddArgs(rel) → ['add', '--', rel]`** — an **explicit pathspec**, never `-A`.
- **`buildGitCommitArgs(message) → ['commit', '-m', message]`**.
- **`buildAuditEntry({ ts, ref, path, shaBefore, shaAfter, bytes, commit, committed }) →
  string`** — a single append-only JSON line (pure given `ts`; the actual append passes the
  real `ts` from `new Date().toISOString()` — the **only** clock use, and it lives in the
  side-effecting writer, **not** the read-only layer).
- **`savePage({ wikiRoot, ref, body, baseSha256, commit }) → { ok:true, ref, path, bytes,
  sha256, committed } | { ok:false, error }`** — the gated writer: G2 (resolve + `realpathSync`
  confine) → G4 (sha conflict) → G3 (`composeContent`) → `fs.writeFileSync` → audit append →
  G6 (explicit-pathspec git on `commit:true`). Read-only `wiki-stats.js` is **not** imported
  for writing — only its pure `resolveDoc` is reused for the confine.

### 21.3 The client editor (browser-only, user-verified)

The shared client runtime (`ui/client-runtime.js`, browser-only — **not** smoke-imported)
gains an in-place editor on a drilled-down doc:

- **`canWrite` probe.** The tool's **presence** in `tools/list` is the signal; the spec's
  framing of "a save that would be rejected proves writability" is exercised by issuing a save
  with a **bogus `baseSha256`** — a **conflict** `isError` (G4) confirms the tool is wired and
  reachable, vs an **unknown-tool** error when the gate is closed. The **✎ Edit** affordance
  is shown on a doc **only when** writable.
- **In-place textarea + Save/Cancel.** Clicking ✎ replaces the rendered doc with a
  `<textarea>` of the raw markdown body.
- **Debounced live preview.** Textarea changes are debounced (~250ms) and re-rendered with the
  hand-rolled `md-render` (mermaid via `mermaid-svg`) — **no** server round-trip.
- **Dirty guard.** If the body differs from the loaded body, Cancel / Back / navigation
  **warns** before discarding.
- **Reload-after-save.** Save calls `status_page_save({ ref, body, baseSha256 })`; on success
  the doc is **re-fetched** (fresh content + fresh sha) and the rendered view restored; on a
  conflict `isError` the message is surfaced. The bundle carries **no** baked-in data (fetched
  live — the §13.4 inversion preserved).

### 21.4 Honest boundary (what this delta does and does not prove)

The smoke proves the **server-side gate** against a **temp fixture wiki** (`fs.mkdtempSync`):
the write tool is **absent** without `ALLOW_WRITE=1` (G1); with it, a save **confines** the
path (`realpathSync` — incl. rejecting a symlink-escape, G2), **re-attaches** the on-disk
frontmatter (G3), rejects a **sha conflict** (G4), and **round-trips losslessly** (the file
byte-identical, the returned sha a re-hash). It does **NOT** assert a real **`commit:true`**
git write live — that would mutate this repo — so the **git arg builders**
(`buildGitAddArgs`/`buildGitCommitArgs`, `add -- <rel>` **never** `-A`) **and** the
audit-entry formatter are **unit-tested** instead, and the audit-append is asserted on a save.
And whether **Claude Desktop actually renders the editor and saves** requires the user to set
`"env":{"ALLOW_WRITE":"1"}`, rebuild, and restart — **user-verified**, like every prior
host-render boundary (#10–#14). The read-only surfaces (the 4 prior tools, `--http`) are
**unchanged** and their equivalence smoke survives as **regression**.

## 22. `verify_command` (loop-#15 — extends §5/§10/§12/§14/§16/§18/§20)

The `verify_command` is unchanged in form (`node test/smoke.mjs`, equivalently `npm run
smoke`; it still builds the bundles first). The smoke now also builds a **temp fixture wiki**
(a page **with** frontmatter, a page **without**, a **symlink** escaping the fixture) and
asserts the gate — **writes never touch the real wiki or this repo**:

- **(a) G1 OFF.** Server spawned on the fixture with **no** `ALLOW_WRITE`: `tools/list` has the
  **4** read tools, **no** `status_page_save` (read-only default).
- **(b) G1 ON.** Spawned with `ALLOW_WRITE=1`: `tools/list` has **5** tools incl.
  `status_page_save` (a **plain** tool, no `_meta.ui`).
- **(c) G4 conflict.** Save with a **wrong** `baseSha256` ⇒ `isError`; the file is **unchanged**
  (byte-identical).
- **(d) G2 path.** An **unknown** ref, a **traversal** ref (`a/../../CLAUDE`), and the
  **symlink-escape** ref ⇒ each `isError`; the escape target is untouched.
- **(e) G3 authority.** Save a page **with** frontmatter, supplying a body that carries
  **forged** frontmatter (`---\nname: HACKED\n---\n# New`) + the correct sha ⇒ success, but the
  on-disk frontmatter is **re-attached** and the forgery is **absent**.
- **(f) lossless round-trip.** Save a page's **own** body back with its correct sha ⇒ success;
  the file is **byte-identical**; the returned `sha256` matches a re-hash.
- **(g) concurrency follow-through.** A real edit ⇒ a **new** sha; re-saving with the **old**
  sha now ⇒ conflict; with the **new** sha ⇒ success.
- **(h) unit-test git/audit.** `buildGitAddArgs(rel)` deep-equals `['add','--',rel]` (never
  `-A`); `buildGitCommitArgs(msg)` = `['commit','-m',msg]`; `buildAuditEntry` is a pure JSON
  line; the **audit log** got an appended line after a save. (A real `commit:true` git write is
  **not** asserted live — §21.4.)
- **(i) regression.** Every §5/§6/§10/§12/§14/§16/§18/§20 assertion still passes against the
  **real** wiki, and the real wiki is **byte-identical** after the smoke.

`smoke PASS N/N`, two numbers equal, exit `0`. The reported `N` is the literal assertion
count — never fabricated. The **honest boundary** (§21.4) stands: the server-side gate +
the lossless round-trip + the unit-tested git/audit are proven against a temp fixture; a
real commit and the host editor are unit-tested / user-verified respectively.
