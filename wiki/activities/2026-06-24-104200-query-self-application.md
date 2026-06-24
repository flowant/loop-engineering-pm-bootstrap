# Activity — query 연산 첫 시연 (위키 방법론 ↔ Weng 3컴포넌트 자기적용)

> 단일 활동 타임라인 1파일. 5W1H + 결과. 사람 프롬프트 = **verbatim**, LLM 응답 = 짧은 요약(§8).
> 소속 sprint: [[sprints/2026-06-24-102247-query-self-application/sprint]] · 카탈로그 [[index]] · 로그 [[log]]

## When
2026-06-24 10:22–10:4x KST (sprint #4, scope-driven 1세션).

## Who
사람(사용자) = 목표(query 첫 시연)·추천 질문·정직 규율 지정. LLM(Claude) = sprint 실행(recall·query 합성·되먹임·배선·기록).

## Why
sprint #1~#3 은 전부 **ingest** 였다 — 매뉴얼 §7 의 3 연산(ingest/query/lint) 중 **query 가 미시연**.
연산 균형을 맞추고(sprint #3 retro 다음 후보 #1), 쌓인 두 축(위키 패턴 × 에이전트 설계)을 가로지르는
질문에 답해 **위키가 자기 자산만으로 메타-지식을 합성**할 수 있는지 처음 시험하기 위해.

## What (사람 프롬프트 — verbatim, 핵심 지시부 발췌)
> ## 이번 sprint(#4) 목표 — query 연산을 처음으로 시연
> 지금까지 ingest 만 3회 했다. 매뉴얼 §7 의 3 연산(ingest/query/lint) 중 **query 가 아직 미시연**이다. 이번엔 query 를 매뉴얼대로 처음 돌린다.
> …
> 3. **두 축을 가로지르는 의미 있는 질문**을 던진다. … 추천 질문: **"이 위키 방법론 자체를 Weng 의 자율 에이전트 3컴포넌트(planning·memory·tool-use)로 자기적용하면 무엇에 대응하나? 위키=장기 memory, sprint=planning, 스킬/ACI=tool-use 인가? 이 매핑이 성립하는 곳과 어긋나는 곳은?"** — 위키에 쌓인 내용으로 답할 수 있고, 답이 위키를 더 똑똑하게 만드는 질문.
> 4. **매뉴얼 §7 query 절차대로 답한다**: [[index]] 를 먼저 읽고 → 관련 페이지로 들어가 → **인용과 함께 합성**. 채팅에만 답하고 끝내지 말고, **좋은 답을 새 위키 페이지로 되먹인다** … 되먹인 페이지는 출처 페이지들과 상호 링크하고 [[index]]·[[log]] 갱신.
> …
> 7. **진화(§6-5) 정직 판정** — query 는 이번이 **1회차**라 skill 생성 트리거(같은 성격 2회+)는 정직하게 **미충족**일 것이다. 없는 진화를 지어내지 말 것. 단 retro 다음 후보에 "2번째 query 시 query-skill 후보(§6-5 트리거)"를 남겨라.
> [정직 규율: 무엇이든 기록(no-op·실패 포함), query 답이 위키 근거가 약하면 약하다고·매핑이 어긋나면 어긋난다고 정직히, 억지로 깔끔한 답 날조 금지. 추정은 추정으로.]
> [커밋 규율: 각 task 끝날 때마다 git commit, 무엇/왜/정직/before-after/checkpoint 풍부히. demo 브랜치·push 금지·폴더 밖 금지·전부 한국어.]

## How (LLM 응답 — 짧은 요약)
1. **먼저 sprint #4 생성**(§6) → recall: sprint#3 retro 후보#1(=이번 목표)·[[index]] 카탈로그 5 concept·
   **이미 흩어진 매핑 조각**([[concepts/agent-components]]·[[concepts/effective-agents]] "이 레포에서" 절) 회수.
2. **query(§7)**: [[index]]→관련 5 concept 정독 → 인용 합성 → 새 페이지 [[concepts/loop-engineering-as-autonomous-agent]] **되먹임**.
3. 되먹임 배선: 출처 5 concept 역링크 + [[index]]·[[log]](query op 첫 등장) + lint(UNRESOLVED 0·inbound 9).
4. activity(이 파일)·retro·진화 판정.

## 결과
- **query 첫 시연 성공** — 매뉴얼 §7 절차(index→페이지→인용 합성→**새 페이지 되먹임**) 그대로. 채팅에
  버리지 않고 위키화 = 탐색도 compounding.
- 산출: 새 합성 페이지 **1**([[concepts/loop-engineering-as-autonomous-agent]], 축 A×B 교차, 외부 소스 아님 = 위키 첫 자기참조 합성물).
- 답 골자: **성립 4**(brain·planning·memory·tool-use) + **어긋남 5**(1:N 경계·memory RAG↔사전합성·
  **brain 휘발 vs 영속=정체성**·스킬/ACI≠tool-use·self-reflection 2단). 질문 세 등식 채점(위키=memory ✅거침/
  sprint=planning △부분/스킬·ACI=tool-use ✗약함) — 질문에 영합하지 않고 둘은 부정확하다 정직 판정.
- **정직 메모**: 외부 사실 0(전 주장 위키 인용 근거) · 매핑 억지 1:1 안 함 · lint 오탐 36건을 덮지 않고
  왜 오탐인지 근거 남김 · schema §8 op 집합의 `query` 누락을 갭으로 발견(retro 보고).
- 진화 판정(예고): query **1회차** → §6-5 트리거(2회+) **미충족** = skill 미생성(정직). 상세는 retro.

## compounding (이번엔 쌓인 위키 덕에 무엇을 답할 수 있었나)
**이 query 는 외부 소스 0건으로 성립했다** — 답 전체가 sprint #1~#3 이 쌓아 둔 5 concept(축 A 위키패턴 3 +
축 B 에이전트설계 2)의 인용만으로 합성됐다. 특히 sprint #3 이 ingest 한 [[concepts/agent-components]](Weng
3컴포넌트)와 sprint #1 의 [[concepts/llm-maintained-wiki]](RAG↔사전합성)가 **둘 다 있었기에** "brain 휘발 vs
영속" 같은 교차 통찰이 나왔다. 한 축만 있었으면 못 던질 질문 — **이전 루프들이 이번 답의 재료를 미리 쌓아둔
것**이 compounding 의 실증. 더해 sprint #3 retro 가 이번 목표 자체를 "다음 후보 #1"로 예약해 둔 것도 같은 증거.
