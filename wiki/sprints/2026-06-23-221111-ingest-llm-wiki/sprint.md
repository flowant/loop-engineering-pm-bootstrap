# Sprint — raw/llm-wiki-karpathy.md ingest

> sprint #1 · 범위: **공통**(프로젝트 무관 토대 소스) · op: sprint
> 위치: `wiki/sprints/2026-06-23-221111-ingest-llm-wiki/` · 시작: 2026-06-23 22:11 KST
> schema=`../../../CLAUDE.md` · 정본=`../../../MANUAL.ko.md`
> 관련: [[index]] · [[log]] · 직전=[[activities/2026-06-23-203734-bootstrap]]

## 목표 (사용자 합의)
부트스트랩에서 `raw/` 에 아카이브된 토대 소스 **`raw/llm-wiki-karpathy.md`**
(Andrej Karpathy, "LLM Wiki" gist)를 위키에 **ingest** 한다. CLAUDE.md §7 ingest
워크플로 그대로: 읽기 → 지식 페이지(요약/개념) 작성 → 관련 페이지 갱신 →
[[index]] 등록 → [[log]] 에 `ingest` 한 줄.

**종료조건(scope-driven)**: 소스의 핵심이 위키 페이지로 합성되어 [[index]]·[[log]]
에서 도달 가능하고, activity(5W1H)와 retro 가 기록되면 종료. 기간 무관.

## 맥락 / recall
- **recall 축 1 — 직전 activity**: [[activities/2026-06-23-203734-bootstrap]].
  셋업(1~3) 완료, 위키 spine·필수폴더 존재, `concepts/`·`sources/`·`sprints/` 는
  **lazy(미생성)**. 이번 sprint 가 첫 루프(매뉴얼 4단계) = 첫 ingest.
- **recall 축 2 — 카탈로그**: [[index]] 에 지식 페이지 0개(spine·activity 만). skill 0개.
- **소스 성격**: 이 gist 는 위키 패턴 정본 자체(CLAUDE.md·MANUAL 이 §1 에서 가리킴).
  → 산출 지식 페이지는 **프로젝트 무관 공통** 자산이므로 `wiki/{sources,concepts}/`
  (프로젝트 namespace 아님). lazy 폴더 `sources/`·`concepts/` 를 여기서 처음 생성.
- **skill 없음**: 첫 ingest 라 손으로 한다. 진화(skill)는 "같은 작업 2회+" 일 때만 — 이번 1회차는 아님(정직).

## task 인덱스 (1M 컨텍스트 분할 — 소스 12KB라 단일 컨텍스트로 충분, fanout 불필요)
- [[sprints/2026-06-23-221111-ingest-llm-wiki/tasks/T1-read-extract]] — 소스 정독 + 핵심 추출 (recall 포함)
- [[sprints/2026-06-23-221111-ingest-llm-wiki/tasks/T2-source-page]] — `sources/llm-wiki-karpathy.md` 작성
- [[sprints/2026-06-23-221111-ingest-llm-wiki/tasks/T3-concept-pages]] — `concepts/` 개념 페이지 작성
- [[sprints/2026-06-23-221111-ingest-llm-wiki/tasks/T4-spine-update]] — [[index]]·[[log]] 갱신 (ingest 이벤트)
- [[sprints/2026-06-23-221111-ingest-llm-wiki/tasks/T5-activity]] — activity(5W1H) 기록
- [[sprints/2026-06-23-221111-ingest-llm-wiki/tasks/T6-retro]] — 회고·검증·sprint 종료

## checkpoint (재개 지점)
- [x] 계획 — sprint 생성·목표 합의·recall 완료.
- [x] T1 읽기/추출 — 핵심 명제 9개, 산출 페이지 설계 확정.
- [x] T2 source page — `sources/llm-wiki-karpathy.md` 작성.
- [x] T3 concept pages — concepts/ 3개 작성(cross-link 완비).
- [x] T4 spine 갱신 — index(Concepts/Sources/Sprints) + log(ingest). 링크 lint 통과.
- [x] T5 activity — [[activities/2026-06-23-221733-ingest-llm-wiki]] 기록.
- [x] T6 retro → **종료**. **← 현재(완료)**

