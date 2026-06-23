# T8 — 진화 (skill, §6-5) — 정직한 fix / no-fix 판정

부모: [[sprints/2026-06-23-224945-ingest-autonomous-agents/sprint]]

## 할 일 — dogfood 결과에 따른 정직한 진화
§6-5 = "같은 성격 작업을 2회+ skill 없이 했으면 skill 생성/수정". 이번은 skill **이미 있음** → 초점은 **수정(fix) 여부**:
- dogfood 에서 스킬 절차/검증절의 **구멍이 드러났으면** → SKILL.md 를 **fix**(무엇을·왜·before/after 기록). 유효한 진화.
  후보 점검: (a) 검증절에 touch 수 추세/측정 항목이 없음? (b) cross-update "대상 아님" 케이스의 명시 절차? (c)
  source 페이지에 fetch date 등 메타 누락 방지? (d) 검증절 명령이 skill 폴더(SKILL.md) resolve 를 다루나?
- **구멍이 없었으면** → "검증절 8항목 PASS, 절차 충분 → 개선 불요"로 **정직 기록**(없는 문제 날조 금지).
- 어느 쪽이든 [[log]] 에 skill 한 줄(fix 내용 or no-fix 사유) append. sprint 종료.

## 검증 (PASS 조건)
- [ ] 진화 판정이 dogfood 실측 근거에 기반(fix 면 diff, no-fix 면 8항목 PASS 근거).
- [ ] sprint.md checkpoint 전부 [x], 결과 절 채움 → 종료 선언.
