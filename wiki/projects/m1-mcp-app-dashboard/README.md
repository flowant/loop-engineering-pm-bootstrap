# 프로젝트: m1-mcp-app-dashboard

> 이 위키의 **첫 프로젝트 namespace**(§2.3/§4). 지금까지(sprint #1~#7)는 전부 공통 위키유지였고,
> 이 프로젝트가 메서드론을 **실제 코드 제품 빌드**에 처음 적용한다.
> 상위 규약 = 루트 `../../../CLAUDE.md` · 프로젝트 폴더 규칙 = [[projects/README]].

## 목표 (범위)
**로컬 MCP 서버 형태의 대시보드** — 실제 ponderloft m1 대시보드의 **간략판(로컬·단순)**. 이 데모
repo 자기 자신의 `wiki/` 상태(sprint·activity·skill·concept·source·project 카운트)를 **결정론
데이터레이어**로 읽어, **stdio MCP 서버**의 도구로 노출한다. (자기참조 미니어처 — m1 이 ponderloft 를
노출한 것의 PoC 판.)

## 코드 ↔ 위키 분리 (★ 중요 컨벤션 ★)
- **코드** = repo 루트 **`services/m1-mcp-app-dashboard/`** (위키 콘텐츠 아님 — `wiki/` 안에 두지 않음).
- **위키 아티팩트(markdown)** = 이 폴더 `wiki/projects/m1-mcp-app-dashboard/` (spec·README·sprint·concept).
- 분리 정본 = 루트 `CLAUDE.md` §1(디렉터리 맵 services/) + §0.1(코드/위키 분리). ponderloft 정통의 PoC 판.

## 구조
```
wiki/projects/m1-mcp-app-dashboard/   # 위키 아티팩트 (이 폴더)
├── README.md          # 이 파일 — 목표·범위·상태
├── spec.md            # 빌드 spec (무엇을·verify_command) — Run 전 작성(methodology-first)
├── sprints/           # 프로젝트 전용 sprint
│   └── 2026-06-24-170740-bootstrap-mcp-dashboard/   # sprint #8
├── concepts/  (lazy)  # 프로젝트 전용 개념
├── sources/   (lazy)  # 프로젝트 전용 자료
└── skills/    (lazy)  # 프로젝트 전용 skill

services/m1-mcp-app-dashboard/        # 코드 (repo 루트 — 위키 밖)
├── package.json                      # deps: sdk ^1.29 + ext-apps; devDeps: vite + vite-plugin-singlefile
├── vite.config.js                    # viteSingleFile(ui/<app>.html → dist/<app>.html 인라인 번들)
├── ui/{dashboard,list}.{html,js}     # ext-apps 클라이언트 App 소스(번들 전)
├── ui/app-runtime.js                 # #12: 브라우저 뷰 라우터(home↔item 백스택 + event delegation)
├── src/{wiki-stats.js,render-html.js,render.js,build.js,server.js}  # render-html.js=순수(node:fs 0)
├── src/md-render.js                  # #12: 순수 hand-rolled 마크다운→HTML(라이브러리 0, node:fs 0)
├── src/mermaid-svg.js                # #12: 순수 hand-rolled flowchart/graph→SVG 문자열(미지원=fallback)
├── src/save.js                       # #15: 유일 writer(게이트 G2~G4·G6·explicit-pathspec git) — wiki-stats read-only 와 격리
└── scripts/{build-ui.mjs,smoke.js}
```

## 빌드 대상 (MVP — sprint #8)
- **로컬 stdio MCP 서버** (공식 `@modelcontextprotocol/sdk`, stdio only — 원격/OAuth/HTTP 제외).
- **결정론 데이터레이어** — `wiki/` 읽어 통계 JSON(LLM 0, read-only).
- **도구 1개**: `status_dashboard` — 위키 상태 통계 반환.
- **빌드 게이트**: `dist/wiki-stats.json` 존재해야 도구가 데이터 제공(`existsSync`). `npm run build` 선행.
- **smoke**: `npm run smoke`(stdio JSON-RPC `tools/list`+`tools/call`) = 코드 결정론 검증 게이트.

## 상태
- **sprint #8 (완료)**: namespace 생성 + spec-first + MCP scaffold + status_dashboard + smoke. **smoke PASS 8/8 · verify_command 4/4**(실측). 도구 1개·stdio only·뷰 없음(MVP). 상세 = sprint.md 결과/회고 절.
- **sprint #9 (완료)**: 도구 2개 추가(`status_list`=activities op별 그룹·`status_item({id})`=drill-down) + **로컬 `--http` plain-HTML 대시보드 뷰**(카운트 카드 + 인라인 SVG + op별 표, 외부 CDN 0). 총 **3 도구** + 보이는 뷰 = 최소 대시보드 완성. **smoke PASS 22/22 · verify_command 5/5 · curl GET / 200**(실측). 코드 추가 = `src/render.js` 신규 + `wiki-stats.js`·`server.js`·`smoke.js` 확장. 상세 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/sprint]].
- **sprint #10 (완료)**: #9 뷰가 (B) 로컬 HTTP 라 **Claude Desktop 에서 안 열림** → `status_dashboard`·`status_list` 를 **ext-apps MCP App 도구**(`registerAppTool`, `_meta.ui.resourceUri = ui://m1-dashboard/{dashboard,list}.html`) + **`registerAppResource` ×2**(위키 live 읽어 render.js 로 HTML 구워넣기, **정적**·CSP-safe)로 전환. **smoke PASS 29/29**. 단 — UI 리소스가 **정적 HTML** 이라 호스트가 App 세션을 못 만들어 **여전히 미렌더**(#11 이 진짜 원인 규명·교정). 상세 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-184019-ext-apps-mcp-app/sprint]].
- **sprint #11 (완료)**: #10 정적 HTML 이 안 열린 **진짜 원인 = ext-apps App 의 UI 리소스는 정적이 아니라 ext-apps 클라이언트 App**(import App→`connect`→`ontoolresult`/`callServerTool`→render→DOM)이어야 호스트가 App 세션을 만들어 렌더. UI 리소스를 **번들된 클라이언트 App**(`ui/{dashboard,list}.{html,js}` → `vite-plugin-singlefile` → `dist/<app>.html`)으로 교체 + 순수 `render-html.js` 분리(node:fs 0=브라우저 번들 가능, 서버·클라이언트 App 공유) + server 가 `dist/<app>.html` `readFileSync` 반환. **smoke PASS 30/30**·게이트 negative·verify FAILED=0·번들 실측(`<script type=module`·ext-apps 흔적·인라인 CSS/SVG·외부 ref 0). 정직: 서버측 "번들 클라이언트 App HTML 노출"까지 확증, **호스트 실렌더는 사용자 확인 영역**(rebuild·재시작). 상세 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-194145-ext-apps-client-app/sprint]].
- **sprint #12 (완료)**: #11 정적 뷰(단색·카드6·항목클릭불가·본문 raw `<pre>`)를 **상호작용 뷰어 + 다색 리디자인**으로. (1) op 11색칩+카드 5톤 다색·**sources 카드 제거**(5키, 데이터레이어 6키 불변). (2) 항목/related/`[[ref]]` 클릭 → `status_item` → **한 iframe drill-down**(home↔item 백스택·"뒤로", `ui/app-runtime.js` event delegation). (3) **hand-rolled 마크다운 렌더**(`src/md-render.js` 순수·라이브러리 0: 제목·표·목록·코드펜스·blockquote·hr·frontmatter·강조·`[[wikilink]]`). (4) **hand-rolled mermaid SVG**(`src/mermaid-svg.js`: flowchart/graph TD/TB/LR/RL/BT 만 SVG, sequence 등은 fallback — 정직). (5) 데이터레이어 read-only `getDoc`/`resolveDoc` 추가(기존 함수 불변)+`status_item` 일반화(stem+ref)+`--http /doc/<ref>`. **smoke PASS 63/63**·verify_command 14/14(드리프트 0)·샘플 flowchart=[[concepts/wiki-operations]]. **읽기 전용**(편집은 #13). 정직: 순수모듈/서버 node 결정론 실측까지, 호스트 실렌더·클릭은 사용자 확인 영역. 상세 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-201950-rich-viewer-redesign-nav/sprint]].
- **sprint #13 (완료)**: #12 의 **죽은 카운트 카드**를 m1 처럼 살림 — 카운트 카드 5키 클릭(`data-category`) → **카테고리 목록 뷰**(activities=op표 재사용·그 외 4=`status_category` enumerate) → 행 클릭(`data-doc-ref`)→문서(getDoc)→뒤로 **백스택**. 데이터레이어 **enumerate**(`listSprints/Skills/Concepts/Projects`+`listCategory`, read-only·LLM 0)로 일반화 — **카운트==목록 동치**(`status_category(cat).total == computeWikiStats[cat]`, 드리프트 0). **새 도구 `status_category`**(총 **4 도구**). **새로고침 버튼**(`data-nav-refresh` 도구 재호출)+뒤로 헤더 chrome. **정렬 표**(`<th>` `data-sort` 클릭, 재페치 0·desc=asc 역순=결정론). **smoke PASS 85/85**·verify_command 18/18. status 정직(frontmatter 부재 → 폴더명 ts·체크박스 파생·신호 없으면 ""). **읽기 전용**(편집은 다음). 상세 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-210202-card-drilldown-category-refresh/sprint]].
- **sprint #14 (완료)**: 카드 옆 **단일 카운트 막대**(카드 숫자와 중복)를 **의미 있는 인라인 SVG 차트 3종**으로 교체·확장 — **donut**(live sprint status 분포 — 빌드 중 완료13/진행1, #14 완주 후 14완료[Σ==14 동치 견고·1세그먼트 graceful], `stroke-dasharray` 링+중앙 total+범례)·**sparkline**(일자별 activity 추세 live, `polyline`+area+dots)·**hbars**(op 분포 live, `OP_COLORS` 재사용) + `.charts` 그리드 레이아웃(카드 5 drill-down #13 유지). 데이터레이어 **집계 3함수**(`sprintStatusCounts`·`activitiesByDay`·`opCounts`+`computeDashboard`, read-only·LLM 0·기존 함수 위에 얹어 단일 status/op 출처) — **Σ집계==카운트 동치**(스칼라/목록/집계 = 같은 드리프트 게이트 3형태·차트 수치 날조 0). `status_dashboard` payload 를 `computeDashboard`(6키+charts)로 확장(도구 4·게이트 불변·클라 App 무변경). 인라인 SVG/CSS only(외부 CDN/라이브러리 0·CSP-safe)·순수 렌더 node:fs 0·색은 render 단일 팔레트(데이터=색 무관). **smoke PASS 104/104**·verify_command 전수 PASS. **읽기 전용**(편집은 다음). 정직: 순수모듈/서버 node 결정론까지, 호스트 실렌더는 사용자 확인 영역. 상세 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-213905-inline-svg-charts/sprint]].
- **sprint #15 (완료) — m1 parity 도달**: read-only invariant 를 처음 **게이트된 쓰기**로 확장 = 뷰어 **✎ 편집**(md+mermaid 펜스 저장). 새 도구 **`status_page_save({ref,body,baseSha256,commit?})`**(총 **5 도구**, 유일 writer `src/save.js`·wiki-stats read-only 와 격리) = m1 **deny-by-default 게이트**: **G1** `ALLOW_WRITE=1`·stdio 일 때만 등록(안 켜면 `tools/list` 부재=읽기전용 기본)·**G2** `resolveDoc`+`realpathSync` 경로 confine(`..`·심링크·위키 밖 거부)·**G3** frontmatter 서버권위(클라 body 의 가짜 메타 무효—디스크 것 재부착)·**G4** sha256 낙관 동시성(불일치=conflict 거부)·**G6** explicit-pathspec git(`add -- <rel>`·`add -A` 금지)+audit(`dist/save-audit.jsonl` gitignored). 클라 에디터: `canWrite` 프로브(거부될 save→존재=writable)·in-place textarea+디바운스 라이브 미리보기·dirty 가드·저장 후 재로드. **smoke PASS 121/121**·게이트 negative **실측**(OFF=도구0·conflict·path 거부·G3 권위·라운드트립 무손실[sha 불변])·검증 임시파일 finally 삭제(실위키 무변경). 정직 경계: `commit:true` 실 git 은 smoke 비주장(buildGit*Args 단위+audit)·App 실렌더/편집 클릭은 사용자 영역. **사용자 활성**: Claude Desktop config 의 이 서버에 `"env":{"ALLOW_WRITE":"1"}` 추가 → `npm run build` → 재시작. 상세 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-221131-gated-page-editing/sprint]].
- **다음(sprint #16 후보)**: 차트 상호작용(donut 세그먼트 클릭→카테고리·hover 툴팁) · 검색/필터 · live vs 빌드-스냅샷 drift 노출 · 편집 확장(새 페이지 생성·commit UI·diff 미리보기).

## 관련
- 첫 sprint = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/sprint]]
- spec = [[projects/m1-mcp-app-dashboard/spec]]
- [[index]] · [[projects/README]] · 루트 `CLAUDE.md`
