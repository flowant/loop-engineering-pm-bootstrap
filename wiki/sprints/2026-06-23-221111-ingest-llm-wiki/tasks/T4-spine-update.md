# T4 — spine 갱신 (index + log)

부모: [[sprints/2026-06-23-221111-ingest-llm-wiki/sprint]]

## 할 일
- [[index]]: Concepts·Sources 섹션을 `_(없음)_` → 실제 링크+한 줄 요약으로 교체.
- [[log]]: `ingest` 이벤트 한 줄 append (`## [YYYY-MM-DD HH:MM KST] ingest | ...`).

## 검증 (PASS 조건)
- [ ] index 에서 신규 5페이지(source 1 + concept 3 + 후속 activity) 도달 가능.
- [ ] log 에 ingest 항목 추가, prefix 규약 준수(`grep "^## \[" ... | tail` 파싱 가능).
