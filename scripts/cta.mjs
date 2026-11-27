// The spoken ending of every video: "follow for more, comment the anime you want".
//   npm run cta      makes public/cta/short.wav + long.wav and src/engine/cta.json (their lengths, read by the engine)
// Change the words here and run it again; every video built afterwards gets the new ending.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, fail, readJson } from './lib.mjs';

const VOICE = { voice: 'bm_george', lang: 'en-gb' };
const CLIPS = {
  // a Short has to stay under 60 seconds, so its ending is quick
  short: { speed: 1.2, gap: 0.12, phrases: ['Follow for more!', "Comment any anime, and we'll make it."] },
  long: { speed: 1.1, gap: 0.2, phrases: ['Follow Hissatsu Anime for more videos.', "And if you want a video on any anime, tell us in the comments, and we'll make it."] },
};

const dir = path.join(ROOT, 'public', 'cta');
fs.mkdirSync(dir, { recursive: true });
const out = {};
for (const [name, { speed, gap, phrases }] of Object.entries(CLIPS)) {
  const job = path.join(dir, `${name}-job.json`);
  const res = path.join(dir, `${name}-out.json`);
  fs.writeFileSync(job, JSON.stringify({ models: path.join(ROOT, '.models'), ...VOICE, speed, phrases, gaps: phrases.map((_, i) => (i === phrases.length - 1 ? 0.05 : gap)), out_wav: path.join(dir, `${name}.wav`), out_json: res }));
  const r = spawnSync(process.env.PYTHON ?? 'python', [path.join(ROOT, 'scripts', 'kokoro-tts.py'), job], { stdio: 'inherit' });
  fs.rmSync(job, { force: true });
  if (r.status !== 0) fail('Kokoro failed. First-time setup:  npm run setup-kokoro');
  const { phrases: spans, duration } = readJson(res);
  fs.rmSync(res, { force: true });
  out[name] = { file: `cta/${name}.wav`, seconds: duration, phrases: spans };
  console.log(`✔ ${name}: ${duration.toFixed(2)} s  "${phrases.join(' ')}"`);
}
fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'cta.json'), `${JSON.stringify(out, null, 2)}\n`);
