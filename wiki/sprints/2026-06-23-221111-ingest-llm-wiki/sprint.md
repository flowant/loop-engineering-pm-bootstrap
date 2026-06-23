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
- [x] T5 activity — [[activities/2026-06-23-221733-ingest-llm-wiki]] 기록. **← 현재**
- [ ] T6 retro → 종료

## 로그 (sprint 내부, append-only)
- [2026-06-23 22:11 KST] sprint 생성. 목표 합의·recall(직전=bootstrap, 카탈로그 비어있음) 완료. task 6개로 분할. 범위=공통.
- [2026-06-23 22:12 KST] T1 완료(소스 정독·명제 9개 추출). T2 완료(source 요약 페이지 작성, sources/ lazy 폴더 첫 생성).
- [2026-06-23 22:13 KST] T3 완료. concepts/ lazy 폴더 첫 생성 + 개념 3개(llm-maintained-wiki hub, wiki-three-layers, wiki-operations). 상호 cross-link + source back-link 완비(orphan 0 설계).
- [2026-06-23 22:14 KST] T4 완료. index 에 Concepts/Sources/Sprints 섹션 갱신, log 에 ingest 이벤트 append. 선제 lint: 실제 위키링크 전부 resolve, 신규 4페이지 inbound 5~6(orphan 0), log prefix grep 파싱 OK. (README 의 `<name>` 플레이스홀더 2건은 문법 예시라 의도적 non-resolve.)
- [2026-06-23 22:17 KST] T5 완료. activity(5W1H, 사람 프롬프트 verbatim) 기록 + index/log 등록.

## 결과
_(retro 에서 채움)_

## 회고 (retro)
_(sprint 종료 시 채움)_
