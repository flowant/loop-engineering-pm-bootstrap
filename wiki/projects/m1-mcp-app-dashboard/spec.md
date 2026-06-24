# spec — m1-mcp-app-dashboard (sprint #14: 인라인 SVG 차트 — donut·sparkline·hbars)

> **methodology-first**: 이 spec 은 빌드 **Run 전에** 쓴다(SSoT 드리프트 방지). 빌드는 이 spec 을
> 만족해야 한다. `verify_command`(§6)가 드리프트를 잡는다. 코드 = repo 루트 `services/m1-mcp-app-dashboard/`
> (위키 밖, §0.1) · 위키 아티팩트 = 이 폴더.
> **이력**: #8 MVP(stdio·도구1) · #9 도구3+로컬HTTP plain-HTML · #10 ext-apps App 도구(정적 HTML=미렌더) ·
> #11 **번들 클라이언트 App**(import App→connect→render, 열림 확인) · #12 **상호작용 뷰어**(클릭 drill-down·
> 뷰 라우팅·hand-rolled md/mermaid 렌더·`[[ref]]` 네비·다색) · #13 **카드 drill-down**(카운트 카드→카테고리
> 목록→문서·`status_category`+enumerate·정렬·새로고침). **#14(이 spec)** = 대시보드 차트를 **단일 카운트
> 막대 → 의미 있는 인라인 SVG 차트 3종**(donut=sprint status·sparkline=일자별 activity·hbars=op 분포)으로
> 교체·확장 + 레이아웃 정돈. 데이터레이어에 **집계 3함수**(read-only·결정론) 추가. **읽기 전용 유지**.
> 관련: [[projects/m1-mcp-app-dashboard/README]] · sprint=[[projects/m1-mcp-app-dashboard/sprints/2026-06-24-213905-inline-svg-charts/sprint]]

