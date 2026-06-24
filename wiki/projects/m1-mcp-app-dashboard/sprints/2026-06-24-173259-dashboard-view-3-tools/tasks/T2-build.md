# T2 — 빌드: 데이터레이어 + 렌더 + 서버 + 도구 3개

> sprint [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/sprint]] · checkpoint C2~C4.

## 목표
spec(T1)을 만족하는 코드를 단계별로 빌드(데이터레이어 → 렌더 → 서버/도구·뷰). 코드 = `services/`(위키 밖).

## 한 것
- **C2 데이터레이어** `src/wiki-stats.js`: `listActivities`(op별 그룹/정렬, op 결정론 파생)·`getActivity(id)`
  (drill-down, 안전패턴 traversal 차단) 추가. `computeWikiStats` 불변. 실측: 9 activities → bootstrap(1) build(1)
  ingest(3) lint(1) query(2) refactor(1). traversal/없는 id → null.
- **C3 렌더** `src/render.js`(신규): `renderDashboard`(카드+인라인 SVG+op표, /item 링크)·`renderItem`·404/게이트.
  인라인 CSS/SVG only·외부 CDN 0·인라인 JS 0. 실측: dashboard 6705B(<svg·op표)·item 7275B.
- **C4 서버** `src/server.js`: 3 도구 registerTool(전부 existsSync 게이트) + `--http 127.0.0.1:PORT` 모드
  (node:http, 포트 0→stderr URL). zod 명시 의존성 추가. 실측(curl): GET / 200·6986B·/item 200·bogus 404.

## 결과
- verify (a) registerTool=3·(a2) 3 도구 이름·(b) 데이터레이어 LLM/네트워크 0·(c) 뷰 CDN 0 전부 PASS. ✓ (C2~C4 완료)
