# sprint #7 — log.md 완전 제거 + 시간순 기능을 activities 로 흡수 (refactor)

> 범위 = 공통(위키 구조 리팩터, schema 수정 권한 有 — 목적이 곧 schema 변경).
> 관련: [[index]] · 직전 activity=[[activities/2026-06-24-145909-lint-skill]] ·
> 이전 sprint=[[sprints/2026-06-24-144822-lint-skill/sprint]] · 사용 skill=[[skills/lint]](dogfood)
> 연산 = **refactor**(새 op — 기존 ingest/query/lint 와 별개, 구조 변경).

## 목표
sprint #6 이 실측한 **이중 타임라인 중복**(`wiki/log.md` 26 op 줄 vs `wiki/activities/` 7 파일,
activity 가 전부 log 에도 중복 = 손으로 두 번 쓰는 병)을 **log.md 파일을 완전히 제거**하는 방향으로
해소한다. 시간순 기록의 단일 출처를 `wiki/activities/`(+ sprint 폴더)로 일원화.

**사용자 결정(verbatim 취지)**: "log.md 를 지우는 방향." → 포인터 인덱스로 강등해 파일을
남기는 절충이 **아니라**, 파일 자체를 삭제(`git rm`).

## recall (§9)
- #6 retro([[sprints/2026-06-24-144822-lint-skill/sprint]]): 다음 1순위 = "#7 이중 타임라인 통합/포인터 강등".
  이번에 사용자가 **강등이 아닌 제거**로 확정.
