# T4 — cross-source 갱신 (이번 sprint 헤드라인)

부모: [[sprints/2026-06-23-222447-ingest-building-effective-agents/sprint]]

## 할 일 — 새 소스가 기존 concept 를 강화/모순/링크하도록 실제 갱신("1소스→여러 페이지" 실측)
- [[concepts/llm-maintained-wiki]] — **augmented LLM(memory)** 가 위키-as-memory 를 외부
  근거로 강화; 사람↔LLM 분업(사람=command/taste, LLM=실행)도 이 소스가 독립 확증. → 강화 라인 추가.
- [[concepts/wiki-operations]] — ingest 를 **규모 있게** 돌릴 때 orchestrator-workers·
  parallelization 패턴이 §6 fanout 의 외부 근거; 에이전트 루프=ingest/sprint 반복. → 강화 라인.
- [[concepts/wiki-three-layers]] — **schema 계층 ↔ ACI/transparency/simplicity 3원칙**: schema 가
  LLM 을 "규율 있는 위키 유지자"로 만드는 것 = 잘 문서화된 ACI 가 에이전트를 신뢰가능하게 만드는 것.
  → 강화 라인.
- 각 갱신은 **[[concepts/effective-agents]] 로 링크** + 모순 없으면 "강화"로 정직 표기(모순
  발견 시 명시). 갱신 페이지 하단 "관련"에 effective-agents 추가.

## 검증 (PASS 조건)
- [ ] 기존 concept **최소 3개** 본문에 effective-agents 근거 라인 + 위키링크.
- [ ] 강화/모순 정직 표기(없는 모순 날조 금지).
- [ ] 갱신 후 inbound 링크 증가(orphan 0 유지) — T5 lint 에서 확인.
