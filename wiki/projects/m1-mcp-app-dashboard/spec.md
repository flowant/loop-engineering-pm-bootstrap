# Spec — `status_dashboard` (m1)

_Project: [[projects/m1-mcp-app-dashboard/README]]. The **contract**, written
**before** the code (schema §9 spec-first). The build
([[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]])
and its smoke test must satisfy exactly what this file says. Code lives at
`services/m1-mcp-app-dashboard/` — outside the wiki._

## 1. Product

A **local stdio MCP server** over a **pure, read-only data layer over the wiki files**
— no LLM, no clock, no random, no side effects. It exposes **three tools** and a
**local browser view**:

| surface | what it gives you |
| --- | --- |
| `status_dashboard` (§3) | deterministic **counts** about THIS wiki |
| `status_list` (§7) | the **activity timeline** as a list (`id`/`date`/`time`/`slug`/`title`) |
| `status_item` (§8) | **opens one activity** by `id` (path-confined raw markdown) |
| `--http` view (§9) | a **fully self-contained** inline-HTML dashboard to eyeball in a browser |

> **History.** §1–§6 are the loop-#8 m1 contract (one tool, counts). §7–§10 are the
> **loop-#9 delta** — two more read-only tools + the `--http` view. §11–§12 are the
> **loop-#10 delta** — the **ext-apps MCP App surface** (the two App tools' UI metadata +
> the two `ui://` resources, served from the live wiki, so a host can render the
> dashboard). Each delta is added spec-first (committed **before** the code that satisfies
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
