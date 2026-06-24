---
name: lint
description: Loop Engineering 위키 전체를 매뉴얼 §7 lint 7 차원(끊긴 링크·orphan·index 누락·spine 일관성·낡은 주장·모순·핵심개념 미페이지)으로 결정론(grep/스크립트) 전수 점검하고, 발견을 심각도·권고와 함께 리포트한다. 오탐은 근거 명시해 제외하고 "깨끗"도 정직히 기록. 위키 건강 점검·sprint 종료 검증·정기 lint, 또는 sprint 의 lint 작업에서 사용. ingest/query 와 달리 새 페이지를 만들지 않고 위키를 검사·정정한다.
---

# skill: lint

> 공통 skill (프로젝트 무관). 출처 = 두 갈래.
> ① **인라인 반복**: lint 의 핵심 점검(끊긴 링크·orphan resolve)은 [[skills/ingest-source]]·
>   [[skills/query-synthesize]] **검증절 안에서 매 sprint 인라인**으로 반복돼 왔다(같은 grep 한 줄).
> ② **첫 standalone**: 위키 전체를 lint 단독 목적으로 전수 점검한 것은 sprint #6
>   ([[sprints/2026-06-24-144822-lint-skill/sprint]])이 처음 — 이때 정형화.
> 규약 정본 = 루트 `CLAUDE.md` §7(lint)·§8(포맷)·§10(정직). 연산 개념 = [[concepts/wiki-operations]].
>
> **탄생 경위 — 스킬 생성의 두 경로(중요 methodology)**: skill 은 두 경로로 태어난다 —
> **(1) 자율**: §6-5 "같은 성격 작업 2회+" 트리거를 에이전트가 스스로 감지(이미 시연:
> [[skills/ingest-source]] #2·[[skills/query-synthesize]] #5). **(2) 사람-지시**: 사람이 "이
> 기능을 스킬로 만들어"라고 명시 지시. **이 lint 스킬의 1차 생성 사유는 경로 (2) 사람-지시**다
> (추가로 위 ①처럼 인라인 반복이 누적돼 자율 트리거도 사실상 충족 상태였다 — 하지만 1차 사유는
> 사람-지시). **갭(정직)**: 매뉴얼 §6-5 는 현재 **자율 경로만** 문서화하고 사람-지시 경로는
> 빠져 있다(매뉴얼 갭 — sprint #6 retro 에 보고). 이 레포 schema `CLAUDE.md` §6 에는 두 경로 명문화함.

## 언제 쓰나
- 위키 **건강을 점검**하고 싶을 때: 끊긴 링크·orphan·index 누락·낡은 주장·모순·핵심개념 미페이지·spine 불일치.
- **sprint 종료 검증**(retro)의 일부로, 또는 누적이 커졌을 때 **정기 lint**로.
- 보통 **sprint 안의 lint task** 로 호출(일을 시작하면 sprint 부터 — CLAUDE.md §6).
- **안 쓰는 경우**:
  - 새 외부 사실 흡수는 lint 아님 → [[skills/ingest-source]](ingest). 위키 자산으로 새 답 합성은 → [[skills/query-synthesize]](query).
  - lint 는 **검사·정정**이지 새 지식 페이지 생성이 아니다(소규모 stale 수정은 그 자리, 큰 구조 발견은 후속 sprint 입력).

## 입출력
**입력**
- 점검 대상 트리(보통 `wiki/**.md` 전체; 범위 좁히려면 하위 폴더 지정).
- 직전 lint 리포트(있으면) — 추세·기추적 갭(carry) 회수.

**출력(산출물)**
- **lint 리포트** — 7 차원별 판정 + **발견(심각도 High/Med/Low + 권고)** 표. 보통 sprint 의 `tasks/T*-lint*.md`
  (또는 정기 lint 면 `sources/`·전용 페이지). **깨끗한 차원도 "발견 0" 으로 기록**(§10 — 없음도 유효 결과).
- **소규모 정정**(stale 텍스트·index 누락 등)은 **그 자리에서 수정**(같은 sprint 내 닫음).
- **큰 구조 발견**(중복·재배치 등)은 수정하지 말고 **후속 sprint 입력**으로 권고(scope 분리).
- activity(또는 소속 sprint.md `## 로그` 절)에 `lint | <요약+발견 수>` 기록. (별도 log.md 없음 — §7.)

## 절차
1. **(sprint 컨텍스트 확인)** sprint 밖이면 §6 대로 sprint 부터. **recall**: `[[index]]` 카탈로그 + activities 타임라인 + 직전 lint(있으면).
2. **결정론 7 차원 점검** — 매뉴얼 §7 정의를 **grep/스크립트로 전수**(추정만으로 단언 금지). 각 차원 = 재현 명령 + 결과:
   - **끊긴 링크**: 모든 위키링크(`[[<page>]]`)를 `wiki/X.md` 또는 skill 폴더 `wiki/X/SKILL.md`(§2)로 resolve. 아래 빠른 lint 한 줄.
   - **orphan**: 각 content 페이지 inbound 링크 수 — 0 이면 orphan(spine index/log 는 루트라 제외).
   - **index 누락**: 모든 top-level 페이지(concept·source·skill·activity·sprint.md)가 `[[index]]` 에 등장하나.
   - **spine 일관성**: schema §8 op 어휘집 ↔ sprint.md `## 로그` 절 op 일치? `[[index]]`↔실제 폴더(fs) 양방향? activities 파일명 타임스탬프 정렬 일관?
   - **낡은 주장(stale)**: 카탈로그(README/index)가 실제 폴더와 일치하나(새 skill/page 미등재)? **timeless 페이지**의
     "아직 미시연/없음" 류 표현이 이제 거짓인가. (**append-only activities·완료 sprint 기록의 시점-한정 서술은 stale 아님** — 항4 오탐 참조.)
   - **모순**: concept 간 직접 충돌(cross-source 가 "강화"가 아니라 실제 모순인데 미표기). 부분집합/불완전은 모순 아님.
   - **핵심개념 미페이지**: 위키가 다루는 핵심 개념(예: 3 연산)이 페이지(+필요시 skill)로 존재하나.
3. **발견 분류 + 깨끗 정직 기록** — 각 발견에 **심각도(High/Med/Low) + 권고**. **발견 0 인 차원도 "0" 으로 명시**(은폐/생략 금지).
4. **오탐 제외(정직 핵심, §10)** — 결정론 점검은 오탐을 낸다. **제외할 땐 근거를 명시**(근거 없는 "0" 주장 금지). 알려진 오탐 클래스:
   - **sprint 내부 `tasks/T*`**: index 에 개별 등재 안 됨 = 의도된 설계(sprint.md 의 task 인덱스로 묶임). orphan 0 이 "묶여 있음" 증명.
   - **append-only `activities`·완료 sprint 기록의 시점-한정 서술**("그때 미시연")은 역사 기록 — 다시 쓰지 않음(역사 위조 금지) = stale 아님.
     (**옛 `log` 평문 멘션 포함** — sprint #7 이 `⟦log⟧` 위키링크를 평문 `log` 로 de-link 한 역사 기록은 "그때 log 에 기록했다"는 참 → 정정·repoint 대상 아님.)
   - **placeholder/grep 예시**(`<...>`·`^`·`...`)는 링크 아님 — resolve 제외(빠른 lint 한 줄이 자동 필터).
5. **WIP vs 기존결함 분리** — **진행중 sprint 가 방금 도입한 forward-ref/미등재**(예: sprint.md 가 가리키는 아직 안 만든 task,
   새 sprint 의 index 미등재)는 **"자기 도입(C4 등에서 닫힘)"** 으로 **기존 위키 결함과 분리**해 기록. (lint 가 *진행중 작업*의
   미완성을 포착하는 건 정상·긍정 신호 — 기존 위키 건강과 섞어 부풀리지 말 것.)
6. **리포트 산출 + 정정** — 7 차원 표(판정·심각도·권고). **소규모 정정은 그 자리**(stale 텍스트·index 누락 등 같은 sprint 닫음),
   **큰 구조 발견은 후속 sprint 입력**으로 권고(scope 분리).
7. **spine 갱신** — activity(또는 소속 sprint.md `## 로그` 절)에 `lint | <요약+발견 수>` 기록. (별도 log.md 없음 — §7.)
8. **(sprint 루프 잔여)** activity(필요시)·retro·진화 판정. **단계별 git commit**(무엇·왜·발견·오탐 제외 근거).

## 빠른 lint 한 줄 (끊긴 링크 + 오탐 자동 필터)
위키링크는 `wiki/X.md` **또는** skill 폴더 `wiki/X/SKILL.md`(§2)로 resolve. `<placeholder>`·`^`(명령어 자기참조)·`...`(산문) 제외:
```
grep -rho "\[\[[^]]*\]\]" wiki --include="*.md" | sed 's/\[\[//;s/\]\]//' | sort -u \
  | grep -v '[<^$]' | grep -v '\.\.\.' | while read l; do \
    { [ -f "wiki/$l.md" ] || [ -f "wiki/$l/SKILL.md" ]; } || echo "UNRESOLVED [[$l]]"; done
```
orphan(inbound 0) 동시 점검 — 위 링크 목록을 `/tmp/links.txt` 로 저장 후 각 페이지 `grep -Fx` 카운트(절차 2 참조).

## 검증절 (PASS / FAIL 판정법)
실행 후 아래를 점검한다. **하나라도 FAIL 이면 미완성** — 고치고 재판정.

| # | 점검 | PASS | FAIL |
|---|---|---|---|
| 1 | 차원 커버리지 | §7 7 차원(끊긴링크·orphan·index누락·spine일관성·stale·모순·핵심개념) **전부** 점검 | 한 차원 이상 미점검 |
| 2 | 결정론 근거 | 각 발견/판정이 **재현 가능한 명령**(grep/스크립트) 결과에 근거 | 명령 없이 추정만으로 단언 |
| 3 | 오탐 근거 제외 | 제외한 오탐마다 **근거 명시**(왜 오탐인지) | 근거 없이 "0" 주장 / 오탐을 발견으로 부풀림 |
| 4 | 깨끗 정직 | **발견 0 인 차원도 "0"** 으로 명시 기록 | 깨끗한 차원 은폐/생략(보고 누락) |
| 5 | 심각도+권고 | 각 발견에 **심각도(H/M/L) + 권고**(그 자리 정정 / 후속 sprint) 부착 | 발견만 나열, 심각도·권고 없음 |
| 6 | WIP 분리 | 진행중 sprint **자기 도입** 항목을 **기존 결함과 분리** 표기 | WIP 미완성을 기존 위키 결함으로 혼입(부풀림) |
| 7 | 날조 0 | 없는 문제 날조 0 / 있는 문제 은폐 0(둘 다 §10 위반) | 진척·발견 과장 또는 실제 문제 은폐 |
| 8 | 시간축 기록 | 이번 lint 가 activity 또는 소속 sprint.md `## 로그` 절에 `lint` op 로 기록됨(`ls -1d wiki/activities/*.md wiki/sprints/*/ | sort` 시간축에 위치) | 시간축 기록 누락 |

## 관련
[[concepts/wiki-operations]] (ingest/query/lint 개념) · [[skills/ingest-source]] (ingest — 위키를 넓힘) ·
[[skills/query-synthesize]] (query — 위키를 깊게) · [[index]] · 루트 `CLAUDE.md` §7·§8·§10
