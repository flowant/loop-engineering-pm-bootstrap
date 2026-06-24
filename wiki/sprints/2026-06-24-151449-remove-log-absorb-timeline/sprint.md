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
- [x] C0: sprint 생성 + recall + 설계 결정(D1~D6) 명시.
- [x] C1: schema 갱신(CLAUDE.md §1/2/7/8/9 + wiki-operations) — log 제거·activities 시간축 spine·활동 경계 절 신설·op 집합 query(F1)·refactor.
- [x] C2: 역참조 마이그레이션 — `⟦log⟧` 90 → LIVE 8 repoint + 역사 de-link. dangling 0 보장.
- [x] C3: `git rm wiki/log.md` — 파일 제거. 삭제 직후 dangling 0·UNRESOLVED 0 실측.
- [x] C4: lint dogfood(7 차원 + 무손실 26 op + stale 1 정정) + activity 5W1H.
- [x] C5: retro + 진화 판정(skill 미생성, 정직) + index(sprint·activity) 등록.

## task 인덱스
- [[sprints/2026-06-24-151449-remove-log-absorb-timeline/tasks/T1-design-noloss-map]] — 설계 확정 + 26 op→anchor 무손실 매핑표.
- [[sprints/2026-06-24-151449-remove-log-absorb-timeline/tasks/T2-schema]] — CLAUDE.md + wiki-operations 갱신.
- [[sprints/2026-06-24-151449-remove-log-absorb-timeline/tasks/T3-migrate-backlinks]] — `⟦log⟧` 90 마이그레이션.
- [[sprints/2026-06-24-151449-remove-log-absorb-timeline/tasks/T4-remove-file]] — log.md 삭제.
- [[sprints/2026-06-24-151449-remove-log-absorb-timeline/tasks/T5-dogfood-activity]] — lint dogfood + activity.
- [[sprints/2026-06-24-151449-remove-log-absorb-timeline/tasks/T6-retro]] — retro + 진화.

## 로그 (sprint 내부)
- C0: sprint 생성. recall = #6 retro 1순위(이중 타임라인)·#6 발견③·carry F1. 설계 D1~D6 확정(사용자=제거판).
- C1: schema 갱신(CLAUDE.md §1/2/7/8/9 + wiki-operations). §8 에 **활동 경계 절** 신설(헤드라인→activity/프로세스→sprint.md). op 집합에 query(F1)·refactor.
- C2: ⟦log⟧ 90 마이그레이션. LIVE 8(index·README·sources×3·skills×3) repoint + 역사 33 de-link(perl, 역사 위조 금지). dangling 0.
- C3: `git rm wiki/log.md`. 삭제 직후 실측 — log.md 부재·dangling 0·UNRESOLVED 0·빠른 스캔(ls 13 anchor) 작동.
- C4: [[skills/lint]] dogfood(2번째 사용). 7 차원: 끊긴링크 0·orphan 0·모순 0 / stale 진짜 1(source 매핑 표) 그 자리 정정 / index 누락 1=WIP. 무손실 26 op 추적 실측. dogfood 메타=검증절 #8(grep log.md) 결합 발견·교체. + activity 5W1H.
- C5: retro·진화 판정·index(sprint #7·activity #7) 등록.

## 결과 (종료)
**목표 4/4 달성(전부 실측 입증)**:
1. **log.md 제거 + 시간축 흡수** ✓ — `wiki/log.md`(182줄·26 op) 삭제. 시간 축 = activities 파일명 + sprint 폴더명(파생, 손-유지 0).
   프로세스 op(sprint·task·retro·skill)은 **활동 경계 규칙**(§8 신설)대로 sprint.md `## 로그` 절에 — 시간축에서 안 사라짐.
2. **`⟦log⟧` 역참조 90 무-깨짐** ✓ — LIVE 8 repoint + 역사 de-link → `grep -rn '\[\[log\]\]'`·빠른 lint UNRESOLVED **둘 다 0**(리터럴 토큰까지).
3. **무손실(추적성)** ✓ — 옛 26 op → 7 activity + 6 sprint 폴더 + 3 SKILL.md 추적 가능(T1 매핑표 실측).
4. **빠른 스캔 대체 + schema 정합** ✓ — `ls -1d wiki/activities/*.md wiki/sprints/*/ | sort`(13 anchor). schema(CLAUDE.md·wiki-operations) 새 모델로 갱신, F1(query op) 닫음.

**됐다**: 위 4개 모두. **안 된 것/정직**: 단일-명령 26-op 스캔 **상실**(굵은 ls + sprint.md drill-in 2단계로 열화 = 동등 아님).
intra-sprint op 분-timestamp 단일질의 **손실**(순서·sprint시각은 sprint.md 에 보존). 무손실은 **추적성** 기준이지 분-정밀 기준 아님.

## 회고
**교훈 1 — refactor = 첫 목적적 schema 수정**: #1~#6 은 schema 갭을 *보고만* 했다(매뉴얼 정본은 못 고치니
schema 에 명문화). #7 은 사용자가 **schema 변경 자체를 목표로** 줬다 → CLAUDE.md §1/2/7/8/9 + wiki-operations 를
*목적적으로* 고친 첫 사례. 새 op `refactor`(구조 변경)도 이때 op 어휘집에 추가. 위키가 자기 구조를 수술할 수 있음을 시연.

