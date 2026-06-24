# T4 — §6-5 진화 헤드라인: query 스킬 탄생 정직 판정

> sprint [[sprints/2026-06-24-104711-query-honesty-invariant/sprint]] · task 4/5
> **이번 sprint·아크의 클라이맥스. ingest-source 탄생(§2 #2)과 대칭.**

## 할 일
1. **§6-5 트리거 판정(정직)**: query 가 손-재발명 없이 **2회**(#4·#5) 같은 절차로 수행됐나?
   - #4 절차 vs #5 절차를 나란히 비교 → 같은 절차의 반복인지 사실 확인.
   - **충족이면** 만들고, **아니면**(절차가 매번 달라 정형화 불가하면) 정직히 미생성 + 이유.
   - 없는 반복 날조 금지 / 진짜 반복 회피 금지(§10).
2. **(충족 시) 스킬 생성**: `wiki/skills/query-synthesize/SKILL.md` — 필수 4절:
   - **언제 쓰나** / **입출력** / **절차**(#4·#5 실제 query 절차 정형화) / **검증절**(PASS/FAIL 표; 없으면 미완성).
   - 검증 포인트: 인용 근거성(외부 사실 0)·되먹임(새 페이지+역링크)·orphan 0·질문 영합 회피·index/log 갱신·링크 resolve.
   - [[skills/ingest-source]] 형식과 대칭(빠른 lint 한 줄 포함).
3. **배선 검증(§2.4)**: `.claude/skills → wiki/skills` 경유로 새 스킬 resolve 되는지 + 툴 skill 목록 등장 확인
   (ingest-source 가 한 배선 검증과 동일).

## 검증 (PASS 조건)
- 트리거 판정이 **사실대로**(2회차 반복 여부를 #4·#5 대조로 입증; 날조 0).
- (생성 시) SKILL 4절 전부 + 검증절 PASS/FAIL 존재 + 배선 resolve 확인.
- (미생성 시) 이유가 정직(절차 불안정 등 구체 근거).

## 상태
- [x] 완료 — **§6-5 트리거 정직 판정 = 충족 → 스킬 생성.** #4·#5 절차 대조: 둘 다 동일 7단계
  [index 정독→관련 페이지 drill-in→인용 합성→새 페이지 되먹임→출처 역링크→index/log→lint]를 손으로 재발명
  → "같은 성격 2회+" 충족(ingest #1손→#2손→skill 과 같은 패턴, 없는 반복 날조 아님). **생성**:
  [[skills/query-synthesize]] (필수 4절 + 검증절 9항 PASS/FAIL + 빠른 lint 한 줄, ingest-source 형식 대칭).
  **배선(§2.4)**: `.claude/skills → wiki/skills` 경유 resolve OK + frontmatter 파싱 OK + **툴 skill 목록 등재
  in-session 관측**(하니스 재스캔). 정직 nuance: 표본 2건 모두 합성→concept 페이지였다 → 다른 출력형(비교표·
  슬라이드)은 미검증으로 스킬에 명시. lint: UNRESOLVED 0 · 새 스킬 inbound 4(orphan 아님).
