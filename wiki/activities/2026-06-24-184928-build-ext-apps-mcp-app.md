# activity — 대시보드를 진짜 MCP App(ext-apps)으로: Claude Desktop 에서 열림 (build, sprint #10)

> op = **build**(3회차 — #8 MVP·#9 뷰+도구2 에 이어). 헤드라인.
> sprint = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-184019-ext-apps-mcp-app/sprint]] (#10) ·
> 직전 activity = [[activities/2026-06-24-174048-build-dashboard-view-3-tools]] (#9 build) ·
> 프로젝트 = [[projects/m1-mcp-app-dashboard/README]] · spec = [[projects/m1-mcp-app-dashboard/spec]]

## 5W1H
- **누가**: 운영 에이전트(Claude Opus 4.8, 1M) + 사용자(Claude Desktop 테스트 피드백·목표·검수).
- **언제**: 2026-06-24 18:40(sprint #10 생성) ~ 18:49(ext-apps 전환 + smoke 29/29 완료).
- **어디서**: 코드 = repo 루트 `services/m1-mcp-app-dashboard/`(위키 밖, §0.1). 위키 아티팩트 =
  `wiki/projects/m1-mcp-app-dashboard/`. 브랜치 `validate/run-3-1-3-2`.
- **무엇을**: #9 가 만든 뷰는 **(B) 로컬 HTTP plain-HTML** 이라 도구가 JSON 만 반환·MCP App UI 가 없어
  **Claude Desktop 에서 대시보드가 안 열렸다**. 이번에 `status_dashboard`·`status_list` 를 **ext-apps
  App 도구**(`_meta.ui.resourceUri` + `registerAppResource`)로 전환 → 호스트가 UI 리소스를 iframe 으로
  **렌더 = 열림**. (실제 ponderloft m1 정통 (A) 채택.) status_item 은 JSON 유지.
- **왜**: 사용자가 Claude Desktop 에 #9 서버를 붙여 테스트 → 대시보드가 안 열림. 원인 = (B) 뷰는 별도
  로컬 HTTP 서버라 호스트(Claude Desktop)가 모름. Claude Desktop 은 extension `io.modelcontextprotocol/ui`
  · MIME `text/html;profile=mcp-app` 를 지원 → 도구가 `_meta.ui.resourceUri` 를 선언하고 그 UI 리소스를
  등록해야 호스트가 iframe 으로 렌더한다. 이게 "열림"의 핵심.

### 무엇을(어떻게) — 사람 프롬프트 (verbatim, 발췌)
> "사용자가 Claude Desktop 에 이 서버를 연결해 테스트했더니 **대시보드가 안 열린다**. 원인: #9 가 뷰를
> (B) 로컬 HTTP plain-HTML 로 만들어서 — 도구가 JSON 만 반환하고 **MCP App UI 가 없다**. … 사용자가 원한
> 건 **(A) ext-apps MCP App**. … `status_dashboard`(최소 이것, 가능하면 `status_list` 도) 를 **ext-apps
> App 도구**로 만들어 Claude Desktop 안에서 **시각 대시보드가 열리게** 한다. stdio 유지 … `registerAppTool`
> … `_meta:{ui:{resourceUri}}` … `registerAppResource` … UI 리소스 HTML = 데이터 구워넣기 … **기존
> `render.js`(`renderDashboard`) 를 재사용** … CSP-safe … smoke 갱신·검증: (1) tools/list 에
> `_meta.ui.resourceUri`, (2) resources/list 에 `ui://…/dashboard.html`, (3) resources/read 가 HTML 반환
> (통계 카드·`<svg` 포함 실측), (4) 기존 3 도구 여전히 PASS … '열린다'를 검증 못 하면 … '서버는 UI
> 리소스를 올바르게 노출' 까지만 정직히 주장하고, Claude Desktop 실렌더는 사용자 확인 영역이라 명시."

### 어떻게 — LLM 응답 (짧은 요약)
§2.5 루프대로: sprint #10 생성 → recall(#8·#9 산출·ext-apps API 실측·SDK client resource API) → **spec-first
갱신**(Run 전: App 도구 계약 + UI 리소스 2 + verify 카운트식 수정) → 단계별 커밋(C2 dep+sdk bump → C3 render
itemLinks/renderList → C4 server registerAppTool+registerAppResource ×2 → C5 smoke C 부). ext-apps 실 API 를
설치·실측 확인(`registerAppTool`·`registerAppResource`·`RESOURCE_MIME_TYPE="text/html;profile=mcp-app"`,
sdk peer dep 1.0→1.29). UI 리소스 HTML = **데이터 구워넣기**(핸들러가 위키 live 읽어 render.js 로 생성, 정적·
CSP-safe). 각 단계 git commit(명시 경로만, `git add -A` 금지).

## 빌드 산출물 (코드 — `services/m1-mcp-app-dashboard/`, 위키 밖)
- `package.json` — **`@modelcontextprotocol/ext-apps` ^1.7.4** 추가 · sdk `^1.0.0`→**`^1.29.0`**(ext-apps
  peer dep) · v0.2.0→**0.3.0** · description = ext-apps App(Claude Desktop 열림).
- `src/server.js` — import `@modelcontextprotocol/ext-apps/server`. **status_dashboard·status_list →
  `registerAppTool`** 로 전환, 각각 `_meta.ui.resourceUri = ui://m1-dashboard/{dashboard,list}.html`. 그 두
  uri 의 **`registerAppResource` ×2** — 핸들러가 위키 live 읽어 render.js 로 HTML 생성(게이트시 renderGate).
  **status_item 은 `server.registerTool` JSON 유지**. 빌드 게이트(existsSync)·`--http` 보너스 그대로.
- `src/render.js` — `renderDashboard` 에 **`itemLinks`**(false=정적 텍스트, iframe 라우팅 0)·`viewLabel`
  옵션. op 표 렌더를 **`renderOpTable` 추출**(DRY). **`renderList`** 신규(status_list UI 리소스용 op 표
  standalone). CSP-safe 불변(인라인 SVG/CSS·외부 CDN/JS 0).
- `scripts/smoke.js` — **C 부(ext-apps)** 추가: tools/list `_meta.ui.resourceUri` · resources/list 2 uri ·
  resources/read HTML(mime·doctype·통계카드·`<svg`) 실측. A(stdio 3 도구)·B(--http) 불변.

## 결과 (실측 — 정직)
- **smoke**: `npm run smoke` → **PASS 29/29**(#9 22/22 → +7 ext-apps C). C 부 실측: status_dashboard
  `_meta.ui.resourceUri == ui://m1-dashboard/dashboard.html` · status_list `== list.html` · status_item null ·
  resources/list 에 두 uri · resources/read(dashboard) **mime=`text/html;profile=mcp-app`·doctype·통계카드
  (`<div class="n">10</div>`)·`<svg`·len 6296** · read(list) op 표 len 4285.
- **verify_command**: (a) 도구 카운트 registerAppTool 2 + registerTool 1 = **3** · (a2) 3 도구 이름 · (a3)
  **App 전환 증명**(resourceUri O·registerAppResource=2·dashboard.html O) · (b) 데이터레이어 LLM/네트워크 0 ·
  (c) render 외부 CDN 0 · (d) 빌드 게이트 · (e) smoke 29/29 — 전부 PASS. 위키 안 코드 0 PASS.
- **게이트 negative(정직)**: 산출물 숨기면 status_dashboard **isError=true** + 리소스 read 가 **게이트
  HTML(503·"빌드 산출물 없음")** 확증 후 복원.
- **데이터(live)**: `{sprints:10, activities:10, skills:4, concepts:7, sources:3, projects:1}`. (이 activity
  생성 후 activities 증가 — 도구·뷰·리소스는 live 라 재빌드 시 반영.)
- **위생**: `node_modules/`·`dist/` `.gitignore` 미추적(소스 + package.json/lock 만 커밋). push 0. `.obsidian/` 무관.
- **★ 정직 경계 ★**: 서버측 = "UI 리소스를 **올바르게 노출**"(tools `_meta.ui`·resources/read HTML)까지
  **실측 확증**. **호스트(Claude Desktop) iframe 실렌더 = "열림" 자체는 서버에서 확인 불가** → 사용자 확인 영역.

## 매뉴얼 갭 (retro 에서 상세 — 보고만)
- **G15 진전 (뷰/전송 모드 선택 기준)**: #9 에서 "열림" 휴리스틱 없이 (B) 로컬 HTTP 를 골랐다가 Claude
  Desktop 에서 안 열림 → 이번 (A) ext-apps App 이 **"호스트(Claude Desktop)에서 시각 UI 가 열려야 한다"
  = ext-apps App** 이라는 **명확한 선택 기준**을 줌. build-skill 절차 4(현재 "선택 뷰=로컬 HTTP")에 UI 리소스
  (ext-apps App) 모드를 추가할지 = retro 판정.
- **build-skill dogfood**: build 3회차. skill 은 #9 에 이미 생성 → 이번은 **절차대로 빌드했나**(dogfood) +
  ext-apps App 케이스로 §6-5 갱신 여부 = retro.

## 관련
[[projects/m1-mcp-app-dashboard/spec]] · [[projects/m1-mcp-app-dashboard/README]] · [[skills/build-mcp-tool]] ·
루트 `CLAUDE.md` §0.1·§8 · 직전 [[activities/2026-06-24-174048-build-dashboard-view-3-tools]] · [[index]]
