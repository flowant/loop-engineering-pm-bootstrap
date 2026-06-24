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
(C7 회고에서 채움)
