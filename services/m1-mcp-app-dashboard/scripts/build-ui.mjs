// npm run build (2/2) — UI 번들. 각 ext-apps 클라이언트 App(ui/<app>.html)을 vite-plugin-singlefile 로
// 인라인 단일 HTML(dist/<app>.html)로 빌드한다(ext-apps 클라이언트 + app JS + CSS 한 파일, 외부 리소스 0).
// data layer(src/build.js → dist/wiki-stats.json)는 별도 — package.json 의 build 가 둘을 직렬 실행.
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

const here = dirname(fileURLToPath(import.meta.url));
const pkg = resolve(here, "..");
const APPS = ["dashboard", "list"]; // ui/<app>.html → dist/<app>.html
const viteBin = resolve(pkg, "node_modules", "vite", "bin", "vite.js");

for (const app of APPS) {
  const input = resolve(pkg, "ui", `${app}.html`);
  const r = spawnSync(process.execPath, [viteBin, "build"], {
    cwd: pkg,
    env: { ...process.env, INPUT: input },
    stdio: "inherit",
  });
  const out = resolve(pkg, "dist", `${app}.html`);
  if (r.status !== 0 || !existsSync(out)) {
    console.error(`[build-ui] FAIL ${app} (status=${r.status}, out exists=${existsSync(out)})`);
    process.exit(1);
  }
  console.log(`[build-ui] ui/${app}.html → dist/${app}.html`);
}
