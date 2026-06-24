# Source — "Building Effective Agents" (Anthropic)

> **source-oriented 요약 페이지.** 원본은 외부 웹(아래 URL). raw/ 아카이브는 **비-verbatim**
> (WebFetch 모델 추출 요약) — `../../raw/building-effective-agents-anthropic.md` 상단 배너 참조.
> 개념 단위 합성은 concept 페이지로 분리. 카탈로그=[[index]], 시간순=activities 타임라인.

## Provenance
- **제목**: Building Effective Agents
- **발행**: Anthropic — engineering blog.
- **원본 URL**: https://www.anthropic.com/engineering/building-effective-agents
- **아카이브**: `../../raw/building-effective-agents-anthropic.md` — ⚠️ **NON-VERBATIM**
  (WebFetch 모델 추출 요약, fetched 2026-06-23 KST). 인용·재현은 원본 URL 확인.
- **역할**: 이 레포의 **2번째 ingest 소스**(첫 = [[sources/llm-wiki-karpathy]]). 위키가
  *무엇으로 채워지는가*(지식)였다면, 이 소스는 그 위키를 채우는 **에이전트를 어떻게 설계하는가**
  (방법론)를 다룬다 → Loop Engineering 의 sprint 루프·checkpoint·fanout·schema 규율과 직접 맞물림.

## 한 줄 요지
효과적인 에이전트는 **단순함에서 출발**한다 — 대부분은 augmented LLM(retrieval·tools·memory) 한
번 호출로 충분하고, 복잡도(workflow·autonomous agent)는 단순 해법이 부족할 때만 더한다. 자율
에이전트는 **계획 → 환경에서 ground-truth 획득 → 체크포인트에서 사람 복귀**의 루프로 동작하며,
설계 3원칙은 **단순성·투명성·잘 문서화된 ACI** 다.

## 절별 요약 (raw 아카이브 8섹션 기준)
- **Workflows vs Agents** (raw §1): **Workflow** = LLM·툴이 *미리 정해진 코드 경로*로 orchestrate;
  **Agent** = LLM 이 *자기 프로세스·툴 사용을 동적으로 지휘*하며 수행 방식을 스스로 통제.
  → [[concepts/effective-agents]]
- **When (not) to use** (raw §2): "단순 프롬프트에서 출발, 평가로 최적화, **단순 해법이 부족할
  때만** 다단계 agentic 추가." agentic = latency·cost ↔ task 성능 트레이드오프. workflow=정형
  작업, agent=유연성·모델 주도 결정이 *규모에서* 필요할 때.
- **Frameworks** (raw §3): 프레임워크는 프롬프트·응답을 가려 디버깅을 어렵게 함. **LLM API 직접**
  으로 시작 — 많은 패턴이 몇 줄로 구현됨. 쓰려면 내부 코드를 이해할 것.
- **Augmented LLM** (raw §4): 기초 빌딩블록 = LLM + **retrieval·tools·memory**. 모델이 스스로
  검색 쿼리 생성·툴 선택·**무엇을 기억할지 결정**. MCP 로 서드파티 툴 생태계와 통합. → [[concepts/effective-agents]]
- **Workflow patterns** (raw §5): **prompt chaining**(순차 분해) / **routing**(분류→전문 후속) /
  **parallelization**(=sectioning 독립 병렬 + voting 다수결) / **orchestrator-workers**(중앙 LLM 이
  분해·위임·종합) / **evaluator-optimizer**(생성↔평가 루프). → [[concepts/effective-agents]]
- **Autonomous agents & loop** (raw §6): 사람 명령/대화로 시작 → 작업이 분명해지면 계획·독립
  수행 → **매 스텝 환경에서 'ground truth' 획득**(툴 결과·코드 실행)으로 진척 평가 →
  **체크포인트·블로커에서 사람에게 복귀**. → [[concepts/effective-agents]]
- **Tools / ACI** (raw §7): 툴 정의·스펙에 프롬프트만큼 공들여라. 모델이 "코너에 몰리기 전 생각할
  토큰"을 줄 것, 자연 발생 텍스트에 가까운 포맷, 포맷 오버헤드 제거. **ACI**(agent-computer
  interface)에 예시·엣지케이스·입력형식·경계를 문서화. **Poka-yoke**(실수 못 하게 인자 설계). → [[concepts/effective-agents]]
- **Three principles** (raw §8): **① Simplicity**(설계를 단순하게) **② Transparency**(에이전트의
  계획 단계를 명시적으로 보여줌) **③ ACI**(툴 문서화·테스트로 정성껏 ACI 설계). → [[concepts/effective-agents]]

## 이 레포에서의 구체화 (source → Loop Engineering)
| 이 소스의 개념 | 이 레포(MANUAL/CLAUDE.md) 매핑 |
|---|---|
| 자율 에이전트 루프(계획→ground truth→체크포인트) | §2.5 sprint 운영 루프(계획→실행→기록→회고) + checkpoint 재개 |
| 환경에서 'ground truth' 획득 | recall(§9) + sprint.md checkpoint·activity (위키가 곧 환경 기억) |
| orchestrator-workers · parallelization(sectioning) | §6-1 "에이전트 팀(병렬 fanout)·워크플로로 분담, 본체는 경로·짧은 상태만 회수" |
| 단순성 우선("단순 해법 부족할 때만 복잡도") | sprint #1·#2 둘 다 "소스 작아 단일 컨텍스트, fanout 불필요" 판단 |
| 3원칙 ③ 잘 문서화된 ACI = 규율의 원천 | schema 계층(`CLAUDE.md`)이 LLM 을 규율 있는 위키 유지자로 만듦 → [[concepts/wiki-three-layers]] |
| augmented LLM 의 **memory** | 영속·compounding 위키 = 외부화된 memory → [[concepts/llm-maintained-wiki]] |

## 관련 개념 (이 소스에서 합성 / 강화)
- [[concepts/effective-agents]] — 이 소스의 hub 개념(워크플로vs에이전트·패턴·루프·3원칙) **신규**.
- [[concepts/llm-maintained-wiki]] — augmented LLM 의 memory·사람↔LLM 분업을 이 소스가 **강화**.
- [[concepts/wiki-operations]] — ingest 의 규모화(fanout)에 orchestrator-workers·parallelization **강화**.
- [[concepts/wiki-three-layers]] — schema 계층 ↔ ACI/transparency/simplicity 3원칙 **강화**.

## Sources
- `../../raw/building-effective-agents-anthropic.md` (⚠️ NON-VERBATIM 요약 — 절별 인용 라인은 위 참조).
- 원본: https://www.anthropic.com/engineering/building-effective-agents
