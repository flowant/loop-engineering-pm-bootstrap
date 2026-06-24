# Source — "LLM Wiki" (Andrej Karpathy)

> **source-oriented 요약 페이지.** 원본은 불변 `raw/` 계층에 아카이브됨(이 페이지는 그
> 요약·진입점). 개념 단위 합성은 concept 페이지로 분리. 카탈로그=[[index]], 시간순=activities 타임라인.

## Provenance
- **제목**: LLM Wiki — *A pattern for building personal knowledge bases using LLMs.*
- **저자**: Andrej Karpathy
- **원본**: https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f
- **아카이브**: `../../raw/llm-wiki-karpathy.md` (verbatim, fetched 2026-06-23 KST)
- **역할**: Loop Engineering 매뉴얼(루트 `MANUAL.ko.md`) §1 이 가리키는 **"LLM 위키" 정본
  토대 소스**. 이 레포의 schema(루트 `CLAUDE.md`)는 이 문서의 추상 패턴을 폴더명·포맷·문법으로
  구체화한 것이다. (raw/ 와 루트 문서는 위키 트리 밖이라 위키링크 대상이 아니다 — 경로로 가리킴.)

## 한 줄 요지
RAG 가 매 쿼리마다 raw 에서 지식을 재발견하는 것과 달리, LLM 이 **영속·누적되는 위키**를
점진적으로 쌓고 유지한다 — 지식은 한 번 컴파일되고 계속 최신으로 유지된다.

## 절별 요약
- **The core idea** (raw L19–27): RAG = 매 쿼리 재발견, 누적 없음. 이 패턴 = 소스를 읽어
  기존 위키에 **통합**(엔티티/요약 갱신, 모순 표시, synthesis 강화). 위키는 **영속·compounding
  아티팩트**. 사람=소싱·탐색·질문, LLM=요약·교차참조·파일링·부기. *Obsidian=IDE, LLM=프로그래머,
  위키=코드베이스.* → [[concepts/llm-maintained-wiki]]
- **적용 예** (raw L29–35): 개인(목표/건강/자기개선)·연구(주제 심화)·독서(팬위키식 동반 위키)·
  비즈니스/팀(Slack·회의록 fed 내부 위키)·경쟁분석/실사/여행/강의노트 등.
- **Architecture** (raw L37–45): 3계층 = **raw**(불변 source of truth) / **wiki**(LLM 소유
  md) / **schema**(구조·규약·워크플로 지침 파일; 규율의 핵심 설정, 사람·LLM 이 공진화).
  → [[concepts/wiki-three-layers]]
- **Operations** (raw L47–53): **ingest**(소스→읽고→요약→index·관련페이지 갱신→log; 1소스가
  10–15페이지 건드림) / **query**(관련 페이지 검색→인용 합성; **좋은 답은 위키로 되먹임**) /
  **lint**(모순·낡음·orphan·누락 링크·페이지 없는 개념·data gap 점검). → [[concepts/wiki-operations]]
- **Indexing & logging** (raw L55–61): **index.md**=내용 카탈로그(매 ingest 갱신, 쿼리 시 먼저
  읽음, ~100소스/수백 페이지까지 RAG 없이 OK) / **log.md**=시간순 append-only(`## [날짜] op |
  제목` prefix → `grep "^## \[" log.md | tail -5`). → [[concepts/wiki-operations]]
  (※ gist 원안 요약 — **이 레포 인스턴스는 §7/sprint #7 에서 log.md 를 `activities/` 타임라인으로 대체**.)
- **Optional: CLI tools** (raw L63–65): 규모 커지면 위키 검색엔진. [qmd](https://github.com/tobi/qmd)
  (로컬 BM25/vector + LLM 재랭크, CLI+MCP). 더 단순한 자작 스크립트도 가능.
- **Tips** (raw L67–74): Obsidian Web Clipper(웹→md), 이미지 로컬 저장, graph view(허브·orphan
  파악), Marp(슬라이드), Dataview(frontmatter 쿼리). **위키 = md git repo → 버전·브랜치·협업 무료.**
- **Why this works** (raw L76–82): 병목은 읽기·사고가 아니라 **부기**. 사람은 유지비>가치라
  위키를 버린다. LLM 은 지치지 않고 한 패스 15파일 갱신 → 유지비≈0. 계보 = Vannevar Bush
  **Memex**(1945): 사적·큐레이션·문서 간 연상 trail; 미해결이던 '누가 유지하나'를 LLM 이 푼다.
- **Note** (raw L85–87): 문서는 의도적으로 추상적 — 폴더/포맷/툴/출력형식은 도메인·취향·LLM 에
  맞게 구체화. 전부 옵션·모듈식. *문서의 유일한 임무는 패턴을 전달하는 것.*

## 이 레포에서의 구체화 (gist → 이 워크스페이스)
| gist 추상 | 이 레포 구체 |
|---|---|
| 3계층 raw/wiki/schema | `raw/` · `wiki/` · `CLAUDE.md` |
| schema 지침 파일 | `CLAUDE.md`(규약) + 정본 `MANUAL.ko.md`(방법론) |
| ingest/query/lint | CLAUDE.md §7 |
| index(내용축) + 시간축 spine | `wiki/index.md` · `wiki/activities/` 타임라인 (gist 의 `log.md` 는 sprint #7 에서 폐지·흡수 — [[concepts/wiki-operations]]) |
| (gist 엔티티/개념 페이지) | `wiki/concepts/` (+ 프로젝트 namespace, sprint/activity 루프 = Loop Engineering 델타) |

## 관련 개념 (이 소스에서 합성)
- [[concepts/llm-maintained-wiki]] — 핵심 idea: 영속·compounding 지식 아티팩트.
- [[concepts/wiki-three-layers]] — raw/wiki/schema 아키텍처.
- [[concepts/wiki-operations]] — ingest/query/lint + index/log spine.

## Sources
- `../../raw/llm-wiki-karpathy.md` (verbatim 아카이브) — 절별 인용 라인은 위 "절별 요약" 참조.
- 원본 gist: https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f
