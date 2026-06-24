# 효과적인 에이전트 설계 (핵심 개념)

> 공통 concept · 출처 [[sources/building-effective-agents-anthropic]] (raw §1–8) · 카탈로그 [[index]]
> 이 레포의 **2번째 소스**에서 합성된 hub 개념. 지식 위키 패턴이 [[concepts/llm-maintained-wiki]]
> 라면, 이 개념은 *그 위키를 유지하는 에이전트를 어떻게 설계하나* 를 다룬다.

## 정의 / 한 줄
효과적인 에이전트 = **필요한 최소 복잡도**의 시스템. 대부분은 augmented LLM 단일 호출로 충분하고,
workflow(정해진 코드 경로) → autonomous agent(LLM 이 동적 지휘)로 가는 복잡도는 **단순 해법이
부족할 때만** 더한다. (raw §1–2)

## Workflow vs Agent (raw §1)
- **Workflow**: LLM·툴이 **미리 정해진 코드 경로**로 orchestrate. 정형·예측가능 작업에 적합.
- **Agent**: LLM 이 **자기 프로세스·툴 사용을 동적으로 지휘**, 수행 방식을 스스로 통제. 유연성·
  모델 주도 결정이 *규모에서* 필요할 때.
- 둘 다 "agentic system" 의 갈래 — 핵심은 *어느 쪽이 더 단순한 정답인가*.

## 언제 (안) 쓰나 — 단순성 우선 (raw §2–3)
- "단순 프롬프트에서 출발 → 평가로 최적화 → **단순 해법이 부족할 때만** 다단계 agentic 추가."
- agentic = latency·cost ↔ task 성능 **트레이드오프**. 다수 앱은 single LLM call + retrieval +
  in-context 예시로 충분.
- **프레임워크 주의**: 프롬프트·응답을 가려 디버깅을 어렵게 함 → **LLM API 직접**으로 시작(많은
  패턴이 몇 줄). 쓰려면 내부 코드 이해.

## 빌딩블록 — Augmented LLM (raw §4)
기초 = LLM + **retrieval · tools · memory**. 모델이 스스로 검색 쿼리 생성·툴 선택·**무엇을 기억할지
결정**. (MCP 로 서드파티 툴 통합.) ← 이 **memory** 축이 영속 위키와 직결 → [[concepts/llm-maintained-wiki]].

## 5 워크플로 패턴 (raw §5)
1. **Prompt chaining** — 작업을 순차 스텝으로 분해, 각 호출이 이전 출력을 입력. 고정 하위작업.
2. **Routing** — 입력 분류 → 전문 후속 작업으로 라우팅. 구분되는 카테고리.
3. **Parallelization** — 동시 수행 후 집계. **Sectioning**(독립 하위작업 병렬) / **Voting**(같은
   작업 여러 번 → 다양성·다수결).
4. **Orchestrator-workers** — 중앙 LLM 이 동적으로 분해·worker 에 위임·결과 종합. 하위작업이
   맥락 의존이라 예측 불가일 때.
5. **Evaluator-optimizer** — 한 LLM 이 생성, 다른 LLM 이 평가·피드백을 루프로. 명확한 평가기준 +
   반복 개선이 측정가능한 가치를 줄 때.

## 자율 에이전트 루프 (raw §6)
사람 **명령/대화**로 시작 → 작업이 분명해지면 **계획·독립 수행** → 매 스텝 **환경에서 'ground
truth' 획득**(툴 결과·코드 실행)으로 진척 평가 → **체크포인트·블로커에서 사람에게 복귀**. 환경
피드백 루프가 없으면 에이전트는 자기 진척을 알 수 없다.

## 툴 / ACI (raw §7)
툴 정의·스펙에 **프롬프트만큼 공들여라**. 모델이 코너에 몰리기 전 "생각할 토큰"을 주고, 자연
텍스트에 가까운 포맷, 포맷 오버헤드 제거. **ACI**(agent-computer interface)에 예시·엣지케이스·
입력형식·경계를 문서화. **Poka-yoke** — 실수를 못 하게 인자를 설계.

## 3원칙 (raw §8)
1. **Simplicity** — 설계를 단순하게.
2. **Transparency** — 에이전트의 **계획 단계를 명시적으로** 보여줌.
3. **ACI** — 툴 문서화·테스트로 정성껏 인터페이스 설계.

## 이 레포에서 (Loop Engineering 매핑 — cross-synthesis)
이 소스의 추상 원칙이 MANUAL/CLAUDE.md 의 구체 규약과 어떻게 맞물리는가(소스 어디에도 단독으로는
없는 합성):
- **자율 에이전트 루프 ↔ sprint 운영 루프(§2.5)**: 사람 명령→계획→독립 수행→체크포인트 복귀 =
  계획→실행→기록→회고 + `sprint.md` checkpoint 재개. "환경에서 ground truth" = **recall(§9)** 과
  위키(activity·log·checkpoint)를 매 스텝 읽어 진척을 잡는 것. 위키가 곧 에이전트의 환경 기억.
