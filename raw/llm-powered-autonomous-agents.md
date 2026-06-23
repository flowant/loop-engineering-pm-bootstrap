---
ARCHIVE BANNER — 정직 규칙 (CLAUDE.md §10 · skills/ingest-source 절차 2)
① ⚠️ NON-VERBATIM: 이 파일은 원문 verbatim 이 아니다 — 모델 추출 요약이다.
② 추출 방법: Claude Code `WebFetch`(소형 모델이 페이지→markdown 변환 후 프롬프트로 구조화 추출).
③ 원본 URL: https://lilianweng.github.io/posts/2023-06-23-agent/
④ fetch date: 2026-06-23 (KST). 발행일: 2023-06-23.
⚠️ 인용·정확한 표현·재현이 필요하면 **반드시 원본 URL 을 확인**하라(이 아카이브는 합성 입력용 요약).
---

# LLM Powered Autonomous Agents — Lilian Weng (추출 요약)

저자: Lilian Weng · 발행: 2023-06-23 · 블로그: lilianweng.github.io

## 0. 개관 (agent system architecture)
LLM 을 에이전트의 **"brain"(controller)** 으로 두고, 텍스트 생성을 넘어 복잡한 문제를 풀게 하는
3대 컴포넌트로 보강한 시스템: **Planning · Memory · Tool use.**

## 1. Planning
### 1a. Task Decomposition (작업 분해)
- **Chain of Thought (CoT)**: "think step by step" — 복잡한 작업을 다룰 수 있는 단계들로 분해.
- **Tree of Thoughts (ToT)**: CoT 확장 — 각 단계에서 여러 추론 경로를 탐색해 트리 구조 생성,
  classifier 또는 voting 으로 평가.
- **LLM+P**: 계획을 외부 **고전 planner** 에 위임(PDDL 을 중간 표현으로 사용).

### 1b. Self-Reflection (자기 반성)
- **ReAct**: **reasoning + acting 통합** — 이산 행동(action)과 자연어 추론 trace 를 교차(interleave).
- **Reflexion**: 동적 메모리 + 자기반성 — reward 신호·휴리스틱으로 **비효율·환각 trajectory 를 감지**·교정.
- **Chain of Hindsight (CoH)**: 과거 출력 + 피드백 주석 시퀀스로 fine-tune 해 반복적으로 개선.
- **Algorithm Distillation (AD)**: 다중 에피소드 RL 학습 이력에 조건화해 **학습 알고리즘 자체를 신경망에 증류**.

## 2. Memory
### 2a. 사람 기억 유추
- **Sensory memory** → raw 입력의 임베딩 학습.
- **Short-term memory** → **in-context learning**(컨텍스트 윈도우에 제약됨).
- **Long-term memory** → **외부 vector store** + 빠른 검색(retrieval).

### 2b. 빠른 검색 (MIPS / ANN 알고리즘)
Maximum Inner Product Search 의 근사 최근접 이웃(ANN):
- **LSH** (Locality-Sensitive Hashing): 유사 입력을 같은 버킷에 매핑하는 해시.
- **ANNOY**: random projection tree 기반 확장 가능 최근접 탐색.
- **HNSW**: 계층적 small-world 그래프 + layer shortcut 로 효율적 탐색.
- **FAISS**: 클러스터링 기반 vector quantization, coarse→fine 정련.
- **ScaNN**: anisotropic vector quantization — Euclidean 보다 inner product 최적화.

## 3. Tool Use
- **MRKL**: neuro-symbolic 아키텍처 — 질의를 전문 expert 모듈(신경/기호)로 라우팅.
- **TALM / Toolformer**: LM 을 fine-tune 해 외부 툴 API 사용을 학습(데이터셋 확장).
- **HuggingGPT**: ChatGPT 를 task planner 로 — description 으로 HuggingFace 모델 선택→실행→결과 요약.
- **API-Bank**: 53개 API · 3레벨(call / retrieve / plan)로 tool-augmented LLM 을 평가하는 벤치마크.

## 4. Case Studies
- **Scientific discovery (ChemCrow)**: 13개 화학 툴로 LLM 보강 — LLM 평가로는 GPT-4 와 동급이지만
  **인간 전문가 평가로는 우월**(자동 평가의 한계 시사).
- **Generative Agents**: 25개 LLM-제어 캐릭터가 sandbox 에 거주 — memory·retrieval·reflection·planning
  으로 **창발적 사회 행동** 시연.
- **Proof-of-Concepts**: **AutoGPT**, **GPT-Engineer** — 자율 에이전트 시연, 단 자연어 파싱 신뢰성 문제.

## 5. Challenges (한계)
1. **Finite context length**: 제한된 컨텍스트가 과거 정보·상세 지시를 제약. retrieval 보강은
   full attention 만큼의 표현력을 못 줌.
2. **Long-term planning & task decomposition**: 예상치 못한 오류에서 계획 수정이 어려움 — 사람의
   trial-and-error 학습보다 견고성이 떨어짐.
3. **Reliability of natural-language interface**: 포맷 오류·간헐적 비순응 — 출력 파싱에 상당한
   엔지니어링 노력 필요.

---
_핵심 takeaway(추출자 메모, 합성용)_: LLM 을 brain 으로 한 자율 에이전트 = **planning(분해+반성) +
memory(단기 in-context / 장기 vector store) + tool use**. 2023 년 기준 자율 에이전트 기법을 광범위
열거하되, Challenges 절에서 **유한 컨텍스트·장기계획 취약·NL 인터페이스 신뢰성** 한계를 스스로 명시.
