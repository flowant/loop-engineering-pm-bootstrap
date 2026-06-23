# 검증 run-2 — 매뉴얼 v2 부트스트랩 평가

매뉴얼 `MANUAL.ko.md` **v2**(db47afe — run-1 갭 반영 + 공통/프로젝트 폴더 구조 + projects 용어)를 `claude -p` 단독으로 부트스트랩한 결과. (`validate/run-2` 전용, main 미병합.)

## 실행 메타

| 항목 | 값 |
|---|---|
| 모델 | claude-opus-4-8[1m] |
| 턴 수 | 34 |
| 소요 | ~752초 (약 12.5분) |
| 입력 | `MANUAL.ko.md` v2 + 부트스트랩 프롬프트 |
| 격리 | cwd=PoC repo, mcp_servers=[], ponderloft 자산 0 |

## 부트스트랩 커밋 스토리 (6개 — §-번호 매핑, 영상 narration 소재)

| 커밋 | 매핑 | 내용 |
|---|---|---|
| `ab3c814` | §1-Layer1 | raw/ 불변 원본 계층 (토대 소스 아카이브) |
| `267b826` | §1-Layer2 | wiki/ spine(index·log) + 첫 ingest |
| `be65592` | §1-Layer3 + §3.2 | CLAUDE.md schema (§2.2~§2.5 규약 정본화) |
| `7aff3c4` | §2.1 + §3.2 | 공통 `skills/` + 프로젝트 namespace `projects/` 토대 |
| `aa20eb6` | §2.4 + §3.2 | skill 발견 심볼릭 링크 `.claude/skills → wiki/skills` |
| `bfaee1e` | §3.3 | 부트스트랩 5W1H activity (pre-loop 종료) |

## 인수 체크리스트 — 사실상 25/25 PASS

- **구조 8/8**: schema 파일 · `wiki/` 트리+spine · `wiki/activities/` · `wiki/skills/` · 심볼릭 링크(`.claude/skills→wiki/skills`) · `wiki/projects/` · `raw/` · 첫 activity.
- **규약 16/16** (CLAUDE.md grep): activity(5W1H·recall·verbatim·index/grep) · sprint(scope-driven·checkpoint) · skill 검증절 · 루프 5단계 · 1M 분할 · 에이전트 팀/워크플로 · invariant · retro 종합평가 · 반복2회+→skill · 정직 · sprint=루프·숙련 · pre-loop · 공통 승격 · projects namespace+cross-project 격리.
- **AC10**(방법론 명시) = 매뉴얼 기준 PASS(제목+인트로 2회). (grep 시 schema 파일 대상 오타였음.)
- **lazy 정상**: `wiki/sprints`·`wiki/concepts` **미생성** — §2.2 "필요할 때 만든다"를 정직히 지킴(deferred, 실패 아님).

**v1/v2 갭수정 검증됨**: "그대로" 대신 **구체화** 수행 / 부트스트랩=**pre-loop**로 처리 / 첫 sprint는 **목표 없어 정직히 정지** / 전부 `wiki/` 하부 + `projects/` namespace + `raw/` 루트 + skills→wiki 심볼릭 링크. run-1 7갭 중 다수 해소.
**관찰**: schema 문서(CLAUDE.md)를 이번엔 **한국어**로 작성(run-1은 영어) — 매뉴얼이 schema 언어를 강제 안 해 변동. 기능 문제 없음.

## 새로 진단된 갭 6건 (v2 잔여 — 다음 round 후보)

| # | 갭 | 심각도 | 제안 수정 |
|---|---|---|---|
| 1 | **§3.2 "§2.1 폴더 생성" ↔ §2.2 "lazy(미리 안 만듦)" 직접 충돌** — 부트스트랩 필수 폴더 vs lazy 구분 없음 | **높음** | "부트스트랩 필수 = {wiki spine·activities·skills(심볼릭 대상)·projects 토대·raw}, 나머지(concepts·sprints) lazy" 한 줄 |
| 2 | **raw/ verbatim 불가 + raw seeding 지시 부재** — gist WebFetch=요약만, §1은 "읽으라"만(아카이브 지시 없음) | **높음** | "정본 verbatim 불가 시 요약+URL 스텁(비-verbatim 명시); 부트스트랩의 raw/ seeding 여부" 명시 |
| 4 | **부트스트랩 끝(step3) vs 첫 루프(step4) 경계 모호** — step4는 사용자 목표 필요(단독 부트스트랩과 충돌) | **높음** | "셋업(1~3, 에이전트 단독) ↔ 첫 루프 개시(4, 사용자 필요)"를 §3에서 명시 분리 |
| 3 | "복제 금지 ↔ 구체화 위임 ↔ §3.2 기재" 경계 불명확 | 중 | "schema 파일(CLAUDE.md/AGENTS.md)이 구체화를 담는 정당한 자리" 한 줄 |
| 5 | 산출물 브랜치/머지 모델 부재 — 매뉴얼의 "(main 브랜치 단독)" 주석이 혼선 유발 | 중 | **이 주석은 *이 실험*의 git 모델이지 방법론 일부가 아님 → 매뉴얼에서 제거 검토** |
| 6 | 평탄화 `wiki/skills/` 이름 충돌 규칙 없음(공통 실파일 vs 프로젝트 역링크) + `<project-id>` 출처 미정 | 낮 | "이름 충돌 시 `<project>-<name>` prefix; `<project-id>`=사용자 지정/목표 파생" 1줄 |

**가장 큰 갈림길 = 1·2·4** (run 마다 사람마다 다른 해석을 낳음). 특히 **갭1은 v1에서 §3.2 명시 폴더 + §2.2 lazy 를 동시에 넣어 생긴 자기모순** — 우리가 만든 개선이 새 갭을 만든 사례(교육 콘텐츠로 좋은 "iteration" 비트).

## 결론

매뉴얼 v2는 **단독으로 정확한 v2 구조(공통/프로젝트 namespace 포함)를 부트스트랩**했고, lazy·정직·pre-loop 규약까지 지켰다. v1/v2 수정은 run-1 갭을 실제로 해소함을 확인. 잔여 갭 6건(특히 1·2·4)은 다음 round 후보.
