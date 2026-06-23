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
- [x] T7 retro — 종합검증·touch 추세·dogfood 평가·교훈.
- [x] T8 evolve — 스킬 **fix**(2곳) 정직 판정 → **종료**.

## 로그 (sprint 내부, append-only)
- [2026-06-23 22:49 KST] sprint 생성. 목표 합의(3rd ingest + **스킬 dogfood**) + recall(직전 ingest·**스킬 회수**·#2 retro 후보#2·카탈로그) 완료. WebFetch 선검증 성공(Lilian Weng "LLM Powered Autonomous Agents" 확정, fallback 불필요). task 8분할(스킬 절차 9단계 사상). 범위=공통.
- [2026-06-23 22:51 KST] **T1 완료**(스킬 절차 2). WebFetch 추출본을 `raw/llm-powered-autonomous-agents.md` 에 **NON-VERBATIM 배너 4요소**(비-verbatim·WebFetch·원본 URL·fetch date)와 함께 아카이브. 3컴포넌트(planning: CoT/ToT/LLM+P·ReAct/Reflexion/CoH/AD · memory: 감각/단기/장기·MIPS-ANN(LSH/ANNOY/HNSW/FAISS/ScaNN) · tool-use: MRKL/Toolformer/HuggingGPT/API-Bank) + case studies + challenges 3 보존. 스킬 검증절 #6(raw 정직) 선통과.
- [2026-06-23 22:54 KST] **T2·T3 완료**(스킬 절차 4·5). source 페이지 [[sources/llm-powered-autonomous-agents]](#1·#2 와 대칭: Provenance NON-VERBATIM·절별요약·source→repo 매핑표·관련 concept) + 신규 hub concept [[concepts/agent-components]](planning/memory/tool-use 해부 + 이 레포 매핑: memory↔recall·위키, self-reflection↔retro, decomposition↔task 분할). **중복 아님 판정**: effective-agents=설계철학 / agent-components=내부해부 → 보완(스킬 절차 5 대로 신규). 상호 링크로 orphan 0 예정(T5 lint 확인).
- [2026-06-23 22:58 KST] **T4 완료(헤드라인, 스킬 절차 6)**. 기존 concept **3개** 강화: effective-agents(augmented LLM 의 내부를 Weng 3컴포넌트가 펼침 + ReAct/Reflexion 이 추상 루프 구현 + **정직 nuance**: Weng2023 열거 vs Anthropic2024 경계 = 온도차이지 모순 아님), llm-maintained-wiki(Weng long-term memory=vector store/RAG ↔ 위키=사전합성 대안, **대비 sharpening**), wiki-operations(MIPS/ANN=qmd 스케일링 정식 어휘, 가벼운 강화). **wiki-three-layers = 갱신 안 함**: Weng 의 에이전트 해부가 raw/wiki/schema 3계층과 진짜 연결 약함 → **억지 갱신 거부(§10 정직, 스킬 절차 6 "대상 아님" 분기)**. **touch 실측**: 신규 2 + cross-update 3 + spine 2 = **총 7** (cross-update 수 #2=3 = #3=3). → **추세 발견(정직)**: touch 는 위키 크기에 단조증가가 아니라 **주제 중첩(topical overlap)** 으로 결정 — #2 retro 의 "자랄수록 증가" 예상을 #3 가 정직히 보정(4번째 concept 은 주제 무관이라 미접촉).
- [2026-06-23 23:02 KST] **T5 완료(스킬 절차 7 + 검증절 실행)**. [[index]] Concepts(축 B 에 [[concepts/agent-components]], 강화 3개 주석)·Sources([[sources/llm-powered-autonomous-agents]]) 갱신, [[log]] ingest append. **스킬 검증절 8항목 실제 실행 → 전부 PASS**: ①도달성(index/log reachable) ②합성(agent-components 매핑 합성) ③cross-update(3 강화 + wiki-three-layers "대상아님" 정직) ④링크resolve(스킬 lint 한 줄 실행 → **UNRESOLVED 0**) ⑤orphan0(신규 inbound **7·8**) ⑥raw정직(NON-VERBATIM 배너 4요소) ⑦log파싱(grep tail prefix 정상) ⑧정직(강화/대비/온도차/대상아님 = 실제 일치). **dogfood 관찰(→T8)**: 절차는 손-재발명 없이 그대로 실행됐고 8/8 PASS = 스킬 유효. 단 **2개 작은 구멍** 발견 — (a) **touch 수 측정**이 절차/검증절에 없음(사용자 추적 요구·#2 retro 측정인데 스킬엔 미수록), (b) **검증절 #3 모호**("기존 페이지 있는데 미갱신=FAIL" 이 *주제 무관해서 정직히 건너뛴* 케이스를 과잉갱신으로 오인 유도 위험). → T8 에서 정직 fix.
- [2026-06-23 23:03 KST] **T6 완료(스킬 절차 8 / §8)**. activity [[activities/2026-06-23-230026-ingest-autonomous-agents]] 기록(5W1H + 사람 프롬프트 verbatim + **compounding 증거 1줄**: 스킬 덕에 ingest 순서 재발명 생략 + 검증절 체크리스트로 종료기준 일관 + "대상 아님" 분기로 과잉갱신 차단). [[index]] Activities 등록.
- [2026-06-23 23:05 KST] **T7 완료(§6-4 회고)**. sprint.md 결과·회고 채움. 종합검증(8/8 PASS·목표 충족). **touch 추세 reconcile**: 사용자 "#1=0,#2=7" 은 두 지표 혼합(0=cross-update·7=총touch) → #3 = cross-update 3·총 7. **발견**: touch 는 위키 크기 단조증가 아니라 **주제 중첩**이 결정(#2 retro 예상 보정, wiki-three-layers 미접촉이 증거). **dogfood 평가**: 8/8 PASS 지만 **2 구멍**(touch 측정 미수록·검증절 #3 모호) → 진화=**fix**(개선불요로 안 덮음, 대대적 재작성도 안 함=중간 정직). [[log]] retro append. 남은 단계: T8 진화(스킬 fix).
- [2026-06-23 23:08 KST] **T8 완료(§6-5 진화 = fix) → sprint 종료**. [[skills/ingest-source]] 를 **v2 로 최소 수정**: ① 절차 6·7·검증절 신규 #9 에 **touch 수 측정** 명문화(매 ingest 가 추세 데이터 자동 기록) ② 절차 6·검증절 #3 에 **"주제 무관 페이지 정직 skip"** 명시(억지 갱신=날조 방지, §10 정합). 출처 노트·skills/README 에 v2 이력. 재검증: lint UNRESOLVED 0·스킬 심볼릭 resolve PASS·검증절 9행. **정직 메모**: 8/8 PASS 였으나 "개선 불요"로 덮지 않고(구멍 은폐 회피) 딱 2곳만 고침(없는 문제 날조 회피) — 양방향 정직. **sprint #3 종료.**

## 결과
**목표 달성 ✅** — Lilian Weng "LLM Powered Autonomous Agents" 를 [[skills/ingest-source]] **절차 그대로
(dogfood)** ingest + 검증절 실측 + 정직한 진화.
- 산출(신규 2): [[sources/llm-powered-autonomous-agents]] + hub [[concepts/agent-components]].
- **cross-source 강화(3)**: [[concepts/effective-agents]](augmented LLM 내부 전개 + ReAct/Reflexion↔추상루프, 온도차 nuance)·
  [[concepts/llm-maintained-wiki]](long-term memory=RAG ↔ 위키 대비/sharpening)·[[concepts/wiki-operations]](MIPS·ANN↔qmd).
  **[[concepts/wiki-three-layers]] = 정직 미갱신**(주제 무관).
- spine: [[index]](축 B 에 agent-components·Sources +1·Activities)·[[log]](sprint·ingest·retro).
- 기록: [[activities/2026-06-23-230026-ingest-autonomous-agents]] (5W1H, 프롬프트 verbatim, compounding 1줄).
- **진화(T8)**: dogfood 결과 스킬 **2곳 fix**(touch 측정 절차화 + 검증절 #3 "주제 무관 정직 skip" 명문화).

## 회고 (retro)
### 종합 검증 (됐/안 됐)
- **됐다**: 소스 핵심이 [[index]]/[[log]] 에서 도달 가능, **스킬 검증절 8/8 PASS**(lint UNRESOLVED 0, 신규
  페이지 inbound 7·8 → orphan 0, log grep 파싱 OK, raw NON-VERBATIM 4요소). cross-source 강화 3건 실제 수행 +
  "대상 아님" 1건 정직 기록. scope 종료조건(스킬대로 ingest·검증절 실행·touch 실측·진화 판정) 전부 충족.
- **dogfood 성공(이번 핵심)**: 스킬 절차 9단계를 **손-재발명 없이** task T1–T8 로 그대로 실행. 스킬이
  실제로 작동(검증절이 현장에서 PASS)함을 입증 = 스킬의 첫 사용 성공.
- **안 한 것**: query 연산(이번도 ingest 전용), 추가 소스(범위 밖), 프로젝트 namespace(공통 유지).

### touch 추세 실측 보고 — 두 지표를 정직히 구분 (사용자 "#1=0,#2=7" reconcile)
사용자가 준 "#1=0, #2=7" 은 **서로 다른 지표를 섞은 것**이라 정직히 분리해 보고한다:

| sprint | 신규 페이지 | **cross-update**(기존 concept 갱신) | spine | **총 touch** |
|---|---|---|---|---|
| #1 (빈 위키) | 4 (source1+concept3) | **0** ← "#1=0" 의 출처 | 2 | 6 |
| #2 (기존 4페이지) | 2 | **3** | 2 | **7** ← "#2=7" 의 출처 |
| #3 (기존 5페이지) | 2 | **3** | 2 | **7** |

- **"#1=0" = cross-update 지표**, **"#2=7" = 총 touch 지표** — 두 다른 축이었다. #3 은 cross-update **3**, 총 touch **7**.
- **핵심 발견(정직, #2 retro 예상 보정)**: #2 retro 는 "위키가 자랄수록 touch 수 증가 예상"이라 했으나, #3 은
  위키가 4→5 페이지로 컸는데도 cross-update·총 touch 가 **둘 다 #2 와 동일(3·7)**. 이유 = touch 는 위키
  **크기**가 아니라 **새 소스와 기존 페이지의 주제 중첩(topical overlap)** 으로 결정된다. Weng 은 축 B(에이전트)
  +memory 라 그 3개를 건드렸고, 순수 아키텍처 개념([[concepts/wiki-three-layers]])엔 닿지 않았다(미갱신 1건이
  그 증거). → gist 의 "10–15페이지"는 소스가 **주제적으로 위키 대부분을 가로지를 때**의 상한이며, 좁은 주제
  소스는 그보다 적게 touch 하는 게 정상. **touch 수의 단조증가를 기대하지 말 것**이 #3 의 교훈.

### dogfood 평가 — 스킬 충분했나? (→ 진화 판정)
- **충분했던 점(8/8 PASS)**: 절차 9단계가 빠짐없이 실행 가능했고, 검증절 8항목이 전부 실제 명령으로
  점검돼 PASS. "대상 아님" 정직 분기(절차 6)가 wiki-three-layers 과잉갱신을 막아준 게 특히 유효.
- **드러난 구멍 2곳(정직 — 덮지 않음)**:
  - **(a) touch 수 측정이 스킬에 없음**: 사용자도 #2 retro 도 touch 추세를 핵심 측정으로 보는데, SKILL.md
    절차 6·검증절엔 "touch 수를 집계·기록하라"가 **없다**. 이번엔 sprint 맥락(기억)으로 측정 → 스킬에
    넣어야 매 ingest 가 자동으로 compounding 증거를 남긴다.
  - **(b) 검증절 #3 모호**: 현재 #3 의 FAIL 조건 = "관련 페이지가 있는데 갱신 누락". 이게 *주제 무관해
    정직히 건너뛴* 케이스(이번 wiki-three-layers)를 "FAIL" 로 오인해 **과잉갱신(없는 연결 날조)을 유도**할
    위험. "주제 관련된 것만 갱신, 무관한 것은 정직 skip" 을 명문화해야 §10 과 정합.
- **판정 = 진화(fix)**: "검증절 PASS 니까 개선 불요"로 덮는 것은 (a)(b) 를 숨기는 것이라 §10 위반. 반대로
  대대적 재작성은 없는 문제 날조. → **정확히 2곳만 최소 fix**(T8). 이게 정직한 진화.

### lint 결과
모순·낡은 주장·orphan·깨진 링크 **후보 없음**(검증절 4·5·7 명령 실행으로 확인). cross-update 를 "강화/대비/
온도차"로 표기하고 wiki-three-layers 를 "대상 아님"으로 남긴 것은 모두 실제와 일치(§10) — 없는 모순·없는
연결을 만들지 않음.

### 교훈 합성
- 별도 concept 페이지로 박을 **새 도메인 교훈 없음**(정직) — Weng 의 개념은 [[concepts/agent-components]] 가
  포착, Loop Engineering 연결은 그 매핑 절 + 3 cross-update 로 충분.
- **메타 교훈(이번의 진짜 산출)**: ① touch 는 주제 중첩이 결정(크기 아님) ② 스킬 dogfood 가 스킬 자체의
  구멍을 드러내는 메커니즘으로 작동 — 둘 다 sprint 기록(retro·진화)에 박제, 별도 페이지 불요.

### 진화(skill) 판정 — **fix (T8 에서 실행)**
dogfood 가 드러낸 (a)(b) 2곳을 [[skills/ingest-source]] 에 최소 수정. **정직 메모**: 8/8 PASS 였지만 "개선
불요"가 아니라 "작동하되 2곳 보강"이 사실 — 있는 문제를 덮지 않고, 없는 문제를 만들지 않는 중간의 정직.

### 다음 sprint 후보 (recall 용)
1. **query 연산 첫 시연** — ingest 만 3회. 이제 3소스·2축이 쌓였으니 두 축 가로지르는 질문(예: "이 위키
   방법론을 Weng 의 에이전트 3컴포넌트로 자기적용하면? 위키=memory, sprint=planning, 스킬=tool/ACI?")에
   §7 query 로 답하고 **답을 새 페이지로 되먹임**. 연산 균형상 가장 우선.
2. **fix 된 스킬 재-dogfood(4번째 ingest)** — 이번 fix(touch 측정·정직 skip)가 다음 ingest 에서 실제로
   매끄럽게 작동하는지 재검증. compounding 2주기.
3. **첫 프로젝트 namespace 생성** — 공통만 있는 현 상태에서 `projects/<id>/` 첫 사례로 격리·승격 규칙 실측.
4. **정식 lint sprint** — 3소스 규모면 슬슬 health-check 루틴 후보(아직은 검증절로 충분).
