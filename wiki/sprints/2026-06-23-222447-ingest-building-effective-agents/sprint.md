# Sprint — Anthropic "Building Effective Agents" ingest (2번째 소스)

> sprint #2 · 범위: **공통**(프로젝트 무관 방법론 소스) · op: sprint
> 위치: `wiki/sprints/2026-06-23-222447-ingest-building-effective-agents/` · 시작: 2026-06-23 22:24 KST
> schema=`../../../CLAUDE.md` · 정본=`../../../MANUAL.ko.md`
> 관련: [[index]] · [[log]] · 직전=[[activities/2026-06-23-221733-ingest-llm-wiki]] · 이전 sprint=[[sprints/2026-06-23-221111-ingest-llm-wiki/sprint]]

## 목표 (사용자 합의)
**2번째 소스를 ingest** 한다 — "에이전트 방법론 / agentic loop / 효과적 에이전트 설계" 공개
자료 1건을 `WebFetch` 로 가져와 §7 ingest 워크플로대로 위키에 합성한다.
- 소스(확정): **Anthropic, "Building Effective Agents"** (engineering blog). WebFetch 성공 →
  fallback(MANUAL.ko.md) 불필요. fetch 가 모델 추출 요약이라 **verbatim 불가** → `raw/` 에
  **비-verbatim 명시 배너 + URL** 로 아카이브(§목표 단서대로).
- **이번 sprint 의 헤드라인 = cross-source 갱신 실측**: 새 소스가 기존 concept(특히
  [[concepts/llm-maintained-wiki]]·[[concepts/wiki-operations]])를 **강화/모순/링크**하도록
  실제로 갱신해 "1소스 → 여러 페이지 touch" 를 **측정**한다(gist "10–15페이지" 검증의 첫 실측).

**종료조건(scope-driven)**: 새 소스 핵심이 위키 페이지로 합성되어 [[index]]·[[log]] 에서 도달
가능하고, 기존 concept 최소 2개가 cross-source 갱신되고, activity(5W1H)·retro·skill 판정이
기록되면 종료. 기간 무관.

