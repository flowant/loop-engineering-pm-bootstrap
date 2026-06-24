# sprint #8 — m1-mcp-app-dashboard 부트스트랩: 첫 프로젝트 namespace + 로컬 MCP 서버 대시보드 scaffold (build)

> 범위 = **프로젝트 전용**(첫 프로젝트 namespace `projects/m1-mcp-app-dashboard/`). §6 대로
> 프로젝트 전용 sprint 라 `wiki/projects/m1-mcp-app-dashboard/sprints/` 아래 산다(공통 `wiki/sprints/` 아님).
> 관련: [[index]] · 직전 activity=[[activities/2026-06-24-153746-remove-log-absorb-timeline]] ·
> 직전 sprint(공통 #7)=[[sprints/2026-06-24-151449-remove-log-absorb-timeline/sprint]] ·
> 프로젝트 README=[[projects/m1-mcp-app-dashboard/README]] · spec=[[projects/m1-mcp-app-dashboard/spec]]
> 연산 = **build**(새 op — 위키 유지 4 연산[ingest/query/lint/refactor] 과 별개, **코드 제품 산출**).

## 목표
사용자 목표(verbatim): **"`m1-mcp-app-dashboard` 프로젝트를 만들어서, 로컬 MCP 서버 형태의
대시보드를 빌드한다."** (실제 ponderloft m1 대시보드의 간략판 — 로컬·단순.) 이번 sprint 은 그
**MVP scaffold + 첫 도구(status_dashboard) + smoke 테스트**까지.

지금까지 데모(sprint #1~#7)는 전부 **위키 유지**(ingest·query·lint·refactor)였다. **이번이
메서드론을 실제 제품 빌드에 처음 적용** — 위키 유지 → 코드 빌드로 확장.

## recall (§9)
- 시간축 스캔(`ls -1d wiki/activities/*.md wiki/sprints/*/ | sort`): #1~#3 ingest, #4~#5 query,
  #6 lint, #7 refactor(log.md 제거). 누적 source 3·concept 7·skill 3·sprint 7·activity 8.
- 직전 #7 retro 다음 후보 (3) **"첫 프로젝트 namespace 시연(공통 자산만 6 sprint — projects/ 아직 빈 채)"**
  → 이번 sprint 이 그것 + 코드 빌드까지.
- **projects/ 는 아직 비어 있음**(README.md 만) → 이번이 첫 namespace. §2.3/§4 격리 규칙 첫 적용.
- skill 진화 규율(#1·#4·#7 동형): 새 op 1회차는 자율(2회+) 미충족·사람-지시 없으면 skill 미생성(정직).
  build 도 1회차 → 같은 판정 예상.

## G1 판정 — 프로젝트인가 공통인가 (매뉴얼 미문서 결정 · 이번 헤드라인의 하나)
지금까지 모든 작업은 `wiki/sprints/`(공통)였다. **이번은 특정 제품(m1-mcp-app-dashboard) 빌드**라
공통 자산이 아니다 → **프로젝트 namespace 생성**(§2.3/§4).

**판단 근거(제품-specific · 격리 가치)**:
- **제품-specific**: status_dashboard 도구·MCP 서버·데이터레이어는 *이 제품에만* 의미. 다른 가상
  프로젝트가 재사용할 공통 자산(skill·concept)이 아니다.
- **격리 가치**: 코드(services/)·spec·project sprint 가 한 namespace 로 묶여 다른 작업과 섞이지 않음.
  §2.2 승격 룰("2개+ 프로젝트가 쓰면 공통") 역(逆) — **기본 = 프로젝트 전용**.
- **매뉴얼 갭(G11, 보고)**: §2.2 승격 룰은 **skill/concept 승격만** 다루고 **"어떤 목표가 프로젝트를
  새로 만드나"(프로젝트 *생성* 기준)는 미문서**. 이 판단(제품-specific·격리 가치·재사용 의도 없음)을
  retro 에 정직히 갭으로 보고(정본 수정 권한 밖 — schema 에만 반영 가능).

## 코드는 어디 사는가 — repo 루트 `services/<project-id>/` (★ 위키 안에 코드 두지 마라 ★)
- **코드 = 위키 콘텐츠 아님** → `wiki/` 안에 절대 안 둠. repo 루트 **`services/m1-mcp-app-dashboard/`**.
- **위키 아티팩트(markdown)만** `wiki/projects/m1-mcp-app-dashboard/`(spec·README·sprint·concept).
- 이 분리 = ponderloft 정통(코드 `services/<biz>/<type>/<name>/` vs 위키 `wiki/businesses/<biz>/`)의 PoC 판.
- **schema(CLAUDE.md) 에 이 분리 명문화**(§1 디렉터리 맵에 `services/` 추가 + 코드/위키 분리 절) — C2.
- **검증 게이트 이원화(G14)**: 위키 페이지 = lint/round-trip · **코드 = smoke/결정론** (같은 정직 원리, 다른 게이트).

## Methodology-first (m1 빌드 핵심 교훈 — Run 직행 금지)
빌드 코드 전에 **먼저 spec 을 쓴다**(C3): `projects/m1-mcp-app-dashboard/spec.md` — 무엇을 빌드하나
+ **`verify_command`**(결정론 grep: 도구 수·existsSync·LLM-0·smoke). 그 다음 Run(빌드). spec 없이
Run 직행하면 SSoT 드리프트(실제 m1 s9 교훈).

## 빌드 대상 (MVP — 로컬·단순, 실제 m1 의 본질만)
- **로컬 stdio MCP 서버** — 공식 `@modelcontextprotocol/sdk`. **stdio only**(터널·OAuth·HTTP·bearer·원격 전부 제외).
- **결정론 데이터레이어** — 이 repo 자기 자신의 `wiki/` 를 읽어 통계 JSON 산출(sprint·activity·skill·
  concept·source·project 카운트). frontmatter/glob/count, **LLM 0**, read-only. (자기참조 = 이 위키가
  자기 상태를 MCP 로 노출 — m1 이 ponderloft 노출한 것의 미니어처.)
- **도구 1개**: `status_dashboard` — 위 통계 반환.
- **빌드 게이트 불변식**: 빌드 산출물(`dist/wiki-stats.json`) 존재해야 도구가 데이터 제공(`existsSync` 게이트).
  `npm run build` 가 smoke 의 선행조건.
- **smoke**: `npm run smoke` = stdio JSON-RPC `tools/list` + `tools/call`(status_dashboard) 통과 = **코드의
  결정론 검증 게이트**(위키 lint 에 해당). **smoke PASS 가 이번 sprint 종료조건.**

## checkpoint
- [x] C0: sprint #8 생성(프로젝트 sprint) + recall + G1 판정 + 설계 결정 명시. (이 파일)
- [x] C1: 프로젝트 namespace 정식 생성 — `projects/m1-mcp-app-dashboard/README.md` + 폴더 골격 + [[index]] Projects 절 등록.
- [x] C2: schema 갱신(CLAUDE.md §0/§0.1/§1/§8/§9) + repo 루트 `.gitignore`(node_modules·dist·.obsidian).
- [x] C3: spec-first — `projects/m1-mcp-app-dashboard/spec.md`(verify_command 포함). Run 전.
- [x] C4: 빌드 scaffold — `services/m1-mcp-app-dashboard/`(package.json·데이터레이어·build·MCP 서버·status_dashboard·smoke). npm install + npm run build + smoke PASS 8/8 + verify_command 4/4.
- [x] C5: smoke 실행(PASS/FAIL **실측** = PASS 8/8) + verify_command 전체 실행(4/4) + activity(5W1H) + [[index]] 등록.
- [x] C6: retro(G1·코드위치·methodology-first·매뉴얼 갭) + 진화 판정(build 1회차) + [[index]] 갱신 + lint(끊긴링크 0·task 5 생성·시간축 스캔 개선).

## task 인덱스
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/tasks/T1-namespace-schema]] — namespace 정식화 + schema(services/ 분리) + .gitignore.
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/tasks/T2-spec]] — spec-first(verify_command 포함, Run 전).
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/tasks/T3-build]] — 데이터레이어→build→MCP 서버→status_dashboard.
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/tasks/T4-smoke-activity]] — smoke 실측 + verify_command + activity.
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/tasks/T5-retro]] — retro + 진화 판정 + index.

