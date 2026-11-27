// npm run setup-kokoro   →  installs the Kokoro Python packages and downloads the voice model to .models/
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { ROOT, run } from './lib.mjs';

const py = process.env.PYTHON ?? 'python';
// numpy is kept below 2.3 so it stays compatible with scipy if you have it installed.
run(py, ['-m', 'pip', 'install', '--quiet', 'kokoro-onnx', 'soundfile', 'numpy<2.3'], { shell: false });

const dir = path.join(ROOT, '.models');
fs.mkdirSync(dir, { recursive: true });
const base = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/';
for (const f of ['kokoro-v1.0.onnx', 'voices-v1.0.bin']) {
  const dest = path.join(dir, f);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 1e6) { console.log(`✔ ${f} already downloaded`); continue; }
  console.log(`↓ ${f} …`);
  const res = await fetch(base + f);
  if (!res.ok) throw new Error(`download failed: ${res.status} ${base + f}`);
  await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(dest + '.part'));
  fs.renameSync(dest + '.part', dest);
}
console.log('✔ Kokoro ready');
