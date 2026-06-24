// smoke — 코드의 결정론 검증 게이트(위키 lint 에 해당). spec §5.
// 서버를 stdio 로 spawn → JSON-RPC tools/list + tools/call(status_dashboard) → 5 점검.
// 하나라도 FAIL 이면 exit 1 (가짜 PASS 금지, §10 정직).

import { existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { computeWikiStats, defaultRepoRoot, pkgRoot } from "../src/wiki-stats.js";

const here = dirname(fileURLToPath(import.meta.url));
const serverPath = resolve(here, "..", "src", "server.js");
const distFile = join(pkgRoot(), "dist", "wiki-stats.json");
const repoRoot = defaultRepoRoot();
const KEYS = ["sprints", "activities", "skills", "concepts", "sources", "projects"];

const checks = [];
function check(name, ok, detail = "") {
  checks.push({ name, ok: !!ok });
  console.error(`  [${ok ? "PASS" : "FAIL"}] ${name}${detail ? " — " + detail : ""}`);
}
function pick(o, ks) {
  const r = {};
  for (const k of ks) r[k] = o[k];
  return r;
}

const transport = new StdioClientTransport({ command: process.execPath, args: [serverPath] });
const client = new Client({ name: "smoke", version: "0.1.0" });

let toolsResult, callResult, connectErr;
try {
  await client.connect(transport); // 1. 핸드셰이크
  toolsResult = await client.listTools(); // 2. tools/list
  callResult = await client.callTool({ name: "status_dashboard", arguments: {} }); // 3. tools/call
} catch (e) {
  connectErr = e;
}

// 1. 핸드셰이크
check("핸드셰이크(stdio connect)", !connectErr, connectErr ? connectErr.message : "");

// 2. tools/list — 정확히 1개, status_dashboard
const tools = (toolsResult && toolsResult.tools) || [];
check("tools/list 도구 1개", tools.length === 1, `len=${tools.length}`);
check(
  "도구 이름 status_dashboard",
  tools.length === 1 && tools[0].name === "status_dashboard",
  tools.map((t) => t.name).join(",")
);

// 3. tools/call — content text JSON parse + 6 키 정수
const text =
  (callResult && callResult.content && callResult.content[0] && callResult.content[0].text) || "";
let stats = null;
try {
  stats = JSON.parse(text);
} catch {
  /* parse 실패 → 아래 check 가 FAIL */
}
check("tools/call 결과 JSON parse", stats !== null, callResult && callResult.isError ? "isError" : "");
check(
  "6 키 전부 정수 ≥ 0",
  stats && KEYS.every((k) => Number.isInteger(stats[k]) && stats[k] >= 0),
  stats ? JSON.stringify(pick(stats, KEYS)) : "(none)"
);
check("sprints ≥ 1 (sanity)", stats && stats.sprints >= 1, stats ? `sprints=${stats.sprints}` : "");

// 4. 동치 — 도구 결과 == 데이터레이어 재계산 (고정 숫자 아닌 동치로 드리프트 차단)
const fresh = computeWikiStats(repoRoot);
check(
  "동치(도구결과 == computeWikiStats 재계산)",
  stats && KEYS.every((k) => stats[k] === fresh[k]),
  `tool=${stats ? JSON.stringify(pick(stats, KEYS)) : "?"} fresh=${JSON.stringify(pick(fresh, KEYS))}`
);

// 5. 빌드 게이트 — 산출물 존재
check("빌드 산출물 dist/wiki-stats.json 존재", existsSync(distFile), distFile);

try {
  await client.close();
} catch {
  /* 종료 정리 실패는 판정에 영향 없음 */
}

const failed = checks.filter((c) => !c.ok);
if (failed.length) {
  console.error(`\nSMOKE FAIL — ${failed.length}/${checks.length} 실패: ${failed.map((c) => c.name).join("; ")}`);
  process.exit(1);
} else {
  console.error(`\nSMOKE PASS — ${checks.length}/${checks.length} 통과.`);
  process.exit(0);
}
