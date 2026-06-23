# T5 — spine 갱신 + **스킬 검증절 8항목 실행** (스킬 절차 7 + 검증절)

부모: [[sprints/2026-06-23-224945-ingest-autonomous-agents/sprint]]

## 할 일
- [[index]] 갱신: 신규 source·concept 등록(축 B 에 agent-components), 갱신 concept 의 한 줄 요약 보강, Sprints/Activities.
- [[log]] 에 `## [YYYY-MM-DD HH:MM KST] ingest | <소스명> → <요약>` append.
- **dogfood 의 핵심**: [[skills/ingest-source]] 의 **검증절 8항목을 실제로 실행**하고 표로 PASS/FAIL 기록:
  1 도달성 · 2 합성 · 3 cross-update · 4 링크resolve(빠른 lint 한 줄 실행) · 5 orphan0 · 6 raw정직 · 7 log파싱 · 8 정직.

## 검증 (PASS 조건)
- [ ] index·log 갱신으로 신규 페이지 도달 가능(검증절 #1).
- [ ] 스킬의 lint 한 줄 명령 실제 실행 → UNRESOLVED 0(placeholder/오탐 제외) 확인(검증절 #4·#5·#7).
- [ ] 8항목 PASS/FAIL 을 sprint 로그/activity 에 명시 기록(FAIL 있으면 고치고 재판정).
