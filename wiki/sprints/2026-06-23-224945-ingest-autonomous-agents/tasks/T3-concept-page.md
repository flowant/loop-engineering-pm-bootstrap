# T3 — concept 합성 (스킬 절차 5) — 신규 hub

부모: [[sprints/2026-06-23-224945-ingest-autonomous-agents/sprint]]

## 할 일
- `concepts/agent-components.md` 신규 hub 합성: 자율 에이전트 = **LLM(brain) + planning + memory + tool-use**.
  - planning = task decomposition(CoT/ToT/LLM+P) + self-reflection(ReAct/Reflexion/CoH/Algorithm Distillation).
  - memory = 사람기억 유추(감각/단기=in-context/장기=external vector store + MIPS/ANN retrieval).
  - tool-use = MRKL/TALM·Toolformer/HuggingGPT/API-Bank.
  - challenges = finite context · long-term planning 취약 · NL interface 신뢰성.
- **중복 아님 판정**: effective-agents(축 B)는 *설계 철학*(workflow vs agent·단순성·5패턴), 본 개념은
  *자율 에이전트의 내부 해부*(컴포넌트·named technique) → 새 hub 정당(스킬 절차 5: 중복이면 갱신, 보완이면 신규).
- "이 레포에서" 절에 Loop Engineering 매핑(self-reflection↔retro, memory↔영속위키, planning↔sprint task 분할).

## 검증 (PASS 조건 = 스킬 검증절 #2 합성)
- [ ] 요약 복붙이 아니라 3컴포넌트를 **합성**(이 레포 매핑 포함).
- [ ] effective-agents·llm-maintained-wiki 로 상호 링크(orphan 0).
