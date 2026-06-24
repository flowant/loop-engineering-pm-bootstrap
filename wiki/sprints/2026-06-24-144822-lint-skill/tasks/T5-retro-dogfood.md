# T5 — retro (sprint #6 종료) + lint 스킬 자기 dogfood

> §2.5-4 회고(종합 검증·평가·교훈) + §2.5-5 진화 확인(방금 만든 [[skills/lint]] 를 자기 sprint 에 dogfood).

## A. 종합 검증 (목표 달성?)
| 목표 | 판정 | 근거 |
|---|---|---|
| lint 를 §7대로 standalone 점검 | **달성** | [[sprints/2026-06-24-144822-lint-skill/tasks/T1-lint-run]] — 7 차원 결정론(grep/스크립트) 전수. 기존 위키 5 차원 깨끗 + 발견 3. |
| **lint 스킬 완성**(헤드라인, 4절+검증절) | **달성** | [[skills/lint]] — 필수 4절 + 검증절 8행 PASS/FAIL. C1 실측 절차 박제(빈껍데기 아님). §2.4 배선 PASS + in-session 등재. ingest/query 와 parity. |
| 발견 실측 근거 | **달성** | 전 발견이 재현 명령 결과(끊긴링크 grep·orphan inbound·op집합 grep·폴더 대비). 오탐 33 근거 제외, WIP 6 분리. |
| 구조 발견(#7 입력) | **달성** | [[sprints/2026-06-24-144822-lint-skill/tasks/T3-structure-finding]] — log 24 vs activity 6 이중 타임라인 실측 + 포인터 강등 권고. |

## B. 스킬 생성 경로 정직 판정 (이번 sprint methodology 핵심)
- **이번 = 경로 (2) 사람-지시**가 1차 생성 사유(사람이 "lint 스킬 생성"을 명시 지시).
- 경로 (1) 자율(§6-5 "2회+")도 **사실상 충족**: lint 끊긴링크·orphan 점검이 [[skills/ingest-source]]·[[skills/query-synthesize]]
  검증절 안에서 매 sprint 인라인 반복(≥2회). **단 1차 사유는 사람-지시**(둘 다 사실, 우선순위만 구분 — 없는 트리거 날조 0).
- **대비**: #2 ingest-source·#5 query-synthesize 는 **자율(경로 1)** 탄생(회고에서 2회+ 자기 감지). 이번 lint 는 **사람-지시(경로 2)** —
  **이 레포 첫 경로 2 스킬**. 두 경로 모두 정당한 생성 사유.
- **매뉴얼 갭(정직 보고)**: 정본 `MANUAL.ko.md` §2.5/§6-5 는 **자율 경로만 문서화**, 사람-지시 경로 누락 → **매뉴얼 갭**.
  정본은 수정 안 함(정본이라 보고만). 이 레포 schema `CLAUDE.md` §6 엔 두 경로 명문화함.

## C. lint 스킬 자기 dogfood (검증절 8항 실제 실행)
방금 만든 [[skills/lint]] 의 검증절을 이번 sprint 의 lint(C1)에 **실제 적용**:
| # | 검증절 점검 | 결과 | 근거 |
|---|---|---|---|
| 1 | 차원 커버리지(7 차원) | **PASS** | T1 이 끊긴링크·orphan·index·spine·stale·모순·핵심개념 전부 점검 |
| 2 | 결정론 근거 | **PASS** | 발견 전부 재현 grep/스크립트 결과 |
| 3 | 오탐 근거 제외 | **PASS** | 31(sprint task)+2(시점한정 역사기록) 근거 명시 제외 |
| 4 | 깨끗 정직 | **PASS** | orphan·모순·핵심개념 = "0" 명시 기록 |
| 5 | 심각도+권고 | **PASS** | 발견 3 전부 H/M/L + 권고(그 자리/carry/#7) |
| 6 | WIP 분리 | **PASS** | sprint #6 자기 forward-ref(T1~T5·새 sprint)를 기존 결함과 분리 |
| 7 | 날조 0 | **PASS** | 없는 문제 0, 있는 문제(이중타임라인) 은폐 0 |
| 8 | log 파싱 | **PASS** | `grep "^## \[" wiki/log.md|tail` 에 `lint` op prefix 보임 |

→ **8/8 PASS**. **단, dogfood 가 실제 이슈 1건 표면화**(아래) — 빈 통과가 아니라 진짜 검증.

### dogfood 가 잡은 것 (정직 — 즉시 가치)
- **빠른 lint 한 줄의 placeholder 필터 갭**: 재스캔이 점 2개만 든 링크 토큰(lint SKILL 본문, ="아무 링크" 뜻)과 `대상 페이지`
  placeholder(T3, ="가리킬 페이지" 뜻)를 **UNRESOLVED 로 오탐**. 필터(`<`·`^`·`...`)가 **한국어/점2개 placeholder 를 못 걸렀음**.
  (이 retro 도 처음엔 그 토큰을 그대로 인용해 재오탐 → 아래 정정으로 본문에선 live 브래킷을 뺌 = dogfood 가 두 번 작동.)
- **정정**: 둘을 `<>` 규약(`[[<page>]]`·`[[<대상 페이지>]]`)으로 바꿔 필터되게 함(placeholder 는 가짜 링크가 아니라 명시 placeholder 여야).
- **교훈**: 검증절이 빈 껍데기였다면 이걸 못 잡았다 — **자기 dogfood 가 스킬 생성 즉시 결함 1 제거**. (query-synthesize 는 #5 에 dogfood 안 됐던 것과 대비 — lint 는 만든 그 자리에서 검증.)

## D. 교훈 (위키 지식 합성)
1. **3 연산 삼각 완성**: ingest(넓힘)·query(깊게)·lint(검사·정정)가 모두 skill — 매뉴얼 §7 3 연산이 전부 정형화. 다음 루프부터 lint task = 스킬 호출로 단축.
2. **스킬 생성 두 경로**: 자율(§6-5 2회+) **OR** 사람-지시. 이번이 경로 2 첫 시연. 매뉴얼은 자율만 문서화(갭). → schema 에 명문화.
3. **만든 즉시 dogfood 의 값**: lint 를 만들고 그 자리에서 자기 dogfood → placeholder 필터 갭 즉시 발견·정정. "스킬 생성 → 같은 sprint dogfood" 가 검증절을 진짜로 만든다.
4. **정직 다층**: 깨끗 5 차원 기록 + 발견 3 실측 + 오탐 33 근거 제외 + WIP 6 분리 + dogfood 가 잡은 갭 은폐 안 함. 부풀림/날조 0.

## E. sprint #6 결과 + 다음 후보
- **산출**: skill 2→3([[skills/lint]]) · lint 리포트 1 · 구조 발견 1 · schema §6 두 경로 명문화 · README stale 닫음 · 첫 `lint` op.
- **안 한 것(정직)**: schema §8 op집합 query 보강(carry, Low) · log↔activities 통합(=#7) · MANUAL 정본 갭 수정(정본이라 보고만).
- **다음 후보(우선순위)**:
  1. **#7 = log→activities 이중 타임라인 통합/포인터 강등**([[sprints/2026-06-24-144822-lint-skill/tasks/T3-structure-finding]] 권고) — 1순위.
  2. schema §8 op집합 `query` 보강(기추적 G8, Low).
  3. 빠른 lint 한 줄 필터를 `<>` 외 placeholder 도 잡게 보강(또는 placeholder 규약 `<>` 강제) — dogfood 가 연 갭.
  4. 첫 프로젝트 namespace(projects/<id>) — 그동안 공통만.

## 검증(이 task)
- PASS: 종합검증 4/4 달성 + 경로 정직 판정(사람-지시 경로 2 + 매뉴얼 갭) + dogfood 8/8 PASS(빈통과 아님 — 갭 1 발견·정정) + 교훈 합성 + 다음 후보. §10 정직 다층 충족.
