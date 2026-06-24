# Wiki Log

> Append-only 시간순 운영 로그. 한 줄 prefix 규약: `## [YYYY-MM-DD HH:MM KST] <op> | <요약>`
> `<op>` ∈ {bootstrap, ingest, **query**, sprint, task, retro, lint, skill}.
> (`query` 는 sprint #4 에서 처음 등장 — [[concepts/wiki-operations]] 의 3 연산 중 마지막 미시연분.
>  schema `../CLAUDE.md` §8 의 op 집합엔 아직 query 누락 → retro 에 갭으로 보고.)
> 빠른 조회: `grep "^## \[" log.md | tail -5`. 내용 카탈로그는 [[index]].

## [2026-06-23 20:37 KST] bootstrap | wiki spine + 필수 폴더 생성
3계층(raw/wiki/schema) 중 wiki/ 계층 초기화. spine(index·log) 작성,
필수 폴더 activities/·skills/·projects/ 생성(README 로 규약 명시).
concepts/·sources/·sprints/ 는 lazy 라 미생성. 정본 토대 소스는
`../raw/llm-wiki-karpathy.md` 에 verbatim 아카이브됨(직전 단계).

## [2026-06-23 20:41 KST] bootstrap | 셋업(1~3단계) 완료
schema(`../CLAUDE.md`) 작성 + skill 발견 심볼릭 링크(.claude/skills → wiki/skills) +
부트스트랩 5W1H 기록([[activities/2026-06-23-203734-bootstrap]]). 매뉴얼 §3 셋업 종료.
프로젝트·sprint 0개(첫 루프=4단계는 사용자 첫 목표 후). 다음: 사용자에게 첫 목표 질의.

## [2026-06-23 22:11 KST] sprint | #1 raw/llm-wiki-karpathy.md ingest 시작 (공통)
첫 루프(매뉴얼 4단계) 개시. 사용자 목표=토대 소스 ingest. 범위=공통(위키 패턴 정본).
sprint 생성 [[sprints/2026-06-23-221111-ingest-llm-wiki/sprint]], recall(직전=bootstrap·
카탈로그 비어있음) 후 task 6개로 분할. 산출 설계: source 1 + concept 3 페이지.

## [2026-06-23 22:13 KST] ingest | "LLM Wiki" (Karpathy gist) → 위키 4페이지 합성
`raw/llm-wiki-karpathy.md` 를 §7 ingest. 신규: [[sources/llm-wiki-karpathy]] +
개념 [[concepts/llm-maintained-wiki]]·[[concepts/wiki-three-layers]]·
[[concepts/wiki-operations]]. [[index]] Concepts/Sources/Sprints 섹션 갱신.
첫 ingest 라 갱신 대상 기존 페이지 없음(spine 만). orphan 0(상호 링크 완비).

## [2026-06-23 22:17 KST] task | activity 기록 (ingest 5W1H)
ingest 작업을 [[activities/2026-06-23-221733-ingest-llm-wiki]] 로 5W1H 기록(사람 프롬프트
verbatim). [[index]] Activities 섹션 등록. 남은 단계: sprint #1 retro·종료.

## [2026-06-23 22:18 KST] retro | sprint #1 종료 — 목표달성·lint깨끗·skill 미생성(정직)
[[sprints/2026-06-23-221111-ingest-llm-wiki/sprint]] 종합 검증. 목표 달성(소스→4페이지,
index/log 도달), lint 후보 없음(orphan 0). skill 진화 안 함 — ingest 1회차라 "2회+" 미충족
(2회차에 ingest-source skill 강력 후보). 다음 후보: 2nd ingest·query 시연·첫 프로젝트·lint.

