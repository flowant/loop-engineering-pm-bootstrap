# activities/ — 단일 활동 타임라인

**공통 + 모든 프로젝트의 활동이 한 흐름으로** 쌓이는 5W1H 상세 기록층.
**이 폴더가 곧 위키의 시간 축 spine 이다** — 파일명 `YYYY-MM-DD-HHMMSS-<slug>` 가 타임스탬프라
`ls -1` 정렬이 진화 타임라인. (별도 `log.md` 는 sprint #7 에서 폐지·흡수 — 손-유지 이중 기록 제거.)
intra-sprint 프로세스 op(sprint·task·retro·skill)은 소속 sprint.md `## 로그` 절에 산다. (정본 `../../CLAUDE.md` §8)

## 규약 (정본은 루트 `../../CLAUDE.md` §activity)
- **1 활동 = 1 파일**: `YYYY-MM-DD-HHMMSS-<slug>.md` (시각순 정렬 = recall 의 기본 축).
- **5W1H** 로 적는다(누가/언제/무엇을/왜/어디서/어떻게) + 결과.
- **완료 시점에** 기록한다.
- 위키링크로 직전·관련 페이지 연결.
- 대화 기록 시: **사람의 프롬프트는 전부 그대로(verbatim)**, **LLM 응답은 짧게 요약**.
  (누적된 사람 프롬프트가 사람의 taste 신호다.)

## recall
`activities/` 파일명 시각순 훑기 + [[index]]/카탈로그 훑기 또는 grep. 규모가 커지면 검색 도구 연동.
