# T1 — §7 query 합성: 정직 불변식 → 새 페이지 되먹임

> sprint [[sprints/2026-06-24-104711-query-honesty-invariant/sprint]] · task 1/5

## 할 일 (매뉴얼 §7 query 절차)
1. **[[index]] 먼저** 읽고 근거 페이지 식별(이미 recall 에서 식별: agent-components·effective-agents·
   wiki-operations·loop-engineering-as-autonomous-agent·llm-maintained-wiki + §10 정본).
2. 관련 페이지 **drill-in** 정독 → 인용 단위로 핵심 추출.
3. **인용과 함께 synthesis** → 질문에 답: 정직 불변식이 (a)Reflexion self-reflection (b)Anthropic 투명성
   (c)Anthropic 단순성 (d)자율 루프 ground-truth 와 **무엇이 일치/부분/어긋남**, **무엇이 이 방법론 고유**인가.
4. **좋은 답을 새 위키 페이지로 되먹임** → `wiki/concepts/honesty-invariant.md`. provenance 배너(query 산출·
   외부 사실 0)·질문·한줄답·매핑표·일치/어긋남/고유·세 후보 채점·관련 링크.

## 검증 (PASS 조건)
- 모든 주장이 위키 인용(§10 정본 포함) 근거 — **외부 새 사실 도입 0**.
- 질문이 제안한 후보들을 **정직 채점**(일치/부분/어긋남) — 질문 영합해 깔끔한 답 날조 0.
- **#4 와 다른 답**(구조 매핑이 아니라 정직/인식론 매핑) — 중복 아님.
- 새 페이지가 출처 인용으로 합성(요약 복붙 아님).

## 상태
- [ ] 진행 전
