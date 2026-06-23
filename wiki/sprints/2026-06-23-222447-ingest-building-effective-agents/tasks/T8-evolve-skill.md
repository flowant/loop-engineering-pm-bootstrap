# T8 — 진화(skill): ingest-source 생성 + 배선 검증

부모: [[sprints/2026-06-23-222447-ingest-building-effective-agents/sprint]]

## 할 일 — §6-5 정직 판정: ingest 가 이제 **2회차**(sprint #1·#2) → "같은 성격 2회+ 무-skill" **충족**
- `wiki/skills/ingest-source/SKILL.md` 생성. 필수 절(§8): **언제 쓰나 · 입출력 · 절차 ·
  검증절(PASS/FAIL 판정법)**. 검증절 없으면 미완성.
- 절차 = sprint #1·#2 에서 두 번 손으로 한 ingest 를 정형화(fetch/raw → source → concept →
  cross-source → index/log → activity), 비-verbatim·정직·cross-update 규칙 포함.
- §2.4 배선 검증: `.claude/skills → wiki/skills` 심볼릭 링크가 이 새 skill 을 노출하는지 확인
  (이미 wiki/skills 를 가리킴 → 실파일만 두면 발견됨).
- [[index]] Skills 섹션 "(아직 없음)" → 실제 skill 로 갱신. [[log]] 에 `skill` 한 줄.

## 검증 (PASS 조건)
- [ ] SKILL.md 4필수 절 모두(특히 검증절 PASS/FAIL).
- [ ] `.claude/skills/ingest-source/SKILL.md` 가 심볼릭 링크 통해 resolve.
- [ ] index Skills 갱신 + log skill 이벤트.
- [ ] 2회차 트리거 충족 사유 명시(1회차였다면 만들지 않았을 것 — 정직).
