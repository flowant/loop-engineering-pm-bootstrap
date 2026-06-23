# T4 — cross-source 갱신 (스킬 절차 6) — 헤드라인 + touch 실측

부모: [[sprints/2026-06-23-224945-ingest-autonomous-agents/sprint]]

## 할 일 — 새 소스가 기존 concept 를 강화/보완/대비하도록 실제 갱신
- [[concepts/effective-agents]] (가장 강함) — Anthropic 의 **augmented LLM = retrieval·tools·memory** 빌딩블록의
  **내부를 Weng 이 전개**: planning(추론·반성)·memory(단/장기)·tool-use 가 그 구성요소. Anthropic 의 추상
  autonomous loop(plan→ground truth→checkpoint)를 Weng 의 **ReAct/Reflexion** 이 구체 기법으로 구현. → 강화+보완.
  - **정직 nuance**: Weng(2023)은 자율 에이전트 기법을 풍부히 *열거*, Anthropic(2024)은 "단순함 우선" *경계* —
    상충 아님(Weng 의 Challenges 절이 같은 경계를 예고). 온도차만 정직 표기.
- [[concepts/llm-maintained-wiki]] — Weng 의 **long-term memory = external vector store + MIPS/ANN retrieval** = 사실상
  RAG. 이 개념의 "RAG와의 차이" 절(위키=사전합성·compounding)이 바로 그 default 의 **대안**임을 Weng 어휘로 sharpening. → 강화+대비.
- [[concepts/wiki-operations]] — Weng 의 retrieval 알고리즘(MIPS; LSH/ANNOY/HNSW/FAISS/ScaNN)이 "확장(qmd:
  BM25/vector+rerank)" 절의 **스케일링 정식 어휘**. → 강화(가벼운 touch).
- [[concepts/wiki-three-layers]] — 연결이 약하면 **억지 갱신 금지** → "이번 소스의 cross-update 대상 아님" 정직 판정(§10).

## 검증 (PASS 조건)
- [ ] 강화/보완/대비/대상아님을 **정직 표기**(없는 모순 날조 금지 — 스킬 검증절 #8).
- [ ] 각 갱신 페이지 "관련"에 새 source/concept 링크(orphan 0 유지).
- [ ] **touch 실측**: 신규 N + cross-update M + spine 2 = 총 touch 집계 → 추세(#1/#2/#3) 기록.
