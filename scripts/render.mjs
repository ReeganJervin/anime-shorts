// npm run render -- <slug>   →  out/<slug>.mp4
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, fail, getSlug, run, videoDir, writeRegistry } from './lib.mjs';
import { master } from './master.mjs';

const slug = getSlug();
if (!fs.existsSync(path.join(videoDir(slug), 'timing.json'))) fail(`No voice yet. Run:  npm run voice -- ${slug}`);
writeRegistry();
fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
const out = `out/${slug}.mp4`;
run('npx', ['remotion', 'render', slug, out, '--concurrency=50%']);
master(out); // loudness to -14 LUFS for Shorts/TikTok
console.log(`✔ ${out}`);
