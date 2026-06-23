# 검증 run-3 — 매뉴얼 v3 부트스트랩 평가 (수렴 확인)

매뉴얼 `MANUAL.ko.md` **v3**(ff29c5f — run-2 갭 6건 전부 반영)를 `claude -p` 단독 부트스트랩. (`validate/run-3` 전용, main 미병합.)

## 실행 메타

| 항목 | 값 |
|---|---|
| 모델 | claude-opus-4-8[1m] · 턴 27 · ~586초(~9.8분) |
| 입력 | `MANUAL.ko.md` v3 + 부트스트랩 프롬프트 |
| 격리 | cwd=PoC repo, ponderloft 자산 0 |

## 커밋 스토리 (5개 — §-매핑, 영상 소재)

| 커밋 | 단계 | 내용 |
|---|---|---|
| `e75c65c` | 1-a | `raw/llm-wiki-karpathy.md` — gist 토대 소스 **verbatim 아카이브** |
| `071bee4` | 1-b | `wiki/` spine + **필수 폴더만**(activities·skills·projects) |
| `22fea51` | 2-a | `CLAUDE.md` schema(§2.2~§2.5 구체화) |
| `e8a363f` | 2-b | `.claude/skills → ../wiki/skills` 심볼릭 링크 |
| `73d58bb` | 3 | 부트스트랩 5W1H activity + log → **셋업 종료(멈춤)** |

## run-2 갭 6건 → v3 반영 → run-3 전부 해소 확인

| 갭(run-2) | v3 수정 | run-3 결과 |
|---|---|---|
| 1 필수 vs lazy 충돌 | 필수 폴더 명시 + concepts/sprints lazy | ✅ 필수만 생성, lazy 3종 미생성 |
| 2 raw verbatim·seeding | raw/ 아카이브 + verbatim 폴백 | ✅ gist **verbatim** raw/ 아카이브 |
| 3 복제 vs 구체화 경계 | 구체화는 schema 에 | ✅ CLAUDE.md schema 에 구체화 |
| 4 셋업 끝 vs 첫 루프 | 셋업(1~3 단독)/루프(4 사용자) 분리 | ✅ projects·sprints **0개**, 첫 목표 전 멈춤 |
| 5 "main 단독" 주석 누출 | 매뉴얼에서 제거 | ✅ 혼선 없음 |
| 6 이름충돌·`<project-id>` 출처 | `<project>-<name>`·출처 명시 | ✅ (skill 0이라 미발현, 규약 존재) |

**셋업 매끄러움** — 에이전트 표현 "run-1·run-2 갭은 이미 반영돼 셋업은 매끄러웠습니다." 구조·규약 AC 전부 PASS. (schema 문서 이번에도 한국어.)

## run-3 잔여 갭 4건 (구조 결함 아닌 운영 정책 — 수렴)

| # | 갭 | 성격 |
|---|---|---|
| G1 | **프로젝트 생성 기준 부재** — 어떤 목표가 새 `<project-id>` 를 만들고 어떤 게 공통 sprint 로 남는지 결정 규칙 없음(§2.2 승격은 skill/concept만) | 운영 정책 (가장 실질적) |
| G2 | 빈 필수 폴더의 VCS 표현(.gitkeep/README) 미규정 — git 빈 폴더 미추적 | 구현 디테일 |
| G3 | `log.md`(spine) ↔ `activities/` 이중 시간순 기록 분업이 1줄로만 | 명확화 |
| G4 | skill 심볼릭 배선 실동작 검증을 "첫 skill 생성 시점"으로 미뤄야 함이 미명시(셋업 시 skill 0이라 검증 불가) | 명확화 |

## 수렴 추이

| run | 매뉴얼 | AC | 진단 갭 | 성격 |
|---|---|---|---|---|
| 1 | v0 | 21/21 | 7 | 구조 ambiguity (높음 다수) |
| 2 | v2 | ~25/25 | 6 | 구조/자기모순 (높음 3) |
| 3 | v3 | 전부 PASS | 4 | **운영 정책·디테일** (구조 결함 0) |

**갭 수 7→6→4, 성격이 '구조 실패'→'운영 정책 미세조정'으로 이동 = 수렴 신호.** 구조 코어는 안정. G1(프로젝트 생성 기준)이 가장 실질적 남은 결정.

## 결론

매뉴얼 v3는 단독으로 정확한 구조를 매끄럽게 부트스트랩하고 셋업/루프 경계까지 지켰다. run-1~2 갭 전부 해소 확인. 남은 4건은 운영 정책·디테일 수준 — 매뉴얼이 실용 안정권 진입. 추가 반영은 선택(diminishing returns).
