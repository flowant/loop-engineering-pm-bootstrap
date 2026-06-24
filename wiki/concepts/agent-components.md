# 자율 에이전트의 해부 — Planning · Memory · Tool use (핵심 개념)

> 공통 concept · 출처 [[sources/llm-powered-autonomous-agents]] (raw §0–5) · 카탈로그 [[index]]
> 이 레포의 **3번째 소스**에서 합성된 hub 개념. [[concepts/effective-agents]] 가 *에이전트를 언제·어떻게
> 설계하나*(workflow vs agent·단순성)라면, 이 개념은 그 **자율 에이전트의 내부 구성요소**를 해부한다.

## 정의 / 한 줄
자율 에이전트 = **LLM 을 brain(controller)** 으로 두고 세 컴포넌트로 보강한 시스템:
**Planning(분해+반성) · Memory(단기/장기) · Tool use(외부 능력).** (raw §0)
이는 [[concepts/effective-agents]] 의 *augmented LLM = retrieval·tools·memory* 빌딩블록을 **구성요소
단위로 펼친 것** — 같은 대상을 "설계 철학"(Anthropic) 과 "내부 해부"(Weng) 의 두 렌즈로 본다.

## 컴포넌트 1 — Planning (raw §1)
- **Task decomposition(작업 분해)**: **CoT**("step by step", 단계 분해) · **ToT**(다중 추론 경로 트리 +
  classifier/voting) · **LLM+P**(외부 고전 planner 위임, PDDL 중간표현).
- **Self-reflection(자기 반성)**: **ReAct**(reasoning+acting 교차 — 행동과 추론 trace 를 엮음) ·
  **Reflexion**(reward·휴리스틱으로 비효율·환각 trajectory 감지·교정) · **Chain of Hindsight**(피드백
  주석 시퀀스 fine-tune) · **Algorithm Distillation**(다중 에피소드 RL 이력에 조건화해 학습 알고리즘 증류).

## 컴포넌트 2 — Memory (raw §2)
사람 기억 유추로 계층화:
- **Sensory** → raw 입력 임베딩. **Short-term** → **in-context learning**(컨텍스트 윈도우 제약).
  **Long-term** → **외부 vector store + 빠른 검색**.
- **빠른 검색 = MIPS(Maximum Inner Product Search)의 ANN**: LSH(해시 버킷) · ANNOY(random projection
  tree) · HNSW(계층 small-world 그래프) · FAISS(클러스터 vector quantization) · ScaNN(anisotropic VQ).
- ← 이 **장기 memory = 외부 검색** 축이 [[concepts/llm-maintained-wiki]] 와 직결(아래 "이 레포에서").

## 컴포넌트 3 — Tool use (raw §3)
모델이 외부 능력을 호출: **MRKL**(neuro-symbolic, expert 모듈 라우팅) · **TALM/Toolformer**(API 사용
fine-tune) · **HuggingGPT**(ChatGPT 가 HF 모델 선택·실행·요약 오케스트레이션) · **API-Bank**(53 API,
call/retrieve/plan 3레벨 벤치마크).

## Case studies & Challenges (raw §4–5)
- 사례: **ChemCrow**(화학 13툴, 인간평가 우월) · **Generative Agents**(25 캐릭터, memory+reflection+
  planning 으로 창발 사회행동) · **AutoGPT/GPT-Engineer**(자율 PoC).
- **한계(중요)**: ① **finite context length** ② **long-term planning·decomposition 취약**(예상치 못한
  오류에서 재계획이 사람보다 약함) ③ **NL interface 신뢰성**(포맷 오류·파싱 비용). 이 한계 절은
  2번째 소스 [[concepts/effective-agents]] 의 "단순함 우선" 경계를 **2023 년에 이미 예고**한 셈(모순 아님).

## 이 레포에서 (Loop Engineering 매핑 — cross-synthesis)
소스엔 단독으로 없는 합성(자율 에이전트 해부 ↔ 이 위키의 운영 루프):
- **Memory(단기 in-context / 장기 external) ↔ recall + 영속 위키**: sprint 의 단일 1M 컨텍스트 = short-term,
  `wiki/`(activity·concept·log) = long-term. 매 sprint **recall(§9)** 이 장기 memory 를 단기로 로딩하는
  retrieval 그 자체 → [[concepts/llm-maintained-wiki]]. 단, Weng 의 장기 memory 는 *vector store(RAG)* 이고,
  이 위키는 그 **사전합성·compounding 대안**(매 쿼리 재발견 아님) — 같은 자리를 다르게 푸는 것.
- **Self-reflection(ReAct·Reflexion) ↔ 회고(retro, §6-4) + checkpoint**: Reflexion 이 reward·휴리스틱으로
  실패 trajectory 를 감지·교정하듯, sprint retro 는 "됐/안됐" 종합검증으로 루프를 교정하고 checkpoint 로
  재개한다. **에이전트의 self-reflection 을 사람-감독 운영 루프로 외부화**한 것.
- **Task decomposition(CoT/ToT) ↔ task 분할(§6-1)**: 복잡 작업을 단일 컨텍스트 task 로 쪼개는 것이
  CoT/ToT 의 분해를 sprint 계획 단계에 적용한 형태.
- **Tool use ↔ §6-1 fanout·워크플로**: 외부 능력 위임. 큰 ingest 를 에이전트 팀에 분담하는 것과 동형.
- **Challenges ↔ 이 레포의 방어 규약**: 유한 컨텍스트→1M 분할·recall; 장기계획 취약→checkpoint 재개;
  NL 신뢰성→스킬 **검증절**(PASS/FAIL)·정직 규칙(§10). 한계를 규약으로 막는 설계.

> **→ 자기적용 합성(query #4)**: 위 매핑들(memory↔recall, self-reflection↔retro, decomposition↔task
> 분할)을 하나의 렌즈로 통합하고 **어긋나는 곳**(1:N 경계·RAG↔사전합성·brain 휘발·실행모드)을 발굴한
> 결과 → [[concepts/loop-engineering-as-autonomous-agent]]. (이 페이지가 그 자기적용의 정본 출처.)

> **→ 자기적용 합성(query #5)**: 위 self-reflection 의 **Reflexion**(reward·휴리스틱으로 환각 trajectory
> 감지·교정)을 §10 정직 불변식과 대조 → §10 "실패도 기록"이 Reflexion 감지·교정의 *전제*이나 매핑은 **부분**
> (Reflexion=reward 결합/도구적이고 null trajectory 를 버리는 반면 §10=규칙/구성적이고 "'없음'도 유효한
> 결과"로 남김 = §10 고유 조항) → [[concepts/honesty-invariant]].

## 관련
[[sources/llm-powered-autonomous-agents]] · [[concepts/effective-agents]] · [[concepts/llm-maintained-wiki]] ·
[[concepts/wiki-operations]] · [[concepts/loop-engineering-as-autonomous-agent]] · [[concepts/honesty-invariant]]
