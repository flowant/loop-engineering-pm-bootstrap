# T3 — 빌드 (데이터레이어 → build → MCP 서버 → status_dashboard)

> sprint [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/sprint]] · checkpoint C4.

## 목표
spec([[projects/m1-mcp-app-dashboard/spec]])을 구현. 코드는 `services/m1-mcp-app-dashboard/`(위키 밖).

## 한 것
- `src/wiki-stats.js` — 데이터레이어: `wiki/` FS read-only → 6 키 통계(**LLM 0·네트워크 0·쓰기 0**). 경로 헬퍼(cwd 무관).
- `src/build.js` — `npm run build` → `dist/wiki-stats.json`(빌드 산출물 + 게이트 마커).
- `src/server.js` — `McpServer`(stdio, SDK 1.29.0). 도구 `status_dashboard`: `existsSync(dist)` 게이트 통과 시 live 통계 반환.
- `scripts/smoke.js` — SDK `Client` 로 stdio JSON-RPC tools/list + tools/call → 8 점검.
- `npm install`(SDK 93 패키지) + `npm run build` 성공.

## 결과 (검증)
- 빌드 산출물 `{sprints:8,activities:8,skills:3,concepts:7,sources:3,projects:1}` = spec 스냅샷 **일치**. ✓
- `node_modules/`·`dist/` 는 `.gitignore` 로 미추적(소스 6 파일만). ✓
- (smoke·verify 실측은 T4.)
