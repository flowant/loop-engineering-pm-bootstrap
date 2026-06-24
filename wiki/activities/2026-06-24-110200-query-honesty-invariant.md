# Activity — 2번째 query: 정직 불변식(§10)을 에이전트 설계로 자기적용 (+ query 스킬 탄생 판정의 query 부분)

> 단일 활동 타임라인 · 카탈로그 [[index]] · 시간 로그 [[log]]
> sprint: [[sprints/2026-06-24-104711-query-honesty-invariant/sprint]] (#5, 아크 캡스톤) · op: query
> 직전 활동: [[activities/2026-06-24-104200-query-self-application]] (#4 query 첫 시연)

## 5W1H
- **When**: 2026-06-24 10:47–11:02 KST (sprint #5 T1–T3).
- **Who**: 운영 에이전트(this LLM, 휘발 brain) + 사람(목표·질문 taste 제공).
- **Where**: `demo` 브랜치, `wiki/` 공통 트리. 산출 = [[concepts/honesty-invariant]].
- **What**: 매뉴얼 §7 query 를 **2번째로** 시연 — 위키에 쌓인 §10 정직 불변식과 축 B(에이전트 설계)만으로
  "정직 불변식이 에이전트 설계의 무엇에 대응하나"에 답하고, 답을 새 concept 페이지로 되먹임.
- **Why**: ① 연산 균형(query 1회차 #4 뒤 2회차) + #4 retro 가 박제한 다음 후보 #1 의 실행. ② **2회차**라
  §6-5 스킬 트리거 판정 대상(query 스킬 탄생 여부 — sprint 헤드라인, T4 에서). ③ 답이 §10↔인식론을 잇는
  아직 없던 교차를 박아 위키를 더 똑똑하게.
- **How**: [[index]] 먼저 → 근거 페이지(§10 정본 `../../MANUAL.ko.md` L70–71 + [[concepts/agent-components]]
  Reflexion + [[concepts/effective-agents]] 3원칙·자율루프 ground-truth + [[concepts/loop-engineering-as-autonomous-agent]]
  휘발 brain + [[concepts/llm-maintained-wiki]] compounding) drill-in → 인용 합성 → 새 페이지 되먹임 →
  출처 5 역링크 + [[index]]/[[log]] 갱신 → lint.

## 사람 프롬프트 (verbatim 발췌 — taste 신호)
> "이번 sprint(#5) 목표 — 2번째 query + query 스킬 탄생 판정 (스킬 진화 아크의 캡스톤). **이번이 계획된
> 5-스프린트 데모 아크의 마지막**이다. #4 의 retro 가 예약한 '2번째 query' 를 실행하고, query 가 이제
> **2회차 반복 작업**이 됐으니 §6-5 진화 규칙을 정직하게 적용한다 …"
>
> "추천: **'이 방법론의 정직 불변식(no-op·실패도 기록·날조 금지·"없음도 유효한 결과")은 에이전트 설계의
> 무엇에 대응하나? Reflexion 의 verbal self-reflection? Anthropic 의 투명성/단순성 원칙? 무엇과 일치하고
> 무엇이 이 방법론 고유인가?'** — 위키에 쌓인 내용으로 답 가능하고 답이 위키를 더 똑똑하게 만드는 질문."
>
> "**정직 규율**: query 답이 위키 근거가 약하면 약하다고, 매핑이 어긋나면 어긋난다고 정직히. 질문에 영합해
> 깔끔한 답 날조 금지."

## LLM 응답 (요약)
질문이 제안한 세 후보를 영합 없이 채점했다: **Reflexion=△ 부분**(anti-hallucination·실패 감지에서 겹치나
Reflexion 은 reward 결합·도구적이고 null trajectory 를 버리는 반면 §10 은 규칙·구성적이고 null 을 남김),
**Transparency=✅ 강함**(단 청중이 사람+미래 에이전트 둘), **Simplicity=✗ 약함**(인식적 겸손 ≠ 복잡도
최소화 — 억지로 안 이음). 질문이 *대지 않은* 더 강한 짝 = **자율 루프 ground-truth**("피드백 없으면 진척
모름")를 발굴. **고유 조항** = "'없음'도 유효한 결과"(양쪽 문헌에 선례 없음). 결론: 정직은 도덕적 장식이
아니라 **휘발 brain + 영속 memory 아키텍처(#4)가 작동하기 위한 인식론적 load-bearing 기반** — 에이전트
문헌의 반성·투명성·ground-truth 를 *도구적·per-trajectory·reward 결합* 에서 *구성적·per-artifact·reward
비결합* 으로 일반화. → [[concepts/honesty-invariant]].

## 결과
- 신규 1: [[concepts/honesty-invariant]] (위키 **2번째 자기참조 query 산출물**, #4 와 다른 축).
- 되먹임 배선: 출처 5 concept 역링크 + [[index]](교차 카테고리·Sprints) + [[log]](sprint+query op).
- lint: 실 위키링크 UNRESOLVED 0 · inbound 10(orphan 아님) · 오탐 1 정직 제외.
- query 스킬 §6-5 판정(2회차 트리거)은 T4 헤드라인으로 분리.

## compounding (한 줄)
이 2번째 query 도 **외부 소스 0건**으로 성립했다 — #4(구조 축)와 *다른* 인식론 축의 질문인데도 이미
쌓인 같은 5 concept + §10 만으로 답이 나왔다(축이 둘 쌓였기에 같은 자산을 두 렌즈로 재수확). 게다가 이
query 자체가 **§6-5 트리거를 채워 query 스킬 탄생을 촉발**하는 메타-루프 — 탐색(query)이 도구(skill)를
낳고, 그 도구가 다음 query 를 싸게 만든다. 출처 = [[concepts/honesty-invariant]] provenance 배너(외부 사실 0).
