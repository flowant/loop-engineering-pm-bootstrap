# T4 [smoke] — assert the ext-apps App contract over real JSON-RPC

**Op:** build (deterministic verification, schema §9). **Status:** done.

Extend `services/m1-mcp-app-dashboard/test/smoke.mjs`. Keep every loop-#8/#9 assertion
(the three tools by equivalence + the `--http` curl checks) as **regression**; add the
App-surface assertions, **all by equivalence** (never a hard-coded number).

## Add (over the SDK server, spawned, real JSON-RPC on stdio)

- **App tool metadata:** `status_dashboard` and `status_list` carry
  `_meta.ui.resourceUri === ui://m1-dashboard/<name>.html` (and the normalized
  `_meta["ui/resourceUri"]`); `status_item` has **no** `_meta.ui`.
- **`resources/list`** includes both `ui://` resources with MIME `text/html;profile=mcp-app`.
- **`resources/read`** of each → `contents[0].mimeType` is the mcp-app MIME; `text` is
  **self-contained** (no `http(s)://` / `<script src` / `<link `) and carries the **live**
  timeline count + a real activity id; two reads are **byte-identical** (deterministic).
- **Cross-surface equivalence:** the dashboard resource `text` is **byte-identical** to
  the `--http` `GET /` body (same pure renderer over the same wiki).
- **Negative:** `resources/read` of an unknown `ui://` uri → JSON-RPC error `-32602`;
  (regression) unknown tool → `isError`, unknown method → `-32601`.

## Verification

- [x] The smoke **spawns the real SDK server** and speaks **real JSON-RPC** (not an
  in-process call). → PASS.
- [x] Every asserted count is checked **== an independent re-count** (shell / curl); no
  number is hard-coded. → PASS.
- [x] Prints **`smoke PASS N/N`** with the two numbers equal, exit `0`; `N` is the
  literal program output. → PASS (final count recorded in the sprint Log/Result).
