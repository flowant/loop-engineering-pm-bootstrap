# T3 — `⟦log⟧` 역참조 90 마이그레이션 (무-깨짐 의무)

전수: `grep -rn '\[\[log' wiki/ CLAUDE.md` = 90. 전략 = D6.

## LIVE(전방 운영) — repoint (손으로, 새 모델 지칭)
- `CLAUDE.md`(§2/§7 잔여) · `wiki/index.md`(5,11) · `wiki/concepts/wiki-operations.md` ·
  `wiki/activities/README.md`(4) · `wiki/sources/*.md` footer ×3 ·
  `wiki/skills/ingest-source/SKILL.md` · `wiki/skills/query-synthesize/SKILL.md` · `wiki/skills/lint/SKILL.md`.
- lint SKILL: `grep "^## \[" wiki/log.md`(빠른 lint 한 줄·검증절 #8) → 새 스캔/파싱으로 교체.

## 역사 기록 — de-link (`⟦log⟧`→`log` 평문, 결정론 sed)
- `wiki/sprints/**`(sprint.md + tasks/*) · `wiki/activities/*.md`(서술부). footer 순수 네비 `· 로그 ⟦log⟧`/`· ⟦log⟧` 는 제거.
- 근거: 역사 위조 금지(§10). "그때 log 에 append 했다"는 참 → 평문 유지, 죽은 링크만 제거.

## 검증 (무-깨짐 실측)
- `grep -rn '\[\[log' wiki/ CLAUDE.md` = **0**(log.md 삭제 후 dangling 0 보장).
- 빠른 lint 한 줄 UNRESOLVED 0.
