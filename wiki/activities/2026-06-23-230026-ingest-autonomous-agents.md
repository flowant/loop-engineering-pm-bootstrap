# Activity — 3번째 소스 ingest (Lilian Weng "LLM Powered Autonomous Agents") · 스킬 dogfood

> 단일 활동 타임라인 1파일. 5W1H + 결과. 사람 프롬프트 = **verbatim**, LLM 응답 = 짧은 요약(§8).
> 소속 sprint: [[sprints/2026-06-23-224945-ingest-autonomous-agents/sprint]] · 카탈로그 [[index]] · 로그 [[log]]

## When
2026-06-23 22:49–23:0x KST (sprint #3, scope-driven 1세션).

## Who
사람(사용자) = 목표·소스 방향 지정 + 정직 규율 강조. LLM(Claude) = sprint 실행(스킬 dogfood·ingest·검증·기록).

## Why
sprint #2 에서 만든 [[skills/ingest-source]] 스킬을 **실전 사용(dogfood)**해, 스킬이 현장에서 작동하는지
(절차 재사용성 + 검증절 PASS/FAIL)와 cross-source touch 추세를 **실측**하기 위해. compounding(루프가 돌수록
숙련 누적)의 증거 수집이 핵심.

## What (사람 프롬프트 — verbatim, 핵심 지시부)
> 이번 sprint(#3) 목표 — 3번째 소스 ingest, 단 방금 만든 스킬을 실전 사용(dogfood):
> - 소스 = "에이전트 루프 / ReAct / context engineering / reflection" 등 에이전트 방법론 관련 공개 자료 1건을
>   `WebFetch` 로 가져온다(앞의 2건과 다른 글). 막히면 fallback 으로 접근 가능한 다른 공개 글.
> - 반드시 `wiki/skills/ingest-source/SKILL.md` 의 절차를 그대로 따라 ingest 하라(손으로 재발명 X — 스킬 재사용).
>   그 스킬의 검증절을 실제로 실행해 PASS/FAIL 을 기록하라.
> - cross-source 갱신(기존 concept 강화/모순)도 스킬 절차대로 수행, touch 페이지 수를 실측해 추세(#1=0, #2=7, #3=?) 기록.
> …
> 진화 단계 — 정직하게: dogfood 결과 스킬이 부족했으면(절차 누락·검증절 약함 등) 매뉴얼대로 스킬을 개선(fix)하라
> (이것도 유효한 진화 — 무엇을 왜 고쳤는지 기록). 충분했으면 "검증절 PASS, 개선 불요"로 정직히 남겨라. 없는
> 문제를 지어내지도, 있는 문제를 덮지도 말 것.
> … 특히 "이번엔 스킬 덕에 무엇이 더 빠르거나 일관됐는지"를 회고/커밋에 한 줄 남겨라(compounding 증거). 지금 demo 브랜치. push 금지. 폴더 밖 금지.

## How (LLM 응답 — 짧은 요약)
스킬 [[skills/ingest-source]] 절차 9단계를 task T1–T8 로 사상해 **그대로** 실행:
1. recall(직전 ingest·스킬·#2 retro 후보·카탈로그) → sprint #3 생성.
2. WebFetch 선검증 → 소스 확정(Lilian Weng "LLM Powered Autonomous Agents", 2023-06-23 — 앞 2건과 다른 저자/글).
3. T1 raw 아카이브(NON-VERBATIM 배너 4요소) → T2 source 페이지 → T3 신규 hub [[concepts/agent-components]] 합성.
4. T4 cross-source: 기존 concept **3개 강화**(effective-agents·llm-maintained-wiki·wiki-operations), wiki-three-layers 는
   주제 무관이라 **정직히 미갱신**. touch 실측.
5. T5 spine 갱신 + **스킬 검증절 8항목 실제 실행 → 8/8 PASS**.
6. T6(본 기록) → T7 retro → T8 진화(스킬 fix).

## 결과
- **신규 2**: [[sources/llm-powered-autonomous-agents]] · [[concepts/agent-components]].
- **cross-source 강화 3**: [[concepts/effective-agents]]·[[concepts/llm-maintained-wiki]]·[[concepts/wiki-operations]]
  (+ wiki-three-layers 정직 미갱신). **1소스 touch = 7**(신규 2+강화 3+spine 2). cross-update 수 #2=#3=3.
- **검증절 8/8 PASS**(lint UNRESOLVED 0 / inbound 7·8 / log 파싱 / raw 정직 …).
- **스킬 dogfood 평가**: 절차 재사용 성공(아래 compounding) + **2개 작은 구멍 발견 → T8 에서 fix**.

## compounding 증거 (스킬 덕에 무엇이 더 빠르거나 일관됐나 — 한 줄)
**스킬 덕분에 ingest 절차를 손으로 재설계하지 않고(=#1·#2 때 매번 한 "읽기→source→concept→cross→spine"
순서 재발명을 생략) 바로 실행했고, 검증절이라는 고정 체크리스트가 있어 "무엇을 점검해 끝났다 할지"가 #2 보다
일관됐다** — 특히 cross-source 의 "대상 아님 정직 기록" 분기가 스킬에 명문화돼 있어 wiki-three-layers 를
억지로 갱신하려는 유혹을 규칙으로 차단(정직성도 compounding).

## 관련
[[sprints/2026-06-23-224945-ingest-autonomous-agents/sprint]] · [[skills/ingest-source]] ·
[[activities/2026-06-23-223559-ingest-building-effective-agents]] (직전 ingest) ·
[[sources/llm-powered-autonomous-agents]] · [[concepts/agent-components]]
