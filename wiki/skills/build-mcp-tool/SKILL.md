---
name: build-mcp-tool
description: 로컬 MCP 서버/도구를 결정론 데이터레이어 위에 빌드한다(build op) — spec-first → 데이터레이어(LLM 0·read-only) → 빌드 게이트(existsSync) → registerTool(게이트) → smoke(stdio JSON-RPC tools/list+tools/call 동치+negative) → verify_command. 선택 뷰는 렌더 타깃으로 고름: MCP 호스트(Claude Desktop)서 열려야 하면 ext-apps MCP App — UI 리소스는 **정적 HTML 이 아니라 번들된 ext-apps 클라이언트 App**(import App→connect→ontoolresult/callServerTool→render, vite-plugin-singlefile 단일 HTML; server 가 dist/<app>.html readFileSync); 로컬 dev/curl 만이면 --http HTML. 순수 render(node:fs 0)를 서버·클라이언트 App 이 공유. 뷰는 정적 1회 렌더를 넘어 상호작용 가능(클라 App 의 event delegation·한 iframe 뷰 라우팅·hand-rolled 마크다운/mermaid 렌더 — 라이브러리 0[CSP], node:fs 0 순수 모듈을 서버·클라·smoke 공유+node 단위검증; v4). 데이터레이어는 스칼라 통계뿐 아니라 **목록(enumerate)** 도 같은 read-only·결정론으로 산출하고 **카운트==목록 동치**가 드리프트 게이트; 다단 뷰 라우팅(카드 drill-down→카테고리 목록→문서 백스택)·클라 정렬(재페치 0)·새로고침(도구 재호출)도 같은 event delegation; v5. 데이터레이어는 또한 **집계(group-by)** 를 같은 결정론으로 산출하고 **Σ집계==카운트 동치**가 드리프트 게이트(스칼라/목록/집계 = 같은 동치 게이트 3형태); 인라인 SVG 차트 패밀리(donut=stroke-dasharray 링·sparkline=polyline+area·hbars)는 순수 문자열 렌더(node:fs 0)로 서버·클라·smoke 공유, 색 팔레트는 render 단일 출처(데이터레이어=색 무관·중복 드리프트 방지); v6. 데이터레이어가 read-only 를 넘어 **게이트된 쓰기**로 확장될 땐 read 함수의 "쓰기 0" 불변을 깨지 말고 **별도 writer 모듈**(save.js)로 격리하고, m1 의 **deny-by-default 게이트 패밀리**를 따른다 — G1 도구 등록 자체를 env+stdio 로 게이트(안 켜면 tools/list 에 부재=읽기전용 기본)·G2 경로 confine(resolveDoc+realpathSync 심링크)·G3 서버 권위(클라 못 건드릴 frontmatter 는 서버가 디스크 것 재부착)·G4 sha256 낙관 동시성·G6 explicit-pathspec git(add -A 금지)+audit; 클라는 canWrite 프로브(거부될 쓰기 호출→존재=writable·throw=read-only)로 affordance 게이팅·in-place 에디터(textarea+디바운스 라이브 preview·dirty 가드); smoke 가 게이트 negative(conflict·path 거부·OFF=도구0)를 **실측**(가짜 ok 0)하고 라운드트립 무손실(sha 불변)을 검증하되 부수효과 격리(카운트 미집계 임시파일·finally 삭제); v7. 코드는 repo 루트 services/<id>/(위키 밖, §0.1). 코드 제품을 빌드/확장하라는 요청, 또는 sprint 의 build 작업에서 사용. ingest/query/lint(위키유지)와 달리 코드 산출.
---

# skill: build-mcp-tool

