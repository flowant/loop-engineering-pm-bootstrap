# T1 — query 합성 + 새 페이지 되먹임 (§7 query 핵심)

> sprint [[sprints/2026-06-24-102247-query-self-application/sprint]] · task 1/4 · 연산 query

## 할 일 (매뉴얼 §7 query 절차)
1. **[[index]] 먼저 읽기** → 관련 페이지 식별(축 A 3 + 축 B 2 = concept 5개).
2. 관련 페이지 정독: [[concepts/agent-components]](Weng 3컴포넌트 정본)·[[concepts/effective-agents]]·
   [[concepts/llm-maintained-wiki]]·[[concepts/wiki-operations]]·[[concepts/wiki-three-layers]].
3. **인용과 함께 합성** — 질문(위키 방법론 ↔ planning/memory/tool-use 자기적용)에 답.
4. **답을 새 페이지로 되먹임**: `concepts/loop-engineering-as-autonomous-agent.md`(공통 범위).
   - **성립하는 매핑**(brain+3컴포넌트 → 이 위키 어디에 대응) — 근거 페이지 인용.
   - **어긋나는 곳**(정직 부가가치) — 1:1 아님·메커니즘 차이·brain 휘발성·실행모드 비대칭 등.

## 입력
[[index]] + concept 5개(위 2번) + Weng Challenges([[activities/2026-06-23-230026-ingest-autonomous-agents]]).

## 출력
`wiki/concepts/loop-engineering-as-autonomous-agent.md` (신규, query 산출물).

## 검증 (PASS 조건)
- 답의 모든 주장이 위키 페이지 인용에 근거(날조 0).
- **성립**과 **어긋남**을 둘 다 명시(한쪽만이면 FAIL — §10 정직).
- 새 페이지가 출처 5 concept 을 위키링크로 참조(T2 에서 역링크 배선).

## 상태
- [x] 완료 — `concepts/loop-engineering-as-autonomous-agent.md` 생성(query 산출물, 외부 소스 아님).
  **성립 매핑 4**(brain·planning·memory·tool-use) + **어긋남 5**(a 1:N 경계 · b memory RAG↔사전합성 ·
  c brain 휘발성=정체성 · d 스킬/ACI≠tool-use · e self-reflection 2단). 질문 세 등식 채점(✅거침/△부분/✗약함).
  모든 절을 출처 5 concept 인용에 근거(외부 사실 도입 0). T2 에서 역링크·spine 배선.
