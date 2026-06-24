# 3계층 아키텍처 — raw / wiki / schema

> 공통 concept · 출처 [[sources/llm-wiki-karpathy]] (raw L37–45) · 카탈로그 [[index]]
> hub=[[concepts/llm-maintained-wiki]] · 연산=[[concepts/wiki-operations]]

## 세 계층
1. **Raw sources** — 큐레이션된 원본 문서(글·논문·이미지·데이터). **불변**: LLM 은 읽되
   고치지 않는다. **source of truth.** (raw L41)
2. **The wiki** — LLM 이 생성한 markdown 디렉터리(요약·엔티티·개념·비교·overview·synthesis).
   **LLM 이 이 계층을 전적으로 소유** — 페이지 생성·갱신·교차참조·일관성 유지. 사람은 읽고,
   LLM 이 쓴다. (raw L43)
3. **The schema** — 위키 구조·규약·워크플로(ingest/query/lint)를 LLM 에게 알려주는 지침 문서
   (Claude Code 의 `CLAUDE.md`, Codex 의 `AGENTS.md`). **핵심 설정 파일** — 이것이 LLM 을
   범용 챗봇이 아닌 **규율 있는 위키 유지자**로 만든다. 사람·LLM 이 도메인에 맞게 공진화. (raw L45)

## 왜 분리하나
- raw 불변 → 출처 신뢰성·재현성(언제든 원본으로 되돌아가 검증).
- wiki 가변·LLM 소유 → 부기 비용을 LLM 에 위임, 사람은 읽기만.
- schema 분리 → 규율(규약)이 데이터(위키)·소스(raw)와 독립적으로 버전·진화.

## 이 레포에서의 인스턴스화
- **raw** → `raw/` (예: `raw/llm-wiki-karpathy.md`, 불변 아카이브).
- **wiki** → `wiki/` (spine `index`·`log`, `activities/`·`skills/`·`concepts/`·`sources/`·
  `sprints/`·`projects/`).
- **schema** → 루트 `CLAUDE.md`(구체 규약) + `MANUAL.ko.md`(방법론 정본). 규약↔본문 충돌 시
  본문 우선. (CLAUDE.md §0)
- Loop Engineering 델타: gist 의 추상 3계층 위에 **sprint 운영 루프 + 공통/프로젝트 namespace**
  폴더 규칙을 더함.

## 교차출처 강화 — [[concepts/effective-agents]] (sprint #2, **강화**, 모순 없음)
[[sources/building-effective-agents-anthropic]]의 에이전트 **3원칙**이 schema 계층의 존재 이유를
외부에서 떠받친다:
- **③ 잘 문서화된 ACI ↔ schema**: 잘 문서화된 ACI(툴 인터페이스)가 에이전트를 신뢰가능하게
  만드는 것 = **schema(`CLAUDE.md`)가 LLM 을 "범용 챗봇"이 아닌 규율 있는 위키 유지자로** 만드는
  것(위 3번). schema 가 곧 *위키 유지 작업의 ACI* 다.
- **② Transparency ↔ wiki 계층의 가시성**: "에이전트의 계획 단계를 명시적으로 보여줌" =
  의미 단계마다 git commit·sprint 로그·activity 로 계획·진척을 남기는 이 레포의 narration 규율.
- **① Simplicity ↔ 계층 분리**: raw/wiki/schema 를 굳이 가르는 것도 단순성의 한 형태(불변·가변·
  규율을 섞지 않음). 모순 없음 — 같은 설계 가치를 다른 층위에서 표현.

## 관련
[[concepts/llm-maintained-wiki]] · [[concepts/wiki-operations]] · [[concepts/effective-agents]] ·
[[concepts/loop-engineering-as-autonomous-agent]] · [[sources/llm-wiki-karpathy]] · [[sources/building-effective-agents-anthropic]]
