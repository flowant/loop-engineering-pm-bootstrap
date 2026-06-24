# Loop Engineering 을 자율 에이전트로 자기적용 — planning·memory·tool-use 매핑 (핵심 개념)

> 공통 concept · **출처 = 이 위키 자신**(query 연산 산출물, 외부 소스 아님) · 카탈로그 [[index]]
> 합성 sprint: [[sprints/2026-06-24-102247-query-self-application/sprint]] (**query 첫 시연**)
> 가로지르는 두 축: 축 A(위키 패턴) [[concepts/llm-maintained-wiki]]·[[concepts/wiki-three-layers]]·
> [[concepts/wiki-operations]] × 축 B(에이전트 설계) [[concepts/effective-agents]]·[[concepts/agent-components]].
>
> ⚠️ **Provenance(정직)**: 이 페이지는 raw 소스를 ingest 한 게 아니라, 쌓인 위키에 **질문을 던져
> (§7 query) 자기 자산만으로 합성**한 메타-지식이다. 모든 주장은 위 5 concept 페이지 인용에 근거하며,
> 새 외부 사실은 도입하지 않는다(추가 사실이 필요하면 그건 ingest 의 일이다).

## 질문 (이 페이지가 답하는 것)
*"이 위키 방법론(Loop Engineering)을 Lilian Weng 의 자율 에이전트 분해
([[concepts/agent-components]]: **brain + planning · memory · tool-use**)로 **자기적용**하면 무엇에
대응하나? 위키=장기 memory, sprint=planning, 스킬/ACI=tool-use 인가? 매핑이 **성립하는 곳과
어긋나는 곳**은?"*

## 한 줄 답 (정직)
3컴포넌트 매핑은 **은유로서 강하고 구조로서 느슨**하다. "있다/없다" 체크리스트로는 brain·planning·
memory·tool-use 가 **전부 대응(성립 4)**되지만, 경계가 **1:1 이 아니라 many-to-many**이고 핵심 두
곳에서 메커니즘이 **갈린다**: memory 가 RAG 아닌 **사전합성**, brain 이 영속 아닌 **휘발**. 질문이
제안한 세 등식 중 "위키=memory"는 대체로 맞으나 거칠고, "sprint=planning"은 부분만, "스킬/ACI=
tool-use"는 약하다(아래 §어긋남).

## 매핑 요약표
| Weng 요소 ([[concepts/agent-components]]) | Loop Engineering 대응 | 판정 |
|---|---|---|
| **Brain** (LLM controller, raw §0) | 매 sprint 세션의 운영 LLM(this agent) | 성립하나 **휘발**(어긋남 c) |
| **Planning — decomposition** (CoT/ToT) | §6-1 task 분할(단일 1M 컨텍스트) | 성립 |
| **Planning — self-reflection** (ReAct/Reflexion) | §6-4 retro + §6-5 진화 | 성립하나 **별도 단계로 분리**(어긋남 e) |
| **Memory — 단기**(in-context) | sprint 의 단일 1M 컨텍스트 | 성립 |
| **Memory — 장기**(vector store + MIPS/ANN) | `wiki/`(activity·concept·log) + recall(§9) | 성립하나 **메커니즘 정반대**(어긋남 b) |
| **Tool use** (MRKL/Toolformer/HuggingGPT) | 하니스 툴(파일·git·WebFetch) + §6-1 fanout | 성립; 단 **스킬/ACI 는 여기 아님**(어긋남 d) |

## 성립하는 매핑 (4)
**1. Brain ↔ 운영 에이전트(세션 LLM).** Weng 은 LLM 을 brain/controller 로 둔다([[concepts/agent-components]]
raw §0). 자기적용하면 위키를 읽고 쓰는 LLM(지금 이 에이전트)이 controller — 위키 *자체*가 아니라
위키를 *다루는* LLM 이 brain. (단 영속성은 brain 에 없다 → 어긋남 c.)

**2. Planning ↔ task 분할 + retro/진화.** Weng planning = decomposition(CoT/ToT) + self-reflection
(ReAct/Reflexion)([[concepts/agent-components]] 컴포넌트 1). decomposition 은 §6-1 "단일 컨텍스트를 넘지
않는 task 로 분할"에, self-reflection 은 §6-4 retro 의 "됐/안 됐 종합검증"에 대응 — 이미
[[concepts/agent-components]] "이 레포에서" 절이 "decomposition↔task 분할, self-reflection↔retro+checkpoint"로
짚은 매핑을 자기적용이 통합·확인한다.

