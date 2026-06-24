// npm run build — 통계를 계산해 dist/wiki-stats.json 으로 쓴다.
// 이 산출물이 (1) 빌드 게이트 마커(server.js 가 existsSync 로 확인), (2) 사람이 들여다볼 스냅샷.
// spec §4 (빌드 게이트 불변식) 구현.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { computeWikiStats, defaultRepoRoot, pkgRoot } from "./wiki-stats.js";

const repoRoot = defaultRepoRoot();
const stats = computeWikiStats(repoRoot);

const distDir = join(pkgRoot(), "dist");
mkdirSync(distDir, { recursive: true });
const out = join(distDir, "wiki-stats.json");
writeFileSync(out, JSON.stringify(stats, null, 2) + "\n");

console.log(`[build] wiki-stats → ${out}`);
console.log(`[build] ${JSON.stringify(stats)}`);
