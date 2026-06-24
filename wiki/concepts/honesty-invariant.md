# 정직 불변식(§10) = 영속 기억의 ground-truth 무결성 — 에이전트 설계 매핑 (핵심 개념)

> 공통 concept · **출처 = 이 위키 자신**(query 연산 산출물, 외부 소스 아님) · 카탈로그 [[index]]
> 합성 sprint: [[sprints/2026-06-24-104711-query-honesty-invariant/sprint]] (**query 2번째 시연**)
> 가로지르는 축: 방법론 규율 §10(정직 불변식, 정본 `../../../MANUAL.ko.md` L70–71 · `../../../CLAUDE.md` §10)
> × 축 B(에이전트 설계) [[concepts/agent-components]]·[[concepts/effective-agents]] × #4 자기적용 [[concepts/loop-engineering-as-autonomous-agent]].
>
> ⚠️ **Provenance(정직)**: 이 페이지는 raw 소스 ingest 가 아니라, 쌓인 위키에 **질문을 던져(§7 query)
> 자기 자산만으로 합성**한 메타-지식이다. 모든 주장은 위 페이지 인용에 근거하며 새 외부 사실은 도입하지
> 않는다. **#4 [[concepts/loop-engineering-as-autonomous-agent]] 와 다른 축** — #4 는 방법론의 *구조*를
> Weng 3컴포넌트에 매핑(architecture), 이 페이지는 *정직/인식론 규율(§10)*을 에이전트 설계 *원칙*에 매핑(epistemics).

## 질문 (이 페이지가 답하는 것)
*"이 방법론의 **정직 불변식**(§10: ① no-op·실패도 **무엇이든 기록** · ② 진척 **날조 금지** ·
③ '후보 없음·교훈 없음·변화 없음'도 **유효한 결과로 그대로** · ④ **추정은 추정으로** 표기)은 에이전트
설계의 무엇에 대응하나? **Reflexion** 의 self-reflection? Anthropic 의 **투명성/단순성** 원칙? 무엇과
일치하고, 무엇이 이 방법론 **고유**인가?"*

## 한 줄 답 (정직)
정직 불변식은 에이전트 설계의 **한 원칙에 대응하지 않는다.** 그것은 **영속·compounding 기억의 ground-truth
무결성 제약**이며, 에이전트 문헌의 세 가지(Reflexion 의 anti-hallucination · Anthropic Transparency · 자율
루프의 "ground truth")와 **겹치되**, 그 셋을 *도구적·per-trajectory·reward 결합* 에서 ***구성적·per-artifact·
reward 비결합*** 으로 **일반화**한다. 질문이 댄 세 후보 채점: Reflexion = △ **부분**, 투명성 = ✅ **강하나
청중이 둘**, 단순성 = ✗ **약함**. 질문이 *대지 않은* 더 강한 짝은 자율 루프의 **ground truth**다. 그리고
세 조항 중 **③ "'없음'도 유효한 결과"** 는 양쪽 문헌에 **깨끗한 선례가 없는 — 이 방법론 고유** 조항이다.

## 매핑 요약표
| §10 조항 | 가장 가까운 에이전트 설계 | 판정 |
|---|---|---|
| ② 날조 금지 (anti-hallucination) | 자율 루프 **ground truth**(raw §6) + Reflexion 환각 감지 | ✅ 일치 (단 층이 다름 — 영속 아티팩트 vs trajectory) |
| ① 무엇이든 기록(no-op·실패 포함) | Anthropic **Transparency**(3원칙 ②) | ✅ 강함 (단 청중이 사람 **+ 미래 에이전트** 둘) |
| ② 실패도 기록 → 자기교정의 전제 | **Reflexion**(실패 trajectory 감지·교정) | △ 부분 (Reflexion=reward 결합/도구적, §10=규칙/구성적) |
| ③ **'없음'도 유효한 결과** | (선례 없음) | ★ **이 방법론 고유** |
| ④ 추정은 추정으로 표기 | (느슨) ACI poka-yoke / 단순성 | ✗ 약함 (인식적 겸손 ≠ 복잡도 최소화) |

