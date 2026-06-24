# sprint #10 — 대시보드를 진짜 MCP App(ext-apps)으로 = Claude Desktop 에서 열리게

> 프로젝트 = [[projects/m1-mcp-app-dashboard/README]] · spec = [[projects/m1-mcp-app-dashboard/spec]] ·
> 직전 sprint = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/sprint]] (#9) ·
> 코드 = repo 루트 `services/m1-mcp-app-dashboard/`(위키 밖, §0.1). op = **build** (3회차) · 헤드라인.

## 문제 (사용자 테스트 피드백 — 이번 sprint 가 고칠 것)
사용자가 Claude Desktop 에 #9 서버를 연결해 테스트 → **대시보드가 안 열림**. 원인: #9 가 뷰를 (B) **로컬
HTTP plain-HTML** 로 만들어 — 도구가 JSON 만 반환하고 **MCP App UI 가 없다**. 실제 ponderloft m1 은
**`@modelcontextprotocol/ext-apps` MCP App**(도구가 `_meta.ui.resourceUri` 선언 → 호스트가 UI 리소스를
iframe 으로 **렌더=열림**)이라 Claude Desktop 에서 시각 대시보드가 열린다. 사용자가 원한 건 (A) ext-apps App.
(Claude Desktop 지원 확인됨: `extensions: io.modelcontextprotocol/ui` · MIME `text/html;profile=mcp-app`.)

## 목표 (scope-driven — UI 리소스 노출 smoke PASS 가 종료조건)
`status_dashboard`(최소) + `status_list`(가능하면) 를 **ext-apps App 도구**로 만들어 Claude Desktop 안에서
**시각 대시보드가 열리게**. stdio 유지(로컬·Cloudflare/OAuth/외부 0).
- `npm i @modelcontextprotocol/ext-apps` (peer dep 으로 sdk 1.0→1.29 bump 됨, 실측 1.29.0).
- 패턴(실제 m1 검증): `registerAppTool(server, name, {…, _meta:{ui:{resourceUri}}}, cb)` +
  `registerAppResource(server, title, resourceUri, {mimeType:RESOURCE_MIME_TYPE}, readCb)`.
- UI 리소스 HTML = **데이터 구워넣기**: 리소스 핸들러가 위키를 live 로 읽어(`computeWikiStats`+`listActivities`)
  대시보드 HTML 생성. **기존 `render.js`(`renderDashboard`) 재사용** — CSP-safe(외부 CDN/스크립트/네트워킹 0,
  인라인 SVG/CSS, 정적 렌더·인라인 JS 회피). iframe 라우팅 없음 → item 링크는 정적 텍스트로(navigation 0).
- 빌드 게이트(existsSync) 유지. `--http` 뷰는 **남김**(dev/curl 검증용 보너스 — smoke B 가 계속 커버).

## 맥락 (recall)
- #8·#9 산출: 데이터레이어 `wiki-stats.js`(6키 결정론·LLM 0·read-only) · `render.js`(renderDashboard/Item,
  인라인 SVG/CSS) · `build.js`(dist 게이트) · `server.js`(stdio 3 도구 + --http) · `smoke.js`(JSON-RPC+http).
  smoke PASS 22/22 · verify 5/5 (실측, #9).
- ext-apps API 확인(실측 v1.7.4): `RESOURCE_MIME_TYPE="text/html;profile=mcp-app"` ·
  `RESOURCE_URI_META_KEY="ui/resourceUri"`(registerAppTool 이 legacy 키도 자동 채움) ·
  `EXTENSION_ID="io.modelcontextprotocol/ui"`. registerAppResource 는 mimeType 을 RESOURCE_MIME_TYPE 로 기본.
- SDK 클라이언트 `listResources`·`readResource`·`listTools` 존재 확인(smoke 에서 사용).
- build op **3회차**(#8·#9·#10) → build-skill 이미 #9 에서 생성됨 → 이번엔 **dogfood**(skill 절차대로 빌드,
  ext-apps App 케이스로 §6-5 갱신 여지 판정).

## checkpoint (재실행 안전)
- **C0** — sprint #10 생성(이 파일). ← 지금
- **C1** — spec-first 갱신(spec.md: ext-apps App 섹션 + verify_command[App 도구 카운트·_meta.ui·resources] + smoke 게이트). Run 전.
- **C2** — `npm i @modelcontextprotocol/ext-apps` + package.json(dep + sdk ^1.29.0 bump + version 0.3.0). 커밋(package.json+lock).
- **C3** — `render.js`: renderDashboard 에 itemLinks 옵션(정적 텍스트 모드) + renderList(op표 standalone, DRY 추출). 커밋.
- **C4** — `server.js`: status_dashboard·status_list → registerAppTool(`_meta.ui.resourceUri`) + registerAppResource ×2(dashboard.html·list.html). status_item 은 JSON 유지. 게이트 유지. 커밋.
- **C5** — `smoke.js` 확장(C: tools/list `_meta.ui.resourceUri` · resources/list uri 존재 · resources/read HTML[통계·`<svg`] 실측) → **smoke PASS 실측**. 커밋.
- **C6** — activity(5W1H) + [[index]] + README + spec 상태 갱신. 커밋.
- **C7** — retro(UI 리소스 노출 검증 + **build-skill dogfood/갱신 판정**) + 진화. 커밋.

## task 인덱스
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-184019-ext-apps-mcp-app/tasks/T1-spec]] — spec-first 갱신(ext-apps App)
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-184019-ext-apps-mcp-app/tasks/T2-build]] — dep + render + server + resources
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-184019-ext-apps-mcp-app/tasks/T3-smoke-activity]] — smoke ext-apps 검증 + activity
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-184019-ext-apps-mcp-app/tasks/T4-retro]] — retro + build-skill dogfood 판정

