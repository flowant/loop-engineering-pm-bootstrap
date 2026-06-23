# 소스 정리: Karpathy — "LLM Wiki"

> 위키의 **합성 페이지**(ingest 산출물). 원본 보존본 = `../raw/karpathy-llm-wiki.md`(불변).
> 이 페이지는 그 소스를 우리 프로젝트 관점에서 **요약 + 구체화 결정**으로 정리한다.
> schema 정본(연산·형식 규칙) = repo 루트 `CLAUDE.md`. 운영 루프 델타 = `MANUAL.ko.md` §2.

- **원본 URL**: https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f
- **수집**: 2026-06-23 · ingest 로그 = [[log]]

## 한 줄 요지
RAG 대신, LLM 이 마크다운 위키를 **점진적으로 쌓고 유지**한다 — 상호참조가 그래프로 박힌 **지속·누적 산출물**.

## 3계층 (이 repo 매핑)
| gist 계층 | 정의 | 이 repo 위치 |
|---|---|---|
| Raw sources | LLM 이 읽되 안 고치는 불변 원본 | `raw/` |
| The wiki | LLM 생성·유지 마크다운 그래프 | `wiki/` (여기) |
| The schema | 구조·명명·워크플로 정의 | 루트 `CLAUDE.md` |

## 핵심 연산 (이 위키의 동사)
- **ingest**: 소스 1개 → 요약 페이지 + [[index]] 갱신 + 관련 페이지 수정 + [[log]] 추가.
- **query**: 관련 페이지 검색 → 인용과 함께 합성 → 좋은 답은 새 페이지로 환원(채팅에 흘리지 않음).
- **lint**: 모순·낡은 주장·고아 페이지·깨진 링크·빈틈 점검 → 위키 일관성 유지.

## 보조 spine
- **[[index]]** — 카테고리별 카탈로그(링크 + 한 줄 요약).
- **[[log]]** — append-only 시간순(ingest/query/lint…).

## 우리가 내린 구체화 결정 (gist 가 추상으로 둔 부분, §1 위임)
1. **위키링크**: `[[경로]]` = `wiki/` 루트 기준 슬래시 경로, `.md` 생략. 소속을 경로로 명시(§2.3).
2. **index 형식**: 카테고리 헤더 아래 `- [[경로]] — 한 줄 요약`.
3. **log 형식**: `## [YYYY-MM-DD HH:MM] <op> | <대상>` + 1~3줄, 최신을 아래에 append.
4. **폴더 매핑**: §2.1 (공통 `skills/concepts/sources/activities/sprints` + `projects/<id>/` namespace).
5. **카테고리 폴더 lazy 생성**: 비어 있을 카테고리는 미리 만들지 않음(§2.2).

## 이 방법론(Loop Engineering)이 gist 위에 더하는 것
gist = "지식을 위키로 누적". 그 위에 `MANUAL.ko.md` §2 가 **운영 루프(sprint)** 와
**공통+프로젝트 namespace 폴더 규칙** 을 델타로 얹는다 — 위키가 곧 워크스페이스의 기억이 되고,
매 루프(sprint)의 recall 이 이전 activity·회고·skill 을 끌어와 숙련도를 누적한다.

## 철학
"지식 베이스 유지의 고된 부분은 읽기·사고가 아니라 **bookkeeping**" — LLM 이 거의 공짜로 처리.
