# spec — m1-mcp-app-dashboard (sprint #11: ext-apps **클라이언트 App** 번들 — Claude Desktop 에서 실제로 열림)

> **methodology-first**: 이 spec 은 빌드 **Run 전에** 쓴다(실제 m1 s9 교훈 — spec 없이 Run
> 직행하면 SSoT 드리프트). 빌드는 이 spec 을 만족해야 한다. `verify_command`(§6)가 드리프트를 잡는다.
> 코드 위치 = repo 루트 `services/m1-mcp-app-dashboard/`(위키 밖, §0.1). 위키 아티팩트 = 이 폴더.
> **이력**: #8 = MVP(stdio·도구 1·뷰 없음). #9 = 도구 3 + 로컬 HTTP plain-HTML 뷰. #10 = ext-apps App
> 도구(`_meta.ui.resourceUri` + `registerAppResource`) — 단 UI 리소스가 **정적 HTML**(데이터 구워넣기).
> **#11(이 spec)** = UI 리소스를 **번들된 ext-apps 클라이언트 App**(`import { App }` → `connect` →
> `ontoolresult`/`callServerTool` → `render`)으로 = Claude Desktop 에서 **실제로 열림**.
> 관련: [[projects/m1-mcp-app-dashboard/README]] · sprint=[[projects/m1-mcp-app-dashboard/sprints/2026-06-24-194145-ext-apps-client-app/sprint]]

