// node scripts/escanor-walk-templates.mjs  ->  art-templates/escanor-walk/*-template.png
// Guide images at the exact canvas size for each drawing the Escanor walk can use (see docs/escanor-walk-art.md).
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const outDir = path.join(root, 'art-templates', 'escanor-walk');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.join(root, 'public', 'art', 'escanor-walk'), { recursive: true });

const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public') });
for (const id of ['escanor-body', 'escanor-cape', 'boot', 'estarossa-back', 'estarossa-face']) {
  const composition = await selectComposition({ serveUrl, id: `ew-template-${id}` });
  const output = path.join(outDir, `${id}-template.png`);
  await renderStill({ serveUrl, composition, frame: 0, output });
  console.log(`  ${path.relative(root, output)}  (${composition.width} x ${composition.height})`);
}
console.log('\nDraw on top of these in Krita; save your PNGs to public/art/escanor-walk/');
