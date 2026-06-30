# T5 [smoke] — extend the deterministic smoke over the chart surfaces

**Op:** build. **After T4. The verification gate.**

## Do

Extend `test/smoke.mjs` (all by **equivalence**, never a hard-coded number; ground truth
recomputed by shell, a different code path):

- **(a) The three Σ drift gates over real JSON-RPC.** `status_dashboard.structuredContent`
  carries `charts`; for each aggregate: `Σ count == the corresponding scalar/list count ==
  an independent shell re-count` —
  - `Σ charts.sprintStatus == sc.sprints == shell sprint count`, and done/in-progress each
    match a shell re-count (grep unchecked checkbox);
  - `Σ charts.activitiesByDay == sc.activities == shell`, per-day counts match `sed|uniq -c`;
  - `Σ charts.opCounts == sc.activities == shell`, per-op counts match the shell op extraction.
- **(b) The chart renderers in node.** `donutSvg`/`sparklineSvg`/`hbarsSvg`: right markup
  (`<svg`, `stroke-dasharray`, `<polyline>`, bars); the **real numbers** rendered (the
  donut center total == Σ segments; the hbar values == opCounts); **graceful degradation**
  (1-segment donut, 1-point sparkline, empty input → no throw, no NaN); HTML-escaped;
  deterministic; self-contained.
- **(c) `dashboardBodyHTML` + `--http GET /` carry the three charts** and stay
  self-contained (no `http(s)://`); `/api/status.stats == status_dashboard` output.
- **(d) Regression.** Every prior assertion (§5/§6/§10/§12/§14/§16/§18) still passes; the
  #13 count↔list drift gate unchanged; the bundle shape unchanged; `ui/` untouched.

Run the `verify_command` (`node test/smoke.mjs`); **report the literal `smoke PASS N/N`**.

## Verify (PASS/FAIL)

- [ ] The smoke spawns the real server / speaks real JSON-RPC + curl; no hard-coded number.
- [ ] The three Σ drift gates assert == the count == a shell re-count (three shapes).
- [ ] The chart numbers asserted == the aggregates (zero faked chart numbers).
- [ ] Graceful degradation asserted (1-seg / 1-pt / empty → no crash).
- [ ] `smoke PASS N/N`, two numbers equal, exit 0 — the literal program output.
