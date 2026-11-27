// npm run new -- <slug> [anime folder] ["Anime Name"] [--wide]
//   creates videos/<slug>/ (scenes, from templates/video) and stories/<anime folder>/<slug>.txt (from templates/story.txt)
//   --wide: a long YouTube video (16:9, chapters, end screen), from templates/story-wide.txt
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, STORIES, fail, getSlug, videoDir } from './lib.mjs';

const wide = process.argv.includes('--wide');
const pos = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const slug = getSlug({ mustExist: false });
const folder = (pos[1] ?? 'new').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
const anime = pos[2] ?? folder.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const title = slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const dest = videoDir(slug);
if (fs.existsSync(dest)) fail(`videos/${slug} already exists.`);
fs.cpSync(path.join(ROOT, 'templates', 'video'), dest, { recursive: true });
const cfgPath = path.join(dest, 'config.json');
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
cfg.title = title;
if (wide) cfg.format = 'wide';
fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');

const storyRel = path.join('stories', folder, `${slug}.txt`);
fs.mkdirSync(path.join(STORIES, folder), { recursive: true });
const story = fs.readFileSync(path.join(ROOT, 'templates', wide ? 'story-wide.txt' : 'story.txt'), 'utf8')
  .replaceAll('{slug}', slug).replaceAll('{title}', title).replaceAll('{anime}', anime).replaceAll('{path}', storyRel);
fs.writeFileSync(path.join(ROOT, storyRel), story);
console.log(`✔ created ${storyRel}  and  videos/${slug}/${wide ? '  (wide: a long YouTube video)' : ''}

Next:
  1. Write the script + post text in ${storyRel}
  2. Build the scenes in videos/${slug}/Video.tsx  (preview.bat ${storyRel})
  3. check-story.bat ${storyRel}
  4. make-video.bat ${storyRel}`);
