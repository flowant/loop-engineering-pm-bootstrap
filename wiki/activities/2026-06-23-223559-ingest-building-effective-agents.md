# 2번째 소스 ingest — Anthropic "Building Effective Agents"

> activity #3 · op: ingest · 시각: 2026-06-23 22:24~22:36 KST · 완료 시점 기록
> sprint: [[sprints/2026-06-23-222447-ingest-building-effective-agents/sprint]] (범위=공통)
> 직전: [[activities/2026-06-23-221733-ingest-llm-wiki]] · 카탈로그: [[index]] · [[log]]

## 5W1H
- **Who**: 사용자(flowant@gmail.com) 지시 + LLM 에이전트(Claude Opus 4.8) 실행.
- **When**: 2026-06-23 22:24~22:36 KST.
- **Where**: 레포 `loop-engineering-pm-bootstrap`, 브랜치 `demo` (remote 없음, push 안 함).
- **What**: **2번째 소스** ingest — Anthropic "Building Effective Agents"(engineering blog)를
  `WebFetch` 로 가져와 §7 ingest 워크플로대로 위키에 합성. 신규 2페이지(source 1 + concept
  [[concepts/effective-agents]]) + **기존 concept 3개 cross-source 강화** + spine 갱신 + ingest
  skill 화([[skills/ingest-source]]).
- **Why**: sprint #1 retro 의 다음 후보 #1 실행. 빈 위키였던 #1 과 달리 이번엔 기존 concept 4개가
  있어 **cross-source 갱신("1소스→여러 페이지")이 비로소 가능** → gist "10–15페이지" 주장의 첫
  실측. 또 ingest 가 2회차가 되어 §6-5 "같은 작업 2회+ 무-skill → 스킬화" 트리거를 정직 판정.
- **How**: §2.5 루프(계획→실행→기록→회고→진화)를 sprint 안에서. §7 ingest(fetch→raw→source→
  concept→cross-update→index→log). WebFetch 가 모델 추출 요약이라 verbatim 불가 → raw/ 에
  **비-verbatim 배너** 명시(§10 정직). 의미 단계마다 git commit(narration).

## 한 일 (단계 → 커밋)
1. **계획**: sprint #2 생성·목표 합의·recall(직전 ingest 경험·#1 retro 예언·카탈로그)·WebFetch
   선검증 성공으로 소스 확정(fallback 불필요)·task 8분할. (`6177c30`)
2. **T1 fetch/archive**: WebFetch → `raw/building-effective-agents-anthropic.md` 비-verbatim
   배너로 아카이브. (`d559649`)
