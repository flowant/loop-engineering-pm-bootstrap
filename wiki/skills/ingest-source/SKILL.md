---
name: ingest-source
description: 외부/내부 소스 1건을 Loop Engineering 위키에 ingest 한다 — raw 아카이브 → source 요약 페이지 → concept 합성 → 기존 페이지 cross-source 갱신 → index/log 갱신. 새 자료(URL·문서·gist)를 위키 지식으로 흡수하라는 요청, 또는 sprint 의 ingest 작업에서 사용.
---

# skill: ingest-source

> 공통 skill (프로젝트 무관). 출처 = 이 절차를 손으로 2회 수행한 경험
> ([[sprints/2026-06-23-221111-ingest-llm-wiki/sprint]] #1, [[sprints/2026-06-23-222447-ingest-building-effective-agents/sprint]] #2)
> 의 정형화. 규약 정본 = 루트 `CLAUDE.md` §7(ingest)·§8(포맷)·§10(정직). 연산 개념 = [[concepts/wiki-operations]].
>
> **v2 — sprint #3 dogfood fix** ([[sprints/2026-06-23-224945-ingest-autonomous-agents/sprint]]): 첫 실전 사용에서
> 검증절 8/8 PASS 였으나 2곳 보강 — ① **touch 수 측정**을 절차 6·7·검증절 #3 에 명문화(compounding 증거를 매
> ingest 가 자동 기록), ② cross-update 의 **"주제 무관 페이지는 정직 skip"** 케이스를 절차 6·검증절 #3 에 명시
> (관련 없는데 억지 갱신=날조 방지, §10). 무엇을·왜 = 아래 해당 절 주석.

## 언제 쓰나
- 새 소스 **1건**(외부 URL/논문/gist, 또는 내부 문서)을 위키 지식으로 흡수해야 할 때.
- 보통 **sprint 안의 ingest task** 로 호출된다(일을 시작하면 sprint 부터 — CLAUDE.md §6).
- **안 쓰는 경우**: 이미 있는 지식에 질문만 하는 것은 `query`(소스 추가 아님). 여러 소스를 한 번에
  대량 흡수하면 본 절차를 소스마다 반복(또는 §6-1 fanout 으로 분담).

## 입출력
**입력**
- 소스 핸들: URL(→ `WebFetch`/`WebSearch`) 또는 `raw/` 의 파일 경로.
- 범위 판정: **공통**(프로젝트 무관) → `wiki/{sources,concepts}/`; **프로젝트 전용** →
  `wiki/projects/<id>/{sources,concepts}/`. 기본 = 프로젝트 전용, 2+ 프로젝트가 쓰면 공통 승격(§3).

**출력(산출물)**
- `raw/<slug>.md` — 소스 아카이브(아래 정직 규칙).
- `<sources>/<slug>.md` — source 요약 페이지(진입점).
- `<concepts>/<name>.md` — concept 페이지 1개 이상(소스의 핵심 개념 합성).
- **기존 관련 페이지 cross-update** — 새 소스가 강화/모순/링크하는 기존 concept 갱신.
- `[[index]]` 갱신(카테고리별 링크+한 줄) + activity(§8) + 소속 sprint.md `## 로그` 절에 `ingest` 기록.

## 절차
1. **(sprint 컨텍스트 확인)** sprint 밖이면 §6 대로 sprint 부터. **recall**: 직전 ingest activity +
   `[[index]]` 카탈로그를 훑어 기존 개념·소스를 파악(cross-update 대상 후보를 미리 식별).
2. **fetch & raw 아카이브** — 소스를 가져와 `raw/<slug>.md` 에 저장. **정직 규칙(§10)**:
   - verbatim 원문이면 그대로 + 출처 메타(제목·저자·URL·fetch date).
   - `WebFetch` 등 **모델 추출 요약**이라 verbatim 불가면 상단에 **NON-VERBATIM 배너 4요소**
     (① 비-verbatim 명시 ② 추출 방법 ③ 원본 URL ④ fetch date) + "인용·재현은 원본 확인".
3. **정독 + 핵심 추출** — 절/주장 단위로 핵심 명제를 뽑는다(인용 라인 보존).
4. **source 요약 페이지** — `<sources>/<slug>.md`: Provenance(verbatim/비-verbatim 명시)·한줄요지·
   절별요약·이 레포 매핑·관련 concept·Sources. raw/ 는 **경로**로(위키링크 아님), wiki 는 위키링크로.
5. **concept 합성** — 소스의 hub 개념을 `<concepts>/<name>.md` 로. "이 레포에서" 절에 방법론 매핑.
   기존 개념과 중복이면 새로 만들지 말고 기존 것을 갱신(6번과 합침).
