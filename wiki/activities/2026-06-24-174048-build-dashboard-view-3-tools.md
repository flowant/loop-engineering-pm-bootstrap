# activity — m1 대시보드 뷰 + 도구 2개 추가: 최소 대시보드 완성 (build, sprint #9)

> op = **build**(2회차 — #8 부트스트랩에 이어). 헤드라인.
> sprint = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/sprint]] (#9) ·
> 직전 activity = [[activities/2026-06-24-172006-build-m1-mcp-dashboard]] (#8 build) ·
> 프로젝트 = [[projects/m1-mcp-app-dashboard/README]] · spec = [[projects/m1-mcp-app-dashboard/spec]]

## 5W1H
- **누가**: 운영 에이전트(Claude Opus 4.8, 1M) + 사용자(목표·검수).
- **언제**: 2026-06-24 17:32(sprint #9 생성) ~ 17:40(3 도구 + 뷰 + smoke 완료).
- **어디서**: 코드 = repo 루트 `services/m1-mcp-app-dashboard/`(위키 밖, §0.1). 위키 아티팩트 =
  `wiki/projects/m1-mcp-app-dashboard/`. 브랜치 `validate/run-3-1-3-2`.
- **무엇을**: #8 MVP(stdio·도구 1개·뷰 없음) 위에 **도구 2개**(status_list·status_item) + **로컬 HTTP
  대시보드 뷰**(보이는 형태)를 더해 **최소 대시보드 완성**(총 3 도구). m1 정통의 "여러 도구 + 렌더되는
  대시보드"를 로컬·간략판으로.
- **왜**: #8 은 데이터 1점(통계 JSON)·뷰 없음의 MVP. 실제 m1 대시보드의 본질 = **여러 도구**(리스트·
  drill-down) + **보이는 뷰**. 이번에 그 본질을 최소로 더해 "대시보드"라 부를 수 있게 만든다.

### 무엇을(어떻게) — 사람 프롬프트 (verbatim, 발췌)
> "이번 sprint(#9) 목표 — 대시보드 뷰 + 도구 2개 (최소 대시보드 완성). … 도구 2개 추가: (a)
> `status_list` — 항목을 그룹/정렬해 보여주는 리스트 … (b) `status_item({id})` — drill-down … → 총 3
> 도구. 대시보드 뷰(보이는 형태) — 이번의 핵심 … 택1 … (B) 로컬 `--http localhost:PORT` 모드 — `GET /`
> 가 같은 통계를 렌더하는 plain HTML 상태 페이지 … 로컬만 — Cloudflare·터널·OAuth·인증·외부 네트워킹 0.
> … 차트는 손-인라인 SVG/CSS(외부 CDN 금지). … smoke = 3 도구 전부 PASS(+ (B)면 status 페이지 curl
> 200·통계 포함). build 2회차 — build-skill §6-5 판정 … 안 되면 왜 안 되는지 정직히."

### 어떻게 — LLM 응답 (짧은 요약)
§2.5 루프대로: sprint #9 생성 → recall(#8 산출·activity op 파생 설계) → **spec-first 갱신**(Run 전: 3 도구
계약 + 뷰 + verify) → 빌드 단계별 커밋(C2 데이터레이어 → C3 render → C4 server+--http → C5 smoke).
뷰는 **(B) 로컬 HTTP** 채택(curl 검증 쉬움·더 단순). op 는 activity 에 frontmatter 가 없어 **결정론 파생**
(explicit `op=**X**` → title 키워드 → slug). 각 단계 git commit(명시 경로만, `git add -A` 금지).

## 빌드 산출물 (코드 — `services/m1-mcp-app-dashboard/`, 위키 밖)
- `src/wiki-stats.js` — 데이터레이어에 **`listActivities`**(activities op별 그룹/정렬)·**`getActivity(id)`**
  (1개 drill-down: meta+본문, 안전패턴 traversal 차단) 추가. `computeWikiStats`(6키) 불변. LLM 0·네트워크 0.
- `src/render.js` (신규) — **`renderDashboard`**(카운트 카드 6 + 인라인 SVG 막대 + activity op별 표, /item 링크)·
  `renderItem`(meta+related+본문)·404/게이트. **인라인 CSS/SVG only · 외부 CDN 0 · 인라인 JS 0**.
- `src/server.js` — 도구 **3개** registerTool(전부 게이트) + **`--http 127.0.0.1:PORT` 모드**(node:http:
  GET / → 대시보드, /item/<id> → drill-down, dist 없으면 503). 포트 0 지원(stderr 로 실제 URL). zod 명시 의존성.
- `scripts/smoke.js` — A(stdio 3 도구 JSON-RPC + 동치 + negative) + B(http GET /·/item·404) 로 확장.

## 결과 (실측 — 정직)
- **smoke**: `npm run smoke` → **PASS 22/22**. A(stdio 14): 핸드셰이크·도구 3개·이름집합·dashboard 6키+동치·
  list total=9·Σcount==total·동치·item(id·title·body)+동치·없는id isError·게이트. B(http 8): listen+URL·
  GET / 200·text/html·통계카드(sprints=9)·op표·`<svg`·/item/<유효> 200·title 포함·/item/<bogus> 404.
- **대시보드 뷰(보이는 형태) — curl 실측**: `--http 127.0.0.1:0` → 서버가 실제 URL(`http://127.0.0.1:49473/`)
  출력 → `curl GET /` → **HTTP 200, 6986 bytes**, 본문에 인라인 `<svg` 막대차트·6 카운트 카드(sprints 9 등)·
  activity op별 표(각 행 `/item/<id>` 링크) 포함. `GET /item/<유효 id>` → **200, title 포함**. `/item/<bogus>` → **404**.
  = raw JSON 아니라 **브라우저로 열어 보이는 plain HTML 대시보드**(외부 CDN/네트워킹 0).
- **verify_command 5/5**: (a) registerTool 수=3 · (a2) 3 도구 이름 전부 · (b) 데이터레이어 LLM/네트워크 0 ·
  (c) 뷰 외부 CDN 0 · (d) 빌드 게이트 산출물 · (e) smoke — 전부 PASS.
- **게이트 negative(정직)**: dist 숨기면 HTTP **503**·도구 **isError=true** 확증 후 복원.
- **데이터(live)**: `{sprints:9, activities:9, skills:3, concepts:7, sources:3, projects:1}`. (이 activity 파일
  생성 후 activities=10 — 도구·뷰는 live 라 재빌드 시 반영. dist 스냅샷은 빌드 시점값.)
- **위생**: `node_modules/`·`dist/` 는 `.gitignore` 미추적(소스 + package.json/lock 만 커밋). push 0. `.obsidian/` 무관.

## 매뉴얼 갭 (retro 에서 상세 — 보고만)
- **G15 뷰 전송 모드 선택지**: 정본·schema 모두 "코드 제품"의 *전송/뷰* 형태(stdio vs 로컬 HTTP vs UI 리소스)
  선택 기준을 모름 → 이번 (B) 채택은 "로컬·검증 용이" 휴리스틱(에이전트 판단). build op 의 하위 규약 미문서.
- **G16 build 2회차 → skill §6-5**: ingest/query 는 2회차에 자율 skill 화됐는데 build 도 같은 트리거인지
  (절차 안정성 판정) = retro 의 핵심 결정.

## 관련
[[projects/m1-mcp-app-dashboard/spec]] · [[projects/m1-mcp-app-dashboard/README]] · 루트 `CLAUDE.md` §0.1·§8 ·
직전 [[activities/2026-06-24-172006-build-m1-mcp-dashboard]] · [[index]]
