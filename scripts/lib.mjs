// Shared helpers for the command scripts.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const videoDir = (slug) => path.join(ROOT, 'videos', slug);
export const publicDir = (slug) => path.join(ROOT, 'public', 'videos', slug);

export const fail = (msg) => {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
};

/** slug from argv, checked against videos/ */
export const getSlug = ({ mustExist = true } = {}) => {
  const slug = process.argv[2];
  if (!slug) fail(`Give the video name, e.g.  npm run ${process.env.npm_lifecycle_event ?? '<command>'} -- gojo-blindfold`);
  if (!/^[a-z0-9-]+$/.test(slug)) fail(`"${slug}": use lowercase letters, numbers and dashes only.`);
  if (mustExist && !fs.existsSync(videoDir(slug))) {
    const have = fs.existsSync(path.join(ROOT, 'videos')) ? fs.readdirSync(path.join(ROOT, 'videos')).join(', ') : 'none';
    fail(`No video folder videos/${slug}. Existing: ${have}`);
  }
  return slug;
};

export const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^﻿/, ''));

/** Loads KEY=VALUE pairs from .env into process.env (does not override real env vars). */
export const loadEnv = () => {
  const p = path.join(ROOT, '.env');
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
};

/**
 * script.txt -> lines. One caption line per text line; blank lines and lines starting with # are ignored.
 * Wrap words in *asterisks* to make them keyword captions: "Why does *Gojo* cover his *eyes?*"
 */
