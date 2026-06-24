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
   우선 쓰되(forward-compat), 없으면 **폴더명 타임스탬프**(lastUpdated)·**`## 결과` 절 유무**(status=완료/진행)로
   결정론 파생. skill/concept/project 는 md/README 첫 `# ` 헤더=title(날짜 없음→lastUpdated ""·정직).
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
- [ ] C2 데이터레이어 enumerate(listSprints/Skills/Concepts/Projects) + smoke E 단위(count==list 동치)
- [ ] C3 status_category 도구 + --http /category/<cat> 라우트(정렬 query) + render.js renderCategory
- [ ] C4 render-html categoryBody(정렬 표·data-doc-ref) + 헤더 chrome(뒤로+새로고침) + app-runtime 라우터 확장
- [ ] C5 build + smoke 갱신·검증(enumerate 단위 + /category 정렬 결정론 실측) + verify_command
- [ ] C6 activity + sprint 로그/결과 + README/index + retro + 진화

## task 인덱스
- (단일 컨텍스트로 충분 — checkpoint 로 진행. 모듈 긴밀 결합[wiki-stats↔render-html↔server↔app-runtime↔smoke]이라
  fanout 보다 직접 단계-커밋이 적합 — #12 와 동일 판단.)

## 로그 (프로세스 op 시간축 — §8)
- `2026-06-24-210202` **sprint** 생성(#13). 목표=카드 drill-down+카테고리 목록+새로고침+정렬(읽기 전용 유지). recall=#8~#12
  (번들 클라 App·순수 render 공유·데이터레이어 불변·app-runtime 뷰 라우터). spec #13 갱신(spec-first, C1).

## 결과 (실측 — 정직)
- (C6 에서 종합 기록.)
