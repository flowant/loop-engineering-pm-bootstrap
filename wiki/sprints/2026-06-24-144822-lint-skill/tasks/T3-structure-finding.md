# T3 — 구조 발견(부차): log↔activities 이중 타임라인 중복 (실측 → #7 입력)

> C1 lint 점검 중 표면화한 **구조 중복**. 매뉴얼 §7 의 7 차원 lint(링크·orphan 등)엔 안 잡히지만,
> **spine 설계 차원**의 실측 가능한 중복이다. **이번 sprint 는 측정·권고만**(scope = #7, 구현 안 함).

## 무엇이 중복인가 (실측)
`wiki/log.md`(spine 시간순 op 로그)와 `wiki/activities/`(per-activity 5W1H)가 **둘 다 시간순 기록** =
**이중 타임라인**. 같은 이벤트가 양쪽에 기재된다.

### 측정 1 — 규모 (sprint #6 C3 시점)
| | 항목 | 수 |
|---|---|---|
| `wiki/log.md` | op 헤더(`## [..]`) 총수 | **24** |
| `wiki/activities/` | 활동 파일(README 제외) | **6** |

`grep -c "^## \[" wiki/log.md` = 24 / `ls wiki/activities/*.md | grep -v README | wc -l` = 6.

### 측정 2 — log op 분포 (24)
`6 sprint · 5 retro · 4 skill · 3 ingest · 2 query · 2 bootstrap · 1 task · 1 lint`.

### 측정 3 — 중복 구조 (어느 이벤트가 양쪽에 사나)
- **activities/ 6개 = 내용 생산 op 만**(bootstrap·ingest×3·query×2). 이 6 이벤트는 **log 에도 동일 op 라인 존재** → **양쪽 기재(중복)**.
- log 의 나머지(sprint 6·retro 5·skill 4·task 1·lint 1 = 17 라인)는 **activity 파일 없음 = log 전용**.
- 즉 **두 기록은 부분 겹침**: activities = log 의 "내용 생산 부분집합"을 **5W1H 로 다시 쓴 것**. (bootstrap 은 log 2 라인 ↔ activity 1.)

### 측정 4 — 같은 이벤트, 두 granularity (예: ingest "LLM Wiki")
| 기록 | 행수 |
|---|---|
| log.md 한 블록(thin 요약) | **6** |
| activities/2026-06-23-221733-ingest-llm-wiki.md(5W1H rich) | **68** |
→ log 은 thin 요약, activity 는 rich 본문. **그런데 log 요약도 "무엇을 했나"를 서술** = activity 와 **내용이 부분 겹침**(순수 포인터가 아님).

## 왜 문제인가 (균형 있게 — Medium, 파국 아님)
- **이중 기장 비용**: 매 ingest/query 마다 log(1줄)+activity(파일) **두 번 쓴다**. 유지비·**drift 위험**(한쪽만 갱신되면 불일치).
- **정본 모호**: 같은 이벤트의 "정본"이 log 요약인지 activity 인지 규약상 불명확(§8 은 둘을 따로 정의만).
- **단, 무해한 측면**: thin-index + rich-record 분리 자체는 흔한 패턴. 문제는 **log 요약이 포인터에 그치지 않고 내용을 복제**한다는 점.

## 권고 (#7 입력 — 구현은 다음 sprint)
**log.md 를 "시간 축 포인터 인덱스"로 강등, activities/(+sprint·skill)를 내용 SSoT 로.**
- log 한 줄 = `[시각] op | 한 줄 + [[<대상 페이지>]] 포인터` — **내용 서술은 빼고 가리키기만**. activity/sprint/skill 이 내용 단일 출처.
- 효과: 중복 제거(이벤트당 내용 1곳) · drift 제거 · log 은 "언제·무엇·어디" 의 얇은 시간 인덱스로 순수화.
- **대안**(검토용): 완전 통합(activity 에 시간 인덱스 메타 부여, log 폐지) — 단 log 의 "전체 op stream(sprint/retro/skill 포함)" 조망을 잃음 → **포인터 강등이 손실 적음**(권장).
- **이번 sprint 는 측정·권고까지만**(§10 scope 정직 — 구조 리팩터는 별도 sprint 의 일).

## 검증(이 task)
- PASS: 중복을 **실측**(grep 카운트·op 분포·granularity 대비)으로 입증(억지 아님). 무해한 측면도 정직 병기(과장 0). 구현 안 하고 #7 입력으로 scope 분리.
- 연결: [[sprints/2026-06-24-144822-lint-skill/tasks/T1-lint-run]] 리포트의 "구조 발견" 행이 여기로.
