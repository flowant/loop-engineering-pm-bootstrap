// 순수 render — 데이터-in(stats·list·item 객체) → HTML-string-out. **node:fs/네트워크 의존 0**.
// 이래서 두 소비처가 같은 함수를 공유한다: (1) 서버측 render.js(--http full-page, FS 로 데이터 읽어 넘김) ·
// (2) ext-apps **클라이언트 App**(ui/<app>.js — vite 가 이 모듈을 브라우저 번들에 포함, 도구 결과 JSON 을 넘김).
// 불변식: 인라인 CSS/SVG only · 외부 CDN/원격 0 · CSP-safe(외부 리소스 로드 0). 순수 함수(부수효과 0).
// #12: 본문 렌더는 순수 md-render([[md-render]])에 위임(둘 다 node:fs 0 = 순환 없는 순수 모듈 합성).
import { renderMarkdown } from "./md-render.js";

export function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── 다색 팔레트(#12) — op 11종·카드 5키 고유색. 인라인 CSS 만(외부 CDN/폰트 0). ──
// op 색: 시간축의 작업 종류를 한눈에 구분(색칩). 카드 색: 카운트 키별 톤(왼쪽 accent 바).
export const OP_COLORS = {
  bootstrap: "#9b8cff", ingest: "#4ea1ff", query: "#2dd4bf", lint: "#f4b740",
  refactor: "#f97583", build: "#54d27e", sprint: "#c084fc", task: "#9aa7b8",
  retro: "#ff9d5c", skill: "#f472b6", other: "#7c8aa0",
};
// 카운트 카드 5키(#12: sources 제거) — 키별 고유 톤.
export const CARD_COLORS = {
  sprints: "#c084fc", activities: "#4ea1ff", skills: "#f472b6", concepts: "#2dd4bf", projects: "#54d27e",
};
export function opColor(op) {
  return OP_COLORS[op] || OP_COLORS.other;
}
// 팔레트에서 CSS 를 생성(손-반복 없이): :root 변수 + .op-<op> 칩 + .card-<key> 톤.
const opVars = Object.entries(OP_COLORS).map(([op, c]) => `--op-${op}:${c};`).join(" ");
const opCss = Object.entries(OP_COLORS)
  .map(([op, c]) => `  .op-${op}{background:${c}22;color:${c};border-color:${c}66;}`)
  .join("\n");
const cardCss = Object.entries(CARD_COLORS)
  .map(([k, c]) => `  .card-${k}{border-left:3px solid ${c};} .card-${k} .n{color:${c};}`)
  .join("\n");

// 공유 CSS(단일 SSoT) — 서버 layout()·클라이언트 App fragment 둘 다 이걸 인라인한다.
export const STYLE = `
  :root { --bg:#0f1419; --card:#1a2230; --card2:#141b27; --ink:#e6edf3; --muted:#8b98a9; --accent:#4ea1ff; --line:#2a3445; ${opVars} }
  * { box-sizing:border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; }
  .wrap { max-width:920px; margin:0 auto; padding:28px 20px 60px; }
  h1 { font-size:22px; margin:0 0 4px; }
  .sub { color:var(--muted); font-size:13px; margin:0 0 22px; }
  .badge { display:inline-block; padding:2px 8px; border-radius:10px; font-size:12px; font-weight:600; }
  .ok { background:#10331f; color:#54d27e; } .warn { background:#3a2a10; color:#e6b24e; }
  h2 { font-size:15px; color:var(--muted); text-transform:uppercase; letter-spacing:.05em; margin:30px 0 12px; }
  .cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:12px; }
  .card { background:var(--card); border:1px solid var(--line); border-left:3px solid var(--line); border-radius:10px; padding:14px 16px; transition:transform .08s; }
  .card .n { font-size:30px; font-weight:700; color:var(--accent); }
  .card .k { font-size:12px; color:var(--muted); text-transform:uppercase; letter-spacing:.04em; }
${cardCss}
  table { width:100%; border-collapse:collapse; font-size:13px; }
  th,td { text-align:left; padding:7px 10px; border-bottom:1px solid var(--line); vertical-align:top; }
  th { color:var(--muted); font-weight:600; }
  tr.row-link:hover td { background:var(--card2); }
  .op { display:inline-block; min-width:74px; text-align:center; padding:1px 8px; border-radius:6px; background:#13202f; color:var(--accent); border:1px solid transparent; font-weight:600; font-size:12px; }
${opCss}
  a { color:var(--accent); text-decoration:none; } a:hover { text-decoration:underline; }
  a.item-link { color:var(--ink); } a.item-link:hover { color:var(--accent); }
  .ts { color:var(--muted); font-variant-numeric:tabular-nums; white-space:nowrap; }
  pre { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:16px; overflow:auto; white-space:pre-wrap; word-break:break-word; font-size:13px; }
  .meta { color:var(--muted); font-size:13px; margin:0 0 14px; }
  footer { margin-top:34px; color:var(--muted); font-size:12px; border-top:1px solid var(--line); padding-top:14px; }
  /* ── #12 마크다운 뷰어 본문(.md-body) — hand-rolled md-render 산출, 인라인 CSS only ── */
  .backbar { margin:0 0 14px; }
  .md-body { font-size:14.5px; }
  .md-body h1,.md-body h2,.md-body h3,.md-body h4,.md-body h5,.md-body h6 { color:var(--ink); text-transform:none; letter-spacing:0; line-height:1.3; margin:18px 0 8px; }
  .md-h1 { font-size:21px; border-bottom:1px solid var(--line); padding-bottom:6px; }
  .md-h2 { font-size:18px; } .md-h3 { font-size:16px; } .md-h4 { font-size:14.5px; color:var(--muted); }
  .md-body code { background:#0b1119; border:1px solid var(--line); border-radius:4px; padding:1px 5px; font-size:.9em; color:#e6b88a; }
  .md-body pre.code { padding:12px 14px; } .md-body pre.code code { background:none; border:0; padding:0; color:var(--ink); }
  .md-quote { border-left:3px solid var(--accent); margin:12px 0; padding:4px 14px; color:var(--muted); background:var(--card2); border-radius:0 8px 8px 0; }
  .md-table { margin:12px 0; } .md-table th { background:var(--card2); }
  .md-list { padding-left:22px; } .md-list li { margin:3px 0; }
  .md-body hr { border:0; border-top:1px solid var(--line); margin:20px 0; }
  a.wl { color:#7cc4ff; background:#10243a; border-radius:4px; padding:0 4px; } a.wl:hover { background:#16314f; text-decoration:none; }
  a.ext { color:#2dd4bf; }
  .md-frontmatter { display:flex; flex-wrap:wrap; gap:6px; margin:0 0 16px; }
  .fm-chip { background:var(--card2); border:1px solid var(--line); border-radius:6px; padding:2px 8px; font-size:12px; color:var(--muted); }
  .fm-chip b { color:var(--ink); }
  .mermaid { background:var(--card2); border:1px solid var(--line); border-radius:10px; padding:14px; margin:14px 0; overflow:auto; }
  .mermaid-fallback { border-left:3px solid var(--op-other); }`;

// 전체 문서(서버측 --http 전용 — full document). 클라이언트 App 은 layout 대신 fragment(아래)를 쓴다.
export function layout(title, bodyHtml) {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>${STYLE}
</style>
</head>
<body><div class="wrap">${bodyHtml}</div></body>
</html>`;
}

// 인라인 SVG 막대 차트 (외부 CDN 0). data = [{k, n}]. 막대색 = 카드 팔레트(per-key, #12).
function svgBars(data) {
  const W = 880, rowH = 30, padL = 96, padR = 60, top = 8;
  const H = top * 2 + data.length * rowH;
  const max = Math.max(1, ...data.map((d) => d.n));
  const barW = W - padL - padR;
  const rows = data
    .map((d, i) => {
      const y = top + i * rowH;
      const w = Math.round((d.n / max) * barW);
      const fill = CARD_COLORS[d.k] || "#4ea1ff";
      return (
        `<text x="${padL - 10}" y="${y + 18}" text-anchor="end" font-size="12" fill="#8b98a9">${esc(d.k)}</text>` +
        `<rect x="${padL}" y="${y + 6}" width="${w}" height="16" rx="3" fill="${fill}"></rect>` +
        `<text x="${padL + w + 8}" y="${y + 18}" font-size="12" fill="#e6edf3">${d.n}</text>`
      );
    })
    .join("");
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="wiki counts">${rows}</svg>`;
}

// op별 activity 표 (대시보드·리스트 공유 — DRY). #12: 모든 행이 **drill-down 클릭 대상**(data-item-id).
//   --http 는 title anchor href(/item/<id>)로 풀-네비, App 은 번들 runtime 이 data-item-id 클릭을 가로채
//   status_item 호출(같은 마크업, 두 소비처). 인라인 JS/핸들러 0(CSP-safe) — 동작은 번들 runtime 의 delegation.
//   op 칩 = 색칩(op-<op> 색, #12 다색).
export function renderOpTable(list) {
  const rows = list.groups
    .map((g) =>
      g.items
        .map((it, idx) => {
          const opCell = idx === 0 ? `<td rowspan="${g.items.length}"><span class="op op-${esc(g.op)}">${esc(g.op)}</span> <span class="ts">×${g.count}</span></td>` : "";
          const titleCell = `<a class="item-link" href="/item/${esc(it.id)}" data-item-id="${esc(it.id)}">${esc(it.title)}</a>`;
          return `<tr class="row-link" data-item-id="${esc(it.id)}">${opCell}<td class="ts">${esc(it.timestamp)}</td><td>${titleCell}</td></tr>`;
        })
        .join("")
    )
    .join("");
  return `<table><thead><tr><th>op</th><th>timestamp</th><th>title (drill-down →)</th></tr></thead><tbody>${rows}</tbody></table>`;
}

// 카운트 카드 표시 키 — #12: sources 제거(5키). 데이터레이어 computeWikiStats 는 6키 유지(불변),
// 여기 표시에서만 sources 를 뺀다(카드·차트 공유).
export const DISPLAY_KEYS = ["sprints", "activities", "skills", "concepts", "projects"];

// 대시보드 body inner(카운트 카드 + SVG + (list 있으면) op 표). data = {stats, list}.
// list 없으면(클라이언트 App 이 status_list 미수신 등) 카운트·차트만 — 정직히 표 생략 note.
export function dashboardBody({ stats, list = null }, { buildArtifactPresent = true, viewLabel = "MCP App (ext-apps)" } = {}) {
  const cards = DISPLAY_KEYS.map(
    (k) => `<div class="card card-${k}"><div class="n">${stats[k]}</div><div class="k">${k}</div></div>`
  ).join("");
  const chart = svgBars(DISPLAY_KEYS.map((k) => ({ k, n: stats[k] })));
  const badge = buildArtifactPresent
    ? `<span class="badge ok">build artifact ✓</span>`
    : `<span class="badge warn">build artifact 없음</span>`;
  const tableSection = list
    ? `<h2>activities — op(event) 별 (${list.total})</h2>\n    ${renderOpTable(list)}`
    : `<h2>activities — op(event) 별</h2>\n    <p class="sub">(activity 목록 미수신 — status_list 결과 없음)</p>`;
  return `
    <h1>Loop Engineering — Wiki Status Dashboard</h1>
    <p class="sub">자기참조 PoC · live from <code>${esc(stats.generatedFrom)}</code> · LLM 0 · network 0 · ${badge}</p>
    <h2>counts</h2>
    <div class="cards">${cards}</div>
    <h2>counts (chart)</h2>
    ${chart}
    ${tableSection}
    <footer>m1-mcp-app-dashboard · ${esc(viewLabel)} · 외부 CDN/원격 0 · 도구 status_dashboard·status_list·status_item</footer>`;
}

// status_list body inner(op 그룹 표 standalone).
export function listBody(list, { viewLabel = "MCP App (ext-apps)" } = {}) {
  return `
    <h1>Loop Engineering — Activities by op</h1>
    <p class="sub">live from <code>${esc(list.generatedFrom)}</code> · ${list.total} activities · LLM 0 · network 0</p>
    <h2>activities — op(event) 별 (${list.total})</h2>
    ${renderOpTable(list)}
    <footer>status_list · ${esc(viewLabel)} · 외부 CDN/원격 0</footer>`;
}

// status_item body inner(drill-down 뷰어). item = getDoc/getActivity 결과. #12: raw <pre> → md 렌더.
//   opts.appNav=true → 뒤로/위키링크가 번들 runtime delegation 용(data-nav-back·data-wikilink, href="#").
//   appNav=false(--http) → 뒤로=/ · 위키링크 href=/doc/<ref>(서버 라우트). wikiHref 로 두 모드 통일.
export function itemBody(item, opts = {}) {
  const appNav = !!opts.appNav;
  const wikiHref = opts.wikiHref || ((ref) => (appNav ? "#" : "/doc/" + encodeURIComponent(ref)));
  const back = appNav
    ? `<a href="#" class="wl" data-nav-back>← 뒤로</a>`
    : `<a href="${esc(opts.backHref || "/")}">← dashboard</a>`;
  const related = (item.related && item.related.length)
    ? item.related.map((r) => `<a class="wl" data-wikilink="${esc(r)}" href="${esc(wikiHref(r))}">[[${esc(r)}]]</a>`).join(" ")
    : '<span class="ts">(없음)</span>';
  const ts = item.timestamp ? `<span class="ts">${esc(item.timestamp)}</span> &nbsp; · &nbsp; ` : "";
  return `
    <p class="sub backbar">${back}</p>
    <h1>${esc(item.title)}</h1>
    <p class="meta"><span class="op op-${esc(item.op)}">${esc(item.op)}</span> &nbsp; ${ts}<code>${esc(item.id)}</code> &nbsp; · &nbsp; ${item.bytes} bytes</p>
    <h2>related</h2>
    <p class="meta">${related}</p>
    <h2>본문</h2>
    <div class="md-body">${renderMarkdown(item.body, { wikiHref })}</div>
    <footer>status_item drill-down · 위키 .md 1개 (read-only) · hand-rolled markdown</footer>`;
}

// 뷰어 에러(없는 ref) inner — null item 일 때.
export function itemErrorBody(ref, opts = {}) {
  const appNav = !!opts.appNav;
  const back = appNav ? `<a href="#" class="wl" data-nav-back>← 뒤로</a>` : `<a href="/">← dashboard</a>`;
  return `
    <p class="sub backbar">${back}</p>
    <h1>문서를 열 수 없음</h1>
    <p class="sub"><code>${esc(ref)}</code> 에 해당하는 위키 문서(activity·concept·skill·…)가 없거나 잘못된 참조입니다.</p>
    <footer>status_item · read-only 뷰어</footer>`;
}

export function notFoundBody(id) {
  return `<h1>404 — 항목 없음</h1><p class="sub"><code>${esc(id)}</code> 에 해당하는 activity 가 없습니다. <a href="/">← dashboard</a></p>`;
}
export function gateBody(distFile) {
  return `<h1>503 — 빌드 산출물 없음</h1><p class="sub"><code>${esc(distFile)}</code> 없음 — <code>npm run build</code> 를 먼저 실행하세요(빌드 게이트, spec §4).</p>`;
}

// ── 클라이언트 App fragment 엔트리(root.innerHTML 용 — <style> 인라인 + body inner) ──
// root(=<div id="app" class="wrap">) 안에 들어가므로 .wrap 으로 재감싸지 않는다. STYLE 은 fragment 가
// 인라인해 들고 온다(브라우저가 div 안 <style> 도 전역 적용). 외부 리소스 로드 0(CSP-safe).
export function renderDashboardHTML(data, opts = {}) {
  return `<style>${STYLE}</style>` + dashboardBody(data, opts);
}
export function renderListHTML(list, opts = {}) {
  return `<style>${STYLE}</style>` + listBody(list, opts);
}
// #12 뷰어 fragment(클라이언트 App 의 item 뷰 — appNav=true: 뒤로/위키링크가 runtime delegation 용).
export function renderItemHTML(item, opts = {}) {
  return `<style>${STYLE}</style>` + itemBody(item, { appNav: true, ...opts });
}
export function renderItemErrorHTML(ref, opts = {}) {
  return `<style>${STYLE}</style>` + itemErrorBody(ref, { appNav: true, ...opts });
}
