# T2 — 되먹임 배선 + spine 갱신 + lint

> sprint [[sprints/2026-06-24-104711-query-honesty-invariant/sprint]] · task 2/5

## 할 일
1. **역링크 배선**: 새 페이지 [[concepts/honesty-invariant]] 를 인용한 출처 페이지들의 "관련/교차참조"
   절에 역링크 추가 — agent-components·effective-agents·wiki-operations·loop-engineering-as-autonomous-agent·
   llm-maintained-wiki. (양방향 — orphan 0 보장.)
2. **[[index]] 갱신**: Concepts "축 A×축 B 교차" 카테고리에 새 페이지 등록(#4 페이지와 같은 카테고리,
   query 산출물 2번째) + Sprints 에 sprint #5 등록.
3. **[[log]] 갱신**: `sprint`(생성) + `query`(합성) op append.
4. **lint**: 위키링크 resolve(UNRESOLVED 0) + 새 페이지 orphan 아님(inbound ≥1) 확인. 오탐은 정직 식별·제외.

## 검증 (PASS 조건)
- 실 위키링크 UNRESOLVED 0(placeholder·grep 예시 오탐 제외, 근거 남김).
- 새 페이지 inbound ≥1(출처 역링크 + spine).
- index/log 에서 새 페이지 도달 가능.

## 상태
- [ ] 진행 전