## 일치하는 곳 (정직)
**1. ② 날조 금지 ↔ 자율 루프 "ground truth" — 가장 강한 대응(질문이 안 댐).** Anthropic 자율 에이전트
루프는 "매 스텝 **환경에서 'ground truth' 획득**(툴 결과·코드 실행)으로 진척 평가 … **환경 피드백 루프가
없으면 에이전트는 자기 진척을 알 수 없다**"([[concepts/effective-agents]] 자율 에이전트 루프, raw §6).
§10 의 "**날조 금지 · 실패도 기록**" 은 정확히 **기록을 ground truth 로 유지하는 규율**이다. 진척을 날조하면
에이전트는 *자기 진척 신호를 스스로 파괴* 한다 — 다음 recall(§9)이 거짓을 읽고 맹목이 된다. **#4 의 통찰
([[concepts/loop-engineering-as-autonomous-agent]] 어긋남 c: "휘발 brain + 영속 memory")과 합치면**: 휘발
brain 에선 유일한 연속성이 **기록**이므로, 그 ground-truth 무결성은 *위생*이 아니라 **존재 조건**이다 →
이것이 정직을 한낱 미덕이 아니라 **불변식**으로 끌어올린 이유.

**2. ① 무엇이든 기록 ↔ Anthropic Transparency — 강함(단 이중 청중).** Anthropic 3원칙 ② **Transparency** =
"에이전트의 **계획 단계를 명시적으로 보여줌**"([[concepts/effective-agents]] 3원칙). 이 레포 매핑 = "의미
단계마다 git commit · sprint 로그 · activity"(같은 페이지 "이 레포에서" ②). §10 의 "**무엇이든 기록(no-op·
실패 포함)**" 은 그 투명성의 **극단판**이다. **차이(어긋남)**: Anthropic 의 투명성은 *사람 감독* 을 위한
한쪽 청중이지만, §10 의 기록은 청중이 **둘** — 사람(감독) **과 미래 에이전트(recall)**. 휘발 brain 이라
*미래의 자신* 이 곧 외부 독자이기 때문(아래 어긋남 3).

**3. ② anti-hallucination/실패 감지 ↔ Reflexion — 부분.** **Reflexion** 은 "reward·휴리스틱으로 비효율·
**환각** trajectory 감지·교정"한다([[concepts/agent-components]] 컴포넌트 1, self-reflection). §10 의 "실패도
기록" 은 그 감지·교정의 **전제 재료**(지운 실패는 교정할 수 없다). #4 가 이미 "self-reflection ↔ retro"를
짚었는데([[concepts/loop-engineering-as-autonomous-agent]] 어긋남 e: retro=Reflexion / 진화=Algorithm
Distillation), 이 페이지는 그 매핑을 **인식론 차원으로 확장** — retro 가 *언제* 반성하느냐의 매핑이라면,
§10 은 *무엇을 참되게 남기느냐* 의 매핑이다. 단 **층이 다르다**: Reflexion 은 *추론/행동 trajectory* 의
anti-hallucination, §10 은 *영속 아티팩트* 의 anti-hallucination.

