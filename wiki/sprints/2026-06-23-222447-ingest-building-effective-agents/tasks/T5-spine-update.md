# T5 — spine 갱신 (index + log) + 선제 lint

부모: [[sprints/2026-06-23-222447-ingest-building-effective-agents/sprint]]

## 할 일
- [[index]]: Concepts 에 effective-agents, Sources 에 building-effective-agents-anthropic,
  Sprints 에 sprint #2 추가(한 줄 요약). cross-update 로 의미가 바뀐 기존 concept 요약도 점검.
- [[log]]: `## [2026-06-23 HH:MM KST] ingest | "Building Effective Agents" (Anthropic) → ...` append.
- 선제 lint: 신규/갱신 위키링크 전부 resolve, 신규 페이지 inbound ≥1(orphan 0), log prefix grep 파싱 OK.

## 검증 (PASS 조건)
- [ ] index 에 신규 source/concept + sprint #2 등록.
- [ ] log 에 ingest 이벤트 1줄(prefix 규약 준수).
- [ ] `grep -o "\[\[[^]]*\]\]"` 전수 → raw/·README placeholder 외 전부 resolve.