**교훈 2 — 활동 경계 규칙이 빠진 조각이었다**: #6 은 "이중 타임라인"을 봤지만 *왜* 중복인지의 근본은
"**어느 op 가 activity 를 받나**"가 §8 에 미정의였던 것. #7 이 그 규칙(헤드라인→activity / 프로세스→sprint.md 로그)을
신설해 log.md 의 **존재 이유 자체를 없앴다** — log 가 하던 일(프로세스 op 시간축)을 sprint.md 가, 헤드라인 시간축을
activities 파일명이 떠맡으니 별도 파일이 불필요. 삭제는 결과일 뿐, 진짜 작업은 경계 규칙 정의.

**교훈 3 — 정직한 trade-off(강등 대비)**: 강등판은 단일-명령 26-op 스캔을 살리지만 **손-유지 파일이 잔존**(병의
경증화). 제거판은 병을 뿌리뽑되 **단일-명령 스캔을 잃음**(굵은 ls + drill-in 2단계로 열화). 사용자가 "뿌리뽑기"를
택했고, 나는 **동등하다고 주장하지 않고** 무엇을 잃었는지(스캔 열화·분-timestamp 단일질의 손실) 명시했다. 무손실은
**추적성** 기준임을 못박음 — 분-정밀까지 무손실이라 하면 거짓.

**교훈 4 — dogfood 가 스킬 자기-갭을 또 드러냄**: [[skills/lint]] 검증절 #8 이 `grep log.md` 에 하드코딩 = 스킬이
제 검증을 폐지 대상에 결합. 마이그레이션이 이걸 강제로 노출 → 교체. #6(placeholder 필터 갭)에 이어 **"만든 즉시
실전 투입이 갭을 표면화"** 패턴 2회째. 또 빠른-lint 한 줄이 내 eyeball 이 놓친 한 줄-동거 ⟦log⟧ 1건을 잡음 = 결정론 점검의 값.

**진화 판정(§6-5)**: refactor **1회차** → 자율(2회+) 미충족. 사람도 "스킬로 만들라" 지시 없음 → **skill 미생성**(정직,
#4 query 1회차·#1 ingest 1회차와 동형 규율 — 없는 진화 날조 안 함). refactor 절차(구조 발견→설계→마이그레이션→삭제→
dogfood)는 2회차 skill 화 씨앗으로 박제.

**매뉴얼 갭(보고)**: 정본 `MANUAL.ko.md` 는 `refactor` op·활동 경계 규칙·시간축 spine=activities 를 모름(여전히
log.md 전제 가능성). schema(`CLAUDE.md`)에만 반영 — 정본 수정 권한 밖, 보고만(§6 두 경로 갭 G10 과 같은 처리).

**다음 후보**: (1) 2번째 refactor 발생 시 refactor-skill §6-5 판정 · (2) 매뉴얼 정본 동기화(시간축 모델·refactor·경계 규칙) ·
(3) 첫 프로젝트 namespace 시연(공통 자산만 6 sprint — projects/ 아직 빈 채) · (4) 정기 lint.

**sprint #7 종료.**