## 어긋나는 곳 + 고유 (정직 부가가치)
**(고유 ★) ③ "'없음'도 유효한 결과" — 양쪽 문헌에 깨끗한 선례 없음.** Reflexion 에서 **no-op/null
trajectory 는 반성할 게 없는**(보상 신호 없는) 빈 결과 → 버려진다. Anthropic 의 ground-truth 는 *진척이
있을 때* 측정 의미가 있다. **어느 쪽도 "후보 없음·교훈 없음·변화 없음" 을 일급 산출로 보지 않는다.** §10
은 본다 — "그대로 기록"하라 명령한다. **왜 필요한가** = compounding + 휘발 brain: null 을 누락하거나 그럴듯한
진척으로 메우면, *영속·compounding* 아티팩트([[concepts/llm-maintained-wiki]] "영속·누적 아티팩트")를 조용히
오염시키고 미래 루프가 그것을 **맹신**한다. **좋은 지식이 compounding 하듯 거짓·누락도 compounding 한다** —
그래서 이 위키는 ingest-source v2 의 "주제 무관 페이지는 억지 갱신 말고 정직 skip"([[skills/ingest-source]]
검증절 #3)이나 "cross-update 대상 없음(N회차)" 같은 **null 의 일급 기록**을 규약화했다. ← 이 조항이 이
방법론 **고유**다.

**(어긋남 1) reward 결합 vs 규칙 — Reflexion 매핑이 부분인 이유.** Reflexion 의 반성은 **도구적**이다(다음
trajectory 의 보상을 높이려 반성). §10 은 **구성적/의무론적** — 보상과 무관하게 참되게 기록한다. null
결과는 보상을 주지 않지만 §10 은 그래도 남기라 한다. 그래서 "§10 = Reflexion" 은 겹침은 있으나 **부분만**(△).

**(어긋남 2) 단일 청중 vs 이중 청중 — Transparency 매핑의 한계.** 위 일치 2 의 차이를 명시하면: Anthropic
Transparency 의 독자는 *사람 감독자* 다. §10 의 독자는 **사람 + 미래 에이전트(recall)** 둘 — 휘발 brain
이라 다음 세션의 자신이 외부 독자다([[concepts/loop-engineering-as-autonomous-agent]] 어긋남 c). 같은
"투명하게 남겨라" 가 *목적* 에서 갈린다: 디버깅 가능성(Anthropic) vs **기억 무결성**(§10).

**(어긋남 3, 약함) 단순성 ↔ §10 ≈ 거의 무관.** 질문이 "Anthropic **단순성**"을 후보로 올렸으나, §10 의
"추정은 추정으로 · 없는 연결 날조 금지" 는 **인식적 겸손**이지 **복잡도 최소화**([[concepts/effective-agents]]
3원칙 ① Simplicity: "설계를 단순하게")가 아니다. 굳이 잇자면 "없는 cross-update 를 억지로 만들지 마라"가
*과잉 합성 회피* 라는 점에서 단순성과 스치지만, 그건 동기가 다른 우연의 일치다. → ✗ **정직히 약함**(질문
영합해 억지로 잇지 않는다, §10).

## 종합 (질문 세 후보 채점 + 발견)
- **§10 ↔ Reflexion verbal self-reflection** → △ **부분**(anti-hallucination·실패 감지에서 겹치나, Reflexion
  =reward 결합/도구적이고 null 을 버리는 반면 §10=규칙/구성적이고 null 을 남긴다).
- **§10 ↔ Anthropic Transparency** → ✅ **강함**(단 청중이 사람 **+ 미래 에이전트** 둘 — 목적이 디버깅에서
  기억 무결성으로 확장).
- **§10 ↔ Anthropic Simplicity** → ✗ **약함/부정확**(인식적 겸손 ≠ 복잡도 최소화).
- **질문이 안 댄 최선의 짝(발견)** → §10 ↔ 자율 루프 **ground truth** = 가장 강한 대응. **§10 = "ground
  truth, 단 *per-step 환경* 이 아니라 *영속 compounding 기억* 에 대해."**
- **가장 의미 있는 통찰**: #4 가 "휘발 brain + 영속 memory" 를 이 방법론의 정체성으로 밝혔다면, §10 은 그
  정체성의 **무결성 보증**이다. memory 가 유일한 연속성이므로 그 ground-truth 가 깨지면 루프 전체가 맹목이
  된다 → 정직은 도덕적 장식이 아니라 **영속-기억 아키텍처가 작동하기 위한 인식론적 load-bearing 기반**.
  에이전트 문헌의 반성·투명성·ground-truth 가 모두 *도구적·per-trajectory·reward 결합* 인데, §10 은 그 셋을
  *구성적·per-artifact·reward 비결합* 으로 **일반화**하고, "③ '없음'도 유효한 결과" 가 그 일반화에서 양쪽에
  선례 없는 **고유 조항**으로 남는다.

## 관련
[[concepts/loop-engineering-as-autonomous-agent]] · [[concepts/effective-agents]] · [[concepts/agent-components]] ·
[[concepts/llm-maintained-wiki]] · [[concepts/wiki-operations]] · [[skills/ingest-source]] ·
[[sprints/2026-06-24-104711-query-honesty-invariant/sprint]]
