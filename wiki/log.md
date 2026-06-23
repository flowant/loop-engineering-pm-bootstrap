# Wiki Log

> Append-only 시간순 운영 로그. 한 줄 prefix 규약: `## [YYYY-MM-DD HH:MM KST] <op> | <요약>`
> `<op>` ∈ {bootstrap, ingest, sprint, task, retro, lint, skill}.
> 빠른 조회: `grep "^## \[" log.md | tail -5`. 내용 카탈로그는 [[index]].

## [2026-06-23 20:37 KST] bootstrap | wiki spine + 필수 폴더 생성
3계층(raw/wiki/schema) 중 wiki/ 계층 초기화. spine(index·log) 작성,
필수 폴더 activities/·skills/·projects/ 생성(README 로 규약 명시).
concepts/·sources/·sprints/ 는 lazy 라 미생성. 정본 토대 소스는
`../raw/llm-wiki-karpathy.md` 에 verbatim 아카이브됨(직전 단계).

## [2026-06-23 20:41 KST] bootstrap | 셋업(1~3단계) 완료
schema(`../CLAUDE.md`) 작성 + skill 발견 심볼릭 링크(.claude/skills → wiki/skills) +
부트스트랩 5W1H 기록([[activities/2026-06-23-203734-bootstrap]]). 매뉴얼 §3 셋업 종료.
프로젝트·sprint 0개(첫 루프=4단계는 사용자 첫 목표 후). 다음: 사용자에게 첫 목표 질의.
