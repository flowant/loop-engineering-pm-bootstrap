# Source — "LLM Powered Autonomous Agents" (Lilian Weng)

> **source-oriented 요약 페이지.** 원본은 외부 웹(아래 URL). raw/ 아카이브는 **비-verbatim**
> (WebFetch 모델 추출 요약) — `../../raw/llm-powered-autonomous-agents.md` 상단 배너 참조.
> 개념 단위 합성은 concept 페이지로 분리. 카탈로그=[[index]], 시간순=activities 타임라인.

## Provenance
- **제목**: LLM Powered Autonomous Agents
- **저자/발행**: Lilian Weng — lilianweng.github.io 블로그, **2023-06-23**.
- **원본 URL**: https://lilianweng.github.io/posts/2023-06-23-agent/
- **아카이브**: `../../raw/llm-powered-autonomous-agents.md` — ⚠️ **NON-VERBATIM**
  (WebFetch 모델 추출 요약, fetched 2026-06-23 KST). 인용·재현은 원본 URL 확인.
- **역할**: 이 레포의 **3번째 ingest 소스**(1=[[sources/llm-wiki-karpathy]] 위키 패턴,
  2=[[sources/building-effective-agents-anthropic]] 에이전트 설계 철학). 이 소스는 **자율
  에이전트의 내부 해부**(planning/memory/tool-use 컴포넌트 + named 기법) → 2번째 소스의
  추상 빌딩블록(augmented LLM)의 *내부를 채우고*, 1번째 소스의 *memory↔위키* 축과 교차한다.

## 한 줄 요지
자율 에이전트 = **LLM(brain) + Planning + Memory + Tool use.** Planning 은 작업 분해
(CoT·ToT·LLM+P)와 자기반성(ReAct·Reflexion·CoH·Algorithm Distillation)으로, Memory 는 단기
(in-context)·장기(외부 vector store + MIPS/ANN 검색)로, Tool use 는 외부 API 호출(MRKL·
Toolformer·HuggingGPT·API-Bank)로 구현된다. 한계 = **유한 컨텍스트·장기계획 취약·NL 인터페이스 신뢰성.**

## 절별 요약 (raw 아카이브 6섹션 기준)
- **개관 (raw §0)**: LLM 을 **controller("brain")** 로 두고 3컴포넌트로 보강. → [[concepts/agent-components]]
- **Planning (raw §1)**: ① **task decomposition** — CoT(단계적 분해)·ToT(다중 경로 트리·voting)·LLM+P(외부
  고전 planner, PDDL). ② **self-reflection** — **ReAct**(추론+행동 교차)·**Reflexion**(reward·휴리스틱으로
  실패 trajectory 감지)·CoH(피드백 시퀀스 fine-tune)·Algorithm Distillation(학습 알고리즘 증류). → [[concepts/agent-components]]
- **Memory (raw §2)**: 사람기억 유추 — sensory(임베딩)/short-term(=**in-context learning**, 윈도우 제약)/
  long-term(=**외부 vector store + 빠른 검색**). 검색 = MIPS 의 ANN: LSH·ANNOY·HNSW·FAISS·ScaNN. → [[concepts/agent-components]]
- **Tool use (raw §3)**: MRKL(neuro-symbolic 라우팅)·TALM/Toolformer(API 사용 fine-tune)·HuggingGPT(ChatGPT
  가 HF 모델 오케스트레이션)·API-Bank(53 API·call/retrieve/plan 벤치). → [[concepts/agent-components]]
- **Case studies (raw §4)**: ChemCrow(화학 13툴, 인간평가 우월)·Generative Agents(25 캐릭터 창발 사회행동)·
  AutoGPT·GPT-Engineer(자율 PoC, NL 파싱 신뢰성 문제).
- **Challenges (raw §5)**: ① finite context length ② long-term planning·decomposition 취약(오류 시 재계획 어려움)
  ③ NL interface 신뢰성(포맷 오류·파싱 비용). → 2번째 소스 Anthropic 의 "단순함 우선" 경계를 **2023 년에 이미 예고**.

## 이 레포(Loop Engineering)와의 매핑
| 이 소스(Weng) | Loop Engineering / 이 위키 | 비고 |
|---|---|---|
| Memory: long-term = 외부 vector store(RAG) | **영속 위키**([[concepts/llm-maintained-wiki]]) | 위키는 vector-retrieval 의 *사전합성·compounding 대안* — 대비로 sharpening |
| Memory: short-term = in-context | sprint 단일 1M 컨텍스트 | recall 로 장기(위키)→단기(컨텍스트) 로딩 |
| self-reflection(ReAct·Reflexion) | **회고(retro, §6-4)** + checkpoint 재개 | 실패 trajectory 감지·교정 = retro 의 "됐/안됐" 검증 |
| planning: task decomposition(CoT/ToT) | sprint 의 **task 분할**(§6-1) | 복잡 작업→단일 컨텍스트 task 들로 분해 |
| tool use / API 오케스트레이션 | §6-1 fanout·워크플로 | 외부 능력 위임 |
| Challenges(유한 컨텍스트·NL 신뢰성) | 1M 분할·checkpoint·검증절(스킬) | 한계를 규약으로 방어 |

## 관련 concept
- [[concepts/agent-components]] — 이 소스의 hub 합성(planning/memory/tool-use 해부).
- 교차: [[concepts/effective-agents]](augmented LLM 의 내부) · [[concepts/llm-maintained-wiki]](memory↔위키) ·
  [[concepts/wiki-operations]](장기메모리 검색=MIPS/ANN ↔ qmd 스케일링).

## Sources (외부)
- 원본: https://lilianweng.github.io/posts/2023-06-23-agent/ (2023-06-23, Lilian Weng)
- 아카이브(비-verbatim): `../../raw/llm-powered-autonomous-agents.md`
