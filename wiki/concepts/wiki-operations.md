# 위키 연산 — ingest / query / lint (+ index·log spine)

> 공통 concept · 출처 [[sources/llm-wiki-karpathy]] (raw L47–61) · 카탈로그 [[index]]
> hub=[[concepts/llm-maintained-wiki]] · 아키텍처=[[concepts/wiki-three-layers]]

## 3 연산
- **Ingest** (raw L49): raw 에 소스 투입 → LLM 이 읽고 → 핵심 takeaway 논의 → 위키에 요약
  페이지 작성 → [[index]] 갱신 → 관련 엔티티·개념 페이지 갱신 → [[log]] 에 append. **한
  소스가 10–15 페이지를 건드릴 수 있다.** 한 개씩 감독하며 하거나 batch 가능(취향).
- **Query** (raw L51): 위키에 질문 → 관련 페이지 검색·읽기 → **인용과 함께 synthesis**. 답은
  md 페이지·비교표·슬라이드(Marp)·차트 등 다양. **핵심: 좋은 답은 채팅에 버리지 말고 위키에
  새 페이지로 되먹인다** → 탐색도 ingest 처럼 compounding.
- **Lint** (raw L53): 주기적 health-check. 점검 = 페이지 간 **모순**·**낡은 주장**(새 소스가
  덮어쓴)·**orphan**(들어오는 링크 0)·**누락 교차참조**·**페이지 없는 핵심 개념**·웹서치로
  메울 **data gap**. 새 질문·새 소스 후보 제안에도 강함.

## Navigation spine — index vs log
두 특수 파일이 위키 성장 시 길잡이가 된다(목적이 다름). (raw L57–61)
- **index.md** = **내용 지향**. 모든 페이지를 링크+한 줄 요약(+선택 메타)으로 카탈로그화,
  카테고리별 정리. **매 ingest 마다 갱신**. 쿼리 시 **먼저 읽고** 페이지로 drill-in.
  ~100 소스/수백 페이지 규모까지 embedding RAG 없이 잘 작동. (raw L59)
- **log.md** = **시간 지향**. append-only. 일관 prefix(`## [2026-04-02] ingest | Article
  Title`)를 쓰면 unix 도구로 파싱 가능 — `grep "^## \[" log.md | tail -5` = 최근 5건. 위키
  진화 타임라인 + 최근 작업 맥락. (raw L61)

## 확장 (raw L63–65)
규모가 커지면 위키 검색엔진. [qmd](https://github.com/tobi/qmd) = 로컬 BM25/vector + LLM
재랭크, CLI(shell out)+MCP(native tool). 더 단순한 자작 스크립트도 가능. **소규모는 index 로 충분.**

## 이 레포에서의 인스턴스화
- 연산 규약 정본: `CLAUDE.md` §7(ingest/query/lint). spine: `wiki/index.md`·`wiki/log.md`.
- log `<op>` 집합 = {bootstrap, ingest, sprint, task, retro, lint, skill} (gist 의 3 연산을
  Loop Engineering sprint 루프에 맞게 확장). prefix `## [YYYY-MM-DD HH:MM KST] <op> | 요약`.
- **이 페이지 자체가 ingest 연산의 산출물** — gist 를 §7 ingest 워크플로대로 합성한 것
  ([[sprints/2026-06-23-221111-ingest-llm-wiki/sprint]]).

## 관련
[[concepts/llm-maintained-wiki]] · [[concepts/wiki-three-layers]] · [[sources/llm-wiki-karpathy]]
