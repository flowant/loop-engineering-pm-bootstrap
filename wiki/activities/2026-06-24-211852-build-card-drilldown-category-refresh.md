# build — 카드 drill-down + 카테고리 목록 + 새로고침 + 정렬 (sprint #13, build 6회차)

> op = **build**(헤드라인) · 프로젝트 = [[projects/m1-mcp-app-dashboard/README]] ·
> sprint = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-210202-card-drilldown-category-refresh/sprint]] ·
> spec = [[projects/m1-mcp-app-dashboard/spec]] · skill = [[skills/build-mcp-tool]] · 직전 = [[activities/2026-06-24-204640-build-rich-viewer-redesign-nav]] (#12)

## 5W1H
- **누가/언제**: 운영 에이전트, 2026-06-24 21:18 KST (sprint #13, build 6회차).
- **무엇을(사용자 목표·verbatim 요지)**: "카운트 카드 클릭 → 그 카테고리 세부 목록(실제 ponderloft 대시보드처럼),
  새로고침 버튼(+#12 뒤로 버튼과 함께), 목록 정렬." (m1 parity 계속·읽기 전용 유지.)
- **왜**: #12 App 은 보기 좋고 항목/`[[ref]]` 클릭 drill-down 이 되지만 **카운트 카드는 죽어있었다**(숫자만).
  실제 m1 은 카드를 누르면 그 카테고리 세부 목록으로 들어가 항목을 연다.
- **어디서**: 코드 = `services/m1-mcp-app-dashboard/`(위키 밖, §0.1). 위키 아티팩트 = `wiki/projects/m1-mcp-app-dashboard/`.
- **어떻게**: spec-first(#13) → 데이터레이어 enumerate(read-only) → status_category 도구 + /category 라우트 →
  render-html categoryBody(정렬 표)·헤더 chrome(새로고침) → app-runtime 라우터 확장(category 프레임·정렬·새로고침) →
  build(vite) → smoke 갱신·검증 → 이 activity.

## 한 것 (요약)
1. **데이터레이어 enumerate**(`wiki-stats.js`, read-only·LLM 0·네트워크 0·쓰기 0 — **기존 함수 불변, ⑥회 연속**):
   `listSprints/listSkills/listConcepts/listProjects` + `listCategory` 디스패치. 각 `{entity,generatedFrom,total,
   items:[{id,title,status,lastUpdated,scope,ref}]}`. 공통+프로젝트 둘 다 열거 → **total == computeWikiStats 해당 키**
   (카운트==목록 동치, 드리프트 0). 모든 `ref` 는 `getDoc` 로 열림(라운드트립).
2. **새 도구 `status_category({category})`**(JSON·게이트, status_item 동형) — category ∈ {sprints,skills,concepts,
   projects}. 총 **4 도구**(status_dashboard·status_list·status_item·status_category). activities 는 status_list(op 그룹) 재사용.
3. **카드 drill-down + category 뷰**: 카운트 카드 = 클릭 대상(`data-category`). `ui/app-runtime.js` 라우터에
   **category 프레임 추가**(home↔category↔item 백스택). 카드 클릭 → activities=status_list·그 외=status_category →
   `categoryBody` 표 렌더 → 행 클릭(`data-doc-ref`) → status_item(getDoc) → #12 md 뷰어. **카드→목록→문서→뒤로** 체인.
4. **정렬 표**: 표 `<th>` 클릭 정렬(↑/↓ 토글, `data-sort`). flat 카테고리만. 재정렬은 **재페치 0**(클라가 보유한 payload
   재정렬). desc = asc 의 정확한 역순(결정론·안정 타이브레이크=id). 기본 = sprints→lastUpdated desc·그 외→title asc.
5. **새로고침 + 헤더 chrome**: 모든 뷰 상단 `← 뒤로`(#12) + `↻ 새로고침`(`data-nav-refresh`). 새로고침 = 현재 뷰 도구
   재호출→재렌더(home=dashboard+list·category=status_category·item=status_item). 순수 render(node:fs 0)·인라인 핸들러 0(CSP-safe) 유지.

## 결과 (실측 — 정직)
- **smoke PASS 85/85**(#12 63 → +22). A(stdio·status_category 동치/도구4 +3) · B(--http·/category 정렬 실측 +7) ·
  C(번들 #13 흔적 +2) · D(md/mermaid 22, 불변) · **E enumerate 단위 10**(4 카운트==목록 동치·listCategory·status 집합·
  lastUpdated 타임스탬프·ref 라운드트립·**status line-anchored 회귀**). verify_command 18/18(드리프트 0). build exit 0.
- **카운트==목록 동치(★ 드리프트 0 ★)**: sprints 13·skills 4·concepts 7·projects 1 모두 `status_category(cat).total ==
  computeWikiStats[cat]` 실측. 카드 숫자와 목록 길이 일치.
- **정렬 결정론 실측**: `GET /category/sprints?sort=title&dir=asc` vs `dir=desc` 가 행(data-doc-ref) 순서를 **정확히 역전**
  (브라우저 없이 node/HTTP 로 정렬 동작 확증).
- **status 정직 + line-anchored 함정**: sprint.md 에 YAML frontmatter 없음 → 폴더명 타임스탬프(lastUpdated)·미완료
  체크박스 유무(status)로 결정론 파생. **함정 발견**: status 정규식이 처음엔 인라인 prose 의 `` `- [ ]` `` 언급(이 sprint
  본문이 그 패턴을 설명)에 속아 #13 을 잘못 "진행"으로 봤다 → **줄머리 앵커**(`/^[ \t]*- \[ \]/m`)로 교정(실제 체크리스트
  줄만) + smoke 회귀 추가. 교정 후 13개 전부 완료(줄머리 미완료 체크박스 0). skill/concept/project 는 날짜·status 신호
  없음 → "" (날조 0).
- **★ 정직 경계 ★**: 순수모듈·서버는 node 결정론 실측까지. **호스트(Claude Desktop) iframe 실렌더·카드 클릭·정렬 동작은
  사용자 확인 영역**(rebuild·재시작) — #11~#12 정직 경계 계승.

## 매뉴얼 갭 (정직 — 보고만, 정본 수정 권한 밖)
- **G17(데이터레이어 enumerate)**: 정본 `MANUAL.ko.md` 의 build 절은 "통계/스칼라" 데이터레이어만 전제 → **목록(enumerate)
  산출**도 같은 read-only·결정론·count 동치 원리로 확장됨(spec §3·이 sprint). schema 보고.
- **G18(현실 vs spec 계약 — frontmatter 부재)**: task 가 "sprint.md frontmatter 에서 status 파싱"을 요구했으나 현실엔
  frontmatter 가 **없다** → §10 정직 + CLAUDE.md "규약·본문 충돌 시 본문 우선"에 따라 **frontmatter 우선·없으면 폴더명
  ts·체크박스 파생**으로 적응. 데이터 현실에 계약을 맞추는 정직 패턴.
- 상세 = sprint #13 retro([[projects/m1-mcp-app-dashboard/sprints/2026-06-24-210202-card-drilldown-category-refresh/sprint]]).

## 관련
- [[projects/m1-mcp-app-dashboard/README]] · [[projects/m1-mcp-app-dashboard/spec]] · [[skills/build-mcp-tool]] ·
  [[concepts/wiki-operations]] · 직전 [[activities/2026-06-24-204640-build-rich-viewer-redesign-nav]](#12) · [[index]]
