# Wiki Index

> 이 위키의 **내용 카탈로그**(content-oriented). 모든 페이지를 카테고리별로 링크 +
> 한 줄 요약으로 모은다. 쿼리/recall 시 **여기를 먼저 읽고** 관련 페이지로 들어간다.
> 규약 정본은 루트 `../CLAUDE.md`(schema). 시간순 기록은 `activities/` 타임라인(아래 Spine — log.md 폐지 §7).
>
> 유지: 페이지를 새로 만들거나 의미가 바뀌면 이 index 를 갱신한다(누락 = lint 대상).

## Spine
- [[index]] — 이 파일. 위키 전체 내용 카탈로그(**내용 축**).
- **시간 축 = `activities/` 타임라인** — 별도 `log.md` 없음(sprint #7 에서 폐지·흡수). 파일명이 곧
  타임스탬프 → 시간순 스캔 `ls -1d wiki/activities/*.md wiki/sprints/*/ | sort`. intra-sprint 프로세스 op 은
  소속 sprint.md `## 로그` 절. (정본 §8)

## Activities — 단일 활동 타임라인 (`activities/`)
공통 + 모든 프로젝트 활동이 한 흐름. 파일명 `YYYY-MM-DD-HHMMSS-<slug>.md`.
- [[activities/2026-06-23-203734-bootstrap]] — 부트스트랩 셋업(1~3단계) 완료 기록.
- [[activities/2026-06-23-221733-ingest-llm-wiki]] — 토대 소스(Karpathy "LLM Wiki") ingest, 지식 4페이지 합성.
- [[activities/2026-06-23-223559-ingest-building-effective-agents]] — 2번째 소스(Anthropic "Building Effective Agents") ingest, cross-source 강화 7페이지 touch + ingest skill 화.
- [[activities/2026-06-23-230026-ingest-autonomous-agents]] — 3번째 소스(Lilian Weng "LLM Powered Autonomous Agents") ingest, **ingest-source skill 첫 dogfood**(검증절 8/8 PASS) + touch 7 + 스킬 2곳 fix.
- [[activities/2026-06-24-104200-query-self-application]] — **query 연산 첫 시연**: 위키 방법론↔Weng 3컴포넌트 자기적용 질문에 §7 query 로 답해 새 합성 페이지 되먹임(외부 소스 0 = compounding 실증). 성립 4/어긋남 5.
- [[activities/2026-06-24-110200-query-honesty-invariant]] — **2번째 query**: §10 정직 불변식↔에이전트 설계 인식론(#4 와 다른 축)에 §7 query 로 답해 [[concepts/honesty-invariant]] 되먹임(외부 소스 0). 세 후보 채점 + ground-truth 발굴 + 고유 조항 1. 이 query 가 §6-5 트리거를 채워 query 스킬 탄생 촉발(메타-루프).
- [[activities/2026-06-24-145909-lint-skill]] — **lint 첫 standalone 시연 + lint 스킬 생성**(sprint #6 헤드라인): §7 7 차원 결정론 점검(기존 위키 5 차원 깨끗·진짜 발견 3) → [[skills/lint]] 정형화(사람-지시 경로 2). 3 연산 삼각 완성 + 구조 발견(log↔activities 이중 타임라인, #7 에서 해소).
- [[activities/2026-06-24-153746-remove-log-absorb-timeline]] — **log.md 완전 제거 + 시간순 기능 activities 흡수**(refactor, sprint #7): #6 이중 타임라인 병을 파일 삭제로 해소. 옛 log 위키링크(⟦log⟧) 90 무-깨짐 마이그레이션(dangling 0)·무손실(26 op 추적)·[[skills/lint]] dogfood(2번째 사용, stale 1 정정)·schema 갱신. 시간 축 spine = 이제 이 activities/ 타임라인 자체.
- [[activities/2026-06-24-172006-build-m1-mcp-dashboard]] — **첫 코드 제품 빌드**(build op 신설, sprint #8): 메서드론을 위키유지→코드빌드로 처음 적용. 첫 프로젝트 namespace([[projects/m1-mcp-app-dashboard/README]]) + 로컬 stdio MCP 서버(자기 wiki/ 읽는 데이터레이어·도구 status_dashboard·existsSync 빌드 게이트). **smoke PASS 8/8**·verify_command 4/4 실측. 코드=`services/`(위키 밖, §0.1). verify_command 가 드리프트 2건 포착(정직).
- [[activities/2026-06-24-174048-build-dashboard-view-3-tools]] — **대시보드 뷰 + 도구 2개 추가**(build 2회차, sprint #9): #8 MVP 위에 status_list(activities op별 그룹)·status_item(drill-down) + **로컬 `--http` plain-HTML 대시보드 뷰**(카드+인라인 SVG+op표, 외부 CDN 0) 더해 최소 대시보드 완성(총 3 도구). **smoke PASS 22/22**·verify 5/5·curl GET / 200·게이트 negative(503/isError) 실측. build-skill 판정은 retro.
- [[activities/2026-06-24-184928-build-ext-apps-mcp-app]] — **대시보드를 진짜 MCP App(ext-apps)으로**(build 3회차, sprint #10): #9 가 (B) 로컬 HTTP plain-HTML 라 Claude Desktop 에서 안 열림 → status_dashboard·status_list 를 **ext-apps App 도구**(`_meta.ui.resourceUri` + `registerAppResource` ×2, `ui://m1-dashboard/{dashboard,list}.html`)로 전환해 호스트 iframe 렌더 시도. UI 리소스 = render.js 재사용 데이터 구워넣기(**정적**·CSP-safe). **smoke PASS 29/29**(+7 ext-apps)·resources/read HTML(mime `text/html;profile=mcp-app`·통계·`<svg`) 실측·게이트 negative. 정직: 서버측 UI 노출까지 확증 — 단 **정적 HTML 이라 호스트가 App 세션 못 만들어 여전히 미렌더**(#11 이 진짜 원인 규명·교정).
- [[activities/2026-06-24-195617-build-ext-apps-client-app]] — **UI 리소스를 번들 ext-apps 클라이언트 App 으로**(build 4회차, sprint #11): #10 정적 HTML 이 안 열린 **진짜 원인 = ext-apps App 의 UI 리소스는 정적이 아니라 클라이언트 App**(`import { App }`→`connect`→`ontoolresult`/`callServerTool`→render→DOM)이어야 호스트가 App 세션 만들어 렌더. UI 를 **번들 클라이언트 App**(`ui/{dashboard,list}.{html,js}` → `vite-plugin-singlefile` → `dist/<app>.html`)으로 교체 + 순수 `render-html.js` 분리(node:fs 0=브라우저 번들 가능, 서버 --http·클라이언트 App 공유) + server `readFileSync(dist/<app>.html)`. **smoke PASS 30/30**·게이트 negative·verify FAILED=0·번들 실측(`<script type=module`·ext-apps 흔적·인라인 CSS/SVG·외부 리소스참조 0). 정직: 서버측 "번들 클라이언트 App HTML 노출"까지, 호스트 실렌더는 사용자 확인 영역(rebuild·재시작).
- [[activities/2026-06-24-204640-build-rich-viewer-redesign-nav]] — **풍부한 뷰어 + 다색 리디자인 + 앱내 네비**(build 5회차, sprint #12): #11 정적 뷰(단색·클릭불가·raw `<pre>`)를 **상호작용 뷰어**로 — op 11색칩+카드 5톤 다색·sources 카드 제거(5키), 항목/related/`[[ref]]` 클릭 drill-down(한 iframe home↔item 백스택·`ui/app-runtime.js` event delegation), **hand-rolled 마크다운 렌더**(`src/md-render.js` 순수·라이브러리 0: 제목·표·목록·코드펜스·blockquote·hr·frontmatter·강조·`[[wikilink]]`), **hand-rolled mermaid SVG**(`src/mermaid-svg.js`: flowchart/graph TD/TB/LR/RL/BT 만 SVG, 그 외 fallback — 정직), read-only `getDoc`/`resolveDoc` 추가(기존 함수 불변)+`status_item` 일반화+`--http /doc/<ref>`. **smoke PASS 63/63**·verify 14/14(드리프트 0)·샘플 flowchart=[[concepts/wiki-operations]]. 정직: 순수모듈/서버 node 결정론 실측까지, 호스트 실렌더·클릭은 사용자 영역. 읽기전용(편집은 #13).
- [[activities/2026-06-24-211852-build-card-drilldown-category-refresh]] — **카드 drill-down + 카테고리 목록 + 새로고침 + 정렬**(build 6회차, sprint #13): #12 의 **죽은 카운트 카드**를 m1 처럼 살림 — 카드 5키 클릭(`data-category`)→**카테고리 목록 뷰**(activities=op표 재사용·그 외 4=`status_category`)→행 클릭(`data-doc-ref`)→문서(getDoc)→뒤로 **백스택**. 데이터레이어 **enumerate**(`listSprints/Skills/Concepts/Projects`+`listCategory`, read-only·LLM 0·기존 함수 불변)로 일반화 — **카운트==목록 동치**(`status_category(cat).total==computeWikiStats[cat]`, 드리프트 0). 새 도구 `status_category`(총 **4 도구**)·**새로고침**(`data-nav-refresh` 도구 재호출)+뒤로 헤더 chrome·**정렬 표**(`<th>` `data-sort`, 재페치 0·desc=asc 역순=결정론). **smoke PASS 85/85**·verify 18/18. status 정직(frontmatter 부재→폴더명 ts·체크박스 파생·신호 없으면 ""). 정직: 순수모듈/서버 node 결정론까지, 호스트 실렌더·클릭·정렬은 사용자 영역. 읽기전용(편집은 다음).
- [[activities/2026-06-24-215349-build-inline-svg-charts]] — **인라인 SVG 차트 3종 (donut·sparkline·hbars)**(build 7회차, sprint #14): 카드 옆 단일 카운트 막대(카드 숫자와 중복)를 **의미 있는 차트 3종**으로 교체·확장 — **donut**(live sprint status — 빌드 중 완료13/진행1, #14 완주 후 14완료, `stroke-dasharray` 링+범례)·**sparkline**(일자별 activity 추세 live, `polyline`+area+dots)·**hbars**(op 분포 live, `OP_COLORS` 재사용) + `.charts` 그리드. 데이터레이어 **집계 3함수**(`sprintStatusCounts`·`activitiesByDay`·`opCounts`+`computeDashboard`, read-only·LLM 0·기존 함수 위에 얹음) — **Σ집계==카운트 동치**(스칼라/목록/집계 = 같은 드리프트 게이트 3형태·차트 수치 날조 0). status_dashboard payload 를 `computeDashboard`(6키+charts)로 확장(도구 4·게이트 불변·클라 App 무변경). 인라인 SVG/CSS only(외부 CDN/라이브러리 0·CSP-safe)·순수 렌더 node:fs 0·색은 render 단일 팔레트(데이터=색 무관). **smoke PASS 104/104**·verify 전수 PASS. 정직: 순수모듈/서버 node 결정론까지, 호스트 실렌더는 사용자 영역. 읽기전용(편집은 #15).

## Skills (공통) — `skills/`
프로젝트 무관 공통 skill. `.claude/skills` 가 이 폴더를 가리킨다(심볼릭 링크).
- [[skills/ingest-source]] — 소스 1건을 위키에 ingest(raw 아카이브→source 요약→concept 합성→기존 페이지 cross-source 갱신→index/log). ingest 2회차(sprint #1·#2) 후 §6-5 트리거 충족으로 생성. 필수 4절(언제·입출력·절차·검증절) 구비.
- [[skills/query-synthesize]] — 위키에 질문→쌓인 페이지만으로 인용 합성→**답을 새 위키 페이지로 되먹임**(외부 사실 0). §7 query 연산. query 2회차(sprint #4·#5) 후 §6-5 트리거 충족으로 생성(ingest-source 의 query 짝 — ingest=위키 넓힘/query=위키 깊게). 필수 4절 구비.
- [[skills/lint]] — 위키 전체를 §7 7 차원(끊긴링크·orphan·index누락·spine일관성·stale·모순·핵심개념)으로 결정론 전수 점검 → 발견을 심각도·권고와 리포트(검사·정정만, 새 페이지 X). **sprint #6 에서 사람-지시(경로 2)로 생성** — 3 연산(넓힘/깊게/검사) 삼각 완성. 필수 4절+검증절 8행.
- [[skills/build-mcp-tool]] — 로컬 MCP 서버/도구를 **결정론 데이터레이어** 위에 빌드(**build op**): spec-first→데이터레이어(LLM 0·read-only)→빌드 게이트(existsSync)→registerTool(게이트)→smoke(stdio JSON-RPC tools/list+tools/call **동치**+negative)→verify_command. 코드=`services/<id>/`(위키 밖, §0.1). **build 2회차(sprint #8·#9) 후 §6-5 자율 트리거로 생성**(ingest·query 선례와 동형 — 위키유지 skill 의 코드빌드 짝). **v2(sprint #10 dogfood)**: 핵심 절차가 ext-apps **MCP App** 케이스에도 무변경 적용(데이터레이어 불변)=일반성 실증 + **뷰/전송 모드 선택 기준** 보강. **v3(sprint #11 dogfood-fix)**: v2 의 (A) 절차("정적 HTML 구워넣기")가 **틀렸음** 드러남 — ext-apps App 의 UI 리소스는 정적이 아니라 **번들된 클라이언트 App**(import App→connect→render, `vite-plugin-singlefile`; server `readFileSync(dist/<app>.html)`)이어야 호스트가 App 세션 만들어 렌더 → 절차 4(A)·5(A)·검증절 교정(핵심 불변 ①~⑤ 무변경=일반성 재실증). **v4(sprint #12 dogfood)**: 뷰를 정적 1회 렌더→**상호작용 뷰어**(클라 event delegation·한 iframe 뷰 라우팅·hand-rolled 마크다운/mermaid 렌더[라이브러리 0·node:fs 0 순수 모듈 공유+단위검증]·`[[ref]]` 앱내 네비)로 확장 — 핵심 불변 ①~⑤ 5회 연속 무변경 + 정직 함정 명문화(hand-rolled 지원범위·verify-grep 소스 null 바이트 금지·런타임 생성 토큰). **v5(sprint #13 dogfood)**: 데이터레이어를 스칼라→**목록(enumerate)** 으로 일반화(`listX→{total,items}`·**카운트==목록 동치**가 새 드리프트 게이트)·**다단 뷰 라우터**(home↔category↔item·클라 정렬[재페치 0]·새로고침[도구 재호출])·정직 함정 (라)(현실≠계약이면 계약을 현실에)·(마)(카운트==목록 smoke 불변) — 핵심 불변 ①~⑤ **7회 연속** 무변경. **v6(sprint #14 dogfood)**: 데이터레이어 동치 게이트를 목록→**집계(group-by)** 로 일반화(`aggregateX→{total,buckets}`·**Σ집계==카운트 동치** = 스칼라/목록/집계 같은 게이트 3형태·차트 수치 날조 0, 기존 status/op 함수 위에 얹어 단일 출처)·**인라인 SVG 차트 패밀리**(donut[stroke-dasharray]·sparkline[polyline+area]·hbars — 순수 문자열 렌더·node:fs 0·서버/클라/smoke 공유·빈/단일점 graceful)·**데이터/표현 색 분리**(팔레트 render 단일 출처) — 핵심 불변 ①~⑤ #8 이래 7개 build 전부 무변경. 필수 4절+검증절 6항.

## Concepts (공통) — `concepts/`
**축 A — 위키 패턴(무엇을 어떻게 쌓나)**, 출처 [[sources/llm-wiki-karpathy]]:
- [[concepts/llm-maintained-wiki]] — 핵심 idea: 영속·compounding 지식 아티팩트(RAG 대비), 사람↔LLM 분업, 유지비≈0, Memex 계보. (+effective-agents 강화, +agent-components 대비/sharpening)
- [[concepts/wiki-three-layers]] — raw(불변)/wiki(LLM 소유)/schema(지침) 3계층 아키텍처 + 이 레포 인스턴스화. (+effective-agents 강화)
- [[concepts/wiki-operations]] — ingest/query/lint 3 연산 + index(내용)·log(시간) spine + 확장(qmd). (+effective-agents 강화, +agent-components 강화)

**축 B — 에이전트 설계(그 위키를 유지하는 에이전트를 어떻게)**, 출처 [[sources/building-effective-agents-anthropic]]·[[sources/llm-powered-autonomous-agents]]:
- [[concepts/effective-agents]] — 워크플로vs에이전트·단순성 우선·augmented LLM·5 워크플로 패턴·자율 에이전트 루프·ACI·3원칙 + Loop Engineering 매핑(루프↔sprint, fanout↔orchestrator-workers). (+agent-components 보완)
- [[concepts/agent-components]] — 자율 에이전트 해부: LLM(brain)+**Planning**(CoT/ToT·ReAct/Reflexion)·**Memory**(단기 in-context/장기 vector store+MIPS·ANN)·**Tool use**(MRKL/HuggingGPT) + challenges + 매핑(memory↔recall/위키, self-reflection↔retro, decomposition↔task 분할).

**축 A × 축 B 교차 — 자기적용 합성(query 산출물)**:
- [[concepts/loop-engineering-as-autonomous-agent]] — **query #4 산출**(외부 소스 아님, 위키 자기참조). 이 위키 방법론을 Weng 3컴포넌트로 자기적용: 성립 4(brain·planning·memory·tool-use) + **어긋남 5**(1:N 경계·memory RAG↔사전합성·**brain 휘발 vs 영속=정체성**·스킬/ACI≠tool-use·self-reflection 2단). 세 등식 채점(위키=memory ✅거침/sprint=planning △부분/스킬·ACI=tool-use ✗약함).
- [[concepts/honesty-invariant]] — **query #5 산출**(위키 자기참조, #4 와 다른 축=정직/인식론). §10 정직 불변식(no-op·실패도 기록·날조 금지·'없음도 유효한 결과')을 에이전트 설계에 매핑: 세 후보 채점(Reflexion △부분/Transparency ✅강하나 이중 청중/Simplicity ✗약함) + 질문이 안 댄 더 강한 짝=**자율루프 ground-truth** + **고유 조항 1='없음도 유효한 결과'**(양쪽 문헌 선례 없음). 결론: 정직=영속-기억 아키텍처의 인식론적 load-bearing 기반.

## Sources (공통) — `sources/`
외부 자료 정리 페이지(원본은 루트 `../raw/`, 불변).
- [[sources/llm-wiki-karpathy]] — Andrej Karpathy "LLM Wiki" gist 요약(위키 패턴 정본 토대 소스). 원본 `../raw/llm-wiki-karpathy.md` (verbatim).
- [[sources/building-effective-agents-anthropic]] — Anthropic "Building Effective Agents" 요약(에이전트 설계 방법론). 원본 `../raw/building-effective-agents-anthropic.md` (⚠️ NON-VERBATIM, WebFetch 요약).
- [[sources/llm-powered-autonomous-agents]] — Lilian Weng "LLM Powered Autonomous Agents"(2023-06-23) 요약(자율 에이전트 해부: planning/memory/tool-use). 원본 `../raw/llm-powered-autonomous-agents.md` (⚠️ NON-VERBATIM, WebFetch 요약).

## Sprints (공통) — `sprints/`
공통 운영 루프 기록(프로젝트 전용은 `projects/<id>/sprints/`).
- [[sprints/2026-06-23-221111-ingest-llm-wiki/sprint]] — #1 토대 소스 ingest (완료, range=공통).
- [[sprints/2026-06-23-222447-ingest-building-effective-agents/sprint]] — #2 2번째 소스 ingest + cross-source 강화 + ingest skill 화 (완료, range=공통).
- [[sprints/2026-06-23-224945-ingest-autonomous-agents/sprint]] — #3 3번째 소스 ingest + **ingest-source skill dogfood**(검증절 8/8 PASS) + touch 7 + 스킬 v2 fix (완료, range=공통).
- [[sprints/2026-06-24-102247-query-self-application/sprint]] — #4 **query 연산 첫 시연**(위키 방법론↔Weng 3컴포넌트 자기적용 → 새 합성 페이지 되먹임, 성립 4/어긋남 5) (완료, range=공통).
- [[sprints/2026-06-24-104711-query-honesty-invariant/sprint]] — #5 **2번째 query**(§10 정직 불변식↔에이전트 설계 인식론 → [[concepts/honesty-invariant]] 되먹임) + **query 스킬 탄생 §6-5 판정**(아크 캡스톤) (완료, range=공통).
- [[sprints/2026-06-24-144822-lint-skill/sprint]] — #6 **lint 첫 standalone 시연 + lint 스킬 생성**(헤드라인): §7 7 차원 점검(기존 위키 5 차원 깨끗·발견 3) → [[skills/lint]](사람-지시 경로 2) + 구조 발견(이중 타임라인 #7 입력) (완료, range=공통).
- [[sprints/2026-06-24-151449-remove-log-absorb-timeline/sprint]] — #7 **log.md 완전 제거 + 시간순 기능 activities 흡수**(refactor, 첫 목적적 schema 수정): 이중 타임라인 병을 파일 삭제로 해소. 역참조 90 무-깨짐·무손실 26 op·[[skills/lint]] dogfood·op 집합 query(F1)·refactor 추가 (완료, range=공통).

## Projects — `projects/<project-id>/`
프로젝트별 격리 namespace. (코드는 위키 밖 repo 루트 `services/<project-id>/` — §0.1 분리.)
- [[projects/m1-mcp-app-dashboard/README]] — **첫 프로젝트 namespace**(sprint #8~). 로컬 stdio MCP 서버 대시보드(ponderloft m1 간략판) — 이 위키 자기 상태를 결정론 데이터레이어로 읽어 도구 **4개**(`status_dashboard`·`status_list`·`status_item`·`status_category`)로 노출. status_dashboard·status_list 는 **ext-apps MCP App**(`_meta.ui.resourceUri` → Claude Desktop iframe 렌더, 상호작용 뷰어[카드 drill-down·정렬·새로고침]). 코드=`services/m1-mcp-app-dashboard/`(위키 밖). spec=[[projects/m1-mcp-app-dashboard/spec]].
  - sprint #8 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/sprint]] — namespace 생성 + spec-first + MCP scaffold + status_dashboard + smoke (build op, MVP).
  - sprint #9 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/sprint]] — 도구 2개(status_list·status_item) + 로컬 `--http` plain-HTML 대시보드 뷰 → 최소 대시보드 완성(3 도구). smoke PASS 22/22 (build 2회차).
  - sprint #10 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-184019-ext-apps-mcp-app/sprint]] — status_dashboard·status_list 를 **ext-apps MCP App 도구**(`_meta.ui.resourceUri` + `registerAppResource` ×2)로 전환(UI 리소스=정적 HTML). smoke PASS 29/29 (build 3회차) — 단 정적이라 미렌더.
  - sprint #11 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-194145-ext-apps-client-app/sprint]] — UI 리소스를 **번들 ext-apps 클라이언트 App**(import App→connect→render, `vite-plugin-singlefile`)으로 교체 = 호스트가 App 세션 만들어 렌더. 순수 `render-html.js` 분리. smoke PASS 30/30 (build 4회차).
  - sprint #12 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-201950-rich-viewer-redesign-nav/sprint]] — 정적 뷰→**상호작용 뷰어**(다색·sources 카드 제거[5키]·항목/`[[ref]]` 클릭 drill-down·한 iframe home↔item 백스택·hand-rolled 마크다운/mermaid 렌더[라이브러리 0]·read-only `getDoc` 추가). smoke PASS 63/63 (build 5회차).
  - sprint #13 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-210202-card-drilldown-category-refresh/sprint]] — **카드 drill-down + 카테고리 목록 + 새로고침 + 정렬**: 데이터레이어 **enumerate**(read-only·카운트==목록 동치)·새 도구 `status_category`(4 도구)·다단 뷰 라우터(home↔category↔item)·`<th>` 정렬·새로고침. smoke PASS 85/85 (build 6회차).
  - sprint #14 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-213905-inline-svg-charts/sprint]] — **인라인 SVG 차트 3종**(donut=sprint status·sparkline=일자별 activity·hbars=op 분포): 데이터레이어 **집계 3함수**(`sprintStatusCounts`·`activitiesByDay`·`opCounts`+`computeDashboard`·read-only·**Σ집계==카운트 동치**)·status_dashboard payload charts 확장·순수 SVG 렌더(node:fs 0·외부 CDN 0). smoke PASS 104/104 (build 7회차).
