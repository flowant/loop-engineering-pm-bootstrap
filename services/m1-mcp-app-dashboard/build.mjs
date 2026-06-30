// Bundle each ext-apps client App (ui/<app>.html) into ONE self-contained file
// dist/<app>.html, using vite + vite-plugin-singlefile (spec.md §13.3).
//
// vite-plugin-singlefile inlines the module graph (the ext-apps App runtime, the MCP SDK,
// the shared render-html.js, the injected CSS string) into a single inline
// <script type="module"> with NO external resource reference — so the host fetches exactly
// one file and loads nothing from the network.
//
// `dist/` is a BUILD ARTIFACT: gitignored (schema §9), rebuilt by `npm run build` (and by
// the smoke's verify_command). It is never committed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const here = path.dirname(fileURLToPath(import.meta.url));
const uiDir = path.join(here, 'ui');
const distDir = path.join(here, 'dist');

// The client App entries (one bundled file per entry — "bundle EACH").
const ENTRIES = ['dashboard', 'list'];

// Clean dist ourselves (outDir is outside `root`, so we do not rely on emptyOutDir).
fs.rmSync(distDir, { recursive: true, force: true });

for (const name of ENTRIES) {
  await build({
    root: uiDir,
    logLevel: 'warn',
    plugins: [viteSingleFile()],
    build: {
      outDir: distDir,
      emptyOutDir: false, // we cleaned it above; avoid the outside-root warning
      // Deterministic, self-contained output: inline everything, no per-asset hashing.
      assetsInlineLimit: Number.MAX_SAFE_INTEGER,
      rollupOptions: { input: path.join(uiDir, `${name}.html`) },
    },
  });
  process.stdout.write(`built dist/${name}.html\n`);
}
