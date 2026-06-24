# activity — m1-mcp-app-dashboard 부트스트랩 빌드: 첫 프로젝트 namespace + 로컬 stdio MCP 서버 (build)

> op = **build**(신설 — 위키유지 4 op[ingest/query/lint/refactor] 과 별개, 코드 제품 산출). 헤드라인.
> sprint = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/sprint]] (#8) ·
> 직전 activity = [[activities/2026-06-24-153746-remove-log-absorb-timeline]] (#7 refactor) ·
> 프로젝트 = [[projects/m1-mcp-app-dashboard/README]] · spec = [[projects/m1-mcp-app-dashboard/spec]]

## 5W1H
- **누가**: 운영 에이전트(Claude Opus 4.8, 1M) + 사용자(목표·검수).
- **언제**: 2026-06-24 17:07(sprint #8 생성) ~ 17:20(빌드·smoke 완료).
- **어디서**: 코드 = repo 루트 `services/m1-mcp-app-dashboard/`(위키 밖, §0.1). 위키 아티팩트 =
  `wiki/projects/m1-mcp-app-dashboard/`. 브랜치 `validate/run-3-1-3-2`.
- **무엇을**: 첫 **프로젝트 namespace** 생성 + 로컬 **stdio MCP 서버 대시보드 MVP**(데이터레이어 +
  도구 1개 status_dashboard + smoke). ponderloft m1 대시보드의 로컬·간략 PoC 판.
- **왜**: 지금까지(#1~#7) 데모는 전부 **위키 유지**(ingest·query·lint·refactor). 이번이 메서드론을
  **실제 코드 제품 빌드에 처음 적용** — 위키 유지 → 코드 빌드로 확장 입증. #7 retro 다음 후보③(첫 namespace).

### 무엇을(어떻게) — 사람 프롬프트 (verbatim, 발췌)
> "이 폴더는 "Loop Engineering" PoC 위키다. 너는 이 위키의 **운영 에이전트**다. … 이번 데모는 **메서드론을
> 실제 제품 빌드에 처음 적용**한다. 이번 sprint(#8) 목표 — 첫 프로젝트 namespace + 로컬 MCP 서버 대시보드
> scaffold (MVP). 사용자 목표: **"`m1-mcp-app-dashboard` 프로젝트를 만들어서, 로컬 MCP 서버 형태의
> 대시보드를 빌드한다."** … (0) G1 판정 — 프로젝트인가 공통인가 … (1) 코드는 어디 사는가 — repo 루트
> `services/<project-id>/` (★ 위키 안에 코드 두지 마라 ★) … (2) Methodology-first (Run 직행 금지) …
> 빌드 전에 먼저 spec 을 쓴다 … (3) 빌드 대상: 로컬 stdio MCP 서버 + 결정론 데이터레이어(자기 wiki/ 읽어
> 통계, LLM 0) + 도구 1개 status_dashboard + 빌드 게이트(existsSync) + smoke(tools/list+tools/call).
> smoke PASS 가 종료조건. … 정직 규율: smoke FAIL 이면 FAIL 로 기록. … 커밋 규율: 각 단계 commit,
> `git add -A` 금지, .gitignore 먼저. 환경: push 금지, .obsidian 건드리지 마라."

### 어떻게 — LLM 응답 (짧은 요약)
§2.5 루프대로 진행: sprint #8(첫 **프로젝트 sprint**) 생성 → recall → (0) namespace 생성 →
schema(§0.1 코드/위키 분리·services/) + .gitignore → (2) **spec-first**(verify_command 포함, Run 전) →
(3) 빌드(데이터레이어 wiki-stats.js → build.js → server.js[McpServer stdio] → smoke.js). 각 단계 git commit
(명시 경로만, `git add -A` 금지). SDK = `@modelcontextprotocol/sdk` 1.29.0.

## 빌드 산출물 (코드 — `services/m1-mcp-app-dashboard/`, 위키 밖)
- `src/wiki-stats.js` — 데이터레이어: `wiki/` 를 FS read-only 로 읽어 6 키 통계. **LLM 0·네트워크 0·쓰기 0**.
- `src/build.js` — `npm run build` → `dist/wiki-stats.json`(빌드 산출물 + 게이트 마커).
- `src/server.js` — McpServer(stdio). 도구 `status_dashboard`: `existsSync(dist)` 게이트 → live 통계 반환.
- `scripts/smoke.js` — SDK Client 로 stdio JSON-RPC tools/list + tools/call → 8 점검.

## 결과 (실측 — 정직)
- **빌드 산출물**: `{sprints:8, activities:8, skills:3, concepts:7, sources:3, projects:1}` — spec §3 스냅샷과 **정확히 일치**.
  (이 activity 파일 생성 후 위키 activities 는 9 가 되며, 도구는 live 라 재빌드 시 9 반영 — dist 스냅샷은 빌드 시점값.)
- **smoke**: `npm run smoke` → **PASS 8/8**(핸드셰이크·도구 1개·이름 status_dashboard·JSON parse·6 키 정수·
  sprints≥1·**동치(도구결과==데이터레이어 재계산)**·빌드 산출물 존재). = 코드의 결정론 검증 게이트(위키 lint 에 해당).
- **verify_command 4/4**: (a) 도구 수 grep=1 · (b) 데이터레이어 LLM/네트워크 0 · (c) 빌드 산출물 생성 ·
  (d) 게이트 negative(dist 숨기면 도구 `isError`) — 전부 PASS.
- **verify_command 가 드리프트 2건 포착(정직)**: ① grep count=2 — server.js **주석에 도구명 리터럴 중복** →
  주석 재작성으로 1 정정(spec-first 의 verify_command 가 실제로 작동함을 시연). ② negative test **하네스 cwd 버그**
  (코드 무관)로 `mv dist` 복원이 `&&` 체인 단절로 누락 → 즉시 복원(**내 테스트 실수도 §10 대로 기록**).
- **위생**: `node_modules/`·`dist/` 는 `.gitignore` 로 미추적(소스 6 파일만 커밋). `.obsidian/` ignored(`!!`) — 오커밋 차단. push 0.

## 매뉴얼 갭 (retro 에서 상세 — 보고만)
- **G11 프로젝트 생성 기준**: §2.2 는 skill/concept *승격* 만, **프로젝트 *생성* 기준은 미문서**(G1 판정 근거=제품-specific·격리 가치).
- **G12 코드 위치**: 정본은 코드 제품 위치(`services/<id>/`)·코드↔위키 분리를 모름(위키유지만 전제) → schema §0.1 에만 명문화.
- **G13 build op**: 정본 op 집합에 `build` 없음(위키유지 4 op 만) → schema §8 어휘집에 추가.
- **G14 검증 게이트 이원화**: 위키=lint(round-trip) / 코드=smoke(결정론·JSON-RPC) — 같은 §10 정직 원리, 다른 게이트.

## 관련
[[projects/m1-mcp-app-dashboard/spec]] · [[projects/m1-mcp-app-dashboard/README]] · 루트 `CLAUDE.md` §0.1·§8 ·
직전 [[activities/2026-06-24-153746-remove-log-absorb-timeline]] · [[index]]
