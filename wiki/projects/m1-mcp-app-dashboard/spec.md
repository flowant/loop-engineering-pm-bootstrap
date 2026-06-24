# spec — m1-mcp-app-dashboard (sprint #12: 풍부한 뷰어 + 다색 리디자인 + 앱 내 네비게이션)

> **methodology-first**: 이 spec 은 빌드 **Run 전에** 쓴다(SSoT 드리프트 방지). 빌드는 이 spec 을
> 만족해야 한다. `verify_command`(§6)가 드리프트를 잡는다. 코드 = repo 루트 `services/m1-mcp-app-dashboard/`
> (위키 밖, §0.1) · 위키 아티팩트 = 이 폴더.
> **이력**: #8 MVP(stdio·도구1) · #9 도구3+로컬HTTP plain-HTML · #10 ext-apps App 도구(정적 HTML=미렌더) ·
> #11 **번들 클라이언트 App**(import App→connect→render, 열림 확인). **#12(이 spec)** = 그 App 을
> **상호작용 뷰어**(클릭 drill-down·뷰 라우팅·hand-rolled md/mermaid 렌더·`[[ref]]` 네비) + **다색 리디자인** +
> sources 카드 제거로 확장. **읽기 전용**(편집은 #13).
> 관련: [[projects/m1-mcp-app-dashboard/README]] · sprint=[[projects/m1-mcp-app-dashboard/sprints/2026-06-24-201950-rich-viewer-redesign-nav/sprint]]

## 0. 문제 (왜 #12)
#11 의 App 은 열리지만 **정적 뷰**다 — 단일 톤·카드 6개·항목 클릭 불가·본문은 raw `<pre>`. 사용자 피드백:
보기 좋고(다색) 탐색 가능(클릭 drill-down·md 렌더·`[[ref]]` 네비)하게. ext-apps **클라이언트 App** 은
브라우저서 도니 `addEventListener` 로 **상호작용**이 가능하다(HTML 문자열엔 인라인 핸들러 0 = CSP-safe 유지,
번들 JS 가 event delegation). 마크다운/mermaid 는 **라이브러리 금지(CSP 가 eval/dynamic-import 차단)** →
**hand-rolled 순수 모듈**(node:fs 0)로 만들어 서버·클라이언트가 공유 + node 에서 단위 테스트.

## 1. 무엇을 빌드하나 (sprint #12 범위) — 읽기 전용
**데이터레이어·게이트·전송·App 부트스트랩은 #11 유지.** 바뀌는 것 = 뷰(렌더·네비·디자인) + read-only 문서 해석 1함수.
1. **다색 리디자인**(`render-html.js` STYLE): op 11종(`bootstrap·ingest·query·lint·refactor·build·sprint·task·retro·skill·other`)별 고유 색칩 `--op-<op>`/`.op-<op>` · 카운트 카드 키별 톤 `.card-<key>`(왼쪽 accent 바) · SVG 막대 per-key 색. 인라인 CSS/SVG only, 외부 CDN/폰트 0.
2. **sources 카드 제거**: 카운트 카드·차트 = **5키**(`sprints·activities·skills·concepts·projects`). 데이터레이어 `computeWikiStats` 는 **6키 유지(불변)** — UI 표시 키만 5개.
3. **상호작용 뷰어 + 뷰 라우팅**(`ui/app-runtime.js`, 브라우저 전용·번들): 한 iframe 안 **home↔item** 뷰 전환 + 백스택("뒤로"). event delegation: `[data-item-id]` 행/`[data-wikilink]`/`[data-nav-back]` 클릭 가로채 `app.callServerTool({name:"status_item",arguments:{id:ref}})` → md 렌더. 외부 링크(`http`)는 anchor(호스트 처리).
4. **hand-rolled 마크다운 렌더**(`src/md-render.js`, **순수·node:fs 0**): `renderMarkdown(md, opts)` → HTML 문자열. 블록 = 제목 h1~h6·코드펜스·표·목록(ul/ol)·blockquote·hr·문단·frontmatter(YAML→칩). 인라인 = `**굵게**`/`*기울임*`/`` `코드` ``·`[text](url)`(http=외부 anchor)·`[[ref]]`(→`<a class=wl data-wikilink=ref>`). 라이브러리 0(정규식). esc 후 코드스팬 보호.
5. **`[[ref]]` 앱 내 네비**(데이터레이어 generalize): read-only `getDoc(repoRoot, ref)`/`resolveDoc` 추가 — ref 가 **activity stem** 이면 `getActivity`(하위호환), 아니면 wiki ref(`concepts/x`·`skills/y`·`index`·`projects/.../README` 등)를 path-safe 로 `wiki/<ref>.md`|`wiki/<ref>/SKILL.md`|`wiki/<ref>/README.md` 로 해석. `status_item({id})` = `getDoc`(stem+ref 둘 다). --http `/doc/<ref>` 라우트도 같은 경로(브라우저 없이 네비 결정론 검증).
6. **hand-rolled mermaid SVG**(`src/mermaid-svg.js`, **순수·node:fs 0**, stretch): `mermaidToSvg(src)` → SVG **문자열** 또는 **null**. 지원 = **flowchart/graph (TD/TB/LR/RL)**: 노드 `[]`(rect)/`()`(둥근)/`{}`(다이아몬드)/`(())`(원)·엣지 `-->`/`-->|label|`·CJK 폭 추정·BFS 레이어 레이아웃. 미지원 타입(sequence·class 등) → `null` → md-render 가 **라벨 단 코드블록 fallback**(가짜 렌더 0, §10). 샘플 flowchart 1개를 [[concepts/wiki-operations]] 에 추가(실렌더 시연). (SVG 를 `createElementNS` 가 아닌 **문자열**로 만드는 이유: 순수 모듈이라 서버 --http·클라이언트·node smoke 가 공유·단위 테스트 — 기존 `svgBars` 와 동형, 같은 CSP-safety[인라인 SVG].)

## 2. 컴포넌트 (코드 = `services/m1-mcp-app-dashboard/`)
```
services/m1-mcp-app-dashboard/
├── package.json          # deps: sdk ^1.29 + ext-apps ^1.7; devDeps: vite + vite-plugin-singlefile
├── vite.config.js        # viteSingleFile, root=ui, outDir=../dist, emptyOutDir:false, input=env.INPUT (#11 유지)
├── ui/                   # ext-apps 클라이언트 App 소스 (번들 전)
│   ├── dashboard.html / list.html      #   <div id=app> + <script type=module src=./<app>.js> (#11 유지)
│   ├── dashboard.js / list.js          #   App lifecycle → 데이터 수신 → mountApp(home 렌더)
│   └── app-runtime.js   # #12 신규 — 브라우저 뷰 라우터(home↔item, 백스택, event delegation). node:fs 무관(브라우저 전용)
├── src/
│   ├── wiki-stats.js    # 데이터레이어 — 기존 함수 불변 + #12 read-only getDoc/resolveDoc 추가(LLM 0·네트워크 0·path-safe)
│   ├── md-render.js     # #12 신규 — 순수 hand-rolled markdown→HTML (node:fs 0). 서버·클라이언트·smoke 공유
│   ├── mermaid-svg.js   # #12 신규 — 순수 hand-rolled flowchart/graph→SVG 문자열 또는 null (node:fs 0)
│   ├── render-html.js   # 순수 render(node:fs 0). #12: 다색 STYLE·5키 카드·op색·item 뷰어(md 본문)·data-item-id 행
│   ├── render.js        # 서버측 FS 래퍼(--http) — render-html 위임. #12: /item md 렌더 + /doc/<ref> getDoc 렌더
│   ├── build.js         # npm run build(1/2): dist/wiki-stats.json (게이트 마커) — 불변
│   └── server.js        # stdio MCP. #12: status_item=getDoc(stem+ref) · --http /doc/<ref> 라우트
└── scripts/
    ├── build-ui.mjs     # npm run build(2/2): 각 app vite build → dist/<app>.html (불변)
    └── smoke.js         # A(stdio) + B(--http,/doc) + C(번들 App 흔적) + D(md-render·mermaid 순수 단위) → PASS/FAIL
```

## 3. 데이터레이어 계약 (`wiki-stats.js`)
- **기존 불변**(#8~): `computeWikiStats(repoRoot)`→6키(`sprints·activities·skills·concepts·sources·projects`)+`generatedFrom`.
  `listActivities(repoRoot)`→op별 그룹(`Σcount==total`). `getActivity(repoRoot, id)`→activity 1개(stem, 안전패턴) 또는 null.
- **#12 추가(read-only)**: `resolveDoc(repoRoot, ref)` → wiki/ 내 md 절대경로 또는 null(path-safe: `..`/절대경로 거부, 해석 경로가 wiki/ 안인지 확인). 규칙 = activity stem→`activities/<stem>.md`; 아니면 `<ref>.md`→`<ref>/SKILL.md`→`<ref>/README.md` 순. `getDoc(repoRoot, ref)` → `{id, ref, kind, timestamp, op, title, related, bytes, body}`(activity 면 `getActivity` 위임 = 동일 필드). 없으면 null. **LLM 0·네트워크 0·쓰기 0 유지**(읽기만 추가 = 불변 정신 유지).

## 4. 빌드 게이트 불변식 — #11 유지
- `npm run build` → `dist/wiki-stats.json`(게이트 마커) + `dist/dashboard.html`·`dist/list.html`(번들 App).
- 3 도구 + UI 리소스 read 2 + HTTP `GET /`·`/item`·`/doc`: `existsSync(dist/wiki-stats.json)` 거짓이면 거부(도구=`isError`·리소스 read=게이트 HTML·HTTP=503). 참이면 live.

## 5. 검증 게이트 — `npm run smoke` (코드의 결정론 검증)
**A. stdio MCP — #11 유지 + status_item 일반화**
1. `tools/list` 정확히 3개. 2. `status_dashboard` 6키·동치. 3. `status_list` `Σcount==total`·동치. 4. `status_item`(activity stem) id·title·body·동치(==getActivity), `status_item`(없는 id) `isError`. 5. `dist/wiki-stats.json` 존재. **6(신규). `status_item`(wiki ref, 예 `concepts/wiki-operations`) body 반환(==getDoc) + bogus ref `isError`.**
**B. 로컬 HTTP 뷰 — #11 유지 + md 렌더 + /doc**
7. `--http` → `GET /` 200·통계 카드(5키)·**sources 카드 부재**·op 표·`<svg`. 8. `GET /item/<유효>` 200·**md 렌더 흔적**(raw `<pre>` 아님 — 예 본문 제목 `<h`/`data-wikilink`). 9. `GET /item/<bogus>` 404. **10(신규). `GET /doc/<ref>`(예 mermaid 샘플 개념) 200 + `<svg`(mermaid 렌더) · `GET /doc/<bogus>` 404.**
**C. ext-apps MCP App 번들 — #11 유지 + #12 흔적**
11. `tools/list` App 도구 `_meta.ui.resourceUri`(status_item 은 없음). 12. `resources/list` 두 uri. 13. `resources/read` = 번들 클라이언트 App(`<!doctype`·`<script type=module`·ext-apps 흔적 `callServerTool`·인라인 CSS `--accent`·외부 리소스 참조 0). **14(신규). 번들에 #12 흔적**(`data-wikilink`[md 위키링크 네비] + op 색 토큰 `--op-build`[다색 팔레트]).
**D. 순수 모듈 단위(node, 브라우저 없이) — #12 신규**
15. `renderMarkdown(샘플)` 이 기대 DOM 생성: `<h1`·`<h2`·`<strong>`·`<em>`·`<code>`·`<table`·`<pre`·`<blockquote`·`<hr`·`data-wikilink="..."`·외부 anchor(`href="https://`). 16. `mermaidToSvg("graph TD ...")` non-null·`<svg`·노드(`<rect`/`<polygon`)·엣지 라벨. 17. `mermaidToSvg("sequenceDiagram ...")` = **null**(미지원 정직) → md-render 가 fallback 코드블록.
**smoke PASS = #12 종료조건.** (호스트 iframe 실렌더·클릭 네비 = 서버서 확인 불가 → §10 정직: 순수 모듈·서버는 node 결정론 실측까지, "열림/클릭"은 사용자 Claude Desktop 확인 영역 — #11 경계 계승.)

## 6. verify_command (결정론 — 드리프트를 잡는 명령 집합)
repo 루트에서:
```sh
# (a) 도구 정확히 3개 (registerAppTool 2 + server.registerTool 1) + App 전환 유지
test "$(( $(grep -c 'registerAppTool(' services/m1-mcp-app-dashboard/src/server.js) + $(grep -c 'server.registerTool(' services/m1-mcp-app-dashboard/src/server.js) ))" = 3
test "$(grep -c 'registerAppResource(' services/m1-mcp-app-dashboard/src/server.js)" = 2

# (b) 데이터레이어 LLM/네트워크 0 (매치 없어야 PASS) — 기존 불변 + getDoc 도 read-only
! grep -rEi 'anthropic|openai|claude|fetch\(|https?://|api[_-]?key' services/m1-mcp-app-dashboard/src/wiki-stats.js
grep -q 'getDoc' services/m1-mcp-app-dashboard/src/wiki-stats.js   # #12 read-only 문서 해석 추가

# (b2) 순수 모듈 3종에 node:fs 의존 0 (브라우저 번들 가능 — 매치 없어야 PASS)
! grep -E "from \"node:|require\('node:" services/m1-mcp-app-dashboard/src/render-html.js
! grep -E "from \"node:|require\('node:" services/m1-mcp-app-dashboard/src/md-render.js
! grep -E "from \"node:|require\('node:" services/m1-mcp-app-dashboard/src/mermaid-svg.js

# (c) 순수 render/md/mermaid 에 외부 CDN/원격 0 (매치 없어야 PASS)
! grep -rEi 'src="https?://|href="https?://|cdn\.|googleapis|unpkg|jsdelivr' services/m1-mcp-app-dashboard/src/render-html.js services/m1-mcp-app-dashboard/src/md-render.js services/m1-mcp-app-dashboard/src/mermaid-svg.js

# (c2) #12 기능 증거: 다색 op 토큰 + sources 카드 제거 + 위키링크 네비 + mermaid 통합
grep -q 'OP_COLORS' services/m1-mcp-app-dashboard/src/render-html.js && grep -q -- '--op-' services/m1-mcp-app-dashboard/src/render-html.js   # op 색 팔레트(--op-build 는 런타임 생성)
grep -q 'data-wikilink' services/m1-mcp-app-dashboard/src/md-render.js            # 위키링크 클릭 네비
grep -q 'mermaidToSvg' services/m1-mcp-app-dashboard/src/md-render.js             # mermaid 통합(지원=SVG·미지원=fallback)
grep -q 'data-item-id' services/m1-mcp-app-dashboard/src/render-html.js           # 항목 클릭 drill-down
grep -q 'addEventListener' services/m1-mcp-app-dashboard/ui/app-runtime.js        # 클라 event delegation(뷰 라우팅)

# (d) 빌드 게이트 — 데이터레이어 + UI 번들 둘 다
( cd services/m1-mcp-app-dashboard && npm run build && test -f dist/wiki-stats.json && test -f dist/dashboard.html && test -f dist/list.html )
# (d2) 번들에 #12 흔적 + 외부 리소스 참조 0
grep -q 'data-wikilink' services/m1-mcp-app-dashboard/dist/dashboard.html
! grep -Ei 'src="https?://|href="https?://|cdn\.|unpkg|jsdelivr' services/m1-mcp-app-dashboard/dist/dashboard.html

# (e) smoke — A + B + C + D 전부 PASS (§5)
( cd services/m1-mcp-app-dashboard && npm run smoke )
```
전부 통과 = spec 준수. 하나라도 실패 = 드리프트/미완성 → 고치고 재판정(§10 정직: 가짜 PASS 금지).

## 7. 다음 sprint(#13) 후보 (이 spec 범위 밖)
- **편집(에딧/저장)** — 뷰어에서 md 편집·`writeFileSync` 저장(write 도구 신설, 게이트·검증). 읽기→쓰기로 invariant 확장.
- mermaid 편집으로 다이어그램 추가/수정 · mermaid 추가 타입(sequence 등) SVG 지원 확대 · 검색/필터.
