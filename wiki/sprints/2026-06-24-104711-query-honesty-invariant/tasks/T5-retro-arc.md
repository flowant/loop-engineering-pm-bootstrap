# T5 — §6-4 회고 + 5-스프린트 아크 캡스톤 → sprint 종료

> sprint [[sprints/2026-06-24-104711-query-honesty-invariant/sprint]] · task 5/5
> **데모 아크(5-sprint)의 결론 — 이 콘텐츠의 마무리.**

## 할 일
1. **이번 종합검증(됐/안 됐)**: query §7 절차 4단계 / 답 근거성(외부 사실 0·질문 영합 회피) / 일치·어긋남·
   고유 정직 채점 / lint.
2. **진화 판정 재확인**: query 스킬 §6-5 판정 결과(생성/미생성)와 근거를 retro 에 종합.
3. **5-스프린트 아크 캡스톤(헤드라인)**: 스킬이 매뉴얼의 '같은 성격 2회+ → 스킬' 규칙으로 어떻게 진화했나를
   **한 문단**으로 — 스킬 0(#1) → ingest-source 탄생(#2) → dogfood+v2 fix(#3) → query 1회차 미생성(#4) →
   query 스킬 탄생 판정(#5). compounding 누적 증거(각 sprint 의 recall 이 이전 산출을 끌어와 다음을 예약).
4. **lint 결과**·**다음 후보**(아크 이후) 기록.
5. sprint.md 결과·회고 절 채우고 [[log]] retro append → **종료**.

## 검증 (PASS 조건)
- 종합검증이 됐/안 됐 둘 다 기록(정직).
- 아크 캡스톤 문단이 스킬 진화 5단계를 사실대로 서술(스킬 0→ingest 탄생/fix→query 판정).
- 진화 판정 결과가 T4 와 일치(날조 0).
- 다음 후보(아크 이후) 존재.

## 상태
- [x] 완료 — sprint.md 결과·회고 채움. 종합검증(됐 (a)query 2회차·(b)진화 / 안 한 것 = lint 정식 시연·query
  스킬 dogfood·schema §8 보강 정직 기록). query 절차 4단계 표 PASS. 근거성(외부 사실 0·질문 영합 회피).
  진화 판정 = **충족 → [[skills/query-synthesize]] 생성**(T4 와 일치). **★ 5-스프린트 아크 캡스톤 문단**:
  스킬0(#1)→ingest-source 탄생(#2)→dogfood/v2 fix(#3)→query 1회차 미생성(#4)→query-synthesize 탄생(#5) =
  같은 §6-5 규칙이 두 연산에서 같은 곡선을 재현. compounding 누적 증거(recall 연쇄·query 외부소스 0).
  다음 후보 5(1=query 스킬 dogfood 최우선). [[log]] retro append. → **sprint #5 종료 = 데모 아크 종료.**
