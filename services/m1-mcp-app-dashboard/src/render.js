// 서버측 뷰 래퍼 — 데이터레이어를 FS 로 읽어(repoRoot) 순수 render-html.js 로 HTML 을 만든다.
// #11: HTML-string 생성 로직은 전부 render-html.js(순수·node:fs 0)로 이관. 여기는 **FS 데이터 읽기 +
// full-document layout** 만 담당(--http full-page 전송용). 클라이언트 App(ui/<app>.js)은 render-html 의
// fragment 엔트리(renderDashboardHTML·renderListHTML)를 직접 쓴다 = 같은 순수 함수 공유(동치·DRY).

import { computeWikiStats, listActivities, getActivity, getDoc } from "./wiki-stats.js";
import { layout, dashboardBody, listBody, itemBody, notFoundBody, gateBody } from "./render-html.js";

// --http GET / : full-page 대시보드(카운트+차트+op 표). itemLinks=true(라우팅 존재).
export function renderDashboard(repoRoot, { buildArtifactPresent = true, itemLinks = true, viewLabel = "로컬 HTTP 뷰(--http)" } = {}) {
  const stats = computeWikiStats(repoRoot);
  const list = listActivities(repoRoot);
  return layout("Wiki Status Dashboard", dashboardBody({ stats, list }, { buildArtifactPresent, itemLinks, viewLabel }));
}

// full-page op 그룹 표(서버측 — FS 로 읽어 layout). #11: 클라이언트 App 은 render-html 의 renderListHTML 을
// 직접 쓰므로 server 는 더는 이걸 호출하지 않지만, --http 확장·동치 검증용 서버측 헬퍼로 둔다(render-html 위임).
export function renderList(repoRoot, { itemLinks = false, viewLabel = "로컬 HTTP 뷰(--http)" } = {}) {
  const list = listActivities(repoRoot);
  return layout("Activities by op", listBody(list, { itemLinks, viewLabel }));
}

// --http GET /item/<id> : activity drill-down. 없으면 null(server 가 404). itemBody 가 md 렌더(#12).
export function renderItem(repoRoot, id) {
  const a = getActivity(repoRoot, id);
  if (!a) return null;
  return layout(a.title, itemBody(a));
}

// --http GET /doc/<ref> : 일반 위키 문서 뷰어(getDoc — activity stem 또는 wiki ref). #12. 없으면 null(404).
//   itemBody(appNav 기본 false) → 위키링크 href=/doc/<ref> 로 풀-네비(브라우저 없이 결정론 네비 검증 가능).
export function renderDoc(repoRoot, ref) {
  const a = getDoc(repoRoot, ref);
  if (!a) return null;
  return layout(a.title, itemBody(a));
}

// 404 / 게이트 페이지 (full document)
export function render404(id) {
  return layout("404", notFoundBody(id));
}
export function renderGate(distFile) {
  return layout("503 — build 필요", gateBody(distFile));
}
