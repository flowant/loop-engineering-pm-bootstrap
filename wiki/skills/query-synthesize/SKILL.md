---
name: query-synthesize
description: 위키에 질문을 던져 쌓인 페이지만으로 인용 합성하고 답을 새 위키 페이지로 되먹인다(채팅에 안 버림) — 매뉴얼 §7 query 연산. 위키 자산으로 답할 수 있는 질문(특히 페이지 간 교차·자기적용·비교), 또는 sprint 의 query 작업에서 사용. ingest(새 외부 소스 흡수)와 구분 — query 는 외부 새 사실 도입 0.
---

# skill: query-synthesize

> 공통 skill (프로젝트 무관). 출처 = 이 절차를 손으로 **2회** 수행한 경험
> ([[sprints/2026-06-24-102247-query-self-application/sprint]] #4 — 방법론↔Weng 3컴포넌트 구조 매핑,
> [[sprints/2026-06-24-104711-query-honesty-invariant/sprint]] #5 — §10 정직 불변식↔에이전트 설계 인식론
> 매핑)의 정형화. 규약 정본 = 루트 `CLAUDE.md` §7(query)·§8(포맷)·§10(정직). 연산 개념 = [[concepts/wiki-operations]].
>
> **탄생 경위(§6-5)**: query 가 #4·#5 **2회** 모두 동일 절차[index 정독 → 관련 페이지 drill-in → 인용 합성 →
> 새 페이지 되먹임 → 출처 역링크 → index/log → lint]를 손으로 재발명했다 → "같은 성격 2회+" 트리거 충족 →
> ingest 가 2회차(#2)에 [[skills/ingest-source]] 로 태어난 것과 **대칭**으로 skill 화. 이 스킬은 ingest-source
> 의 query 짝이다(ingest=위키를 *넓힘*/외부 소스, query=위키를 *깊게 함*/위키 자신).

## 언제 쓰나
- 위키에 **이미 쌓인 페이지들만으로** 답할 수 있는 질문이 있을 때 — 특히 **페이지 간 교차·자기적용·비교·
  통합**(예: 두 축을 가로지르는 질문, 방법론을 외부 프레임으로 자기적용).
- 보통 **sprint 안의 query task** 로 호출(일을 시작하면 sprint 부터 — CLAUDE.md §6).
- **안 쓰는 경우**:
  - 새 외부 사실이 필요하면 그건 query 아님 → [[skills/ingest-source]](ingest). **새 외부 사실 도입은
    query 의 일이 아니다** — 답에 외부 사실이 필요하다고 느끼면 멈추고 ingest 로 전환.
  - 단순 사실 1건 조회(되먹일 가치 없음)는 그냥 답하고 끝 — 새 페이지 생성 불요(§7 "**좋은** 답을 되먹임").
- **출력 형태(§7)**: 보통 새 concept 페이지(합성·비교표). #4·#5 둘 다 concept 페이지였다. 비교표·슬라이드
  (Marp)·차트도 가능하나 절차는 동일(되먹임 대상 파일 종류만 다름). **표본 2건은 둘 다 합성→concept**
  이므로 다른 출력형은 미검증(정직) — 같은 절차에 산출물 종류만 바꿔 적용.

## 입출력
**입력**
- 질문 1개(위키 자산으로 답 가능한 것 — 보통 페이지 간 교차/자기적용/비교/통합).
- 범위 판정: **공통**(프로젝트 무관 메타-질문) → `wiki/concepts/`; **프로젝트 전용** →
  `wiki/projects/<id>/concepts/`. 기본 = 프로젝트 전용, 2+ 프로젝트가 쓰면 공통 승격(§3).

**출력(산출물)**
- `<concepts>/<name>.md` — 답을 합성한 새 페이지. **provenance 배너**(이건 ingest 산출이 아니라 query
  산출 = 위키 자기참조, 외부 사실 0)·질문·한줄답·매핑/비교·정직 채점(일치/어긋남/고유)·관련 링크.
- **출처 페이지 역링크**(양방향) — 인용한 각 페이지의 관련/교차참조 절에 새 페이지로의 링크 + "이 합성이
  내 어떤 주장을 떠받치는가" 한 줄.
- `[[index]]` 갱신(카테고리별 링크+한 줄) + activity(§8) + 소속 sprint.md `## 로그` 절에 `query` 기록.

## 절차
1. **(sprint 컨텍스트 확인)** sprint 밖이면 §6 대로 sprint 부터. **recall**: 직전 query/activity + `[[index]]`
   카탈로그를 훑어 질문에 닿는 페이지를 미리 식별(어떤 자산으로 답하나).
2. **[[index]] 먼저 읽기 → 근거 페이지 식별**(§7 핵심: drill-in 전에 카탈로그). RAG 처럼 매번 재검색하지
   않고 사전합성된 index 로 진입.
3. **관련 페이지 drill-in 정독 → 인용 추출** — 답에 쓸 명제를 *페이지 인용 단위로* 뽑는다(어느 페이지의
   어느 주장인지 보존). **새 외부 사실은 끌어오지 않는다**(필요하면 ingest 로 전환, 절차 중단).
4. **인용과 함께 synthesis** — 질문에 답한다. **정직 채점이 핵심 부가가치**: 매핑/비교를 깔끔히 1:1 로
   날조하지 말고 **일치/부분/어긋남/고유**를 그대로 채점. 질문이 답을 제안하면(영합 위험) 그 제안을
   **검증**하고 틀리면 틀리다고(§10). 흩어진 조각을 통합하고 **숨은 긴장·고유점**을 표면화(이게 query 가
   채팅 답보다 나은 이유).
5. **새 페이지로 되먹임(§7 핵심 규칙)** — 답을 `<concepts>/<name>.md` 에. 상단 **provenance 배너**:
   "query 산출·외부 소스 아님·모든 주장 위키 인용 근거·새 외부 사실 0". 모든 절이 [[...]] 인용에 근거.
6. **출처 역링크 배선** — 인용한 각 페이지에 새 페이지로의 역링크 + 통합 노트(orphan 0 + 출처가 이
   합성을 알게). **양방향**이어야 다음 recall 이 양쪽에서 도달.
7. **spine 갱신** — `[[index]]` 에 새 페이지 등록(카테고리; 자기적용/교차면 해당 카테고리). 시간순 기록 =
   activity(§8, query 헤드라인) + 소속 sprint.md `## 로그` 절에 `query | <질문 요지> → <산출>`. (별도 log.md 없음 — §7.)
8. **lint** — 위키링크 resolve(UNRESOLVED 0) + 새 페이지 orphan 아님(inbound ≥1). 오탐(placeholder·grep
   예시)은 **덮지 말고 근거 남겨 제외**(없는 깨진 링크 날조 금지, §10).
9. **(sprint 루프 잔여)** activity(5W1H, 사람 프롬프트 verbatim, **compounding 1줄** — 이 답이 쌓인 자산으로
   성립한 증거) → retro → 진화 판정.
10. **단계별 git commit**(무엇·왜·정직 판단·before/after) — 의미 단계마다 분리(narration).

## 검증절 (PASS / FAIL 판정법)
실행 후 아래를 점검한다. **하나라도 FAIL 이면 미완성** — 고치고 재판정.

| # | 점검 | PASS | FAIL |
|---|---|---|---|
| 1 | 되먹임 | 답이 **새 위키 페이지**로 들어감(채팅에만 있지 않음) | 답이 채팅/커밋 메시지에만 있고 페이지 없음 |
| 2 | 인용 근거성 | 새 페이지의 모든 주장이 기존 위키 페이지 [[...]] 인용에 근거 | 인용 없는 단언 존재 |
| 3 | **외부 사실 0** | query 산출물에 **새 외부 사실 도입 없음**(전부 위키 내부에서 도출) | 위키에 없던 외부 사실을 끌어옴(→ ingest 였어야) |
| 4 | 정직 채점 | 매핑/비교가 **일치/부분/어긋남/고유**로 정직 채점 + 질문 영합 회피 | 깔끔한 1:1 날조 / 어긋남 은폐 / 질문에 영합 |
| 5 | provenance | 새 페이지에 "query 산출·외부 소스 아님" 배너 명시 | ingest 산출과 구분 안 됨(출처 불명) |
| 6 | 도달성 | 새 페이지가 `[[index]]` 에서 도달 가능 + activity·sprint.md 로그 절에 기록 | index 미갱신 또는 시간축 기록 누락 |
| 7 | orphan 0 / 양방향 | 새 페이지 inbound ≥1 + **출처 페이지에 역링크**(양방향) | orphan(inbound 0) 또는 단방향(출처가 새 페이지 모름) |
| 8 | 링크 resolve | 신규/갱신 위키링크 전부 resolve(`<placeholder>`·grep 예시 오탐은 근거 남겨 제외) | 깨진 위키링크 존재 / 오탐을 근거 없이 0 으로 주장 |
| 9 | 시간축 기록 | activity 파일명이 시간순 정렬에 잡힘 + sprint.md `## 로그` 절에 이번 query 가 `query` op 태그로 보임 | activity 미생성 / sprint.md 로그 누락 |

빠른 lint 한 줄(8·7 동시 점검). 위키링크는 `wiki/<X>.md` **또는** skill 폴더 규약 `wiki/<X>/SKILL.md`(§2)
로 resolve. `<placeholder>`·`^`(명령어 자기참조 오탐)·`...`(산문 placeholder) 는 근거 남겨 제외:
```
grep -rho "\[\[[^]]*\]\]" wiki --include="*.md" | sed 's/\[\[//;s/\]\]//' | sort -u \
  | grep -v '[<^$]' | grep -v '\.\.\.' | while read l; do \
    { [ -f "wiki/$l.md" ] || [ -f "wiki/$l/SKILL.md" ]; } || echo "UNRESOLVED [[$l]]"; done
```

## 관련
[[concepts/wiki-operations]] (ingest/query/lint 개념) · [[skills/ingest-source]] (ingest 짝 — 위키를 넓힘) ·
[[concepts/loop-engineering-as-autonomous-agent]] (#4 산출) · [[concepts/honesty-invariant]] (#5 산출) ·
[[index]] · 루트 `CLAUDE.md` §7·§8