3. **T2 source page**: [[sources/building-effective-agents-anthropic]] (#1 source 와 대칭). (`d312d62`)
4. **T3 concept page**: 신규 hub [[concepts/effective-agents]] + Loop Engineering 매핑 절. (`1a6e5e8`)
5. **T4 cross-source(헤드라인)**: [[concepts/llm-maintained-wiki]]·[[concepts/wiki-operations]]·
   [[concepts/wiki-three-layers]] 강화(모순 0). (`fc644e4`)
6. **T5 spine**: [[index]](2축 재구성)·[[log]] 갱신 + 선제 lint PASS. (`27c1e3e`)
7. **기록**: 이 activity (T6).
8. **회고·진화**: retro(T7) + ingest-source skill 생성(T8, 2회차 충족).

## 결과 / 검증
- **cross-source 실측**: 1소스가 touch 한 위키 페이지 = 신규 source 1 + 신규 concept 1 + 갱신
  concept 3 = **5 (+spine index·log 2 = 7)**. #1(빈 위키 4페이지 신규만)과 대비해 **cross-update
  가 처음으로 작동** = compounding 위키의 본래 동작 입증. gist "10–15" 는 더 성숙한 위키 기준이라
  아직 7 — 과장 없이 정직 기록(위키 성장에 따라 증가 예상). ✅
- **lint 깨끗**: 실 위키링크 전부 resolve, 신규 페이지 inbound 9·8(orphan 0), log grep 파싱 OK. ✅
- **정직(raw)**: WebFetch 가 verbatim 아님 → raw/ 상단 NON-VERBATIM 배너 + 원본 URL 명시. ✅
- **진화(skill)**: ingest **2회차** → §6-5 충족 → [[skills/ingest-source]] 생성(T8). 1회차였던
  #1 에선 정직하게 안 만들었고, 이번엔 정직하게 만든다(없는 반복 날조도, 있는 반복 누락도 아님). ✅

## 다음 (후보)
- sprint #2 retro(T7)·진화(T8) 종료 후 → 다음 sprint 후보는 sprint.md "회고" 절 참조
  (query 연산 시연 / 첫 프로젝트 namespace / 정식 lint sprint 등).

---

## 대화 기록

**사람 (verbatim):**

> 이 폴더는 "Loop Engineering / 에이전트 프로젝트 관리 방법론"에 관한 LLM 위키 워크스페이스다. `MANUAL.ko.md`(방법론 정본)와 `CLAUDE.md`(schema)를 따른다. 위키는 이미 부트스트랩됐고, 직전 sprint #1 에서 Karpathy "LLM Wiki" 소스를 ingest 해 concept/source 페이지가 있다(`wiki/` 확인).
>
> **이번 sprint(#2) 목표**: **2번째 소스를 ingest** 한다.
> - 소스 = "에이전트 방법론 / agentic loop / 효과적인 에이전트 설계" 관련 **공개 자료 1건**을 `WebFetch` 로 가져온다 (예: Anthropic "Building Effective Agents", ReAct, context engineering 등 — 접근 가능한 것 하나). 가져온 핵심을 `raw/` 에 아카이브(verbatim 불가 시 요약+URL·비-verbatim 명시).
> - 만약 외부 fetch 가 막히면 **fallback**: 이 워크스페이스의 Loop Engineering 방법론(`MANUAL.ko.md`)을 2번째 소스로 삼아 concept 페이지로 ingest.
> - CLAUDE.md ingest 워크플로대로 `wiki/` 지식 페이지 작성 + index/log 갱신. **이번엔 기존 concept(특히 llm-maintained-wiki·wiki-operations)와의 cross-source 갱신**(강화/모순/링크)을 실제로 수행해 "1소스→여러 페이지 touch"를 실측하라.
>
> **매뉴얼 §2.5 루프 그대로**: sprint 먼저 생성 → 계획(**recall — 직전 sprint #1 의 activity·ingest 경험을 반드시 회수**) → 실행 → 기록(activity, 사람 프롬프트 verbatim) → **회고(종합 검증·평가)** → **진화**.
>
> **진화 단계 중요**: 회고에서 매뉴얼 규칙(같은 성격 작업 2회 이상 스킬 없이 수행 → 스킬화)을 **정직하게 판정**하라. ingest 가 이제 2회차이면 매뉴얼대로 `wiki/skills/<이름>/SKILL.md` 스킬을 만들고(언제·입출력·절차·**검증절** 필수), §2.4대로 CLI 툴 위치에 노출(심볼릭 링크는 이미 wiki/skills 를 가리킴). 임계 미충족이면 만들지 마라(정직).
>
> 각 의미 단계마다 git commit(무엇·왜·before/after 풍부히 — 영상 narration, 단계별 분리). 지금 `demo` 브랜치. push 금지. 폴더 밖 금지.
> 끝나면 (1) 무엇을 했는지(특히 스킬을 만들었는지/왜), (2) 다음 sprint 후보를 한국어로 요약.

**LLM (요약):** recall(직전 ingest 경험·#1 retro 가 이 sprint 를 예언·카탈로그) → 공통 sprint #2
생성·task 8분할 → WebFetch 로 Anthropic "Building Effective Agents" ingest: raw 비-verbatim
아카이브 + source 1 + 신규 concept 1 + **기존 concept 3 cross-source 강화**(1소스 touch 7페이지
실측) + spine 2축 재구성 + lint PASS. 단계별 커밋. **진화: ingest 2회차라 §6-5 충족 →
[[skills/ingest-source]] 생성**(1회차였던 #1 과 달리 정직하게 만듦). 다음=retro·skill·종료.