**3. Memory ↔ 위키(장기) + 단일 컨텍스트(단기) + recall(retrieval).** Weng memory = 단기(in-context)
/ 장기(외부 store + MIPS·ANN 검색)([[concepts/agent-components]] 컴포넌트 2). 단기 ↔ sprint 의 1M
컨텍스트, 장기 ↔ `wiki/`, retrieval ↔ recall(§9: [[index]] 훑기 + grep). **가장 강한 매핑** —
[[concepts/llm-maintained-wiki]]("`wiki/`가 곧 누적 기억, recall 이 장기→단기 로딩")와 [[concepts/effective-agents]]
("augmented LLM 의 memory 를 외부화·영속화") 둘 다 독립 확증. (단 메커니즘은 RAG 아님 → 어긋남 b.)

**4. Tool use ↔ 하니스 툴 + fanout.** Weng tool use = 외부 능력 호출(MRKL/Toolformer/HuggingGPT)
([[concepts/agent-components]] 컴포넌트 3). 가장 직접적 대응은 에이전트가 실제로 쓰는 툴(파일 IO·git·
WebFetch)과, 큰 작업을 위임하는 §6-1 fanout([[concepts/effective-agents]]의 orchestrator-workers 매핑).
(단 질문의 "스킬/ACI" 는 tool-use 자리가 아니다 → 어긋남 d.)

## 어긋나는 곳 (5) — 정직 부가가치
흩어진 매핑 조각([[concepts/agent-components]]·[[concepts/effective-agents]]의 "이 레포에서" 절)이
*따로 보면* 못 보던 것이, 하나의 자기적용 렌즈로 통합하니 드러난다.

**(a) 1:1 이 아니라 many-to-many — 분할선이 어긋난다.** Loop Engineering 의 한 요소가 Weng 의 여러
컴포넌트에 걸친다. `wiki/` 는 장기 memory 이지만, 그 안의 **schema(`CLAUDE.md`)는 memory 가 아니라
tool-use 의 ACI**([[concepts/wiki-three-layers]]: "schema 가 곧 위키 유지 작업의 ACI"), index/log
spine 은 memory 의 **retrieval 인프라**([[concepts/wiki-operations]]). 역으로 스킬 하나도 절차
(decomposition 고정판)+검증절(ACI/poka-yoke)+"어떻게 ingest 하나"의 **procedural memory** 가 섞여 있다.
→ 3컴포넌트는 체크리스트로는 다 대응되나 **경계가 깔끔히 떨어지지 않는다**.

**(b) Memory 메커니즘이 정반대 — RAG vs 사전합성.** Weng 의 장기 memory = vector store + MIPS/ANN =
사실상 **RAG**, 매 쿼리 시 파편을 다시 잇는다([[concepts/agent-components]] 컴포넌트 2;
[[concepts/llm-maintained-wiki]] "Weng 은 vector-retrieval 을 default 로"). 반면 이 위키는 교차참조·
synthesis 가 *이미* 된 **compounding 아티팩트**([[concepts/llm-maintained-wiki]] "RAG 와 차이"). **같은
장기-memory 자리를 두 방식이 정반대로 푼다.** ← 이번 query 자체가 산 증거다: 답을 vector 로 매번
재검색하는 대신 **이 새 페이지로 박아** 다음 recall 이 끌어오게 한다(query=ingest 처럼 compounding,
[[concepts/wiki-operations]]).

**(c) Brain 이 휘발적 — 가장 깊은 비대칭(이 방법론의 정체성).** Weng/AutoGPT 의 자율 에이전트는
brain 이 **영속 프로세스**로 plan→act→reflect 루프를 계속 돈다. 이 위키는 brain(세션 LLM)이
**휘발** — 매 sprint/세션마다 새 인스턴스, 영속성은 brain 이 아니라 **memory(위키)로 외부화**된다
([[concepts/llm-maintained-wiki]] "영속·누적 아티팩트, 유지비≈0"). 즉 Weng 이 "**영속 brain + 보조
memory**" 라면 Loop Engineering 은 그걸 **뒤집어 "휘발 brain + 영속 memory"** 로 재배치한 것. **이것이
compounding 의 기계적 본질**이고, Weng 의 Challenge ① "finite context length"([[concepts/agent-components]]
한계 절)를 brain 영속이 아니라 memory 외부화 + recall 로 정면 대응하는 설계다.

