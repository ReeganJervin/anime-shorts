// Brings a rendered video's audio to Shorts/TikTok loudness (-14 LUFS, -1 dB peak) without touching the picture.
//   node scripts/master.mjs out/<slug>.mp4      (run automatically by npm run render)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, fail, run } from './lib.mjs';

export const master = (file) => {
  const abs = path.resolve(ROOT, file);
  if (!fs.existsSync(abs)) fail(`No file ${file}`);
  const tmp = abs.replace(/\.mp4$/, '.mastering.mp4');
  run('ffmpeg', ['-v', 'error', '-y', '-i', abs, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', tmp], { shell: false });
  fs.renameSync(tmp, abs);
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  master(process.argv[2] ?? fail('Usage: node scripts/master.mjs out/<slug>.mp4'));
  console.log('✔ mastered to -14 LUFS');
}
