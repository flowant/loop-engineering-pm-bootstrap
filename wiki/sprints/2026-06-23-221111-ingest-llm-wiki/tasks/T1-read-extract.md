# T1 — 소스 정독 + 핵심 추출 (recall 포함)

부모: [[sprints/2026-06-23-221111-ingest-llm-wiki/sprint]]

## 할 일
`raw/llm-wiki-karpathy.md` 를 정독하고, ingest 대상이 될 핵심 명제를 뽑는다.
recall(직전 activity·index) 은 sprint 계획에서 수행함.

## 추출 (핵심 명제)
1. **핵심 차별점**: RAG 는 매 쿼리마다 raw 에서 지식을 재발견 → 누적 없음. LLM 위키는
   **누적·compounding 영속 아티팩트** — 한 번 컴파일하고 *계속 최신 유지*. (raw L21–25)
2. **분업**: 사람=소싱·탐색·좋은 질문 / LLM=요약·교차참조·파일링·부기 전부. Obsidian=IDE,
   LLM=프로그래머, 위키=코드베이스. (raw L27, L80)
3. **3계층 아키텍처**: raw(불변 source of truth) / wiki(LLM 소유 md) / schema(지침 파일,
   규율의 핵심 설정). (raw L39–45)
4. **3 연산**: ingest(소스→읽고→요약페이지→관련페이지·index 갱신→log; 소스 1개가 10–15
   페이지 건드림) / query(index 먼저→페이지→인용 합성, **좋은 답=위키로 되먹임**) /
   lint(모순·낡음·orphan·누락 링크·페이지 없는 개념·data gap 점검). (raw L49–53)
5. **navigation spine**: index.md(내용 카탈로그, 매 ingest 갱신, 쿼리 시 먼저 읽음) +
   log.md(시간순 append-only, `## [날짜] op | 제목` prefix → `grep|tail` 로 파싱). (raw L57–61)
6. **확장**: 중간 규모(~100 소스)는 index 로 충분, 더 크면 검색엔진(qmd, BM25/vector). (raw L59,L63–65)
7. **왜 되나**: 병목은 읽기·사고가 아니라 **부기(maintenance)** — 사람은 유지비가 가치보다
   빨리 커져 위키를 버린다. LLM 은 지치지 않고 한 패스에 15파일 갱신 → 유지비≈0. (raw L78)
8. **계보**: Vannevar Bush Memex(1945) — 사적·큐레이션·문서 간 연상 trail. 미해결이던
   '누가 유지하나'를 LLM 이 푼다. (raw L82)
9. **메타**: gist 는 의도적으로 추상적 — 정확한 폴더/포맷/툴은 도메인에 맞게 구체화(모듈식,
   옵션). (raw L17, L87) → 이 레포에서 그 구체화 = `CLAUDE.md`.

## 산출 설계 (어떤 페이지로 합성할지)
- **source 페이지** 1개: `sources/llm-wiki-karpathy.md` (provenance + 절별 요약 + 인용).
- **concept 페이지** 3개 (각각 독립적으로 재참조될 distinct 단위):
  - `concepts/llm-maintained-wiki.md` — 핵심 idea/synthesis (hub: 명제 1·2·7·8).
  - `concepts/wiki-three-layers.md` — raw/wiki/schema 아키텍처 (명제 3).
  - `concepts/wiki-operations.md` — ingest/query/lint + index/log spine (명제 4·5·6).
- 과분할 회피: index↔log 차이·Memex·확장(qmd)은 별도 페이지 대신 위 페이지 안에 둠.

## 검증
- [x] raw 전문 읽음 (L1–88).
- [x] 핵심 명제 9개 추출, 각 raw 라인 인용.
- [x] 산출 페이지 설계 확정(소스 1 + 개념 3).
