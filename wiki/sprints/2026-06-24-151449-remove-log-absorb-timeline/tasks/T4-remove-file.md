# T4 — log.md 파일 제거

`git rm wiki/log.md`. T2(schema)·T3(역참조) 완료 후 실행 → 삭제 순간 dangling 0.

## 검증
- `ls wiki/log.md` → 부재.
- `grep -rn '\[\[log' wiki/ CLAUDE.md` → 0.
- 빠른 시간순 스캔 대체 작동: `ls -1d wiki/activities/*.md wiki/sprints/*/ | sort | tail`.
