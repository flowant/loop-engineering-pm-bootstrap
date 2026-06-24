// 순수 hand-rolled mermaid → SVG **문자열**. **node:fs/네트워크 0**(브라우저 번들 가능·node 단위테스트) ·
// **라이브러리 0**(CSP iframe 이 mermaid lib 의 eval/dynamic-import 를 차단 — 직접 SVG 문자열 구성).
// SVG 를 createElementNS(DOM)가 아닌 **문자열**로 만드는 이유: 순수 모듈이라 서버 --http·클라이언트 App·
// node smoke 가 공유·단위검증(기존 render-html.svgBars 와 동형·같은 CSP-safety[인라인 SVG]).
//
// ★ 지원 범위(정직) ★: **flowchart/graph (TD/TB/LR/RL/BT)** 만 SVG 로 렌더한다.
//   노드 [text](rect)·(text)(rounded)·((text))(circle)·{text}(diamond) · 엣지 --> / --- / -->|label| ·
//   CJK 텍스트 폭 추정 · BFS 레이어 레이아웃(사이클 안전). 그 외 타입(sequenceDiagram·classDiagram 등)은
//   **null 반환** → 호출측(md-render)이 "라벨 단 코드블록"으로 fallback(가짜로 그려진 척 금지, §10).

function escXml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// CJK(전각) 문자는 ~15px, 그 외 ~8.2px 로 폭 추정(고정폭 폰트 가정 아님 — 노드 박스 크기용 근사).
function textWidth(s) {
  let w = 0;
  for (const ch of String(s)) {
    const c = ch.codePointAt(0);
    const wide =
      (c >= 0x1100 && c <= 0x115f) || (c >= 0x2e80 && c <= 0xa4cf) || (c >= 0xac00 && c <= 0xd7a3) ||
      (c >= 0xf900 && c <= 0xfaff) || (c >= 0xff00 && c <= 0xff60) || (c >= 0xffe0 && c <= 0xffe6) ||
      (c >= 0x1f300 && c <= 0x1faff) || (c >= 0x20000 && c <= 0x3fffd);
    w += wide ? 15 : 8.2;
  }
  return w;
}

// 노드 토큰(`[..]`/`(..)`/`((..))`/`{..}`)에서 모양·라벨 추출.
function parseShape(token) {
  if (!token) return null;
  if (token.startsWith("((") && token.endsWith("))")) return { shape: "circle", label: token.slice(2, -2) };
  if (token.startsWith("{") && token.endsWith("}")) return { shape: "diamond", label: token.slice(1, -1) };
  if (token.startsWith("[") && token.endsWith("]")) return { shape: "rect", label: token.slice(1, -1) };
  if (token.startsWith("(") && token.endsWith(")")) return { shape: "round", label: token.slice(1, -1) };
  return null;
}

const NODE_RE = /^([A-Za-z0-9_]+)(\(\(.+?\)\)|\{.+?\}|\[.+?\]|\(.+?\))?/;
const EDGE_RE = /^\s*(-->|---|-\.->|==>|--)(?:\|([^|]*)\|)?\s*/;

// 모양별 색(다색 — render-html 팔레트와 결 맞춤). [fill, stroke]
const SHAPE_COLOR = {
  rect: ["#16263a", "#4ea1ff"],
  round: ["#10331f", "#54d27e"],
  diamond: ["#3a2f12", "#f4b740"],
  circle: ["#3a1430", "#f472b6"],
};

