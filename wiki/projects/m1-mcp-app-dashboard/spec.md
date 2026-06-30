# Spec — `status_dashboard` (m1)

_Project: [[projects/m1-mcp-app-dashboard/README]]. The **contract**, written
**before** the code (schema §9 spec-first). The build
([[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]])
and its smoke test must satisfy exactly what this file says. Code lives at
`services/m1-mcp-app-dashboard/` — outside the wiki._

## 1. Product

A **local stdio MCP server** exposing one tool, **`status_dashboard`**, that returns
**deterministic counts about THIS wiki**. It is a **pure, read-only data layer over
the wiki files** — no LLM, no network, no side effects.

## 2. Transport & protocol

- **Transport:** stdio. The server reads **newline-delimited JSON-RPC 2.0** messages
  from `stdin` and writes newline-delimited JSON-RPC responses to `stdout`. One JSON
  object per line; no embedded newlines; no `Content-Length` framing.
- **Methods implemented:**
  - `initialize` → `{ protocolVersion, capabilities: { tools: {} }, serverInfo: { name, version } }`.
  - `notifications/initialized` → **no response** (it is a notification; has no `id`).
  - `tools/list` → `{ tools: [ <status_dashboard descriptor> ] }`.
  - `tools/call` → see §3.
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
with status **0**. (Equivalently `npm run smoke`.)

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