**(d) "스킬/ACI = tool-use" 는 약하다.** 스킬([[skills/ingest-source]])은 순수 tool-use 가 아니라
**절차적 기억 + ACI 문서의 혼합**이다. ACI(=schema/`CLAUDE.md`)는 tool 을 *어떻게 쓰는지에 대한 규율*
이지 tool *자체*가 아니다([[concepts/wiki-three-layers]]·[[concepts/effective-agents]] 3원칙: "ACI 가
에이전트를 신뢰가능하게"). Weng 의 tool-use 자리에 더 정확히 들어가는 건 **하니스 툴과 fanout**이고,
스킬/ACI 는 오히려 **planning(절차)과 memory(procedural) 쪽**으로 새는 또 하나의 many-to-many 사례(a).

**(e) Self-reflection 이 1단이 아니라 2단으로 펼쳐진다.** Weng 에선 self-reflection(ReAct/Reflexion)이
planning **안**의 하위요소다. 이 위키에선 **retro(§6-4, 루프 내 반성=Reflexion)** 위에 **진화(§6-5,
루프 자체를 고치는 메타-반성)** 가 한 단 더 있다 — 후자는 [[concepts/agent-components]]의 **Algorithm
Distillation**(학습 알고리즘 자체를 증류)에 더 가깝다(retro 교훈→skill 생성/수정). 따라서 "self-
reflection↔retro" 매핑은 **retro=Reflexion / 진화=AD 로 한 단계 더 정밀화**된다. → 질문의 "sprint=
planning" 도 이래서 부분만 맞다: sprint 는 decomposition 만 담고, 반성 두 단은 retro·진화로 분가했다.

## 종합 (질문 세 등식 채점)
- **위키 = 장기 memory** → ✅ 대체로 성립하나 **거침**(위키 ⊋ memory: +ACI(schema) +retrieval-infra(spine)).
- **sprint = planning** → △ **부분만**(sprint = decomposition; self-reflection 은 retro·진화로 분리).
- **스킬/ACI = tool-use** → ✗ **약함/부정확**(스킬 = procedural memory + ACI; 진짜 tool-use 는 하니스 툴·fanout).
- **가장 의미 있는 통찰**: 자율 에이전트의 그림을 **뒤집은 것**("영속 brain+보조 memory" → "휘발 brain+
  영속 memory")이 Loop Engineering 의 정체성이며, 실행 모드도 Weng 의 *autonomous* 가 아니라 Anthropic
  쪽 *supervised/human-in-the-loop*([[concepts/effective-agents]] 자율 루프: 계획을 사람과·checkpoint 에서
  사람 복귀)에 가깝다 — **자율 에이전트의 부품을 빌려 사람-감독 워크플로로 조립**한 셈(축 B 두 소스의
  "Weng 열거 vs Anthropic 경계" 온도차를 실행모드 차원에서 재확인, 모순 아님).

## 후속 — [[concepts/honesty-invariant]] (query #5, 이 페이지를 확장)
query #5 가 이 페이지의 **어긋남 (c) "휘발 brain + 영속 memory"** 를 §10 정직 불변식의 *존재 이유* 로
끌어 쓴다: memory 가 유일한 연속성이므로 그 ground-truth 무결성이 깨지면 루프가 맹목 → 정직은 위생이
아니라 **영속-기억 아키텍처의 인식론적 load-bearing 기반**. 또 어긋남 (e) "self-reflection 2단(retro=
Reflexion/진화=AD)"을 *언제 반성하나* 가 아니라 *무엇을 참되게 남기나* 의 인식론 차원으로 확장. →
[[concepts/honesty-invariant]].

## 관련
[[concepts/agent-components]] · [[concepts/effective-agents]] · [[concepts/llm-maintained-wiki]] ·
[[concepts/wiki-three-layers]] · [[concepts/wiki-operations]] · [[concepts/honesty-invariant]] · [[skills/ingest-source]] ·
[[sprints/2026-06-24-102247-query-self-application/sprint]]
