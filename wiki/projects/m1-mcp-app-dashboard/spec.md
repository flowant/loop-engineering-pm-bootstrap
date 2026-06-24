# spec — m1-mcp-app-dashboard (sprint #9: 3 도구 + 대시보드 뷰)

> **methodology-first**: 이 spec 은 빌드 **Run 전에** 쓴다(실제 m1 s9 교훈 — spec 없이 Run
> 직행하면 SSoT 드리프트). 빌드는 이 spec 을 만족해야 한다. `verify_command`(§6)가 드리프트를 잡는다.
> 코드 위치 = repo 루트 `services/m1-mcp-app-dashboard/`(위키 밖, §0.1). 위키 아티팩트 = 이 폴더.
> **이력**: sprint #8 = MVP(stdio·도구 1개·뷰 없음). **sprint #9(이 spec)** = 도구 3개 + 로컬 HTTP 대시보드 뷰.
> 관련: [[projects/m1-mcp-app-dashboard/README]] · sprint=[[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/sprint]]

## 1. 무엇을 빌드하나 (sprint #9 범위)
**로컬 MCP 서버**(+ 로컬 HTTP 뷰 모드)가 이 데모 repo **자기 자신의 `wiki/`** 상태를 노출한다.
- **전송 = 로컬만.** stdio(기본, MCP) + `--http 127.0.0.1:PORT`(뷰). **원격·Cloudflare 터널·OAuth·
  bearer·외부 네트워킹·외부 CDN 전부 제외**(로컬 PoC).
- 도구 **3개**: `status_dashboard`(통계) · `status_list`(activities op별 그룹) · `status_item({id})`(drill-down).
- **대시보드 뷰**: `--http` 모드의 `GET /` = 같은 통계를 렌더하는 plain HTML(카드+인라인 SVG+표).
- 자기참조: 이 위키가 자기 상태를 노출 = m1 이 ponderloft 를 노출한 것의 미니어처(로컬판).

## 2. 컴포넌트 (코드 = `services/m1-mcp-app-dashboard/`)
```
services/m1-mcp-app-dashboard/
├── package.json          # type:module, deps: @modelcontextprotocol/sdk; scripts: build·smoke·start
├── src/
│   ├── wiki-stats.js     # 데이터레이어: computeWikiStats·listActivities·getActivity (LLM 0·네트워크 0·read-only)
│   ├── render.js         # 뷰 렌더: renderDashboard·renderItem → 인라인 HTML(SVG/CSS, 외부 CDN 0)
│   ├── build.js          # npm run build: dist/wiki-stats.json (빌드 산출물 + 게이트 마커)
│   └── server.js         # MCP stdio 서버(도구 3개, existsSync 게이트) + --http 뷰 모드
└── scripts/
    └── smoke.js          # npm run smoke: stdio JSON-RPC(3 도구) + http GET / → PASS/FAIL
```

## 3. 데이터레이어 계약 (`wiki-stats.js`) — 결정론·LLM 0·네트워크 0·쓰기 0 (순수 read-only)
### 3a. `computeWikiStats(repoRoot)` → 6 키 카운트 (#8 과 동일·불변)
| 키 | 정의 (glob) | 비고 |
|---|---|---|
| `sprints` | `wiki/sprints/*/sprint.md` + `wiki/projects/*/sprints/*/sprint.md` | 공통 + 프로젝트 |
| `activities` | `wiki/activities/*.md` 중 `README.md` 제외 | 시간축 spine |
| `skills` | `wiki/skills/*/SKILL.md` + `wiki/projects/*/skills/*/SKILL.md` | SKILL.md 보유 폴더 |
| `concepts` | `wiki/concepts/*.md` + `wiki/projects/*/concepts/*.md` (README 제외) | 공통 + 프로젝트 |
| `sources` | `wiki/sources/*.md` + `wiki/projects/*/sources/*.md` (README 제외) | 공통 + 프로젝트 |
| `projects` | `wiki/projects/*/` 디렉터리 (파일 README.md 제외) | namespace 수 |
+ `generatedFrom: "wiki/"`.

### 3b. `listActivities(repoRoot)` → activities 를 op별 그룹 (status_list 용)
`wiki/activities/*.md`(README 제외)를 열거. 각 파일의 **op 를 결정론 파생**:
1. 본문에 `op = **<X>**` 라인 있으면 그 X (authoritative).
2. 없으면 `# <title>` 라인에서 op 어휘집 키워드 첫 매치.
3. 없으면 파일명 slug 첫 토큰이 op 어휘집이면 그것.
4. 다 실패 → `"other"`.
(op 어휘집 = bootstrap·ingest·query·lint·refactor·build·sprint·task·retro·skill — §8.)
반환:
```
{ entity:"activities", groupedBy:"op", generatedFrom:"wiki/activities/", total:<int>,
  groups:[ { op:<str>, count:<int>, items:[ {id:<filename-stem>, timestamp:"YYYY-MM-DD-HHMMSS", title:<str>} ] } ] }
```
groups = op 이름 오름차순, items = timestamp 오름차순. `Σ count == total`.

