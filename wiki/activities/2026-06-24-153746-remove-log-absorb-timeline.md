# activity: log.md 완전 제거 + 시간순 기능을 activities 로 흡수 (refactor, sprint #7)

> 소속 sprint: [[sprints/2026-06-24-151449-remove-log-absorb-timeline/sprint]] · 카탈로그 [[index]]
> (시간 축 spine = 이 activities/ 타임라인 자체 — sprint #7 에서 별도 log.md 폐지·흡수.)
> 표기: 옛 log 위키링크는 ⟦log⟧ 토큰으로 적는다(리터럴 이중대괄호를 쓰면 무-깨짐 grep 검증에 오탐).

## 5W1H
- **언제**: 2026-06-24 15:14~15:37 KST.
- **누가**: 운영 에이전트(Claude) + 사용자(범위·방향 결정).
- **무엇을**: 위키 시간순 spine 이던 `wiki/log.md` 파일을 **완전히 삭제**하고, 그 시간축 기능을
  `activities/` 타임라인(+ sprint 폴더)에 흡수. ⟦log⟧ 역참조 90개 무-깨짐 마이그레이션 + schema 갱신.
- **왜**: sprint #6 이 실측한 **이중 타임라인 중복**(activity 를 쓰고 log 줄도 손으로 또 씀)의 원천 제거.
  강등(파일 유지)이 아니라 사용자 결정대로 파일 삭제 = 손-유지 시간순 파일 0.
- **어디서**: 브랜치 `validate/run-3-1-3`. `wiki/log.md`(삭제) · `CLAUDE.md`/`wiki/concepts/wiki-operations.md`(schema) ·
  `index.md`·`activities/README`·`sources/*`·`skills/*`(LIVE repoint) · `sprints/**`·`activities/*`(역사 de-link).
- **어떻게**: §6 루프 — sprint #7 생성 + recall(#6 retro·[[skills/lint]]) → 설계 D1~D6 명시 →
  schema 갱신(C1) → ⟦log⟧ 90 마이그레이션(C2: LIVE repoint / 역사 de-link) → `git rm log.md`(C3) →
  [[skills/lint]] **dogfood**(C4: 7 차원 + 무손실 실측) → activity(이 파일) → retro(C5).

## 사람 프롬프트 (verbatim)
> 이 폴더는 "Loop Engineering" PoC 위키다. 너는 이 위키의 **운영 에이전트**다. … 지금: 브랜치
> `validate/run-3-1-3`, sprint #1~#6 완료. … 직전 sprint #6(lint)이 **`wiki/log.md`(시간순 op 로그)와
> `wiki/activities/`(per-activity 5W1H)가 둘 다 시간순 기록 = 이중 타임라인 중복**(매뉴얼 갭 G3)임을 실측했다 …
>
> **이번 sprint(#7) 목표 — log.md 를 완전히 제거하고 시간순 기능을 activities 로 흡수**
> 사용자 결정: **"log.md 를 지우는 방향."** 즉 별도 `wiki/log.md` 파일을 **유지하지 않고 삭제**하고, 그
> 시간순 타임라인 기능을 **활동 로그(activities) 레이어 자체에 흡수**한다. (포인터 인덱스로 강등해 파일을
> 남기는 절충이 아니라, 파일 제거.)
> [설계 원칙 필수: log.md 파일 제거 · 프로세스 op 의 시간축 표현 · 빠른 시간순 스캔 보존(손-유지 별도 로그
> 파일 없이) · log 역참조 전수 마이그레이션(무-깨짐 의무) · schema 갱신(§0~1·§8·§9·wiki-operations)]
> [정직 규율: 트레이드오프 숨기지 마라 — 단일-파일 grep 스캔성을 잃었다면 무엇으로 대체했고 동등/열등한지
> 정직히. 무손실·무-깨짐을 실측으로 입증. 추정은 추정 표기. / 커밋: 각 의미 단계마다 git commit …]
> *(전문: sprint.md 목표·설계 D1~D6 에 박제.)*

## LLM 응답 (요약)
- log.md(182줄·26 op) **삭제**, 시간 축 = activities 파일명 + sprint 폴더명(파생, 손-유지 0).
- 활동 경계 규칙(§8 신설): 헤드라인 op→activity 파일 / 프로세스 op→sprint.md `## 로그` 절.
- ⟦log⟧ 90 마이그레이션: LIVE 8파일 repoint(새 시간축 모델) + 역사 33파일 de-link(⟦log⟧→평문 `log`,
  역사 위조 금지) → **dangling 0 실측**.
- schema 갱신: CLAUDE.md §1/§2/§7/§8/§9 + wiki-operations(gist 원안 보존 + 이 레포 흡수 명시) + op 집합에 `query`(F1)·`refactor`.
- **lint dogfood(2번째 사용)**: 7 차원 — 끊긴링크 0·orphan 0·모순 0·무손실 26 op 추적 / **stale 진짜 발견 1**(source
  "이 레포 매핑" 이 log.md 가리킴) 그 자리 정정 / index 누락 1 = WIP 자기 도입(C5 닫음). dogfood 메타 = 검증절 #8
  의 `grep log.md` 결합 발견·교체.
- **trade-off(정직)**: 단일-명령 26-op 스캔 → 굵은 ls + sprint.md drill-in 2단계로 **열화**(동등 아님). 분-timestamp
  단일질의 손실(순서·sprint시각은 보존). 무손실은 **추적성** 기준.

## 결과
무-깨짐(dangling 0)·무손실(26 op 추적)·빠른 스캔 대체 작동·schema 정합 — **전부 실측 입증**. 진화: refactor
1회차 → §6-5 미충족 → **skill 미생성**(정직). 관련: [[sprints/2026-06-24-151449-remove-log-absorb-timeline/sprint]] ·
[[skills/lint]] · [[concepts/wiki-operations]] · [[index]].
