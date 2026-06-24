// 데이터레이어 — 이 Loop Engineering 위키 자기 자신의 wiki/ 를 FS 로 읽어 결정론 통계를 산출한다.
// 불변식: LLM 호출 0 · 네트워크 0 · 쓰기 0 (순수 read-only). spec §3 계약을 구현.
// (자기참조: 이 위키가 자기 상태를 노출 = m1 이 ponderloft 를 노출한 것의 미니어처.)

import { readdirSync, existsSync, statSync, readFileSync } from "node:fs";
import { join, dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

// --- 경로 헬퍼 (cwd 무관 — 파일 위치 기준) ---
// 이 파일: services/m1-mcp-app-dashboard/src/wiki-stats.js
//   pkgRoot      = ../        → services/m1-mcp-app-dashboard
//   defaultRepoRoot = ../../../ → repo 루트 (wiki/ 의 부모)
const HERE = dirname(fileURLToPath(import.meta.url));
export function pkgRoot() {
  return resolve(HERE, "..");
}
export function defaultRepoRoot() {
  return resolve(HERE, "..", "..", "..");
}

// --- FS 유틸 ---
function isDir(p) {
  return existsSync(p) && statSync(p).isDirectory();
}
function listMd(dir) {
  // *.md 중 README.md 제외 (카탈로그 파일은 콘텐츠 카운트 아님)
  if (!isDir(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "README.md");
}
function listDirs(dir) {
  if (!isDir(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
}
function countSprintDirs(sprintsDir) {
  // sprint.md 를 가진 하위 폴더만 sprint 로 카운트
  return listDirs(sprintsDir).filter((d) => existsSync(join(sprintsDir, d, "sprint.md"))).length;
}
function countSkillDirs(skillsDir) {
  // SKILL.md 를 가진 하위 폴더만 skill 로 카운트
  return listDirs(skillsDir).filter((d) => existsSync(join(skillsDir, d, "SKILL.md"))).length;
}

// --- 메인: 통계 산출 (spec §3 의 6 키 + generatedFrom) ---
export function computeWikiStats(repoRoot = defaultRepoRoot()) {
  const wiki = join(repoRoot, "wiki");
  const projectsDir = join(wiki, "projects");
  const projects = listDirs(projectsDir); // 각 프로젝트 namespace 폴더 (README.md 는 파일이라 제외됨)

  // sprints: 공통 + 모든 프로젝트
  let sprints = countSprintDirs(join(wiki, "sprints"));
  for (const p of projects) sprints += countSprintDirs(join(projectsDir, p, "sprints"));

  // skills: SKILL.md 보유 폴더 (공통 + 프로젝트)
  let skills = countSkillDirs(join(wiki, "skills"));
  for (const p of projects) skills += countSkillDirs(join(projectsDir, p, "skills"));

  // concepts / sources: .md (README 제외), 공통 + 프로젝트
  let concepts = listMd(join(wiki, "concepts")).length;
  let sources = listMd(join(wiki, "sources")).length;
  for (const p of projects) {
    concepts += listMd(join(projectsDir, p, "concepts")).length;
    sources += listMd(join(projectsDir, p, "sources")).length;
  }

  // activities: 공통 단일 타임라인 (README 제외)
  const activities = listMd(join(wiki, "activities")).length;

  return {
    sprints,
    activities,
    skills,
    concepts,
    sources,
    projects: projects.length,
    generatedFrom: "wiki/",
  };
}

// --- activity 열거 + op 파생 (spec §3b/§3c) ---
// op 어휘집 (§8). 결정론 파생 — activity 에 YAML frontmatter 가 없으므로.
const OPS = [
  "bootstrap", "ingest", "query", "lint", "refactor", "build", "sprint", "task", "retro", "skill",
];
const ACT_ID_RE = /^\d{4}-\d{2}-\d{2}-\d{6}-[a-z0-9-]+$/; // 안전 패턴(path traversal 차단)

function activitiesDir(repoRoot) {
  return join(repoRoot, "wiki", "activities");
}

// 파일명 stem → "YYYY-MM-DD-HHMMSS" (앞 4 토큰)
function timestampOf(id) {
  const m = id.match(/^(\d{4}-\d{2}-\d{2}-\d{6})/);
  return m ? m[1] : "";
}

// 제목 = 첫 '# ' 헤더 (없으면 id)
function titleOf(content, id) {
  const m = content.match(/^#\s+(.+?)\s*$/m);
  return m ? m[1].trim() : id;
}

// op 결정론 파생: (1) op = **X** 라인 → (2) title 내 op 키워드 → (3) slug 첫 토큰 → (4) "other"
function deriveOp(id, content) {
  const explicit = content.match(/op\s*=\s*\*\*([a-zA-Z]+)\*\*/);
  if (explicit && OPS.includes(explicit[1].toLowerCase())) return explicit[1].toLowerCase();
  const title = titleOf(content, id);
  for (const op of OPS) {
    if (new RegExp(`\\b${op}\\b`, "i").test(title)) return op;
  }
  const slug = id.replace(/^\d{4}-\d{2}-\d{2}-\d{6}-/, "");
  const first = slug.split("-")[0];
  if (OPS.includes(first)) return first;
  return "other";
}

// [[wiki/ 경로]] 위키링크 추출 (stem 들)
function relatedLinks(content) {
  const out = [];
  const re = /\[\[([^\]]+)\]\]/g;
  let m;
  while ((m = re.exec(content)) !== null) out.push(m[1].trim());
  return [...new Set(out)];
}

// status_list: activities 를 op별로 그룹/정렬
export function listActivities(repoRoot = defaultRepoRoot()) {
  const dir = activitiesDir(repoRoot);
  const files = listMd(dir); // *.md, README 제외
  const byOp = new Map();
  for (const f of files) {
    const id = f.replace(/\.md$/, "");
    const content = readFileSync(join(dir, f), "utf8");
    const op = deriveOp(id, content);
    const item = { id, timestamp: timestampOf(id), title: titleOf(content, id) };
    if (!byOp.has(op)) byOp.set(op, []);
    byOp.get(op).push(item);
  }
  const groups = [...byOp.keys()].sort().map((op) => {
    const items = byOp.get(op).sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    return { op, count: items.length, items };
  });
  return {
    entity: "activities",
    groupedBy: "op",
    generatedFrom: "wiki/activities/",
    total: files.length,
    groups,
  };
}

// status_item: activity 1개 drill-down (없거나 패턴 불일치 → null)
export function getActivity(repoRoot = defaultRepoRoot(), id = "") {
  if (typeof id !== "string" || !ACT_ID_RE.test(id)) return null;
  const file = join(activitiesDir(repoRoot), `${id}.md`);
  if (!existsSync(file) || !statSync(file).isFile()) return null;
  const body = readFileSync(file, "utf8");
  return {
    id,
    timestamp: timestampOf(id),
    op: deriveOp(id, body),
    title: titleOf(body, id),
    related: relatedLinks(body),
    bytes: Buffer.byteLength(body, "utf8"),
    body,
  };
}

// ── #12: 위키 문서 일반 해석(뷰어 [[ref]] 네비) — read-only·path-safe. 기존 함수는 불변(추가만). ──
// ref 의 top 세그먼트 → 종류(칩 표시용).
const KIND_BY_TOP = { activities: "activity", concepts: "concept", skills: "skill", sources: "source", projects: "project", sprints: "sprint" };

// ref(위키링크 경로·확장자 없이) → wiki/ 내 절대 md 경로 또는 null.
//   규칙: activity stem → activities/<stem>.md(하위호환) · 그 외 → <ref>.md → <ref>/SKILL.md →
//   <ref>/README.md → <ref>/sprint.md 순. path-traversal 차단(.. / 절대경로 / 위키 밖 거부).
export function resolveDoc(repoRoot = defaultRepoRoot(), ref = "") {
  if (typeof ref !== "string") return null;
  const r = ref.trim().replace(/^\[\[/, "").replace(/\]\]$/, "").replace(/^\/+|\/+$/g, "").replace(/\.md$/i, "");
  if (!r || r.includes("..") || r.includes("\0") || ref.startsWith("/")) return null;
  if (!/^[A-Za-z0-9._/-]+$/.test(r)) return null; // 안전 문자만(traversal·특수문자 차단)
  const wiki = resolve(join(repoRoot, "wiki"));
  const candidates = [];
  if (ACT_ID_RE.test(r)) candidates.push(join(wiki, "activities", `${r}.md`));
  candidates.push(join(wiki, `${r}.md`), join(wiki, r, "SKILL.md"), join(wiki, r, "README.md"), join(wiki, r, "sprint.md"));
  for (const c of candidates) {
    const rp = resolve(c);
    if (rp !== wiki && !rp.startsWith(wiki + sep)) continue; // wiki/ 밖이면 거부
    if (existsSync(rp) && statSync(rp).isFile()) return rp;
  }
  return null;
}

// ── #13: enumerate (카테고리별 목록) — read-only·결정론·LLM 0·네트워크 0·쓰기 0. 기존 함수는 불변(추가만). ──
// 각 enumerate → {entity, generatedFrom, total, items:[{id,title,status,lastUpdated,scope,ref}]}.
// total 은 computeWikiStats() 의 해당 키와 **동치**(같은 폴더 규칙으로 세고/열거 — 드리프트 0). 모든 ref 는
// getDoc 로 열린다(목록↔문서 라운드트립). status/lastUpdated 는 **현실 신호로만** 채운다(없으면 ""·날조 금지, §10).

// 문서 맨 앞 YAML frontmatter(--- ... ---)의 상위 key:value 만 파싱(중첩/리스트 무시). 없으면 {}.
function parseFrontmatter(content) {
  const lines = content.split(/\r?\n/);
  if (lines[0] !== "---") return {};
  const fm = {};
  for (let i = 1; i < lines.length; i++) {
    if (lines[i] === "---") break;
    const m = lines[i].match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (m) fm[m[1]] = m[2].trim();
  }
  return fm;
}

// sprint 1개 → 목록 item. 현실 적응: frontmatter 없음(첫 줄 '# sprint') → frontmatter 우선·없으면
//   lastUpdated=폴더명 타임스탬프(id), status=미완료 체크박스('- [ ]') 잔존→"진행" 아니면 "완료"(결정론).
//   (`## 결과` 헤더는 진행중 sprint 도 placeholder 로 미리 둬 부정확 → checkpoint 체크박스가 더 정확.)
function sprintItem(dir, id, ref, scope) {
  const content = readFileSync(join(dir, "sprint.md"), "utf8");
  const fm = parseFrontmatter(content);
  const lastUpdated = fm.last_updated || timestampOf(id);
  // 미완료 체크박스 = **줄머리** "- [ ]" 만(인라인 prose 의 `- [ ]` 언급에 안 속게 line-anchored — 정직 함정).
  const status = fm.status || (/^[ \t]*- \[ \]/m.test(content) ? "진행" : "완료");
  return { id, title: titleOf(content, id), status, lastUpdated, scope, ref };
}

function enumResult(entity, items) {
  return { entity, generatedFrom: "wiki/", total: items.length, items };
}

// listSprints — 공통 wiki/sprints/* + 프로젝트 wiki/projects/*/sprints/* 중 sprint.md 보유 폴더.
//   countSprintDirs 와 같은 폴더 규칙 → total == computeWikiStats().sprints. id 순(타임스탬프=시간순) 정렬.
export function listSprints(repoRoot = defaultRepoRoot()) {
  const wiki = join(repoRoot, "wiki");
  const projectsDir = join(wiki, "projects");
  const items = [];
  const common = join(wiki, "sprints");
  for (const d of listDirs(common)) {
    if (!existsSync(join(common, d, "sprint.md"))) continue;
    items.push(sprintItem(join(common, d), d, `sprints/${d}/sprint`, "common"));
  }
  for (const p of listDirs(projectsDir)) {
    const ps = join(projectsDir, p, "sprints");
    for (const d of listDirs(ps)) {
      if (!existsSync(join(ps, d, "sprint.md"))) continue;
      items.push(sprintItem(join(ps, d), d, `projects/${p}/sprints/${d}/sprint`, "project"));
    }
  }
  items.sort((a, b) => a.id.localeCompare(b.id));
  return enumResult("sprints", items);
}

// listSkills — 공통 wiki/skills/* + 프로젝트 wiki/projects/*/skills/* 중 SKILL.md 보유 폴더.
//   countSkillDirs 와 같은 규칙 → total == computeWikiStats().skills. 날짜·status 신호 없음 → ""(정직).
function skillItem(dir, name, ref, scope) {
  const content = readFileSync(join(dir, "SKILL.md"), "utf8");
  return { id: name, title: titleOf(content, name), status: "", lastUpdated: "", scope, ref };
}
export function listSkills(repoRoot = defaultRepoRoot()) {
  const wiki = join(repoRoot, "wiki");
  const projectsDir = join(wiki, "projects");
  const items = [];
  const common = join(wiki, "skills");
  for (const d of listDirs(common)) {
    if (!existsSync(join(common, d, "SKILL.md"))) continue;
    items.push(skillItem(join(common, d), d, `skills/${d}`, "common"));
  }
  for (const p of listDirs(projectsDir)) {
    const ks = join(projectsDir, p, "skills");
    for (const d of listDirs(ks)) {
      if (!existsSync(join(ks, d, "SKILL.md"))) continue;
      items.push(skillItem(join(ks, d), d, `projects/${p}/skills/${d}`, "project"));
    }
  }
  items.sort((a, b) => a.id.localeCompare(b.id));
  return enumResult("skills", items);
}

// listConcepts — 공통 wiki/concepts/*.md(README 제외) + 프로젝트 wiki/projects/*/concepts/*.md.
//   listMd 와 같은 규칙 → total == computeWikiStats().concepts. id=stem, ref=concepts/<stem>.
function conceptItem(dir, file, refPrefix, scope) {
  const stem = file.replace(/\.md$/, "");
  const content = readFileSync(join(dir, file), "utf8");
  return { id: stem, title: titleOf(content, stem), status: "", lastUpdated: "", scope, ref: `${refPrefix}/${stem}` };
}
export function listConcepts(repoRoot = defaultRepoRoot()) {
  const wiki = join(repoRoot, "wiki");
  const projectsDir = join(wiki, "projects");
  const items = [];
  const common = join(wiki, "concepts");
  for (const f of listMd(common)) items.push(conceptItem(common, f, "concepts", "common"));
  for (const p of listDirs(projectsDir)) {
    const cd = join(projectsDir, p, "concepts");
    for (const f of listMd(cd)) items.push(conceptItem(cd, f, `projects/${p}/concepts`, "project"));
  }
  items.sort((a, b) => a.id.localeCompare(b.id));
  return enumResult("concepts", items);
}

// listProjects — wiki/projects/*(디렉터리, README.md 파일은 listDirs 가 제외) → total == computeWikiStats().projects.
//   title = 각 README 첫 '# ' 헤더, ref = projects/<id>/README.
export function listProjects(repoRoot = defaultRepoRoot()) {
  const projectsDir = join(repoRoot, "wiki", "projects");
  const items = [];
  for (const p of listDirs(projectsDir)) {
    const readme = join(projectsDir, p, "README.md");
    const title = existsSync(readme) ? titleOf(readFileSync(readme, "utf8"), p) : p;
    items.push({ id: p, title, status: "", lastUpdated: "", scope: "project", ref: `projects/${p}/README` });
  }
  items.sort((a, b) => a.id.localeCompare(b.id));
  return enumResult("projects", items);
}

// category 디스패치 — status_category 도구가 쓴다. 알 수 없는 category → null(서버가 isError).
export const CATEGORIES = ["sprints", "skills", "concepts", "projects"];
export function listCategory(repoRoot = defaultRepoRoot(), category = "") {
  switch (category) {
    case "sprints": return listSprints(repoRoot);
    case "skills": return listSkills(repoRoot);
    case "concepts": return listConcepts(repoRoot);
    case "projects": return listProjects(repoRoot);
    default: return null;
  }
}

// getDoc: ref(activity stem 또는 wiki ref) → 문서 1개. 없으면 null. (LLM 0·네트워크 0·읽기만 — 불변 유지.)
export function getDoc(repoRoot = defaultRepoRoot(), ref = "") {
  const r0 = typeof ref === "string" ? ref.trim().replace(/^\[\[/, "").replace(/\]\]$/, "").replace(/\.md$/i, "").replace(/^\/+|\/+$/g, "") : "";
  if (ACT_ID_RE.test(r0)) {
    const a = getActivity(repoRoot, r0); // 하위호환 — 동일 필드(smoke A 동치 유지)
    return a ? { ...a, ref: r0, kind: "activity" } : null;
  }
  const file = resolveDoc(repoRoot, ref);
  if (!file) return null;
  const body = readFileSync(file, "utf8");
  const top = r0.split("/")[0];
  const kind = KIND_BY_TOP[top] || (r0 === "index" ? "index" : "doc");
  return {
    id: r0,
    ref: r0,
    kind,
    timestamp: timestampOf(r0), // 비-activity 면 ""
    op: kind === "activity" ? deriveOp(r0, body) : kind, // 칩에 종류 표시
    title: titleOf(body, r0),
    related: relatedLinks(body),
    bytes: Buffer.byteLength(body, "utf8"),
    body,
  };
}
