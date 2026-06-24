# sprint #11 — UI 리소스를 진짜 ext-apps **클라이언트 App**(번들)으로 (build op)

> 프로젝트 = [[projects/m1-mcp-app-dashboard/README]] · spec = [[projects/m1-mcp-app-dashboard/spec]] ·
> 직전 sprint = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-184019-ext-apps-mcp-app/sprint]] (#10) ·
> skill = [[skills/build-mcp-tool]] · 규약 = 루트 `CLAUDE.md` §0.1·§6·§8·§10.

## 목표
#10 은 `status_dashboard`·`status_list` 를 ext-apps App 도구(`_meta.ui.resourceUri` + `registerAppResource`)로
만들었으나 **UI 리소스 HTML 이 "데이터 구워넣은 정적 HTML"** 이라 — **Claude Desktop 에서 시각 대시보드가
안 열렸다**(모델이 JSON 을 글로 요약만, UI iframe 미렌더). 진짜 원인: ext-apps MCP App 의 UI 리소스는
**정적 HTML 이 아니라 ext-apps "클라이언트 App"**(`import { App } from "@modelcontextprotocol/ext-apps"` →
`connect()` 핸드셰이크 → 도구 결과 수신 → `render(data)` → DOM)이어야 호스트가 App 세션을 만들어 렌더한다.
정적 HTML 은 이 클라이언트 부트스트랩이 없어 호스트가 세션을 못 만들어 미렌더.

**이번 sprint(#11)**: UI 리소스를 **번들된 ext-apps 클라이언트 App** 으로 만든다 = Claude Desktop 에서 실제로
열리게. (#10 서버측은 맞았고[`registerAppTool`·`registerAppResource`], 클라이언트 App 이 없었던 게 결함.)

## 맥락 (recall — #8~#10)
- #8 MVP(stdio·도구1·뷰 없음) → #9 도구3+로컬HTTP plain-HTML 뷰 → #10 ext-apps App 도구(서버측 O, 정적 HTML).
- 데이터레이어 `wiki-stats.js` 는 #8 이후 **불변**(결정론·LLM 0·네트워크 0·read-only). 이번에도 안 고친다.
- ext-apps 실 API 실측: 클라이언트 export `.`(`App`)·`./app-bridge`; 서버 `./server`. App API =
  `new App({name,version})` · `app.ontoolresult=(params)=>{}`(params.content·isError) · `app.connect()` ·
  `app.callServerTool({name,arguments})→CallToolResult`. (capabilities 는 app 이 도구 제공자일 때만 — 결과 수신엔 불필요.)

## checkpoint (재개점)
- [x] C1 sprint #11 생성 + spec #11 갱신(spec-first)
- [x] C2 dev dep(vite·vite-plugin-singlefile) + vite.config.js
- [x] C3 src/render-html.js(순수 render 분리, node:fs 0) + render.js 리팩터(FS 래퍼만) — 동작 보존 29/29
- [x] C4 ui/ 클라이언트 App ×2 (dashboard·list: html+js) — 검증된 m1 패턴
- [x] C5 scripts/build-ui.mjs + package.json build(데이터레이어+UI 둘 다) — dist/{dashboard,list}.html 생성
- [x] C6 server.js — registerAppResource 가 dist/<app>.html(번들 App) readFileSync
- [x] C7 smoke C 부 갱신(번들 클라이언트 App 실측: `<script type=module`·App 흔적·인라인 CSS/SVG·외부 ref 0)
- [x] C8 build+smoke 검증(30/30·게이트 negative·verify FAILED=0) → activity + sprint 로그/결과 + README/spec/index
- [x] C9 retro + skill build-mcp-tool **v3**("ext-apps App=정적 아닌 번들 클라이언트 App") dogfood-fix

## task 인덱스
- (단일 컨텍스트로 충분 — 별도 tasks/ 분할 없이 checkpoint 로 진행. 필요시 tasks/ lazy 추가.)

## 로그 (프로세스 op 시간축 — §8)
- `2026-06-24-194145` **sprint** 생성(#11). 목표=UI 리소스를 번들 ext-apps 클라이언트 App 으로(정적→클라이언트). recall=#8~#10·ext-apps App API 실측. spec #11 갱신(spec-first, C1).
- `2026-06-24-195617` **build** 헤드라인(activity=[[activities/2026-06-24-195617-build-ext-apps-client-app]]). C2~C8 완주: vite dep + 순수 render-html.js 추출 + ui/ 클라이언트 App ×2 + build-ui.mjs(vite-singlefile) + server 가 dist/<app>.html 읽음 + smoke C 부. **smoke 30/30**·게이트 negative·verify FAILED=0 실측.
- `2026-06-24-195617+` **retro**: 목표 달성 — UI 리소스가 번들 클라이언트 App(`<script module`·connect·외부 ref 0)
  으로 교체됨(smoke 30/30·게이트 negative·verify FAILED=0). #10 이 안 열린 진짜 원인(정적 HTML=클라이언트 부트스트랩
  부재→호스트 App 세션 못 만듦)을 규명·교정. 교훈: **"서버측 노출 O"가 "열림"은 아니다**(#10 반례) — App 모드는
  번들 클라이언트 App 요건까지 충족해야. 새 발견: 순수 render(node:fs 0) 분리가 서버·브라우저 공유의 전제.
- `2026-06-24-195617+` **skill**: build-mcp-tool **v3** dogfood-fix — v2 의 (A) 절차("정적 HTML 구워넣기")가 틀렸음
  드러나 절차 4(A)·5(A)·검증절 교정(번들 클라이언트 App + 순수 render 분리 + 외부 리소스참조 판정). 핵심 불변 ①~⑤
  무변경(데이터레이어·게이트·smoke·spec-first 그대로)=일반성 재실증. 새 skill 아닌 기존 보강(ingest #3·#10 v2 와 동형).

## 결과 (실측 — 정직)
- **smoke PASS 30/30**(#10 29 → +1 list mime 별도 check). C 부: read(dashboard) `mime=text/html;profile=mcp-app`·
  `<script type=module`=true·`<svg`=true·외부 ref=false·len 325828 · read(list) script=true·외부 ref=false·len 324600.
- **번들 실측**(dist/dashboard.html 337KB): `<script type="module"` ×1 · ext-apps 흔적(callServerTool·connect·
  status_dashboard·ontoolresult) · 인라인 CSS(`--accent`) · 인라인 `<svg` · **외부 리소스 참조(src/href/url=http) 0**.
- **verify_command (a)~(e) 전부 PASS(FAILED=0)** — (a4) 리소스 dist readFileSync + 클라이언트 App import + connect ·
  (b2) render-html node:fs 0(브라우저 번들 가능) · (d) 빌드 게이트(wiki-stats.json + dashboard.html + list.html).
- **게이트 negative**: 산출물 숨기면 status_dashboard isError=true + 리소스 read = 503 게이트 HTML(번들 script 없음) → 복원.
- **★ 정직 경계 ★**: 서버 = "리소스가 번들된 ext-apps 클라이언트 App HTML 노출"까지 실측. 호스트 iframe 실렌더
  ="열림"은 서버서 확인 불가 → 사용자 Claude Desktop 확인(rebuild·재시작). #10 정적이 안 열린 진짜 원인(클라이언트
  부트스트랩 부재)을 #11 이 교정.
- **갭/skill**: G15 닫힘 후보(ext-apps App=정적 아닌 **번들 클라이언트 App**) → build-mcp-tool **v3** dogfood-fix(C9, retro).
