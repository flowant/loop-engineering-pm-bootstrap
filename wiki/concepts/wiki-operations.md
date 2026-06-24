# 위키 연산 — ingest / query / lint (+ index 내용축 · activities 시간축 spine)

> 공통 concept · 출처 [[sources/llm-wiki-karpathy]] (raw L47–61) · 카탈로그 [[index]]
> hub=[[concepts/llm-maintained-wiki]] · 아키텍처=[[concepts/wiki-three-layers]]

## 3 연산
- **Ingest** (raw L49): raw 에 소스 투입 → LLM 이 읽고 → 핵심 takeaway 논의 → 위키에 요약
  페이지 작성 → [[index]] 갱신 → 관련 엔티티·개념 페이지 갱신 → activities 타임라인에 기록. **한
  소스가 10–15 페이지를 건드릴 수 있다.** 한 개씩 감독하며 하거나 batch 가능(취향).
- **Query** (raw L51): 위키에 질문 → 관련 페이지 검색·읽기 → **인용과 함께 synthesis**. 답은
  md 페이지·비교표·슬라이드(Marp)·차트 등 다양. **핵심: 좋은 답은 채팅에 버리지 말고 위키에
  새 페이지로 되먹인다** → 탐색도 ingest 처럼 compounding.
- **Lint** (raw L53): 주기적 health-check. 점검 = 페이지 간 **모순**·**낡은 주장**(새 소스가
  덮어쓴)·**orphan**(들어오는 링크 0)·**누락 교차참조**·**페이지 없는 핵심 개념**·웹서치로
  메울 **data gap**. 새 질문·새 소스 후보 제안에도 강함.

## 운영 루프 (이 3 연산이 도는 sprint 루프) — flowchart
3 연산(ingest/query/lint)·build 는 모두 **sprint 운영 루프**(정본 `CLAUDE.md` §6) 안에서 돈다. 루프가
도는 이유 = 다음 sprint 의 **recall** 이 이전 activity·회고·skill 을 끌어와 매 루프 숙련도가 누적되는
것(compounding). 아래 다이어그램이 그 루프다(이 위키 첫 mermaid 샘플 — m1 대시보드 뷰어의 hand-rolled SVG
렌더 시연용; flowchart 만 SVG, 그 외 타입은 코드블록 fallback):

```mermaid
graph TD
  S[sprint 생성] --> P[계획 + recall]
  P --> E(실행: task 처리)
  E --> A[기록: activity 5W1H]
  A --> R{회고: 목표 달성?}
  R -->|예| K((진화: skill))
  R -->|아니오| E
  K -->|다음 루프 recall| P
```

## Navigation spine — 내용 축(index) vs 시간 축(activities 타임라인)
두 길잡이가 위키 성장 시 방향을 준다(목적이 다름). (raw L57–61)
- **index.md** = **내용 지향**. 모든 페이지를 링크+한 줄 요약(+선택 메타)으로 카탈로그화,
  카테고리별 정리. **매 ingest 마다 갱신**. 쿼리 시 **먼저 읽고** 페이지로 drill-in.
  ~100 소스/수백 페이지 규모까지 embedding RAG 없이 잘 작동. (raw L59)
- **시간 축** = **시간 지향**. gist 원안(raw L61)은 별도 `log.md`(append-only, prefix
  `## [2026-04-02] ingest | Article Title`, `grep "^## \[" log.md | tail -5`)를 제안했다. **이 레포는
  sprint #7([[sprints/2026-06-24-151449-remove-log-absorb-timeline/sprint]])에서 log.md 를 폐지**하고
  그 시간축 기능을 **`activities/` 타임라인**으로 흡수했다 — 파일명 `YYYY-MM-DD-HHMMSS-<slug>` 자체가
  타임스탬프라 `ls -1d wiki/activities/*.md wiki/sprints/*/ | sort` 가 진화 타임라인이 된다(손-유지
  별도 로그 파일 없음 = 이중 기록 제거). intra-sprint 프로세스 op 는 sprint.md `## 로그` 절. (정본 schema `CLAUDE.md` §8)

