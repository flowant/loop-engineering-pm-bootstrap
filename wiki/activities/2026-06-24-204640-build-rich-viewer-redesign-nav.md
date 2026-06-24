# build — 대시보드 풍부한 뷰어 + 다색 리디자인 + 앱 내 네비게이션 (sprint #12)

> op=**build** (헤드라인) · 프로젝트=[[projects/m1-mcp-app-dashboard/README]] ·
> sprint=[[projects/m1-mcp-app-dashboard/sprints/2026-06-24-201950-rich-viewer-redesign-nav/sprint]] ·
> spec=[[projects/m1-mcp-app-dashboard/spec]] · skill=[[skills/build-mcp-tool]] · 직전=[[activities/2026-06-24-195617-build-ext-apps-client-app]](#11)

## 5W1H
- **When**: 2026-06-24 (sprint #12, build 5회차).
- **Who/Where**: 운영 에이전트 · 코드 `services/m1-mcp-app-dashboard/`(위키 밖, §0.1) · 위키 아티팩트 이 폴더.
- **Why**: #11 에서 대시보드가 Claude Desktop 에 **열리긴** 하나 **정적 뷰**(단색·카드 6·항목 클릭 불가·본문 raw `<pre>`).
  사용자 피드백: 보기 좋고(다색) 탐색 가능(클릭 drill-down·md 렌더·`[[ref]]` 네비)하게. (편집은 #13.)
- **What (사람 프롬프트 — verbatim 요지)**: ① 다채로운 색감 리디자인(op 종류별 색칩·카드 톤, 인라인 CSS/SVG·외부 0)
  ② sources 카드 제거(5키) ③ 항목 클릭 → md 뷰어 drill-down(한 iframe 뷰 전환·뒤로) ④ 마크다운 렌더(CSP-safe·
  hand-rolled·라이브러리 0) ⑤ `[[ref]]` 클릭 앱 내 네비 ⑥ mermaid SVG(CSP-safe·hand-rolled·정직 fallback, 샘플 추가).
- **How**: §2.5 — sprint #12 + recall(#11 번들 클라 App·순수 render 공유·데이터레이어 불변) → **spec-first**(뷰어·
  렌더·네비·팔레트·mermaid 계약 + verify_command) → 단계 커밋 C2~C6 → build(vite) → smoke 갱신·검증 → 이 activity.

## 한 일 (단계 커밋)
- **C2 색팔레트 + sources 제거**: `render-html.js` 에 `OP_COLORS`(op 11종) → `--op-<op>` 변수·`.op-<op>` 색칩,
  `CARD_COLORS`(5키) → `.card-<key>` 톤·SVG 막대 per-key 색. 카운트 카드/차트 6→**5키**(데이터레이어 6키 불변).
- **C3 마크다운 렌더**: `src/md-render.js` 신규(순수·node:fs 0·라이브러리 0) — 제목·코드펜스·표·목록(ul/ol·중첩)·
  blockquote·hr·frontmatter·인라인(**굵게**/*기울임*/`코드`/링크/`[[wikilink]]`). PUA 센티넬(String.fromCharCode)로
  코드스팬·링크 보호. itemBody 가 raw`<pre>`→md 렌더(서버·클라 공유).
- **C4 mermaid**: `src/mermaid-svg.js` 신규(순수) — graph/flowchart TD/TB/LR/RL/BT → BFS 레이어 레이아웃(사이클
  안전) → SVG 문자열(노드 []/()/(())/{} ·엣지 -->/-->|label| ·CJK 폭·모양별 다색). md-render 통합(지원=SVG·미지원=
  fallback). [[concepts/wiki-operations]] 에 운영루프 샘플 flowchart 추가(실렌더 시연).
- **C5 데이터레이어 일반화**: `getDoc`/`resolveDoc`(read-only·path-safe — activity stem 또는 wiki ref) 추가(기존
  함수 불변). `status_item` 이 getDoc 사용. --http `/doc/<ref>` 라우트(네비를 브라우저 없이 결정론 검증).
- **C6 뷰어 라우팅**: `ui/app-runtime.js`(브라우저 뷰 라우터 — home↔item 백스택 + event delegation:
  data-nav-back/data-wikilink/data-item-id 클릭 가로채 status_item 호출) + dashboard.js/list.js 가 mountApp.

## 결과 (실측 — 정직)
- **smoke PASS 63/63** (#11 30 → +33). A(stdio·status_item 일반화) · B(--http·md 렌더·/doc·mermaid SVG) ·
  C(번들 클라 App + #12 흔적) · **D 순수 모듈 단위 22**(md-render 15·mermaid 7). build exit 0.
- **verify_command 14/14 통과(드리프트 0)** — 도구 3·appResource 2·데이터레이어 순수(LLM/네트워크 0)·순수 모듈 3종
  node:fs 0·외부 CDN 0·팔레트(`OP_COLORS`·`--op-`)·`data-wikilink`·`mermaidToSvg`·`data-item-id`·delegation·번들 script·
  번들 외부 리소스 참조 0·번들 data-wikilink.
- **(1) 리디자인·소스 제거**: op 11색칩 + 카드 5톤 + SVG 막대 per-key 색. sources 카드 제거(5키), 데이터레이어 6키 불변.
- **(2) 뷰어·md·네비**: 행/related/`[[ref]]` 클릭 → status_item(getDoc) → 한 iframe 뷰 전환(home↔item·뒤로).
  hand-rolled md 파서. --http `/doc/<ref>` 가 네비 체인을 결정론 실측(data-wikilink·href=/doc/·mermaid `<svg`).
- **(3) mermaid 실지원(정직)**: **flowchart/graph(TD/TB/LR/RL/BT)만 SVG**, 그 외(sequence·class 등)는 **null→
  라벨 코드블록 fallback**(가짜 0). 샘플=[[concepts/wiki-operations]] 운영루프 flowchart(실렌더 1 SVG 확인).
- **데이터레이어 불변 유지**: `computeWikiStats`/`listActivities`/`getActivity` 무변경, `getDoc`/`resolveDoc` 만 추가.
- **★ 정직 경계 ★**: 순수모듈·서버는 node 결정론 실측까지(smoke 63/63). **호스트(Claude Desktop) iframe 실렌더·
  클릭 네비="열림"은 사용자 확인 영역**(rebuild·재시작) — #11 정직 경계 계승. mermaid 도 flowchart 만 SVG(정직).
- **발견(중요)**: md-render 토큰 센티넬이 **null 바이트**라 grep 이 바이너리 취급→verify_command 깨짐을 smoke FAIL 로
  포착 → String.fromCharCode(0xE000)(PUA·순수 ASCII 소스)로 교정. (`--op-build` 런타임 생성→smoke/verify 를 `--op-`로 정정.)
- **갭/skill**: build-mcp-tool **v4** 갱신 후보(뷰가 "정적 렌더"→**상호작용 뷰어**[클라 event delegation·뷰 라우팅·
  hand-rolled md/SVG]로 확장 — 핵심 불변 ①~⑤ 무변경) → retro 에서 판정([[skills/build-mcp-tool]]).