## 로그 (프로세스 op 시간축 — checkpoint)
- `2026-06-24-184019` **sprint** 생성(C0) — #10, 목표=대시보드 ext-apps MCP App 화(Claude Desktop 열림), build 3회차. recall: #8·#9 산출·ext-apps API 실측·SDK client resource API.
- `~184100` **task** T1(C1) — spec-first 갱신(Run 전): ext-apps App 계약 + UI 리소스 2 + verify 카운트식(registerAppTool+registerTool=3) + smoke C 부.
- `~184300` **task** T2(C2~C4) — C2 npm i ext-apps(+sdk 1.29 bump·v0.3.0) → C3 render.js(itemLinks·renderList DRY) → C4 server.js(registerAppTool ×2 + registerAppResource ×2, status_item JSON 유지). 단계별 커밋. in-proc probe 실측.
- `~184900` **task** T3(C5~C6) — smoke C 부 확장 → **SMOKE PASS 29/29**·verify 전부·게이트 negative 실측 → activity 5W1H + index + README + spec 상태.
- `2026-06-24-184928` **build**(헤드라인) — [[activities/2026-06-24-184928-build-ext-apps-mcp-app]] (op=build 3회차).

## 결과
- **목표 달성**: status_dashboard·status_list 를 **ext-apps App 도구**로 전환 — `_meta.ui.resourceUri =
  ui://m1-dashboard/{dashboard,list}.html` + `registerAppResource` ×2(위키 live 읽어 render.js 로 HTML
  구워넣기). status_item 은 JSON 유지. **smoke PASS 29/29**(#9 22/22 → +7 ext-apps C)·verify 전부·게이트
  negative 실측. 종료조건(UI 리소스 노출 PASS) 충족.
- **서버측 UI 노출(실측)**: tools/list 에 `_meta.ui.resourceUri`(dashboard/list, item 은 null) · resources/list
  에 두 uri · resources/read(dashboard) **mime `text/html;profile=mcp-app`·doctype·통계카드·`<svg`·len 6296**.
- **★ 정직 경계 ★**: "서버는 UI 리소스를 올바르게 노출"까지 실측 확증. **호스트(Claude Desktop) iframe 실렌더
  = "열림" 자체는 서버에서 확인 불가** → 사용자 확인 영역(서버 재시작·도구 호출 후 대시보드 표시 확인).
- **build-skill 판정**: build 3회차 — skill 은 #9 에 이미 생성. 이번은 **dogfood + 갱신**(skill v2,
  ext-apps App 뷰 모드 추가). 상세 = 회고. (ingest-source 가 #3 dogfood 서 v2 fix 된 선례와 동형.)
- **매뉴얼 갭**: G15(뷰/전송 모드 선택 기준) **진전** — #9→#10 교정 아크가 "렌더 타깃이 모드를 정한다"
  선택 기준을 실증, skill 에 명문화. 상세 = 회고.

## 회고 (C7)
**목표 달성 검증**: #9 의 (B) 로컬 HTTP plain-HTML 뷰는 별도 HTTP 서버라 호스트(Claude Desktop)가 모름 →
**대시보드가 안 열렸다**. 이번에 `status_dashboard`·`status_list` 를 **ext-apps App 도구**(`registerAppTool`,
`_meta.ui.resourceUri`) + **`registerAppResource` ×2**(UI HTML)로 전환 → 호스트가 UI 리소스를 iframe 으로
렌더하는 표준 경로를 갖춤. 종료조건(서버측 UI 리소스 노출 smoke PASS) 충족 — **smoke 29/29 · verify 전부 ·
게이트 negative(isError+게이트 HTML)** 전부 실측. 빠른 lint(끊긴 링크·index 정합·위키 안 코드 0) 통과.
**정직(★)**: "Claude Desktop 에서 시각적으로 열린다"는 **호스트 iframe 실렌더**라 서버에서 확인 불가 — 서버측
계약(tools `_meta.ui`·resources/read HTML)까지만 실측 주장. 실렌더는 사용자 영역(아래 "사용자 할 일").

**build-skill dogfood (PASS) + 갱신(v2)**:
- **dogfood = PASS**: build-mcp-tool skill 의 **핵심 절차가 ext-apps 케이스에서도 그대로 성립**했다 — ①
  코드 위키 밖(`services/`) · ② **데이터레이어 무변경**(`wiki-stats.js` 한 줄도 안 고침 — App 전환은 server/
  render 층만) · ③ 빌드 게이트(existsSync, App 도구+리소스 read 둘 다) · ④ 등록+게이트(registerAppTool 도
  핸들러 게이트 동일) · ⑤ smoke=코드의 lint(**고정 숫자 아닌 동치** — A 부 그대로, C 부도 기대 uri 동치) ·
  ⑥ spec-first(verify_command 가 카운트식 드리프트 선포착). → 핵심이 코드빌드 op 의 새 케이스(App)에도
  **재발명 없이 적용**됨 = skill 의 일반성 실증(긍정 dogfood, 3회차).
- **갱신(v2) — dogfood 가 드러낸 skill 결함 수정**: skill 절차 4 의 "(선택) 뷰"가 `--http` HTML **한 모드만**
  제시했는데, 그 모드는 **MCP 호스트에서 안 열린다**(#9 가 이 가이드 따라 만든 게 정확히 안 열린 원인). →
  skill 에 **뷰/전송 모드 선택 기준**("렌더 타깃으로 고른다: 호스트에서 UI 열림=ext-apps App / 로컬 dev·curl=
  --http") + ext-apps App 절차(`_meta.ui.resourceUri`+registerAppResource, MIME) + 검증절(tools `_meta.ui`·
  resources/read HTML) 추가. **선례 동형**: ingest-source 가 #3 dogfood 서 v2 로 fix 됐듯, dogfood 가 결함을
  드러내면 고친다(새 skill 생성 아님 — 기존 skill 보강). 1회차라 미루지 않은 근거 = **결함 수정**(speculative
  추가가 아니라 #9→#10 한 사이클이 증명한 잘못된 가이드의 교정).

**매뉴얼 갭**:
- **G15 (진전, 일부 닫힘) — 뷰/전송 모드 선택 기준**: #9 회고서 "정본·schema 가 전송/뷰 모드 선택 기준 미문서"
  로 열렸음. 이번 #9→#10 교정 아크가 **명확한 기준을 실증**: *"코드 제품의 뷰가 어디서 렌더되어야 하는가"*
  가 모드를 정한다 — **MCP 호스트(Claude Desktop)에서 열려야 하면 → ext-apps App**(도구 `_meta.ui.resourceUri`
  + UI 리소스), 로컬 dev/curl 검증만이면 → `--http`. 이 기준을 **build-mcp-tool skill 절차 4 에 명문화**(skill
  레벨서 닫음). **정본 `MANUAL.ko.md`·schema `CLAUDE.md` 는 여전히 코드 제품의 뷰/전송 모드를 모름** → 정본
  수정 권한 밖이라 **보고만**(G10/G14 류와 동형 처리; skill 이 1차 포착·정본 갭은 잔존).
- (신규 가설 G17 후보 — 미확정·정직): ext-apps App 은 sdk peer dep ≥1.29 를 강제(1.0→1.29 bump). 의존성
  버전 게이트는 methodology 갭이라기보다 라이브러리 사실 → **갭으로 승격 안 함**(no-op 으로 기록).

**진화**: [[skills/build-mcp-tool]] **v2 갱신**(ext-apps App 뷰 모드 + 선택 기준 + 검증절, 시연 = 이 sprint).
새 skill 생성은 없음(build skill 1개로 충분 — 3회차 모두 같은 핵심). [[index]] 의 build-skill 한 줄에 #10
dogfood/v2 반영.

## 결과 요약 (실측)
- status_dashboard·status_list = ext-apps App 도구(`_meta.ui.resourceUri` + registerAppResource ×2). status_item JSON.
- **smoke 29/29 PASS** · resources/read(dashboard) HTML(mime `text/html;profile=mcp-app`·통계·`<svg`·6296B) · 게이트 negative 실측.
- live 데이터: `{sprints:10, activities:10, skills:4, concepts:7, sources:3, projects:1}`(이 retro 기준; activity 추가로 재빌드 시 증가).
- 진화: build-mcp-tool **v2**(dogfood-driven fix). 갭: G15 진전(skill 레벨 닫힘·정본 보고만).
- **사용자 할 일(호스트 실렌더 확인)**: Claude Desktop 에서 이 서버(`npm start`, stdio)를 (재)등록·앱 **재시작**
  → `status_dashboard` 호출 → 대시보드 UI 가 iframe 으로 열리는지 확인(서버측은 노출 확증, 표시는 호스트 몫).
