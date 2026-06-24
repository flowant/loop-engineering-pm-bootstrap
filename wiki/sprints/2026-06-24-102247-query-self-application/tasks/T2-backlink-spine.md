# T2 — 되먹임 배선(역링크) + spine 갱신 + lint

> sprint [[sprints/2026-06-24-102247-query-self-application/sprint]] · task 2/4 · 연산 query

## 할 일
1. **역링크**: T1 새 페이지를 출처 5 concept 의 "관련" 절에서 가리키게(상호 링크 = orphan 0 보장).
   query 산출물도 ingest 산출물처럼 양방향 연결돼야 위키가 탐색 가능.
2. **[[index]] 갱신**: Concepts 카테고리에 새 페이지를 한 줄 요약과 함께 등록(축 A×B 교차 합성물로 명시).
3. **[[log]] 갱신**: `query` op 한 줄 append(= log op 집합에 query 첫 등장).
4. **lint**(매뉴얼 §7): UNRESOLVED 링크 0 · 새 페이지 inbound ≥1(orphan 아님) 확인.

## 출력
역링크된 5 concept · 갱신된 [[index]]·[[log]].

## 검증 (PASS 조건)
- `grep -o '\[\[[^]]*\]\]'` 로 새 페이지·출처 링크가 전부 실파일로 resolve(UNRESOLVED 0).
- 새 페이지 inbound 링크 ≥ 1(역링크 배선 확인).
- [[log]] 에 query 줄이 prefix 규약(`## [YYYY-MM-DD HH:MM KST] query | ...`)으로 파싱됨.

## 상태
- [x] 완료 — 출처 5 concept 의 관련/교차 절에 역링크 추가(agent-components·llm-maintained-wiki·
  wiki-operations 엔 통합 노트도), [[index]] Concepts(축 A×B 교차 신설)·Sprints 등록, [[log]] 에
  **sprint+query op 첫 append**(op 집합에 query 보강 — schema §8 누락은 retro 갱). lint: 실 링크
  **UNRESOLVED 0**, 새 페이지 **inbound 9**(orphan 아님). lint 스크립트 오탐(스킬 `<name>/SKILL.md`
  규약·README 플레이스홀더·grep 예시) 정직 식별·제외.