export function mermaidToSvg(src) {
  const raw = String(src == null ? "" : src).replace(/\r\n?/g, "\n");
  const lines = raw.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("%%"));
  if (!lines.length) return null;

  // 1) 타입·방향 — graph/flowchart 만 지원.
  const head = lines[0].match(/^(graph|flowchart)\s+(TD|TB|LR|RL|BT)\b/i);
  if (!head) return null; // sequenceDiagram·classDiagram·… → fallback
  const dir = head[2].toUpperCase();
  const horizontal = dir === "LR" || dir === "RL";

  // 2) 노드·엣지 파싱.
  const nodes = new Map(); // id → {id, label, shape}
  const order = [];
  const edges = [];
  function touch(id, shape) {
    if (!nodes.has(id)) { nodes.set(id, { id, label: id, shape: "rect" }); order.push(id); }
    if (shape) { nodes.get(id).label = shape.label; nodes.get(id).shape = shape.shape; }
  }
  function parseNode(seg) {
    const m = seg.match(NODE_RE);
    if (!m) return null;
    touch(m[1], parseShape(m[2]));
    return { id: m[1], len: m[0].length };
  }
  for (let li = 0; li < lines.length; li++) {
    let stmt = lines[li];
    if (li === 0) stmt = stmt.replace(/^(graph|flowchart)\s+(TD|TB|LR|RL|BT)\b/i, "").trim();
    if (!stmt || /^(subgraph|end)\b/i.test(stmt)) continue; // subgraph 컨테이너는 미지원(노드만, 정직)
    let rest = stmt;
    const first = parseNode(rest);
    if (!first) continue;
    rest = rest.slice(first.len);
    let from = first.id;
    while (true) {
      const em = rest.match(EDGE_RE);
      if (!em) break;
      rest = rest.slice(em[0].length);
      const arrow = em[1] !== "---" && em[1] !== "--"; // --- / -- = 화살표 없음
      const label = em[2] != null ? em[2].trim() : "";
      const nxt = parseNode(rest);
      if (!nxt) break;
      rest = rest.slice(nxt.len);
      edges.push({ from, to: nxt.id, label, arrow });
      from = nxt.id;
    }
  }
  if (!nodes.size) return null;

  // 3) BFS 레이어 랭크(사이클 안전 — back-edge 무시).
  const adj = new Map();
  const indeg = new Map();
  for (const id of order) { adj.set(id, []); indeg.set(id, 0); }
  for (const e of edges) { if (adj.has(e.from) && nodes.has(e.to)) { adj.get(e.from).push(e.to); indeg.set(e.to, indeg.get(e.to) + 1); } }
  let roots = order.filter((id) => indeg.get(id) === 0);
  if (!roots.length) roots = [order[0]];
  const rank = {};
  const seen = new Set();
  let q = [];
  for (const r of roots) { rank[r] = 0; seen.add(r); q.push(r); }
  while (q.length) {
    const u = q.shift();
    for (const v of adj.get(u)) if (!seen.has(v)) { seen.add(v); rank[v] = rank[u] + 1; q.push(v); }
  }
  for (const id of order) if (!(id in rank)) rank[id] = 0; // 미방문(고립) fallback

  // 4) 랭크별 그룹·노드 크기.
  const NODE_H = 38, DIA_H = 50, GAP = 34, RANK_GAP = 92, MARGIN = 18;
  const byRank = [];
  for (const id of order) { const r = rank[id]; (byRank[r] = byRank[r] || []).push(id); }
  const size = {};
  for (const id of order) {
    const n = nodes.get(id);
    const w = Math.max(58, Math.round(textWidth(n.label) + (n.shape === "diamond" ? 44 : n.shape === "circle" ? 34 : 28)));
    const h = n.shape === "diamond" ? DIA_H : NODE_H;
    size[id] = { w: n.shape === "circle" ? Math.max(w, h + 12) : w, h };
  }

  // 5) 좌표 — TB 기준(랭크=행, 순서=열) 계산 후 방향 flip.
  // 각 랭크의 "주축 길이"(가로폭 합)를 구해 최대에 맞춰 가운데 정렬.
  const along = (id) => (horizontal ? size[id].h : size[id].w); // 주축(랭크 내 배치축) 크기
  const rankSpan = byRank.map((ids) => ids.reduce((s, id) => s + along(id), 0) + GAP * Math.max(0, ids.length - 1));
  const maxSpan = Math.max(1, ...rankSpan);
  const pos = {}; // id → {cx, cy}
  for (let r = 0; r < byRank.length; r++) {
    const ids = byRank[r] || [];
    let cur = MARGIN + (maxSpan - rankSpan[r]) / 2;
    for (const id of ids) {
      const a = along(id);
      const center = cur + a / 2;
      if (horizontal) {
        pos[id] = { cx: MARGIN + r * RANK_GAP + size[id].w / 2, cy: center };
      } else {
        pos[id] = { cx: center, cy: MARGIN + r * RANK_GAP + size[id].h / 2 };
      }
      cur += a + GAP;
    }
  }
  // 캔버스 크기
  const numRanks = byRank.length;
  let W, H;
  if (horizontal) { W = MARGIN * 2 + (numRanks - 1) * RANK_GAP + Math.max(...order.map((id) => size[id].w)); H = MARGIN * 2 + maxSpan; }
  else { W = MARGIN * 2 + maxSpan; H = MARGIN * 2 + (numRanks - 1) * RANK_GAP + Math.max(...order.map((id) => size[id].h)); }
  // flip: BT(세로 뒤집기)·RL(가로 뒤집기)
  if (dir === "BT") for (const id of order) pos[id].cy = H - pos[id].cy;
  if (dir === "RL") for (const id of order) pos[id].cx = W - pos[id].cx;

  // 6) SVG 조립.
  const parts = [];
  parts.push(
    `<svg viewBox="0 0 ${Math.round(W)} ${Math.round(H)}" width="100%" role="img" aria-label="mermaid flowchart" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif">`
  );
  parts.push(
    `<defs><marker id="mmar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#8b98a9"/></marker></defs>`
  );
  // 엣지(노드보다 먼저 — 노드가 위에 오게)
  for (const e of edges) {
    const a = pos[e.from], b = pos[e.to];
    if (!a || !b) continue;
    const x1 = a.cx, y1 = a.cy, x2 = b.cx, y2 = b.cy;
    const mk = e.arrow ? ` marker-end="url(#mmar)"` : "";
    parts.push(`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="#8b98a9" stroke-width="1.5"${mk}/>`);
    if (e.label) {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const lw = textWidth(e.label) + 10;
      parts.push(`<rect x="${r1(mx - lw / 2)}" y="${r1(my - 9)}" width="${r1(lw)}" height="16" rx="3" fill="#141b27" stroke="#2a3445"/>`);
      parts.push(`<text x="${r1(mx)}" y="${r1(my + 3)}" text-anchor="middle" font-size="11" fill="#c7d1de">${escXml(e.label)}</text>`);
    }
  }
  // 노드
  for (const id of order) {
    const n = nodes.get(id), p = pos[id], s = size[id];
    const [fill, stroke] = SHAPE_COLOR[n.shape] || SHAPE_COLOR.rect;
    const x = p.cx - s.w / 2, y = p.cy - s.h / 2;
    if (n.shape === "diamond") {
      const pts = `${r1(p.cx)},${r1(y)} ${r1(x + s.w)},${r1(p.cy)} ${r1(p.cx)},${r1(y + s.h)} ${r1(x)},${r1(p.cy)}`;
      parts.push(`<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`);
    } else if (n.shape === "circle") {
      parts.push(`<ellipse cx="${r1(p.cx)}" cy="${r1(p.cy)}" rx="${r1(s.w / 2)}" ry="${r1(s.h / 2)}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`);
    } else {
      const rx = n.shape === "round" ? s.h / 2 : 6;
      parts.push(`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(s.w)}" height="${r1(s.h)}" rx="${r1(rx)}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`);
    }
    parts.push(`<text x="${r1(p.cx)}" y="${r1(p.cy + 4)}" text-anchor="middle" font-size="13" fill="#e6edf3">${escXml(n.label)}</text>`);
  }
  parts.push(`</svg>`);
  return parts.join("");
}

function r1(n) {
  return Math.round(n * 10) / 10;
}