## 맥락 / recall (직전 sprint #1 의 ingest 경험 회수 — §목표 필수 단서)
- **recall 축 1 — 직전 activity/ingest**: [[activities/2026-06-23-221733-ingest-llm-wiki]].
  sprint #1 에서 ingest 절차를 **손으로** 정형화함: `읽기 → source 요약 페이지 → concept 페이지
  → index → log → activity`. 그때 **빈 위키 1회차라 갱신할 기존 페이지가 없어 신규 4페이지에
  그침** → 이번엔 기존 4페이지가 있으므로 **cross-update 가 비로소 가능**(그 retro 의 예언).
- **recall 축 2 — sprint #1 retro 의 다음 후보 #1**: *"2번째 소스 ingest → 그 회고에서
  `ingest-source` skill 생성(2회차 트리거 충족) + 첫 cross-source 갱신 실측."* → **이번 sprint 가
  정확히 그 후보의 실행**. 진화(skill) 판정이 이번엔 1회차→2회차로 바뀌므로 정직하게 재판정.
- **recall 축 3 — 카탈로그**: [[index]] 현재 concept 3개(llm-maintained-wiki hub·wiki-three-layers·
  wiki-operations), source 1개, skill **0개**. 이번에 source +1·concept +1·skill +1 예상.
- **소스 성격**: Anthropic 의 에이전트 설계 원칙 = **프로젝트 무관 공통** 방법론 자산 → sprint #1
  과 같이 `wiki/{sources,concepts}/`(프로젝트 namespace 아님). Loop Engineering 의 sprint 루프·
  fanout 규칙과 직접 맞물려 cross-synthesis 가치가 높음.

## task 인덱스 (1M 컨텍스트 분할 — 소스 요약 ~3KB, 단일 컨텍스트로 충분, fanout 불필요)
- [[sprints/2026-06-23-222447-ingest-building-effective-agents/tasks/T1-fetch-archive]] — WebFetch + `raw/` 비-verbatim 아카이브
- [[sprints/2026-06-23-222447-ingest-building-effective-agents/tasks/T2-source-page]] — `sources/building-effective-agents-anthropic.md` 작성
- [[sprints/2026-06-23-222447-ingest-building-effective-agents/tasks/T3-concept-page]] — `concepts/effective-agents.md` 신규 합성
- [[sprints/2026-06-23-222447-ingest-building-effective-agents/tasks/T4-cross-source]] — **기존 concept 3개 cross-source 갱신(헤드라인)**
- [[sprints/2026-06-23-222447-ingest-building-effective-agents/tasks/T5-spine-update]] — [[index]]·[[log]] 갱신(ingest) + 선제 lint
- [[sprints/2026-06-23-222447-ingest-building-effective-agents/tasks/T6-activity]] — activity(5W1H, 프롬프트 verbatim) 기록
- [[sprints/2026-06-23-222447-ingest-building-effective-agents/tasks/T7-retro]] — 회고·종합검증·lint·교훈 합성
- [[sprints/2026-06-23-222447-ingest-building-effective-agents/tasks/T8-evolve-skill]] — **진화: `skills/ingest-source` SKILL.md 생성(2회차 충족) + 배선 검증**

## checkpoint (재개 지점)
- [x] 계획 — sprint 생성·목표 합의·recall(직전 ingest 경험 회수) 완료.
- [x] T1 fetch/archive — WebFetch 성공분을 raw/ 에 비-verbatim 아카이브.
- [x] T2 source page — sources/building-effective-agents-anthropic.md.
- [x] T3 concept page — concepts/effective-agents.md (신규 hub).
- [x] T4 cross-source — 기존 concept 3개 강화/링크 갱신(헤드라인 측정).
- [x] T5 spine — index·log 갱신 + 선제 lint.
- [x] T6 activity — 5W1H 기록.
- [ ] T7 retro — 종합검증·lint·교훈.
- [ ] T8 evolve — ingest-source skill 생성 + 배선 검증 → **종료**.

## 로그 (sprint 내부, append-only)
- [2026-06-23 22:24 KST] sprint 생성. 목표 합의 + recall(직전 ingest 경험·#1 retro 예언·카탈로그) 완료. WebFetch 선검증 성공(소스 확정, fallback 불필요). task 8분할. 범위=공통.
- [2026-06-23 22:25 KST] T1 완료. WebFetch(Anthropic "Building Effective Agents") 모델 추출 요약을 `raw/building-effective-agents-anthropic.md` 에 **비-verbatim 배너(4요소: NON-VERBATIM·WebFetch·원본 URL·fetch date)** 와 함께 아카이브. 8핵심(워크플로vs에이전트·언제·프레임워크·augmented LLM·5패턴·에이전트루프·ACI·3원칙) 보존.
- [2026-06-23 22:26 KST] T2 완료. source 요약 페이지 [[sources/building-effective-agents-anthropic]] 작성(#1 source 와 대칭 포맷: Provenance 비-verbatim 명시·절별요약·source→Loop Engineering 매핑표·관련 concept). 신규 concept [[concepts/effective-agents]] 로 forward-link 4건.
- [2026-06-23 22:27 KST] T3 완료. 신규 hub concept [[concepts/effective-agents]] 작성(워크플로vs에이전트·단순성 우선·augmented LLM·5패턴·에이전트루프·ACI·3원칙). **이 레포 매핑 절**에 cross-synthesis(에이전트루프↔sprint, fanout↔orchestrator-workers, schema↔ACI, memory↔영속위키) — 소스 단독엔 없는 합성. 기존 concept 3개로 상호 링크.
- [2026-06-23 22:29 KST] **T4 완료(헤드라인)**. 기존 concept 3개에 "교차출처 강화" 절 + 링크 추가: llm-maintained-wiki(augmented LLM memory·분업 확증), wiki-operations(orchestrator-workers/parallelization↔§6 fanout), wiki-three-layers(3원칙↔schema/transparency/simplicity). 모두 **강화**(모순 0, 정직 표기). → **1소스가 touch 한 위키 페이지 = source 1(신규)+concept 1(신규)+concept 3(갱신)=5 (+spine 2 = 7)**. #1(빈 위키 4페이지)과 달리 cross-update 가 실제로 작동.
- [2026-06-23 22:30 KST] T5 완료. [[index]] Concepts(축 A 위키패턴/축 B 에이전트설계로 분리)·Sources·Sprints 갱신, [[log]] ingest 이벤트 append. **선제 lint PASS**: 실 위키링크 전부 resolve(UNRESOLVED 3건은 README `<placeholder>` 2 + lint 명령어 텍스트 자기참조 1 = 의도/오탐), 신규 페이지 inbound 9·8(orphan 0), log prefix grep 파싱 정상.
- [2026-06-23 22:36 KST] T6 완료. activity [[activities/2026-06-23-223559-ingest-building-effective-agents]] 기록(5W1H + 단계→커밋 + 사람 프롬프트 verbatim). [[index]] Activities 등록.

## 결과
_(T7 retro 에서 채움)_

## 회고 (retro)
_(T7 에서 채움)_
