# spec — m1-mcp-app-dashboard (sprint #10: ext-apps MCP App — Claude Desktop 에서 열림)

> **methodology-first**: 이 spec 은 빌드 **Run 전에** 쓴다(실제 m1 s9 교훈 — spec 없이 Run
> 직행하면 SSoT 드리프트). 빌드는 이 spec 을 만족해야 한다. `verify_command`(§6)가 드리프트를 잡는다.
> 코드 위치 = repo 루트 `services/m1-mcp-app-dashboard/`(위키 밖, §0.1). 위키 아티팩트 = 이 폴더.
> **이력**: #8 = MVP(stdio·도구 1·뷰 없음). #9 = 도구 3 + 로컬 HTTP plain-HTML 뷰.
> **#10(이 spec)** = `status_dashboard`·`status_list` 를 **ext-apps MCP App 도구**로(`_meta.ui.resourceUri`
> + `registerAppResource`) → **Claude Desktop 에서 시각 대시보드가 열린다**(호스트 iframe 렌더).
> 관련: [[projects/m1-mcp-app-dashboard/README]] · sprint=[[projects/m1-mcp-app-dashboard/sprints/2026-06-24-184019-ext-apps-mcp-app/sprint]]

## 0. 문제 (왜 #10 이 필요했나)
#9 는 뷰를 **(B) 로컬 HTTP plain-HTML** 로 만들었다 — 도구는 JSON 만 반환하고 **MCP App UI 가 없다**.
∴ 사용자가 Claude Desktop 에 붙여도 **대시보드가 안 열린다**. 실제 ponderloft m1 은 **(A) ext-apps MCP App**:
도구가 `_meta.ui.resourceUri` 를 선언하면 호스트(Claude Desktop)가 그 UI 리소스를 **iframe 으로 렌더 = 열림**.
Claude Desktop 지원 확인: extension `io.modelcontextprotocol/ui` · MIME `text/html;profile=mcp-app`.