6. **cross-source 갱신(핵심)** — 새 소스가 건드리는 **기존 concept 를 실제로 갱신**: 강화/모순/링크.
   - 모순이 **있으면** 명시하고 낡은 주장을 표시; **없으면** "강화"로 정직 표기(**없는 상충을
     날조하지 않는다**). 갱신 페이지의 "관련"에 새 source/concept 링크 추가(orphan 0 유지).
   - **대상 선별 = 주제 중첩으로 판단(v2)**: 기존 concept 중 **새 소스와 주제가 실제로 겹치는 것만** 갱신한다.
     - 주제가 겹치는데 갱신 안 하면 누락(FAIL). 반대로 **주제가 무관한 기존 페이지는 억지로 갱신하지 말고
       "이 소스의 cross-update 대상 아님"으로 정직 skip**(없는 연결을 만들면 §10 위반 — 날조). "모든 기존
       페이지를 건드려야 한다"는 뜻이 **아니다**.
   - 빈 위키 1회차라 기존 관련 페이지가 **없으면** "cross-update 대상 없음(N회차)"으로 정직 기록.
   - **touch 수 측정(v2, compounding 증거)**: 이 소스가 건드린 페이지를 집계한다 —
     **신규 N + cross-update M + spine 2 = 총 touch**. (예: #2·#3 = 신규 2 + cross-update 3 + spine 2 = 7.)
     touch 는 위키 *크기*가 아니라 **새 소스와 기존 위키의 주제 중첩**으로 결정되므로 단조증가를 기대하지 말 것.
     이 수치를 7번 spine 갱신 시 activity + sprint.md 로그 절·결과/retro 에 기록(매 ingest 가 추세 데이터를 남김).
7. **spine 갱신** — `[[index]]` 에 신규/의미변경 페이지 등록(카테고리별). 시간순 기록 = activity(§8, ingest 헤드라인)
   + 소속 sprint.md `## 로그` 절에 `ingest | <소스명> → <요약>`(**요약에 6번의 touch 수 포함**, v2). (별도 log.md 없음 — §7.)
8. **(sprint 루프 잔여)** activity(5W1H, 사람 프롬프트 verbatim) 기록 → retro → 진화 판정.
9. **단계별 git commit**(무엇·왜·before/after) — 의미 단계마다 분리(narration).

## 검증절 (PASS / FAIL 판정법)
실행 후 아래를 점검한다. **하나라도 FAIL 이면 미완성** — 고치고 재판정.

| # | 점검 | PASS | FAIL |
|---|---|---|---|
| 1 | 도달성 | 새 source·concept 가 `[[index]]` 에서 도달 가능 + activity·sprint.md 로그 절에 기록 | index 미갱신 또는 시간축 기록 누락 |
| 2 | 합성 | concept 페이지 ≥1 이 소스 핵심을 합성(요약 복붙 아님) | source 요약만 있고 개념 합성 없음 |
| 3 | cross-update | **주제가 겹치는** 기존 concept 는 전부 갱신 + **무관한 것은 정직 skip** **또는** "대상 없음(N회차)" 정직 기록 (v2) | **주제 관련** 페이지인데 갱신 누락 **또는** 주제 무관한데 억지 갱신(날조) |
| 4 | 링크 resolve | 신규/갱신 위키링크 전부 resolve (`grep -rho "\[\[[^]]*\]\]" wiki` → 전부 파일 존재; `<placeholder>` 제외) | 깨진 위키링크 존재 |
| 5 | orphan 0 | 신규 페이지 inbound ≥1 (다른 페이지가 가리킴) | orphan 페이지(inbound 0) |
| 6 | raw 정직 | raw 아카이브가 verbatim **또는** NON-VERBATIM 배너 4요소 구비 | 출처/verbatim 표식 없는 아카이브 |
| 7 | 시간축 기록 | activity 파일명이 시간순 정렬에 잡힘 + sprint.md `## 로그` 절에 이번 ingest 가 op 태그로 보임 | activity 미생성 / sprint.md 로그 누락 |
| 8 | 정직 | 강화/모순 표기가 실제와 일치(없는 상충·없는 페이지 수 날조 없음) | 진척·cross-update 과장 |
| 9 | touch 측정 (v2) | 신규 N + cross-update M + spine 2 = 총 touch 를 집계해 activity·sprint 에 기록 | touch 수 미집계/미기록 |

빠른 lint 한 줄(4·5 동시 점검). 위키링크는 `wiki/<X>.md` **또는** skill 폴더 규약
`wiki/<X>/SKILL.md`(§2) 로 resolve. `<placeholder>`·`^`(명령어 자기참조 오탐) 는 제외:
```
grep -rho "\[\[[^]]*\]\]" wiki --include="*.md" | sed 's/\[\[//;s/\]\]//' | sort -u \
  | grep -v '[<^$]' | while read l; do \
    { [ -f "wiki/$l.md" ] || [ -f "wiki/$l/SKILL.md" ]; } || echo "UNRESOLVED [[$l]]"; done
```

## 관련
[[concepts/wiki-operations]] (ingest/query/lint 개념) · [[index]] · 루트 `CLAUDE.md` §7·§8
