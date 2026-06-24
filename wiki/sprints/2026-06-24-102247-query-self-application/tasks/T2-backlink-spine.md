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
- [ ] 예정 — 작업 완료 시 역링크·spine 갱신·lint 결과로 갱신.