## 로그 (sprint 내부 — 프로세스 op 시간축, §8)
- C0: sprint #8 생성(첫 **프로젝트 sprint** — projects/m1-mcp-app-dashboard/sprints/ 아래). recall = #7 retro 후보③(첫 namespace)·projects/ 빈 상태. G1 판정(제품-specific·격리 가치 → 프로젝트, 매뉴얼 갭 G11). 설계 결정(코드 services/·spec-first·MVP 빌드 대상·build 게이트) 명시.
- C1: namespace 정식화 — projects/m1-mcp-app-dashboard/README.md(목표·코드/위키 분리·구조·MVP 대상·상태) 작성 + [[index]] Projects 절 등록(첫 프로젝트 등장, "아직 없음" placeholder 대체).
- C2: schema(CLAUDE.md) 갱신 — §0 에 services/ 계층 + **§0.1 코드↔위키 분리 절 신설**(코드=services/<id>/·위키=wiki/projects/<id>/·검증 게이트 이원화 lint↔smoke·매뉴얼 갭 보고). §1 디렉터리 맵에 services/·.gitignore 추가. §8 op 어휘집에 **build**(헤드라인) 추가 + 시간축 스캔 glob 에 projects/*/sprints/*/ 포함(§8·§9 정합 — 첫 프로젝트 sprint 가 스캔에 잡히게). + repo 루트 .gitignore(node_modules·dist·.obsidian) 생성 → .obsidian 오커밋 구조적 차단(status `!!`).
- C3: **spec-first**(Run 전) — projects/m1-mcp-app-dashboard/spec.md 작성. 데이터레이어 계약(6 키 glob 정의·현재 스냅샷 8/8/3/7/3/1)·빌드 게이트(dist/wiki-stats.json existsSync)·smoke 게이트 5 점검(특히 #4 동치 검증=드리프트 차단)·**verify_command 4개**(도구 수 grep·LLM-0 grep·빌드 산출물·smoke). methodology-first 규율(spec 없이 Run 직행 금지) 준수.
- C4: **빌드**(services/m1-mcp-app-dashboard/, SDK @modelcontextprotocol/sdk 1.29.0). 데이터레이어 wiki-stats.js(LLM 0·read-only)→build.js(dist/wiki-stats.json)→server.js(McpServer stdio·status_dashboard·existsSync 게이트)→smoke.js(SDK Client). **실측**: build 산출물 {8,8,3,7,3,1} = spec 스냅샷 일치 · **smoke PASS 8/8** · **verify_command 4/4**(게이트 negative test=dist 숨기면 isError 확인). **드리프트 2건을 verify_command 가 잡음**: (1) grep count=2 — server.js 주석에 도구명 리터럴 중복 → 주석 재작성으로 1 정정 (methodology-first 의 verify_command 가 실제로 작동함을 시연) · (2) negative test 하네스 cwd 버그(코드 무관)로 dist mv 복원 누락 → 즉시 복원(정직: 내 테스트 실수도 기록). node_modules·dist 는 .gitignore 로 미추적 확인.
- C5: activity(5W1H) `activities/2026-06-24-172006-build-m1-mcp-dashboard.md` 작성(헤드라인 build op → activity 파일, §8 경계). 사람 프롬프트 verbatim·LLM 요약·실측 결과(smoke 8/8·verify 4/4·드리프트 2건). [[index]] Activities 절 등록. (이 activity 생성으로 위키 activities=9 — dist 스냅샷 8 은 빌드 시점값, 도구는 live.)
- C6: retro(아래 회고 절) + 진화 판정(build 1회차 → skill 미생성, 정직). 종료 검증 lint(빠른 lint)가 2건 포착·정정: ① task 파일 T1~T5 미생성 dangling 5건 → 생성으로 닫음(sprint 종료 시 dangling=실제 결함) · ② 시간축 스캔 `| sort` 폴더-그룹핑(프로젝트 sprint glob 노출) → 타임스탬프 전역 정렬로 §8/§9 개선. 끊긴 링크 최종 0.

## 결과 (종료)
**목표 달성 — smoke PASS 8/8 = 종료조건 충족(실측)**:
1. **첫 프로젝트 namespace** ✓ — `wiki/projects/m1-mcp-app-dashboard/`(README·spec·sprint·tasks). projects/ "아직 없음" → 첫 실체.
2. **코드 위치 분리** ✓ — 코드 = `services/m1-mcp-app-dashboard/`(위키 밖), 위키 아티팩트 = `wiki/projects/...`. schema §0.1 명문화.
3. **spec-first** ✓ — 빌드 전 [[projects/m1-mcp-app-dashboard/spec]](verify_command 포함) 작성. Run 직행 안 함.
4. **로컬 stdio MCP 서버 + status_dashboard** ✓ — McpServer(SDK 1.29.0). 데이터레이어 wiki/ read-only(LLM 0). existsSync 빌드 게이트.
5. **smoke 게이트** ✓ — `npm run smoke` **PASS 8/8** + **verify_command 4/4**(게이트 negative 포함).

**됐다**: 위 5개 전부 실측. 빌드 산출물 `{8,8,3,7,3,1}` = spec 스냅샷 일치.
**안 된 것/정직**:
- **dist 스냅샷은 빌드 시점값**(현재 live = activities 9, dist = 8). 도구는 live 반환이라 재빌드 시 9. "대시보드=마지막 빌드 스냅샷" 아님을 명확화(도구 live·산출물은 게이트).
- **MVP 한계**: 도구 1개·뷰 없음·원격/OAuth/HTTP 전부 제외(로컬 stdio only). list·item·뷰는 sprint #9.
- **verify_command 가 드리프트 2건 포착**(아래 교훈 4): 주석 리터럴 중복 1·내 테스트 하네스 cwd 실수 1 — 둘 다 정직 기록·정정.
- **빠른 lint 가 2건 포착**: task 파일 5 미생성 dangling(종료 시 닫음)·시간축 스캔 폴더-그룹핑(타임스탬프 정렬로 개선).

## 회고
**교훈 1 — build = 첫 코드 op(위키유지→제품빌드 확장)**: #1~#7 은 전부 위키 유지(ingest/query/lint/refactor).
#8 은 메서드론을 **실제 코드 제품**에 처음 적용 — 같은 루프(sprint→spec→Run→검증→activity→retro→진화)가 코드에도
돈다. 다른 건 **위치(`services/` 위키 밖)와 게이트(lint→smoke/결정론)**뿐, 정직 원리(§10)는 동일. 메서드론이
markdown 위키를 넘어 코드로 확장됨을 시연.

**교훈 2 — G1: 무엇이 프로젝트를 만드나(매뉴얼 미문서 결정)**: §2.2 승격 룰은 **skill/concept 승격**(2개+ 프로젝트가
쓰면 공통)만 다루고 **프로젝트 *생성* 기준은 미문서**. 이번 판단 근거를 명문화: **제품-specific**(status_dashboard·MCP
서버는 이 제품에만)·**격리 가치**(코드+spec+sprint 한 namespace)·**재사용 의도 없음**(공통 자산 아님) → 프로젝트.
역으로 **기본 = 프로젝트 전용, 공통은 2개+ 쓸 때 승격**(§2.2 의 역방향이 곧 생성 기준). → **갭 G11 보고**.

**교훈 3 — methodology-first 가 실제로 드리프트를 막는다(verify_command 작동 시연)**: spec 을 Run 전에 쓰고
verify_command 를 박았더니, 빌드 직후 그 verify_command 가 **실제 드리프트를 잡았다** — server.js 주석이 도구명
리터럴을 중복 보유(grep count 2≠1). 추상적 "spec 먼저"가 아니라, **검증 명령이 코드와 spec 의 불일치를 기계적으로
포착**함을 실측. spec 없이 Run 했으면 이 불일치를 못 봤을 것(실제 m1 s9 교훈의 PoC 확증).

**교훈 4 — 정직: 가짜 PASS 안 만들고, 내 실수도 기록**: smoke 8/8 은 동치 검증(도구결과==데이터레이어 재계산)으로
고정 숫자 날조를 원천 차단. 또 negative test 중 **내 테스트 하네스의 cwd 버그**로 `mv dist` 복원이 누락된 것을
숨기지 않고 즉시 복원·기록(§10 "실패도 기록"). 코드 게이트도 위키 lint 와 같은 정직 규율에 묶임.

**교훈 5 — 첫 프로젝트 sprint 가 시간축 스캔의 숨은 버그를 노출**: 프로젝트 sprint(`projects/*/sprints/`)가 생기자
기존 `ls ... | sort` 가 **폴더 prefix 로 그룹핑**(공통/프로젝트가 시간순 안 섞임)되는 게 드러남 → 타임스탬프 추출
정렬로 §8/§9 교체. **새 구조가 기존 도구의 가정을 깨면 그 자리에서 고친다**(lint-driven hygiene).

**진화 판정(§6-5)**: build **1회차** → 자율(2회+) 미충족. 사람도 "스킬로 만들라" 지시 없음 → **skill 미생성**(정직 —
#1 ingest·#4 query·#7 refactor 1회차와 동형 규율, 없는 진화 날조 안 함). build 절차(namespace→spec-first→
데이터레이어→build게이트→MCP서버→smoke)는 **2회차 build-service skill 화 씨앗**으로 박제. 다음 프로젝트 빌드가 트리거.

**매뉴얼 갭(보고 — 정본 수정 권한 밖, schema 에만 반영)**:
- **G11 프로젝트 생성 기준**: §2.2 는 승격만, 생성 기준 미문서(교훈 2). schema §0.1/§4 정신으로 보강.
- **G12 코드 위치**: 정본은 코드 제품 위치·코드↔위키 분리를 모름(위키유지 전제) → schema §0/§0.1/§1 신설.
- **G13 build op**: 정본 op 집합에 build 없음 → schema §8 어휘집 추가(헤드라인).
- **G14 검증 게이트 이원화**: 위키=lint / 코드=smoke(결정론·JSON-RPC). 같은 §10 정직·다른 게이트 → schema §0.1.

**다음 후보(sprint #9)**: (1) 대시보드 **뷰**(MCP resource 또는 텍스트 렌더) + 도구 2개(`list_<entity>`·`item_<entity>`) ·
(2) live vs 빌드-스냅샷 drift 노출 · (3) 2회차 build 시 **build-service skill §6-5 판정** · (4) 매뉴얼 정본 동기화(build op·코드/위키 분리).

**sprint #8 종료.**
