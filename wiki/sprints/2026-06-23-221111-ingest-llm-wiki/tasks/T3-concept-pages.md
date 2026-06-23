# T3 — concept 페이지 작성

부모: [[sprints/2026-06-23-221111-ingest-llm-wiki/sprint]] · 입력: [[sprints/2026-06-23-221111-ingest-llm-wiki/tasks/T1-read-extract]]

## 할 일
`wiki/concepts/` (lazy → 첫 생성) 에 distinct 개념 3개:
- `concepts/llm-maintained-wiki.md` — 핵심 idea/synthesis (hub).
- `concepts/wiki-three-layers.md` — raw/wiki/schema 아키텍처.
- `concepts/wiki-operations.md` — ingest/query/lint + index/log.
서로 cross-link, source 페이지로 back-link. 명제마다 raw 인용.

## 검증 (PASS 조건)
- [ ] 3개 페이지 모두 생성, 각자 [[sources/llm-wiki-karpathy]] back-link.
- [ ] 상호 cross-link 존재(orphan 0 — lint 선제 통과).
- [ ] 각 페이지가 raw 라인 인용으로 출처 추적 가능.
- [ ] 이 레포 적용 메모(이 gist 가 CLAUDE.md/MANUAL 로 어떻게 구체화됐는지) 포함.