## 확장 (raw L63–65)
규모가 커지면 위키 검색엔진. [qmd](https://github.com/tobi/qmd) = 로컬 BM25/vector + LLM
재랭크, CLI(shell out)+MCP(native tool). 더 단순한 자작 스크립트도 가능. **소규모는 index 로 충분.**

## 이 레포에서의 인스턴스화
- 연산 규약 정본: `CLAUDE.md` §7(ingest/query/lint). spine: `wiki/index.md`(내용 축)·`wiki/activities/`(시간 축, log.md 대체 — §7).
- **op 어휘집** = {bootstrap, ingest, query, lint, refactor, sprint, task, retro, skill} (gist 의 3 연산
  ingest/query/lint 를 Loop Engineering sprint 루프로 확장 + 구조변경 `refactor`). sprint.md `## 로그` 절·retro 가 이 어휘로 태그.
  (sprint #7 에서 `query` 누락 정합[기존 갭 F1] + log.md 폐지에 따라 `refactor` 추가.)
- **이 페이지 자체가 ingest 연산의 산출물** — gist 를 §7 ingest 워크플로대로 합성한 것
  ([[sprints/2026-06-23-221111-ingest-llm-wiki/sprint]]).

## 교차출처 강화 — [[concepts/effective-agents]] (sprint #2, **강화**, 모순 없음)
[[sources/building-effective-agents-anthropic]]의 에이전트 패턴이 ingest 연산의 **규모화 방법**에
외부 근거를 준다:
- **ingest 의 fanout**: gist 는 "1소스가 10–15페이지를 건드린다"고만 하고 *어떻게 규모를
  감당하나*는 비움. Anthropic 의 **orchestrator-workers**(중앙 LLM 이 분해·위임·종합) +
  **parallelization/sectioning**(독립 하위작업 병렬)이 그 빈칸을 채운다 = `MANUAL §6-1` "분량이
  크면 에이전트 팀(병렬 fanout)으로 분담, 본체는 경로·짧은 상태만 회수". 큰 소스 ingest 의 실행
  설계로 직접 매핑.
- **단순성 우선**: 단, sprint #1·#2 는 둘 다 소스가 작아 *단일 1M 컨텍스트로 충분, fanout 불필요*
  로 판단 — "복잡도는 단순 해법이 부족할 때만"(raw §2) 원칙대로 과잉설계를 피함(정직 메모: fanout
  은 아직 미사용, 규모 커질 때의 예비 설계).

## 교차출처 — [[concepts/agent-components]] (sprint #3, **강화(가벼움)**, 모순 없음)
3번째 소스 [[sources/llm-powered-autonomous-agents]](Lilian Weng)가 위 "확장(qmd)" 절의 **스케일링 검색에
정식 어휘**를 준다:
- 위키가 ~100 소스/수백 페이지를 넘어 검색엔진(qmd: BM25/vector+rerank)이 필요해질 때, 그 vector 검색의
  실체 = Weng 이 정리한 **MIPS(Maximum Inner Product Search)의 ANN**: LSH·ANNOY·HNSW·FAISS·ScaNN(raw §2).
  즉 "위키 검색엔진" 스케일링은 Weng 의 *agent long-term memory 검색* 과 **같은 retrieval 문제**다.
- 단, 현재 이 위키(소스 3·페이지 ~10)는 [[index]] 카탈로그로 충분 — vector 검색은 **아직 불필요**(정직 메모,
  gist·Weng 둘 다 "소규모는 단순 검색으로 족하다"). 상세는 [[concepts/agent-components]] memory 절.

## 교차참조 — query 산출물 ([[concepts/loop-engineering-as-autonomous-agent]] #4 · [[concepts/honesty-invariant]] #5)
**query 연산**(이 페이지가 정의한 ingest/query/lint 3 연산 중 하나)이 두 번 시연됐다 — 둘 다 "좋은 답을
채팅에 버리지 말고 위키에 되먹인다"(이 페이지 query 절)를 실천:
- **query #4** → [[concepts/loop-engineering-as-autonomous-agent]] (방법론 구조 ↔ Weng 3컴포넌트, 첫 시연).
- **query #5** → [[concepts/honesty-invariant]] (§10 정직 불변식 ↔ 에이전트 설계 인식론, 다른 축). **2회차라
  §6-5 트리거 충족** → query 절차가 [[skills/query-synthesize]] 로 정형화됐다(ingest 가 2회차에 [[skills/ingest-source]]
  로 태어난 것과 대칭). query 도 ingest 처럼 compounding 함을 위키 안에서 두 번 입증.

## 관련
[[concepts/llm-maintained-wiki]] · [[concepts/wiki-three-layers]] · [[concepts/effective-agents]] ·
[[concepts/agent-components]] · [[concepts/loop-engineering-as-autonomous-agent]] · [[concepts/honesty-invariant]] ·
[[skills/query-synthesize]] · [[skills/ingest-source]] · [[sources/llm-wiki-karpathy]] ·
[[sources/building-effective-agents-anthropic]] · [[sources/llm-powered-autonomous-agents]]
