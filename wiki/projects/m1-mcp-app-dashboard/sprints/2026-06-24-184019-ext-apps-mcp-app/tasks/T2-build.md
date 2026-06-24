# T2 — dep + render + server + resources (ext-apps 전환)

**checkpoint**: C2~C4. **op**: build(헤드라인, 코드 산출).

**할 일** (단계별 커밋):
- **C2** `npm i @modelcontextprotocol/ext-apps` (peer dep 으로 sdk 1.29 bump). package.json: dep + sdk `^1.29.0` + version `0.3.0`. 커밋(package.json+package-lock.json — dist/node_modules 금지).
- **C3** `render.js`: `renderDashboard(repoRoot, {…, itemLinks})` — itemLinks=false 면 item 제목을 정적 텍스트로(iframe 라우팅 0). op표 렌더를 `renderOpTable` 로 추출(DRY) → `renderList(repoRoot, opts)` 신규(op 그룹 표 standalone). CSP-safe 유지(외부 CDN/인라인 JS 0). 커밋.
- **C4** `server.js`: import ext-apps/server. status_dashboard·status_list → `registerAppTool(…, {_meta:{ui:{resourceUri}}}, gateCb)`. `registerAppResource` ×2 (`ui://m1-dashboard/dashboard.html`→renderDashboard, `ui://m1-dashboard/list.html`→renderList), 게이트시 renderGate. status_item 은 `server.registerTool` JSON 유지. --http 보너스 유지. 커밋.

**완료조건**: 서버가 status_dashboard·status_list 에 `_meta.ui.resourceUri` 선언 + 그 uri 의 resource 등록. 게이트 유지.
