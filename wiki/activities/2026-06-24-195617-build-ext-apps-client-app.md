# activity — UI 리소스를 번들된 ext-apps **클라이언트 App** 으로: Claude Desktop 에서 실제로 열림 (build, sprint #11)

> op = **build**(4회차 — #8 MVP·#9 뷰+도구2·#10 ext-apps App[정적]에 이어). 헤드라인.
> sprint = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-194145-ext-apps-client-app/sprint]] (#11) ·
> 직전 activity = [[activities/2026-06-24-184928-build-ext-apps-mcp-app]] (#10 build) ·
> 프로젝트 = [[projects/m1-mcp-app-dashboard/README]] · spec = [[projects/m1-mcp-app-dashboard/spec]]

## 5W1H
- **누가**: 운영 에이전트(Claude Opus 4.8, 1M) + 사용자(Claude Desktop 테스트 피드백·검증된 패턴 제공·검수).
- **언제**: 2026-06-24 19:41(sprint #11 생성) ~ 19:56(클라이언트 App 전환 + smoke 30/30 완료).
- **어디서**: 코드 = repo 루트 `services/m1-mcp-app-dashboard/`(위키 밖, §0.1). 위키 아티팩트 =
  `wiki/projects/m1-mcp-app-dashboard/`. 브랜치 `validate/run-3-1-3-2`.
- **무엇을**: #10 은 `status_dashboard`·`status_list` 를 ext-apps App 도구로 만들었으나 **UI 리소스 HTML 이
  "데이터 구워넣은 정적 HTML"** 이라 **Claude Desktop 에서 시각 대시보드가 안 열렸다**(모델이 JSON 을 글로
  요약만, UI iframe 미렌더). 이번에 UI 리소스를 **번들된 ext-apps 클라이언트 App** 으로 교체:
  `import { App } from "@modelcontextprotocol/ext-apps"` → `connect()` 핸드셰이크 → `ontoolresult`/
  `callServerTool` 로 도구 결과 수신 → `render(data)` → DOM. `vite-plugin-singlefile` 로 인라인 단일 HTML 번들.
- **왜**: ext-apps MCP App 의 UI 리소스는 **정적 HTML 이 아니라 ext-apps "클라이언트 App"** 이어야 호스트가
  App 세션을 만들어 렌더한다. 정적 HTML 은 클라이언트 부트스트랩(connect 핸드셰이크)이 없어 호스트가 App
  세션을 못 만들어 미렌더. #10 은 **서버측만 맞았고**(`registerAppTool`·`_meta.ui`·`registerAppResource`),
  클라이언트 App 이 없던 게 결함. (ext-apps export: 클라이언트 `.`(`App`)·`./app-bridge` · 서버 `./server`.)

### 무엇을(어떻게) — 사람 프롬프트 (verbatim, 발췌)
> "#10 이 status_dashboard·status_list 를 ext-apps App 도구로 만들었으나 — **리소스 HTML 이 '데이터 구워넣은
> 정적 HTML'** 이라 **Claude Desktop 에서 시각 대시보드가 안 열렸다** … 진짜 원인 … UI 리소스는 정적 HTML 이
> 아니라 ext-apps '클라이언트 App' 이어야 호스트가 렌더한다. 실제 작동하는 m1 의 UI 는 `import { App } from
> "@modelcontextprotocol/ext-apps"`(클라이언트)로 호스트와 핸드셰이크(connect) → 도구 결과 수신 →
> render(data) → DOM 하는 JS App 이고, **vite-plugin-singlefile 로 인라인 HTML 1개로 번들**된다 … 아래
> **검증된 패턴(실제 m1 에서 발췌) 그대로** 써라 … `app.ontoolresult = draw` … `app.connect().then(() => …
> app.callServerTool(...))` … render 는 기존 `src/render.js` 의 대시보드 HTML 생성 로직 재사용 … 검증:
> resources/read(dashboard) → 이번엔 `<script type=\"module\"` 포함 + ext-apps 클라이언트 흔적 + 인라인
> CSS·SVG, 외부 CDN/http 링크 0 … 정직 경계: 호스트 iframe 실렌더('열림')는 서버서 확인 불가 — '리소스가
> 번들된 ext-apps 클라이언트 App HTML 을 노출' 까지만 실측 주장, 실제 열림은 사용자 Claude Desktop 확인."

### 어떻게 — LLM 응답 (짧은 요약)
§2.5 루프대로: sprint #11 생성 → recall(#8~#10 산출·ext-apps **클라이언트** App API 실측: `App`·`connect`·
`ontoolresult(params.content/isError)`·`callServerTool`) → **spec-first 갱신**(#11 = 정적→클라이언트 번들) →
단계별 커밋(C1 sprint+spec → C2+C3 vite dep + **순수 render-html.js 추출**[node:fs 0=브라우저 번들 가능] →
C4+C5 ui/ 클라이언트 App ×2 + scripts/build-ui.mjs[vite-singlefile] → C6+C7 server 가 dist/<app>.html 읽음 +
smoke C 부 갱신). 검증된 패턴(App lifecycle) 그대로 적용. 각 단계 git commit(명시 경로만·`git add -A` 금지).

## 빌드 산출물 (코드 — `services/m1-mcp-app-dashboard/`, 위키 밖)
- `package.json` — devDep **vite·vite-plugin-singlefile** 추가 · `build` = 데이터레이어(`src/build.js`) +
  UI 번들(`scripts/build-ui.mjs`) 직렬 · v0.3→**0.4.0** · description = 번들 클라이언트 App.
- `vite.config.js`(신규) — `viteSingleFile`, `root=ui/`, `outDir=../dist`, `emptyOutDir:false`, `input=env.INPUT`.
- `ui/{dashboard,list}.{html,js}`(신규) — ext-apps **클라이언트 App** 소스. html 셸(`<div id=app class=wrap>` +
  `<script type=module>`) + js(App lifecycle: `ontoolresult`/`connect`/`callServerTool` → render-html → innerHTML).
  dashboard 은 `status_list` 도 `callServerTool` 로 받아 op 표까지. 차트=인라인 SVG, 외부 CDN 0.
- `src/render-html.js`(신규) — **순수 render**(데이터-in→HTML-string-out, **node:fs 의존 0**). STYLE/esc/layout/
  svgBars/renderOpTable/dashboardBody/listBody/itemBody + 클라이언트 App fragment 엔트리(renderDashboardHTML·
  renderListHTML). 서버(--http)·클라이언트 App 둘 다 공유 = 동치·DRY.
- `src/render.js` — 순수부를 render-html 로 이관, FS 데이터 읽어 full-page layout 만(--http 전송용 래퍼).
- `scripts/build-ui.mjs`(신규) — 각 app `INPUT=ui/<app>.html` vite build → `dist/<app>.html`(인라인 단일).
- `src/server.js` — registerAppResource ×2 가 **번들 `dist/<app>.html`(클라이언트 App) `readFileSync`** 반환
  (#10 정적 구워넣기 교체). 게이트/번들 미존재시 게이트 HTML. status_item·--http·빌드 게이트 불변.
- `scripts/smoke.js` — **C 부 갱신**: #10 정적 카드 검사 → **번들 클라이언트 App** 실측(doctype·`<script
  type=module`·ext-apps 흔적·인라인 CSS/SVG·외부 리소스참조 0).

## 결과 (실측 — 정직)
- **smoke**: `npm run smoke` → **PASS 30/30**(#10 29 → +1: list mime 별도 check 분리). C 부 실측:
  read(dashboard) `mime=text/html;profile=mcp-app` · **`<script type=module`=true · `<svg`=true · 외부 ref=false ·
  len 325828** · read(list) **script=true · 외부 ref=false · len 324600**(svgBars tree-shake 로 `<svg` 없음 — 정직히 미요구).
- **번들 실측**(dist/dashboard.html 337KB): `<script type="module"` ×1 · ext-apps 흔적(`callServerTool`·`connect`·
  `status_dashboard`·`ontoolresult`) · 인라인 CSS(`--accent` ×4) · 인라인 `<svg` · **외부 리소스 참조
  (src/href/url=http) 0**. (번들 lib 의 https 문자열[json-schema $id·UA `Cloudflare` 감지]은 **리소스 로드가
  아님** → CSP 무관. 단순 substring 스캔이 아니라 리소스 참조 기준으로 판정 — false-positive 회피.)
- **verify_command**: (a) 도구 3 · (a2) 이름 · (a3) App 전환(resourceUri·registerAppResource×2) · (a4) **#11 핵심**
  (리소스 dist readFileSync + 클라이언트 App import + connect) · (b) 데이터레이어 LLM/네트워크 0 · (b2) **render-html
  node:fs 0**(브라우저 번들 가능) · (c) render-html 외부 CDN 0 · (d) 빌드 게이트(wiki-stats.json + dashboard.html +
  list.html) · (d2) 번들 `<script module`·외부참조 0 · (e) smoke 30/30 — **전부 PASS(FAILED=0)**.
- **게이트 negative(정직)**: 산출물 숨기면 status_dashboard **isError=true** + 리소스 read = **503 게이트
  HTML(번들 script 없음)** 확증 후 복원.
- **데이터(live)**: `{sprints:11, activities:11, skills:4, concepts:7, sources:3, projects:1}`.
- **위생**: `node_modules/`·`dist/`(번들 html 포함) `.gitignore` 미추적(소스·package.json/lock 만 커밋). push 0.
- **★ 정직 경계 ★**: 서버측 = "리소스가 **번들된 ext-apps 클라이언트 App HTML 을 노출**"(`<script module`·App
  흔적·외부 ref 0)까지 **실측 확증**. **호스트(Claude Desktop) iframe 실렌더 = "열림" 자체는 서버서 확인 불가**
  → 사용자 Claude Desktop 확인 영역(rebuild·재시작 후).

## 매뉴얼 갭 (retro 에서 상세 — 보고만)
- **G15 닫힘 후보 (정적 vs 클라이언트 App)**: #10 의 build-skill v2 가 "ext-apps App = `_meta.ui.resourceUri` +
  `registerAppResource` + **정적 HTML 구워넣기**" 라 적었으나 — 정적 HTML 은 **호스트가 App 세션을 못 만들어
  미렌더**였다(#10 이 정확히 안 열림). 즉 ext-apps App 의 UI 리소스는 **정적이 아니라 번들된 클라이언트
  App**(import App→connect→render, vite-singlefile)이어야 한다. build-skill **v3** 가 절차 4(A) 를 이걸로 교정 = retro.
- **build-skill dogfood**: build 4회차. skill v2 의 (A) 절차가 정적이라 **틀렸음**이 드러남 → v3 dogfood-fix
  (ingest #3·#10 v2 와 동형 — 새 skill 아닌 기존 보강). 데이터레이어·핵심 불변 ①~⑤ 는 또 무변경(일반성 재실증).

## 관련
[[projects/m1-mcp-app-dashboard/spec]] · [[projects/m1-mcp-app-dashboard/README]] · [[skills/build-mcp-tool]] ·
루트 `CLAUDE.md` §0.1·§8 · 직전 [[activities/2026-06-24-184928-build-ext-apps-mcp-app]] · [[index]]
