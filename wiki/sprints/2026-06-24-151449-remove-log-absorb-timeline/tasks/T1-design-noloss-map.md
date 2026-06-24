# T1 — 설계 확정 + 무손실 매핑표 (log 26 op → 새 구조 anchor)

설계 D1~D6 은 [[sprints/2026-06-24-151449-remove-log-absorb-timeline/sprint]] 참조. 여기엔 **무손실 입증의 핵심**인
26 op → anchor 매핑표(D4)를 박제한다. log.md 삭제 후 이 표의 모든 op 가 우측 anchor 로 시간순 추적 가능해야 함.

## 26 op → 13 anchor 매핑 (삭제 전 log.md 기준)
| # | 시각(KST) | op | 삭제 후 추적처(anchor) |
|---|---|---|---|
| 1 | 06-23 20:37 | bootstrap | [[activities/2026-06-23-203734-bootstrap]] + git |
| 2 | 06-23 20:41 | bootstrap | 〃 (셋업 완료) |
| 3 | 06-23 22:11 | sprint #1 | `sprints/2026-06-23-221111-ingest-llm-wiki/` (폴더 ts) |
| 4 | 06-23 22:13 | ingest | [[activities/2026-06-23-221733-ingest-llm-wiki]] |
| 5 | 06-23 22:17 | task | #1 sprint.md/tasks |
| 6 | 06-23 22:18 | retro | #1 sprint.md 결과·회고 |
| 7 | 06-23 22:24 | sprint #2 | `sprints/2026-06-23-222447-ingest-building-effective-agents/` |
| 8 | 06-23 22:30 | ingest | [[activities/2026-06-23-223559-ingest-building-effective-agents]] |
| 9 | 06-23 22:38 | retro | #2 sprint.md |
| 10 | 06-23 22:40 | skill | #2 sprint.md + `skills/ingest-source/SKILL.md` |
| 11 | 06-23 22:49 | sprint #3 | `sprints/2026-06-23-224945-ingest-autonomous-agents/` |
| 12 | 06-23 23:01 | ingest | [[activities/2026-06-23-230026-ingest-autonomous-agents]] |
| 13 | 06-23 23:05 | retro | #3 sprint.md |
| 14 | 06-23 23:08 | skill | #3 sprint.md + SKILL.md (v2 fix) |
| 15 | 06-24 10:22 | sprint #4 | `sprints/2026-06-24-102247-query-self-application/` |
| 16 | 06-24 10:31 | query | [[activities/2026-06-24-104200-query-self-application]] |
| 17 | 06-24 10:48 | retro | #4 sprint.md |
| 18 | 06-24 10:47 | sprint #5 | `sprints/2026-06-24-104711-query-honesty-invariant/` |
| 19 | 06-24 10:55 | query | [[activities/2026-06-24-110200-query-honesty-invariant]] |
| 20 | 06-24 11:08 | skill | #5 sprint.md + `skills/query-synthesize/SKILL.md` |
| 21 | 06-24 11:14 | retro | #5 sprint.md |
| 22 | 06-24 14:48 | sprint #6 | `sprints/2026-06-24-144822-lint-skill/` |
| 23 | 06-24 14:52 | lint | [[activities/2026-06-24-145909-lint-skill]] (+ tasks/T1-lint-run) |
| 24 | 06-24 15:02 | skill | #6 sprint.md + `skills/lint/SKILL.md` |
| 25 | 06-24 14:59 | task | #6 sprint.md/tasks (activity+spine) |
| 26 | 06-24 15:10 | retro | #6 sprint.md |

**collapse**: 26 op → 7 activity + 6 sprint 폴더(+ 3 SKILL.md). 굵은 ls 가 13 anchor 를 시간순 노출,
sprint.md drill-in 이 intra-sprint op(retro/skill/task) 복원 → **26 전부 추적 가능 = 무손실(추적성 기준)**.
잃는 것 = intra-sprint op 의 분-단위 timestamp 단일 질의(D5②). T5 에서 grep 실측.
