# T1 — spec-first 갱신 (Run 전)

> sprint [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/sprint]] · checkpoint C1.

## 목표
빌드 Run **전에** spec.md 를 sprint #9 범위(3 도구 + 로컬 HTTP 뷰)로 갱신 — 데이터 계약·게이트·smoke·verify 명문화.

## 한 것
- [[projects/m1-mcp-app-dashboard/spec]] 갱신: §3 데이터레이어에 `listActivities`(op별 그룹)·`getActivity`(drill-down) 계약 추가,
  §1/§2 에 3 도구 + `render.js` + `--http` 뷰, §4 게이트를 3 도구+HTTP 로 확장, §5 smoke 에 HTTP part(6·7) 추가,
  §6 verify_command 를 도구수=3·CDN 0(c)·smoke(e) 로 갱신.
- op 파생 규칙(explicit → title → slug) 결정론으로 §3b 에 고정 — activity 에 YAML frontmatter 없으므로.

## 결과
- spec 이 Run 전 데이터 계약. 빌드는 이 spec 을 만족해야 하고 verify_command 가 드리프트를 잡는다. ✓ (C1 완료)
