# sprint #12 — 풍부한 뷰어 + 리디자인 + 네비게이션 (build op)

> 프로젝트 = [[projects/m1-mcp-app-dashboard/README]] · spec = [[projects/m1-mcp-app-dashboard/spec]] ·
> 직전 sprint = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-194145-ext-apps-client-app/sprint]] (#11) ·
> skill = [[skills/build-mcp-tool]] · 규약 = 루트 `CLAUDE.md` §0.1·§6·§8·§10.

## 목표 (사용자 피드백)
#11 에서 대시보드는 ext-apps **번들 클라이언트 App** 으로 Claude Desktop 에서 **열린다**(확인됨).
이번 #12 는 그 App 을 **보기 좋고 탐색 가능**하게 만든다. **편집(에딧/저장)은 #13** — 이번은 읽기·렌더·네비·디자인만.
1. **다채로운 색감 리디자인** — op 종류별 고유 색칩 + 카운트 카드 톤 구분 + 대비/여백/타이포. 인라인 CSS/SVG only(외부 CDN/폰트 0).
2. **소스(sources) 카드 제거** — UI 카운트 5키(sprints·activities·skills·concepts·projects). (데이터레이어는 6키 유지 = 불변.)
3. **항목 클릭 → md 뷰어(drill-down)** — dashboard/list 항목 클릭 → `app.callServerTool({name:"status_item",arguments:{id}})` 로 md 가져와 렌더. 한 iframe 안 뷰 전환(목록↔상세, "뒤로").
4. **마크다운 렌더 (CSP-safe·hand-rolled·라이브러리 0)** — raw md → DOM/HTML: 제목·굵게/기울임/인라인코드·목록·표·코드펜스·blockquote·hr·링크·frontmatter. 순수 정규식 파서(`src/md-render.js`).
5. **위키링크 `[[ref]]` 클릭 → 앱 내 네비** — 본문 `[[ref]]`·related links 를 클릭 가능하게, 클릭 시 그 ref 의 md 로 이동(status_item 재호출). 일반 URL = 외부(anchor). 데이터레이어를 generalize(`getDoc`: activity stem **또는** wiki ref 해석).
6. **mermaid SVG (CSP-safe·hand-rolled·라이브러리 0 — stretch, 정직)** — ```mermaid 펜스를 SVG 로. flowchart/graph(TD/TB/LR/RL)만 SVG, 그 외(sequence 등)는 **라벨 단 코드블록 fallback**(가짜 금지). 개념 페이지 1개에 샘플 flowchart 추가해 실제 렌더 시연.

## 맥락 (recall — #8~#11)
- #8 MVP(stdio·도구1) → #9 도구3+로컬HTTP plain-HTML → #10 ext-apps App 도구(서버측 O, 정적 HTML=미렌더) → #11 **번들 클라이언트 App**(import App→connect→render, 열림 확인).
- 데이터레이어 `wiki-stats.js` = #8 이후 결정론·LLM 0·네트워크 0·read-only (불변). #12 는 **read-only `getDoc` 만 추가**(기존 함수 무변경 = 불변 유지).
- 순수 render `render-html.js`(node:fs 0) = 서버 --http·클라이언트 App 공유. #12 의 md-render·mermaid-svg 도 **순수**(node:fs 0)로 만들어 같은 공유 + node 에서 단위 테스트 가능.
- 클라이언트 App 은 브라우저서 도니 `addEventListener` 로 **클릭 네비 가능**(인라인 JS 0 = CSP-safe 유지 — HTML 문자열엔 핸들러 0, 번들 JS 가 event delegation).

## checkpoint (재개점)
- [x] C1 sprint #12 생성 + spec #12 갱신(spec-first)
- [x] C2 색팔레트 리디자인 + sources 카드 제거(render-html STYLE/op색/카드톤/svg색) — smoke 갱신
- [x] C3 `src/md-render.js`(순수 md→HTML, node:fs 0) + smoke D(단위) + itemBody 가 md 렌더(--http /item)
- [x] C4 `src/mermaid-svg.js`(flowchart SVG) + md-render mermaid 통합 + smoke + 개념 샘플 flowchart
- [x] C5 데이터레이어 `getDoc`/resolveDoc + status_item generalize + --http `/doc/<ref>` 라우트 + smoke
- [x] C6 뷰어 라우팅: render-html item 뷰어 + data-item-id 행 + `ui/app-runtime.js` + dashboard/list.js + smoke C
- [x] C7 build+smoke 검증 → activity + sprint 로그/결과 + README/spec/index
- [x] C8 retro + skill build-mcp-tool 갱신

## task 인덱스
- (단일 컨텍스트로 충분 — checkpoint 로 진행. 모듈이 긴밀히 결합[render-html↔md-render↔mermaid-svg↔ui runtime↔smoke]해 fanout 보다 직접 단계-커밋이 적합.)

## 로그 (프로세스 op 시간축 — §8)
- `2026-06-24-201950` **sprint** 생성(#12). 목표=풍부한 뷰어+리디자인+네비(읽기 전용, 편집은 #13). recall=#8~#11(번들 클라이언트 App·순수 render 공유·데이터레이어 불변). spec #12 갱신(spec-first, C1).
- `2026-06-24-201950+` **task** C2: 색팔레트(op별 11색칩+카드 5톤+SVG 막대 색)·sources 카드 제거. 데이터레이어 6키 불변, UI 표시만 5키. smoke 갱신(sources 카드 부재·팔레트 토큰). build+smoke 그린 유지.
- `2026-06-24-201950+` **task** C3: `src/md-render.js`(순수 hand-rolled md→HTML, node:fs 0) — 제목·강조·코드·목록·표·코드펜스·인용·hr·링크·`[[wikilink]]`(data-wikilink)·frontmatter. itemBody 가 raw `<pre>`→md 렌더로 교체(서버·클라 공유). smoke D 단위(기대 DOM) + B /item 렌더 확인.
- `2026-06-24-201950+` **task** C4: `src/mermaid-svg.js`(순수 flowchart/graph TD/TB/LR/RL→SVG 문자열, hand-rolled, node:fs 0) + md-render ```mermaid 통합(지원=SVG·미지원=라벨 코드블록 fallback). 개념 [[concepts/wiki-operations]] 에 운영루프 샘플 flowchart 추가(실렌더 시연). smoke 단위(flowchart SVG·sequence→null fallback).
- `2026-06-24-201950+` **task** C5: 데이터레이어 read-only `getDoc(ref)`/resolveDoc(activity stem 또는 wiki ref→md, path-safe) 추가(기존 함수 불변). status_item 이 getDoc 사용(stem 하위호환+ref 일반). --http `/doc/<ref>` 라우트. smoke(status_item ref·/doc·getDoc 동치·bogus isError/404).
- `2026-06-24-201950+` **task** C6: 뷰어 라우팅 — render-html `itemBody`/`renderItemHTML`(뒤로·op칩·related 클릭·md 본문)+행 `data-item-id`+`[[ref]]` data-wikilink. `ui/app-runtime.js`(한 iframe 뷰 라우터: home↔item, 백스택, event delegation) + dashboard.js/list.js 가 mountApp. smoke C 번들 흔적(data-wikilink·op 색 var).
- `2026-06-24-204640` **build** 헤드라인(activity=[[activities/2026-06-24-204640-build-rich-viewer-redesign-nav]]). C2~C6 통합 빌드+검증. 발견: md-render null-바이트 센티넬→grep 바이너리 취급→verify 깨짐을 smoke FAIL 로 포착, PUA(String.fromCharCode) 로 교정.
- `2026-06-24-204640+` **retro**: 목표 6/6 달성(실측) — (1) 다색 리디자인(op 11색칩·카드 5톤·SVG 막대 per-key)·sources 카드 제거(5키, 데이터레이어 6키 불변) (2) 항목/related/`[[ref]]` 클릭 drill-down + hand-rolled 마크다운 렌더(`md-render.js` 순수·라이브러리 0) + 한 iframe 뷰 라우팅(home↔item·뒤로, `app-runtime.js` event delegation) (3) mermaid SVG = **flowchart/graph 만**(그 외 fallback·정직) (4) `getDoc` 일반화로 `[[ref]]` 가 concept/skill/index 등 임의 wiki md 로 네비 (5) `--http /doc` 가 네비를 브라우저 없이 결정론 실측. smoke 63/63·verify 14/14. 교훈: **ext-apps 클라 App 은 브라우저서 상호작용 가능**(HTML 핸들러 0=CSP-safe 유지·번들 JS 가 event delegation/뷰 라우팅); **순수 hand-rolled 렌더 모듈**(node:fs 0)이 서버·클라·smoke 공유+단위검증의 전제(라이브러리는 CSP 차단). 정직 함정 2건(hand-rolled 지원범위 명시·verify-grep 소스 null 바이트 금지)·1건(런타임 생성 토큰은 정적 grep 불가). 정직 경계=#11 계승(서버/순수모듈 node 실측까지, 호스트 실렌더·클릭은 사용자).
- `2026-06-24-204640+` **skill**: build-mcp-tool **v4** dogfood — 절차 4(A)에 상호작용 뷰어(event delegation·뷰 라우터·hand-rolled 순수 md/SVG)·검증절에 순수모듈 node 단위검증 + 정직 함정 3건 보강. 핵심 불변 ①~⑤ **5회 연속 무변경**(데이터레이어 read-only 함수만 추가)=일반성 실증. 새 skill 아닌 기존 보강(v2·v3 와 동형). 새 concept 페이지 미생성(정직 — PoC 코드제품 특화 교훈은 skill 에 합성, 일반 위키 개념 신설 불요).

## 결과 (실측 — 정직)
- **smoke PASS 63/63** (#11 30 → +33). A(stdio·status_item 일반화 +3) · B(--http·md 렌더·/doc +6) · C(번들 #12 흔적 +1) · **D 순수 모듈 단위 22**(md-render 15·mermaid 7) + 팔레트/소스제거 2. verify_command 14/14(드리프트 0). build exit 0.
- **(1) 리디자인·소스 제거**: STYLE 에 `--op-<op>` 11색 + `.card-<key>` 5톤(왼쪽 accent 바)·SVG 막대 per-key 색. 카운트 카드 6→**5키**(sources 제거), 데이터레이어 6키 불변(`computeWikiStats` 동치 그대로). 외부 CDN/폰트 0(인라인 CSS/SVG).
- **(2) 뷰어 drill-down + md 렌더 + 위키링크 네비**: 행/related/`[[ref]]` 클릭 → `status_item`(getDoc) → 한 iframe 안 뷰 전환(home↔item, 뒤로). hand-rolled md 파서(`md-render.js`, node:fs 0): 제목 h1~h6·**굵게**/*기울임*/`코드`·목록(ul/ol)·표·코드펜스·blockquote·hr·링크·frontmatter 칩·`[[wikilink]]`(data-wikilink). --http `/doc/<ref>` 가 같은 경로를 node 에서 결정론 검증(브라우저 없이 네비 실측).
- **(3) mermaid 실지원 범위(정직)**: **flowchart/graph (TD/TB/LR/RL) 만 SVG** 렌더(노드 `[]`/`()`/`{}`/`(())`·엣지 `-->`/`-->|label|`·CJK 폭 추정·BFS 레이어 레이아웃, hand-rolled SVG 문자열). **그 외 타입(sequence·class·state 등)은 라벨 단 코드블록 fallback**("(mermaid: <type> — SVG 미지원, 원본 표시)") — 가짜 렌더 0. 샘플 = [[concepts/wiki-operations]] 운영루프 flowchart.
- **데이터레이어 불변 유지**: 기존 `computeWikiStats`/`listActivities`/`getActivity` 무변경, `getDoc`/resolveDoc 만 추가(read-only·LLM 0·네트워크 0·path-safe).
- **★ 정직 경계 ★**: 서버·순수모듈은 node 에서 결정론 실측(smoke 49/49: md→기대 DOM·mermaid→SVG·/doc 네비·번들 흔적). **호스트(Claude Desktop) iframe 실렌더·클릭 네비="열림"은 사용자 확인 영역**(rebuild·재시작) — #11 정직 경계 계승.
- **갭/skill**: build-mcp-tool **v4** 갱신 후보(뷰가 "정적 렌더"→**상호작용 뷰어**[클라 event delegation·뷰 라우팅·hand-rolled md/SVG]로 확장 — 핵심 불변 ①~⑤ 무변경) → C8 retro 에서 판정.
