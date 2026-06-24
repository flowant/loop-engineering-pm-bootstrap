# T2 — schema 갱신 (CLAUDE.md + wiki-operations concept)

log.md 제거를 schema 에 반영. **이 sprint 는 schema 수정 권한 有**(목적이 곧 schema 변경).

## CLAUDE.md
- §0/§1: 디렉터리 맵에서 `log.md` 제거. 부트스트랩 필수 폴더 목록에서 log 제거(spine = index + activities 타임라인).
- §2: 위키링크 예시에서 `⟦log⟧` 제거.
- §7: ingest/lint 의 "⟦log⟧ 에 한 줄" → activity/sprint.md 기록으로 repoint.
- §8: **log.md 항목 제거**. activities = 단일 시간순 타임라인 정의 + **활동 경계 절 신설**(D2: 헤드라인→activity, 프로세스→sprint.md).
  op 어휘집 재배치 + `query`·`refactor` 추가(F1 닫음).
- §9 recall: `grep log.md` → `ls -1d wiki/activities/*.md wiki/sprints/*/ | sort`(D3).

## concepts/wiki-operations.md
- "Navigation spine — index vs log" → index + activities-timeline 로 재정의(log 제거).
- op `<op>` 집합에 `query` 누락(F1) 정합 + `refactor` 추가. log.md prose 갱신.

## 검증
- `grep -n 'log.md' CLAUDE.md wiki/concepts/wiki-operations.md` → 잔존이 "제거됨" 설명 맥락만(살아있는 규약 아님).
