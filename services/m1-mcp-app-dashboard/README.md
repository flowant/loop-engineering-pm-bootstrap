# services/m1-mcp-app-dashboard

The **code** for the `m1-mcp-app-dashboard` project — a minimal local **stdio MCP
server** exposing one tool, `status_dashboard`, that returns deterministic counts
about the LLM wiki in this repo. Pure, read-only data layer; **no dependencies, no
LLM**.

This is the code tree; it lives **outside** the wiki by design (schema §9). The
project's wiki artifacts (overview, the authoritative spec, the build sprint) live
at `wiki/projects/m1-mcp-app-dashboard/` — see its `README.md` and **`spec.md`** (the
contract this code is built to).

## Layout

```
services/m1-mcp-app-dashboard/
├── package.json        # "type":"module", no dependencies; scripts: start, smoke
├── src/
│   ├── wiki-stats.js   # pure read-only data layer — computeStats(wikiRoot)
│   └── server.js       # stdio JSON-RPC 2.0 MCP server wrapping the data layer
└── test/
    └── smoke.mjs       # spawns the server, speaks real JSON-RPC, asserts vs an
                        # independent re-count; prints `smoke PASS N/N`
```

## Run

```sh
# Start the server (reads JSON-RPC from stdin, writes to stdout):
node src/server.js

# Run the smoke test (the spec's verify_command):
node test/smoke.mjs      # or: npm run smoke
```

The wiki root defaults to `../../../wiki` (the repo's wiki). Override with the
`WIKI_ROOT` environment variable to point at a different wiki.

## The tool

`status_dashboard` takes no input and returns the counts both as a JSON `content`
text block and as `structuredContent`:

```json
{ "activities": 8, "concepts": 7, "sources": 3, "skills": 3, "sprints": 8 }
```

(Numbers are whatever the wiki currently holds — the value is computed live from the
files, never hard-coded. The exact counting rule per key is in `spec.md` §3.1.)
