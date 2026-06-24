# spec — m1-mcp-app-dashboard (sprint #13: 카드 drill-down + 카테고리 목록 + 새로고침 + 정렬)

> **methodology-first**: 이 spec 은 빌드 **Run 전에** 쓴다(SSoT 드리프트 방지). 빌드는 이 spec 을
> 만족해야 한다. `verify_command`(§6)가 드리프트를 잡는다. 코드 = repo 루트 `services/m1-mcp-app-dashboard/`
> (위키 밖, §0.1) · 위키 아티팩트 = 이 폴더.
> **이력**: #8 MVP(stdio·도구1) · #9 도구3+로컬HTTP plain-HTML · #10 ext-apps App 도구(정적 HTML=미렌더) ·
> #11 **번들 클라이언트 App**(import App→connect→render, 열림 확인) · #12 **상호작용 뷰어**(클릭 drill-down·
> 뷰 라우팅·hand-rolled md/mermaid 렌더·`[[ref]]` 네비·다색·sources 카드 제거). **#13(이 spec)** = 카운트
> 카드를 **클릭→카테고리 목록→문서** drill-down 으로 살리고(데이터레이어 enumerate + `status_category`),
> **새로고침 버튼**·**정렬 표** 추가. **읽기 전용 유지**(편집은 다음).
> 관련: [[projects/m1-mcp-app-dashboard/README]] · sprint=[[projects/m1-mcp-app-dashboard/sprints/2026-06-24-210202-card-drilldown-category-refresh/sprint]]

