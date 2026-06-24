// 쓰기 경로 — **유일한 writer**(#15). 위키 .md 1개를 게이트를 전부 통과한 뒤에만 저장한다.
// wiki-stats.js(read-only)와 분리: 데이터레이어 read 함수의 "쓰기 0" 불변을 깨지 않으려고 별도 모듈로 격리.
// m1 게이트 미러: G2 경로 confine(realpath) · G3 frontmatter 서버 권위 · G4 sha256 낙관 동시성 · G6 audit/git.
// (G1 deny-by-default 등록은 server.js — 도구를 아예 등록 안 함.) LLM 0 · 네트워크 0 (writeFileSync·git 로컬만).
import { readFileSync, writeFileSync, existsSync, realpathSync, mkdirSync, appendFileSync, statSync } from "node:fs";
import { join, resolve, relative, sep } from "node:path";
import { spawnSync } from "node:child_process";
import { resolveDoc, splitFrontmatter, sha256, defaultRepoRoot, pkgRoot } from "./wiki-stats.js";

// ── G6 git: explicit pathspec 인자 빌더(순수 — smoke 가 단위검증). `git add -A`/`add .` 절대 금지. ──
// 변경 파일만 명시 경로(`-- <rel>`)로 add·commit. repoRoot 는 `-C` 로 지정(cwd 무관).
export function buildGitAddArgs(repoRoot, rel) {
  return ["-C", repoRoot, "add", "--", rel];
}
export function buildGitCommitArgs(repoRoot, rel, msg) {
  return ["-C", repoRoot, "commit", "-m", msg, "--", rel];
}

// audit 로그 경로(dist 안 — .gitignore 라 커밋 안 됨). distDir 미지정 시 pkg/dist.
function auditFile(distDir) {
  return join(distDir || join(pkgRoot(), "dist"), "save-audit.jsonl");
}

// audit 한 줄(JSONL) — 성공 save 마다. ts 는 ISO(서버 코드라 Date 사용 OK; smoke 는 ref/sha 만 본다).
function appendAudit(distDir, entry) {
  try {
    const dir = distDir || join(pkgRoot(), "dist");
    mkdirSync(dir, { recursive: true });
    appendFileSync(auditFile(distDir), JSON.stringify(entry) + "\n");
  } catch { /* audit 실패는 저장 성공을 무효화하지 않음(부수 기록) */ }
}

// ── savePage — 게이트 전부 통과 후에만 writeFileSync. 가짜 ok 금지(거부는 실제 ok:false·쓰기 0, §10). ──
// 입력: {ref, body(editBody = frontmatter 뒤), baseSha256(로드 시 전체 파일 sha), commit?(기본 false), distDir?}
// 반환: {ok:true, bytesAfter, sha256After, committed} | {ok:false, reason:"path"|"conflict"}.
//   ("gate"=빌드 산출물 없음 은 server 가 savePage 전에 판정.)
export function savePage(repoRoot = defaultRepoRoot(), { ref, body, baseSha256, commit = false, distDir } = {}) {
  // G2 경로 confine — resolveDoc(렉시컬 confine: ..·절대경로·위키 밖·비안전문자 거부, 존재 파일만) + realpath(심링크 탈출).
  const file = resolveDoc(repoRoot, ref);
  if (!file) return { ok: false, reason: "path" };
  let real, wikiReal;
  try {
    real = realpathSync(file);
    wikiReal = realpathSync(join(repoRoot, "wiki"));
  } catch {
    return { ok: false, reason: "path" };
  }
  if (real !== wikiReal && !real.startsWith(wikiReal + sep)) return { ok: false, reason: "path" }; // 심링크가 wiki/ 밖 → 거부
  if (!real.endsWith(".md") || !statSync(real).isFile()) return { ok: false, reason: "path" };

  // G4 sha256 낙관 동시성 — 로드 시점 base != 현재 디스크 → conflict(쓰기 전 거부). 빈/불일치 모두 거부(안전).
  const current = readFileSync(real, "utf8");
  const curSha = sha256(current);
  if (typeof baseSha256 !== "string" || baseSha256 !== curSha) {
    return { ok: false, reason: "conflict", sha256Current: curSha };
  }

  // G3 frontmatter 서버 권위 — 클라 body 는 무시하고 **디스크의 frontmatter** 를 verbatim 재부착.
  //   클라 body 에 가짜 "---" 가 있어도 authoritative frontmatter(첫 블록)는 디스크 것 → 가짜는 body 로 흡수.
  const { frontmatter } = splitFrontmatter(current);
  const clientBody = typeof body === "string" ? body : "";
  const next = frontmatter + clientBody;

  // 실제 쓰기(여기 도달 = 게이트 전부 통과). 로컬 writeFileSync only.
  writeFileSync(real, next);
  const sha256After = sha256(next);
  const bytesAfter = Buffer.byteLength(next, "utf8");
  const rel = relative(repoRoot, real);

  // G6 git — commit:true 일 때만 변경 파일만 explicit pathspec 커밋(`git add -- <rel>` · `commit -- <rel>`).
  let committed = false;
  if (commit === true) {
    const msg = `wiki edit(status_page_save): ${rel}`;
    const add = spawnSync("git", buildGitAddArgs(repoRoot, rel), { encoding: "utf8" });
    if (add.status === 0) {
      const ci = spawnSync("git", buildGitCommitArgs(repoRoot, rel, msg), { encoding: "utf8" });
      committed = ci.status === 0;
    }
  }

  appendAudit(distDir, { ts: new Date().toISOString(), ref: String(ref), file: rel, baseSha256, sha256After, bytesAfter, committed });
  return { ok: true, bytesAfter, sha256After, committed };
}
