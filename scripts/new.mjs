// npm run new -- <slug> [anime folder] ["Anime Name"] [--wide]
//   creates videos/<slug>/ (scenes, from templates/video) and stories/<anime folder>/<slug>.txt (from templates/story.txt)
//   --wide: a long YouTube video (16:9, chapters, end screen), from templates/story-wide.txt
//   --pawn: an Anime Pawn Shop episode (the series template in templates/pawn-anime, drawn in code: same shop, same story, new item)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, STORIES, fail, getSlug, videoDir } from './lib.mjs';

const wide = process.argv.includes('--wide');
const pawn = process.argv.includes('--pawn');
const pos = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const slug = getSlug({ mustExist: false });
const folder = (pos[1] ?? 'new').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
const anime = pos[2] ?? folder.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const title = slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const dest = videoDir(slug);
if (fs.existsSync(dest)) fail(`videos/${slug} already exists.`);
if (pawn) {
  fs.mkdirSync(dest, { recursive: true });
  for (const f of ['Video.tsx', 'config.json']) fs.copyFileSync(path.join(ROOT, 'templates', 'pawn-anime', f), path.join(dest, f));
  const ep = JSON.parse(fs.readFileSync(path.join(ROOT, 'templates', 'pawn-anime', 'episode.json'), 'utf8'));
  ep.video = slug;
  const n = slug.match(/^pawn-(\d+)/);
  if (n) ep.episode = Number(n[1]);
  fs.writeFileSync(path.join(dest, 'episode.json'), JSON.stringify(ep, null, 2) + '\n');
} else fs.cpSync(path.join(ROOT, 'templates', 'video'), dest, { recursive: true });
const cfgPath = path.join(dest, 'config.json');
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
cfg.title = title;
if (wide) cfg.format = 'wide';
fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');

const storyRel = path.join('stories', folder, `${slug}.txt`);
fs.mkdirSync(path.join(STORIES, folder), { recursive: true });
const story = fs.readFileSync(path.join(ROOT, 'templates', pawn ? 'pawn-anime/story.txt' : wide ? 'story-wide.txt' : 'story.txt'), 'utf8')
  .replaceAll('{slug}', slug).replaceAll('{title}', title).replaceAll('{anime}', anime).replaceAll('{path}', storyRel);
fs.writeFileSync(path.join(ROOT, storyRel), story);
if (pawn) {
  console.log(`✔ created ${storyRel}  and  videos/${slug}/  (Anime Pawn Shop episode)

Next (templates/pawn-anime/README.txt has the details):
  1. The item: a katana (pick its colours) or a transparent PNG in public/art/pawn-shop/items/; set "item" in videos/${slug}/episode.json
  2. Write the 20 script lines + post text in ${storyRel}; the flashback pictures and the prices + their words in episode.json
  3. npm run voice -- ${slug}        (the voice and its word timing: every shot is cut on it)
  4. preview.bat ${storyRel}, then make-video.bat ${storyRel}`);
  process.exit(0);
}
console.log(`✔ created ${storyRel}  and  videos/${slug}/${wide ? '  (wide: a long YouTube video)' : ''}

Next:
  1. Write the script + post text in ${storyRel}
  2. Build the scenes in videos/${slug}/Video.tsx  (preview.bat ${storyRel})
  3. check-story.bat ${storyRel}
  4. make-video.bat ${storyRel}`);