- #6 lint 발견 ③(구조): `log` 21→24 op vs activity 6 = 이중 타임라인(Medium, #7 입력으로 예약됨).
- carry 갭 G8/F1: schema §8 + [[concepts/wiki-operations]] op 집합에 `query` 누락(log 엔 있음) — 이참에 정합.
- 사용 자산: [[skills/lint]](#6 생성, 사람-지시 경로 2) — 이번 리팩터 **검증에 dogfood**(2번째 사용, 새 구조 첫 점검).

## 설계 결정 (이 sprint 의 진짜 콘텐츠 — 풍부히 명시)

### D1. log.md 파일 제거 → 시간축 단일 출처 = activities + sprint 폴더
- `wiki/log.md` 삭제. 시간순 타임라인의 단일 출처 = **파일명이 곧 타임스탬프**인 두 소스:
  - `wiki/activities/YYYY-MM-DD-HHMMSS-<slug>.md` — 헤드라인(substantive) 활동.
  - `wiki/sprints/YYYY-MM-DD-HHMMSS-<slug>/` — sprint 경계(시작 시각).
- 둘 다 **손-유지 별도 파일 없이** 파일명 정렬만으로 시간축이 나옴 → 이중 기록(=#6 의 병) 원천 제거.

### D2. 활동 경계 규칙 (어느 이벤트가 activity 를 받나 — §8 신설)
log 제거 후 프로세스 op 가 시간축에서 사라지지 않게 하는 규칙:
- **헤드라인(substantive) op → activity 파일**: 위키 내용을 산출/변경하는 작업
  (ingest·query·lint·refactor·bootstrap). sprint 당 보통 1개.
- **프로세스(bookkeeping) op → activity 파일 없음, sprint.md 로그 절(checkpoint)에 기록**:
  sprint 생성·task·retro·skill 생성. sprint.md 자체가 sprint 폴더 타임스탬프로 시간축에 위치.
- ∴ 전체 시간축 = 굵은 눈금(`ls -1d wiki/activities/*.md wiki/sprints/*/ | sort`) + 잔 눈금(각 sprint.md 로그 절).
  두 레이어 다 단일 출처(파일명 + 실행중-기록) — log.md 같은 중복층 없음.

### D3. 빠른 시간순 스캔 대체 (손-유지 없는 파생 뷰)
이전 `grep "^## \[" log.md | tail -5` → 대체:
- **굵은 눈금(헤드라인+sprint 경계), 시간순**: `ls -1d wiki/activities/*.md wiki/sprints/*/ | sort`
  (파일명에서 파생 — 손-유지 0). `| tail` 로 최근 N.
- **잔 눈금(특정 sprint 내부 프로세스 op)**: 해당 `sprint.md` 의 `## 로그` 절 drill-in.

### D4. 무손실 — log 26 op 전부 새 구조에서 추적 가능 (실측 입증 대상)
26 op → 13 anchor(7 activity + 6 sprint 폴더, skill op 은 SKILL.md 도 보유)로 collapse, drill-in 으로 26 복원.
T1 에 매핑표, T5(dogfood)에서 grep 으로 실측.

### D5. trade-off (정직 — 강등판 대비 무엇을 잃나)
- **강등판(log.md 를 포인터 인덱스로 남김)**: `grep "^## \[" log.md` 단일-명령 26-op 스캔 유지.
  단 **여전히 손-유지 파일**(op 당 포인터 한 줄 = 이중 기록 병 잔존, 가벼울 뿐).
- **제거판(이번)**: 손-유지 타임라인 파일 0 = 구조적으로 더 깨끗(병 원천 제거). **잃는 것(정직)**:
  ① 26 op 단일-명령 스캔 → 굵은 ls + sprint.md drill-in 2단계로 **열화**(동등 아님).
  ② intra-sprint 프로세스 op(retro·skill·task)의 **분-단위 timestamp** 가 단일 질의처에서 사라짐
     — sprint.md 에 **순서(sequence)** 와 sprint-레벨 시각으로는 남음(추적 가능), 분-정밀 별도 줄은 손실.
- **판정**: 사용자가 "병 원천 제거(파일 삭제)"를 명시 선택 → 위 열화를 감수. 정직히 명시, 동등하다고 주장 안 함.

### D6. 역참조 마이그레이션 전략 (`⟦log⟧` 90개, 무-깨짐 의무)
- **LIVE(전방 운영) 파일** → 새 모델로 **repoint**: `CLAUDE.md`·`index.md`·`concepts/wiki-operations`·
  `activities/README`·`sources/*`·`skills/{ingest-source,query-synthesize,lint}`. (lint SKILL 의 `grep ... log.md`
  명령·검증절 #8 도 새 스캔으로 교체.)
- **역사 기록**(완료된 `sprints/**`·`activities/*.md` 내 서술) → **de-link**(`⟦log⟧`→`log` 평문).
  근거: 역사 위조 금지(§10 + lint 절차 4 "append-only 시점-한정 서술은 다시 쓰지 않음") — "그때 log 에
  append 했다"는 서술은 **참이므로 유지**하되, 죽은 링크만 제거. [[index]]→[[index]] 중복·"retro 를 index 에
  append"식 의미오류를 피하려 de-link 채택(repoint 아님). activity footer 의 `· 로그 ⟦log⟧` 류 순수 네비
  포인터는 **제거**("의미 없으면 제거").

## checkpoint
- [x] C0: sprint 생성 + recall + 설계 결정(D1~D6) 명시 — **이 커밋**.
- [ ] C1: schema 갱신(CLAUDE.md §0/1/2/7/8/9 + wiki-operations concept) — log 제거·activities 단일 타임라인·활동 경계·query op 정합(F1).
- [ ] C2: 역참조 마이그레이션(LIVE repoint + 역사 de-link) — `⟦log⟧` 90 처리.
- [ ] C3: `git rm wiki/log.md` — 파일 제거.
- [ ] C4: lint dogfood(검증절 실행: dangling 0·무손실 실측·빠른 스캔 작동) + activity 5W1H.
- [ ] C5: retro + 진화 판정 + index 최종.

## task 인덱스
- [[sprints/2026-06-24-151449-remove-log-absorb-timeline/tasks/T1-design-noloss-map]] — 설계 확정 + 26 op→anchor 무손실 매핑표.
- [[sprints/2026-06-24-151449-remove-log-absorb-timeline/tasks/T2-schema]] — CLAUDE.md + wiki-operations 갱신.
- [[sprints/2026-06-24-151449-remove-log-absorb-timeline/tasks/T3-migrate-backlinks]] — `⟦log⟧` 90 마이그레이션.
- [[sprints/2026-06-24-151449-remove-log-absorb-timeline/tasks/T4-remove-file]] — log.md 삭제.
- [[sprints/2026-06-24-151449-remove-log-absorb-timeline/tasks/T5-dogfood-activity]] — lint dogfood + activity.
- [[sprints/2026-06-24-151449-remove-log-absorb-timeline/tasks/T6-retro]] — retro + 진화.

## 로그 (sprint 내부)
- C0: sprint 생성. recall = #6 retro 1순위(이중 타임라인)·#6 발견③·carry F1. 설계 D1~D6 확정(사용자=제거판).

## 결과 (종료)
_(C5 에서 채움)_

## 회고
_(C5 에서 채움)_
