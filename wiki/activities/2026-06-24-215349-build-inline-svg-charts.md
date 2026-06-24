# build — 인라인 SVG 차트 (donut·sparkline·hbars) (sprint #14, build 7회차)

> op=**build** (헤드라인 — 코드 제품 산출) · 코드 = `services/m1-mcp-app-dashboard/` (위키 밖, §0.1)
> sprint = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-213905-inline-svg-charts/sprint]] · skill = [[skills/build-mcp-tool]] (v6 dogfood)

## 5W1H
- **When**: 2026-06-24 (sprint #14, build 7회차 — #8 MVP 이래 7번째 코드 빌드).
- **Who/Where**: 운영 에이전트 · `validate/run-3-1-3-2` · `services/m1-mcp-app-dashboard/`.
- **What**: 대시보드 차트를 **단일 카운트 막대 1개 → 의미 있는 인라인 SVG 차트 3종**으로 교체·확장.
  (1) **donut** = sprint status 분포(완료/진행, stroke-dasharray 링 + 중앙 total + 범례) ·
  (2) **sparkline** = 일자별 activity 추세(polyline+area+dots, YYYY-MM-DD 버킷) ·
  (3) **hbars** = op별 activity 분포(가로 막대, #12 OP_COLORS 재사용). + charts 그리드 레이아웃.
  데이터레이어에 **집계 3함수**(`sprintStatusCounts`·`activitiesByDay`·`opCounts`) + `computeDashboard` 추가.
- **Why**: #13 까지 기능(카드 drill-down·정렬·뷰어)은 풍부하나 시각화는 카드 숫자를 그대로 다시 그리는
  중복 막대뿐 → m1 처럼 분포·추세를 한눈에. **인라인 SVG/CSS only·외부 CDN/라이브러리 0**(CSP-safe).
- **How**: §2.5 루프 — sprint#14+recall → spec-first(차트 계약+동치 게이트) → 데이터레이어 집계(기존 함수
  위에 얹어 단일 status/op 출처) → 순수 차트 렌더(`render-html.js` svgDonut/Sparkline/HBars, node:fs 0,
  서버·클라·smoke 공유) → status_dashboard payload 를 `computeDashboard`(6키+charts)로 확장 → vite 재빌드 →
  smoke 갱신·검증 → 기록·회고·진화. 단계마다 commit(명시 경로·dist 미커밋).

## 결과 (실측)
- **차트 3종 + 레이아웃**: donut(sprint status)·sparkline(일자별 activity)·hbars(op 분포) + `.charts` 그리드 패널.
  카드 5(클릭 drill-down #13 유지).
- **동치 실측(차트 수치 날조 0·드리프트 0)**: Σ sprintStatus.counts.n == sprints · Σ byDay.days.n == activities ·
  Σ ops.n == activities — **세 등식이 카운트가 몇이든 항상 성립**(고정 숫자 아닌 동치 게이트). 집계는
  `listSprints`(status)·`listActivities`(op) **단일 출처** 재사용 → 분포 일치.
- **자기참조 라이브 동특성(정직)** — 차트는 위키 상태를 실시간 반영(특정 값 고정 아님), 이 빌드 자체가 위키를 바꾼다:
  - **donut(sprint status)**: 빌드/1차 smoke 중엔 #14 미완료 체크박스 잔존이라 **완료13/진행1(2 세그먼트)**,
    **완주 후 14 완료/0 진행(1 세그먼트)**. 둘 다 Σ==sprints(14) 충족 → 1 세그먼트 graceful 재실측.
  - **sparkline·hbars**: 이 `build` activity 를 기록하는 순간 activities 14→**15**·op build 6→**7** 로 증가
    (06-24 버킷 10→11). 자기-로그가 자기 집계를 perturb — 정직히 명기.
  - **smoke 는 매 실행 live 재측정** → 14·15 두 상태 **모두 104/104 PASS**(동치 게이트가 견고한 이유).
- **smoke 104/104 PASS**(#13 84 → +20: A-charts payload 동치·B 차트 3 SVG[donut`<circle`·spark`<polyline`·
  hbars`<rect`]+범례+외부ref 0·C 번들 #14 흔적·E18~20 집계 동치/형태/순수 렌더 graceful). **verify_command 전수 PASS**.
- **불변 유지**: 데이터레이어 LLM/네트워크/쓰기 0 · 순수 렌더 node:fs 0 · 외부 CDN 0 · 도구 4개·게이트 그대로.
  클라 App(dashboard.js) **무변경**(charts 가 stats payload 안에 실려와 렌더). 색은 render 단일 팔레트서 부여(데이터=색 무관).
- **정직 경계**(#11~#13 계승): 서버/순수모듈 node 결정론 실측까지. **호스트 iframe 실렌더**(차트가 화면에 보임)는
  사용자 Claude Desktop 확인 영역(rebuild·재시작 필요).

## 진화 (skill)
- [[skills/build-mcp-tool]] **v6 dogfood**: 핵심 불변 ①~⑤ 또 무변경(데이터레이어에 read-only **집계** 함수만 추가)
  = build 7회차서도 일반성 재실증. 새 차원 = **집계가 enumerate 를 일반화**(스칼라 통계→목록[count==list]→
  집계[Σ==count], 같은 드리프트 게이트의 3번째 형태) + **인라인 SVG 차트 패밀리**(donut/sparkline/hbars,
  순수 문자열 렌더·node:fs 0·서버/클라/smoke 공유 — svgBars/md/mermaid 와 동형) + **데이터/표현 색 분리**
  (팔레트는 render 단일 출처·데이터레이어는 색 무관 → 팔레트 중복 드리프트 방지).

## 매뉴얼 갭 (보고만 — 정본 미수정)
- **신규 갭 없음**(정직): #14 는 #8 이래의 build op(schema-only G11~G14) 안에서 진행. 새로 연 것은
  **G17(카운트==목록 동치, #13)의 심화** = 동치 게이트가 **스칼라/목록/집계** 3형태로 일반화됨(데이터레이어 파생
  데이터는 항상 source 카운트로 환원돼야 = 드리프트 게이트). skill v6 검증절에 명문화(정본 보고만, schema/skill 에만).
- 관련: [[concepts/wiki-operations]](op 어휘) · 정본 [[MANUAL.ko]] §2.5.
