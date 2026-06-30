# T4 [build: server + bundles] — extend the payload, --http charts, rebuild bundles

**Op:** build. **After T3.**

## Do

- `src/server.js`: `status_dashboard` returns `computeDashboard(WIKI_ROOT)` (5 counts +
  `charts`) instead of `computeStats`. `--http GET /` (via the rewired `buildModel`) +
  `/api/status` now carry the charts. Still **4 tools**; the #13 `status_category` + the
  `/category` + `/doc` routes **unchanged**.
- Bump versions `0.6.0` → `0.7.0` in `package.json` + `server.js` `SERVER_VERSION`
  (and `package.json` description if it lists surfaces). **Leave `ui/` untouched** — the
  charts render through the shared `render-html.js` the client App already imports, so the
  client App is byte-identical (the App version strings stay 0.6.0 deliberately; `git diff`
  proves `ui/` unchanged).
- Rebuild the bundles (`npm run build`); update `README.md` (the charts; loops #10–#14).

## Verify (PASS/FAIL)

- [ ] `tools/list` still has exactly 4 tools; `status_dashboard.structuredContent` carries
      the 5 counts at top level + a `charts` key; the #13 drift gate still holds.
- [ ] `--http GET /` renders the three charts and is **self-contained** (no `http(s)://`,
      no `<script src>`, no `<link>`); `/api/status` `stats == status_dashboard` output.
- [ ] `git diff` shows **zero** changes under `ui/`.
- [ ] Bundles rebuilt (the smoke rebuilds them too; `dist/` stays gitignored).
