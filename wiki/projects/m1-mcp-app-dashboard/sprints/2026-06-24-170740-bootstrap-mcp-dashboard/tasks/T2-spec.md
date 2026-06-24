# T2 — spec-first (Run 전)

> sprint [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/sprint]] · checkpoint C3.

## 목표
빌드 코드 한 줄 짜기 **전에** spec 을 쓴다(methodology-first — 실제 m1 s9 교훈: spec 없이 Run 직행 시 SSoT 드리프트).

## 한 것
[[projects/m1-mcp-app-dashboard/spec]] 작성:
- 데이터레이어 계약(6 키 sprints/activities/skills/concepts/sources/projects 의 glob 정의 + 현재 스냅샷 8/8/3/7/3/1).
- 빌드 게이트(dist/wiki-stats.json `existsSync`), smoke 게이트 5 점검(특히 #4 "도구결과==데이터레이어 재계산" 동치 → 고정 숫자 아닌 드리프트 차단).
- **verify_command 4개**(도구 수 grep·LLM-0 grep·빌드 산출물·smoke).

## 결과 (검증)
- spec 이 빌드의 받침점 + verify_command 가 spec↔코드 정합을 결정론으로 점검. ✓
- 현재 카운트(8/8/3/7/3/1)는 불변식 아닌 빌드-시점 live 스냅샷으로 명시(정직). ✓