export const parseScript = (text) => {
  const lines = [];
  let pause = 0;
  for (const rawLine of text.split(/\r?\n/)) {
    const l = rawLine.trim();
    if (!l || isComment(l) || CHAPTER.test(l)) continue;
    // "[pause 2.5]" = that many seconds of silence before the next line (a silent acting beat)
    const pz = l.match(PAUSE);
    if (pz) {
      pause += parseFloat(pz[1]);
      continue;
    }
    // "[Jack] I want to sell this." = a line of dialogue, spoken by that cast member (see "cast:" in a story)
    const sp = l.match(SPEAKER);
    const body = sp ? sp[2] : l;
    let inKey = false;
    const words = [];
    for (const tok of body.split(/\s+/)) {
      const opens = tok.startsWith('*');
      const closes = tok.replace(/[.,!?;:"')]+$/, '').endsWith('*');
      const key = inKey || opens;
      if (opens && !closes) inKey = true;
      if (closes) inKey = false;
      words.push({ text: tok.replace(/\*/g, ''), key });
    }
    lines.push({ spoken: words.map((w) => w.text).join(' '), words, ...(sp ? { speaker: sp[1].trim() } : {}), ...(pause ? { pauseBefore: pause } : {}) });
    pause = 0;
  }
  if (!lines.length) fail('The script is empty.');
  return lines;
};

/** "[pause 2.5]": seconds of silence before the next script line (dialogue videos; it never shows as a caption) */
const PAUSE = /^\[pause\s+([0-9.]+)\s*s?\]$/i;

/** "[Name] text": a script line spoken by a cast member */
const SPEAKER = /^\[([A-Za-z][\w .'-]*)\]\s*(.+)$/;

/** "chapter: What Is Chakra?" in a script starts a chapter (long videos): a title card, and a timestamp in the description. */
const CHAPTER = /^chapter\s*:\s*(.+)$/i;

/** The script's chapters: [{ title, line }], line = the first spoken line of the chapter (0-based). */
export const parseChapters = (text) => {
  const out = [];
  let spoken = 0;
  for (const rawLine of text.split(/\r?\n/)) {
    const l = rawLine.trim();
    if (!l || isComment(l)) continue;
    const m = l.match(CHAPTER);
    if (m) out.push({ title: m[1].trim(), line: spoken });
    else if (!PAUSE.test(l)) spoken++;
  }
  return out;
};

export const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32', cwd: ROOT, ...opts });
  if (r.status !== 0) fail(`${cmd} ${args.join(' ')} failed (exit ${r.status}).`);
  return r;
};

export const audioDuration = (file) => {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  if (r.status !== 0) fail(`ffprobe could not read ${file}. Is ffmpeg installed?`);
  return parseFloat(r.stdout);
};

/** [start, end] seconds of each stretch of speech, split on pauses >= minPause. */
export const speechSegments = (file, minPause = 0.25) => {
  const err = spawnSync('ffmpeg', ['-v', 'info', '-i', file, '-af', `silencedetect=n=-40dB:d=${minPause}`, '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const dur = audioDuration(file);
  const ev = [...err.matchAll(/silence_(start|end): ([0-9.]+)/g)].map((m) => [m[1], +m[2]]);
  const segs = [];
  let cur = 0;
  let inSilence = false;
  for (const [k, t] of ev) {
    if (k === 'start') {
      if (t - cur > 0.15) segs.push([cur, t]);
      inSilence = true;
    } else {
      cur = t;
      inSilence = false;
    }
  }
  if (!inSilence && dur - cur > 0.15) segs.push([cur, dur]);
  return segs;
};

/** Rewrites src/videos.generated.ts with every video that has a Video.tsx and non-empty timing.json. */
const hasTiming = (p) => {
  if (!fs.existsSync(p)) return false;
  try { return JSON.parse(fs.readFileSync(p, 'utf8')).words?.length > 0; } catch { return false; }
};
export const writeRegistry = () => {
  const dir = path.join(ROOT, 'videos');
  const slugs = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((s) => fs.existsSync(path.join(dir, s, 'Video.tsx')) && hasTiming(path.join(dir, s, 'timing.json'))).sort()
    : [];
  const lines = [
    '// Generated by scripts/registry.mjs. Do not edit; run `npm run voice -- <slug>` or `npm run studio`.',
    "import type { VideoDefinition } from './engine/defineVideo';",
    ...slugs.map((s, i) => `import v${i} from '../videos/${s}/Video';`),
    '',
    'export const VIDEOS: { slug: string; video: VideoDefinition }[] = [',
    ...slugs.map((s, i) => `  { slug: '${s}', video: v${i} },`),
    '];',
    '',
  ];
  fs.writeFileSync(path.join(ROOT, 'src', 'videos.generated.ts'), lines.join('\n'));
  return slugs;
};

// ---------------------------------------------------------------------------
// Story files: stories/<anime>/<name>.txt, the one file that describes a finished video.
// See stories/README.txt for the format.

export const STORIES = path.join(ROOT, 'stories');

/** "# note" / "#====" / "#" are comments; "#anime" (a hashtag) is not. */
export const isComment = (line) => /^#(\s|=|-|$)/.test(line.trim());

const SINGLE = ['title', 'anime', 'scenes', 'format', 'style', 'voice', 'voice feel', 'voice model', 'speed', 'music', 'handle', 'cover', 'cover text', 'thumbnail text', 'youtube title', 'youtube tags', 'instagram hashtags', 'episode', 'item title', 'item subtitle', 'currency', 'item', 'threat word', 'tagline', 'question', 'cursed', 'polish', 'character art'];
const BLOCK = ['script', 'cast', 'flashback', 'prices', 'shots', 'youtube description', 'instagram caption'];
export const STORY_KEYS = [...SINGLE, ...BLOCK];

/** Parses a story .txt into { fields, file }. Throws (via fail) with the line number on anything it doesn't understand. */
export const parseStoryText = (text, file = 'story') => {
  const fields = {};
  let cur = null;
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  lines.forEach((raw, i) => {
    const line = raw.replace(/\s+$/, '');
    const m = line.match(/^([A-Za-z][A-Za-z ]*?)\s*:\s*(.*)$/);
    const key = m?.[1].toLowerCase().replace(/\s+/g, ' ');
    if (m && STORY_KEYS.includes(key)) {
      if (key in fields) fail(`${file} line ${i + 1}: "${m[1]}:" appears twice.`);
      const value = m[2].trim().replace(/^"(.*)"$/, '$1');
      fields[key] = BLOCK.includes(key) ? (value ? [value] : []) : value;
      cur = BLOCK.includes(key) ? key : null;
      return;
    }
    if (cur && !(isComment(line) && cur !== 'script')) {
      fields[cur].push(line);
      return;
    }
    if (!line.trim() || isComment(line)) return;
    fail(`${file} line ${i + 1}: don't understand "${line.trim()}".\n  Known fields: ${STORY_KEYS.map((k) => k + ':').join(' ')}`);
  });
  for (const k of BLOCK) if (Array.isArray(fields[k])) fields[k] = fields[k].join('\n').trim();
  return fields;
};

/** Story file from a path ("stories\hxh\gon.txt", dragged onto a .bat) or a video name ("gon-jajanken"). */
export const resolveStory = (arg) => {
  if (!arg) fail('Give the story file, e.g.  make-video.bat stories\hunter-x-hunter\gon-jajanken.txt');
  const asPath = path.resolve(process.cwd(), arg);
  let file = fs.existsSync(asPath) && fs.statSync(asPath).isFile() ? asPath : null;
  if (!file) file = allStoryFiles().find((f) => storySlug(f) === arg) ?? null;
  if (!file) fail(`Story not found: ${arg}`);
  const fields = parseStoryText(fs.readFileSync(file, 'utf8'), path.relative(ROOT, file));
  const slug = fields.scenes || storySlug(file);
  return { file, rel: path.relative(ROOT, file), fields, slug };
};

/** video name for a story file: its "scenes:" field, else the file name without a leading number ("1-gon-jajanken.txt" -> "gon-jajanken") */
export const storySlug = (file) => {
  try {
    const f = parseStoryText(fs.readFileSync(file, 'utf8'), file);
    if (f.scenes) return f.scenes;
  } catch {}
  return path.basename(file, '.txt').replace(/^\d+[-_ ]+/, '');
};

export const allStoryFiles = () => {
  const out = [];
  const walk = (d) => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.txt') && e.name.toLowerCase() !== 'readme.txt') out.push(p);
    }
  };
  walk(STORIES);
  return out;
};

/** Narration text for a video: the "script:" block of its story, or videos/<slug>/script.txt for older videos. */
export const readScriptText = (slug) => {
  const file = allStoryFiles().find((f) => storySlug(f) === slug);
  if (file) {
    const fields = parseStoryText(fs.readFileSync(file, 'utf8'), path.relative(ROOT, file));
    if (!fields.script) fail(`${path.relative(ROOT, file)} has no "script:" block.`);
    return fields.script;
  }
  const p = path.join(videoDir(slug), 'script.txt');
  if (!fs.existsSync(p)) fail(`No story in stories\ with "scenes: ${slug}", and no videos/${slug}/script.txt.`);
  return fs.readFileSync(p, 'utf8');
};

/** Kokoro voice names you can write in a story ("voice: george"). */
export const VOICES = { george: 'bm_george', lewis: 'bm_lewis', daniel: 'bm_daniel', fable: 'bm_fable', michael: 'am_michael', adam: 'am_adam', fenrir: 'am_fenrir', puck: 'am_puck', echo: 'am_echo', eric: 'am_eric', liam: 'am_liam', onyx: 'am_onyx', heart: 'af_heart', bella: 'af_bella', nicole: 'af_nicole', sarah: 'af_sarah', emma: 'bf_emma', isabella: 'bf_isabella' };

/** ElevenLabs narrators you can write in a story ("voice: eleven jacob"). Any ElevenLabs voice ID also works ("voice: eleven <id>"). */
export const ELEVEN_VOICES = {
  jacob: '0c14Fsfhfnl8M9pCB5pf', // British, dark and melancholic: tragic stories, gothic, "dark literature"
  mike: '2EBnrRne4qUmwi2XwSnN', // British with Northern grit: grimdark, brooding, cinematic
  hans: 'JPebmqlSqzZByHeisFPx', // British, gentle and warm: tender, heartfelt moments
  steven: 'QEj0heL4nQHjaGrihlr0', // American, confident anime-explainer narrator (trained on anime non-fiction), good with Japanese names
  jeff: 'dUdaTcCeBJKScrY9EdRg', // American, deep and cinematic: epic battles, trailers
  ian: 'uC1r2TVqMMkHyjSAteKk', // American, deep but punchy and fast: built for Shorts hooks
  // Anime Pawn Shop cast (character voices, not narrators): the owner and Jack in every episode
  rusty: '507tTFX0IPtqFzGd1CAL', // Rusty Malone: old, deep, raspy shopkeeper; built for character dialogue (the OWNER)
  jett: '6IwYbsNENZgAB1dtBZDp', // Jett: young, gritty, cocky hero with an edge (JACK)
};

/** "voice model:" names for ElevenLabs. v4 is the default (it follows respellings best).
 *  v3 and v4 have no speed or style settings: only stability and similarity. */
export const ELEVEN_MODELS = { v2: 'eleven_multilingual_v2', v3: 'eleven_v3', v4: 'eleven_v4' };
export const ELEVEN_DEFAULT_MODEL = 'eleven_v4';
export const elevenHasSpeed = (modelId) => !/^eleven_v[34]$/.test(modelId);

/** "voice feel:" presets for ElevenLabs. Lower stability = more emotion and variation; style = how much the voice acts. */
export const ELEVEN_FEELS = {
  calm: { stability: 0.6, similarity_boost: 0.8, style: 0.1, use_speaker_boost: true },
  emotional: { stability: 0.4, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true },
  intense: { stability: 0.35, similarity_boost: 0.8, style: 0.45, use_speaker_boost: true },
};

/**
 * One "cast:" line's voice:  "eleven mike, calm"  |  "eleven <voice ID>, intense, v2, 0.9"  |  "george, 1.1"  |  "eleven rusty, tempo 1.1"
 * After the voice, in any order: a feel (calm/emotional/intense, ElevenLabs), a model (v2/v3/v4, ElevenLabs), a speed,
 * and "tempo N" (0.8 to 1.3): the finished clip is sped up/slowed down afterwards, pitch kept (works on every model).
 * Returns { voice } (a config.voice object) or { error }.
 */
export const castVoice = (spec) => {
  const [first, ...opts] = spec.split(',').map((x) => x.trim()).filter(Boolean);
  if (!first) return { error: 'no voice given' };
  let feel = null, model = null, speed = null, tempo = null;
  for (const o of opts.map((x) => x.toLowerCase())) {
    const tm = o.match(/^tempo\s*=?\s*([0-9.]+)$/);
    if (tm) {
      tempo = parseFloat(tm[1]);
      if (!(tempo >= 0.8 && tempo <= 1.3)) return { error: `tempo ${tm[1]}: use 0.8 to 1.3 (1.1 = 10% faster)` };
    } else if (ELEVEN_FEELS[o]) feel = o;
    else if (ELEVEN_MODELS[o]) model = ELEVEN_MODELS[o];
    else if (!isNaN(parseFloat(o))) speed = parseFloat(o);
    else return { error: `don't understand "${o}" (use a feel: ${Object.keys(ELEVEN_FEELS).join('/')}, a model: ${Object.keys(ELEVEN_MODELS).join('/')}, or a speed like 0.95)` };
  }
  const em = first.match(/^eleven(?:labs)?\s+(\S+)$/i);
  if (em) {
    const voiceId = ELEVEN_VOICES[em[1].toLowerCase()] ?? (/^[A-Za-z0-9]{20}$/.test(em[1]) ? em[1] : null);
    if (!voiceId) return { error: `"${first}": use  eleven <name>  with one of ${Object.keys(ELEVEN_VOICES).join(', ')}, or  eleven <voice ID>` };
    const modelId = model ?? ELEVEN_DEFAULT_MODEL;
    if (speed !== null && !elevenHasSpeed(modelId)) return { error: `ElevenLabs ${modelId} has no speed setting (add v2 for that)` };
    if (speed !== null && !(speed >= 0.7 && speed <= 1.2)) return { error: `speed ${speed}: ElevenLabs takes 0.7 to 1.2` };
    return { voice: { provider: 'elevenlabs', voiceId, modelId, feel: feel ?? 'emotional', speed: speed ?? 1, ...(tempo && tempo !== 1 ? { tempo } : {}) } };
  }
  const v = first.toLowerCase();
  const id = VOICES[v] ?? (/^[ab][mf]_[a-z]+$/.test(v) ? v : null);
  if (!id) return { error: `voice "${first}". Use a Kokoro voice (${Object.keys(VOICES).join(', ')}) or  eleven <name>` };
  if (feel || model) return { error: `feel and model are for ElevenLabs voices only` };
  if (speed !== null && !(speed >= 0.6 && speed <= 1.6)) return { error: `speed ${speed}: use 0.6 to 1.6` };
  return { voice: { provider: 'kokoro', voice: id, speed: speed ?? 1, ...(tempo && tempo !== 1 ? { tempo } : {}) } };
};

/** Fingerprint of everything that changes the narration audio. */
export const voiceKey = (scriptText, voiceConfig, cast = null) => {
  // includes pronunciations.txt: changing a respelling re-makes the voice
  // (chapters add a pause before their first line; scripts without chapters keep their old fingerprint;
  //  dialogue adds who says each line and the cast's voices)
  const chapters = parseChapters(scriptText).map((c) => c.line);
  const lines = parseScript(scriptText);
  const dialogue = lines.some((l) => l.speaker);
  const elevenFor = (l) => ((l.speaker ? cast?.[l.speaker] : voiceConfig)?.provider === 'elevenlabs');
  const s = JSON.stringify([
    lines.map((l) => respell(l.spoken, { eleven: elevenFor(l) })),
    voiceConfig ?? null,
    ...(chapters.length ? [chapters] : []),
    ...(dialogue ? [lines.map((l) => l.speaker ?? null), cast ?? null] : []),
    ...(lines.some((l) => l.pauseBefore) ? [lines.map((l) => l.pauseBefore ?? 0)] : []),
  ]);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(16);
};

/** Same word matching as the video engine (lowercase letters + digits only). */
export const cleanWordJs = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');

// ---------------------------------------------------------------------------
// pronunciations.txt: respell words for the narrator only (captions keep the real spelling).

let _pron = null;
export const loadPronunciations = () => {
  if (_pron) return _pron;
  const p = path.join(ROOT, 'pronunciations.txt');
  _pron = [];
  if (!fs.existsSync(p)) return _pron;
  fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((line, i) => {
    const l = line.trim();
    if (!l || l.startsWith('#')) return;
    // "eleven: word = respelling" applies only to ElevenLabs voices; plain lines only to Kokoro/Windows
    const eleven = /^eleven\s*:/i.test(l);
    const m = l.replace(/^eleven\s*:\s*/i, '').match(/^([^=]+?)\s*=\s*(\S+)\s*$/);
    if (!m) fail(`pronunciations.txt line ${i + 1}: write it as  word = respelling  (respelling without spaces), or  word = /ipa/  for exact sounds`);
    _pron.push([m[1].trim(), m[2], eleven]);
  });
  return _pron;
};

/** Text as the narrator should say it. Whole words only, case-insensitive, keeps a trailing 's.
 *  "/ipa/" entries become [[ipa]] markers that the Kokoro voice reads as exact phonemes;
 *  other voices (ipa: false) keep the original word for those entries.
 *  eleven: true uses only the "eleven:" lines (ElevenLabs reads most names well, so it has its own short list). */
export const respell = (text, { ipa = true, eleven = false } = {}) => {
  let out = text;
  for (const [word, raw, forEleven] of loadPronunciations()) {
    if (forEleven !== eleven) continue;
    const isIpa = /^\/.+\/$/.test(raw);
    if (isIpa && !ipa) continue;
    const say = isIpa ? `[[${raw.slice(1, -1)}]]` : raw;
    const esc = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`(?<![A-Za-z])${esc}(?![A-Za-z])`, 'gi'), say);
  }
  return out;
};
