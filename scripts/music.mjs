// Background music library (public/music/<mood>/..., listed in public/music/library.json).
//
//   npm run music                                   list tracks
//   npm run music -- add <file> --mood action [--title "Battle Drums"] [--artist "Name"] [--source <url>] [--license "Pixabay"] [--credit "text to put in the description"]
//   npm run music -- use <video-slug> <track>       set a video's track (track = file name, title or path)
//
// "add" converts the file to MP3 and evens out its loudness (-16 LUFS), so every track sits at the same level under the voice.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, audioDuration, fail, readJson, run, videoDir } from './lib.mjs';

const LIB = path.join(ROOT, 'public', 'music', 'library.json');
const load = () => (fs.existsSync(LIB) ? readJson(LIB) : { tracks: [] });
const save = (lib) => fs.writeFileSync(LIB, JSON.stringify(lib, null, 2) + '\n');

const [cmd, ...rest] = process.argv.slice(2);
const flags = {};
const pos = [];
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith('--')) flags[rest[i].slice(2)] = rest[++i];
  else pos.push(rest[i]);
}

if (!cmd || cmd === 'list') list();
else if (cmd === 'add') add();
else if (cmd === 'use') use();
else fail(`Unknown command "${cmd}". Use: list | add | use`);

function list() {
  const { tracks } = load();
  if (!tracks.length) return console.log('No tracks yet. Add one:  npm run music -- add <file.mp3> --mood action');
  const moods = [...new Set(tracks.map((t) => t.mood))].sort();
  for (const m of moods) {
    console.log(`\n${m.toUpperCase()}`);
    for (const t of tracks.filter((x) => x.mood === m)) {
      console.log(`  ${t.title.padEnd(32)} ${String(t.seconds ?? '?').padStart(4)}s  ${t.file}${t.license ? `  [${t.license}]` : ''}${t.claimed ? '  ⚠ CLAIMED, retired' : ''}`);
    }
  }
  console.log('\nUse in a video:  npm run music -- use <video-slug> "<title or file>"');
}

function add() {
  const src = pos[0];
  if (!src || !fs.existsSync(src)) fail('Give the audio file to add, e.g.  npm run music -- add "C:/Users/me/Downloads/battle.mp3" --mood action');
  const mood = (flags.mood ?? '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!mood) fail('Give a mood: --mood action | tense | mystery | epic | emotional | chill (any word works)');
  const title = flags.title ?? path.basename(src).replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'track';
  const rel = `music/${mood}/${slug}.mp3`;
  const dest = path.join(ROOT, 'public', rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  console.log(`▶ converting + levelling ${path.basename(src)} …`);
  run('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vn', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '2', '-b:a', '192k', dest], { shell: false });
  const lib = load();
  lib.tracks = lib.tracks.filter((t) => t.file !== rel);
  lib.tracks.push({
    file: rel,
    title,
    mood,
    seconds: Math.round(audioDuration(dest)),
    artist: flags.artist ?? null,
    source: flags.source ?? null,
    license: flags.license ?? null,
    credit: flags.credit ?? null,
  });
  lib.tracks.sort((a, b) => a.mood.localeCompare(b.mood) || a.title.localeCompare(b.title));
  save(lib);
  console.log(`✔ added "${title}" → public/${rel}`);
  if (flags.credit) console.log(`  remember to put this in the video description: ${flags.credit}`);
}

function use() {
  const [slug, q] = pos;
  if (!slug || !q) fail('Usage:  npm run music -- use <video-slug> "<title or file>"');
  const cfgPath = path.join(videoDir(slug), 'config.json');
  if (!fs.existsSync(cfgPath)) fail(`No video videos/${slug}`);
  const ql = q.toLowerCase();
  const { tracks } = load();
  const t = tracks.find((x) => x.file.toLowerCase() === ql || x.title.toLowerCase() === ql) ?? tracks.find((x) => x.file.toLowerCase().includes(ql) || x.title.toLowerCase().includes(ql));
  if (!t) fail(`No track matching "${q}". See:  npm run music`);
  if (t.claimed) fail(`"${t.title}" is retired: ${t.claimed}`);
  const cfg = readJson(cfgPath);
  const prev = typeof cfg.music === 'object' && cfg.music ? cfg.music : {};
  cfg.music = { track: t.file, volume: prev.volume ?? cfg.musicVolume ?? 0.5, duck: prev.duck ?? 0.4, start: prev.start ?? 0 };
  delete cfg.musicVolume;
  fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');
  console.log(`✔ ${slug} now uses "${t.title}" (${t.file})${t.credit ? `\n  credit for the description: ${t.credit}` : ''}`);
}
