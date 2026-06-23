# 위키 로그 (log)

> **append-only 시간순 기록.** ingest·query·lint·activity·sprint·retro·skill 등 위키에 일어난 일을
> 한 줄 헤더로 누적한다. 일반 도구로 파싱 가능하도록 형식 고정:
>
> `## [YYYY-MM-DD HH:MM] <op> | <대상>` + 1~3줄 본문(무엇을·관련 페이지 링크).
> `<op>` ∈ {bootstrap, ingest, query, lint, activity, sprint, retro, skill}. 최신 항목을 **아래에** 덧붙인다.

---

## [2026-06-23 20:03] bootstrap | 위키 spine 생성
[[index]] · log 생성. raw/wiki/schema 3계층 중 wiki Layer 개시. 토대 소스는 ../raw/karpathy-llm-wiki.md.

## [2026-06-23 20:03] ingest | Karpathy "LLM Wiki" (방법론 토대)
source ../raw/karpathy-llm-wiki.md → [[sources/karpathy-llm-wiki]] 작성, [[index]] sources 절 갱신.
이 ingest 가 위키의 index/log/위키링크 규약을 실제 소스 위에서 처음 시연.

## [2026-06-23 20:03] bootstrap | §2 폴더 토대 (skills/ + projects/)
[[skills/README]]·[[projects/README]] 생성으로 공통 skill 위치(심볼릭 링크 대상)와 프로젝트 namespace
토대를 마련. concepts/·sprints/ 는 lazy(§2.2) 미생성. [[index]] 갱신.

## [2026-06-23 20:09] bootstrap | skill 발견 심볼릭 링크
.claude/skills → ../wiki/skills (상대 경로) 연결. Claude Code 가 wiki/skills/<name>/SKILL.md 를 바로
invoke. 해석·git mode(120000) 검증 통과. 규약 정본 = CLAUDE.md §5 / MANUAL §2.4.

## [2026-06-23 20:10] activity | 부트스트랩 완료 기록 (5W1H)
[[activities/2026-06-23-200319-bootstrap]] 작성 — 사람 프롬프트 verbatim + 산출물 + lazy 미생성 명세.
부트스트랩(pre-loop) 종료. 다음은 §3.4 첫 sprint(사용자와 목표 수립). [[index]] activities 절 갱신.
