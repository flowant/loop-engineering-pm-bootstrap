# 프로젝트: m1-mcp-app-dashboard

> 이 위키의 **첫 프로젝트 namespace**(§2.3/§4). 지금까지(sprint #1~#7)는 전부 공통 위키유지였고,
> 이 프로젝트가 메서드론을 **실제 코드 제품 빌드**에 처음 적용한다.
> 상위 규약 = 루트 `../../../CLAUDE.md` · 프로젝트 폴더 규칙 = [[projects/README]].

## 목표 (범위)
**로컬 MCP 서버 형태의 대시보드** — 실제 ponderloft m1 대시보드의 **간략판(로컬·단순)**. 이 데모
repo 자기 자신의 `wiki/` 상태(sprint·activity·skill·concept·source·project 카운트)를 **결정론
데이터레이어**로 읽어, **stdio MCP 서버**의 도구로 노출한다. (자기참조 미니어처 — m1 이 ponderloft 를
노출한 것의 PoC 판.)

## 코드 ↔ 위키 분리 (★ 중요 컨벤션 ★)
- **코드** = repo 루트 **`services/m1-mcp-app-dashboard/`** (위키 콘텐츠 아님 — `wiki/` 안에 두지 않음).
- **위키 아티팩트(markdown)** = 이 폴더 `wiki/projects/m1-mcp-app-dashboard/` (spec·README·sprint·concept).
- 분리 정본 = 루트 `CLAUDE.md` §1(디렉터리 맵 services/) + §0.1(코드/위키 분리). ponderloft 정통의 PoC 판.

## 구조
```
wiki/projects/m1-mcp-app-dashboard/   # 위키 아티팩트 (이 폴더)
├── README.md          # 이 파일 — 목표·범위·상태
├── spec.md            # 빌드 spec (무엇을·verify_command) — Run 전 작성(methodology-first)
├── sprints/           # 프로젝트 전용 sprint
│   └── 2026-06-24-170740-bootstrap-mcp-dashboard/   # sprint #8
├── concepts/  (lazy)  # 프로젝트 전용 개념
├── sources/   (lazy)  # 프로젝트 전용 자료
└── skills/    (lazy)  # 프로젝트 전용 skill

services/m1-mcp-app-dashboard/        # 코드 (repo 루트 — 위키 밖)
├── package.json                      # deps: @modelcontextprotocol/sdk ^1.29 + ext-apps
├── src/{wiki-stats.js,render.js,build.js,server.js}
└── scripts/smoke.js
```

## 빌드 대상 (MVP — sprint #8)
- **로컬 stdio MCP 서버** (공식 `@modelcontextprotocol/sdk`, stdio only — 원격/OAuth/HTTP 제외).
- **결정론 데이터레이어** — `wiki/` 읽어 통계 JSON(LLM 0, read-only).
- **도구 1개**: `status_dashboard` — 위키 상태 통계 반환.
- **빌드 게이트**: `dist/wiki-stats.json` 존재해야 도구가 데이터 제공(`existsSync`). `npm run build` 선행.
- **smoke**: `npm run smoke`(stdio JSON-RPC `tools/list`+`tools/call`) = 코드 결정론 검증 게이트.

## 상태
- **sprint #8 (완료)**: namespace 생성 + spec-first + MCP scaffold + status_dashboard + smoke. **smoke PASS 8/8 · verify_command 4/4**(실측). 도구 1개·stdio only·뷰 없음(MVP). 상세 = sprint.md 결과/회고 절.
- **sprint #9 (완료)**: 도구 2개 추가(`status_list`=activities op별 그룹·`status_item({id})`=drill-down) + **로컬 `--http` plain-HTML 대시보드 뷰**(카운트 카드 + 인라인 SVG + op별 표, 외부 CDN 0). 총 **3 도구** + 보이는 뷰 = 최소 대시보드 완성. **smoke PASS 22/22 · verify_command 5/5 · curl GET / 200**(실측). 코드 추가 = `src/render.js` 신규 + `wiki-stats.js`·`server.js`·`smoke.js` 확장. 상세 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/sprint]].
- **sprint #10 (완료)**: #9 뷰가 (B) 로컬 HTTP 라 **Claude Desktop 에서 안 열림** → `status_dashboard`·`status_list` 를 **ext-apps MCP App 도구**(`registerAppTool`, `_meta.ui.resourceUri = ui://m1-dashboard/{dashboard,list}.html`) + **`registerAppResource` ×2**(위키 live 읽어 render.js 로 HTML 구워넣기, 정적·CSP-safe)로 전환 → 호스트 iframe 렌더 = **시각 대시보드 열림**. status_item 은 JSON 유지. **smoke PASS 29/29**(+7 ext-apps)·resources/read HTML(mime `text/html;profile=mcp-app`·통계·`<svg`) 실측·게이트 negative. 정직: 서버측 UI 노출까지 확증, **호스트 실렌더는 사용자 확인 영역**. 상세 = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-184019-ext-apps-mcp-app/sprint]].
- **다음(sprint #11 후보)**: App↔서버 **상호작용**(postMessage/app-bridge — item drill-down 을 iframe 안 클릭) · live vs 빌드-스냅샷 drift 노출 · 필터/검색 · 다른 entity(sprints) App 뷰.

## 관련
- 첫 sprint = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/sprint]]
- spec = [[projects/m1-mcp-app-dashboard/spec]]
- [[index]] · [[projects/README]] · 루트 `CLAUDE.md`
