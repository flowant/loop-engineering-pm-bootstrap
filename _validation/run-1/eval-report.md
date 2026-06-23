# 검증 run-1 — Loop Engineering 매뉴얼 부트스트랩 평가

매뉴얼(`MANUAL.ko.md` v0)을 `claude -p` 헤드리스에 단독으로 먹여 빈 repo 를 부트스트랩한 결과 평가.
(이 브랜치 `validate/run-1` 전용 — main 병합 안 함. main 은 매뉴얼 단독.)

## 실행 메타

| 항목 | 값 |
|---|---|
| 모델 | claude-opus-4-8[1m] |
| 턴 수 | 37 |
| 소요 | ~545초 (약 9분) |
| 입력 | `MANUAL.ko.md` + 부트스트랩 프롬프트(`_validation/run-1/bootstrap-prompt.txt`) |
| 도구 | Write·Bash·WebFetch (Karpathy gist 직접 fetch) |
| 격리 | cwd=외부 repo → ponderloft CLAUDE.md·skill 미로드 (단독 능력 측정) |

## 부트스트랩 커밋 스토리 (단계별 — 영상 narration 소재)

| 커밋 | 단계 | 내용 |
|---|---|---|
| `deeb43c` | 1단계 | LLM 위키 구조 (Karpathy gist WebFetch → raw/wiki/schema 3계층 + spine index.md·log.md) |
| `c8262da` | 2단계 | 운영 루프 층 (activities/·sprints/·skills/ + CLAUDE.md §6–8 + `.claude/skills` 심볼릭 링크) |
| `9f6e69d` | 3단계 | 부트스트랩 activity (5W1H, 사람 프롬프트 verbatim) |
| `81cde66` | 4단계 | 첫 sprint 스캐폴드 (Plan 단계, recall로 직전 activity 연결, 목표는 사용자 대기) |

## 인수 체크리스트 결과 — 21/21 PASS

구조(dir/symlink/activity) 7 + 규약(CLAUDE.md grep, 한·영 양쪽) 14 = **전부 통과**.
모든 매뉴얼 규약(루프 5단계·1M task 분할·에이전트 팀/워크플로·activity 5W1H·verbatim·sprint scope-driven·skill 검증절·심볼릭 링크·회고 종합평가·반복 2회+→skill·invariant·정직·sprint=루프·누적 숙련)이 충실히 이식됨.

**관찰**: 에이전트가 schema 문서(`CLAUDE.md`)를 **영어로** 작성 — Karpathy gist 가 영어라 일관. 매뉴얼(한국어) 규약을 영어로 정확히 옮김(누락 0). → 매뉴얼이 schema 언어를 지정할지(KO 강제) 영어 허용할지는 선택 사항(기능엔 문제 없음).

## 에이전트가 진단한 매뉴얼 갭 7건 (→ 매뉴얼 개선 후보)

| # | 갭 | 심각도 | 제안 수정 |
|---|---|---|---|
| 1 | "링크 문서를 **그대로** 만들어라" 불가 — gist 가 의도적 추상(트리·포맷 미지정)이라 임의 구체화 필요 | 높음 | "있는 그대로" → "그 패턴/3계층 정신에 맞춰 **구체화**한다"로 완화 |
| 2 | 위키 페이지·spine 파일 위치(루트 vs `wiki/`) 미지정 | 중 | "repo 루트 = 위키 루트, 지식 페이지는 위키 규약대로" 1줄 명시 |
| 3 | gist `log.md` 와 매뉴얼 `activities/` 관계 불명확(둘 다 이벤트 기록) | 중 | "log=한 줄 이벤트 / activities=5W1H 상세, 교차 링크" 1줄 |
| 4 | "항상 sprint 먼저"(§2.2) vs 부트스트랩 순서(§3 sprint=4단계) 충돌 — 부트스트랩 자체는 sprint 밖 | 높음 | 부트스트랩=1회성 pre-loop(셋업), activity 로만 기록; "sprint 먼저"는 부트스트랩 이후 실제 작업에 적용 — 명시 |
| 5 | §3-4 "사용자와 계획" vs 자동 부트스트랩 긴장 — 첫 sprint 목표 미정 | 낮음(에이전트가 정직히 Plan 대기 = 의도대로 작동) | 첫 목표는 사용자에게 묻고 날조 금지 — 이미 동작, 1줄 확인만 |
| 6 | recall **구현**(어떻게 과거 activity 검색) 미지정 | 중 | "recall = 시각순 파일명 + index/log 훑기 또는 grep; 규모 크면 검색 도구" 1줄 |
| 7 | 심볼릭 링크 이식성(Windows/`core.symlinks=false`) | 낮음 | "심볼릭 링크 불가 환경은 툴 설정으로 대체" 1줄 caveat(선택) |

## 결론

**매뉴얼은 사용 가능하다** — 단독으로 정확한 위키+루프 구조를 부트스트랩했고, 첫 sprint 가 직전 activity 를 recall 로 물어 compounding 이 1바퀴째부터 작동. 갭 7건은 모두 *실패*가 아니라 *under-spec*(에이전트가 합리적 판단으로 메움). 높은 심각도(1·4)부터 매뉴얼에 반영 권장 → run-2 재검증.
