# sprint #14 — 인라인 SVG 차트 (m1 수준 시각화)

> build op (7회차) · 읽기 전용 · 코드 = `services/m1-mcp-app-dashboard/` (위키 밖, §0.1)
> 위키 아티팩트 = `wiki/projects/m1-mcp-app-dashboard/`. 정본 [[MANUAL.ko]] §2.5 루프.

## 목표
대시보드를 m1처럼 시각적으로 풍부하게 — **인라인 SVG/CSS만, 외부 CDN/라이브러리 0**(CSP-safe).
현재 차트는 카운트 막대(svgBars) 하나뿐 → **의미 있는 차트 3종**으로 교체·확장:
1. **donut** — 스프린트 status 분포(완료/진행) 도넛 링 + 범례.
2. **sparkline** — 일자별 activity 추세(YYYY-MM-DD 버킷, polyline+area+dots).
3. **hbars** — op별 activity 분포(가로 막대, #12 OP_COLORS 재사용).
+ 대시보드 레이아웃 정돈(카드 5 + 차트 3) · 카드 클릭 drill-down(#13) 유지.

## 맥락 (recall)
- 데이터레이어 `src/wiki-stats.js` — `computeWikiStats`(6키·불변)·`listSprints`(status 파생)·
  `listActivities`(op 그룹). 집계 3종은 **이들 위에 얹어** 단일 status/op 로직 재사용 = 드리프트 0.
- 순수 렌더 `src/render-html.js` — node:fs 0 · 서버(--http)·클라 App 공유 · 인라인 SVG/CSS only.
  기존 `svgBars`(카운트 막대) → 차트 3종으로 교체.
- 검증 = `npm run smoke`(A stdio · B --http · C 번들 · D md/mermaid 단위 · E enumerate/집계 단위).
- 전 sprint: [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-210202-card-drilldown-category-refresh/sprint]] (#13 카드 drill-down).

## 차트 데이터 동치 게이트 (정직 §10) — 날조 0
- Σ sprintStatusCounts.counts.n == computeWikiStats().sprints == listSprints().total
- Σ activitiesByDay.days.n == computeWikiStats().activities
- Σ opCounts.ops.n == computeWikiStats().activities == listActivities().total
- 데이터레이어 LLM/네트워크/쓰기 0 유지 · 차트 수치는 위 집계에서만(상수 0).

## checkpoint (재개점)
- [x] C0 sprint 생성 (이 파일)
- [x] C1 spec 갱신(#14 차트 3종 계약 + verify_command)
- [x] C2 데이터레이어 집계 3함수 + computeDashboard (read-only·동치)
- [x] C3 차트 SVG 렌더(svgDonut·svgSparkline·svgHBars + dashboardBody charts 섹션)
- [x] C4 status_dashboard payload 확장(server + render.js)
- [x] C5 클라 App 렌더 확인 + 빌드(vite)
- [x] C6 smoke 갱신·검증(집계 동치 + 차트 SVG 흔적)
- [x] C7 activity + retro + 진화(skill)

## task 인덱스
- T1 spec(차트 계약) · T2 데이터레이어 집계 · T3 차트 SVG 렌더 · T4 payload 확장 · T5 빌드 · T6 smoke · T7 기록/회고/진화

## 로그 (프로세스 op 시간축 — §8)
- 2026-06-24-213905 `sprint` 생성 — #14 인라인 SVG 차트(build 7회차). 목표·동치 게이트 합의.
- 2026-06-24 `task` T1 spec 갱신 — #14 차트 3종 계약(donut·sparkline·hbars)·집계 동치(Σn==카운트)·verify_command 확장(c2 차트 grep).
- 2026-06-24 `task` T2 데이터레이어 — sprintStatusCounts·activitiesByDay·opCounts·computeDashboard 추가(기존 함수 불변). node 실측: 상태합14==sprints·일자합14==activities·op합14==activities·정렬 불변·6키 불변 전부 PASS.
- 2026-06-24 `task` T3 차트 SVG 렌더 — svgDonut(stroke-dasharray 링+범례)·svgSparkline(polyline+area+dots)·svgHBars(opColor); 단일 svgBars→charts 섹션 교체+차트 CSS. 순수(node:fs 0)·외부ref 0·빈/단일점 graceful 실측 PASS.
- 2026-06-24 `task` T4 payload 확장 — status_dashboard·--http GET / 가 computeDashboard(6키+charts) 반환/렌더. 도구 4개 불변·6키+charts3 동치 stdio 실측 PASS. 클라 App 무변경(charts 가 stats 안에 옴).
- 2026-06-24 `task` T5 빌드 — vite singlefile 재빌드(dist/dashboard.html·list.html)·버전 0.7.0·lock 동기. 번들 흔적 chart-donut/spark/hbars/sprintStatus YES·외부참조 0 실측.
- 2026-06-24 `task` T6 smoke — A-charts(payload 동치)·B(차트 3 SVG)·C(#14 흔적)·E18~20(집계 동치/형태/순수렌더) 추가. **smoke 104/104 PASS** · spec §6 verify_command 전수 PASS(grep 18+build+smoke, FAIL 0).
- 2026-06-24 `build` — activity [[activities/2026-06-24-215349-build-inline-svg-charts]] 기록(5W1H·실측). index·README·spec 갱신.
- 2026-06-24 `retro` — 목표 5/5 달성(차트 3종·레이아웃·집계·payload·동치). 신규 concept 페이지 **미생성**(정직·과대생산 회피) — 교훈(집계 동치 게이트)은 skill v6 검증절이 정본 위치. 매뉴얼 신규 갭 0: G17(카운트==목록, #13) **심화** = 동치 게이트가 스칼라/목록/집계 3형태로 일반화(파생 데이터는 늘 source 카운트로 환원). 자기참조 라이브 동특성 실측(아래 결과).
- 2026-06-24 `skill` — [[skills/build-mcp-tool]] **v6 dogfood**: 핵심 불변 ①~⑤ 또 무변경(#8 이래 7개 build 전부) — 집계 일반화·인라인 SVG 차트 패밀리·데이터/표현 색 분리를 절차 2·4(A)·검증절에 보강.

## 결과 (완주)
- 추가 차트 3종: **donut**(sprint status)·**sparkline**(일자별 activity 추세 live)·**hbars**(op 분포 live·OP_COLORS) + `.charts` 그리드 레이아웃. 카드 5(클릭 drill-down #13 유지).
- 동치 실측(드리프트 0): 상태합14==sprints · 일자합14==activities · op합14==activities. 단일 status/op 출처(listSprints·listActivities) 분포 일치.
- **자기참조 라이브 동특성(정직)**: donut 은 live sprint status — 빌드/1차 smoke 중엔 #14 미완료라 **완료13/진행1(2세그먼트)**, **완주 후 14완료/0진행(1세그먼트)**. 둘 다 Σ==14 동치 → **smoke 104/104 두 상태 모두 PASS**(1세그먼트 graceful 재실측). 빌드 스냅샷도 completion 반영 재빌드.
- **smoke 104/104** · **verify_command 전수 PASS**. 데이터레이어 LLM/네트워크/쓰기 0·인라인 SVG only(외부 CDN 0·CSP-safe)·순수 렌더 node:fs 0·클라 App 무변경.
- 정직 경계(#11~#13 계승): 서버/순수모듈 node 결정론 실측까지. 호스트 iframe 실렌더(차트가 화면에 보임)는 사용자 Claude Desktop 확인 영역(rebuild·재시작).
- 매뉴얼 갭(보고만): 신규 0. G17 심화(동치 게이트 스칼라/목록/집계 3형태) — skill v6·schema 에만, 정본 미수정.