## 로그 (sprint 내부, append-only)
- [2026-06-23 22:11 KST] sprint 생성. 목표 합의·recall(직전=bootstrap, 카탈로그 비어있음) 완료. task 6개로 분할. 범위=공통.
- [2026-06-23 22:12 KST] T1 완료(소스 정독·명제 9개 추출). T2 완료(source 요약 페이지 작성, sources/ lazy 폴더 첫 생성).
- [2026-06-23 22:13 KST] T3 완료. concepts/ lazy 폴더 첫 생성 + 개념 3개(llm-maintained-wiki hub, wiki-three-layers, wiki-operations). 상호 cross-link + source back-link 완비(orphan 0 설계).
- [2026-06-23 22:14 KST] T4 완료. index 에 Concepts/Sources/Sprints 섹션 갱신, log 에 ingest 이벤트 append. 선제 lint: 실제 위키링크 전부 resolve, 신규 4페이지 inbound 5~6(orphan 0), log prefix grep 파싱 OK. (README 의 `<name>` 플레이스홀더 2건은 문법 예시라 의도적 non-resolve.)
- [2026-06-23 22:17 KST] T5 완료. activity(5W1H, 사람 프롬프트 verbatim) 기록 + index/log 등록.
- [2026-06-23 22:18 KST] T6 완료. 종합 검증·lint·skill 판정. sprint **종료**.

## 결과
**목표 달성 ✅** — `raw/llm-wiki-karpathy.md` 를 §7 ingest 워크플로대로 위키에 합성 완료.
- 산출: 지식 4페이지 — [[sources/llm-wiki-karpathy]] + [[concepts/llm-maintained-wiki]]·
  [[concepts/wiki-three-layers]]·[[concepts/wiki-operations]].
- spine: [[index]] Concepts/Sources/Sprints/Activities 갱신, [[log]] sprint·ingest·task 기록.
- 기록: [[activities/2026-06-23-221733-ingest-llm-wiki]] (5W1H, 프롬프트 verbatim).
- 커밋 7개(계획→source→concept→spine→activity→retro)로 단계 분리.

## 회고 (retro)
### 종합 검증 (됐/안 됐)
- **됐다**: 소스 핵심이 index/log 에서 도달 가능, lint 깨끗(실제 위키링크 전부 resolve,
  신규 4페이지 inbound 6~7·activity 3 → **orphan 0**, log prefix `grep` 파싱 OK).
  scope 종료조건(§목표) 전부 충족.
- **부분/정직 메모**: gist 의 "1소스 → 10–15페이지" 는 **성숙한** 위키 기준. 빈 위키 1회차라
  갱신할 기존 페이지가 없어 신규 4페이지에 그침 — 누락이 아니라 1회차의 정상 상태(과장 X).
- **안 한 것**: query 연산(이번은 ingest 전용), 추가 외부 소스(범위 밖).

### lint 결과
모순·낡은 주장·orphan·깨진 링크 **후보 없음**(첫 ingest라 충돌 대상 자체가 적음). 1건
관찰: index 에 bootstrap 때 없던 **Sprints 섹션**을 신설 — 운영 루프 기록도 recall 대상이라
카탈로그에 노출(Activities 와 대칭). schema 위반 아님(§8 "카테고리별" 자유).

### 교훈 합성
- 별도 지식(concept) 페이지로 합성할 **새 교훈 없음**(정직) — 소스의 개념은 이미 concept
  3페이지가 포착. 메타 교훈("ingest = 읽기→source→concept→index→log→activity 의 정형
  절차")은 아래 skill 판정으로 이어짐.

### 진화(skill) 판정 — **생성 안 함**
§6-5 기준 = "같은 성격 작업을 **2회 이상** skill 없이 했을 때". ingest 는 이번이 **1회차** →
미충족. **없는 반복을 지어내 skill 을 만들지 않는다(정직).** 단, 이번 절차가 정형적이라
**다음 ingest(2회차) 때 `skills/ingest-source` 생성이 강력한 후보** — 그때 SKILL.md
(언제·입출력·절차·검증절)로 박제.

### 다음 sprint 후보 (recall 용)
1. **2번째 소스 ingest** → 그 회고에서 `ingest-source` **skill 생성**(2회차 트리거 충족). + 첫
   **cross-source 갱신**(새 소스가 기존 concept 를 강화/모순) 실측 — gist "10–15페이지" 검증.
2. **query 연산 첫 시연** — 위키에 질문 → 인용 합성 → **답을 새 페이지로 되먹임**(§7 query).
3. **첫 프로젝트 namespace 생성** — 공통(common)만 있는 현 상태에서 `projects/<id>/` 첫 사례로
   공통↔프로젝트 격리·승격 규칙 실측.
4. **정식 lint sprint** — 위키 성장 후 health-check 루틴화(후보 적은 지금은 시기상조).
