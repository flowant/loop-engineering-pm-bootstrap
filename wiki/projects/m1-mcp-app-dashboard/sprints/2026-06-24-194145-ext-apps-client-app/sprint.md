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
- [ ] C2 dev dep(vite·vite-plugin-singlefile) + vite.config.js
- [ ] C3 src/render-html.js(순수 render 분리) + render.js 리팩터(FS 래퍼만)
- [ ] C4 ui/ 클라이언트 App ×2 (dashboard·list: html+js)
- [ ] C5 scripts/build-ui.mjs + package.json build(데이터레이어+UI 둘 다)
- [ ] C6 server.js — registerAppResource 가 dist/<app>.html(번들 App) 읽어 반환
- [ ] C7 smoke C 부 갱신(번들 클라이언트 App 실측: `<script type=module`·App 흔적·인라인 CSS/SVG·외부링크 0)
- [ ] C8 build+smoke 검증 → activity + sprint 로그/결과 + README/spec/index
- [ ] C9 retro + skill build-mcp-tool v3("ext-apps App=정적 아닌 클라이언트 번들")

## task 인덱스
- (단일 컨텍스트로 충분 — 별도 tasks/ 분할 없이 checkpoint 로 진행. 필요시 tasks/ lazy 추가.)

## 로그 (프로세스 op 시간축 — §8)
- `2026-06-24-194145` **sprint** 생성(#11). 목표=UI 리소스를 번들 ext-apps 클라이언트 App 으로(정적→클라이언트). recall=#8~#10·ext-apps App API 실측. spec #11 갱신(spec-first, C1).

## 결과
(완료 시 기록 — smoke 실측 수치·verify_command·게이트 negative·정직 경계.)