> 공통 skill (프로젝트 무관 — 코드 제품 빌드 절차). 출처 = 이 절차를 손으로 **2회 수행한 경험**
> ([[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/sprint]] #8 MVP,
> [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/sprint]] #9 뷰+도구2)
> 의 정형화. §6-5 **자율 트리거**(같은 성격 작업 2회+ skill 없이 수행)로 생성 — ingest(#2)·query(#5) 선례와 동형.
> **v2(sprint #10 dogfood — [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-184019-ext-apps-mcp-app/sprint]])**:
> build 3회차서 dogfood 했더니 핵심 절차(아래 ①~⑤)는 ext-apps **MCP App** 케이스에도 무변경 적용(데이터레이어
> 한 줄도 안 고침) = 일반성 실증. 단 절차 4 의 "(선택) 뷰"가 `--http` HTML 한 모드만 제시 → MCP 호스트에서
> 안 열리는 결함이 드러남(#9 가 정확히 안 열림) → **뷰/전송 모드 선택 기준 + ext-apps App 모드 보강**(ingest
> #3 dogfood v2 fix 와 동형 — 새 skill 아닌 기존 보강).
> **v3(sprint #11 dogfood — [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-194145-ext-apps-client-app/sprint]])**:
> build 4회차서 v2 의 (A) 절차가 **틀렸음**이 드러남 — v2 는 ext-apps App 의 UI 리소스를 "데이터 구워넣은
> **정적** HTML(postMessage/client lib 없이)" 로 적었으나, **정적 HTML 은 클라이언트 부트스트랩(connect
> 핸드셰이크)이 없어 호스트가 App 세션을 못 만들어 미렌더**(#10 이 서버측은 맞췄는데 정확히 안 열림). 진짜는
> ext-apps App 의 UI 리소스 = **번들된 ext-apps 클라이언트 App**(`import { App }`→`connect`→`ontoolresult`/
> `callServerTool`→render→DOM, `vite-plugin-singlefile` 단일 HTML; server 가 `dist/<app>.html` `readFileSync`).
> → **절차 4(A)·5(A)·검증절 교정**(v2 fix 와 동형 — 새 skill 아님). 핵심 불변 ①~⑤ 는 또 무변경(데이터레이어·
> 게이트·smoke·spec-first 그대로 — 바뀐 건 뷰 렌더층뿐) = 일반성 재실증.
> **v4(sprint #12 dogfood — [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-201950-rich-viewer-redesign-nav/sprint]])**:
> build 5회차서 뷰를 **정적 1회 렌더 → 상호작용 뷰어**(클릭 drill-down·뷰 라우팅·hand-rolled 마크다운/mermaid 렌더·
> `[[ref]]` 앱내 네비)로 확장. 새 교훈 = ext-apps 클라이언트 App 은 **브라우저서 도니 상호작용 가능**: HTML 문자열엔
> 인라인 핸들러 0(CSP-safe 유지)이되 **번들 JS 가 `addEventListener` event delegation**(data-* 속성 클릭 가로채
> `callServerTool` 재호출 → 뷰 갱신)·**한 iframe 뷰 라우터**(home↔detail 백스택). 본문 렌더(마크다운·mermaid)는
> **라이브러리 0**(CSP 가 eval/dynamic-import 차단)·**순수 모듈**(node:fs 0)로 빼 서버·클라·smoke 공유+node 단위검증.
> 핵심 불변 ①~⑤ 또 무변경(데이터레이어 read-only 함수만 추가) = 5회 연속 일반성 실증. → **절차 4(A)·5(B 단위)·검증절
> 보강**(상호작용·hand-rolled 순수 렌더). 정직 함정 2개 추가 명문화(아래 검증절): hand-rolled 기능은 **지원 범위를
> 정직히**(mermaid=flowchart 만 SVG, 그 외 fallback) · **verify-grep 대상 소스엔 null 바이트 금지**(grep 이 바이너리
> 취급→게이트 깨짐; 센티넬은 ASCII/PUA escape 로).
> **v5(sprint #13 dogfood — [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-210202-card-drilldown-category-refresh/sprint]])**:
> build 6회차서 "죽은 카운트 카드"를 **클릭→카테고리 목록→문서** drill-down 으로 살림 + 새로고침 + 정렬. 새 교훈 3:
> ① **데이터레이어가 스칼라(통계)→목록(enumerate)으로 일반화** — 같은 read-only·결정론으로 `listX()→{total,items}`
> 산출하고 **카운트==목록 동치**(`enumerate.total == computeStats[key]`, 공통+하위 namespace 둘 다 열거)가 새 **드리프트
> 게이트**(카드 숫자 ≠ 목록 길이면 FAIL). 모든 목록 `ref` 는 상세-조회 함수로 **라운드트립**(목록↔문서 무결성). ②
> **다단 뷰 라우터** — v4 의 home↔detail 백스택을 **home↔category↔item** 으로 확장(같은 event delegation·`data-category`/
> `data-doc-ref`); **클라 정렬**(`data-sort` th 클릭 → 보유 payload **재페치 없이** 재정렬, desc=asc 의 정확한 역순=결정론)·
> **새로고침**(`data-nav-refresh` → 현재 뷰 도구 재호출). ③ **현실≠계약이면 계약을 현실에 맞춰라(정직)** — task 가
> "frontmatter 파싱"을 가정했으나 실제 파일엔 frontmatter 가 없었음 → frontmatter 우선·없으면 **현실 신호로 결정론 파생**
> (폴더명 타임스탬프·체크박스), **신호 없는 필드는 ""**(날조 0). 핵심 불변 ①~⑤ 또 무변경(read-only enumerate 함수만 추가)
> = **7회 연속** 일반성 실증. → 절차 2·4(A)·검증절 보강 + 정직 함정 (라)(현실≠계약)·(마)(카운트==목록 동치)·(바)(파생
> 신호 줄머리 앵커 — `- [ ]` 의 인라인 prose 언급 오탐 방지) 추가. smoke 85/85.
> **v6(sprint #14 dogfood — [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-213905-inline-svg-charts/sprint]])**:
> build 7회차서 대시보드 차트를 **단일 카운트 막대 → 의미 있는 인라인 SVG 차트 3종**(donut=sprint status·
> sparkline=일자별 activity·hbars=op 분포)으로 교체·확장. 새 교훈 2: ① **데이터레이어 동치 게이트가 집계로
> 일반화** — v5 의 목록(enumerate, 카운트==목록) 에 더해 **집계(group-by counts)** 도 같은 read-only·결정론으로
> 산출하고 **Σ집계.n == computeStats[key] 동치**가 드리프트 게이트(차트 수치 날조 0). 즉 **파생 데이터는 스칼라·
> 목록·집계 어느 형태든 항상 source 카운트로 환원**돼야 한다(= 같은 게이트 3형태). 집계는 **새 status/op 로직을
> 만들지 말고 기존 함수**(`listSprints` status·`listActivities` op) **위에 얹어** 단일 출처 유지(분포 일치 = 드리프트 0).
> ② **인라인 SVG 차트는 순수 문자열 렌더 패밀리** — donut(`stroke-dasharray` 도넛 링+범례)·sparkline(`polyline`+
> `polygon` area+`circle` dots)·hbars(가로 막대)를 **svgBars/md-render/mermaid-svg 와 동형**(데이터-in→SVG-string-out,
> `node:fs` 0·라이브러리 0[CSP]·서버·클라·smoke 공유+node 단위검증·**빈/단일점 입력 graceful**). **색은 데이터에 안
> 넣는다** — 팔레트(OP_COLORS·status 색)는 **render 단일 출처**, 차트 렌더가 colorOf 로 부여(데이터레이어=색 무관 =
> presentation 분리·팔레트 중복 드리프트 방지). 핵심 불변 ①~⑤ 또 무변경(read-only 집계 함수만 추가·클라 App 무변경 —
> charts 가 payload 안에 실려옴) = **#8 이래 7개 build 전부서** 일반성 재실증. → 절차 2·4(A)·검증절 보강. smoke 104/104.
> **v7(sprint #15 dogfood — [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-221131-gated-page-editing/sprint]])**:
> build 8회차서 **read-only invariant 를 처음으로 게이트된 쓰기로 확장**(에딧 버튼 + md/mermaid 저장) = m1 parity 도달.
> 새 교훈 3: ① **read→write 확장은 격리** — 데이터레이어 read 함수의 "쓰기 0" 불변(②)을 깨지 말고 **별도 writer
> 모듈**(`save.js`)로 격리. read 측엔 read-only 헬퍼만 추가(`sha256`·`splitFrontmatter`·`getDoc` 에 sha256/editBody/
> frontmatter). 핵심 불변 ①~⑤ 는 read 측에서 **또 무변경**(8회 연속) — 쓰기는 게이트로 둘러싼 **새 경로**일 뿐. ②
> **deny-by-default 게이트 패밀리(m1 미러)** — 안전 최우선: **G1** 도구 등록 자체를 env(`ALLOW_WRITE===1`)+stdio 로
> 게이트(안 켜면 `tools/list` 에 **부재**=MCP 차원 읽기전용 기본) · **G2** 경로 confine(`resolveDoc` 렉시컬 +
> `realpathSync` 심링크 — `..`·위키 밖·비-`.md` 거부) · **G3** 서버 권위(클라가 못 건드릴 부분[frontmatter]은 서버가
> **디스크 것 verbatim 재부착** — 클라 body 의 주입은 body 로 흡수) · **G4** sha256 낙관 동시성(load 시 base != 디스크
> → conflict·쓰기 전 거부) · **G6** audit(JSONL·dist gitignored) + `commit:true` 시 **변경 파일만 explicit pathspec**
> (`git add -- <rel>`·**`add -A` 절대 금지**·`buildGit*Args` 순수). 기본 `commit:false`. 반환 `{ok,…}`|`{ok:false,reason}`
> (가짜 ok 0). ③ **canWrite 프로브 + smoke 가 게이트 negative 실측** — 클라는 거부될 쓰기 호출(존재하지 않는 ref →
> path)로 도구 존재 탐지(존재=writable·throw=read-only)해 affordance 게이팅. smoke 는 **conflict·path 거부를 실제로**
> (가짜 ok 금지), **라운드트립 무손실**(같은 body 저장 → sha 불변), gate OFF=도구0·ON=5 를 실측하되 **부수효과 격리**
> (카운트 미집계 위치의 임시파일·`finally` 삭제 → 실데이터 무변경). 핵심 불변 ①~⑤ **8회 연속** 무변경. → 절차 4(C)·
> 5(F) 신설 + 검증절·정직 함정 보강. smoke 121/121.
> 규약 정본 = 루트 `CLAUDE.md` §0.1(코드↔위키 분리)·§6(build)·§8(build op·activity)·§10(정직).
>
> **핵심 불변(8개 build 동일 반복)**: ① **코드는 위키 밖** `services/<id>/`(§0.1) · ② **데이터레이어 read 는
> 결정론**(FS read-only·LLM 0·네트워크 0·쓰기 0; **쓰기가 필요하면 별도 writer 모듈로 격리** — read 불변 보존, v7) ·
> ③ **빌드 게이트**(`dist/` 산출물 존재해야 도구가 데이터 제공) · ④ **smoke = 코드의 lint**(stdio JSON-RPC
> tools/list+tools/call, **고정 숫자 아닌 동치**로 드리프트 차단; **쓰기면 게이트 negative 실측**, v7) · ⑤ **spec-first**
> (Run 전 데이터/계약, verify_command 가 드리프트 포착). 가짜 PASS 금지(§10).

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
   - **스칼라(통계)뿐 아니라 목록(enumerate)도(v5, #13)**: 카운트 카드를 누르면 그 카테고리 세부 목록이 필요하면
     `listX(repoRoot)→{entity,total,items:[{id,title,…,ref}]}` 를 **카운트와 같은 폴더 규칙**으로 센다 →
     **카운트==목록 동치**(`total == computeStats[key]`; 공통+하위 namespace 둘 다 열거 — 하나라도 빠지면 드리프트).
     각 item `ref` 는 **상세-조회 함수(getDoc 등)로 라운드트립**(목록↔문서 링크 무결성). 파생 필드(status·날짜)는
     **현실 신호로만**(없으면 ""·날조 0 — 정직 함정 라).
   - **집계(group-by)도(v6, #14)**: 차트(분포·추세)가 필요하면 `aggregateX(repoRoot)→{entity,total,buckets:[{key,n}]}`
     를 산출하되 **새 status/op 로직 만들지 말고 기존 함수**(enumerate·통계) **위에 얹어** 단일 출처 유지. **Σbuckets.n
     == computeStats[key] == enumerate.total 동치**가 드리프트 게이트(차트 수치 날조 0). 즉 파생 데이터는 **스칼라·목록·
     집계 어느 형태든 항상 source 카운트로 환원**돼야 한다(같은 게이트 3형태). 버킷 정렬은 결정론(추세=키 오름차순·분포=
     n 내림차순). **차트 데이터에 색을 넣지 마라** — 색은 render 팔레트 단일 출처(데이터레이어=색 무관).
3. **빌드 게이트** `src/build.js`. `npm run build` → `dist/<artifact>.json`(빌드 산출물 = **게이트 마커** +
   사람용 스냅샷). 데이터는 live(도구가 재계산), 산출물은 게이트.
4. **MCP 서버** `src/server.js`. `McpServer` + 각 도구 `server.registerTool(name, {title,description,inputSchema}, handler)`.
   **모든 도구 핸들러 = `existsSync(dist)` 게이트**(거짓이면 `isError`). 기본 전송 = **stdio**
   (`StdioServerTransport`). stdout 은 JSON-RPC 전용 — 사람 로그는 stderr. (입력 있는 도구는 `zod` shape.)
   - **(선택) 뷰 — 모드는 "렌더 타깃"으로 고른다**(v2, #10 교훈). **render 로직은 순수 모듈**(`render-html.js`:
     데이터-in→HTML-string-out, **`node:fs`/네트워크 의존 0**)로 빼서 서버(--http)·클라이언트 App 이 **공유**
     (= 동치·DRY, 클라이언트 App 은 브라우저서 도니 node:fs 의존 0 이어야 번들 가능). CSP-safe(외부 CDN/원격 0):
     - **(A) ext-apps MCP App — UI 리소스 = 정적 HTML 이 아니라 번들된 클라이언트 App**(★ v3 교정, #11 교훈 ★).
       뷰가 **MCP 호스트(Claude Desktop 등)에서 열려야** 하면 이걸 써라. `@modelcontextprotocol/ext-apps`(sdk peer
       dep ≥1.29; export = 클라이언트 `.`[`App`]·`./app-bridge` · 서버 `./server`). 두 층 다 맞아야 열린다:
       - **서버측**: 도구 `registerAppTool(server, name, {…, _meta:{ui:{resourceUri:"ui://<ns>/<app>.html"}}}, cb)`
         (cb 는 그대로 JSON 반환 `{content:[{type:"text",text:JSON.stringify(data)}]}`) + 그 uri 의
         `registerAppResource(server, title, uri, {mimeType:RESOURCE_MIME_TYPE}, readCb)`. **readCb =
         `readFileSync(dist/<app>.html)`**(아래 번들된 클라이언트 App). MIME `text/html;profile=mcp-app`. (read 도 게이트.)
       - **클라이언트 App**(`ui/<app>.{html,js}`): html 셸 = `<div id="app"></div>` + `<script type="module"
         src="./<app>.js">`. js = lifecycle — `import { App } from "@modelcontextprotocol/ext-apps"` →
         `const app = new App({name,version})` → `app.ontoolresult = draw`(**connect 전 등록** — 호스트가 푸시하는
         초기 도구 결과) → `app.connect().then(()=>{ if(!done) app.callServerTool({name,arguments:{}}).then(draw) })`
         (폴백) → `draw(result)`: `result.content` 의 text(JSON) 파싱 → **순수 render(`renderXHTML(data)`)** →
         `root.innerHTML = …`. 차트=인라인 SVG. (다른 도구 데이터가 더 필요하면 `app.callServerTool` 로 받아 합성.)
       - **(상호작용 뷰어 — v4, #12)**: 정적 1회 렌더를 넘어 **클릭 drill-down·뷰 전환**이 필요하면, HTML 문자열엔
         인라인 핸들러를 절대 넣지 말고(CSP) **번들 JS 가 `root.addEventListener("click", …)` event delegation** 으로
         `data-*` 속성(예: `data-item-id`·`data-wikilink`·`data-nav-back`)을 가로채 `app.callServerTool` 재호출 →
         순수 render 로 `root.innerHTML` 교체. **한 iframe 뷰 라우터**(home↔detail 뷰 스택 + "뒤로")로 SPA 처럼 동작.
         **본문/다이어그램 렌더는 라이브러리 0**(CSP 가 marked/mermaid 의 eval·dynamic-import 차단) → **순수 hand-rolled
         모듈**(`md-render.js`·`mermaid-svg.js`: 데이터-in→HTML/SVG-string-out, `node:fs` 0)로 빼 서버·클라·smoke 공유+
         node 단위검증. SVG 는 `createElementNS`(DOM) 아닌 **문자열**로(순수·공유·테스트 — svgBars 와 동형, 같은 CSP-safety).
       - **(다단 라우팅·정렬·새로고침 — v5, #13)**: drill-down 이 2단(목록→상세)을 넘으면 라우터를 **뷰 프레임 스택**으로
         (예 home↔category↔item, 각 프레임이 자기 데이터·정렬상태 보유). **카드 클릭**=`data-category`→그 카테고리 도구 호출.
         **정렬**=헤더 `data-sort` th 클릭 → **보유 payload 를 재페치 없이 재정렬**(desc=asc 의 정확한 역순=결정론, 안정
         타이브레이크). **새로고침**=`data-nav-refresh` → 현재 뷰 도구 재호출(라이브 데이터 갱신·캐시 payload 폐기). 전부
         같은 event delegation(인라인 핸들러 0). 헤더 chrome(뒤로+새로고침)는 순수 render 가 app/http 두 모드 통일.
       - **(인라인 SVG 차트 — v6, #14)**: 시각화(분포·추세)는 **순수 문자열 SVG 렌더 함수 패밀리**로 — `svgDonut`
         (`stroke-dasharray` 도넛 링: 세그먼트 누적 dashoffset+rotate(-90)+중앙 total+범례)·`svgSparkline`(`polyline`
         선+`polygon` area+`circle` dots)·`svgHBars`(가로 막대). svgBars/md-render/mermaid-svg 와 **동형**(데이터-in→
         SVG-string-out·`node:fs` 0·라이브러리 0[CSP]·서버/클라/smoke 공유). **빈/단일점 입력 graceful**(throw 0·빈 상태
         메시지). 차트 데이터는 status_dashboard payload 의 `charts` 키로 실어 보내고(클라 App 무변경 — render 가 읽음),
         **색은 colorOf 콜백+render 팔레트**(데이터엔 색 0). 차트는 정적 표시(상호작용 불요 시) — 클릭이 필요하면 위 delegation.
       - **번들**: `npm i -D vite vite-plugin-singlefile`. `vite.config.js`(viteSingleFile, root=ui, outDir=../dist,
         emptyOutDir:false, input=env.INPUT). 각 app `INPUT=ui/<app>.html vite build` → **`dist/<app>.html`**
         (ext-apps 클라이언트 + app JS + CSS 전부 **인라인 단일 HTML**, 외부 CDN 0). `npm run build` = 데이터레이어
         산출물(게이트 마커) **+ UI 번들** 둘 다.
       - **왜 정적이 안 되나**: 정적 HTML 은 클라이언트 부트스트랩(`connect` 핸드셰이크)이 없어 **호스트가 App
         세션을 못 만들어 미렌더**(#10 이 서버측만 맞고 정확히 안 열림). 클라이언트 App 의 `connect()` 가 세션을 연다.
       - **이게 ponderloft m1 정통.**
     - **(B) 로컬 `--http 127.0.0.1:PORT`**(`node:http`) — **로컬 dev/curl 검증만** 필요할 때. `GET /` 가 순수
       render 로 full-page HTML(데이터 박힘). 포트 0 → 실제 URL stderr 출력(smoke 파싱). 게이트시 503. **(B)는
       호스트에서 안 열린다**(별도 HTTP 서버) — 호스트 열림이 목표면 (A) 필수(#9→#10→#11 교훈).
4b. **(선택) 쓰기 도구 — deny-by-default 게이트(v7, #15)**. 도구가 데이터를 read-only 노출을 넘어 **소스를 편집**해야
   하면(예: 위키 .md 저장), read 불변(②)을 깨지 말고 **별도 writer 모듈 `src/save.js`** 로 격리하고 **m1 게이트 패밀리**를
   따른다(안전 최우선):
   - **G1 deny-by-default 등록**: `const allowWrite = process.env.ALLOW_WRITE==="1" && !isHttp` 일 때만
     `server.registerTool("<x>_save", …)` → 안 켜면(또는 --http) `tools/list` 에 **아예 없음**(MCP 차원 읽기전용 기본).
     호스트 config 의 `"env":{"ALLOW_WRITE":"1"}` 로 사용자가 명시 활성(요약에 안내).
   - **G2 경로 confine**: `resolveDoc`(렉시컬: `..`·절대경로·소스밖·비안전문자 거부, **존재 파일만**) +
     **`realpathSync`** 로 심링크 탈출까지 차단(real path 가 소스 루트 안·기대 확장자[.md] 확인). 실패 → `reason:"path"`.
   - **G3 서버 권위**: 클라가 건드리면 안 되는 부분(frontmatter 등 메타)은 클라가 못 보냄 — 서버가 **디스크의 그 부분을
     verbatim 재부착**(`splitX(현재파일).meta + 클라body`). 클라 body 에 가짜 메타가 있어도 authoritative 는 디스크 것
     (첫 블록) → 가짜는 body 로 흡수(주입 무효).
   - **G4 낙관 동시성**: 클라가 load 시 받은 `baseSha256`(전체 파일 sha) != 현재 디스크 sha → `reason:"conflict"`
     (writeFileSync **전** 거부). read 측(`getDoc`)이 `sha256` 을 함께 반환(base 출처).
   - **G6 audit + git**: 성공 시 audit 한 줄(JSONL — `dist/`[gitignored] 권장). `commit` 파라미터(**기본 false** — 데모
     스팸·smoke 히스토리 오염 방지) true 면 **변경 파일만 explicit pathspec**(`git add -- <rel>`·`git commit -m … -- <rel>`,
     **`git add -A` 절대 금지**). git 인자는 **순수 빌더**(`buildGitAddArgs`/`buildGitCommitArgs`)로 빼 smoke 가 단위검증.
   - 반환 `{ok:true, bytesAfter, sha256After, committed}` | `{ok:false, reason:"conflict"|"path"|"gate"}`. **가짜 ok 금지**
     (거부는 실제 ok:false·쓰기 0). writer 는 LLM/네트워크 0(writeFileSync·git 로컬만).
   - **클라 편집 UI(A 모드)**: `probeCanWrite(app)` = 거부될 쓰기 호출(존재하지 않는 ref → path)로 도구 존재 탐지
     (결과 반환=writable·throw=read-only) → canWrite 일 때만 `✎ 편집` affordance. 편집=in-place **textarea(editBody)** +
     **디바운스 라이브 미리보기**(순수 render 재사용 — **preview pane 만** 갱신해 textarea 포커스 보존)·메타 read-only 표시·
     저장 후 재로드·실패 reason 표시·**dirty 가드**(미저장 나가기 confirm). 인라인 핸들러 0(CSP)=번들 event delegation
     (`data-edit`·`data-edit-save`·`data-edit-cancel`). 읽기전용 보존: canWrite=false 면 에딧 코드가 번들에 있어도 inert.
5. **smoke** `scripts/smoke.js` (= 코드의 lint). SDK `Client` 로 서버 stdio spawn →
   `tools/list`(개수·이름 집합) + 각 도구 `tools/call` → **동치**(도구결과 == smoke 가 직접 호출한 데이터레이어
   재계산 — **고정 숫자 금지**) + **negative**(잘못된 입력 → `isError`) + 게이트(산출물 존재).
   - **(A) ext-apps App 모드면**: `tools/list` 의 App 도구에 **`_meta.ui.resourceUri == 기대 uri`**(비-App 도구는
     null) + `resources/list` 에 그 uri + `client.readResource(uri)` 가 **번들된 클라이언트 App HTML 실측**(v3 교정):
     mime `text/html;profile=mcp-app` · `<!doctype html` · **`<script type="module"`**(번들된 클라이언트 App —
     정적엔 없는 핵심 차이) · ext-apps 클라이언트 흔적(`callServerTool`/도구명 등 번들 JS 안) · 인라인 CSS(STYLE 변수)/
     SVG(차트 쓰는 app 만 — 안 쓰면 tree-shake 로 없을 수 있음, 정직히 미요구) · **외부 리소스 참조(src/href/url=
     http) 0**. (★ 단순 substring `cdn`/`http` 스캔 금지 — 번들 lib 에 https 문자열[json-schema $id·UA "Cloudflare"
     감지]이 들어가지만 **리소스 로드가 아님**=CSP 무관. 반드시 **리소스 참조** 패턴으로 판정 = false-positive 회피, #11.)
     게이트 negative 는 산출물 숨겨 도구 `isError` + 리소스 read 가 게이트 HTML(번들 script 없음) 확인 후 복원
     (별도 측정 — smoke 안서 dist 삭제 금지, 복구 가능해도).
   - **(B) 로컬 HTTP 모드면**: http spawn → `GET /` 200·`text/html`·통계 포함·`GET /item/<bogus>` 404.
   - **(F) 쓰기 게이트면(v7, #15)**: ① **gate OFF**(env 미설정·기존 stdio client) `tools/list` 에 쓰기 도구 **부재**(읽기전용
     기본). ② **gate ON**(별도 stdio client `env:{...process.env, ALLOW_WRITE:"1"}` spawn) = 도구 +1·**라운드트립 무손실**
     (같은 body 저장 → `sha256After === base`)·**실제 편집**(수정 body → 재로드 일치)·**conflict 거부**(잘못된 baseSha →
     `ok:false reason:"conflict"`·파일 불변)·**path 거부**(`../` 탈출 → `reason:"path"`)·**G3 서버 권위**(주입 메타 무효)·
     audit 마지막 줄. ③ **단위**(node): split 무손실·sha 결정론·**git args explicit pathspec**(`--`·rel·`-A`/`.` 부재). ④
     **부수효과 격리**: 검증 임시파일은 **카운트 미집계 위치**(소스 루트 하위 비-집계 폴더)에 smoke 가 생성·`finally` 삭제 →
     **실데이터 무변경**(git clean). ⑤ `commit:true`(실 git) 은 **smoke 가 안 돌림**(히스토리 오염) — buildGit*Args 단위+audit 로 증명.
   끝에 자식 프로세스 정리.
6. **verify_command** (spec §). 정적 grep — 도구 수·**데이터레이어 순수성**(`! grep -Ei
   'anthropic|openai|fetch\(|https?://|api[_-]?key'`)·(뷰면) **외부 CDN 0**(`! grep 'src="https?://|cdn'`) —
   + `npm run build` + `npm run smoke`. 전부 통과 = spec 준수.
7. **커밋·기록**. 각 의미 단계마다 commit(**명시 경로만, `git add -A` 금지**; `dist/`·`node_modules/` ignore
   확인). 완료 시 activity(op=build, 5W1H, **실측 수치**) + sprint.md 로그/결과 + [[index]].

## 검증절 (PASS / FAIL 판정법)
이 skill 로 만든 빌드가 완료(PASS)이려면 **전부** 충족(하나라도 실패 = FAIL → 고치고 재판정, 가짜 PASS 금지 §10):
1. **빌드 게이트**: `( cd services/<id> && npm run build && test -f dist/<artifact>.json )` → 산출물 생성.
2. **smoke**: `( cd services/<id> && npm run smoke )` → **전부 PASS**(tools/list 개수·이름 · 각 tools/call 동치 ·
   negative isError · 게이트 · **App 모드면 `_meta.ui.resourceUri`·resources/list·resources/read 가 번들 클라이언트
   App HTML[`<script type=module`·App 흔적·인라인 CSS/SVG·외부 ref 0] 실측** · **순수 hand-rolled 렌더 모듈은 node 에서
   직접 단위검증**[md→기대 DOM·mermaid→SVG/null·**차트 함수→비어있지 않은 `<svg>`+빈/단일점 graceful**] · 상호작용이면
   번들에 data-* 흔적 · **enumerate 면 카운트==목록 동치[`total==computeStats[key]`]·정렬 결정론[asc==desc.reverse]·ref
   라운드트립** · **집계(차트)면 Σbuckets.n==computeStats[key] 동치[payload 의 charts·node 단위 둘 다]·버킷 정렬 결정론·
   번들에 차트 마크업 흔적[chart-donut 등]** · **쓰기 게이트면 gate OFF=도구0·ON=도구+1·라운드트립 무손실[sha 불변]·
   conflict/path 거부[실제 ok:false·가짜 ok 0]·G3 서버권위·audit·git args[-A 부재 단위]·검증 임시파일 finally 삭제[실데이터 무변경]**).
   실측 PASS/총 수를 activity 에 기록(예: #8 8/8 · #9 22/22 · #10 29/29 · #11 30/30 · #12 63/63 · #13 85/85 · #14 104/104 · #15 121/121[+게이트 negative 실측·라운드트립 무손실]).
3. **데이터레이어 순수성**: `! grep -rEi 'anthropic|openai|claude|fetch\(|https?://|api[_-]?key' services/<id>/src/<data>.js`
   → 매치 0(LLM/네트워크 0 증명). (뷰면 순수 `render-html.js` 외부 CDN grep 도 매치 0 + `node:fs` 의존 0[브라우저
   번들 가능]. **번들 산출물 `dist/<app>.html`** 은 외부 **리소스 참조**[src/href/url=http] 0 으로 판정 — 번들 lib 의
   https 문자열은 무관[#11].)
4. **코드↔위키 분리(§0.1)**: 코드는 `services/<id>/` 에만 — `! find wiki -path '*/projects/*' -name '*.js' -o -name 'package.json'`
   류로 **위키 안 코드 0** 확인. `dist/`·`node_modules/` 미추적(`git status` 깨끗).
5. **게이트 negative**(정직): 산출물 숨기면 도구 `isError`(+뷰 503) 확인 후 복원.
6. **spec 정합**: spec 의 verify_command 전부 통과(도구 수·데이터 계약 == 코드).
- **정직(§10) 함정(v4, #12)**: (가) **hand-rolled 기능은 지원 범위를 정직히** — 일부만 되면 "전부 되는 척" 금지.
  예: mermaid 는 flowchart/graph 만 SVG, 그 외(sequence 등)는 **라벨 단 코드블록 fallback**(null 반환→fallback). 어떤
  타입이 SVG·어떤 게 fallback 인지 명시. (나) **verify-grep 대상 소스에 null 바이트 금지** — 토큰 보호용 센티넬 등을
  `\0` 로 쓰면 grep 이 파일을 **바이너리로 취급**해 `grep -q` 게이트가 조용히 깨진다(smoke FAIL 로 드러남, #12).
  센티넬은 ASCII/PUA escape(`String.fromCharCode(0xE000)`)로. (다) **런타임 생성 토큰은 정적 grep 으로 못 잡음** —
  예 `--op-${op}` 는 소스/번들에 `--op-build` 리터럴이 없다 → verify 는 `--op-`(정적 부분)·소스 객체명으로 판정.
- **정직(§10) 함정(v5, #13)**: (라) **현실 데이터가 가정한 계약과 다르면 계약을 현실에 맞춰라**(가짜 파싱 금지) —
  task/spec 이 "frontmatter 에서 status 파싱"을 가정했으나 실제 파일엔 frontmatter 가 **없을 수 있다** → 먼저 **실측**
  (head -1), 있으면 우선 쓰되 **없으면 현실 신호로 결정론 파생**(폴더명 타임스탬프·미완료 체크박스 등)·**신호가 아예
  없는 필드는 ""**(그럴듯한 값 날조 0). spec 의 계약 문구도 현실에 맞게 고친다(CLAUDE.md "규약·본문 충돌 시 본문 우선").
  (마) **카운트==목록 동치를 smoke 불변으로** — enumerate 면 카드 숫자와 목록 길이가 **같은 폴더 규칙**에서 나오게 하고
  (`total==computeStats[key]`) node 단위로 실측. 한쪽만 namespace 빠뜨리면 카드≠목록 = 조용한 드리프트(가짜 일관).
  (바) **파생 신호 매칭은 줄머리 앵커로 정밀히** — 예 "미완료 체크박스"를 `/- \[ \]/` 로 잡으면 본문이 그 패턴을 **prose 로
  언급**(이 규칙을 문서가 설명)만 해도 오탐(#13 에서 status 가 잘못 "진행"). `/^[ \t]*- \[ \]/m`(줄머리)로 앵커 + smoke 회귀.
- **정직(§10) 함정(v7, #15)**: (사) **verify-grep 은 코드 형태로 정밀히 — 규칙의 prose 설명을 매칭하지 마라**(바와 동족) —
  예 explicit-pathspec 검증으로 `grep 'add -A'` 하면 **주석의 "`git add -A` 금지" 설명**을 오탐한다(코드는 명시 경로인데
  FAIL). 코드 형태(따옴표 친 `"-A"` 리터럴)로 매칭하거나 권위 검증은 **smoke 단위**(`!args.includes("-A")`)에 둔다. (아)
  **쓰기 smoke 는 부수효과를 격리** — read smoke 와 달리 쓰기는 디스크를 바꾸므로 **검증 임시파일을 카운트 미집계 위치**에
  smoke 가 생성하고 `finally` 삭제(실데이터·git 무변경). 절대 실제 콘텐츠 파일을 smoke 가 저장해 더럽히지 말 것. (자)
  **게이트 negative 는 "거부됨"을 실측** — conflict·path 를 **실제로 ok:false** 받는지 보고, 라운드트립은 sha 불변으로
  무손실 증명. "안전하다" 말하지 말고 거부를 재현. (차) **실측 못 하는 경로는 정직히 경계** — `commit:true` 실 git 커밋은
  히스토리를 오염시키므로 smoke 가 **안 돌리고**, explicit-pathspec 불변은 순수 인자빌더 단위+audit 로만 증명(smoke 가
  커밋을 만들지 않음을 명시). 마찬가지로 호스트 iframe 실렌더·실제 편집 클릭은 **사용자 영역**(서버는 도구·UI 노출까지만 주장).
- **정직(§10)**: smoke FAIL 이면 **FAIL 로 기록**하고 수정. 안 보이는 뷰를 "보인다" 하지 말 것 — (B) 로컬
  HTTP 뷰는 curl 200·내용 포함으로 실측. **(A) ext-apps App 은 "서버는 UI 리소스(= 번들된 ext-apps 클라이언트
  App HTML)를 올바르게 노출"(tools `_meta.ui`·resources/read 가 `<script type=module`·App 흔적·외부 ref 0)까지만
  실측 주장 — 호스트(Claude Desktop) iframe 실렌더="열림" 자체는 서버서 확인 불가 → 사용자 확인 영역**(#10~#11
  정직 경계). **단 "서버측 노출"이 곧 "열림"은 아니다**(#10 = 서버측 노출 O 였는데 정적이라 안 열림) — App 모드면
  반드시 (A)의 **번들 클라이언트 App** 요건까지 충족해야 실제로 열린다. 정량값은 실제와 일치(verify_command 가 잡게).

## 관련
- 정본 = 루트 `CLAUDE.md` §0.1(코드/위키 분리)·§6(build)·§8(build op·activity 경계)·§10(정직).
- 시연 = [[activities/2026-06-24-172006-build-m1-mcp-dashboard]](#8 MVP)·[[activities/2026-06-24-174048-build-dashboard-view-3-tools]](#9 뷰+도구2[B 로컬HTTP])·[[activities/2026-06-24-184928-build-ext-apps-mcp-app]](#10 ext-apps App[A 정적], v2 dogfood)·[[activities/2026-06-24-195617-build-ext-apps-client-app]](#11 **번들 클라이언트 App**[A 교정], v3 dogfood-fix)·[[activities/2026-06-24-204640-build-rich-viewer-redesign-nav]](#12 **상호작용 뷰어**[클릭 drill-down·hand-rolled md/mermaid·앱내 네비], v4 dogfood)·[[activities/2026-06-24-211852-build-card-drilldown-category-refresh]](#13 **카드 drill-down + enumerate + 정렬/새로고침**[다단 라우팅·카운트==목록 동치], v5 dogfood)·[[activities/2026-06-24-215349-build-inline-svg-charts]](#14 **인라인 SVG 차트 3종**[donut·sparkline·hbars·집계 Σ==카운트 동치·순수 SVG 렌더 패밀리], v6 dogfood)·[[activities/2026-06-24-222745-build-gated-page-editing]](#15 **게이트된 편집**[read→write 확장·deny-by-default 게이트 G1~G4·G6·canWrite 프로브·게이트 negative 실측], v7 dogfood, m1 parity 도달).
- 짝 위키유지 skill = [[skills/ingest-source]]·[[skills/query-synthesize]]·[[skills/lint]] · 연산 개념 = [[concepts/wiki-operations]].
- [[index]]
