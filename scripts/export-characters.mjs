// npm run characters              export every character to public/characters/<id>.svg (layered, for Inkscape)
// npm run characters -- --only naruto,luffy
// npm run characters -- --force luffy      re-export over your edits (the old file is backed up first)
//
// Files you have edited are never overwritten unless you pass --force.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outfile = path.join(root, 'node_modules', '.cache', 'character-export.mjs');

await build({
  entryPoints: [path.join(root, 'scripts/character-export/export.tsx')],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  jsx: 'automatic',
  logLevel: 'error',
  alias: { remotion: path.join(root, 'scripts/character-export/remotion-shim.ts') },
  // CommonJS packages bundled into ESM need require()
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
});

const r = spawnSync(process.execPath, [outfile, ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' });
process.exit(r.status ?? 1);
