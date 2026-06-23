# Sprint — Lilian Weng "LLM Powered Autonomous Agents" ingest (3번째 소스 · 스킬 dogfood)

> sprint #3 · 범위: **공통**(프로젝트 무관 방법론 소스) · op: sprint
> 위치: `wiki/sprints/2026-06-23-224945-ingest-autonomous-agents/` · 시작: 2026-06-23 22:49 KST
> schema=`../../../CLAUDE.md` · 정본=`../../../MANUAL.ko.md`
> 관련: [[index]] · [[log]] · 직전=[[activities/2026-06-23-223559-ingest-building-effective-agents]] · 이전 sprint=[[sprints/2026-06-23-222447-ingest-building-effective-agents/sprint]] · **사용 skill=[[skills/ingest-source]]**

## 목표 (사용자 합의)
**3번째 소스를 ingest** 하되, **sprint #2 에서 만든 [[skills/ingest-source]] 스킬을 실전 사용(dogfood)**한다.
- 소스(확정): **Lilian Weng, "LLM Powered Autonomous Agents"** (lilianweng.github.io, 2023-06-23).
  앞 2건([[sources/llm-wiki-karpathy]] Karpathy gist · [[sources/building-effective-agents-anthropic]]
  Anthropic blog)과 **다른 저자·다른 글**. `WebFetch` 선검증 성공 → fallback 불필요. 모델 추출 요약이라
  **verbatim 불가** → `raw/` 에 **NON-VERBATIM 배너(4요소)** 로 아카이브(스킬 절차 2).
