# Sprint — query 연산 첫 시연: 위키 방법론을 자율 에이전트 3컴포넌트로 자기적용

> sprint #4 · 범위: **공통**(프로젝트 무관 메타-질문) · op: sprint
> 위치: `wiki/sprints/2026-06-24-102247-query-self-application/` · 시작: 2026-06-24 10:22 KST
> schema=`../../../CLAUDE.md` · 정본=`../../../MANUAL.ko.md`
> 관련: [[index]] · [[log]] · 직전 activity=[[activities/2026-06-23-230026-ingest-autonomous-agents]] · 이전 sprint=[[sprints/2026-06-23-224945-ingest-autonomous-agents/sprint]]
> **연산: query (이번이 첫 시연)** — ingest 3회(#1~#3) 뒤 매뉴얼 §7 의 3 연산 중 미시연이던 query 를 처음 실행.

## 목표 (사용자 합의)
**매뉴얼 §7 query 연산을 처음으로 시연**한다. 지금까지 ingest 만 3회 했고 query·lint 는 미시연 —
연산 균형상 query 가 가장 우선(sprint #3 retro 다음 후보 #1).

- **질문(두 축을 가로지름)**: *"이 위키 방법론 자체를 Lilian Weng 의 자율 에이전트 3컴포넌트
  (planning·memory·tool-use)로 **자기적용**하면 무엇에 대응하나? 위키=장기 memory, sprint=planning,
  스킬/ACI=tool-use 인가? 이 매핑이 **성립하는 곳과 어긋나는 곳**은?"*
- 이 질문이 좋은 query 인 이유: ① 위키에 쌓인 축 A(위키 패턴)·축 B(에이전트 설계) **둘 다로만**
  답할 수 있음(자기 자산 활용) ② 답이 위키를 더 똑똑하게 만듦(자기적용 = 메타 지식).
- **query 의 핵심 규칙(§7)**: 채팅에 버리지 않고 **답을 새 위키 페이지로 되먹인다**. 출처 페이지들과
  상호 링크, [[index]]·[[log]] 갱신. → 탐색도 ingest 처럼 compounding.
- **정직 헤드라인(§10)**: 매핑이 깔끔히 1:1 로 떨어지면 그렇게, **어긋나면 어긋난다고** 정직히.
  억지로 깔끔한 답을 날조하지 않는다. 이미 [[concepts/agent-components]] 의 "이 레포에서" 절에
  매핑 조각이 흩어져 있음 → query 의 부가가치 = **통합 + 어긋남의 정직한 발굴**(없는 합의 날조 아님).

**종료조건(scope-driven)**: 질문이 [[index]]→관련 페이지 인용으로 합성되고 + **답이 새 concept
페이지로 되먹여져** [[index]]/[[log]] 에서 도달 가능 + 출처 페이지와 상호 링크 + activity(5W1H,
프롬프트 verbatim) + retro(종합검증·근거성) + **진화 정직 판정**(query 1회차 → skill 트리거 미충족
예상, 없는 진화 날조 금지)이 기록되면 종료. 기간 무관.

## 맥락 / recall (§9 — 직전 sprint·activity·스킬·카탈로그 회수)
- **recall 축 1 — sprint #3 retro 다음 후보 #1**: *"query 연산 첫 시연 — ingest 만 3회. 3소스·2축이
  쌓였으니 두 축 가로지르는 질문(예: 위키 방법론을 Weng 3컴포넌트로 자기적용? 위키=memory,
  sprint=planning, 스킬=tool/ACI?)에 §7 query 로 답하고 답을 새 페이지로 되먹임. 연산 균형상 가장 우선."*
  → **이번 sprint 가 정확히 그 후보의 실행**(compounding: 이전 retro 가 이번 목표를 예약).
- **recall 축 2 — 카탈로그**([[index]]): concept 5개 — 축 A(위키 패턴) [[concepts/llm-maintained-wiki]]·
  [[concepts/wiki-three-layers]]·[[concepts/wiki-operations]] / 축 B(에이전트 설계) [[concepts/effective-agents]]·
  [[concepts/agent-components]]. source 3·skill 1([[skills/ingest-source]])·sprint 3. **질문이 정확히
  축 A×축 B 를 가로지름** → 자기 위키만으로 답 가능(이게 query 가 의미 있는 이유).
- **recall 축 3 — 이미 흩어진 매핑(중복 회피)**: [[concepts/agent-components]] "이 레포에서" 절에
  memory↔recall/위키, self-reflection↔retro, decomposition↔task 분할, tool-use↔fanout 이 **부분적으로**
  있음. [[concepts/effective-agents]] "이 레포에서"엔 자율 루프↔sprint, ACI↔schema 가 있음. → query
  답은 이것들을 **하나의 자기적용 렌즈로 통합**하고, 흩어진 조각이 못 본 **어긋남**을 새로 발굴(부가가치).
- **recall 축 4 — 직전 ingest activity**: [[activities/2026-06-23-230026-ingest-autonomous-agents]].
  Weng 3컴포넌트 + Challenges(유한 컨텍스트·장기계획 취약·NL 신뢰성)가 답의 핵심 재료.
- **연산 차이 인지**: 이번은 **ingest 아님 = [[skills/ingest-source]] 미사용**(그 스킬은 외부 소스 흡수용).
  query 는 매뉴얼 §7 절차(index 먼저→관련 페이지→인용 합성→새 페이지 되먹임→spine 갱신)를 따른다.
  **query 전용 스킬은 아직 없음**(이번이 1회차) — §6-5 트리거(2회+) 미충족 예상.

## task 인덱스 (1M 컨텍스트 분할 — 답 합성 단일 컨텍스트 충분, fanout 불필요)
매뉴얼 §7 query 절차를 task 로 사상:
- [[sprints/2026-06-24-102247-query-self-application/tasks/T1-query-synthesize]] — §7: [[index]]→관련 5 concept 읽고 인용 합성 → **새 페이지 [[concepts/loop-engineering-as-autonomous-agent]] 되먹임**(성립/어긋남 정직)
- [[sprints/2026-06-24-102247-query-self-application/tasks/T2-backlink-spine]] — 되먹임 배선: 출처 5 concept 에 역링크 + [[index]]·[[log]] 갱신 + orphan/link lint
- [[sprints/2026-06-24-102247-query-self-application/tasks/T3-activity]] — §8: activity(5W1H, 프롬프트 verbatim, compounding 1줄)
- [[sprints/2026-06-24-102247-query-self-application/tasks/T4-retro-evolve]] — §6-4 회고·종합검증·근거성 + §6-5 진화 정직 판정(query 1회차→미충족)

## checkpoint (재개 지점)
- [x] 계획 — sprint 생성·목표 합의·recall(sprint#3 retro 후보#1·카탈로그·흩어진 매핑·직전 activity) 완료.
- [x] T1 query+되먹임 — 답 합성 + 새 concept 페이지(성립 4/어긋남 5). 외부 사실 도입 0.
- [x] T2 배선+spine — 역링크 5 + index·log(query op) + lint(UNRESOLVED 0·inbound 9).
- [x] T3 activity — 5W1H + 프롬프트 verbatim + compounding 1줄(외부 소스 0).
- [x] T4 retro+evolve — 종합검증 + 진화 판정(미충족·정직) + 갭 보고 → **종료**.

## 로그 (sprint 내부, append-only)
- [2026-06-24 10:22 KST] sprint 생성. 목표 합의(**query 첫 시연** — 위키 방법론↔Weng 3컴포넌트 자기적용) +
  recall(sprint#3 retro 후보#1 = 이번 목표·카탈로그 5concept·이미 흩어진 매핑 조각·직전 activity) 완료.
  연산=query(ingest 아님, 스킬 미사용, §7 절차). task 4분할(query 절차 사상). 범위=공통.
- [2026-06-24 10:31 KST] **T1 완료(§7 query 합성)**. [[index]]→관련 5 concept 정독(축 A 3+축 B 2) →
  인용 합성 → 새 페이지 [[concepts/loop-engineering-as-autonomous-agent]] **되먹임**(query 핵심 규칙).
  결과: **성립 4**(brain·planning·memory·tool-use) + **어긋남 5** — (a) 1:N 경계(many-to-many) (b) memory
  메커니즘 RAG↔사전합성 정반대 (c) **brain 휘발 vs 영속 = 방법론 정체성**(영속 brain+보조 memory →
  휘발 brain+영속 memory 로 뒤집음) (d) "스킬/ACI=tool-use" 약함(스킬=procedural memory+ACI) (e) self-
  reflection 2단(retro=Reflexion / 진화=Algorithm Distillation). 질문 세 등식 채점(위키=memory ✅거침 /
  sprint=planning △부분 / 스킬·ACI=tool-use ✗약함). **정직**: 외부 사실 0, 전 주장 위키 인용 근거.
- [2026-06-24 10:39 KST] **T2 완료(되먹임 배선 + spine + lint)**. 출처 5 concept 의 관련/교차 절에
  역링크(agent-components·llm-maintained-wiki·wiki-operations 엔 통합 노트도 — 자기적용이 그 페이지의 어떤
  주장을 떠받치는지 명시). [[index]] Concepts 에 **축 A×B 교차** 카테고리 신설 + Sprints 등록. [[log]] 에
  sprint+query op 첫 append → **op 집합에 `query` 보강**(schema `../../../CLAUDE.md` §8 op 집합엔 query
  누락 = **갭 발견**, retro 보고). **lint**: 실 위키링크 **UNRESOLVED 0**, 새 페이지 **inbound 9**(출처
  5+spine 2+sprint+T1 → orphan 아님). lint 스크립트 1차 오탐 36건(스킬 `<name>/SKILL.md` 규약·README
  플레이스홀더·grep 정규식 예시 `[[^`)을 **정직 식별·제외**(없는 깨진 링크 날조 안 함, §10).
- [2026-06-24 10:42 KST] **T3 완료(§8 activity)**. [[activities/2026-06-24-104200-query-self-application]]
  기록 — 5W1H + **사람 프롬프트 verbatim 발췌** + LLM 응답 요약 + **compounding 1줄**(이 query 가
  외부 소스 **0건**으로 성립 = sprint #1~#3 이 쌓은 5 concept 만으로 답; 한 축만 있었으면 못 던질 질문).
  [[index]] Activities 등록.
- [2026-06-24 10:48 KST] **T4 완료(§6-4 회고 + §6-5 진화) → sprint #4 종료**. 종합검증: query §7 절차
  4단계 전부 PASS(표), 답 근거성(인용·날조 0·질문 영합 회피), lint(UNRESOLVED 0·inbound 9·오탐 정직 제외).
  **진화 판정 = 미충족**: query 1회차라 §6-5 "2회+" 트리거 불충족 → **skill 미생성**(ingest #1 과 같은 규율,
  없는 진화 날조 안 함) + query 절차를 retro 에 씨앗으로 박제(2회차 skill 화 재료). **갭 발견 1**: schema
  §8·log op 집합에 query 누락 → log 헤더만 보강(내 소유), CLAUDE.md 는 정직 보고만(다음 후보 3). 다음 후보
  5(1=2번째 query→query-skill 최우선, 2=lint 정식 시연으로 3 연산 완주). [[log]] retro append. **sprint #4 종료.**

## 결과
**목표 달성 ✅** — 매뉴얼 §7 **query 연산을 처음 시연**(index→관련 페이지→인용 합성→**새 페이지 되먹임**).
- 산출(신규 1): [[concepts/loop-engineering-as-autonomous-agent]] — 위키 첫 **자기참조 합성물**(외부 소스
  아님). 성립 4 + 어긋남 5 + 질문 세 등식 채점.
- 되먹임 배선: 출처 5 concept 역링크(+3 통합 노트) · [[index]](축 A×B 교차 카테고리 신설·Sprints·Activities) ·
  [[log]](sprint+query op 첫 등장, op 집합 query 보강).
- 기록: [[activities/2026-06-24-104200-query-self-application]] (5W1H·프롬프트 verbatim·compounding 1줄).
- lint: 실 위키링크 UNRESOLVED 0 · 새 페이지 inbound 9(orphan 아님).
- **진화**: query 1회차 → §6-5 트리거 미충족 = **skill 미생성**(정직). 다음 후보에 query-skill 씨앗.

## 회고 (retro)
### 종합 검증 (됐/안 됐)
- **됐다**: query 가 §7 절차 4단계(index 먼저→관련 페이지→**인용과 함께 synthesis**→**좋은 답을 위키에
  되먹임**)를 빠짐없이 수행. 답이 위키 5 concept **인용에 근거**(외부 사실 도입 0 — 어긋남조차 위키 내부
  대비에서 도출). 새 페이지가 [[index]]/[[log]] 에서 도달 가능 + inbound 9(orphan 아님) + 실 링크 UNRESOLVED 0.
  scope 종료조건(질문 합성·새 페이지 되먹임·상호 링크·activity·retro·진화 판정) 전부 충족.
- **query 의 정체 확인(이번 핵심)**: query 의 산출은 *새 외부 지식*이 아니라 **기존 지식의 재배치·통합·
  어긋남 발굴**이었다. ingest 가 위키를 **넓힌다면**(새 소스 흡수), query 는 위키를 **깊게 한다**(쌓인
  페이지 사이의 숨은 관계·긴장을 표면화). 둘 다 새 페이지를 낳지만 재료의 출처가 다르다(ingest=raw, query=위키 자신).
- **안 한 것(정직)**: ① **lint 연산 정식 시연** — 이번에 부분 lint(링크 resolve·orphan)만 배선 검증으로
  돌렸고, §7 lint 전체(모순·낡은 주장·누락 교차참조·data gap)는 미시연(3 연산 중 lint 가 마지막 남음).
  ② 2번째 query·프로젝트 namespace(범위 밖). ③ schema(`CLAUDE.md` §8) 직접 수정 — 갭만 보고(아래).

### query 가 매뉴얼대로 됐나 (절차 점검)
| §7 query 단계 | 수행 | 증거 |
|---|---|---|
| [[index]] 먼저 읽기 | ✅ | recall 에서 index 정독 후 관련 5 concept 식별 |
| 관련 페이지로 drill-in | ✅ | 축 A 3 + 축 B 2 concept 전문 정독 |
| 인용과 함께 synthesis | ✅ | 새 페이지 모든 절이 [[concepts/...]] 인용 근거 |
| **좋은 답을 위키에 되먹임** | ✅ | [[concepts/loop-engineering-as-autonomous-agent]] 신설 + 양방향 배선 |

### 답의 근거성 (날조 0 검증)
모든 주장이 위키 인용. **어긋남 5**도 전부 위키 내부에서 도출: (b)RAG↔사전합성=[[concepts/llm-maintained-wiki]]
"RAG 와 차이", (c)brain 휘발=같은 페이지 "영속 아티팩트", (d)ACI≠tool=[[concepts/wiki-three-layers]]·
[[concepts/effective-agents]] 3원칙, (e)self-reflection 2단=[[concepts/agent-components]] Reflexion/AD.
**질문에 영합하지 않음**: 질문이 제안한 세 등식 중 둘(sprint=planning·스킬/ACI=tool-use)을 부정확(△/✗)으로
정직 채점 — 깔끔한 1:1 을 날조하지 않고 어긋남을 그대로 드러냄(§10).

### lint 결과
- **링크/orphan**: 모순·낡은 주장·orphan·깨진 링크 **후보 없음**(스크립트 실행: 실 링크 UNRESOLVED 0,
  새 페이지 inbound 9). lint 스크립트 1차 오탐 36건(스킬 `<name>/SKILL.md` 규약·README 플레이스홀더·grep
  예시)을 **덮지 않고 왜 오탐인지 근거를 남긴 뒤** 제외 — 없는 깨진 링크를 날조하지 않음(§10).
- **갭 발견 1(보고)**: [[log]] op 집합과 schema `../../../CLAUDE.md` §8 의 `<op>` 집합에 **`query` 가
  누락**돼 있었다(`{bootstrap, ingest, sprint, task, retro, lint, skill}` — query 가 빠짐). [[concepts/wiki-operations]]
  엔 query 가 3 연산으로 정의됐는데 운영 어휘집엔 없던 **불일치**. query 를 처음 써서 드러난 갭. **조치**:
  내 소유인 [[log]] 헤더 op 집합은 보강(query 추가). **schema(`CLAUDE.md`)는 사용자 정본이라 직접 수정
  보류** — 끝 요약·다음 후보에 "§8 op 집합 query 보강"으로 올림(scope=query 시연 유지, 갭은 정직 보고).

### 교훈 합성
- **별도 concept 페이지로 박을 새 도메인 교훈 없음**(정직) — query 의 산출물 자체
  ([[concepts/loop-engineering-as-autonomous-agent]])가 곧 이번의 지식이고, "query=위키를 깊게 함" 메타
  교훈은 [[concepts/wiki-operations]] query 절 교차참조로 이미 반영. 별도 페이지 불요.
- **메타 교훈(이번의 진짜 산출)**: ① query 의 부가가치는 **통합 + 어긋남 발굴**(흩어진 매핑을 합치고
  숨은 긴장을 표면화) ② query 가 **외부 소스 0**으로 성립한 것이 compounding 의 가장 깨끗한 실증(축 A·B
  가 둘 다 쌓였기에 교차 통찰 가능) — 둘 다 retro·activity 에 박제, 별도 페이지 불요.

### 진화(skill) 판정 — **미충족 = skill 미생성 (정직)**
§6-5 트리거 = "같은 성격 작업을 **2회+** skill 없이 했으면 skill 화". query 는 **이번이 1회차** → 트리거
**미충족**. → **skill 생성 안 함**. 이는 ingest 가 1회차(sprint #1)엔 skill 없이 하고 2회차(#2)에 ingest-source
를 만든 것과 **같은 규율**(없는 진화를 지어내지 않음, §10). **씨앗 남김**: 이번에 손으로 실행한 query 절차
= [index 정독 → 관련 페이지 drill-in → 인용 합성 → 새 페이지 되먹임 → 출처 역링크 배선 → index/log 갱신 →
lint] 를 retro 에 박아 둠 → **2번째 query 시 이 절차를 SKILL 로 정형화**(검증절: 인용 근거성·되먹임 여부·
orphan 0·질문 영합 회피)하는 §6-5 판정의 재료로.

### 다음 sprint 후보 (recall 용, 우선순위)
1. **2번째 query → query-skill 후보(§6-5 트리거)** — 또 다른 cross-axis 질문(예: lint 를 자기적용? /
   "이 위키가 실제 PM 에 쓰이면 projects/ 구조가 어떻게 작동?")에 query 하고, **2회차이므로 query 절차를
   SKILL 로 정형화 판정**. ingest-source 와 대칭의 compounding(연산 균형 + skill 진화). **최우선.**
2. **lint 연산 정식 시연** — 3 연산 중 마지막 미시연. 이번 부분 lint 를 넘어 §7 lint 전체(모순·낡은 주장·
   누락 교차참조·data gap·새 질문 제안)를 정식 sprint 로 → ingest/query/lint **3 연산 완주**.
3. **schema §8 op 집합 `query` 보강** — 이번 발견한 갭. `CLAUDE.md` §8 의 `<op>` 집합에 query 추가(작은
   lint성 수정, 사용자 확인 후). log 헤더는 이미 보강됨.
4. **fix 된 ingest-source 재-dogfood(4번째 ingest)** — sprint #3 fix(touch 측정·정직 skip)의 재검증.
5. **첫 프로젝트 namespace 생성** — 공통만 있는 현 상태에서 `projects/<id>/` 첫 사례(격리·승격 규칙 실측).
