# spec — m1-mcp-app-dashboard (MVP, sprint #8)

> **methodology-first**: 이 spec 은 빌드 **Run 전에** 쓴다(실제 m1 s9 교훈 — spec 없이 Run
> 직행하면 SSoT 드리프트). 빌드는 이 spec 을 만족해야 한다. `verify_command`(아래)가 드리프트를 잡는다.
> 코드 위치 = repo 루트 `services/m1-mcp-app-dashboard/`(위키 밖, §0.1). 위키 아티팩트 = 이 폴더.
> 관련: [[projects/m1-mcp-app-dashboard/README]] · sprint=[[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/sprint]]

## 1. 무엇을 빌드하나 (MVP 범위)
**로컬 stdio MCP 서버**가 이 데모 repo **자기 자신의 `wiki/`** 상태를 통계로 노출한다.
- **stdio only.** 원격 배포·Cloudflare 터널·OAuth·HTTP(33000)·bearer 전부 **제외**(다음 sprint 도 아님 — 로컬 PoC).
- 도구 **1개**: `status_dashboard`.
- 자기참조: 이 위키가 자기 상태를 MCP 로 노출 = m1 이 ponderloft 를 노출한 것의 미니어처.

## 2. 컴포넌트 (코드 = `services/m1-mcp-app-dashboard/`)
```
services/m1-mcp-app-dashboard/
├── package.json          # type:module, deps: @modelcontextprotocol/sdk; scripts: build·smoke·start
├── src/
│   ├── wiki-stats.js     # 데이터레이어: computeWikiStats(repoRoot) → 통계 객체 (LLM 0·네트워크 0·read-only)
│   ├── build.js          # npm run build: 통계 계산 → dist/wiki-stats.json (빌드 산출물 + 게이트 마커)
│   └── server.js         # MCP stdio 서버: status_dashboard 도구 (existsSync 게이트)
└── scripts/
    └── smoke.js          # npm run smoke: stdio JSON-RPC tools/list + tools/call → PASS/FAIL
```

## 3. 데이터레이어 계약 (`computeWikiStats`) — 결정론·LLM 0
repo 루트의 `wiki/` 를 FS 로 읽어 아래 정수 카운트를 산출. **LLM 호출 0·네트워크 0·쓰기 0**(순수 read-only).
| 키 | 정의 (glob) | 비고 |
|---|---|---|
| `sprints` | `wiki/sprints/*/sprint.md` + `wiki/projects/*/sprints/*/sprint.md` | 공통 + 프로젝트 sprint |
| `activities` | `wiki/activities/*.md` 중 `README.md` 제외 | 시간축 spine 파일 |
| `skills` | `wiki/skills/*/SKILL.md` + `wiki/projects/*/skills/*/SKILL.md` | SKILL.md 보유 폴더 |
| `concepts` | `wiki/concepts/*.md` + `wiki/projects/*/concepts/*.md` 중 `README.md` 제외 | 공통 + 프로젝트 |
| `sources` | `wiki/sources/*.md` + `wiki/projects/*/sources/*.md` 중 `README.md` 제외 | 공통 + 프로젝트 |
| `projects` | `wiki/projects/*/` 디렉터리 (파일 `README.md` 제외) | 프로젝트 namespace 수 |

추가 필드: `generatedFrom: "wiki/"` (출처 표기).

**현재 시점 스냅샷(빌드 시 live 재계산 — 위키가 자라면 증가, 고정 불변식 아님)**:
`{ sprints: 8, activities: 8, skills: 3, concepts: 7, sources: 3, projects: 1 }`.
(주의: 이 sprint #8 의 activity 파일은 **빌드 후(C5)** 생성되므로 빌드 시점 `activities=8`. C5 활동 기록 후
재빌드하면 9. smoke 는 **고정 숫자가 아니라** "도구 결과 == 동일 데이터레이어 재계산" 동치로 검증 → 드리프트 무관.)

## 4. 빌드 게이트 불변식 (m1 미러)
- `npm run build` → `dist/wiki-stats.json` 생성(빌드 산출물). 이 파일이 **게이트 마커**.
- `status_dashboard` 도구: 호출 시 `existsSync(dist/wiki-stats.json)` 이 **거짓이면 에러**("npm run build 먼저").
  참이면 **live `computeWikiStats()` 결과 반환**(빌드 산출물은 게이트, 데이터는 live — 둘 다 동일 데이터레이어).
- ∴ 빌드 없이는 도구가 데이터를 못 준다(m1 의 "빌드 산출물 존재해야 도구 등록"의 PoC 판).

## 5. smoke 게이트 (= 코드의 결정론 검증, 위키 lint 에 해당)
`npm run smoke` 가 아래를 **전부** 통과해야 PASS(하나라도 실패 = FAIL, 정직히 FAIL 기록):
1. 서버를 stdio 로 spawn → MCP 핸드셰이크 성공.
2. `tools/list` → 도구가 **정확히 1개**, 이름 `status_dashboard`.
3. `tools/call status_dashboard` → 결과 JSON 이 6 키(sprints·activities·skills·concepts·sources·projects) 전부
   정수 ≥ 0, `sprints ≥ 1`(sanity).
4. **동치 검증(드리프트 차단)**: 도구 결과 == smoke 가 직접 호출한 `computeWikiStats()` (같은 함수 → 같은 값).
5. 게이트 검증: `dist/wiki-stats.json` 존재(빌드 산출물).

**smoke PASS = 이번 sprint #8 종료조건.**

## 6. verify_command (결정론 — 드리프트를 잡는 명령 집합)
spec↔코드 정합을 결정론으로 점검. repo 루트에서:
```sh
# (a) 도구 정확히 1개·이름 status_dashboard (정적 grep)
grep -c 'name: "status_dashboard"' services/m1-mcp-app-dashboard/src/server.js   # 기대: 1

# (b) 데이터레이어 LLM/네트워크 0 — read-only·결정론 증명 (정적 grep, 매치 없어야 PASS)
! grep -rEi 'anthropic|openai|claude|fetch\(|https?://|api[_-]?key' services/m1-mcp-app-dashboard/src/wiki-stats.js

# (c) 빌드 게이트 — 산출물 존재 (existsSync)
( cd services/m1-mcp-app-dashboard && npm run build && test -f dist/wiki-stats.json )

# (d) smoke — stdio JSON-RPC tools/list + tools/call(status_dashboard) (§5 전부 PASS)
( cd services/m1-mcp-app-dashboard && npm run smoke )
```
4개 전부 통과 = spec 준수. 하나라도 실패 = 드리프트/미완성 → 고치고 재판정(§10 정직: 가짜 PASS 금지).

## 7. 다음 sprint(#9) 후보 (이 spec 범위 밖)
- 대시보드 **뷰**(MCP resource 또는 텍스트 렌더) + 도구 2개(`list_<entity>`·`item_<entity>`).
- live vs 빌드-스냅샷 drift 노출(현재는 도구가 live 반환·산출물은 게이트만).
