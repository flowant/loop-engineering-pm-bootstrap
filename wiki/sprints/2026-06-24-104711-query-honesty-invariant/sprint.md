# Sprint — 2번째 query: 정직 불변식(§10)을 에이전트 설계로 자기적용 + query 스킬 탄생 판정

> sprint #5 · 범위: **공통**(프로젝트 무관 메타-질문) · op: sprint · **데모 아크(5-sprint)의 캡스톤**
> 위치: `wiki/sprints/2026-06-24-104711-query-honesty-invariant/` · 시작: 2026-06-24 10:47 KST
> schema=`../../../CLAUDE.md` · 정본=`../../../MANUAL.ko.md`
> 관련: [[index]] · [[log]] · 직전 activity=[[activities/2026-06-24-104200-query-self-application]] · 이전 sprint=[[sprints/2026-06-24-102247-query-self-application/sprint]]
> **연산: query (이번이 2번째 시연)** — #4 가 query 1회차였고, 이번이 2회차 → §6-5 스킬 트리거 판정 대상.

## 목표 (사용자 합의)
**계획된 5-스프린트 데모 아크의 마지막**이다. 두 가지를 한다:
1. **2번째 cross-axis query** 를 #4 와 **다른 질문으로** 던지고 §7 절차대로 답을 새 위키 페이지로 되먹인다.
   - **질문**: *"이 방법론의 정직 불변식(§10: no-op·실패도 기록 · 날조 금지 · '후보 없음·교훈 없음·변화
     없음'도 유효한 결과 · 추정은 추정으로)은 에이전트 설계의 무엇에 대응하나? Reflexion 의 self-
     reflection? Anthropic 의 투명성/단순성 원칙? 무엇과 일치하고 무엇이 이 방법론 고유인가?"*
   - **#4 와 다른 축**: #4 는 방법론의 **구조**를 Weng 3컴포넌트에 매핑(architecture). 이번은 방법론의
     **정직/인식론 규율(§10)**을 에이전트 설계의 *원칙*에 매핑(epistemics) — 같은 자산을 다른 렌즈로.
   - **좋은 query 인 이유**: ① 위키에 쌓인 §10(정직)·축 B(Reflexion=agent-components, 투명성/단순성·
     ground-truth=effective-agents)로만 답 가능 ② 답이 §10 ↔ 에이전트 설계 인식론을 잇는 **아직 없는
     교차**를 박아 위키를 더 똑똑하게 함.