### 3c. `getActivity(repoRoot, id)` → activity 1개 drill-down (status_item 용)
`id` = activity 파일명 stem(확장자 없이). **안전 패턴 검증**(`^\d{4}-\d{2}-\d{2}-\d{6}-[a-z0-9-]+$`,
path traversal 차단). 파일 있으면:
```
{ id, timestamp:"YYYY-MM-DD-HHMMSS", op:<파생>, title:<str>, related:[<[[..]] 링크 stem들>], body:<raw md>, bytes:<int> }
```
없거나 패턴 불일치 → `null`.

## 4. 빌드 게이트 불변식 (m1 미러) — 도구 3개 전부 + HTTP 뷰
- `npm run build` → `dist/wiki-stats.json` 생성(빌드 산출물 = **게이트 마커**).
- **3 도구 전부** + HTTP `GET /`: 호출/요청 시 `existsSync(dist/wiki-stats.json)` 거짓이면 거부
  (도구=`isError`, HTTP=503 "npm run build 먼저"). 참이면 **live 데이터레이어 결과** 반환(산출물은 게이트, 데이터는 live).
- ∴ 빌드 없이는 도구도 뷰도 데이터를 못 준다.

## 5. 검증 게이트 — `npm run smoke` (코드의 결정론 검증, 위키 lint 에 해당)
아래를 **전부** 통과해야 PASS(하나라도 실패 = FAIL, 정직히 FAIL 기록):
**A. stdio MCP (JSON-RPC)**
1. 서버 stdio spawn → 핸드셰이크 성공.
2. `tools/list` → 도구 **정확히 3개**: status_dashboard·status_list·status_item.
3. `status_dashboard` → 6 키 정수 ≥ 0, `sprints ≥ 1`. **동치**(도구결과 == smoke 직접 `computeWikiStats()`).
4. `status_list` → `total ≥ 1`, `Σ groups.count == total`. **동치**(== `listActivities()`).
5. `status_item({id:<status_list 의 첫 항목 id>})` → `id` 일치 · `title` 비어있지 않음 · `body` 길이 > 0.
   존재하지 않는 id → 도구 `isError`(negative).
**B. 로컬 HTTP 뷰** (`--http 127.0.0.1:0` spawn → 서버가 stderr 로 실제 URL 출력 → fetch)
6. `GET /` → **200** · `text/html` · 본문에 통계 숫자(sprints 카운트 등) 포함 · op 그룹 표 포함 · `<svg` 포함.
7. `GET /item/<유효 id>` → 200, 본문에 그 activity title 포함. `GET /item/<bogus>` → 404.
**smoke PASS = 이번 sprint #9 종료조건.**

## 6. verify_command (결정론 — 드리프트를 잡는 명령 집합)
repo 루트에서:
```sh
# (a) 도구 정확히 3개 (registerTool 호출 수)
test "$(grep -c 'server.registerTool(' services/m1-mcp-app-dashboard/src/server.js)" = 3
# (a2) 3 도구 이름 전부 등록됨
for t in status_dashboard status_list status_item; do grep -q "\"$t\"" services/m1-mcp-app-dashboard/src/server.js; done

# (b) 데이터레이어 LLM/네트워크 0 — read-only·결정론 증명 (매치 없어야 PASS)
! grep -rEi 'anthropic|openai|claude|fetch\(|https?://|api[_-]?key' services/m1-mcp-app-dashboard/src/wiki-stats.js

# (c) 뷰에 외부 CDN/원격 0 — 인라인 only 증명 (매치 없어야 PASS)
! grep -rEi 'src="https?://|href="https?://|cdn\.|googleapis|unpkg|jsdelivr|cloudflare' services/m1-mcp-app-dashboard/src/render.js

# (d) 빌드 게이트 — 산출물 존재 (existsSync)
( cd services/m1-mcp-app-dashboard && npm run build && test -f dist/wiki-stats.json )

# (e) smoke — stdio 3 도구 + http GET / (§5 전부 PASS)
( cd services/m1-mcp-app-dashboard && npm run smoke )
```
5개 전부 통과 = spec 준수. 하나라도 실패 = 드리프트/미완성 → 고치고 재판정(§10 정직: 가짜 PASS 금지).

## 7. 다음 sprint(#10) 후보 (이 spec 범위 밖)
- 옵션(A) `@modelcontextprotocol/ext-apps` UI 리소스(`_meta.ui.resourceUri = ui://`) — 호스트 iframe 렌더(m1 정통).
- live vs 빌드-스냅샷 drift 노출 도구 · 필터/검색 파라미터 · 다른 entity(sprints) 리스트.
