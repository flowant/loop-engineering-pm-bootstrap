# T5 — lint 스킬 dogfood (새 구조 첫 점검) + activity 5W1H

[[skills/lint]] 2번째 사용(#6 생성 후 첫 dogfood). 그 검증절·빠른 lint 한 줄을 **실제 실행**해 이 리팩터 점검.

## dogfood 점검 항목 (lint 검증절 + 이번 리팩터 특화)
- **끊긴 링크 0**: 빠른 lint 한 줄 → UNRESOLVED 0(특히 `⟦log⟧` dangling 0).
- **log.md 부재** 확인.
- **무손실 실측**: T1 매핑표 26 op 가 새 구조에서 추적 가능(7 activity + 6 sprint 폴더 grep).
- **빠른 스캔 대체 작동**: `ls -1d wiki/activities/*.md wiki/sprints/*/ | sort`.
- lint 7 차원 전수 + 깨끗/발견 정직 기록 + WIP(이 sprint 자기 도입) 분리.
- **dogfood 메타**: 검증절 #8(`grep log.md`)이 이번에 깨짐 = dogfood 가 스킬 자기 갭 표면화 → 정직 기록(T3 에서 #8 교체).

## activity
[[skills/lint]] 검증절이 log.md 참조라 dogfood 가 스킬을 고치게 함(만든 즉시 검증의 값, #6 placeholder 갭과 같은 류).
activity = `wiki/activities/<ts>-remove-log-absorb-timeline.md`(5W1H, 사람 프롬프트 verbatim).
