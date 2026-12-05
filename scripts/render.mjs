// npm run render -- <slug>   →  out/<slug>.mp4
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, fail, getSlug, readJson, run, videoDir, writeRegistry } from './lib.mjs';
import { master } from './master.mjs';

const slug = getSlug();
const dir = videoDir(slug);
if (!fs.existsSync(path.join(dir, 'timing.json'))) fail(`No voice yet. Run:  npm run voice -- ${slug}`);
fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
const out = `out/${slug}.mp4`;

const cfgPath = path.join(dir, 'config.json');
const epPath = path.join(dir, 'episode.json');
const cfg = fs.existsSync(cfgPath) ? readJson(cfgPath) : {};
const ep = fs.existsSync(epPath) ? readJson(epPath) : {};
const use25d = cfg.renderEngine === 'pawn-25d-56' || ep.characterArt === '25d-56' || fs.existsSync(path.join(dir, 'storyboard.json'));

if (use25d) {
  run('python', ['-u', 'scripts/render-pawn-56.py', '--slug', slug, '--out', out], { cwd: ROOT });
} else {
  writeRegistry();
  run('npx', ['remotion', 'render', slug, out, '--concurrency=50%']);
  master(out); // loudness to -14 LUFS for Shorts/TikTok
}
console.log(`✔ ${out}`);
