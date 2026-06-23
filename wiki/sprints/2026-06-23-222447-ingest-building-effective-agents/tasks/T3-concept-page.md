# T3 — 신규 concept 페이지 (effective-agents)

부모: [[sprints/2026-06-23-222447-ingest-building-effective-agents/sprint]]

## 할 일
- `wiki/concepts/effective-agents.md` 작성(이 소스의 hub 개념). 내용:
  워크플로 vs 에이전트 / 언제(안) 쓰나·단순성 우선 / augmented LLM 빌딩블록 /
  5 워크플로 패턴(prompt chaining·routing·parallelization[sectioning·voting]·
  orchestrator-workers·evaluator-optimizer) / 자율 에이전트 루프 + 체크포인트 / ACI / 3원칙.
- **이 레포에서 (Loop Engineering 매핑)** 절 = cross-synthesis: 에이전트 루프↔sprint 루프,
  체크포인트↔sprint checkpoint, 환경 ground-truth↔recall, orchestrator-workers·parallelization↔
  §6 "에이전트 팀(병렬 fanout)", 3원칙↔schema 규율.

## 검증 (PASS 조건)
- [ ] 8핵심 모두 포착 + 출처 라인(소스 페이지/raw 참조).
- [ ] Loop Engineering 매핑 절에 sprint 루프·fanout·schema 와의 구체 매핑.
- [ ] hub/관련 링크: [[sources/building-effective-agents-anthropic]] + 기존 concept 들과 상호.
