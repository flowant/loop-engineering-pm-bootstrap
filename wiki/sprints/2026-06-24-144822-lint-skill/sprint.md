# sprint #6 — lint 첫 standalone 시연 + **lint 스킬 생성**(헤드라인)

> 범위 = **공통**(프로젝트 무관 메타-루프). 운영 루프 정본 = 루트 `CLAUDE.md` §6 / `MANUAL.ko.md` §2.5.
> 연산 개념 = [[concepts/wiki-operations]]. 형식 parity 대상 = [[skills/ingest-source]]·[[skills/query-synthesize]].

## 목표
매뉴얼 §7 의 3 연산(ingest/query/**lint**) 중 lint 는 그동안 [[skills/ingest-source]]·
[[skills/query-synthesize]] 검증절 **안에서 인라인**으로만 반복돼 왔고 **standalone 으로는 미시연·미skill화**였다.
이번 sprint 가 그 둘을 동시에 닫는다:
1. lint 를 위키 **전체에 처음 standalone** 으로 결정론(grep/스크립트) 전수 점검 → lint 리포트.
2. **헤드라인 = lint 스킬 생성** `wiki/skills/lint/SKILL.md`(필수 4절 + 검증절 PASS/FAIL). ingest·query 와 형식 parity.

## 맥락 (recall)
- 직전 = [[sprints/2026-06-24-104711-query-honesty-invariant/sprint]] #5(데모 아크 캡스톤) retro 의 "안 한 것":
  **lint 정식 시연**·query 스킬 dogfood·schema §8 query 보강. 이번이 그 첫 번째(lint)를 집는다.
- 누적: source 3·concept 7·skill 2·sprint 5·activity 6. 끊긴 링크/orphan 그동안 0 유지(각 skill 검증절 내 인라인 lint).
- **스킬 생성의 두 경로(이번 sprint 의 methodology 포인트)**:
  - (1) **자율** — §6-5 "같은 성격 2회+" 트리거. 이미 2회 시연: [[skills/ingest-source]](#2)·[[skills/query-synthesize]](#5).
  - (2) **사람-지시** — 사람이 "이 기능을 스킬로 만들어"라고 명시 지시. **이번 lint 스킬 = 경로 (2)**.
  - **갭(정직)**: 매뉴얼 §6-5 는 현재 **자율 경로만 문서화**, 사람-지시 경로 누락 → retro 에 갭으로 기록.
    이 레포 schema(`CLAUDE.md` §6)는 수정 가능하므로 두 경로 명문화. 정본 `MANUAL.ko.md` 는 갭 보고만.
  - 추가로 lint 는 매 sprint ingest/query 검증절에서 인라인 반복돼 와 **자율 트리거도 사실상 충족** —
    하지만 이번 생성의 **1차 사유는 사람-지시**(정직 구분).

## checkpoint (재개 지점)
- [x] C0 sprint 생성 + recall (이 파일)
- [x] C1 lint 점검 실행 — 결정론 전수 점검 → lint 리포트(발견+심각도+권고, 오탐 근거 제외)
- [x] C2 **lint 스킬 생성**(헤드라인) `wiki/skills/lint/SKILL.md` 4절+검증절 + §2.4 배선 확인
- [x] C3 구조 발견(부차): log↔activities 이중 타임라인 중복 실측 → #7 입력 권고
- [x] C4 activity(5W1H) 기록 + spine(index·log) 갱신 + skills/README 갱신(query-synthesize stale fix + lint 등록 + 두 경로)
- [x] C5 retro — 종합 검증 + 스킬 생성 경로 정직 판정 + 교훈
- [x] C6 진화 = lint 스킬 자기 dogfood(방금 만든 검증절 실행 PASS 확인)

## task 인덱스
- [[sprints/2026-06-24-144822-lint-skill/tasks/T1-lint-run]] — 위키 전체 결정론 lint 점검 → 리포트
- [[sprints/2026-06-24-144822-lint-skill/tasks/T2-lint-skill]] — lint 스킬 생성(헤드라인) + 배선
- [[sprints/2026-06-24-144822-lint-skill/tasks/T3-structure-finding]] — log↔activities 이중 타임라인 실측(#7 입력)
- [[sprints/2026-06-24-144822-lint-skill/tasks/T4-activity-spine]] — activity 기록 + spine·README 갱신
- [[sprints/2026-06-24-144822-lint-skill/tasks/T5-retro-dogfood]] — retro + 경로 정직 판정 + lint 스킬 dogfood

## 로그 (sprint 내부)
- C0: sprint 생성. recall = #5 retro 다음 후보 #1(lint), 두 기존 skill 의 인라인 lint 이력, 스킬 생성 두 경로.

## 결과 (종료 시 채움)
- _(retro 후 기록)_
