// 데이터레이어 — 이 Loop Engineering 위키 자기 자신의 wiki/ 를 FS 로 읽어 결정론 통계를 산출한다.
// 불변식: LLM 호출 0 · 네트워크 0 · 쓰기 0 (순수 read-only). spec §3 계약을 구현.
// (자기참조: 이 위키가 자기 상태를 노출 = m1 이 ponderloft 를 노출한 것의 미니어처.)

import { readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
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