## 0. 문제 (왜 #14)
#13 까지 대시보드는 기능(카드 drill-down·정렬·뷰어)은 풍부하지만 **시각화는 빈약** — 카드 옆 차트가
5 카운트를 그대로 다시 그리는 **단순 가로 막대 하나뿐**(`svgBars`, 카드 숫자와 정보 중복). m1 대시보드는
도넛·스파크라인·막대로 **분포·추세를 한눈에** 보여준다. #14 는 그 패턴을 이식한다: 카운트 중복 막대를 빼고
(1) **donut** = sprint status 분포, (2) **sparkline** = 일자별 activity 추세, (3) **hbars** = op별 분포.
**불변(#8~)**: 인라인 SVG/CSS only · 외부 CDN/라이브러리 0(CSP-safe) · 데이터레이어 LLM 0·네트워크 0·쓰기 0·
read-only. 차트 수치는 **결정론 집계에서만**(날조 0, §10).

## 1. 무엇을 빌드하나 (sprint #14 범위) — 읽기 전용
**게이트·전송·App 부트스트랩·도구 4개·md/mermaid 렌더·카드 drill-down·정렬·새로고침은 #13 유지.**
바뀌는 것 = 집계 데이터(read-only) + status_dashboard payload 확장 + 차트 SVG 렌더 + 대시보드 레이아웃.
1. **데이터레이어 집계 3함수**(`wiki-stats.js`, **read-only·결정론·LLM 0·네트워크 0·쓰기 0**, 기존 함수 불변):
   - `sprintStatusCounts(repoRoot)` — `listSprints` status 를 **재사용**해 status 별 카운트.
   - `activitiesByDay(repoRoot)` — activity 파일명 타임스탬프 앞 10자(YYYY-MM-DD) 버킷.
   - `opCounts(repoRoot)` — `listActivities` op 그룹을 **재사용**해 op 별 카운트(내림차순).
   - `computeDashboard(repoRoot)` = `{...computeWikiStats(), charts:{sprintStatus, byDay, ops}}`(조합·새 키).
2. **status_dashboard payload 확장**(`server.js`·`render.js`): `status_dashboard` 도구·`--http GET /` 가
   `computeWikiStats` 대신 `computeDashboard` 를 반환/렌더. **6 카운트 키는 불변**(charts 키만 추가). 게이트 유지.
3. **차트 SVG 렌더**(`render-html.js`, 순수·node:fs 0·인라인 SVG/CSS only):
   - `svgDonut(segments, opts)` — stroke-dasharray 도넛 링 + 중앙 total + 범례. segment 색=status 팔레트.
   - `svgSparkline(points, opts)` — polyline(선) + polygon(area) + circle(dots) + x 라벨. 1점도 정상 처리.
   - `svgHBars(rows, {colorOf})` — 가로 막대(라벨·바·값). op 색 = #12 `OP_COLORS` 재사용.
   - `dashboardBody` 의 단일 `svgBars` 섹션 → **charts 섹션**(`.charts` 그리드 + `.chart chart-donut|chart-spark|chart-hbars` 패널 3개).
4. **레이아웃**(`render-html.js` STYLE): 카운트 카드(5·#13 data-category 클릭 유지) + charts 그리드 정돈
   (`grid auto-fit minmax`·패널 카드·범례). 색·여백·범례 정돈. 인라인 CSS only.

## 2. 컴포넌트 (코드 = `services/m1-mcp-app-dashboard/`)
```
services/m1-mcp-app-dashboard/
├── package.json          # deps 불변(sdk + ext-apps + zod; vite + singlefile) · version bump
├── vite.config.js        # viteSingleFile, root=ui, outDir=../dist (불변)
├── ui/
│   ├── dashboard.html / list.html      #   <div id=app> + <script type=module> (불변)
│   ├── dashboard.js / list.js          #   App lifecycle → 데이터 수신 → mountApp (불변 — charts 는 stats 안에 옴)
│   └── app-runtime.js   # 뷰 라우터(home↔category↔item·정렬·새로고침) — 불변(차트는 정적 표시)
├── src/
│   ├── wiki-stats.js    # 데이터레이어 — 기존 함수 불변 + #14 집계 3함수 + computeDashboard
│   ├── md-render.js     # 순수 hand-rolled markdown→HTML (node:fs 0) — 불변
│   ├── mermaid-svg.js   # 순수 hand-rolled flowchart→SVG (node:fs 0) — 불변
│   ├── render-html.js   # 순수 render(node:fs 0). #14: svgDonut·svgSparkline·svgHBars + charts 섹션·CSS (svgBars 교체)
│   ├── render.js        # 서버측 FS 래퍼(--http). #14: GET / 가 computeDashboard 렌더
│   ├── build.js         # npm run build(1/2): dist/wiki-stats.json (게이트 마커) — 불변
│   └── server.js        # stdio MCP. #14: status_dashboard 가 computeDashboard 반환
└── scripts/
    ├── build-ui.mjs     # npm run build(2/2): 각 app vite build → dist/<app>.html (불변)
    └── smoke.js         # A(stdio,+charts payload) + B(--http,+차트 SVG) + C(번들 #14 흔적) + D(md/mermaid) + E(집계 동치)
```

## 3. 데이터레이어 계약 (`wiki-stats.js`)
- **기존 불변**(#8~#13): `computeWikiStats`→6키(+generatedFrom)·`listActivities`·`getActivity`·`getDoc`/`resolveDoc`·
  `listSprints/listSkills/listConcepts/listProjects`·`listCategory`. **무변경**(`computeWikiStats` 는 charts 를 안 넣는다 —
  6키 동치 불변 보존; charts 는 `computeDashboard` 조합에서만).
- **#14 추가(집계 — read-only·결정론)**:
  - `sprintStatusCounts(repoRoot)` → `{entity:"sprint-status", generatedFrom:"wiki/", total, counts:[{status,n}]}`.
    `listSprints(repoRoot)` items 의 status 를 **재사용**해 집계(status 로직 단일 출처 — 드리프트 0). counts 는
    표시 순서 고정(완료·진행·그 외 알파벳). **Σ counts.n == total == computeWikiStats().sprints == listSprints().total**.
  - `activitiesByDay(repoRoot)` → `{entity:"activities-by-day", generatedFrom:"wiki/activities/", total, days:[{day,n}]}`.
    activity 파일명 stem 앞 10자(YYYY-MM-DD)로 버킷. days 는 **일자 오름차순**(시간축). **Σ days.n == total ==
    computeWikiStats().activities**. day 는 `/^\d{4}-\d{2}-\d{2}$/`.
  - `opCounts(repoRoot)` → `{entity:"op-counts", generatedFrom:"wiki/activities/", total, ops:[{op,n}]}`.
    `listActivities(repoRoot)` groups 를 **재사용**해 op 별 카운트. ops 는 **n 내림차순(타이=op 알파벳)**.
    **Σ ops.n == total == computeWikiStats().activities == listActivities().total**.
  - **색은 데이터에 안 넣는다**(presentation 분리·정직): 팔레트(`OP_COLORS`·status 색)는 **render-html 단일 출처**,
    차트 렌더가 부여(데이터레이어=순수 통계, 팔레트 중복=드리프트 방지). 데이터레이어는 색 무관·LLM 0·네트워크 0.
  - `computeDashboard(repoRoot)` = `{...computeWikiStats(repoRoot), charts:{sprintStatus, byDay, ops}}`. 6 카운트 키 그대로 +
    `charts` 키. status_dashboard·--http GET / 가 이걸 쓴다. **LLM 0·네트워크 0·쓰기 0**.

## 4. 빌드 게이트 불변식 — #11~#13 유지
- `npm run build` → `dist/wiki-stats.json`(게이트 마커) + `dist/dashboard.html`·`dist/list.html`(번들 App).
- 4 도구 + UI 리소스 read 2 + HTTP `GET /`·`/item`·`/doc`·`/category`: `existsSync(dist/wiki-stats.json)` 거짓이면
  거부(도구=`isError`·리소스 read=게이트 HTML·HTTP=503).

## 5. 검증 게이트 — `npm run smoke` (코드의 결정론 검증)
**A. stdio MCP — #13 유지 + charts payload**
1. `tools/list` 정확히 **4개**. 2. dashboard **6 카운트 키 동치**(charts 추가에도 불변). 3. list `Σcount==total`·동치.
4. item(stem·wiki ref)·동치·negative. 5. `dist/wiki-stats.json` 존재. 6. `status_category(sprints)` 동치·negative.
**7(신규). `status_dashboard.charts` 존재** — `charts.sprintStatus`/`charts.byDay`/`charts.ops` 3 섹션 ·
   **Σ sprintStatus.counts.n == dash.sprints** · **Σ byDay.days.n == dash.activities** · **Σ ops.n == dash.activities**(동치·드리프트 0).
**B. 로컬 HTTP 뷰 — #13 유지 + 차트 SVG**
8. `GET /` 200·5키 카드·sources 카드 부재·op 표·카드 `data-category`. **9(신규). `GET /` 본문에 차트 3종 SVG** —
   `chart-donut`(+`<circle`)·`chart-spark`(+`<polyline`)·`chart-hbars`(+`<rect`) 각 존재 · 외부 리소스 참조 0.
10. `/item`·`/doc`·`/category` 정렬(#12~#13) 유지.
**C. ext-apps MCP App 번들 — #13 유지 + #14 흔적**
11. App 도구 `_meta.ui.resourceUri`. 12. `resources/read` = 번들 클라이언트 App + `<svg`. 13. #12·#13 흔적.
**14(신규). 번들에 #14 흔적** — `chart-donut`·`chart-spark`·`chart-hbars`(차트 마크업) + `sprintStatus`(payload 키) 번들 포함.
**D. 순수 모듈 단위(md/mermaid) — #12 유지.**
**E. 집계 단위(node, 브라우저 없이) — #13 enumerate 유지 + #14 집계 동치**
15~17 enumerate(#13) 유지. **18(신규). 집계 3종 동치**: Σ sprintStatusCounts.counts.n == computeWikiStats.sprints ·
   Σ activitiesByDay.days.n == computeWikiStats.activities · Σ opCounts.ops.n == computeWikiStats.activities.
**19(신규). 차트 형태 불변**: byDay.days 일자 오름차순·각 `/^\d{4}-\d{2}-\d{2}$/` · opCounts.ops n 내림차순 ·
   sprintStatusCounts 와 listSprints status 분포 일치(같은 status 로직). **20(신규). 순수 차트 렌더 단위**:
   svgDonut/svgSparkline/svgHBars 가 비어있지 않은 `<svg>` 산출 + 빈 입력 graceful(빈 SVG·throw 0).
**smoke PASS = #14 종료조건.** (호스트 iframe 실렌더 = 서버서 확인 불가 → §10 정직: 순수 모듈·서버는 node 결정론
실측까지, "차트가 화면에 보임"은 사용자 Claude Desktop 확인 영역 — #11~#13 경계 계승.)

## 6. verify_command (결정론 — 드리프트를 잡는 명령 집합)
repo 루트에서:
```sh
# (a) 도구 정확히 4개 + App 리소스 2 (불변)
test "$(( $(grep -c 'registerAppTool(' services/m1-mcp-app-dashboard/src/server.js) + $(grep -c 'server.registerTool(' services/m1-mcp-app-dashboard/src/server.js) ))" = 4
test "$(grep -c 'registerAppResource(' services/m1-mcp-app-dashboard/src/server.js)" = 2

# (b) 데이터레이어 LLM/네트워크 0 (매치 없어야 PASS) — 집계도 read-only
! grep -rEi 'anthropic|openai|claude|fetch\(|https?://|api[_-]?key' services/m1-mcp-app-dashboard/src/wiki-stats.js
grep -q 'export function sprintStatusCounts' services/m1-mcp-app-dashboard/src/wiki-stats.js   # #14 집계
grep -q 'export function activitiesByDay' services/m1-mcp-app-dashboard/src/wiki-stats.js
grep -q 'export function opCounts' services/m1-mcp-app-dashboard/src/wiki-stats.js
grep -q 'export function computeDashboard' services/m1-mcp-app-dashboard/src/wiki-stats.js

# (b2) 순수 모듈 3종 node:fs 0 (불변)
! grep -E "from \"node:|require\('node:" services/m1-mcp-app-dashboard/src/render-html.js
! grep -E "from \"node:|require\('node:" services/m1-mcp-app-dashboard/src/md-render.js
! grep -E "from \"node:|require\('node:" services/m1-mcp-app-dashboard/src/mermaid-svg.js

# (c) 순수 render/md/mermaid 외부 CDN/원격 0 (매치 없어야 PASS)
! grep -rEi 'src="https?://|href="https?://|cdn\.|googleapis|unpkg|jsdelivr' services/m1-mcp-app-dashboard/src/render-html.js services/m1-mcp-app-dashboard/src/md-render.js services/m1-mcp-app-dashboard/src/mermaid-svg.js

# (c2) #14 차트 증거: 차트 3종 렌더 + #13 카드 drill-down 유지
grep -q 'export function svgDonut' services/m1-mcp-app-dashboard/src/render-html.js
grep -q 'export function svgSparkline' services/m1-mcp-app-dashboard/src/render-html.js
grep -q 'export function svgHBars' services/m1-mcp-app-dashboard/src/render-html.js
grep -q 'chart-donut' services/m1-mcp-app-dashboard/src/render-html.js
grep -q 'data-category' services/m1-mcp-app-dashboard/src/render-html.js                 # #13 카드 클릭 유지

# (d) 빌드 게이트 — 데이터 + UI 번들 둘 다
( cd services/m1-mcp-app-dashboard && npm run build && test -f dist/wiki-stats.json && test -f dist/dashboard.html && test -f dist/list.html )
# (d2) 번들에 #14 차트 흔적 + 외부 리소스 참조 0
grep -q 'chart-donut' services/m1-mcp-app-dashboard/dist/dashboard.html
! grep -Ei 'src="https?://|href="https?://|cdn\.|unpkg|jsdelivr' services/m1-mcp-app-dashboard/dist/dashboard.html

# (e) smoke — A + B + C + D + E 전부 PASS (§5)
( cd services/m1-mcp-app-dashboard && npm run smoke )
```
전부 통과 = spec 준수. 하나라도 실패 = 드리프트/미완성 → 고치고 재판정(§10 정직: 가짜 PASS 금지).

## 7. 다음 sprint(#15) 후보 (이 spec 범위 밖)
- **편집(에딧/저장)** — 뷰어에서 md 편집·`writeFileSync` 저장(write 도구 신설, 게이트·검증). 읽기→쓰기 invariant 확장.
- 차트 상호작용 — donut 세그먼트 클릭 → 해당 status 의 카테고리 목록(#13 라우터 연계) · 차트 hover 툴팁.
- 검색/필터 · mermaid 추가 타입(sequence) SVG.
