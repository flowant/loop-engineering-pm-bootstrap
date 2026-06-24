# sprint #13 — 카드 drill-down + 카테고리별 목록 + 새로고침 (build op)

> 프로젝트 = [[projects/m1-mcp-app-dashboard/README]] · spec = [[projects/m1-mcp-app-dashboard/spec]] ·
> 직전 sprint = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-201950-rich-viewer-redesign-nav/sprint]] (#12) ·
> skill = [[skills/build-mcp-tool]] · 규약 = 루트 `CLAUDE.md` §0.1·§6·§8·§10. op = **build** (6회차) · 헤드라인.

## 목표 (사용자 피드백 — m1 parity 계속, 읽기 전용)
#12 에서 App 은 다색 상호작용 뷰어(클릭 drill-down·md/mermaid 렌더·`[[ref]]` 네비)다. 이번 #13 은 **카운트
카드를 살아있게** 만든다(실제 ponderloft 대시보드처럼 카드→세부 목록→문서). 편집은 여전히 **다음**(읽기 전용 유지).
1. **카운트 카드 클릭 → 카테고리 목록 뷰** — 대시보드 카드(sprints·activities·skills·concepts·projects)를 클릭
   가능(`data-category=<cat>`) → 그 카테고리의 **목록 뷰**로 이동(app-runtime 라우터에 `category` 뷰 추가, 백스택 연동).
   activities 카드는 #9 이래의 op별 그룹 목록(status_list) 재사용.
2. **데이터레이어 enumerate (read-only·결정론·LLM 0)** — `src/wiki-stats.js` 에 추가(기존 함수 불변):
   `listSprints()`·`listSkills()`·`listConcepts()`·`listProjects()`. 각 `[{id, title, status, lastUpdated, scope, ref}]`.
   **현실 적응(정직)**: sprint.md 에 YAML frontmatter 가 **없다**(첫 줄 `# sprint #N`) → frontmatter 가 있으면
   우선 쓰되(forward-compat), 없으면 **폴더명 타임스탬프**(lastUpdated)·**줄머리 미완료 체크박스(`- [ ]`) 유무**
   (status=진행/완료, line-anchored — 인라인 prose 언급 무시)로 결정론 파생. skill/concept/project 는 md/README 첫
   `# ` 헤더=title(날짜 없음→lastUpdated ""·정직).
   ref = `getDoc` 가 여는 경로(`sprints/<id>/sprint`·`projects/<p>/sprints/<id>/sprint`·`skills/<name>`·
   `concepts/<name>`·`projects/<id>/README`).
3. **새 도구 `status_category({category})`** — 위 목록 반환(App content JSON). app-runtime 이 카드 클릭 시 호출.
   category ∈ {sprints, skills, concepts, projects}(activities 는 status_list 재사용). 게이트 유지.
4. **목록 → 항목 클릭 → 문서 뷰어** — 카테고리 행 클릭(`data-doc-ref=<ref>`) → `status_item`(getDoc) → #12 마크다운
   뷰어. 백스택: 카드→목록→문서→뒤로 체인.
5. **새로고침 버튼 + 헤더 chrome** — 헤더에 `↻ 새로고침`: app-runtime 이 현재 뷰 도구를 재호출→재렌더. **뒤로 버튼(#12)과
   함께 헤더 chrome** 정돈.
6. **정렬 표** — 카테고리 목록의 `<th>` 클릭 정렬(↑/↓ 토글). flat 카테고리(sprints/skills/concepts/projects)에
   적용. activities op-그룹 뷰는 #9 의 op·시간순 정렬 유지(정직 — 그룹 표는 정렬 비대상).

## 맥락 (recall — #8~#12)
- #8 MVP(stdio·도구1) → #9 도구3+로컬HTTP → #10 ext-apps App(정적 HTML 미렌더) → #11 **번들 클라이언트 App**(열림) →
  #12 **상호작용 뷰어**(클릭 drill-down·hand-rolled md/mermaid·`[[ref]]` 네비·다색·sources 카드 제거).
- 데이터레이어 `wiki-stats.js` = #8 이후 결정론·LLM 0·네트워크 0·read-only (불변). #12 가 `getDoc`/`resolveDoc` 추가.
  #13 은 **read-only enumerate 4함수만 추가**(기존 함수 무변경 = 불변 유지 — ⑥회 연속).
- 순수 render(`render-html.js`·`md-render.js`·`mermaid-svg.js`, node:fs 0) = 서버 --http·클라이언트 App·node smoke
  공유. #13 의 categoryBody 도 순수 render-html 에.
- 뷰 라우터 `ui/app-runtime.js`(home↔item, event delegation, 백스택) = #12 신설. #13 은 **category 뷰 + 새로고침 +
  정렬**을 같은 event-delegation 라우터에 확장(인라인 핸들러 0 = CSP-safe 유지).

## checkpoint (재개점)
- [x] C1 sprint #13 생성 + spec #13 갱신(spec-first)
- [x] C2 데이터레이어 enumerate(listSprints/Skills/Concepts/Projects) + node 동치 실측(count==list)
- [x] C3 status_category 도구 + --http /category/<cat> 라우트(정렬 query) + render.js renderCategory
- [x] C4 render-html categoryBody(정렬 표·data-doc-ref) + 헤더 chrome(뒤로+새로고침) + app-runtime 라우터 확장
- [x] C5 build + smoke 갱신·검증(enumerate 단위 + /category 정렬 결정론 실측) + verify_command → 85/85·18/18
- [x] C6 activity + sprint 로그/결과 + README/index + retro + 진화(skill v5)

## task 인덱스
- (단일 컨텍스트로 충분 — checkpoint 로 진행. 모듈 긴밀 결합[wiki-stats↔render-html↔server↔app-runtime↔smoke]이라
  fanout 보다 직접 단계-커밋이 적합 — #12 와 동일 판단.)

## 로그 (프로세스 op 시간축 — §8)
- `2026-06-24-210202` **sprint** 생성(#13). 목표=카드 drill-down+카테고리 목록+새로고침+정렬(읽기 전용 유지). recall=#8~#12
  (번들 클라 App·순수 render 공유·데이터레이어 불변·app-runtime 뷰 라우터). spec #13 갱신(spec-first, C1).
- `2026-06-24-210202+` **task** C2: 데이터레이어 enumerate(`listSprints/Skills/Concepts/Projects`+`listCategory`,
  read-only·LLM 0). 공통+프로젝트 둘 다 열거 → total==computeWikiStats 동치. 정직 적응: sprint.md frontmatter **없음**
  실측 → frontmatter 우선·없으면 폴더명 ts·미완료 체크박스(status)로 결정론 파생, 신호 없는 필드는 "". node 단위
  실측(동치 4/4·ref roundtrip ALL OK). spec status 문구를 체크박스 기반으로 정렬. **함정 발견(C5/C6)**: status 정규식이
  본문의 인라인 `` `- [ ]` `` prose 언급에 속음 → **줄머리 앵커**(`/^[ \t]*- \[ \]/m`)로 교정 + smoke 회귀 → 13개 전부 완료.
- `2026-06-24-210202+` **task** C3+C4: status_category 도구(JSON·게이트, 4도구)+--http `/category/<cat>?sort=&dir=`
  라우트 · render-html `categoryBody`(정렬 표·data-doc-ref 행·결정론 sortCategoryItems)·`navChrome`(뒤로+새로고침)·
  `cardEl`(카드 data-category) · app-runtime 라우터 category 프레임(home↔category↔item 백스택)+정렬(재페치 0)+
  새로고침(도구 재호출) · dashboard/list.js loadHome. curl 실측(카드 5키·/category 200·정렬·번들 흔적·외부 0).
- `2026-06-24-211852` **build** 헤드라인(activity=[[activities/2026-06-24-211852-build-card-drilldown-category-refresh]]).
  C2~C4 통합 빌드+검증. smoke A8(status_category 동치)·B(/category 정렬 asc==desc.reverse 실측)·C(번들 #13 흔적)·
  E(enumerate 단위·카운트==목록 동치·ref roundtrip) 추가 → **85/85**·verify_command **18/18**. server schema z.enum→z.string(핸들러 isError 가드 실측).
- `2026-06-24-211852+` **retro**: 목표 6/6 달성(실측) — (1) 카운트 카드(5키) 클릭 가능(`data-category`)→카테고리 목록 뷰
  (activities=op표 재사용·그 외 4=status_category enumerate). (2) **enumerate + status_category**: `total==computeWikiStats[key]`
  동치 4/4(드리프트 0)·카드 숫자==목록 길이. (3) **새로고침**(`data-nav-refresh` 도구 재호출)·**뒤로**(#12) 헤더 chrome 정돈.
  (4) 목록 행(`data-doc-ref`)→문서 뷰어(getDoc) = 카드→목록→문서→뒤로 백스택. (5) `<th>` **정렬**(재페치 0·desc=asc 역순=결정론).
  (6) m1 parity 진전. smoke 85/85·verify 18/18. 교훈: **데이터레이어가 스칼라→목록(enumerate)으로 일반화**하되 카운트==목록
  동치가 새 드리프트 게이트 · **다단 뷰 라우터**(home↔category↔item·정렬/새로고침이 같은 event delegation) · **현실≠계약이면
  계약을 현실에**(frontmatter 부재 → 폴더명 ts·체크박스 파생·신호 없으면 ""·날조 0). 핵심 불변 ①~⑤ **7회 연속** 무변경
  (read-only enumerate 함수만 추가). 매뉴얼 갭 G17(enumerate 데이터레이어)·G18(현실 vs 계약 frontmatter 부재) 보고. 정직
  경계=#11~#12 계승(순수모듈/서버 node 결정론까지·호스트 실렌더·클릭·정렬 동작은 사용자 Desktop 영역).
- `2026-06-24-211852+` **skill**: build-mcp-tool **v5** dogfood — 절차 2(데이터레이어 enumerate·카운트==목록 동치)·
  4(A)(다단 라우팅·정렬 재페치 0·새로고침)·검증절(enumerate 동치·정렬·roundtrip)·정직 함정 (라)(현실≠계약)·(마)(카운트==목록
  smoke 불변) 보강. 핵심 불변 ①~⑤ 7회 연속 무변경 = 일반성 재실증(v2·v3·v4 dogfood 와 동형). 새 concept 페이지 미생성
  (정직 — PoC 코드제품 특화 교훈은 skill 에 합성, 일반 위키 개념 신설 불요).

## 결과 (실측 — 정직)
- **smoke PASS 85/85**(#12 63 → +22). A(stdio·status_category 동치/도구 4 +3) · B(--http·/category 정렬 실측 +7) ·
  C(번들 #13 흔적 +2) · D(md/mermaid 22, 불변) · **E enumerate 단위 10**(4 카운트==목록 동치·listCategory·status 집합·
  lastUpdated 타임스탬프·ref roundtrip·**status line-anchored 회귀**). verify_command **18/18**(드리프트 0). build exit 0.
- **(1) 카드 drill-down**: 카운트 카드 5키(sprints·activities·skills·concepts·projects) = 클릭 대상(`data-category`).
  app-runtime 라우터에 **category 프레임**(home↔category↔item 백스택). activities → status_list(op 그룹) 재사용 · 그 외 4 →
  status_category. 카드→목록 행(`data-doc-ref`)→문서(getDoc) 체인.
- **(2) enumerate + status_category(★ 카운트==목록 동치 ★)**: `listSprints/Skills/Concepts/Projects`+`listCategory`
  (read-only·LLM 0·네트워크 0·쓰기 0). 공통+프로젝트 둘 다 열거 → `status_category(cat).total == computeWikiStats[cat]`
  실측(sprints 13·skills 4·concepts 7·projects 1, 드리프트 0). 모든 ref → getDoc roundtrip ALL OK.
- **(3) 새로고침 + 헤더 chrome**: 모든 뷰 상단 `← 뒤로`(#12) + `↻ 새로고침`(`data-nav-refresh` 도구 재호출→재렌더).
  순수 render(node:fs 0)가 app(data-*)·http(href) 두 모드 통일. 인라인 핸들러 0(CSP-safe) 유지.
- **(4) 정렬**: 카테고리 표 `<th>` 클릭 정렬(`data-sort`·↑/↓ 토글). 재정렬은 **재페치 0**(보유 payload 재정렬). desc =
  asc 의 정확한 역순(결정론·안정 타이브레이크 id). flat 카테고리만(activities op-그룹은 시간순 유지·정렬 비대상·정직).
  서버 --http `?sort=&dir=` 로 같은 정렬을 브라우저 없이 결정론 실측(asc==desc.reverse).
- **status 정직(현실≠계약) + line-anchored 함정**: sprint.md 에 YAML frontmatter 없음 → 폴더명 타임스탬프(lastUpdated)·
  미완료 체크박스 유무(status)로 결정론 파생. **함정**: 정규식이 본문의 인라인 `` `- [ ]` `` prose 언급(이 sprint 가 그 규칙을
  설명)에 속아 #13 을 잘못 "진행"으로 봤다 → **줄머리 앵커**(`/^[ \t]*- \[ \]/m`, 실제 체크리스트 줄만)로 교정 + smoke
  회귀(E16b). 교정 후 13개 전부 완료. skill/concept/project 는 날짜·status 신호 없음 → "" (날조 0).
- **데이터레이어 불변 유지(⑦회 연속)**: 기존 `computeWikiStats`/`listActivities`/`getActivity`/`getDoc`/`resolveDoc`
  무변경, enumerate 4 + listCategory 만 추가(read-only).
- **★ 정직 경계 ★**: 순수모듈·서버는 node 결정론 실측까지(smoke 85/85). **호스트(Claude Desktop) iframe 실렌더·카드
  클릭·정렬 동작="열림"은 사용자 확인 영역**(rebuild·재시작) — #11~#12 정직 경계 계승.
- **매뉴얼 갭**: G17(데이터레이어 enumerate)·G18(현실 vs 계약 frontmatter 부재) → 정본 보고만(이 sprint·activity).
  **skill**: build-mcp-tool **v5** 갱신(enumerate·다단 라우팅·정렬·새로고침 + 정직 함정 라/마).
- **다음(#14 후보)**: **차트 강화**(카테고리별 추세/타임라인·op 분포 도넛, 인라인 SVG) · 편집(에딧/저장·write 도구) · 검색/필터.