## 1. 무엇을 빌드하나 (sprint #10 범위)
**로컬 stdio MCP 서버**가 이 데모 repo **자기 자신의 `wiki/`** 상태를 노출하되, **대시보드를 진짜 MCP App** 으로:
- **전송 = 로컬 stdio(기본, MCP).** **원격·Cloudflare 터널·OAuth·bearer·외부 네트워킹·외부 CDN 전부 제외**.
- 도구 **3개**(이름·계약 #9 와 동일): `status_dashboard` · `status_list` · `status_item({id})`.
- **App 도구 전환**: `status_dashboard`·`status_list` = **ext-apps App 도구**(`registerAppTool`, `_meta.ui.resourceUri`).
  각자 UI 리소스(`registerAppResource`)를 가리킨다 → 호스트가 iframe 으로 **시각 렌더**.
  - `status_dashboard` → `ui://m1-dashboard/dashboard.html` (카운트 카드 + 인라인 SVG + op별 activity 표).
  - `status_list` → `ui://m1-dashboard/list.html` (op 그룹 activity 표 standalone).
  - `status_item` = **JSON 전용 유지**(drill-down — 정적 iframe·navigation 0 환경에 UI 부적합, 모델용 데이터만).
- **UI 리소스 HTML = 데이터 구워넣기**: 리소스 핸들러가 위키를 **live 로 읽어**(`computeWikiStats`+`listActivities`)
  HTML 을 생성(데이터가 HTML 안에 박힘 → iframe 이 그대로 렌더). **기존 `render.js` 재사용**. **CSP-safe**:
  외부 CDN/스크립트/네트워킹 0, 인라인 SVG/CSS, **정적 렌더(인라인 JS·postMessage·client lib 0)**.
  iframe 라우팅이 없으므로 item 제목은 **정적 텍스트**(링크 아님 — `--http` 뷰만 `/item/` 링크 유지).
- **`--http` 뷰는 보너스로 남김**(dev/curl 검증용 — smoke B 가 계속 커버). 자기참조 미니어처(m1↔ponderloft) 유지.

## 2. 컴포넌트 (코드 = `services/m1-mcp-app-dashboard/`)
```
services/m1-mcp-app-dashboard/
├── package.json          # type:module; deps: @modelcontextprotocol/sdk ^1.29.0 + @modelcontextprotocol/ext-apps; scripts: build·smoke·start
├── src/
│   ├── wiki-stats.js     # 데이터레이어: computeWikiStats·listActivities·getActivity (LLM 0·네트워크 0·read-only) — #8 이후 불변
│   ├── render.js         # 뷰 렌더: renderDashboard({itemLinks})·renderList·renderItem → 인라인 HTML(SVG/CSS, 외부 CDN 0). #10: itemLinks 옵션·renderList 추출(DRY)
│   ├── build.js          # npm run build: dist/wiki-stats.json (빌드 산출물 + 게이트 마커)
│   └── server.js         # stdio MCP 서버. #10: status_dashboard·status_list = registerAppTool(_meta.ui.resourceUri) + registerAppResource ×2; status_item = registerTool(JSON); existsSync 게이트; --http 뷰
└── scripts/
    └── smoke.js          # npm run smoke: A(stdio 3 도구) + B(--http) + C(ext-apps UI 리소스) → PASS/FAIL
```

## 3. 데이터레이어 계약 (`wiki-stats.js`) — #8 이후 불변 (결정론·LLM 0·네트워크 0·쓰기 0)
- `computeWikiStats(repoRoot)` → 6 키 카운트(`sprints`·`activities`·`skills`·`concepts`·`sources`·`projects`) + `generatedFrom:"wiki/"`.
- `listActivities(repoRoot)` → activities op별 그룹(op = 결정론 파생: `op = **X**` 라인 → title 키워드 → slug 첫 토큰 → `other`). `{entity,groupedBy,generatedFrom,total,groups:[{op,count,items:[{id,timestamp,title}]}]}`, `Σcount==total`.
- `getActivity(repoRoot, id)` → activity 1개 drill-down(안전 패턴 `^\d{4}-\d{2}-\d{2}-\d{6}-[a-z0-9-]+$`). 없으면 null.
- (App 전환은 **server/render 층만** 바꾼다 — 데이터레이어는 그대로. 도구 결과·뷰·smoke 가 같은 함수 공유 = 동치의 근거.)

## 4. 빌드 게이트 불변식 (m1 미러) — App 도구 + UI 리소스 read 둘 다
- `npm run build` → `dist/wiki-stats.json` 생성(빌드 산출물 = **게이트 마커**).
- **3 도구 전부**(App 2 + JSON 1) + **UI 리소스 read 2** + HTTP `GET /`: `existsSync(dist/wiki-stats.json)` 거짓이면 거부
  (도구=`isError`, 리소스 read=게이트 HTML[renderGate], HTTP=503). 참이면 **live 데이터레이어 결과** 반환(산출물=게이트, 데이터=live).
- ∴ 빌드 없이는 도구도 UI 리소스도 뷰도 데이터를 못 준다.

## 5. 검증 게이트 — `npm run smoke` (코드의 결정론 검증, 위키 lint 에 해당)
아래를 **전부** 통과해야 PASS(하나라도 실패 = FAIL, 정직히 FAIL 기록·수정):
**A. stdio MCP (JSON-RPC) — #9 와 동일·불변**
1. 서버 stdio spawn → 핸드셰이크. `tools/list` → 도구 **정확히 3개**(status_dashboard·status_list·status_item).
2. `status_dashboard` → 6 키 정수 ≥ 0, `sprints ≥ 1`, **동치**(== `computeWikiStats()`).
3. `status_list` → `total ≥ 1`, `Σcount == total`, **동치**(== `listActivities()`).
4. `status_item({유효 id})` → id 일치·title·body. 없는 id → `isError`(negative).
5. 빌드 산출물 `dist/wiki-stats.json` 존재.
**B. 로컬 HTTP 뷰 (보너스) — #9 와 동일**
6. `--http 127.0.0.1:0` spawn → `GET /` 200·`text/html`·통계 숫자·op 표·`<svg`. `GET /item/<유효>` 200·title. `<bogus>` 404.
**C. ext-apps MCP App (UI 리소스 노출) — #10 신규 (★ 이번 sprint 의 종료조건 ★)**
7. `tools/list` 의 **status_dashboard 에 `_meta.ui.resourceUri == "ui://m1-dashboard/dashboard.html"`**,
   status_list 에 `_meta.ui.resourceUri == "ui://m1-dashboard/list.html"`.
8. `resources/list` 에 두 uri(`ui://m1-dashboard/dashboard.html`·`ui://m1-dashboard/list.html`) 존재.
9. `resources/read(dashboard.html)` → contents[0]: `mimeType == "text/html;profile=mcp-app"` · `text` 가 **HTML 실측**:
   `<!doctype html` 포함 · 통계 카드(`<div class="n">${sprints}</div>`) 포함 · `<svg` 포함.
   `resources/read(list.html)` → op 표(`activities — op`) 포함.
10. 게이트 negative: 산출물 숨기면 App 도구 `isError` + 리소스 read 가 게이트 HTML(503 문구) → 복원.
**smoke PASS = 이번 sprint #10 종료조건.** (실렌더=호스트 iframe 은 서버서 확인 불가 → §10 정직: "UI 리소스 올바르게 노출"까지만 주장.)

## 6. verify_command (결정론 — 드리프트를 잡는 명령 집합)
repo 루트에서:
```sh
# (a) 도구 정확히 3개 (App 도구 registerAppTool + JSON 도구 server.registerTool 합)
test "$(( $(grep -c 'registerAppTool(' services/m1-mcp-app-dashboard/src/server.js) + $(grep -c 'server.registerTool(' services/m1-mcp-app-dashboard/src/server.js) ))" = 3
# (a2) 3 도구 이름 전부 등록됨
for t in status_dashboard status_list status_item; do grep -q "\"$t\"" services/m1-mcp-app-dashboard/src/server.js; done
# (a3) App 전환 증명 — _meta.ui.resourceUri 선언 + UI 리소스 등록 (이게 "열림"의 핵심)
grep -q 'resourceUri' services/m1-mcp-app-dashboard/src/server.js
test "$(grep -c 'registerAppResource(' services/m1-mcp-app-dashboard/src/server.js)" = 2
grep -q 'ui://m1-dashboard/dashboard.html' services/m1-mcp-app-dashboard/src/server.js

# (b) 데이터레이어 LLM/네트워크 0 — read-only·결정론 증명 (매치 없어야 PASS)
! grep -rEi 'anthropic|openai|claude|fetch\(|https?://|api[_-]?key' services/m1-mcp-app-dashboard/src/wiki-stats.js

# (c) 뷰에 외부 CDN/원격 0 — 인라인 only 증명 (매치 없어야 PASS)
! grep -rEi 'src="https?://|href="https?://|cdn\.|googleapis|unpkg|jsdelivr|cloudflare' services/m1-mcp-app-dashboard/src/render.js

# (d) 빌드 게이트 — 산출물 존재 (existsSync)
( cd services/m1-mcp-app-dashboard && npm run build && test -f dist/wiki-stats.json )

# (e) smoke — A(stdio 3 도구) + B(--http) + C(ext-apps UI 리소스) 전부 PASS (§5)
( cd services/m1-mcp-app-dashboard && npm run smoke )
```
전부 통과 = spec 준수. 하나라도 실패 = 드리프트/미완성 → 고치고 재판정(§10 정직: 가짜 PASS 금지).

## 7. 다음 sprint(#11) 후보 (이 spec 범위 밖)
- App ↔ 서버 **상호작용**(postMessage/app-bridge) — item drill-down 을 iframe 안에서 클릭 가능하게(정적→동적).
- live vs 빌드-스냅샷 drift 노출 도구 · 필터/검색 파라미터 · 다른 entity(sprints) App 뷰.
