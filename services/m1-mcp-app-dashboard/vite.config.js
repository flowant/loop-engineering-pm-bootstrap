// vite 빌드 설정 — ext-apps **클라이언트 App**(ui/<app>.html)을 vite-plugin-singlefile 로
// 인라인 단일 HTML(dist/<app>.html)로 번들한다(ext-apps 클라이언트 + app JS + CSS 한 파일).
// scripts/build-ui.mjs 가 각 app 마다 INPUT=<절대경로 ui/<app>.html> 로 호출한다(npm run build 2/2).
// root=ui/ 라 input 파일명이 dist/<app>.html 로 평평하게 출력된다. outDir 은 root 밖이라 절대경로.
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: resolve(here, "ui"),
  logLevel: "warn",
  plugins: [viteSingleFile()],
  build: {
    outDir: resolve(here, "dist"),
    emptyOutDir: false, // dist/wiki-stats.json(데이터레이어 산출물)·다른 app 번들을 지우지 않는다
    rollupOptions: { input: process.env.INPUT },
  },
});
