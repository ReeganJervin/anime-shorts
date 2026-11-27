// npm run make -- <slug>   →  voice + timing, then render out/<slug>.mp4
import { ROOT, getSlug, run } from './lib.mjs';
const slug = getSlug();
run('node', ['scripts/voice.mjs', slug], { cwd: ROOT });
run('node', ['scripts/render.mjs', slug], { cwd: ROOT });