## [2026-06-23 22:24 KST] sprint | #2 "Building Effective Agents"(Anthropic) ingest 시작 (공통)
2번째 소스 ingest 개시(#1 retro 의 다음 후보 #1 실행). 범위=공통(에이전트 방법론).
sprint 생성 [[sprints/2026-06-23-222447-ingest-building-effective-agents/sprint]], recall(직전
ingest 경험·#1 retro 예언·카탈로그) 후 task 8분할. WebFetch 선검증 성공 → fallback 불필요.
헤드라인 = **cross-source 갱신 실측**(기존 concept 강화) + 진화(ingest 2회차→skill 생성 판정).

## [2026-06-23 22:30 KST] ingest | "Building Effective Agents"(Anthropic) → 신규 2 + 갱신 3 페이지
2번째 소스(WebFetch, 비-verbatim 아카이브 `../raw/building-effective-agents-anthropic.md`)를 §7
ingest. 신규: [[sources/building-effective-agents-anthropic]] + hub [[concepts/effective-agents]].
**cross-source 강화**: [[concepts/llm-maintained-wiki]](augmented LLM memory·분업)·
[[concepts/wiki-operations]](orchestrator-workers↔§6 fanout)·[[concepts/wiki-three-layers]]
(3원칙↔schema) 3개 갱신(모순 0). → **1소스 touch = 5페이지(+spine 2)**, #1 의 cross-update 부재를
이번에 실증. [[index]] Concepts(축 A/B 분리)·Sources·Sprints 갱신.

## [2026-06-23 22:38 KST] retro | sprint #2 회고 — 목표달성·lint깨끗·cross-source 7페이지 실측
[[sprints/2026-06-23-222447-ingest-building-effective-agents/sprint]] 종합 검증. 목표 달성, lint
후보 없음(orphan 0). **cross-source 실측**: 1소스 touch=7(신규 2 + 갱신 3 + spine 2), #1(cross-
update 0)과 대비해 compounding 첫 입증(gist "10–15" 는 성숙 위키 기준이라 7 정상, 정직). 진화 판정
= **생성**(ingest 2회차 → §6-5 충족) → 다음 skill 단계에서 실행. 다음 후보: query 시연·skill dogfood.

## [2026-06-23 22:40 KST] skill | ingest-source 생성 (첫 skill) — ingest 2회차 트리거 충족
[[skills/ingest-source]] 생성(공통, 실파일 `wiki/skills/ingest-source/SKILL.md`). sprint #1·#2 의
손-ingest 를 정형화: raw 아카이브(비-verbatim 정직)→source→concept→**cross-source 갱신**→index/log.
필수 4절(언제·입출력·절차·**검증절 8항목 PASS/FAIL**) 구비. §2.4 배선 검증: `.claude/skills →
wiki/skills` 경유로 `.claude/skills/ingest-source/SKILL.md` resolve PASS + 툴 skill 목록 등장 확인.
[[index]] Skills·skills/README 갱신. **sprint #2 종료.** (1회차였던 #1 은 정직하게 미생성했음.)

## [2026-06-23 22:49 KST] sprint | #3 "LLM Powered Autonomous Agents"(Lilian Weng) ingest 시작 — **skill dogfood** (공통)
3번째 소스 ingest 개시(#2 retro 의 다음 후보 #2 실행). 범위=공통(자율 에이전트 방법론). sprint 생성
[[sprints/2026-06-23-224945-ingest-autonomous-agents/sprint]], recall(직전 ingest·**[[skills/ingest-source]] 회수**·
#2 retro 후보·카탈로그) 후 task 8분할(스킬 절차 9단계 사상). WebFetch 선검증 성공(소스 확정, fallback 불필요).
헤드라인 = **스킬 dogfood**(손-재발명 없이 절차 그대로 + **검증절 8항목 실제 실행**) + touch 추세(#1=0/#2=7→#3=?) + **정직한 진화 판정**(fix/no-fix).

## [2026-06-23 23:01 KST] ingest | "LLM Powered Autonomous Agents"(Lilian Weng) → 신규 2 + 강화 3 (스킬 dogfood)
3번째 소스(WebFetch, 비-verbatim 아카이브 `../raw/llm-powered-autonomous-agents.md`)를 [[skills/ingest-source]]
**절차 그대로** ingest(첫 dogfood). 신규: [[sources/llm-powered-autonomous-agents]] + hub [[concepts/agent-components]]
(planning/memory/tool-use 해부). **cross-source 강화 3**: [[concepts/effective-agents]](augmented LLM 내부 전개 +
ReAct/Reflexion↔추상루프, 온도차 nuance)·[[concepts/llm-maintained-wiki]](long-term memory=RAG ↔ 위키 대비)·
[[concepts/wiki-operations]](MIPS/ANN↔qmd). **wiki-three-layers 는 연결 약해 미갱신(§10 정직)**. → **1소스 touch = 7**
(신규 2+강화 3+spine 2), cross-update 수 #2=#3=3 → touch 는 **주제 중첩**이 결정(크기 단조증가 아님, #2 예상 보정).
[[index]] Concepts(축 B 에 agent-components)·Sources 갱신.

## [2026-06-23 23:05 KST] retro | sprint #3 회고 — dogfood 8/8 PASS·스킬 2곳 fix 판정·touch 추세 보정
[[sprints/2026-06-23-224945-ingest-autonomous-agents/sprint]] 종합 검증. 목표 달성, **스킬 검증절 8/8 PASS**
(lint UNRESOLVED 0·신규 inbound 7·8·log 파싱). **touch 추세 reconcile**: 사용자 "#1=0,#2=7" 은 두 지표 혼합
(0=cross-update 수, 7=총 touch) → #3 = cross-update **3**·총 touch **7**(#2 와 동일). **발견**: touch 는 위키
크기 단조증가가 아니라 **주제 중첩**으로 결정([[concepts/wiki-three-layers]] 미접촉이 증거 — #2 retro "자랄수록
증가" 예상 정직 보정). **dogfood 결과**: 절차 손-재발명 없이 그대로 실행 = 스킬 유효, 단 **2 구멍**(touch 측정
미수록·검증절 #3 의 "주제 무관 정직 skip" 모호) → 진화=**fix**(개선불요로 덮지 않고 최소 2곳만). 다음 후보: query 시연·fix 스킬 재dogfood.

## [2026-06-23 23:08 KST] skill | ingest-source v2 fix — dogfood 가 드러낸 2곳 보강 (sprint #3 종료)
[[skills/ingest-source]] 첫 실전 사용([[sprints/2026-06-23-224945-ingest-autonomous-agents/sprint]]) 결과
검증절 8/8 PASS 였으나 2곳 fix: ① **touch 수 측정** 절차화(절차 6·7 + 검증절 신규 #9) — 매 ingest 가
compounding 추세 데이터를 자동 기록 ② cross-update **"주제 무관 페이지 정직 skip"** 명문화(절차 6·검증절 #3) —
관련 없는데 억지 갱신=날조 방지(§10). 출처 노트·skills/README v2 이력. 배선 재검증 PASS(심볼릭 resolve·lint 0·9행).
**정직**: "개선 불요"(구멍 은폐)도 "대대적 재작성"(없는 문제 날조)도 아닌 **최소 2곳 fix** = 양방향 정직. **sprint #3 종료.**

## [2026-06-24 10:22 KST] sprint | #4 query 연산 첫 시연 시작 (공통)
[[sprints/2026-06-24-102247-query-self-application/sprint]] 생성. ingest 만 3회 했던 흐름에서
매뉴얼 §7 의 3 연산 중 미시연이던 **query** 를 처음 실행하는 sprint. 목표 = 두 축(위키 패턴 × 에이전트
설계)을 가로지르는 질문(위키 방법론을 Weng 3컴포넌트로 자기적용)에 §7 절차로 답하고 **답을 새 페이지로
되먹임**. recall: sprint #3 retro 다음 후보 #1 이 정확히 이 목표(compounding — 이전 retro 가 이번을 예약).

## [2026-06-24 10:31 KST] query | "위키 방법론↔Weng 3컴포넌트 자기적용" → 새 합성 페이지 1
**위키 첫 query 연산.** [[index]]→관련 5 concept(축 A 3+축 B 2) 인용 합성 → 새 페이지
[[concepts/loop-engineering-as-autonomous-agent]] 되먹임(query 핵심: 채팅에 안 버리고 위키화). 결과:
**성립 4**(brain·planning·memory·tool-use) + **어긋남 5** — 1:N 경계 / memory RAG↔사전합성 정반대 /
**brain 휘발 vs 영속(=방법론 정체성: 영속 brain+보조 memory 를 휘발 brain+영속 memory 로 뒤집음)** /
스킬·ACI≠tool-use / self-reflection 2단(retro=Reflexion·진화=Algorithm Distillation). 세 등식 채점
(위키=memory ✅거침 / sprint=planning △부분 / 스킬·ACI=tool-use ✗약함). 출처 5 concept 에 역링크 배선,
[[index]] 등록. **정직**: 외부 사실 0(전 주장 위키 인용 근거), 매핑 억지 1:1 안 함(어긋남 그대로 기록).

## [2026-06-24 10:48 KST] retro | sprint #4 종료 — query 첫 시연 성공·skill 미생성(정직)·schema 갭 1
[[sprints/2026-06-24-102247-query-self-application/sprint]] 종합 검증. **query §7 절차 4단계 전부 PASS**
(index→관련 페이지→인용 합성→**새 페이지 되먹임**), 답 근거성 = 위키 5 concept 인용(외부 사실 0, 어긋남도
위키 내부 대비에서 도출), **질문 영합 회피**(제안된 세 등식 중 둘을 △/✗ 정직 채점). lint: 실 링크 UNRESOLVED 0,
새 페이지 inbound 9(orphan 아님), 스크립트 오탐 36건 정직 식별·제외. **진화 판정 = 미충족**: query 1회차 →
§6-5 "2회+" 트리거 불충족 → **skill 미생성**(ingest #1 과 같은 규율 — 없는 진화 날조 안 함), query 절차는
2회차 skill 화 씨앗으로 박제. **갭 발견**: schema(`../CLAUDE.md` §8)·log op 집합에 `query` 누락([[concepts/wiki-operations]]
엔 연산으로 정의됐는데 어휘집엔 없음) → log 헤더만 보강, CLAUDE.md 는 정직 보고만. 다음 후보: **2번째 query→
query-skill(최우선)** · lint 정식 시연(3 연산 완주) · schema §8 query 보강 · ingest 재dogfood · 첫 프로젝트.

## [2026-06-24 10:47 KST] sprint | #5 2번째 query + query 스킬 탄생 판정 시작 (공통, 아크 캡스톤)
데모 아크(5-sprint) 마지막. 목표 = (a) 2번째 cross-axis query: §10 정직 불변식↔에이전트 설계 인식론
(#4 와 다른 축), (b) query 2회차 → query 스킬 §6-5 탄생 정직 판정. recall 4축(#4 박제 후보#1·query
절차 씨앗·[[skills/ingest-source]] 형식·근거 페이지). task 5분할.
[[sprints/2026-06-24-104711-query-honesty-invariant/sprint]]

## [2026-06-24 10:55 KST] query | "§10 정직 불변식 ↔ 에이전트 설계" → 새 합성 페이지 1
[[index]]→근거 페이지 정독 → 인용 합성 → 새 페이지 [[concepts/honesty-invariant]] 되먹임(외부 사실 0).
세 후보 채점: Reflexion △부분(reward 결합 vs 규칙·null 처리 갈림) / Transparency ✅강함(이중 청중) /
Simplicity ✗약함. 질문이 안 댄 더 강한 짝 발굴=자율루프 **ground-truth**. **고유 조항**="'없음'도 유효한
결과"(양쪽 문헌 선례 없음). 결론: 정직=영속-기억 아키텍처의 인식론적 load-bearing 기반. 되먹임 배선:
출처 5 concept 역링크 + [[index]](교차 카테고리·Sprints) 갱신. #4 와 다른 축(구조→인식론).

## [2026-06-24 11:08 KST] skill | query-synthesize 생성 (2번째 skill) — query 2회차 트리거 충족
query 가 #4·#5 **2회** 동일 절차[index 정독→관련 페이지 drill-in→인용 합성→새 페이지 되먹임→출처 역링크→
index/log→lint]를 손으로 재발명 → §6-5 "2회+" 트리거 충족 → [[skills/query-synthesize]] 정형화(필수 4절+
검증절 9항 PASS/FAIL). ingest 가 2회차(#2)에 [[skills/ingest-source]] 로 태어난 것과 대칭(ingest=위키 넓힘/
query=위키 깊게). §2.4 배선 검증: `.claude/skills → wiki/skills` 경유 resolve + 툴 skill 목록 등재(in-session 관측).
정직: 진짜 2회차 반복(없는 반복 날조 아님 — #4·#5 절차 대조 입증).

## [2026-06-24 11:14 KST] retro | sprint #5 종료 = 데모 아크 종료 — query 2회차·query 스킬 탄생·아크 캡스톤
종합검증: query §7 절차 4단계 PASS·답 근거성(외부 사실 0·질문 영합 회피=세 후보 △/✅/✗ 정직 채점)·
진화 충족→[[skills/query-synthesize]] 생성. **5-스프린트 아크 캡스톤**: 스킬0(#1)→ingest-source 탄생(#2)→
dogfood/v2 fix(#3)→query 1회차 미생성(#4)→query-synthesize 탄생(#5) = 같은 §6-5 규칙이 ingest·query 두
연산에서 동일 곡선 재현. compounding: recall 연쇄가 매 sprint 다음을 예약 + query 2회 외부소스 0.
안 한 것(정직): lint 정식 시연·query 스킬 dogfood·schema §8 query 보강 = 아크 이후 후보.
[[sprints/2026-06-24-104711-query-honesty-invariant/sprint]]

## [2026-06-24 14:48 KST] sprint | #6 lint 첫 standalone 시연 + lint 스킬 생성 시작 (공통, 헤드라인=스킬화)
[[sprints/2026-06-24-144822-lint-skill/sprint]] 생성. #5 retro 의 "안 한 것" 첫 후보(lint 정식 시연)를 집는다.
목표 = (a) lint 를 위키 전체에 처음 standalone 결정론 점검 → 리포트, (b) **헤드라인 = lint 스킬 생성**
([[skills/ingest-source]]·[[skills/query-synthesize]] 와 형식 parity). recall: lint 는 두 기존 skill 검증절
**안에서 인라인**으로만 반복돼 옴(standalone·skill 화는 처음). **스킬 생성 경로 = 사람-지시(경로 2)** —
§6-5 자율(2회+)과 별개 두 번째 경로(매뉴얼은 자율만 문서화 → 갭). task 5분할.

## [2026-06-24 14:52 KST] lint | 위키 첫 standalone lint — 7 차원 전수, 기존 위키 5 차원 깨끗 + 발견 3
**위키 사상 첫 `lint` op**(그동안 ingest/query skill 검증절 안 인라인만). [[sprints/2026-06-24-144822-lint-skill/tasks/T1-lint-run]].
§7 7 차원 결정론 점검: **기존 위키 = 끊긴링크 0·orphan 0·top-level index 0·모순 0·핵심개념 미페이지 0**(깨끗).
**진짜 발견 3**: ① stale — `skills/README` 가 query-synthesize 누락+생성경로 자율만(Low, C4 에서 닫음) ② spine —
schema §8 op집합에 `query` 누락(log 엔 있음, Low, 기추적 G8, carry) ③ 구조 — log 21 op vs activity 6 **이중
타임라인 중복**(Medium, #7 입력). 정직: 오탐 31(sprint task)+2(시점한정 역사기록) 근거 제외, WIP 6(자기 forward-ref) 분리.

## [2026-06-24 15:02 KST] skill | lint 생성 (3번째 skill, 헤드라인) — 사람-지시 경로(경로 2)
[[skills/lint]] 생성(공통, `wiki/skills/lint/SKILL.md`). C1 의 standalone lint 절차를 정형화: 필수 4절 +
검증절 8행(차원커버리지·결정론근거·**오탐근거제외**·깨끗정직·심각도+권고·**WIP분리**·날조0·log파싱). [[skills/ingest-source]]·
[[skills/query-synthesize]] 와 형식 parity(3 연산 = 넓힘/깊게/검사·정정 삼각 완성). §2.4 배선 PASS(심볼릭 resolve +
목록 `ingest-source·lint·query-synthesize` + in-session 등재). **생성 경로 = 사람-지시(경로 2)** — §6-5 자율(2회+,
lint 인라인 반복으로 사실상 충족)과 별개. **매뉴얼 §6-5 는 자율만 문서화 = 갭** → schema `CLAUDE.md` §6 에 두 경로 명문화(정본은 보고만).

## [2026-06-24 14:59 KST] task | activity 기록 + spine·README 갱신 (lint 발견 #5 닫음)
[[activities/2026-06-24-145909-lint-skill]] 5W1H 기록(사람 프롬프트 verbatim). spine 갱신: [[index]] 에
[[skills/lint]]·새 activity·sprint #6 등록 + #5 상태 정정. **skills/README 갱신 = lint 발견 #5(stale) 닫음** —
query-synthesize 누락 보강 + lint 등재 + "생성 시점" 두 경로 명문화. T4 = [[sprints/2026-06-24-144822-lint-skill/tasks/T4-activity-spine]].

## [2026-06-24 15:10 KST] retro | sprint #6 종료 — lint 스킬 탄생(사람-지시 경로 2)·3 연산 삼각 완성·dogfood 8/8 PASS
[[sprints/2026-06-24-144822-lint-skill/tasks/T5-retro-dogfood]]. 종합검증 4/4 달성: lint §7 7 차원 standalone·
**lint 스킬 4절+검증절 8행**·발견 실측·구조 발견. **스킬 생성 경로 정직 판정**: 이번 = **사람-지시(경로 2)** =
이 레포 첫 — #2·#5 의 자율(경로 1)과 대비. **매뉴얼 갭**(§6-5 자율만 문서화) → schema §6 명문화·정본 보고만.
**자기 dogfood 8/8 PASS** + 빈통과 아님 — placeholder 필터 갭 1 표면화·`<>` 규약 정정(만든 즉시 검증의 값).
교훈: 3 연산(넓힘/깊게/검사) 삼각 완성·두 경로·정직 다층. 안한것(정직): schema §8 query(carry)·log→activities 통합(#7).
**sprint #6 종료.** 다음 1순위 = #7 이중 타임라인 통합/포인터 강등.
