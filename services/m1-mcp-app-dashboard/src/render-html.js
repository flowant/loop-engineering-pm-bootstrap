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
// #14 sprint status 색(donut 세그먼트) — 완료=green·진행=amber·그 외=grey. 팔레트 단일 출처(데이터레이어는 색 무관).
export const STATUS_COLORS = { "완료": "#54d27e", "진행": "#f4b740", "pending": "#7c8aa0" };
export function statusColor(status) {
  return STATUS_COLORS[status] || OP_COLORS.other;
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
  .mermaid-fallback { border-left:3px solid var(--op-other); }
  /* ── #13 헤더 chrome(뒤로+새로고침) · 카드 클릭 · 정렬 표 ── */
  .chrome { display:flex; gap:8px; margin:0 0 18px; }
  .navbtn { display:inline-flex; align-items:center; gap:5px; background:var(--card); border:1px solid var(--line); border-radius:8px; padding:6px 13px; color:var(--ink); font-size:13px; font-weight:600; cursor:pointer; }
  .navbtn:hover { border-color:var(--accent); color:var(--accent); text-decoration:none; }
  .card[data-category] { cursor:pointer; position:relative; }
  .card[data-category]:hover { transform:translateY(-2px); border-color:var(--accent); }
  a.card.card-link { display:block; text-decoration:none; color:inherit; }
  .card .go { position:absolute; top:12px; right:14px; color:var(--muted); font-size:18px; line-height:1; }
  .card[data-category]:hover .go { color:var(--accent); }
  .sort-th { cursor:pointer; user-select:none; white-space:nowrap; }
  .sort-th a { color:var(--muted); }
  .sort-th:hover, .sort-th:hover a, .sort-th.sort-active, .sort-th.sort-active a { color:var(--accent); }
  .arrow { font-size:10px; opacity:.85; }
  .scope { display:inline-block; margin-left:8px; font-size:11px; color:var(--muted); border:1px solid var(--line); border-radius:5px; padding:0 5px; vertical-align:middle; }
  /* ── #14 인라인 SVG 차트(donut·sparkline·hbars) — 인라인 CSS only, 외부 폰트/CDN 0 ── */
  .charts { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:16px; margin:0 0 6px; }
  .chart { background:var(--card); border:1px solid var(--line); border-radius:12px; padding:16px 16px 14px; margin:0; min-width:0; }
  .chart figcaption { color:var(--muted); font-size:12px; text-transform:uppercase; letter-spacing:.05em; margin:0 0 12px; font-weight:600; }
  .chart svg { display:block; max-width:100%; }
  .donut { display:flex; justify-content:center; }
  .legend { list-style:none; margin:14px 0 0; padding:0; display:flex; flex-wrap:wrap; gap:7px 14px; font-size:12px; }
  .legend li { display:flex; align-items:center; gap:6px; color:var(--muted); }
  .legend .sw { width:10px; height:10px; border-radius:3px; display:inline-block; flex:none; }
  .legend b { color:var(--ink); font-variant-numeric:tabular-nums; }
  /* ── #15 게이트된 편집 — 에딧 버튼·in-place 에디터(textarea + 라이브 미리보기)·저장 상태. 인라인 CSS only. ── */
  button.navbtn { font:inherit; cursor:pointer; }
  .navbtn.primary { background:var(--accent); color:#06121f; border-color:var(--accent); }
  .navbtn.primary:hover { filter:brightness(1.08); color:#06121f; }
  .editbar { display:flex; align-items:center; gap:10px; margin:16px 0 4px; }
  .editbtn { color:#54d27e; border-color:#2f5b3d; }
  .editbtn:hover { border-color:#54d27e; color:#54d27e; }
  .editor { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin:14px 0 0; }
  @media (max-width:760px){ .editor { grid-template-columns:1fr; } }
  .editor-pane { display:flex; flex-direction:column; min-width:0; }
  .editor-label { font-size:11px; color:var(--muted); text-transform:uppercase; letter-spacing:.05em; margin:0 0 6px; }
  textarea.editor-ta { width:100%; min-height:340px; resize:vertical; background:#0b1119; color:var(--ink); border:1px solid var(--line); border-radius:10px; padding:12px 14px; font:13px/1.55 ui-monospace,SFMono-Regular,Menlo,monospace; }
  textarea.editor-ta:focus { outline:none; border-color:var(--accent); }
  .editor-preview { border:1px solid var(--line); border-radius:10px; padding:12px 16px; background:var(--card2); min-height:340px; overflow:auto; }
  .save-status { font-size:13px; color:var(--muted); }
  .save-status.ok { color:#54d27e; } .save-status.err { color:#f97583; }
  .fm-readonly { margin:10px 0 0; }
  .fm-note { font-size:12px; color:var(--muted); margin:2px 0 0; }`;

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

// ── #14 인라인 SVG 차트 3종 — 외부 CDN/라이브러리 0 · 인라인 SVG 문자열 only(CSP-safe) · 순수(부수효과 0). ──
// 각 함수: 데이터(라벨·n) → SVG(+범례) 문자열. 색은 colorOf 콜백/팔레트로(데이터엔 색 없음 — presentation 분리).
// 빈 입력도 graceful(빈 상태 SVG·throw 0) — spec §5-E20.

// (1) donut — 분포(예: sprint status). segments=[{label,n}], colorOf(label)→색. 중앙=total + sub. 범례 = 라벨·n·%.
//   stroke-dasharray 도넛 링: 배경 풀-링(faint) 위에 각 세그먼트를 누적 dashoffset 으로 얹는다. rotate(-90)=12시 시작.
export function svgDonut(segments = [], { colorOf = () => "#4ea1ff", total = null, centerSub = "", size = 168 } = {}) {
  const sum = total != null ? total : segments.reduce((s, x) => s + x.n, 0);
  const thickness = 26, r = size / 2 - thickness / 2 - 2, cx = size / 2, cy = size / 2, C = 2 * Math.PI * r;
  const bg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#2a3445" stroke-width="${thickness}"></circle>`;
  let offset = 0;
  const arcs = sum
    ? segments
        .filter((s) => s.n > 0)
        .map((s) => {
          const len = (s.n / sum) * C;
          const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${colorOf(s.label)}" stroke-width="${thickness}" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"></circle>`;
          offset += len;
          return seg;
        })
        .join("")
    : "";
  const center = `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="30" font-weight="700" fill="#e6edf3">${sum}</text>` +
    (centerSub ? `<text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="11" fill="#8b98a9">${esc(centerSub)}</text>` : "");
  const svg = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="donut chart">${bg}${arcs}${center}</svg>`;
  const legend = segments.length
    ? `<ul class="legend">${segments
        .map((s) => `<li><span class="sw" style="background:${colorOf(s.label)}"></span>${esc(s.label)} <b>${s.n}</b> <span class="ts">${sum ? Math.round((s.n / sum) * 100) : 0}%</span></li>`)
        .join("")}</ul>`
    : `<p class="sub">데이터 없음</p>`;
  return `<div class="donut">${svg}</div>${legend}`;
}

// (2) sparkline — 추세(예: 일자별 activity). points=[{label,n}]. polyline(선)+polygon(area)+circle(dots)+x 라벨(처음/끝)+max.
//   1점이면 점 하나, 0점이면 빈 상태. 인라인 SVG only.
export function svgSparkline(points = [], { width = 300, height = 84, color = "#4ea1ff" } = {}) {
  if (!points.length) return `<p class="sub">데이터 없음</p>`;
  const padX = 10, padTop = 12, padBot = 22, max = Math.max(1, ...points.map((p) => p.n));
  const innerW = width - padX * 2, innerH = height - padTop - padBot;
  const n = points.length;
  const xAt = (i) => padX + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const yAt = (v) => padTop + innerH - (v / max) * innerH;
  const pts = points.map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.n).toFixed(1)}`);
  const baseline = padTop + innerH;
  const area = `<polygon points="${padX},${baseline} ${pts.join(" ")} ${(padX + innerW).toFixed(1)},${baseline}" fill="${color}" fill-opacity="0.16"></polygon>`;
  const line = n > 1 ? `<polyline points="${pts.join(" ")}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></polyline>` : "";
  const dots = points
    .map((p, i) => `<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(p.n).toFixed(1)}" r="3" fill="${color}"><title>${esc(p.label)}: ${p.n}</title></circle>`)
    .join("");
  // x 라벨: 처음·끝(혼잡 방지). day(YYYY-MM-DD) → MM-DD 로 축약.
  const shortL = (l) => String(l).replace(/^\d{4}-/, "");
  const first = `<text x="${padX}" y="${height - 6}" font-size="10" fill="#8b98a9">${esc(shortL(points[0].label))}</text>`;
  const last = n > 1 ? `<text x="${(padX + innerW).toFixed(1)}" y="${height - 6}" text-anchor="end" font-size="10" fill="#8b98a9">${esc(shortL(points[n - 1].label))}</text>` : "";
  const maxLbl = `<text x="${padX}" y="${padTop - 2}" font-size="10" fill="#8b98a9">max ${max}</text>`;
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="sparkline">${area}${line}${dots}${first}${last}${maxLbl}</svg>`;
}

// (3) hbars — 분포(예: op별). rows=[{label,n}], colorOf(label)→색. 라벨·바·값. (옛 svgBars 의 일반화 — colorOf 콜백.)
export function svgHBars(rows = [], { colorOf = () => "#4ea1ff", rowH = 26, padL = 80, padR = 40, width = 300 } = {}) {
  if (!rows.length) return `<p class="sub">데이터 없음</p>`;
  const top = 6, H = top * 2 + rows.length * rowH, max = Math.max(1, ...rows.map((d) => d.n)), barW = width - padL - padR;
  const body = rows
    .map((d, i) => {
      const y = top + i * rowH;
      const w = Math.max(1, Math.round((d.n / max) * barW));
      return (
        `<text x="${padL - 8}" y="${y + 17}" text-anchor="end" font-size="12" fill="#8b98a9">${esc(d.label)}</text>` +
        `<rect x="${padL}" y="${y + 6}" width="${w}" height="14" rx="3" fill="${colorOf(d.label)}"></rect>` +
        `<text x="${padL + w + 6}" y="${y + 17}" font-size="12" fill="#e6edf3">${d.n}</text>`
      );
    })
    .join("");
  return `<svg viewBox="0 0 ${width} ${H}" width="100%" role="img" aria-label="horizontal bars">${body}</svg>`;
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

// ── #13 헤더 chrome(뒤로+새로고침) — 두 모드 통일. app: data-nav-back/data-nav-refresh(번들 runtime delegation) ·
//   http: href(back="/" 등·refresh=현재 경로). back=null 이면 뒤로 생략(home=루트). 인라인 핸들러 0(CSP-safe).
function navChrome({ appNav = false, back = null, refreshHref = null } = {}) {
  const parts = [];
  if (back) {
    parts.push(appNav
      ? `<a href="#" class="navbtn" data-nav-back>← 뒤로</a>`
      : `<a class="navbtn" href="${esc(typeof back === "string" ? back : "/")}">← 뒤로</a>`);
  }
  parts.push(appNav
    ? `<a href="#" class="navbtn" data-nav-refresh>↻ 새로고침</a>`
    : `<a class="navbtn" href="${esc(refreshHref || "/")}">↻ 새로고침</a>`);
  return `<div class="chrome">${parts.join("")}</div>`;
}

// ── #13 카테고리 목록(정렬 표) — sprints/skills/concepts/projects. data = listSprints 등 enumerate 결과. ──
// 정렬: col∈{title,status,lastUpdated}, dir∈{asc,desc}. flat 카테고리만(activities op-그룹은 별도·정렬 비대상).
const CAT_COLUMNS = [
  { key: "title", label: "이름" },
  { key: "status", label: "상태" },
  { key: "lastUpdated", label: "갱신" },
];
const CAT_LABEL = { sprints: "스프린트", skills: "스킬", concepts: "개념", projects: "프로젝트" };
function defaultSort(entity) {
  return entity === "sprints" ? { col: "lastUpdated", dir: "desc" } : { col: "title", dir: "asc" };
}
// 결정론 정렬(안정 타이브레이크=id). desc 는 asc 의 정확한 역순(smoke 가 역전 실측).
export function sortCategoryItems(items, sort) {
  const mul = sort.dir === "desc" ? -1 : 1;
  return [...items].sort((a, b) => {
    let c = String(a[sort.col] ?? "").localeCompare(String(b[sort.col] ?? ""));
    if (c === 0) c = String(a.id).localeCompare(String(b.id));
    return c * mul;
  });
}
function normSort(payload, sort) {
  const cols = CAT_COLUMNS.map((c) => c.key);
  if (sort && cols.includes(sort.col) && (sort.dir === "asc" || sort.dir === "desc")) return sort;
  return defaultSort(payload.entity);
}
function sortTh(entity, col, label, sort, appNav) {
  const active = sort.col === col;
  const arrow = active ? (sort.dir === "asc" ? "▲" : "▼") : "↕";
  const nextDir = active && sort.dir === "asc" ? "desc" : "asc"; // 같은 컬럼 재클릭=토글, 새 컬럼=asc
  const cls = `sort-th${active ? " sort-active" : ""}`;
  if (appNav) return `<th class="${cls}" data-sort="${esc(col)}" data-dir="${nextDir}" role="button">${esc(label)} <span class="arrow">${arrow}</span></th>`;
  const href = `/category/${encodeURIComponent(entity)}?sort=${encodeURIComponent(col)}&dir=${nextDir}`;
  return `<th class="${cls}"><a href="${esc(href)}">${esc(label)} <span class="arrow">${arrow}</span></a></th>`;
}
// categoryBody — 헤더 chrome + 정렬 표. opts: {appNav, sort, refreshHref, backHref}. 행=data-doc-ref(→문서 뷰어).
export function categoryBody(payload, opts = {}) {
  const appNav = !!opts.appNav;
  const sort = normSort(payload, opts.sort);
  const items = sortCategoryItems(payload.items, sort);
  const ths = CAT_COLUMNS.map((c) => sortTh(payload.entity, c.key, c.label, sort, appNav)).join("");
  const rows = items
    .map((it) => {
      const name = appNav
        ? `<a class="item-link" href="#" data-doc-ref="${esc(it.ref)}">${esc(it.title)}</a>`
        : `<a class="item-link" href="/doc/${encodeURIComponent(it.ref)}">${esc(it.title)}</a>`;
      const scope = it.scope ? `<span class="scope">${esc(it.scope)}</span>` : "";
      const status = it.status
        ? `<span class="badge ${it.status === "완료" ? "ok" : "warn"}">${esc(it.status)}</span>`
        : `<span class="ts">—</span>`;
      const upd = it.lastUpdated ? `<span class="ts">${esc(it.lastUpdated)}</span>` : `<span class="ts">—</span>`;
      return `<tr class="row-link" data-doc-ref="${esc(it.ref)}"><td>${name}${scope}</td><td>${status}</td><td>${upd}</td></tr>`;
    })
    .join("");
  const label = CAT_LABEL[payload.entity] || esc(payload.entity);
  return `${navChrome({ appNav, back: opts.backHref ?? true, refreshHref: opts.refreshHref })}
    <h1>${esc(label)} <span class="ts">(${payload.total})</span></h1>
    <p class="sub">live from <code>${esc(payload.generatedFrom)}</code> · 카운트==목록 동치 · LLM 0 · network 0</p>
    <table><thead><tr>${ths}</tr></thead><tbody>${rows}</tbody></table>
    <footer>status_category(${esc(payload.entity)}) · 행 클릭 → 문서 · 헤더 클릭 → 정렬</footer>`;
}

// activities 카테고리 뷰 — #9 op 그룹 표 재사용 + 헤더 chrome(뒤로+새로고침). 정렬 비대상(시간순 유지).
export function activitiesViewBody(list, opts = {}) {
  const appNav = !!opts.appNav;
  return `${navChrome({ appNav, back: opts.backHref ?? true, refreshHref: opts.refreshHref })}
    <h1>activities <span class="ts">(${list.total})</span></h1>
    <p class="sub">op(event) 별 · live from <code>${esc(list.generatedFrom)}</code> · 시간순(정렬 비대상)</p>
    ${renderOpTable(list)}
    <footer>status_list · 행 클릭 → 문서</footer>`;
}

// 카운트 카드 표시 키 — #12: sources 제거(5키). 데이터레이어 computeWikiStats 는 6키 유지(불변),
// 여기 표시에서만 sources 를 뺀다(카드·차트 공유).
export const DISPLAY_KEYS = ["sprints", "activities", "skills", "concepts", "projects"];

// #13 카운트 카드 — 클릭 가능(data-category). app: <div data-category>(runtime delegation) · http: <a href=/category/k>.
//   둘 다 data-category 보유(smoke·번들 흔적). go(›) 표식으로 "들어갈 수 있음" 시각 신호.
function cardEl(k, n, appNav) {
  const inner = `<div class="n">${n}</div><div class="k">${esc(k)}</div><span class="go">›</span>`;
  return appNav
    ? `<div class="card card-${k}" data-category="${esc(k)}" role="button">${inner}</div>`
    : `<a class="card card-${k} card-link" data-category="${esc(k)}" href="/category/${encodeURIComponent(k)}">${inner}</a>`;
}

// #14 차트 섹션 — stats.charts(computeDashboard) 의 집계 3종을 인라인 SVG 차트 3개로. 색은 여기(render)서 부여.
//   charts 미수신(옛 payload·status_dashboard 가 computeWikiStats 만 준 경우) → 정직히 생략 note.
function chartsSection(stats) {
  const c = stats.charts;
  if (!c) return `<h2>charts</h2>\n    <p class="sub">(차트 데이터 미수신 — status_dashboard payload 에 charts 없음)</p>`;
  const donut = svgDonut((c.sprintStatus.counts || []).map((x) => ({ label: x.status, n: x.n })), { colorOf: statusColor, total: c.sprintStatus.total, centerSub: "sprints" });
  const spark = svgSparkline((c.byDay.days || []).map((d) => ({ label: d.day, n: d.n })), { color: CARD_COLORS.activities });
  const hbars = svgHBars((c.ops.ops || []).map((o) => ({ label: o.op, n: o.n })), { colorOf: opColor });
  return `<h2>charts <span class="ts">(인라인 SVG · 외부 CDN 0)</span></h2>
    <div class="charts">
      <figure class="chart chart-donut"><figcaption>sprint 상태 분포</figcaption>${donut}</figure>
      <figure class="chart chart-spark"><figcaption>일자별 활동 추세</figcaption>${spark}</figure>
      <figure class="chart chart-hbars"><figcaption>op별 활동 분포</figcaption>${hbars}</figure>
    </div>`;
}

// 대시보드 body inner(카운트 카드 + 차트 3종 + (list 있으면) op 표). data = {stats, list}.
// list 없으면(클라이언트 App 이 status_list 미수신 등) 카운트·차트만 — 정직히 표 생략 note.
export function dashboardBody({ stats, list = null }, { buildArtifactPresent = true, viewLabel = "MCP App (ext-apps)", appNav = false } = {}) {
  const cards = DISPLAY_KEYS.map((k) => cardEl(k, stats[k], appNav)).join("");
  const badge = buildArtifactPresent
    ? `<span class="badge ok">build artifact ✓</span>`
    : `<span class="badge warn">build artifact 없음</span>`;
  const tableSection = list
    ? `<h2>activities — op(event) 별 (${list.total})</h2>\n    ${renderOpTable(list)}`
    : `<h2>activities — op(event) 별</h2>\n    <p class="sub">(activity 목록 미수신 — status_list 결과 없음)</p>`;
  // 홈 chrome = 새로고침만(뒤로 없음 = 루트). app: data-nav-refresh · http: href="/".
  return `${navChrome({ appNav, back: null, refreshHref: "/" })}
    <h1>Loop Engineering — Wiki Status Dashboard</h1>
    <p class="sub">자기참조 PoC · live from <code>${esc(stats.generatedFrom)}</code> · LLM 0 · network 0 · ${badge}</p>
    <h2>counts <span class="ts">(카드 클릭 → 카테고리 목록)</span></h2>
    <div class="cards">${cards}</div>
    ${chartsSection(stats)}
    ${tableSection}
    <footer>m1-mcp-app-dashboard · ${esc(viewLabel)} · 외부 CDN/원격 0 · 도구 status_dashboard·status_list·status_item·status_category</footer>`;
}

// status_list body inner(op 그룹 표 standalone). #13: 홈 chrome(새로고침) 추가(list.js App 홈).
export function listBody(list, { viewLabel = "MCP App (ext-apps)", appNav = false } = {}) {
  return `${navChrome({ appNav, back: null, refreshHref: "/" })}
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
  // #13: 백바 = 헤더 chrome(뒤로 + 새로고침). http refresh = 현재 문서 경로(opts.refreshHref).
  const chrome = navChrome({ appNav, back: opts.backHref ?? true, refreshHref: opts.refreshHref });
  const related = (item.related && item.related.length)
    ? item.related.map((r) => `<a class="wl" data-wikilink="${esc(r)}" href="${esc(wikiHref(r))}">[[${esc(r)}]]</a>`).join(" ")
    : '<span class="ts">(없음)</span>';
  const ts = item.timestamp ? `<span class="ts">${esc(item.timestamp)}</span> &nbsp; · &nbsp; ` : "";
  // #15: 에딧 버튼 — **클라 App(appNav) + canWrite(쓰기 게이트 ON·프로브 통과)** 일 때만. http/read-only 엔 미렌더.
  const editBar = (appNav && opts.canWrite)
    ? `<div class="editbar"><button class="navbtn editbtn" data-edit>✎ 편집</button></div>`
    : "";
  return `
    ${chrome}${editBar}
    <h1>${esc(item.title)}</h1>
    <p class="meta"><span class="op op-${esc(item.op)}">${esc(item.op)}</span> &nbsp; ${ts}<code>${esc(item.id)}</code> &nbsp; · &nbsp; ${item.bytes} bytes</p>
    <h2>related</h2>
    <p class="meta">${related}</p>
    <h2>본문</h2>
    <div class="md-body">${renderMarkdown(item.body, { wikiHref })}</div>
    <footer>status_item drill-down · 위키 .md 1개 ${opts.canWrite ? "(편집 가능 — ✎)" : "(read-only)"} · hand-rolled markdown</footer>`;
}

// ── #15 편집 뷰 — in-place 에디터(textarea + 라이브 미리보기). textarea.value·preview.innerHTML 는 runtime 이
//   채운다(HTML 에 본문 인라인 안 함 = </textarea> 깨짐·이스케이프 함정 회피, 그리고 입력마다 textarea 재생성 안 함).
//   frontmatter 는 **서버 권위라 편집 불가**(read-only 표시). 저장/취소/상태는 data-* delegation(인라인 핸들러 0, CSP). ──
export function itemEditBody(item, opts = {}) {
  const fmRO = (item.frontmatter && item.frontmatter.trim())
    ? `<div class="fm-readonly">${renderMarkdown(item.frontmatter)}</div><p class="fm-note">↑ frontmatter 는 서버 권위 — 편집 불가(저장 시 그대로 보존).</p>`
    : `<p class="fm-note">frontmatter 없음 — 본문만 저장됩니다.</p>`;
  return `
    ${navChrome({ appNav: true, back: opts.backHref ?? true, refreshHref: opts.refreshHref })}
    <h1>✎ 편집 — ${esc(item.title)}</h1>
    <p class="meta"><code>${esc(item.ref || item.id)}</code> &nbsp; · &nbsp; baseSha <code>${esc(String(item.sha256 || "").slice(0, 12))}…</code></p>
    ${fmRO}
    <div class="editor">
      <div class="editor-pane">
        <div class="editor-label">본문 (markdown · mermaid 펜스 지원)</div>
        <textarea class="editor-ta" data-edit-textarea spellcheck="false"></textarea>
      </div>
      <div class="editor-pane">
        <div class="editor-label">미리보기 (라이브)</div>
        <div class="md-body editor-preview" data-edit-preview></div>
      </div>
    </div>
    <div class="editbar">
      <button class="navbtn primary" data-edit-save>저장</button>
      <button class="navbtn" data-edit-cancel>취소</button>
      <span class="save-status" data-edit-status></span>
    </div>
    <footer>status_page_save · frontmatter 서버 권위 · baseSha256 낙관 동시성 · 저장 후 재로드</footer>`;
}

// 편집 미리보기 — frontmatter(서버 권위) + 편집 중 본문 = 저장 결과와 같은 모습. 순수 md-render(라이브러리 0).
export function renderEditPreview(item, text) {
  return renderMarkdown((item.frontmatter || "") + (typeof text === "string" ? text : ""), {
    wikiHref: () => "#", // 편집 중엔 네비 비활성(클릭 시 runtime dirty 가드가 잡음)
  });
}

// 뷰어 에러(없는 ref) inner — null item 일 때.
export function itemErrorBody(ref, opts = {}) {
  const appNav = !!opts.appNav;
  return `
    ${navChrome({ appNav, back: opts.backHref ?? true, refreshHref: opts.refreshHref })}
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
  return `<style>${STYLE}</style>` + dashboardBody(data, { appNav: true, ...opts });
}
export function renderListHTML(list, opts = {}) {
  return `<style>${STYLE}</style>` + listBody(list, { appNav: true, ...opts });
}
// #12 뷰어 fragment(클라이언트 App 의 item 뷰 — appNav=true: 뒤로/위키링크가 runtime delegation 용). #15: canWrite→에딧버튼.
export function renderItemHTML(item, opts = {}) {
  return `<style>${STYLE}</style>` + itemBody(item, { appNav: true, ...opts });
}
// #15 편집 뷰 fragment(클라이언트 App — textarea·preview·저장은 runtime delegation/JS 가 채움).
export function renderItemEditHTML(item, opts = {}) {
  return `<style>${STYLE}</style>` + itemEditBody(item, { appNav: true, ...opts });
}
export function renderItemErrorHTML(ref, opts = {}) {
  return `<style>${STYLE}</style>` + itemErrorBody(ref, { appNav: true, ...opts });
}
// #13 카테고리 fragment(클라이언트 App — appNav=true: 정렬 th·행·뒤로/새로고침이 runtime delegation 용).
export function renderCategoryHTML(payload, opts = {}) {
  return `<style>${STYLE}</style>` + categoryBody(payload, { appNav: true, ...opts });
}
export function renderActivitiesViewHTML(list, opts = {}) {
  return `<style>${STYLE}</style>` + activitiesViewBody(list, { appNav: true, ...opts });
}
