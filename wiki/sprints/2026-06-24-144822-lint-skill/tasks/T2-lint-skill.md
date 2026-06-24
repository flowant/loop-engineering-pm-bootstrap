# T2 — lint 스킬 생성 (sprint #6 **헤드라인**)

> C1 에서 위키 전체에 처음 수행한 standalone lint 절차를 **재사용 가능한 skill** 로 정형화.
> 산출 = [[skills/lint]] (`wiki/skills/lint/SKILL.md`). [[skills/ingest-source]]·[[skills/query-synthesize]] 와 형식 parity.

## 무엇을 만들었나
`wiki/skills/lint/SKILL.md` — 필수 4절 + 검증절:
- **언제 쓰나**: 위키 건강 점검·sprint 종료 검증·정기 lint. 안 쓰는 경우 = ingest(새 외부사실)·query(새 합성)와 구분(lint 는 검사·정정, 새 페이지 생성 아님).
- **입출력**: 입력 = 점검 트리(+직전 리포트). 출력 = lint 리포트(7 차원 표·심각도·권고) + 소규모 정정(그 자리) / 큰 구조발견(후속 sprint) + log `lint` 한 줄.
- **절차(8단계)**: recall → **결정론 7 차원 점검**(끊긴링크·orphan·index누락·spine일관성·stale·모순·핵심개념, 각 재현 명령) → 발견 분류+깨끗 정직 기록 → **오탐 근거 제외**(3 클래스 명문화) → **WIP vs 기존결함 분리** → 리포트+정정 → log → commit.
- **검증절(8 PASS/FAIL 행)**: 차원 커버리지·결정론 근거·오탐 근거 제외·깨끗 정직·심각도+권고·WIP 분리·날조 0·log 파싱.

## 절차의 출처 = C1 에서 실제로 한 것을 정형화 (빈 껍데기 아님)
스킬의 절차·검증절은 **C1([[sprints/2026-06-24-144822-lint-skill/tasks/T1-lint-run]])에서 실제 수행한 점검**을 그대로 사상:
- 7 차원 결정론 명령 = C1 에서 돌린 그 grep/스크립트.
- 오탐 3 클래스(sprint 내부 task·시점한정 역사기록·placeholder) = C1 에서 실제로 마주쳐 근거 명시 제외한 것.
- **WIP vs 기존결함 분리** = C1 에서 sprint #6 자기 forward-ref(T1~T5·새 sprint)를 기존 위키 결함과 분리한 그 판단을 절차/검증절(#6)로 박제.
→ 검증절은 PASS/FAIL **결정론 판정 가능**(예: #1 차원 커버리지·#8 log 파싱은 grep 으로 즉판). 빈 껍데기 금지(§10) 충족.

## 형식 parity (3 skill 정합)
| | ingest-source | query-synthesize | **lint(신규)** |
|---|---|---|---|
| 연산 | 위키 *넓힘*(외부 소스) | 위키 *깊게*(자기참조 합성) | 위키 *검사·정정* |
| 필수 4절 | ✅ | ✅ | ✅ |
| 검증절 행 | 9 | 9 | 8 |
| 빠른 lint 한 줄 | ✅(4·5) | ✅(8·7) | ✅(끊긴링크+orphan) |
| 새 페이지 생성 | O(source/concept) | O(합성 concept) | **X**(검사·정정만) |

## §2.4 배선 검증 (CLI 툴 노출) — PASS
- 심볼릭 링크 `.claude/skills → ../wiki/skills` 경유로 `.claude/skills/lint/SKILL.md` **resolve PASS**.
- 심볼릭 경유 skill 목록 = `ingest-source · lint · query-synthesize`(3개).
- **in-session 관측**: 툴의 available-skills 목록에 `lint` 가 description 과 함께 **등재 확인**(생성 직후 세션이 인식).

## 스킬 생성 경로 (정직 — 이번 sprint methodology 포인트)
- **이번 = 경로 (2) 사람-지시**가 1차 사유(사람이 "lint 스킬 생성"을 명시 지시).
- 경로 (1) 자율(§6-5 "2회+")도 **사실상 충족**: lint 의 끊긴링크·orphan 점검은 ingest/query 검증절 안에서 매 sprint 인라인 반복돼 옴(≥2회). 단 **1차 생성 사유는 사람-지시**(없는 자율 트리거 날조 아님 — 둘 다 사실, 우선순위만 구분).
- **매뉴얼 갭**: §6-5 는 자율 경로만 문서화 → retro 에 갭 보고. schema `CLAUDE.md` §6 엔 두 경로 명문화(C2 에서 함께).

## 검증(이 task)
- PASS: 필수 4절 + 검증절(8행 PASS/FAIL) 구비, 절차가 C1 실측 사상(빈껍데기 아님), 배선 resolve+목록 등재, 두 기존 skill 과 형식 parity, 생성 경로 정직 판정.
