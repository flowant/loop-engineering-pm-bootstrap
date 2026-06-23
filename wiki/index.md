# Wiki Index

> 이 위키의 **내용 카탈로그**(content-oriented). 모든 페이지를 카테고리별로 링크 +
> 한 줄 요약으로 모은다. 쿼리/recall 시 **여기를 먼저 읽고** 관련 페이지로 들어간다.
> 규약 정본은 루트 `../CLAUDE.md`(schema). 시간순 기록은 [[log]].
>
> 유지: 페이지를 새로 만들거나 의미가 바뀌면 이 index 를 갱신한다(누락 = lint 대상).

## Spine
- [[index]] — 이 파일. 위키 전체 내용 카탈로그.
- [[log]] — append-only 시간순 운영 로그(ingest·sprint·retro·lint).

## Activities — 단일 활동 타임라인 (`activities/`)
공통 + 모든 프로젝트 활동이 한 흐름. 파일명 `YYYY-MM-DD-HHMMSS-<slug>.md`.
- [[activities/2026-06-23-203734-bootstrap]] — 부트스트랩 셋업(1~3단계) 완료 기록.

## Skills (공통) — `skills/`
프로젝트 무관 공통 skill. `.claude/skills` 가 이 폴더를 가리킨다(심볼릭 링크).
- _(아직 없음 — skill 은 회고에서 "같은 작업 2회+ 무-skill" 일 때 lazy 생성)_

## Concepts (공통) — `concepts/`
- _(폴더 미생성 — lazy. 공통 개념 페이지가 처음 필요할 때 생성)_

## Sources (공통) — `sources/`
외부 자료 정리 페이지(원본은 루트 `../raw/`).
- _(폴더 미생성 — lazy. 정본 토대 소스는 [[sources]] 대신 현재 `../raw/llm-wiki-karpathy.md` 에 아카이브됨)_

## Projects — `projects/<project-id>/`
프로젝트별 격리 namespace.
- _(아직 없음 — 첫 sprint(4단계, 사용자 목표 수령 후)에서 첫 프로젝트 생성)_