- **orchestrator-workers · parallelization(sectioning) ↔ §6-1 fanout**: "분량이 크면 에이전트
  팀(병렬 fanout)·워크플로로 분담하고 본체는 경로·짧은 상태만 회수" = 중앙(본체) LLM 이 worker
  에 위임·종합하는 패턴 그대로.
- **단순성 우선 ↔ 실제 판단**: sprint #1·#2 모두 "소스가 작아 단일 1M 컨텍스트로 충분, fanout
  불필요" 로 판단 — *복잡도는 단순 해법이 부족할 때만* 원칙을 두 번 실천(과잉설계 회피).
- **3원칙 ③ 잘 문서화된 ACI ↔ schema 계층**: 잘 문서화된 ACI 가 에이전트를 신뢰가능하게 만드는
  것 = `CLAUDE.md`(schema)가 LLM 을 "범용 챗봇"이 아닌 **규율 있는 위키 유지자**로 만드는 것.
  → [[concepts/wiki-three-layers]]. **② Transparency** = 의미 단계마다 git commit·sprint 로그·
  activity 로 계획·진척을 명시(이 레포의 "영상 narration" 커밋 규율).
- **augmented LLM 의 memory ↔ 영속 위키**: 모델이 "무엇을 기억할지 결정" 하는 memory 를 외부화·
  영속화한 것이 compounding 위키 → [[concepts/llm-maintained-wiki]].

## 교차출처 — [[concepts/agent-components]] (sprint #3, **강화 + 보완**, 모순 없음)
3번째 소스 [[sources/llm-powered-autonomous-agents]](Lilian Weng)가 이 개념을 **내부에서 보완**한다:
- **augmented LLM 의 내부를 펼침**: 이 페이지의 빌딩블록 *augmented LLM = retrieval·tools·**memory*** (raw §4)는
  Weng 의 3컴포넌트 **planning · memory · tool use** 와 **같은 대상의 다른 분해**다. Weng 은 그 추상
  블록을 구성요소 단위로 해부(memory=단기/장기, tool use=MRKL/Toolformer 등) → 이 개념의 *설계 철학*
  렌즈를 Weng 의 *내부 해부* 렌즈가 보완. → [[concepts/agent-components]].
- **자율 에이전트 루프의 구체 기법**: 이 페이지의 추상 루프(raw §6: 계획→환경 ground truth→체크포인트)를
  Weng 의 **ReAct**(추론+행동 교차)·**Reflexion**(reward·휴리스틱으로 실패 trajectory 감지)이 *이름 붙은 기법*
  으로 구현. 추상 원칙↔구체 메커니즘이 맞물림(강화).
- **정직 nuance(온도차, 상충 아님)**: Weng(2023)은 자율 에이전트 기법을 풍부히 **열거**하고, 이 소스
  Anthropic(2024)은 "단순함 우선·대부분 augmented LLM 한 번으로 충분"을 **경계**한다. 강조점은 다르나
  **모순 아님** — Weng 의 *Challenges* 절(유한 컨텍스트·장기계획 취약·NL 신뢰성)이 바로 그 경계를 2023 년에
  이미 예고했다. 두 소스는 같은 한계 인식을 1년 간격으로 공유.

## 교차참조 — [[concepts/honesty-invariant]] (query #5, 자기적용)
query #5 가 이 페이지의 **세 자산**을 §10 정직 불변식에 매핑했다: ① **3원칙 ② Transparency**("계획 단계를
명시")가 §10 "무엇이든 기록"의 가장 강한 일치(단 §10 은 청중이 사람+미래 에이전트 둘), ② **3원칙 ①
Simplicity** 는 §10 과 ✗ 약함(인식적 겸손 ≠ 복잡도 최소화 — 억지로 안 이음), ③ **자율 루프 "환경 ground
truth·피드백 없으면 진척 모름"**(raw §6)이 질문이 안 댄 **가장 강한 짝** = §10 "날조 금지" = 기억을
ground truth 로 유지. 상세 → [[concepts/honesty-invariant]].

## 관련
[[sources/building-effective-agents-anthropic]] · [[sources/llm-powered-autonomous-agents]] ·
[[concepts/agent-components]] · [[concepts/llm-maintained-wiki]] ·
[[concepts/wiki-operations]] · [[concepts/wiki-three-layers]] · [[concepts/loop-engineering-as-autonomous-agent]] ·
[[concepts/honesty-invariant]]