## 0. 문제 (왜 #11 이 필요했나)
#10 의 UI 리소스 HTML 은 **데이터를 구워넣은 정적 HTML** 이었다 → Claude Desktop 테스트서 **대시보드가 안
열렸다**(모델이 JSON 을 글로 요약만, UI iframe 미렌더). 진짜 원인: ext-apps MCP App 의 UI 리소스는 정적
HTML 이 아니라 **ext-apps "클라이언트 App"** 이어야 호스트가 App 세션을 만들어 렌더한다. 작동하는 m1 의 UI =
`import { App } from "@modelcontextprotocol/ext-apps"`(클라이언트)로 호스트와 **핸드셰이크(`connect`) → 도구
결과 수신(`ontoolresult`) → `render(data)` → DOM** 하는 JS App 이고, **`vite-plugin-singlefile` 로 인라인
HTML 1개로 번들**된다. 정적 HTML 은 이 클라이언트 부트스트랩이 없어 호스트가 세션을 못 만들어 미렌더.
(ext-apps export: 클라이언트 `.`(`App`)·`./app-bridge` · 서버 `./server`. #10 은 서버측만 맞았다.)

## 1. 무엇을 빌드하나 (sprint #11 범위)
**서버측은 #10 유지**(`registerAppTool`·`_meta.ui.resourceUri`·`registerAppResource` ×2 · stdio 기본 · 3 도구).
바뀌는 것 = **UI 리소스의 내용물**: 정적 구워넣은 HTML → **번들된 ext-apps 클라이언트 App HTML**.
- **클라이언트 App lifecycle**(`ui/<app>.js`): `new App({name,version})` → `app.ontoolresult = draw`(connect 전
  등록 — 호스트가 푸시하는 초기 도구 결과) → `app.connect()` → 미수신이면 `app.callServerTool({name})` 폴백 →
  `draw(result)`: 도구 결과의 `content[].text`(JSON) 파싱 → **기존 render 로직으로 HTML-string 생성** →
  `root.innerHTML = ...`. 차트는 인라인 SVG(외부 CDN 0). connect 실패 시 에러 표시.
- **render 재사용**: 기존 `render.js` 의 HTML-string 생성 로직을 **순수 모듈 `render-html.js`** 로 분리
  (데이터-in → HTML-string-out · **node:fs 의존 0** = 브라우저 번들 가능). 서버측(`render.js` --http)·
  클라이언트 App 둘 다 같은 순수 함수 공유(= 동치의 근거, DRY). CSP-safe: 인라인 SVG/CSS, 외부 CDN/원격 0.
- **번들**(`vite-plugin-singlefile`): UI 소스 `ui/<app>.{html,js}` → `INPUT=ui/<app>.html vite build` →
  `dist/<app>.html` (ext-apps 클라이언트 + app JS + CSS 전부 **인라인 단일 HTML**). dev dep = `vite`·
  `vite-plugin-singlefile`. **데이터레이어 산출물 `dist/wiki-stats.json` 도 유지**(빌드 게이트 마커).
  `npm run build` = 데이터레이어(`src/build.js`) + UI app 번들(`scripts/build-ui.mjs`) 둘 다.
- **서버 리소스 핸들러**: `registerAppResource` 가 `dist/<app>.html`(번들된 클라이언트 App)을
  `readFileSync` 로 읽어 반환(mime `text/html;profile=mcp-app`). (#10 의 "구워넣은 HTML" 을 "번들된 App HTML" 로 교체.)
- **도구 결과(서버)는 #10 유지** — JSON 반환(`{content:[{type:"text",text:JSON.stringify(data)}]}`). App 이 받아 그린다.
- `status_item` = JSON 전용 유지. `--http` 뷰 = 보너스로 유지(서버측 `render.js` full-page, smoke B 가 커버).

## 2. 컴포넌트 (코드 = `services/m1-mcp-app-dashboard/`)
```
services/m1-mcp-app-dashboard/
├── package.json          # type:module; deps: sdk ^1.29 + ext-apps ^1.7; devDeps: vite + vite-plugin-singlefile; scripts: build(데이터+UI)·smoke·start
├── vite.config.js        # #11 신규 — viteSingleFile, root=ui, outDir=../dist, emptyOutDir:false, input=process.env.INPUT
├── ui/                   # #11 신규 — ext-apps **클라이언트 App** 소스 (번들 전)
│   ├── dashboard.html    #   <div id="app"> + <script type=module src=./dashboard.js>
│   ├── dashboard.js      #   App lifecycle → renderDashboardHTML(data) → root.innerHTML
│   ├── list.html         #   status_list App 셸
│   └── list.js           #   App lifecycle → renderListHTML(list)
├── src/
│   ├── wiki-stats.js     # 데이터레이어 — #8 이후 불변(LLM 0·네트워크 0·read-only)
│   ├── render-html.js    # #11 신규 — 순수 render(데이터-in→HTML-string-out, node:fs 0). 서버·클라이언트 App 공유
│   ├── render.js         # 서버측 FS 래퍼(--http full-page) — render-html.js 위임. #11: 순수부 render-html 로 이관
│   ├── build.js          # npm run build(1/2): dist/wiki-stats.json (게이트 마커)
│   └── server.js         # stdio MCP 서버. #11: registerAppResource 가 dist/<app>.html(번들 App) 읽어 반환
└── scripts/
    ├── build-ui.mjs      # #11 신규 — npm run build(2/2): 각 app vite build → dist/<app>.html
    └── smoke.js          # A(stdio 3 도구) + B(--http) + C(ext-apps 번들 클라이언트 App) → PASS/FAIL
```

## 3. 데이터레이어 계약 (`wiki-stats.js`) — #8 이후 불변 (결정론·LLM 0·네트워크 0·쓰기 0)
- `computeWikiStats(repoRoot)` → 6 키 카운트(`sprints`·`activities`·`skills`·`concepts`·`sources`·`projects`) + `generatedFrom:"wiki/"`.
- `listActivities(repoRoot)` → activities op별 그룹. `{entity,groupedBy,generatedFrom,total,groups:[{op,count,items:[{id,timestamp,title}]}]}`, `Σcount==total`.
- `getActivity(repoRoot, id)` → activity 1개 drill-down(안전 패턴). 없으면 null.
- (클라이언트 App 전환은 **render/번들/리소스 층만** 바꾼다 — 데이터레이어·도구 결과 계약은 그대로 = 동치의 근거.)

## 4. 빌드 게이트 불변식 — 데이터레이어 산출물 + UI 번들 둘 다
- `npm run build` → (1) `dist/wiki-stats.json`(게이트 마커) + (2) `dist/dashboard.html`·`dist/list.html`(번들 App).
- **3 도구 전부 + UI 리소스 read 2 + HTTP `GET /`**: `existsSync(dist/wiki-stats.json)` 거짓이면 거부
  (도구=`isError`, 리소스 read=게이트 HTML[renderGate], HTTP=503). UI 리소스 read 는 추가로 `dist/<app>.html`
  존재해야 번들 App 반환(없으면 게이트 HTML). 참이면 live 데이터/번들 App 반환.

## 5. 검증 게이트 — `npm run smoke` (코드의 결정론 검증)
**A. stdio MCP (JSON-RPC) — #9~#10 와 동일·불변**
1. stdio spawn → 핸드셰이크. `tools/list` → 도구 **정확히 3개**.
2. `status_dashboard` → 6 키 정수·동치(== `computeWikiStats()`). 3. `status_list` → `Σcount==total`·동치. 4. `status_item` 유효 id O·없는 id `isError`. 5. `dist/wiki-stats.json` 존재.
**B. 로컬 HTTP 뷰 (보너스) — #9~#10 와 동일**
6. `--http 127.0.0.1:0` → `GET /` 200·통계·op 표·`<svg`. `/item/<유효>` 200. `<bogus>` 404.
**C. ext-apps MCP App — 번들 클라이언트 App (★ #11 종료조건 — #10 정적 대비 핵심 차이 ★)**
7. `tools/list` 의 status_dashboard·status_list 에 `_meta.ui.resourceUri`(== `ui://m1-dashboard/{dashboard,list}.html`), status_item 은 없음. (유지)
8. `resources/list` 에 두 uri 존재. (유지)
9. `resources/read(dashboard.html)` → `mimeType == "text/html;profile=mcp-app"` · `text` 가 **번들된 클라이언트 App HTML 실측**:
   - `<!doctype html` 포함 · **`<script type="module"` 포함**(번들된 클라이언트 App — #10 정적엔 없던 핵심 차이) ·
   - **ext-apps 클라이언트 흔적** 포함(예: `callServerTool` / `status_dashboard` 식별자 — 번들 JS 안) ·
   - **인라인 CSS 흔적**(예: STYLE 의 CSS 변수 `--accent`) · **인라인 SVG 흔적**(`<svg` — svgBars 템플릿) ·
   - **외부 CDN/원격 링크 0**(`src="http`·`href="http`·`url(http`·`cdn`·`unpkg`·`jsdelivr` 매치 0).
   `resources/read(list.html)` 도 동일 = 번들 클라이언트 App(`<script type="module"`).
10. 게이트 negative: 산출물 숨기면 App 도구 `isError` + 리소스 read 가 게이트 HTML(503 문구) → 복원.
**smoke PASS = #11 종료조건.** (실렌더=호스트 iframe 은 서버서 확인 불가 → §10 정직: "리소스가 **번들된
ext-apps 클라이언트 App HTML** 을 노출"까지만 실측 주장. 실제 "열림" = 사용자 Claude Desktop 확인 영역.)

## 6. verify_command (결정론 — 드리프트를 잡는 명령 집합)
repo 루트에서:
```sh
# (a) 도구 정확히 3개 (registerAppTool 2 + server.registerTool 1)
test "$(( $(grep -c 'registerAppTool(' services/m1-mcp-app-dashboard/src/server.js) + $(grep -c 'server.registerTool(' services/m1-mcp-app-dashboard/src/server.js) ))" = 3
# (a2) 3 도구 이름 등록 + (a3) App 전환 증명(_meta.ui.resourceUri + registerAppResource ×2)
for t in status_dashboard status_list status_item; do grep -q "\"$t\"" services/m1-mcp-app-dashboard/src/server.js; done
grep -q 'resourceUri' services/m1-mcp-app-dashboard/src/server.js
test "$(grep -c 'registerAppResource(' services/m1-mcp-app-dashboard/src/server.js)" = 2

# (a4) #11 핵심 — 리소스가 번들 dist/<app>.html 를 읽는다(정적 구워넣기 아님) + 클라이언트 App 소스 존재
grep -q "dist" services/m1-mcp-app-dashboard/src/server.js && grep -q 'readFileSync' services/m1-mcp-app-dashboard/src/server.js
grep -q "@modelcontextprotocol/ext-apps" services/m1-mcp-app-dashboard/ui/dashboard.js   # 클라이언트 App import
grep -q 'app.connect' services/m1-mcp-app-dashboard/ui/dashboard.js                       # connect 핸드셰이크

# (b) 데이터레이어 LLM/네트워크 0 (매치 없어야 PASS)
! grep -rEi 'anthropic|openai|claude|fetch\(|https?://|api[_-]?key' services/m1-mcp-app-dashboard/src/wiki-stats.js
# (b2) 순수 render 모듈에 node:fs 의존 0 (브라우저 번들 가능 — 매치 없어야 PASS)
! grep -E "from \"node:|require\('node:" services/m1-mcp-app-dashboard/src/render-html.js

# (c) render 순수부에 외부 CDN/원격 0 (매치 없어야 PASS)
! grep -rEi 'src="https?://|href="https?://|cdn\.|googleapis|unpkg|jsdelivr|cloudflare' services/m1-mcp-app-dashboard/src/render-html.js

# (d) 빌드 게이트 — 데이터레이어 + UI 번들 둘 다 생성
( cd services/m1-mcp-app-dashboard && npm run build && test -f dist/wiki-stats.json && test -f dist/dashboard.html && test -f dist/list.html )
# (d2) 번들된 dashboard.html 이 클라이언트 App(번들 script) 이고 외부 링크 0
grep -q '<script type="module"' services/m1-mcp-app-dashboard/dist/dashboard.html
! grep -Ei 'src="https?://|href="https?://|cdn\.|unpkg|jsdelivr' services/m1-mcp-app-dashboard/dist/dashboard.html

# (e) smoke — A + B + C(번들 클라이언트 App) 전부 PASS (§5)
( cd services/m1-mcp-app-dashboard && npm run smoke )
```
전부 통과 = spec 준수. 하나라도 실패 = 드리프트/미완성 → 고치고 재판정(§10 정직: 가짜 PASS 금지).

## 7. 다음 sprint(#12) 후보 (이 spec 범위 밖)
- App ↔ 서버 **상호작용**(`app-bridge`·`callServerTool` 로 item drill-down·필터를 iframe 안에서 클릭/입력).
- 다른 entity(sprints) App 뷰 · live vs 빌드-스냅샷 drift 노출 도구.
