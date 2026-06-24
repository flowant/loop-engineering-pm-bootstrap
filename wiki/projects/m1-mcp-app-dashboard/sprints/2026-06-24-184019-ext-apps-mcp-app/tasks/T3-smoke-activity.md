# T3 — smoke ext-apps 검증 + activity

**checkpoint**: C5~C6. **op**: build 검증(smoke) + activity(헤드라인 기록).

**할 일**:
- **C5** `smoke.js` 에 **C 부(ext-apps UI 리소스)** 추가:
  - C1. `tools/list` 의 status_dashboard·status_list 에 `_meta.ui.resourceUri` 존재(= 기대 uri).
  - C2. `resources/list` 에 `ui://m1-dashboard/dashboard.html`·`ui://m1-dashboard/list.html` 존재.
  - C3. `resources/read(dashboard.html)` → HTML 반환 실측: `<!doctype html` · 통계 카드(`<div class="n">…`) · `<svg` 포함. (list.html → op표 포함.)
  - C4. 기존 A(3 도구 tools/call 동치·negative·게이트) · B(--http) 여전히 PASS.
  - `npm run build` 선행(dist 게이트) → `npm run smoke` → **PASS 실측**(FAIL 이면 FAIL 기록·수정, 가짜 PASS 금지 §10).
- **C6** activity(op=build, 5W1H, 실측 수치) + [[index]] + README 상태 + spec 상태 갱신.

**완료조건**: smoke 전부 PASS(ext-apps C 부 포함) 실측. resources/read 가 통계 포함 HTML 반환 확증.
