# T4 — smoke 실측 + verify_command + activity

> sprint [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/sprint]] · checkpoint C5.

## 목표
코드의 결정론 검증 게이트(smoke + verify_command)를 **실측**하고(가짜 PASS 금지, §10), build 를 activity 로 기록.

## 한 것 / 결과 (실측)
- **smoke** `npm run smoke` → **PASS 8/8**: 핸드셰이크·도구 1개·이름 status_dashboard·JSON parse·6 키 정수·sprints≥1·**동치(도구결과==재계산)**·산출물 존재.
- **verify_command 4/4**: (a) 도구 수 grep=1 · (b) 데이터레이어 LLM/네트워크 0 · (c) 빌드 산출물 생성 · (d) 게이트 negative(dist 숨기면 `isError`).
- **verify_command 가 드리프트 2건 포착(정직)**:
  1. grep count=2 — `server.js` **주석에 도구명 리터럴 중복** → 주석 재작성으로 1 정정(spec-first 의 verify_command 가 실제로 작동함을 시연).
  2. negative test **하네스 cwd 버그**(코드 무관)로 `mv dist` 복원이 `&&` 체인 단절로 누락 → 즉시 복원(**내 테스트 실수도 기록**).
- **activity** [[activities/2026-06-24-172006-build-m1-mcp-dashboard]] 작성(헤드라인 build op → activity, §8) + [[index]] 등록.

## 결과 (검증)
- **smoke PASS = sprint 종료조건 충족.** ✓ 모든 실측값 정직 기록(드리프트·내 실수 포함). ✓