## 0. 문제 (왜 #13)
#12 의 App 은 보기 좋고 항목/`[[ref]]` 클릭 drill-down 이 되지만 **카운트 카드는 죽어있다** — 숫자만 보여줄 뿐
클릭 불가. 실제 ponderloft 대시보드는 카드를 누르면 그 카테고리의 **세부 목록**으로 들어가 항목을 연다. 사용자
피드백: (1) 카드 클릭→카테고리 목록, (2) 새로고침 버튼, (3) 목록 정렬. 데이터레이어를 **enumerate**(목록 산출)로
확장하되 **read-only·결정론·LLM 0** 불변(#8~)을 유지한다. 정렬·새로고침은 클라이언트 뷰 라우터(`app-runtime.js`)의
event delegation 으로(인라인 핸들러 0 = CSP-safe 유지).

## 1. 무엇을 빌드하나 (sprint #13 범위) — 읽기 전용
**게이트·전송·App 부트스트랩·md/mermaid 렌더는 #12 유지.** 바뀌는 것 = enumerate 데이터(read-only) + 새 도구 +
category 뷰/정렬/새로고침(라우터·렌더).
1. **데이터레이어 enumerate**(`wiki-stats.js`, **read-only·결정론·LLM 0·네트워크 0·쓰기 0**, 기존 함수 불변):
   `listSprints/listSkills/listConcepts/listProjects(repoRoot)` → `{entity, generatedFrom, total, items}`.
   각 item = `{id, title, status, lastUpdated, scope, ref}`. **count 동치 필수**: 각 `total` ==
   `computeWikiStats()` 의 해당 키(공통+프로젝트 둘 다 열거). **현실 적응(정직)**: sprint.md 에 YAML
   frontmatter 가 없으므로 — frontmatter(`status:`/`last_updated:`) 가 있으면 우선, 없으면 **폴더명
   타임스탬프**=lastUpdated·**미완료 체크박스(`- [ ]`) 유무**=status(잔존→진행·없음→완료)로 결정론 파생
   (`## 결과` 헤더는 진행중 sprint 도 placeholder 로 미리 둬 부정확 → checkpoint 체크박스가 더 정확). skill/concept/project 는
   날짜·status 신호가 없음 → `status=""`·`lastUpdated=""`(날조 금지). `scope` = common|project.
2. **새 도구 `status_category({category})`**(`server.js`, ext-apps App **아님** — JSON 도구, status_item 동형):
   category ∈ `{sprints, skills, concepts, projects}` → 위 enumerate 결과 JSON. 잘못된 category → `isError`.
   게이트(`dist/wiki-stats.json` 없으면 거부) 유지. activities 는 기존 `status_list`(op 그룹) 재사용 — 미포함.
3. **category 뷰 + 카드 클릭**(`app-runtime.js`·`render-html.js`): 대시보드 카드 = 클릭 대상(`data-category=<cat>`).
   라우터 스택에 `category` 프레임 추가(home↔category↔item 백스택). 클릭 시: activities → `status_list`(op 표
   재사용)·그 외 4 → `status_category` 호출 → `categoryBody` 표 렌더. 행 클릭(`data-doc-ref=<ref>`) → `status_item`
   (getDoc) → #12 md 뷰어. 백스택 = 카드→목록→문서→뒤로.
4. **정렬 표**(`render-html.js` categoryBody + `app-runtime.js`): 표 `<th>` = 정렬 트리거(`data-sort=<col>`,
   col ∈ {title,status,lastUpdated}). 클릭 → 같은 데이터 재정렬(↑/↓ 토글), 활성 컬럼 화살표 표시. 재정렬은
   **재페치 없이** 클라가 보유한 payload 로(라우터가 category 프레임에 payload+sort 보관). 기본 정렬 =
   sprints→lastUpdated desc·그 외→title asc. flat 카테고리만(activities op-그룹은 시간순 유지·정렬 비대상·정직).
5. **새로고침 + 헤더 chrome**(`app-runtime.js`·`render-html.js`): 모든 뷰 상단에 헤더 chrome(`← 뒤로`[#12]
   + `↻ 새로고침`[`data-nav-refresh`]). 새로고침 = 현재 뷰의 도구를 **재호출**해 재렌더(캐시된 payload 폐기).
   home 새로고침 = status_dashboard+status_list 재호출, category = status_category 재호출, item = status_item 재호출.

## 2. 컴포넌트 (코드 = `services/m1-mcp-app-dashboard/`)
```
services/m1-mcp-app-dashboard/
├── package.json          # deps: sdk ^1.29 + ext-apps ^1.7; devDeps: vite + vite-plugin-singlefile (불변)
├── vite.config.js        # viteSingleFile, root=ui, outDir=../dist, input=env.INPUT (불변)
├── ui/
│   ├── dashboard.html / list.html      #   <div id=app> + <script type=module src=./<app>.js> (불변)
│   ├── dashboard.js / list.js          #   App lifecycle → 데이터 수신 → mountApp(home 렌더) (#13: refresh 콜백 전달)
│   └── app-runtime.js   # #13: 라우터에 category 프레임 + data-category·data-doc-ref·data-sort·data-nav-refresh delegation
├── src/
│   ├── wiki-stats.js    # 데이터레이어 — 기존 함수 불변 + #13 read-only enumerate 4함수(listSprints/Skills/Concepts/Projects)
│   ├── md-render.js     # 순수 hand-rolled markdown→HTML (node:fs 0) — 불변
│   ├── mermaid-svg.js   # 순수 hand-rolled flowchart→SVG (node:fs 0) — 불변
│   ├── render-html.js   # 순수 render(node:fs 0). #13: 카드 data-category·categoryBody(정렬 표)·헤더 chrome(새로고침)
│   ├── render.js        # 서버측 FS 래퍼(--http). #13: /category/<cat>?sort=&dir= 렌더
│   ├── build.js         # npm run build(1/2): dist/wiki-stats.json (게이트 마커) — 불변
│   └── server.js        # stdio MCP. #13: status_category 도구 + --http /category/<cat> 라우트
└── scripts/
    ├── build-ui.mjs     # npm run build(2/2): 각 app vite build → dist/<app>.html (불변)
    └── smoke.js         # A(stdio,status_category) + B(--http,/category 정렬) + C(번들 App 흔적) + D(md/mermaid) + E(enumerate 단위·동치)
```

## 3. 데이터레이어 계약 (`wiki-stats.js`)
- **기존 불변**(#8~#12): `computeWikiStats`→6키·`listActivities`→op그룹·`getActivity`·`getDoc`/`resolveDoc`. **무변경**.
- **#13 추가(read-only enumerate)** — 각 `{entity, generatedFrom:"wiki/", total, items:[{id,title,status,lastUpdated,scope,ref}]}`:
  - `listSprints(repoRoot)` — 공통 `wiki/sprints/*/` + 프로젝트 `wiki/projects/*/sprints/*/` 중 `sprint.md` 보유 폴더.
    `id`=폴더명, `title`=첫 `# ` 헤더, `lastUpdated`=fm.last_updated || 폴더명 타임스탬프, `status`=fm.status ||
    (미완료 체크박스 `- [ ]` 잔존→"진행" 아니면 "완료"), `scope`=common|project, `ref`=`sprints/<id>/sprint` 또는
    `projects/<p>/sprints/<id>/sprint`. `total`==`computeWikiStats().sprints`.
  - `listSkills(repoRoot)` — 공통 `wiki/skills/*/SKILL.md` + 프로젝트 `wiki/projects/*/skills/*/SKILL.md`.
    `title`=첫 `# ` 헤더(또는 fm.name), `status`/`lastUpdated`=""(신호 없음·정직), `ref`=`skills/<name>` 또는
    `projects/<p>/skills/<name>`. `total`==`computeWikiStats().skills`.
  - `listConcepts(repoRoot)` — 공통 `wiki/concepts/*.md`(README 제외) + 프로젝트 `wiki/projects/*/concepts/*.md`.
    `ref`=`concepts/<stem>` 또는 `projects/<p>/concepts/<stem>`. `total`==`computeWikiStats().concepts`.
  - `listProjects(repoRoot)` — `wiki/projects/*/`(디렉터리). `title`=README 첫 `# ` 헤더, `ref`=`projects/<id>/README`.
    `total`==`computeWikiStats().projects`.
  - **LLM 0·네트워크 0·쓰기 0 유지**(읽기만 추가). 모든 `ref` 는 `getDoc(repoRoot, ref)` 로 열려야 한다(라운드트립).

## 4. 빌드 게이트 불변식 — #11~#12 유지
- `npm run build` → `dist/wiki-stats.json`(게이트 마커) + `dist/dashboard.html`·`dist/list.html`(번들 App).
- 4 도구(status_dashboard·status_list·status_item·**status_category**) + UI 리소스 read 2 + HTTP `GET /`·`/item`·
  `/doc`·**`/category`**: `existsSync(dist/wiki-stats.json)` 거짓이면 거부(도구=`isError`·리소스 read=게이트 HTML·HTTP=503).

## 5. 검증 게이트 — `npm run smoke` (코드의 결정론 검증)
**A. stdio MCP — #12 유지 + status_category**
1. `tools/list` 정확히 **4개**(dashboard·list·item·category). 2. dashboard 6키·동치. 3. list `Σcount==total`·동치.
4. item(stem·wiki ref)·동치·negative. 5. `dist/wiki-stats.json` 존재. **6(신규). `status_category(sprints)`
   total==computeWikiStats.sprints·동치(==listSprints)·items 비어있지 않음·각 ref 가 getDoc 으로 열림 · 잘못된
   category `isError`.**
**B. 로컬 HTTP 뷰 — #12 유지 + /category 정렬**
7. `GET /` 200·5키 카드·sources 카드 부재·op 표·`<svg`·**카드에 `data-category`**. 8. `/item/<유효>` md 렌더·`/item/<bogus>`
   404. 9. `/doc/<ref>` mermaid `<svg`·`/doc/<bogus>` 404. **10(신규). `GET /category/sprints` 200 + 정렬 표
   (`data-sort`·`data-doc-ref` 행) · `?sort=title&dir=asc` 와 `dir=desc` 가 **행 순서 역전**(정렬 실측·결정론) ·
   `GET /category/bogus` 404.**
**C. ext-apps MCP App 번들 — #12 유지 + #13 흔적**
11. App 도구 `_meta.ui.resourceUri`(item·category 는 없음). 12. `resources/list` 두 uri. 13. `resources/read` = 번들
   클라이언트 App. **14(신규). 번들에 #13 흔적**(`data-category`[카드 클릭] + `data-sort`[정렬] + `status_category`[도구 호출]).
**D. 순수 모듈 단위(md/mermaid) — #12 유지**(md-render·mermaid SVG·fallback).
**E. enumerate 단위(node, 브라우저 없이) — #13 신규**
15. 4 enumerate 각 `total` == `computeWikiStats()` 해당 키(**카운트==목록 동치, 드리프트 0**).
16. `listSprints` items 의 status ∈ {완료,진행}·lastUpdated 가 타임스탬프(정렬 가능). 진행중 sprint(#13, 미완료
   체크박스 잔존)는 "진행"·과거 완주 sprint 는 "완료" — 단위 검증은 "전부 status ∈ {완료,진행}"·"최소 1개 완료"
   로(과대특정 회피·정직). 17. 모든 enumerate 의 모든 `ref` 가 `getDoc(repoRoot, ref)` non-null
   (라운드트립 — 목록↔문서 링크 무결성).
**smoke PASS = #13 종료조건.** (호스트 iframe 실렌더·클릭·정렬 = 서버서 확인 불가 → §10 정직: 순수 모듈·서버는 node
결정론 실측까지, "열림/클릭/정렬 동작"은 사용자 Claude Desktop 확인 영역 — #11~#12 경계 계승.)

## 6. verify_command (결정론 — 드리프트를 잡는 명령 집합)
repo 루트에서:
```sh
# (a) 도구 정확히 4개 (registerAppTool 2 + server.registerTool 2[item·category]) + App 전환 유지
test "$(( $(grep -c 'registerAppTool(' services/m1-mcp-app-dashboard/src/server.js) + $(grep -c 'server.registerTool(' services/m1-mcp-app-dashboard/src/server.js) ))" = 4
test "$(grep -c 'registerAppResource(' services/m1-mcp-app-dashboard/src/server.js)" = 2

# (b) 데이터레이어 LLM/네트워크 0 (매치 없어야 PASS) — 기존 불변 + enumerate 도 read-only
! grep -rEi 'anthropic|openai|claude|fetch\(|https?://|api[_-]?key' services/m1-mcp-app-dashboard/src/wiki-stats.js
grep -q 'export function listSprints' services/m1-mcp-app-dashboard/src/wiki-stats.js   # #13 enumerate
grep -q 'export function listSkills' services/m1-mcp-app-dashboard/src/wiki-stats.js
grep -q 'export function listConcepts' services/m1-mcp-app-dashboard/src/wiki-stats.js
grep -q 'export function listProjects' services/m1-mcp-app-dashboard/src/wiki-stats.js

# (b2) 순수 모듈 3종에 node:fs 의존 0 (매치 없어야 PASS) — 불변
! grep -E "from \"node:|require\('node:" services/m1-mcp-app-dashboard/src/render-html.js
! grep -E "from \"node:|require\('node:" services/m1-mcp-app-dashboard/src/md-render.js
! grep -E "from \"node:|require\('node:" services/m1-mcp-app-dashboard/src/mermaid-svg.js

# (c) 순수 render/md/mermaid 에 외부 CDN/원격 0 (매치 없어야 PASS)
! grep -rEi 'src="https?://|href="https?://|cdn\.|googleapis|unpkg|jsdelivr' services/m1-mcp-app-dashboard/src/render-html.js services/m1-mcp-app-dashboard/src/md-render.js services/m1-mcp-app-dashboard/src/mermaid-svg.js

# (c2) #13 기능 증거: 카드 클릭·카테고리·정렬·새로고침
grep -q 'data-category' services/m1-mcp-app-dashboard/src/render-html.js             # 카운트 카드 클릭
grep -q 'data-sort' services/m1-mcp-app-dashboard/src/render-html.js                 # 정렬 표 th
grep -q 'data-doc-ref' services/m1-mcp-app-dashboard/src/render-html.js              # 목록 행 → 문서
grep -q 'data-nav-refresh' services/m1-mcp-app-dashboard/ui/app-runtime.js           # 새로고침
grep -q 'status_category' services/m1-mcp-app-dashboard/ui/app-runtime.js            # 카드 클릭→도구 호출

# (d) 빌드 게이트 — 데이터레이어 + UI 번들 둘 다
( cd services/m1-mcp-app-dashboard && npm run build && test -f dist/wiki-stats.json && test -f dist/dashboard.html && test -f dist/list.html )
# (d2) 번들에 #13 흔적 + 외부 리소스 참조 0
grep -q 'data-category' services/m1-mcp-app-dashboard/dist/dashboard.html
! grep -Ei 'src="https?://|href="https?://|cdn\.|unpkg|jsdelivr' services/m1-mcp-app-dashboard/dist/dashboard.html

# (e) smoke — A + B + C + D + E 전부 PASS (§5)
( cd services/m1-mcp-app-dashboard && npm run smoke )
```
전부 통과 = spec 준수. 하나라도 실패 = 드리프트/미완성 → 고치고 재판정(§10 정직: 가짜 PASS 금지).

## 7. 다음 sprint(#14) 후보 (이 spec 범위 밖)
- **차트 강화** — 카테고리별 추세/타임라인 차트(인라인 SVG), op 분포 도넛 등.
- **편집(에딧/저장)** — 뷰어에서 md 편집·`writeFileSync` 저장(write 도구 신설, 게이트·검증). 읽기→쓰기 invariant 확장.
- 검색/필터 · mermaid 추가 타입(sequence) SVG.
