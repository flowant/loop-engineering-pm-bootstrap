// 뷰 렌더 — 데이터레이어 결과를 "보이는" plain HTML 대시보드로 렌더한다(spec §1·§2).
// 불변식: 인라인 CSS/SVG only · 외부 CDN/원격 스크립트 0 · 인라인 JS 0(CSP-safe). 순수 함수.
// 두 소비처(같은 함수 공유 — 동치): (1) --http 뷰 모드(GET / = renderDashboard, /item/<id> = renderItem) ·
// (2) ext-apps MCP App UI 리소스(server.js registerAppResource → renderDashboard·renderList, itemLinks=false 정적).

import { computeWikiStats, listActivities, getActivity } from "./wiki-stats.js";

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// 공통 레이아웃: 외부 리소스 0, <style> 인라인.
function layout(title, bodyHtml) {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>
  :root { --bg:#0f1419; --card:#1a2230; --ink:#e6edf3; --muted:#8b98a9; --accent:#4ea1ff; --line:#2a3445; }
  * { box-sizing:border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; }
  .wrap { max-width:920px; margin:0 auto; padding:28px 20px 60px; }
  h1 { font-size:22px; margin:0 0 4px; }
  .sub { color:var(--muted); font-size:13px; margin:0 0 22px; }
  .badge { display:inline-block; padding:2px 8px; border-radius:10px; font-size:12px; font-weight:600; }
  .ok { background:#10331f; color:#54d27e; } .warn { background:#3a2a10; color:#e6b24e; }
  h2 { font-size:15px; color:var(--muted); text-transform:uppercase; letter-spacing:.05em; margin:30px 0 12px; }
  .cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:12px; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:14px 16px; }
  .card .n { font-size:30px; font-weight:700; color:var(--accent); }
  .card .k { font-size:12px; color:var(--muted); text-transform:uppercase; letter-spacing:.04em; }
  table { width:100%; border-collapse:collapse; font-size:13px; }
  th,td { text-align:left; padding:7px 10px; border-bottom:1px solid var(--line); vertical-align:top; }
  th { color:var(--muted); font-weight:600; }
  .op { display:inline-block; min-width:74px; padding:1px 8px; border-radius:6px; background:#13202f; color:var(--accent); font-weight:600; font-size:12px; }
  a { color:var(--accent); text-decoration:none; } a:hover { text-decoration:underline; }
  .ts { color:var(--muted); font-variant-numeric:tabular-nums; white-space:nowrap; }
  pre { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:16px; overflow:auto; white-space:pre-wrap; word-break:break-word; font-size:13px; }
  .meta { color:var(--muted); font-size:13px; margin:0 0 14px; }
  footer { margin-top:34px; color:var(--muted); font-size:12px; border-top:1px solid var(--line); padding-top:14px; }
</style>
</head>
<body><div class="wrap">${bodyHtml}</div></body>
</html>`;
}

// 인라인 SVG 막대 차트 (외부 CDN 0). data = [{k, n}]
function svgBars(data) {
  const W = 880, rowH = 30, padL = 96, padR = 60, top = 8;
  const H = top * 2 + data.length * rowH;
  const max = Math.max(1, ...data.map((d) => d.n));
  const barW = W - padL - padR;
  const rows = data
    .map((d, i) => {
      const y = top + i * rowH;
      const w = Math.round((d.n / max) * barW);
      return (
        `<text x="${padL - 10}" y="${y + 18}" text-anchor="end" font-size="12" fill="#8b98a9">${esc(d.k)}</text>` +
        `<rect x="${padL}" y="${y + 6}" width="${w}" height="16" rx="3" fill="#4ea1ff"></rect>` +
        `<text x="${padL + w + 8}" y="${y + 18}" font-size="12" fill="#e6edf3">${d.n}</text>`
      );
    })
    .join("");
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="wiki counts">${rows}</svg>`;
}

// op별 activity 표 (renderDashboard·renderList 공유 — DRY). itemLinks=true 면 /item/ 링크(--http
// 라우팅 존재), false 면 정적 텍스트(MCP App iframe — navigation 없음). 인라인 JS 0(CSP-safe).
function renderOpTable(list, { itemLinks = true } = {}) {
  const rows = list.groups
    .map((g) =>
      g.items
        .map((it, idx) => {
          const opCell = idx === 0 ? `<td rowspan="${g.items.length}"><span class="op">${esc(g.op)}</span> <span class="ts">×${g.count}</span></td>` : "";
          const titleCell = itemLinks ? `<a href="/item/${esc(it.id)}">${esc(it.title)}</a>` : esc(it.title);
          return `<tr>${opCell}<td class="ts">${esc(it.timestamp)}</td><td>${titleCell}</td></tr>`;
        })
        .join("")
    )
    .join("");
  const head = itemLinks ? "title (drill-down →)" : "title";
  return `<table><thead><tr><th>op</th><th>timestamp</th><th>${head}</th></tr></thead><tbody>${rows}</tbody></table>`;
}

// 대시보드(카운트 카드 + SVG + op별 activity 표). 게이트 통과 가정(server 가 검사).
// 두 호출처: (1) --http GET /(itemLinks 기본 true) · (2) ext-apps UI 리소스 ui://m1-dashboard/dashboard.html
// (itemLinks=false, 정적 렌더 — 호스트 iframe 이 그대로 표시). viewLabel = footer 문맥 라벨.
export function renderDashboard(repoRoot, { buildArtifactPresent = true, itemLinks = true, viewLabel = "로컬 HTTP 뷰(--http)" } = {}) {
  const stats = computeWikiStats(repoRoot);
  const list = listActivities(repoRoot);
  const KEYS = ["sprints", "activities", "skills", "concepts", "sources", "projects"];

  const cards = KEYS.map(
    (k) => `<div class="card"><div class="n">${stats[k]}</div><div class="k">${k}</div></div>`
  ).join("");

  const chart = svgBars(KEYS.map((k) => ({ k, n: stats[k] })));
  const table = renderOpTable(list, { itemLinks });

  const badge = buildArtifactPresent
    ? `<span class="badge ok">build artifact ✓</span>`
    : `<span class="badge warn">build artifact 없음</span>`;

  const body = `
    <h1>Loop Engineering — Wiki Status Dashboard</h1>
    <p class="sub">자기참조 PoC · live from <code>${esc(stats.generatedFrom)}</code> · LLM 0 · network 0 · ${badge}</p>
    <h2>counts</h2>
    <div class="cards">${cards}</div>
    <h2>counts (chart)</h2>
    ${chart}
    <h2>activities — op(event) 별 (${list.total})</h2>
    ${table}
    <footer>m1-mcp-app-dashboard · ${esc(viewLabel)} · 외부 CDN/원격 0 · 도구 status_dashboard·status_list·status_item</footer>`;
  return layout("Wiki Status Dashboard", body);
}

// status_list 의 ext-apps UI 리소스 ui://m1-dashboard/list.html — op 그룹 activity 표 standalone.
// 같은 renderOpTable 공유(itemLinks 기본 false = 정적). CSP-safe(인라인 SVG/CSS, 외부/JS 0).
export function renderList(repoRoot, { itemLinks = false, viewLabel = "MCP App (ext-apps)" } = {}) {
  const list = listActivities(repoRoot);
  const body = `
    <h1>Loop Engineering — Activities by op</h1>
    <p class="sub">live from <code>${esc(list.generatedFrom)}</code> · ${list.total} activities · LLM 0 · network 0</p>
    <h2>activities — op(event) 별 (${list.total})</h2>
    ${renderOpTable(list, { itemLinks })}
    <footer>status_list · ${esc(viewLabel)} · 외부 CDN/원격 0</footer>`;
  return layout("Activities by op", body);
}

// GET /item/<id> — drill-down. 없으면 null(server 가 404).
export function renderItem(repoRoot, id) {
  const a = getActivity(repoRoot, id);
  if (!a) return null;
  const related = a.related.length
    ? a.related.map((r) => `<code>[[${esc(r)}]]</code>`).join(" · ")
    : "<span class=\"ts\">(없음)</span>";
  const body = `
    <p class="sub"><a href="/">← dashboard</a></p>
    <h1>${esc(a.title)}</h1>
    <p class="meta"><span class="op">${esc(a.op)}</span> &nbsp; <span class="ts">${esc(a.timestamp)}</span> &nbsp; · &nbsp; <code>${esc(a.id)}</code> &nbsp; · &nbsp; ${a.bytes} bytes</p>
    <h2>related</h2>
    <p class="meta">${related}</p>
    <h2>본문 (raw markdown)</h2>
    <pre>${esc(a.body)}</pre>
    <footer>status_item drill-down · 위키 .md 1개 (read-only)</footer>`;
  return layout(a.title, body);
}

// 404 / 게이트 페이지
export function render404(id) {
  return layout("404", `<h1>404 — 항목 없음</h1><p class="sub"><code>${esc(id)}</code> 에 해당하는 activity 가 없습니다. <a href="/">← dashboard</a></p>`);
}
export function renderGate(distFile) {
  return layout("503 — build 필요", `<h1>503 — 빌드 산출물 없음</h1><p class="sub"><code>${esc(distFile)}</code> 없음 — <code>npm run build</code> 를 먼저 실행하세요(빌드 게이트, spec §4).</p>`);
}
