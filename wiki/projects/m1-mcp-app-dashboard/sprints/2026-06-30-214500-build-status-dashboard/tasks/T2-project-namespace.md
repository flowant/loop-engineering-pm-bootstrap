# T2 — Create the first per-project namespace + register it in the spine

_Task of [[projects/m1-mcp-app-dashboard/sprints/2026-06-30-214500-build-status-dashboard/sprint]]
(loop #8). Op: **project**. Commit 2._

## Objective

Bring the first project, `m1-mcp-app-dashboard`, into existence as a wiki namespace
(schema §5 / MANUAL §2.3) and make it discoverable from the spine.

## Procedure

1. Create `wiki/projects/m1-mcp-app-dashboard/README.md` — the project overview:
   what the product is (a local **stdio MCP server** exposing `status_dashboard`,
   a read-only data layer over THIS wiki), where its **code** lives
   (`services/m1-mcp-app-dashboard/`, outside the wiki) vs its **wiki artifacts**
   (this namespace: README, [[projects/m1-mcp-app-dashboard/spec|spec]], sprints),
   the isolation rule (§5: no cross-project imports), and a status line (m1 scope).
2. Create the §5 namespace skeleton: `{skills,concepts,sources}/` (the `sprints/`
   folder already exists — this loop's sprint lives in it). Keep empty subfolders
   tracked with a `.gitkeep` (VCS does not track empty dirs).
3. Register the project in [[index]] — replace the `(none yet)` line under **Projects**
   with `[[projects/m1-mcp-app-dashboard/README]]` + a one-line summary.

## Output

`wiki/projects/m1-mcp-app-dashboard/` exists with `README.md` +
`{skills,concepts,sources,sprints}/`; [[index]] Projects section lists it.

## Verification (PASS/FAIL)

- [ ] `README.md` present; states code↔wiki split + isolation rule + product summary.
- [ ] `{skills,concepts,sources,sprints}/` all present (empty ones have `.gitkeep`).
- [ ] [[index]] Projects no longer says `(none yet)`; links the project README. → else FAIL.