2. **query 스킬 탄생 §6-5 판정 (이번 헤드라인 = 아크 클라이맥스)**: query 가 이제 **2회차**(#4·#5)다.
   ingest 가 2회차(#2)에 [[skills/ingest-source]] 로 태어난 것과 **동일 규율**로, query 절차가 손-재발명
   없이 반복 가능할 만큼 안정적이면 **query 스킬을 만든다**. 없는 반복을 지어내지도, 진짜 반복을 회피하지도
   않는다(§10 정직 판단).

## 종료조건 (scope-driven)
질문이 [[index]]→관련 페이지 인용으로 합성되고 + 답이 새 concept 페이지로 되먹여져 [[index]]/[[log]] 에서
도달 가능 + 출처 역링크 + activity(5W1H·프롬프트 verbatim) + **query 스킬 §6-5 판정(만들면 4절 구비·배선
검증 / 안 만들면 정직한 이유)** + **캡스톤 retro(이번 + 5-스프린트 아크 전체 회고)**가 기록되면 종료. 기간 무관.

## 맥락 / recall (§9)
- **recall 축 1 — #4 가 박제한 다음 후보 #1**: [[sprints/2026-06-24-102247-query-self-application/sprint]]
  retro = *"2번째 query → query-skill 후보(§6-5 트리거). 또 다른 cross-axis 질문에 query 하고 2회차이므로
  query 절차를 SKILL 로 정형화 판정. ingest-source 와 대칭의 compounding. 최우선."* → **이번 sprint 가 정확히
  그 후보의 실행**(compounding: 이전 retro 가 이번 목표를 예약 — 아크 전체가 그렇게 굴러왔다).
- **recall 축 2 — query 절차 씨앗(2회차 skill 화 재료)**: #4 retro 가 박아둔 손-절차 =
  `[index 정독 → 관련 페이지 drill-in → 인용 합성 → 새 페이지 되먹임 → 출처 역링크 배선 → index/log 갱신 → lint]`
  + 검증 후보(인용 근거성·되먹임 여부·orphan 0·질문 영합 회피). 이번에 같은 절차를 다시 손으로 실행 →
  2회차 반복 확증 시 SKILL 정형화.
- **recall 축 3 — 스킬 작성 형식 정본**: [[skills/ingest-source]](필수 4절=언제·입출력·절차·검증절 / v2 dogfood
  fix 형식 / 검증절 PASS·FAIL 표 / 빠른 lint 한 줄). query 스킬을 이 형식과 대칭으로.
- **recall 축 4 — 답의 근거 페이지**: §10 정직 불변식 정본=`../../../MANUAL.ko.md` L70–71 + `../../../CLAUDE.md` §10.
  매핑 대상 = [[concepts/agent-components]](Reflexion/ReAct/Algorithm Distillation·self-reflection·NL 신뢰성 한계),
  [[concepts/effective-agents]](3원칙 Simplicity·Transparency·ACI / 자율 루프 "환경 ground truth·피드백 없으면
  진척 모름"), [[concepts/wiki-operations]](lint=모순·낡은 주장 점검), [[concepts/loop-engineering-as-autonomous-agent]]
  (#4: 휘발 brain+영속 memory · self-reflection 2단=retro/진화 · 실행모드=supervised), [[concepts/llm-maintained-wiki]]
  (compounding 아티팩트·사람 프롬프트 verbatim=taste).
- **연산 차이 인지**: 이번은 ingest 아님 = [[skills/ingest-source]] 미사용. query(§7 절차)다. **query 전용
  스킬은 아직 없음**(이번이 2회차) → §6-5 트리거(2회+) **충족 가능성** → 헤드라인 판정 대상.

## task 인덱스 (1M 컨텍스트 분할 — 합성 단일 컨텍스트 충분, fanout 불필요)
- [[sprints/2026-06-24-104711-query-honesty-invariant/tasks/T1-query-synthesize]] — §7: [[index]]→근거 페이지 정독 → 인용 합성 → **새 페이지 [[concepts/honesty-invariant]] 되먹임**(일치/어긋남/고유 정직 채점)
- [[sprints/2026-06-24-104711-query-honesty-invariant/tasks/T2-backlink-spine]] — 되먹임 배선: 출처 역링크 + [[index]]·[[log]](query op) 갱신 + lint(resolve·orphan)
- [[sprints/2026-06-24-104711-query-honesty-invariant/tasks/T3-activity]] — §8: activity(5W1H·프롬프트 verbatim·compounding 1줄)
- [[sprints/2026-06-24-104711-query-honesty-invariant/tasks/T4-query-skill]] — **§6-5 진화 헤드라인**: query 2회차 → 스킬 탄생 정직 판정 → (충족 시) `skills/<name>/SKILL.md` 생성 + 배선 검증
- [[sprints/2026-06-24-104711-query-honesty-invariant/tasks/T5-retro-arc]] — §6-4 회고(이번 종합검증) + **5-스프린트 아크 캡스톤 회고**(스킬 진화 아크 결론) → 종료

## checkpoint (재개 지점)
- [x] 계획 — sprint 생성·목표 합의·recall(4축) 완료.
- [x] T1 query+되먹임 — 새 페이지 [[concepts/honesty-invariant]](세 후보 채점+ground-truth 발굴+고유 조항 1). 외부 사실 0.
- [x] T2 배선+spine — 역링크 5 + index·log(query op) + lint(UNRESOLVED 0·inbound 10·오탐 1 정직 제외).
- [x] T3 activity — [[activities/2026-06-24-110200-query-honesty-invariant]](5W1H·프롬프트 verbatim·compounding=메타-루프).
- [x] T4 query-skill — §6-5 트리거 **충족 → [[skills/query-synthesize]] 생성**(4절+검증절 9항). 배선 검증 OK(심볼릭 resolve+툴 목록 등재). #4·#5 절차 대조로 진짜 2회차 입증.
- [x] T5 retro — 종합검증 + **5-스프린트 아크 캡스톤**(스킬0→ingest 탄생/fix→query 탄생) → **종료**.

## 로그 (sprint 내부, append-only)
- [2026-06-24 10:47 KST] sprint 생성. 목표 합의(**2번째 query** — §10 정직 불변식↔에이전트 설계 + **query
  스킬 탄생 §6-5 판정**, 아크 캡스톤) + recall(4축: #4 박제 후보#1·query 절차 씨앗·ingest-source 형식·근거
  페이지). 연산=query(2회차, ingest 아님). task 5분할. 범위=공통.
- [2026-06-24 10:55 KST] **T1 완료(§7 query 합성)**. [[index]]→근거 페이지 정독 → 인용 합성 → 새 페이지
  [[concepts/honesty-invariant]] 되먹임(외부 사실 0). 세 후보 채점: Reflexion △부분 / Transparency ✅강함(이중
  청중) / Simplicity ✗약함. 질문이 안 댄 더 강한 짝 발굴=자율루프 **ground-truth**. **고유 조항**="'없음'도
  유효한 결과"(양쪽 문헌 선례 없음). 결론: 정직=영속-기억 아키텍처의 인식론적 load-bearing 기반. #4 와 다른 축.
- [2026-06-24 10:58 KST] **T2 완료(되먹임 배선+spine+lint)**. 출처 5 concept 역링크(교차참조 노트+관련
  링크 양방향) + [[index]](축 A×B 교차 카테고리에 #5·Sprints 등록) + [[log]](sprint+query op append).
  **lint**: 실 위키링크 UNRESOLVED **0** / 새 페이지 inbound **10**(orphan 아님). 오탐 1건 `[[concepts/...]]`
  (#4 retro 표 산문 placeholder, 내 변경 아님) §10 대로 근거 남겨 제외. 스킬 링크는 T4(탄생 시) 배선.
- [2026-06-24 11:02 KST] **T3 완료(§8 activity)**. [[activities/2026-06-24-110200-query-honesty-invariant]]
  기록 — 5W1H + 사람 프롬프트 verbatim 발췌 3블록 + LLM 응답 요약 + compounding 1줄. compounding 헤드라인:
  2번째 query 도 외부 소스 0(다른 축인데 같은 5 concept 재수확) + **query 가 §6-5 트리거를 채워 query 스킬
  탄생을 촉발하는 메타-루프**(탐색→도구). [[index]] Activities 등록.
- [2026-06-24 11:08 KST] **T4 완료(§6-5 진화 = 헤드라인) → [[skills/query-synthesize]] 탄생**. 정직 판정:
  #4·#5 절차를 대조하니 둘 다 동일 7단계[index→drill-in→인용 합성→되먹임→역링크→spine→lint]를 손으로
  재발명 → "같은 성격 2회+" **충족**(ingest #1손→#2손→skill 과 같은 패턴, 없는 반복 날조 아님 — 진짜 반복).
  스킬 생성(4절+검증절 9항 PASS/FAIL, ingest-source 대칭). 배선(§2.4): 심볼릭 resolve + 툴 skill 목록 등재
  in-session 관측 + log skill op. 정직 nuance: 표본 2건 모두 합성→concept → 다른 출력형 미검증을 스킬에 명시.
  lint: UNRESOLVED 0 · 새 스킬 inbound 4. **이로써 위키 = source 3·concept 7·skill 2·sprint 5.**
- [2026-06-24 11:14 KST] **T5 완료(§6-4 회고 + 5-스프린트 아크 캡스톤) → sprint #5 종료 = 데모 아크 종료.**
  종합검증(됐 (a)query·(b)진화 / 안 한 것 = lint 정식·query dogfood·schema §8 정직 기록), 절차 4단계 표 PASS,
  근거성(외부 사실 0·질문 영합 회피), lint(UNRESOLVED 0·inbound 10/4). **아크 캡스톤**: 같은 §6-5 규칙이
  ingest·query 두 연산에서 동일 곡선(1회차 미생성→2회차 탄생→dogfood/fix)을 재현 = 스킬 진화가 규칙의
  재현 가능한 산물. 다음 후보 5(1=query 스킬 dogfood). [[log]] retro append. **sprint #5 종료.**

## 결과
**목표 달성 ✅✅** — (a) 매뉴얼 §7 **query 를 2번째로 시연**(#4 와 다른 인식론 축) + (b) **query 스킬 탄생**
(§6-5 트리거 충족) = 스킬 진화 아크의 캡스톤.
- 산출(신규 2): [[concepts/honesty-invariant]](위키 2번째 자기참조 query 산출물) + [[skills/query-synthesize]]
  (2번째 공통 skill).
- query 답: 세 후보 채점(Reflexion △부분 / Transparency ✅강함·이중 청중 / Simplicity ✗약함) + 질문이 안 댄
  더 강한 짝 발굴(자율루프 ground-truth) + 고유 조항 1("'없음'도 유효한 결과") + 결론(정직=영속-기억
  아키텍처의 인식론적 load-bearing 기반).
- 되먹임 배선: 출처 5 concept 역링크 + [[index]](교차 카테고리·Skills·Sprints·Activities) + [[log]](sprint·query·skill op).
- 기록: [[activities/2026-06-24-110200-query-honesty-invariant]] (5W1H·프롬프트 verbatim·compounding=메타-루프).
- 진화: query 2회차 → **[[skills/query-synthesize]] 생성**(배선 검증 OK). 누적 = source 3·concept 7·skill 2·sprint 5.
- lint: 실 위키링크 UNRESOLVED 0 · 새 페이지 inbound 10 · 새 스킬 inbound 4 (orphan 0).

## 회고 (retro)
### 종합 검증 (됐/안 됐)
- **됐다 (a) query**: §7 절차 4단계(index 먼저→관련 페이지 drill-in→**인용과 함께 synthesis**→**새 페이지
  되먹임**)를 빠짐없이 수행(아래 표). 답이 위키 인용에 근거(외부 사실 0). #4 와 **다른 축**(구조→정직/인식론)
  이라 중복 아님. 새 페이지 도달 가능 + inbound 10 + UNRESOLVED 0.
- **됐다 (b) 진화**: query 2회차 → §6-5 트리거 **충족**을 #4·#5 절차 대조로 입증 → [[skills/query-synthesize]]
  생성(4절+검증절 9항) + 배선 검증(심볼릭 resolve+툴 목록 등재). **이게 이번 sprint·아크의 헤드라인.**
- **안 한 것(정직)**: ① **lint 연산 정식 시연** — 여전히 부분 lint(resolve·orphan)만, §7 lint 전체(모순·낡은
  주장·누락 교차참조·data gap·새 질문 제안)는 미시연(3 연산 중 lint 가 끝까지 남음 — 아크 이후 후보). ②
  query 스킬 **dogfood** — 만들었지만 아직 한 번도 *그 스킬로* query 를 안 돌렸다(ingest-source 가 #3 에서
  dogfood 된 것의 query 짝은 미래 sprint 몫). ③ schema(`CLAUDE.md` §8) op 집합 query 보강 — 여전히 보고만.

### query 가 매뉴얼대로 됐나 (절차 점검)
| §7 query 단계 | 수행 | 증거 |
|---|---|---|
| [[index]] 먼저 읽기 | ✅ | recall 에서 index 정독 후 근거 페이지 식별 |
| 관련 페이지로 drill-in | ✅ | §10 정본 + 4 concept 정독(Reflexion·3원칙·ground-truth·휘발 brain·compounding) |
| 인용과 함께 synthesis | ✅ | 새 페이지 모든 절이 인용 근거 + 세 후보 정직 채점 |
| **좋은 답을 위키에 되먹임** | ✅ | [[concepts/honesty-invariant]] 신설 + 양방향 배선 |

### 답의 근거성 (날조 0 검증)
모든 주장이 위키 인용(§10 정본 포함). **질문에 영합하지 않음**: 질문이 제안한 세 후보 중 둘(Reflexion·
Simplicity)을 △/✗ 로 정직 강등하고, 질문이 *대지 않은* ground-truth 를 더 강한 짝으로 올렸다 — 깔끔한
"정직=Reflexion" 같은 1:1 을 날조하지 않음(§10). 고유 조항("'없음'도 유효한 결과")도 "양쪽 문헌 선례 없음"
이라는 *부재* 를 단정 아닌 대조 근거로 표기.

### lint 결과
- **링크/orphan**: 모순·낡은 주장·orphan·깨진 링크 **후보 없음**(실 위키링크 UNRESOLVED 0, 새 페이지
  inbound 10·새 스킬 inbound 4). 오탐 1건 `[[concepts/...]]`(#4 retro 표 산문 placeholder)은 §10 대로 근거
  남겨 제외 + 스킬 lint 한 줄에 `...` 제외 규칙을 명문화(다음 lint 가 안 걸리게 도구 보강).

### 진화(skill) 판정 — **충족 = skill 생성 (정직)**
§6-5 트리거 = "같은 성격 작업을 **2회+** skill 없이". query 는 #4·#5 **2회** 동일 절차를 손으로 재발명 →
**충족** → [[skills/query-synthesize]] 생성. 이는 ingest 가 #1(손)·#2(손)→#2 에 ingest-source 를 만든 것과
**같은 규율**(없는 진화 날조도, 진짜 진화 회피도 안 함). **정직 nuance**: 표본 2건이 둘 다 합성→concept
페이지라 §7 의 다른 출력형(비교표·슬라이드)은 미검증 → 스킬에 추정으로 표기.

### ★ 5-스프린트 아크 캡스톤 — 스킬은 어떻게 진화했나 (이 데모의 결론)
이 데모는 매뉴얼의 **"같은 성격 작업 2회+ → 스킬"(§6-5)** 규칙 하나가 빈 위키에서 어떻게 도구를 길러내는지를
다섯 sprint 로 보였다. **스킬 0 으로 시작**(#1, Karpathy ingest 1회차 — 트리거 미충족이라 정직히 스킬 미생성)
→ **첫 스킬 탄생**(#2, Anthropic ingest 2회차 → ingest-source 가 §6-5 트리거로 태어남) → **dogfood + v2 fix**
(#3, Weng ingest 에서 그 스킬을 처음 실전 사용 → 검증절 8/8 PASS, 그래도 touch 측정·정직 skip 2곳 보강) →
**1회차 미생성의 재확인**(#4, query 첫 시연 — 새 연산이라 1회차, ingest 와 똑같이 정직히 스킬 0 + "2번째 query
→ skill 후보" 씨앗 박제) → **두 번째 스킬 탄생**(#5, query 2회차 → query-synthesize 가 ingest-source 와 대칭으로
태어남). 즉 **같은 규율이 서로 다른 두 연산(ingest·query)에서 독립적으로 같은 곡선**(1회차 미생성 → 2회차 탄생
→ 이후 dogfood/fix)을 그렸다 — 스킬 진화가 우연이 아니라 **규칙의 재현 가능한 산물**임을 두 번 입증한 것이
이 아크의 결론이다.

### compounding 누적 증거 (아크 전체)
매 sprint 의 recall 이 직전 산출을 끌어와 다음을 *예약* 했다: #1→#2 (ingest 반복이 skill 트리거를 채움) /
#3 이 #2 스킬을 dogfood / #4 retro 가 "2번째 query"를 다음 후보 #1 로 박제 → **#5 가 정확히 그 예약의 실행**.
그리고 query 두 번(#4·#5)이 **외부 소스 0건**으로 성립 — 축 A(위키 패턴)·축 B(에이전트 설계)가 둘 다 쌓였기에
같은 5 concept 를 두 렌즈(구조/인식론)로 재수확. **지식(ingest)·탐색(query)·도구(skill)가 한 루프 안에서 서로를
먹였다** = compounding 의 가장 깨끗한 실증.

### 다음 sprint 후보 (아크 이후, recall 용 우선순위)
1. **query-synthesize dogfood** — 3번째 query 를 *스킬로* 돌려(ingest-source 가 #3 에서 dogfood 된 것의 query
   짝) 검증절 9항을 실전 PASS/FAIL 채점 + 필요시 v2 fix. 스킬은 dogfood 전엔 미검증.
2. **lint 연산 정식 시연** — 3 연산 중 마지막 미시연. §7 lint 전체(모순·낡은 주장·누락 교차참조·data gap·
   새 질문 제안)를 정식 sprint 로 → ingest/query/lint **3 연산 완주**.
3. **schema §8 op 집합 `query` 보강** — #4 발견 갭. `CLAUDE.md` §8 의 `<op>` 에 query 추가(사용자 확인 후).
4. **첫 프로젝트 namespace 생성** — 공통만 있는 현 상태에서 `projects/<id>/` 첫 사례(격리·승격 규칙 실측).
5. **매뉴얼 갭 종합** — repo 목적(매뉴얼 validate)대로, 아크 전체에서 드러난 갭(§8 op·compounding 측정·
   dogfood 절차 암묵·스킬 출력형 일반화)을 매뉴얼 개선 제안으로 정리.
