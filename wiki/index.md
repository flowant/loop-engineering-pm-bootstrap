# 위키 인덱스 (index)

> 이 위키의 **카테고리별 카탈로그**. 항목 = `[[경로]] — 한 줄 요약`. 새 페이지를 만들거나
> ingest 할 때마다 여기를 갱신한다(gist 의 index.md 규약). 시간순 흐름은 [[log]] 참조.
>
> **위키링크 규약**: `[[경로]]` 는 `wiki/` 루트 기준 슬래시 경로, 확장자 `.md` 생략.
> 예) 공통 skill = `[[skills/<name>]]`, 프로젝트 skill = `[[projects/<proj>/skills/<name>]]`,
> 소스 = `[[sources/<name>]]`. `raw/` 는 위키 그래프 밖이므로 본문에 평문 경로(`../raw/...`)로 가리킨다.
>
> **카테고리 폴더는 필요해질 때 생성한다(§2.2)** — 아래 "(아직 없음)" 항목은 누락이 아니라 의도된 미생성.

## sources/ — 외부 자료 정리
- [[sources/karpathy-llm-wiki]] — 이 방법론의 토대: LLM 이 유지하는 누적 위키(raw/wiki/schema 3계층, ingest/query/lint, `[[위키링크]]`).

## concepts/ — 공통 개념
_(아직 없음 — 필요해질 때 생성, §2.2)_

## skills/ — 공통 skill (프로젝트 무관)
- [[skills/README]] — 공통/프로젝트 skill 규약, 심볼릭 링크 노출, SKILL.md 검증절.
- _(실제 skill 아직 없음 — 회고에서 같은 작업 2회+ 발견 시 생성, §2.5)_

## activities/ — 활동 타임라인 (공통 + 프로젝트 단일 흐름)
- [[activities/2026-06-23-200319-bootstrap]] — 워크스페이스 부트스트랩 완료(위키 3계층·§2 폴더·skill 심볼릭 링크).

## sprints/ — 공통 sprint
_(아직 없음 — 첫 sprint 는 부트스트랩 이후 사용자와 함께 개시, §3.4)_

## projects/ — 프로젝트별 namespace
- [[projects/README]] — namespace 생성 템플릿, 격리/cross-link/승격 규칙.
- _(합류한 프로젝트 아직 없음 — 첫 프로젝트는 §3.4 첫 sprint 에서 정의)_
