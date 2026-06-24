---
name: build-mcp-tool
description: 로컬 MCP 서버/도구를 결정론 데이터레이어 위에 빌드한다(build op) — spec-first → 데이터레이어(LLM 0·read-only) → 빌드 게이트(existsSync) → registerTool(게이트) → smoke(stdio JSON-RPC tools/list+tools/call 동치+negative) → verify_command. 코드는 repo 루트 services/<id>/(위키 밖, §0.1). 코드 제품을 빌드/확장하라는 요청, 또는 sprint 의 build 작업에서 사용. ingest/query/lint(위키유지)와 달리 코드 산출.
---

# skill: build-mcp-tool

> 공통 skill (프로젝트 무관 — 코드 제품 빌드 절차). 출처 = 이 절차를 손으로 **2회 수행한 경험**
> ([[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/sprint]] #8 MVP,
> [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/sprint]] #9 뷰+도구2)
> 의 정형화. §6-5 **자율 트리거**(같은 성격 작업 2회+ skill 없이 수행)로 생성 — ingest(#2)·query(#5) 선례와 동형.
> 규약 정본 = 루트 `CLAUDE.md` §0.1(코드↔위키 분리)·§6(build)·§8(build op·activity)·§10(정직).
>
> **핵심 불변(두 Run 에서 동일 반복)**: ① **코드는 위키 밖** `services/<id>/`(§0.1) · ② **데이터레이어는
> 결정론**(FS read-only·LLM 0·네트워크 0·쓰기 0) · ③ **빌드 게이트**(`dist/` 산출물 존재해야 도구가 데이터
> 제공) · ④ **smoke = 코드의 lint**(stdio JSON-RPC tools/list+tools/call, **고정 숫자 아닌 동치**로 드리프트
> 차단) · ⑤ **spec-first**(Run 전 데이터 계약, verify_command 가 드리프트 포착). 가짜 PASS 금지(§10).

## 언제 쓰나
- sprint 목표가 **로컬 MCP 서버/도구(코드 제품)를 빌드 또는 확장**일 때(build op). 예: 이 위키 자기 상태를
  노출하는 도구, 결정론 데이터를 MCP 도구로 제공.
- **아닐 때**: 위키 유지(ingest/query/lint/refactor)는 이 skill 이 아님 — [[skills/ingest-source]]·
  [[skills/query-synthesize]]·[[skills/lint]] 또는 §7. 원격 배포·OAuth·외부 네트워킹은 범위 밖(로컬 PoC 전제).

## 입출력
- **입력**: project-id(kebab) · 빌드 목표(도구 N개·각 도구의 데이터 계약) · 데이터 소스(이 위키 `wiki/` 등 결정론
  으로 읽을 수 있는 것) · (선택) 뷰 필요 여부.
- **출력**:
  - 코드 = repo 루트 `services/<id>/` — `src/`(데이터레이어·`server.js`·`build.js`[·`render.js`])·`scripts/smoke.js`·
    `package.json`. (`dist/`·`node_modules/` 는 `.gitignore`, 커밋 금지.)
  - 위키 아티팩트 = `wiki/projects/<id>/spec.md`(데이터 계약 + verify_command) [+ README 상태 갱신].
  - 검증: `npm run smoke` PASS + verify_command 전부 통과.
  - 기록: activity(op=**build**, 5W1H, 실측 수치) + sprint.md 로그/결과 + [[index]] 갱신.

## 절차
1. **spec-first (Run 전 — 직행 금지)**. `wiki/projects/<id>/spec.md` 에: 무엇을 빌드 · **데이터레이어 계약**
   (함수·키·glob 표) · 빌드 게이트 불변 · smoke 게이트 항목 · **verify_command**(결정론 grep + build + smoke).
   spec 이 코드의 SSoT — 빌드는 이걸 만족해야 한다.
2. **데이터레이어** `src/<data>.js`. 소스를 FS read-only 로 읽어 **결정론** 산출(순수 함수, **LLM 0·네트워크
   0·쓰기 0**). server·뷰·smoke 가 **같은 함수**를 공유(동치 검증의 근거). 입력 검증(경로 안전패턴 등).
3. **빌드 게이트** `src/build.js`. `npm run build` → `dist/<artifact>.json`(빌드 산출물 = **게이트 마커** +
   사람용 스냅샷). 데이터는 live(도구가 재계산), 산출물은 게이트.
4. **MCP 서버** `src/server.js`. `McpServer` + 각 도구 `server.registerTool(name, {title,description,inputSchema}, handler)`.
   **모든 도구 핸들러 = `existsSync(dist)` 게이트**(거짓이면 `isError`). 기본 전송 = **stdio**
   (`StdioServerTransport`). stdout 은 JSON-RPC 전용 — 사람 로그는 stderr. (입력 있는 도구는 `zod` shape.)
   - **(선택) 뷰**: `--http 127.0.0.1:PORT` 모드(`node:http`) — `GET /` 가 같은 데이터레이어를 **인라인
     HTML**(`render.js`)로 렌더. **외부 CDN/원격/인라인 JS 0**(CSP-safe 지향). 포트 0 → 실제 URL 을 stderr 로
     출력(smoke 가 파싱). 게이트시 503.
5. **smoke** `scripts/smoke.js` (= 코드의 lint). SDK `Client` 로 서버 stdio spawn →
   `tools/list`(개수·이름 집합) + 각 도구 `tools/call` → **동치**(도구결과 == smoke 가 직접 호출한 데이터레이어
   재계산 — **고정 숫자 금지**) + **negative**(잘못된 입력 → `isError`) + 게이트(산출물 존재). 뷰가 있으면 http
   spawn → `GET /` 200·`text/html`·통계 포함·`GET /item/<bogus>` 404. 끝에 자식 프로세스 정리.
6. **verify_command** (spec §). 정적 grep — 도구 수·**데이터레이어 순수성**(`! grep -Ei
   'anthropic|openai|fetch\(|https?://|api[_-]?key'`)·(뷰면) **외부 CDN 0**(`! grep 'src="https?://|cdn'`) —
   + `npm run build` + `npm run smoke`. 전부 통과 = spec 준수.
7. **커밋·기록**. 각 의미 단계마다 commit(**명시 경로만, `git add -A` 금지**; `dist/`·`node_modules/` ignore
   확인). 완료 시 activity(op=build, 5W1H, **실측 수치**) + sprint.md 로그/결과 + [[index]].

## 검증절 (PASS / FAIL 판정법)
이 skill 로 만든 빌드가 완료(PASS)이려면 **전부** 충족(하나라도 실패 = FAIL → 고치고 재판정, 가짜 PASS 금지 §10):
1. **빌드 게이트**: `( cd services/<id> && npm run build && test -f dist/<artifact>.json )` → 산출물 생성.
2. **smoke**: `( cd services/<id> && npm run smoke )` → **전부 PASS**(tools/list 개수·이름 · 각 tools/call 동치 ·
   negative isError · 게이트). 실측 PASS/총 수를 activity 에 기록(예: #8 8/8, #9 22/22).
3. **데이터레이어 순수성**: `! grep -rEi 'anthropic|openai|claude|fetch\(|https?://|api[_-]?key' services/<id>/src/<data>.js`
   → 매치 0(LLM/네트워크 0 증명). (뷰면 `render.js` 외부 CDN grep 도 매치 0.)
4. **코드↔위키 분리(§0.1)**: 코드는 `services/<id>/` 에만 — `! find wiki -path '*/projects/*' -name '*.js' -o -name 'package.json'`
   류로 **위키 안 코드 0** 확인. `dist/`·`node_modules/` 미추적(`git status` 깨끗).
5. **게이트 negative**(정직): 산출물 숨기면 도구 `isError`(+뷰 503) 확인 후 복원.
6. **spec 정합**: spec 의 verify_command 전부 통과(도구 수·데이터 계약 == 코드).
- **정직(§10)**: smoke FAIL 이면 **FAIL 로 기록**하고 수정. 안 보이는 뷰를 "보인다" 하지 말 것 — 뷰는 curl 200·
  내용 포함으로 실측. 정량값(도구 수·카운트)은 실제와 일치(verify_command 가 잡게).

## 관련
- 정본 = 루트 `CLAUDE.md` §0.1(코드/위키 분리)·§6(build)·§8(build op·activity 경계)·§10(정직).
- 시연 = [[activities/2026-06-24-172006-build-m1-mcp-dashboard]](#8 MVP)·[[activities/2026-06-24-174048-build-dashboard-view-3-tools]](#9 뷰+도구2).
- 짝 위키유지 skill = [[skills/ingest-source]]·[[skills/query-synthesize]]·[[skills/lint]] · 연산 개념 = [[concepts/wiki-operations]].
- [[index]]