- **이번 sprint 의 헤드라인 = 스킬 dogfood + 정직한 진화 판정**:
  1. 손으로 재발명하지 않고 [[skills/ingest-source]] 의 **절차 9단계를 그대로** 따라 ingest.
  2. 그 스킬의 **검증절 8항목을 실제로 실행**해 PASS/FAIL 을 기록(스킬의 첫 현장 시험).
  3. cross-source 갱신도 스킬 절차 6대로 수행하고 **touch 페이지 수를 실측**해 추세 기록
     (#1=cross-update 0 / #2=총touch 7 → #3=? — 두 지표를 정직히 구분해 보고).
  4. **진화(§6-5) 정직 판정**: dogfood 결과 스킬이 부족했으면(절차 누락·검증절 약함) **스킬을 fix**
     (무엇을·왜 고쳤는지 기록 — 이것도 유효한 진화). 충분했으면 "검증절 PASS, 개선 불요"로 정직 기록.
     없는 문제를 지어내지도, 있는 문제를 덮지도 않는다.

**종료조건(scope-driven)**: 새 소스 핵심이 위키 페이지로 합성되어 [[index]]·[[log]] 에서 도달 가능 +
스킬 절차대로 cross-source 갱신 수행 + **스킬 검증절 8항목 실행·기록** + touch 추세 실측 + activity(5W1H)·
retro·**진화 판정(fix/no-fix)** 기록되면 종료. 기간 무관.

## 맥락 / recall (스킬 절차 1 — 직전 ingest 경험 + 스킬 회수)
- **recall 축 1 — 직전 ingest activity**: [[activities/2026-06-23-223559-ingest-building-effective-agents]].
  #2 에서 cross-source 갱신이 처음 작동(빈 위키였던 #1 은 cross-update 0). 패턴 = 신규 source 1 + 신규
  concept 1 + 기존 concept 강화 N + spine 2.
- **recall 축 2 — 스킬 회수(이번의 핵심)**: [[skills/ingest-source]]. 절차 9단계(sprint확인/recall →
  fetch&raw아카이브 → 정독·추출 → source페이지 → concept합성 → **cross-source갱신** → spine → activity/retro/진화 →
  단계별commit) + 검증절 8항목(도달성·합성·cross-update·링크resolve·orphan0·raw정직·log파싱·정직).
  **이번엔 이 절차를 손-재발명 없이 그대로 따른다** = compounding 증거 수집(스킬 덕에 무엇이 더 빠른가).
- **recall 축 3 — #2 retro 의 다음 후보 #2**: *"3번째 ingest + skill 적용(dogfood) — 검증절이 현장에서
  PASS 하는지 시험(skill 의 첫 사용). touch 페이지 수 추세도 관찰."* → **이번 sprint 가 정확히 그 후보의 실행.**
- **recall 축 4 — 카탈로그**([[index]]): concept 4개(축 A 위키패턴 3 + 축 B 에이전트설계 1=effective-agents),
  source 2개, skill 1개. cross-update 후보 = **effective-agents(가장 강함: augmented LLM 의 내부를 Weng 이
  planning/memory/tool-use 로 전개) · llm-maintained-wiki(memory 축: Weng 의 long-term memory=vector store
  ↔ 위키 vs RAG 대비) · wiki-operations(retrieval 확장=MIPS/ANN ↔ qmd 스케일링)**. wiki-three-layers 는
  연결이 약하면 **억지 갱신하지 않고 "대상 아님" 정직 기록**(스킬 절차 6 + §10).
- **소스 성격**: Weng 의 자율 에이전트 해부(planning/memory/tool-use) = **프로젝트 무관 공통** 방법론 →
  `wiki/{sources,concepts}/`(프로젝트 namespace 아님). 축 B(에이전트 설계) 보강 + 축 A(memory) 와 교차.

## task 인덱스 (1M 컨텍스트 분할 — 소스 요약 ~2KB, 단일 컨텍스트 충분, fanout 불필요)
스킬 절차 9단계를 task 로 사상:
- [[sprints/2026-06-23-224945-ingest-autonomous-agents/tasks/T1-fetch-archive]] — 스킬§2: WebFetch + `raw/` NON-VERBATIM 아카이브
- [[sprints/2026-06-23-224945-ingest-autonomous-agents/tasks/T2-source-page]] — 스킬§4: `sources/llm-powered-autonomous-agents.md`
- [[sprints/2026-06-23-224945-ingest-autonomous-agents/tasks/T3-concept-page]] — 스킬§5: `concepts/agent-components.md` 신규 hub 합성
- [[sprints/2026-06-23-224945-ingest-autonomous-agents/tasks/T4-cross-source]] — 스킬§6: 기존 concept 강화 + **touch 실측(헤드라인)**
- [[sprints/2026-06-23-224945-ingest-autonomous-agents/tasks/T5-spine-verify]] — 스킬§7 + **검증절 8항목 실제 실행 PASS/FAIL**
- [[sprints/2026-06-23-224945-ingest-autonomous-agents/tasks/T6-activity]] — 스킬§8: activity(5W1H, 프롬프트 verbatim)
- [[sprints/2026-06-23-224945-ingest-autonomous-agents/tasks/T7-retro]] — §6-4 회고·종합검증·touch 추세·dogfood 평가
- [[sprints/2026-06-23-224945-ingest-autonomous-agents/tasks/T8-evolve]] — §6-5 **진화: 스킬 fix or "PASS 개선 불요" 정직 판정**

## checkpoint (재개 지점)
- [x] 계획 — sprint 생성·목표 합의·recall(직전 ingest + 스킬 회수)·WebFetch 선검증 완료.
- [x] T1 fetch/archive — WebFetch 성공분을 raw/ 에 NON-VERBATIM 아카이브.
- [x] T2 source page — sources/llm-powered-autonomous-agents.md.
- [x] T3 concept page — concepts/agent-components.md (신규 hub).
- [x] T4 cross-source — 기존 concept 강화/링크 갱신 + touch 실측.
- [x] T5 spine+verify — index·log 갱신 + **스킬 검증절 8항목 실행·기록**.
- [x] T6 activity — 5W1H 기록.
- [ ] T7 retro — 종합검증·touch 추세·dogfood 평가·교훈.
- [ ] T8 evolve — 스킬 fix/no-fix 정직 판정 → **종료**.

## 로그 (sprint 내부, append-only)
- [2026-06-23 22:49 KST] sprint 생성. 목표 합의(3rd ingest + **스킬 dogfood**) + recall(직전 ingest·**스킬 회수**·#2 retro 후보#2·카탈로그) 완료. WebFetch 선검증 성공(Lilian Weng "LLM Powered Autonomous Agents" 확정, fallback 불필요). task 8분할(스킬 절차 9단계 사상). 범위=공통.
- [2026-06-23 22:51 KST] **T1 완료**(스킬 절차 2). WebFetch 추출본을 `raw/llm-powered-autonomous-agents.md` 에 **NON-VERBATIM 배너 4요소**(비-verbatim·WebFetch·원본 URL·fetch date)와 함께 아카이브. 3컴포넌트(planning: CoT/ToT/LLM+P·ReAct/Reflexion/CoH/AD · memory: 감각/단기/장기·MIPS-ANN(LSH/ANNOY/HNSW/FAISS/ScaNN) · tool-use: MRKL/Toolformer/HuggingGPT/API-Bank) + case studies + challenges 3 보존. 스킬 검증절 #6(raw 정직) 선통과.
- [2026-06-23 22:54 KST] **T2·T3 완료**(스킬 절차 4·5). source 페이지 [[sources/llm-powered-autonomous-agents]](#1·#2 와 대칭: Provenance NON-VERBATIM·절별요약·source→repo 매핑표·관련 concept) + 신규 hub concept [[concepts/agent-components]](planning/memory/tool-use 해부 + 이 레포 매핑: memory↔recall·위키, self-reflection↔retro, decomposition↔task 분할). **중복 아님 판정**: effective-agents=설계철학 / agent-components=내부해부 → 보완(스킬 절차 5 대로 신규). 상호 링크로 orphan 0 예정(T5 lint 확인).
- [2026-06-23 22:58 KST] **T4 완료(헤드라인, 스킬 절차 6)**. 기존 concept **3개** 강화: effective-agents(augmented LLM 의 내부를 Weng 3컴포넌트가 펼침 + ReAct/Reflexion 이 추상 루프 구현 + **정직 nuance**: Weng2023 열거 vs Anthropic2024 경계 = 온도차이지 모순 아님), llm-maintained-wiki(Weng long-term memory=vector store/RAG ↔ 위키=사전합성 대안, **대비 sharpening**), wiki-operations(MIPS/ANN=qmd 스케일링 정식 어휘, 가벼운 강화). **wiki-three-layers = 갱신 안 함**: Weng 의 에이전트 해부가 raw/wiki/schema 3계층과 진짜 연결 약함 → **억지 갱신 거부(§10 정직, 스킬 절차 6 "대상 아님" 분기)**. **touch 실측**: 신규 2 + cross-update 3 + spine 2 = **총 7** (cross-update 수 #2=3 = #3=3). → **추세 발견(정직)**: touch 는 위키 크기에 단조증가가 아니라 **주제 중첩(topical overlap)** 으로 결정 — #2 retro 의 "자랄수록 증가" 예상을 #3 가 정직히 보정(4번째 concept 은 주제 무관이라 미접촉).
- [2026-06-23 23:02 KST] **T5 완료(스킬 절차 7 + 검증절 실행)**. [[index]] Concepts(축 B 에 [[concepts/agent-components]], 강화 3개 주석)·Sources([[sources/llm-powered-autonomous-agents]]) 갱신, [[log]] ingest append. **스킬 검증절 8항목 실제 실행 → 전부 PASS**: ①도달성(index/log reachable) ②합성(agent-components 매핑 합성) ③cross-update(3 강화 + wiki-three-layers "대상아님" 정직) ④링크resolve(스킬 lint 한 줄 실행 → **UNRESOLVED 0**) ⑤orphan0(신규 inbound **7·8**) ⑥raw정직(NON-VERBATIM 배너 4요소) ⑦log파싱(grep tail prefix 정상) ⑧정직(강화/대비/온도차/대상아님 = 실제 일치). **dogfood 관찰(→T8)**: 절차는 손-재발명 없이 그대로 실행됐고 8/8 PASS = 스킬 유효. 단 **2개 작은 구멍** 발견 — (a) **touch 수 측정**이 절차/검증절에 없음(사용자 추적 요구·#2 retro 측정인데 스킬엔 미수록), (b) **검증절 #3 모호**("기존 페이지 있는데 미갱신=FAIL" 이 *주제 무관해서 정직히 건너뛴* 케이스를 과잉갱신으로 오인 유도 위험). → T8 에서 정직 fix.
- [2026-06-23 23:03 KST] **T6 완료(스킬 절차 8 / §8)**. activity [[activities/2026-06-23-230026-ingest-autonomous-agents]] 기록(5W1H + 사람 프롬프트 verbatim + **compounding 증거 1줄**: 스킬 덕에 ingest 순서 재발명 생략 + 검증절 체크리스트로 종료기준 일관 + "대상 아님" 분기로 과잉갱신 차단). [[index]] Activities 등록.

## 결과
_(T8 종료 시 채움)_

## 회고 (retro)
_(T7 에서 채움)_
