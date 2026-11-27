// node blender/repair-shop/encode.mjs [frames dir]
// Turns the rendered PNG frames into smooth 30 fps clips for the video:
//   <frames>/<shot>/0001.png ...  ->  public/videos/repair-01-straw-hat/3d/<shot>.mp4
// Shots rendered every 2nd frame (--step 2) are motion-interpolated back up to 30 fps.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..', '..');
const framesDir = process.argv[2] ?? path.join(root, 'blender', 'repair-shop', 'frames');
const outDir = path.join(root, 'public', 'videos', 'repair-01-straw-hat', '3d');
fs.mkdirSync(outDir, { recursive: true });

for (const shot of ['arrival', 'orbit', 'stitch', 'reveal']) {
  const dir = path.join(framesDir, shot);
  if (!fs.existsSync(dir)) {
    console.log(`  skip ${shot} (no frames)`);
    continue;
  }
  const files = fs.readdirSync(dir).filter((f) => /^\d+\.png$/.test(f)).sort();
  if (files.length < 2) continue;
  const step = Number(files[1].slice(0, -4)) - Number(files[0].slice(0, -4)); // 1 = every frame, 2 = every 2nd
  const fps = 24 / step;
  const list = path.join(dir, 'frames.txt');
  fs.writeFileSync(list, files.map((f) => `file '${path.join(dir, f).replace(/\\/g, '/')}'\nduration ${1 / fps}`).join('\n') + `\nfile '${path.join(dir, files.at(-1)).replace(/\\/g, '/')}'\n`);
  const out = path.join(outDir, `${shot}.mp4`);
  const r = spawnSync('ffmpeg', [
    '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list,
    '-vf', `fps=${fps},minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', out,
  ], { stdio: 'inherit' });
  console.log(`  ${shot}: ${files.length} frames at ${fps} fps -> ${path.relative(root, out)} ${r.status === 0 ? 'ok' : 'FAILED'}`);
}
