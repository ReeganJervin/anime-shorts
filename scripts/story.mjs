// Builds everything for one video from its story file (stories\<anime>\<name>.txt).
//
//   make-video.bat  <story.txt>              full build
//   make-video.bat  <story.txt> --no-video   only covers, subtitles and post text (keeps the existing video)
//   check-story.bat <story.txt>              check the story without building anything
//
// Output (out\<name>\):
//   <name>.mp4                 the Short, for both platforms (mastered to -14 LUFS)
//   youtube\    thumbnail.jpg, captions.srt, youtube.txt (title, description, tags)
//   instagram\  cover.jpg, grid-4x5.jpg, caption.txt
//   UPLOAD.txt  step-by-step upload checklist
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, VOICES, ELEVEN_VOICES, ELEVEN_FEELS, ELEVEN_MODELS, ELEVEN_DEFAULT_MODEL, elevenHasSpeed, audioDuration, castVoice, cleanWordJs, fail, isComment, parseChapters, parseScript, publicDir, readJson, resolveStory, run, videoDir, voiceKey, writeRegistry } from './lib.mjs';
import { master } from './master.mjs';

const args = process.argv.slice(2);
const noVideo = args.includes('--no-video');
const checkOnly = args.includes('--check');
const { rel, fields: F, slug } = resolveStory(args.find((a) => !a.startsWith('--')));
const dir = videoDir(slug);
const t0 = Date.now();
const log = (s) => console.log(s);

log(`\n${F.title ?? slug}   (${rel})`);
const hasStoryboard = fs.existsSync(path.join(dir, 'storyboard.json'));
if (!hasStoryboard && !fs.existsSync(path.join(dir, 'Video.tsx'))) fail(`No scenes for "${slug}" yet (videos\\${slug}\\Video.tsx or storyboard.json).`);

// ---- settings: story fields override videos/<slug>/config.json -------------------
const cfgPath = path.join(dir, 'config.json');
const config = readJson(cfgPath);
const channelPath = path.join(ROOT, 'channel.txt');
const channelHandle = fs.existsSync(channelPath) ? fs.readFileSync(channelPath, 'utf8').match(/^\s*handle\s*:\s*(\S+)/im)?.[1] : null;
const problems = [];
const warnings = [];

if (F.title) config.title = F.title;
if (F.handle || channelHandle) config.handle = F.handle || channelHandle;
if (F.style) {
  if (!['manga', 'anime'].includes(F.style.toLowerCase())) problems.push(`style: "${F.style}". Use manga or anime.`);
  else config.style = F.style.toLowerCase();
}
// format: vertical (Shorts and Reels, the default) or wide (a long YouTube video, 1920x1080)
if (F.format) {
  const v = F.format.toLowerCase();
  if (!['vertical', 'wide'].includes(v)) problems.push(`format: "${F.format}". Use vertical (Shorts) or wide (long YouTube videos).`);
  else if (v === 'wide') config.format = 'wide';
  else delete config.format;
}
const wide = config.format === 'wide';
// ElevenLabs: "voice: eleven jacob" (a name from ELEVEN_VOICES) or "voice: eleven <voice ID>", plus optional "voice feel: emotional"
const elevenMatch = (F.voice ?? '').trim().match(/^eleven(?:labs)?\s+(\S+)$/i);
if (elevenMatch || (F['voice feel'] && config.voice?.provider === 'elevenlabs' && !F.voice)) {
  const name = elevenMatch?.[1];
  const voiceId = name ? ELEVEN_VOICES[name.toLowerCase()] ?? (/^[A-Za-z0-9]{20}$/.test(name) ? name : null) : config.voice.voiceId;
  if (!voiceId) problems.push(`voice: "${F.voice}". Use  eleven <name>  with one of: ${Object.keys(ELEVEN_VOICES).join(', ')}, or  eleven <voice ID from ElevenLabs>`);
  const feel = (F['voice feel'] ?? config.voice?.feel ?? 'emotional').toLowerCase();
  if (!ELEVEN_FEELS[feel]) problems.push(`voice feel: "${F['voice feel']}". Use one of: ${Object.keys(ELEVEN_FEELS).join(', ')}`);
  const m = (F['voice model'] ?? '').trim().toLowerCase();
  const modelId = m ? ELEVEN_MODELS[m] ?? (Object.values(ELEVEN_MODELS).includes(m) ? m : null) : config.voice?.modelId ?? ELEVEN_DEFAULT_MODEL;
  if (!modelId) problems.push(`voice model: "${F['voice model']}". Use one of: ${Object.keys(ELEVEN_MODELS).join(', ')}`);
  let speed = F.speed ? parseFloat(F.speed) : config.voice?.speed ?? 1;
  if (modelId && !elevenHasSpeed(modelId)) {
    if (F.speed && speed !== 1) warnings.push(`speed: ${F.speed} is ignored: ElevenLabs ${m || modelId} has no speed setting (use "voice model: v2" for that).`);
    speed = 1;
  } else if (!(speed >= 0.7 && speed <= 1.2)) problems.push(`speed: "${F.speed}". ElevenLabs voices take 0.7 to 1.2 (1.0 = normal).`);
  config.voice = { provider: 'elevenlabs', voiceId, modelId, feel, speed };
} else if (F.voice || F.speed) {
  const v = (F.voice ?? '').toLowerCase();
  const id = v ? VOICES[v] ?? (/^[ab][mf]_[a-z]+$/.test(v) ? v : null) : config.voice?.voice;
  if (v && !id) problems.push(`voice: "${F.voice}". Try one of: ${Object.keys(VOICES).join(', ')}`);
  const speed = F.speed ? parseFloat(F.speed) : config.voice?.speed ?? 1;
  if (F.speed && !(speed >= 0.6 && speed <= 1.6)) problems.push(`speed: "${F.speed}". Use a number like 1.0 (normal) or 1.1 (10% faster).`);
  config.voice = { ...(config.voice?.provider === 'kokoro' ? config.voice : {}), provider: 'kokoro', voice: id ?? 'bm_george', speed };
}
// cast (dialogue videos): one line per speaker,  Jack = eleven <voice>, calm   (see stories/README.txt)
if (F.cast !== undefined) {
  const cast = {};
  F.cast.split('\n').map((l) => l.trim()).filter((l) => l && !isComment(l)).forEach((l) => {
    const m = l.match(/^([A-Za-z][\w .'-]*?)\s*=\s*(.+)$/);
    if (!m) return problems.push(`cast: "${l}". Write it like:  Jack = eleven mike, calm`);
    const r = castVoice(m[2]);
    if (r.error) problems.push(`cast: ${m[1]}: ${r.error}`);
    else cast[m[1]] = r.voice;
  });
  config.cast = cast;
} else delete config.cast;
const lib = fs.existsSync(path.join(ROOT, 'public/music/library.json')) ? readJson(path.join(ROOT, 'public/music/library.json')) : { tracks: [] };
if (F.music) {
  const q = F.music.toLowerCase();
  if (q === 'none' || q === 'off') config.music = null;
  else {
    // one track, or (long videos) a list that changes track at each chapter: "music: suspense, tense, action"
    const base = { volume: 0.5, duck: 0.4, start: 0, ...(config.music && !Array.isArray(config.music) && typeof config.music === 'object' ? config.music : Array.isArray(config.music) ? config.music[0] : {}) };
    const found = q.split(',').map((x) => x.trim()).filter(Boolean).map((name) => {
      // tracks with a Content ID claim ("claimed" in library.json) are never picked for a new video
      const ok = lib.tracks.filter((x) => !x.claimed);
      const t = ok.find((x) => x.title.toLowerCase() === name) ?? ok.find((x) => x.mood === name) ?? ok.find((x) => x.title.toLowerCase().includes(name));
      const retired = lib.tracks.find((x) => x.claimed && (x.title.toLowerCase() === name || x.mood === name || x.title.toLowerCase().includes(name)));
      if (!t && retired) problems.push(`music: "${name}". "${retired.title}" is retired (${retired.claimed}). Add a claim-safe track: npm run music -- add <file> --mood ${retired.mood}`);
      else if (!t) problems.push(`music: "${name}". No track or mood with that name. Library: ${ok.map((x) => `${x.title} (${x.mood})`).join(', ') || 'empty'}`);
      return t ? { ...base, track: t.file } : null;
    }).filter(Boolean);
    if (found.length === 1) config.music = found[0];
    else if (found.length > 1) config.music = found;
  }
}

// ---- text for the platforms -----------------------------------------------------
const musicFiles = (Array.isArray(config.music) ? config.music : [config.music]).map((m) => (typeof m === 'string' ? m : m?.track)).filter(Boolean);
const musicTrack = musicFiles[0];
const musicInfo = lib.tracks.find((t) => t.file === musicTrack);
// every track's credit (a long video can use several)
const credits = [...new Set(musicFiles.map((f) => lib.tracks.find((t) => t.file === f)?.credit).filter(Boolean))].join('\n');
const fill = (s) => (s ?? '').replaceAll('{handle}', config.handle ?? '').replaceAll('{music credit}', credits).replaceAll('{music_credit}', credits).replace(/\n{3,}/g, '\n\n').trim();

// a wide (long) video goes to YouTube only, so it needs no Instagram caption
for (const k of ['script', 'youtube title', 'youtube description', ...(wide ? [] : ['instagram caption'])]) if (!F[k]) problems.push(`missing "${k}:"`);
const ytTitle = fill(F['youtube title']);
const ytDesc = fill(F['youtube description']);
const ytTags = (F['youtube tags'] ?? '').split(',').map((t) => t.trim()).filter(Boolean);
const igCaption = fill(F['instagram caption']);
const igTags = (F['instagram hashtags'] ?? '').split(/\s+/).filter(Boolean).map((t) => (t.startsWith('#') ? t : `#${t}`));
const igFull = igTags.length ? `${igCaption}\n\n${igTags.join(' ')}` : igCaption;

if (ytTitle.length > 100) problems.push(`youtube title is ${ytTitle.length} characters (max 100).`);
if (ytDesc.length > 5000) problems.push(`youtube description is ${ytDesc.length} characters (max 5000).`);
if (ytTags.join(',').length > 500) problems.push(`youtube tags total ${ytTags.join(',').length} characters (max 500).`);
if (/[<>]/.test(ytTitle + ytDesc)) problems.push('YouTube does not allow < or > in the title or description.');
if (igFull.length > 2200) problems.push(`instagram caption + hashtags is ${igFull.length} characters (max 2200).`);
if (igTags.length > 30) problems.push(`instagram allows at most 30 hashtags (you have ${igTags.length}).`);
if (igTags.length > 5) warnings.push(`${igTags.length} Instagram hashtags. 3 to 5 focused ones usually work better.`);
if (!config.handle || config.handle === '@yourchannel') warnings.push('Channel handle is still @yourchannel. Set it once in channel.txt.');
if (musicTrack?.includes('dark-pad')) warnings.push('Still using the placeholder music. Add a real track: npm run music -- add <file> --mood <mood>');

// ---- script vs. scenes: every word the scenes react to must still be in the script --------
const script = F.script ? parseScript(F.script) : [];
const clean = (w) => cleanWordJs(w);
// every scene file of the video (a long video splits its scenes into one file per chapter)
const tsx = fs.readdirSync(dir).filter((f) => f.endsWith('.tsx')).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const cues = [...tsx.matchAll(/word\(\s*'([^']+)'\s*,\s*(\d+)/g), ...tsx.matchAll(/word:\s*'([^']+)'\s*,\s*line:\s*(\d+)/g)].map((m) => [m[1], +m[2]]);
for (const [w, line] of cues) {
  if (!script[line]) problems.push(`the scenes use script line ${line + 1}, but the script only has ${script.length} lines.`);
  else if (!script[line].words.some((x) => clean(x.text) === clean(w))) problems.push(`the scenes react to "${w}" in script line ${line + 1}, but that line is now: "${script[line].spoken}"`);
}
// dialogue: every speaker needs a voice in "cast:"
const speakers = [...new Set(script.map((l) => l.speaker).filter(Boolean))];
for (const sp of speakers) if (!config.cast?.[sp]) problems.push(`the script has lines for [${sp}], but "cast:" gives no voice for ${sp}.`);
if (config.cast && !speakers.length) warnings.push('The story has a "cast:" block, but no script line starts with [Name], so only the narrator speaks.');
const sceneLines = [...tsx.matchAll(/\{\s*line:\s*(\d+)\s*,\s*component/g)].map((m) => +m[1]);
if (sceneLines.length && script.length && Math.max(...sceneLines) >= script.length) problems.push(`there are scenes up to line ${Math.max(...sceneLines) + 1}, but the script has ${script.length} lines.`);
if ((config.voice?.provider ?? 'kokoro') !== 'kokoro') for (const l of script) if (/\d/.test(l.spoken)) warnings.push(`Write numbers as words so voice and captions match: "${l.spoken}"`);

// ---- pawn-anime episode: story fields override videos/<slug>/episode.json ----------
const epPath = path.join(dir, 'episode.json');
const hasPawnFields = ['episode', 'item title', 'item', 'flashback', 'prices'].some((k) => F[k] !== undefined);
let episode = fs.existsSync(epPath) ? readJson(epPath) : null;
let pawnCues = 0;
if (episode || hasPawnFields) {
  episode = episode ?? { video: slug };
  if (F.episode) {
    const n = parseInt(F.episode, 10);
    if (!Number.isFinite(n) || n < 1) problems.push(`episode: "${F.episode}". Use a positive integer.`);
    else episode.episode = n;
  }
  if (F['item title'] !== undefined) episode.itemTitle = F['item title'].trim();
  if (F['item subtitle'] !== undefined) episode.itemSubtitle = F['item subtitle'].trim();
  if (F.currency !== undefined) episode.currency = F.currency.trim();
  if (F['threat word'] !== undefined) episode.threatWord = F['threat word'].trim();
  if (F.tagline !== undefined) {
    const parts = F.tagline.split('|').map((x) => x.trim()).filter(Boolean);
    if (parts.length !== 2) problems.push(`tagline: "${F.tagline}". Use two parts separated by |, e.g. EVERY LEGEND | HAS A PRICE`);
    else episode.tagline = parts;
  }
  if (F.question !== undefined) episode.question = F.question.trim();
  // cursed: yes  = a cursed item: the lights flicker when it's unwrapped, and it glows red in its case
  if (F.cursed !== undefined) {
    if (/^(yes|true|on)$/i.test(F.cursed.trim())) episode.cursed = true;
    else delete episode.cursed;
  }
  // polish: coin | goblet  = what the owner is polishing when we first see him
  if (F.polish !== undefined) {
    const v = F.polish.trim().toLowerCase();
    if (!['coin', 'goblet'].includes(v)) problems.push(`polish: "${F.polish}". Use coin or goblet.`);
    else episode.polish = v;
  }
  // character art: code (default SVG) | sheet (Flow PNG sprite sheet) | don (don-film PyCairo) | 25d-56 (56-cut cohesive 2.5D)
  if (F['character art'] !== undefined) {
    const v = F['character art'].trim().toLowerCase();
    if (!['code', 'sheet', 'don', '25d-56'].includes(v)) problems.push(`character art: "${F['character art']}". Use code, sheet, don, or 25d-56.`);
    else if (v !== 'code') episode.characterArt = v;
    else delete episode.characterArt;
  } else {
    delete episode.characterArt;
  }
  if (F.item !== undefined) {
    const parts = F.item.split('|').map((x) => x.trim()).filter(Boolean);
    const head = parts[0] ?? '';
    const kv = {};
    for (const p of parts.slice(1)) {
      const eq = p.indexOf('=');
      if (eq < 0) problems.push(`item: "${p}". Use key=value pairs after |.`)
      else kv[p.slice(0, eq).trim()] = p.slice(eq + 1).trim();
    }
    if (head.toLowerCase() === 'katana') {
      episode.item = { kind: 'katana', ...kv };
    } else if (head.toLowerCase() === 'kabuto') {
      episode.item = { kind: 'kabuto', ...kv };
    } else if (head) {
      const aspect = kv.aspect ? parseFloat(kv.aspect) : 1.4;
      episode.item = { kind: 'image', src: head, ...(Number.isFinite(aspect) ? { aspect } : {}) };
    } else problems.push(`item: "${F.item}". Specify "katana | ..." or "<image path> | aspect=1.4".`);
  }
  if (F.flashback !== undefined) {
    const fb = [];
    for (const l of F.flashback.split('\n').map((x) => x.trim()).filter((x) => x && !isComment(x))) {
      const m = l.match(/^([\d,\s]+)=\s*(forge|duel|oath|relic|test|stance)(?:\s*\((\d+)\))?$/i);
      if (!m) { problems.push(`flashback: "${l}". Use e.g. "7, 8 = duel (2001)" or "9 = test" (panels: forge, duel, oath, relic, test, stance).`); continue; }
      const lines = m[1].split(',').map((n) => parseInt(n.trim(), 10) - 1).filter((n) => Number.isFinite(n) && n >= 0);
      fb.push({ lines, panel: m[2].toLowerCase(), ...(m[3] ? { count: parseInt(m[3], 10) } : {}) });
    }
    episode.flashback = fb;
  }
  if (F.prices !== undefined) {
    const prices = {};
    for (const l of F.prices.split('\n').map((x) => x.trim()).filter((x) => x && !isComment(x))) {
      // any key works (ask, lowball, counter, counter2 ... deal): the tags show in the order they're spoken; "deal" gets the SOLD stamp
      const m = l.match(/^([a-z][a-z0-9_]*)\s*=\s*([^|]+)\|([^|]+)\|(.+)$/i);
      if (!m) { problems.push(`prices: "${l}". Use "key = amount | WHO | word" (optional "@line").`); continue; }
      const amt = Number(m[2].replace(/[,_\s]/g, ''));
      if (!Number.isFinite(amt)) { problems.push(`prices: "${l}". Invalid amount "${m[2].trim()}".`); continue; }
      const rawWord = m[4].trim();
      const lm = rawWord.match(/^(.+?)\s*@(\d+)$/);
      const word = lm ? lm[1].trim() : rawWord;
      const line = lm ? parseInt(lm[2], 10) - 1 : undefined;
      prices[m[1].toLowerCase()] = { amount: amt, who: m[3].trim(), word, ...(line !== undefined ? { line } : {}) };
    }
    episode.prices = prices;
  }
  if (F.shots !== undefined) {
    const shots = [];
    for (const l of F.shots.split('\n').map((x) => x.trim()).filter((x) => x && !isComment(x))) {
      const m = l.match(/^([A-Za-z0-9_]+)\s*=\s*([LA]\d+(?:[+-][0-9.]+)?)$/);
      if (!m) { problems.push(`shots: "${l}". Use "shotKind = L0" or "shotKind = A2+0.2".`); continue; }
      shots.push([m[1], m[2]]);
    }
    episode.shots = shots;
  }
  // validate pawn cues against the script
  if (episode.threatWord && script.length && (!episode.shots || episode.shots.some((s) => s[0] === 'ownerWarn'))) {
    const warnAnchor = episode.shots?.find((s) => s[0] === 'ownerWarn')?.[1]?.match(/^L(\d+)/);
    const warnLine = warnAnchor ? parseInt(warnAnchor[1], 10) : 9;
    pawnCues++;
    if (!script[warnLine]) problems.push(`threat word "${episode.threatWord}" needs script line ${warnLine + 1}, but the script only has ${script.length} lines.`);
    else if (!script[warnLine].words.some((x) => clean(x.text) === clean(episode.threatWord))) problems.push(`threat word "${episode.threatWord}" is not in script line ${warnLine + 1}: "${script[warnLine].spoken}"`);
  }
  const PRICE_LINE = { ask: 10, lowball: 11, counter: 12, final_offer: 13, last_offer: 16, deal: 17 };
  if (episode.prices && script.length) {
    for (const [k, p] of Object.entries(episode.prices)) {
      const li = p.line ?? PRICE_LINE[k];
      if (li === undefined) { problems.push(`price "${k}" needs its script line: add @N after the word (e.g. "Thirty @16").`); continue; }
      pawnCues++;
      if (!script[li]) problems.push(`price "${k}" needs script line ${li + 1}, but the script only has ${script.length} lines.`);
      else if (!script[li].words.some((x) => clean(x.text) === clean(p.word))) problems.push(`price "${k}" word "${p.word}" is not in script line ${li + 1}: "${script[li].spoken}"`);
    }
  }
  if (episode.item?.kind === 'image' && episode.item.src && !episode.item.src.includes('my-item.png')) {
    if (!fs.existsSync(path.join(ROOT, 'public', episode.item.src))) warnings.push(`item image public/${episode.item.src} does not exist yet.`);
  }
}

// chapters (long videos): YouTube shows chapters when there are at least 3, each at least 10 seconds long
const chapters = F.script ? parseChapters(F.script) : [];
if (chapters.length) {
  if (chapters.length < 3) problems.push(`the script has ${chapters.length} "chapter:" line(s). YouTube needs at least 3 chapters (or none).`);
  if (!/\{chapters\}/.test(F['youtube description'] ?? '')) warnings.push('The script has chapters, but the youtube description has no {chapters} line, so the timestamps won\'t appear in it.');
  // (the real lengths are checked once the voice is made; here only a chapter with a single line is suspicious)
  chapters.forEach((c, i) => { if (chapters[i + 1] && chapters[i + 1].line - c.line < 2) warnings.push(`Chapter "${c.title}" has only one line. YouTube needs each chapter to be at least 10 seconds long.`); });
} else if (/\{chapters\}/.test(F['youtube description'] ?? '')) problems.push('the youtube description has {chapters}, but the script has no "chapter:" lines.');

// cover frame:  cover: "power" in line 1
let cover = null;
if (F.cover) {
  const m = F.cover.match(/^"?([^"]+?)"?\s+in\s+line\s+(\d+)$/i);
  if (!m) problems.push(`cover: "${F.cover}". Write it like:  cover: "power" in line 1`);
  else if (!script[+m[2] - 1]?.words.some((x) => clean(x.text) === clean(m[1]))) problems.push(`cover: "${m[1]}" is not in script line ${m[2]}.`);
  else cover = { word: m[1], line: +m[2] - 1 };
}

if (problems.length) fail(`Fix ${rel} first:\n  - ${problems.join('\n  - ')}${warnings.length ? `\n\n⚠ ${warnings.join('\n⚠ ')}` : ''}`);
const timingPath = path.join(dir, 'timing.json');
const wavPath = path.join(publicDir(slug), 'voice.wav');
const key = voiceKey(F.script, config.voice, speakers.length ? config.cast : null);
const existingTiming = fs.existsSync(timingPath) ? readJson(timingPath) : null;
const wavMatchesTiming = fs.existsSync(wavPath) && existingTiming && Math.abs(audioDuration(wavPath) - (existingTiming.duration ?? 0)) < 0.25;
const haveVoice = wavMatchesTiming && existingTiming.voiceKey === key;

if (checkOnly) {
  log(`✔ Story looks good: ${script.length} script lines, ${cues.length + pawnCues} scene cues checked.`);
  if (chapters.length) log(`  ${wide ? 'wide video, ' : ''}${chapters.length} chapters: ${chapters.map((c) => c.title).join(' | ')}`);
  const names = musicFiles.map((f) => lib.tracks.find((t) => t.file === f)?.title ?? f);
  const v = config.voice ?? {};
  const nameOf = (v) => v.provider === 'elevenlabs'
    ? `ElevenLabs ${Object.keys(ELEVEN_VOICES).find((k) => ELEVEN_VOICES[k] === v.voiceId) ?? v.voiceId} (${v.modelId}, ${v.feel}${v.tempo ? `, tempo ${v.tempo}` : ''})`
    : `${v.voice} x${v.speed ?? 1}`;
  const voiceName = nameOf(v);
  if (speakers.length) log(`  cast: ${speakers.map((sp) => `${sp} = ${nameOf(config.cast[sp])}`).join(' · ')}`);
  log(`  style ${config.style ?? 'anime'} · voice ${voiceName} · music ${names.join(' → ') || 'none'} · handle ${config.handle}`);
  if (existingTiming?.voiceKey === key && fs.existsSync(wavPath) && !wavMatchesTiming) {
    log(`  ⚠ voice.wav (${audioDuration(wavPath).toFixed(1)}s) does not match timing.json (${existingTiming.duration.toFixed(1)}s) — voice will be (re)made when you run make-video.`);
  } else {
    log(haveVoice ? '  The voice is up to date.' : '  The voice will be (re)made when you run make-video.');
  }
  if (warnings.length) log(`\n⚠ ${warnings.join('\n⚠ ')}`);
  process.exit(0);
}

fs.writeFileSync(cfgPath, JSON.stringify(config, null, 2) + '\n');
if (episode) fs.writeFileSync(epPath, JSON.stringify(episode, null, 2) + '\n');
const relStory = path.relative('stories', rel);
const animeFolder = !relStory.startsWith('..') && relStory.includes(path.sep) ? relStory.split(path.sep)[0] : '';
const outRel = animeFolder ? path.join('out', animeFolder, slug) : path.join('out', slug);
const outDir = path.join(ROOT, outRel);
const ytDir = path.join(outDir, 'youtube');
const igDir = path.join(outDir, 'instagram');
for (const d of wide ? [ytDir] : [ytDir, igDir]) fs.mkdirSync(d, { recursive: true });
const step = (n, msg) => log(`\n[${n}/5] ${msg}`);

// ---- 1. voice ----------------------------------------------------------------------
step(1, 'Narration');
if (haveVoice) log('  script and voice unchanged, reusing the existing narration');
else if (noVideo) fail('The script or voice changed since the last build, so the video must be remade: run without --no-video.');
else run('node', ['scripts/voice.mjs', slug], { shell: false });
const timing = readJson(timingPath);
const delay = config.voiceDelay ?? 0.4;

// ---- 2. video ----------------------------------------------------------------------
step(2, 'Video');
writeRegistry();
const mp4 = path.join(outRel, `${slug}.mp4`);
const use25d = episode?.characterArt === '25d-56' || config?.renderEngine === 'pawn-25d-56' || hasStoryboard;
if (noVideo) {
  if (!fs.existsSync(path.join(ROOT, mp4))) fail(`No ${mp4} yet: run without --no-video first.`);
  log('  --no-video: keeping the existing video');
} else {
  if (use25d) {
    if (!hasStoryboard) fail(`56-cut 2.5D mode requires videos\\${slug}\\storyboard.json`);
    log('  rendering 56-cut 2.5D video (-14 LUFS mastered)...');
    run('python', ['-u', 'scripts/render-pawn-56.py', '--slug', slug, '--out', mp4], { shell: false });
  } else if (episode?.characterArt === 'don') {
    log('  rendering don-film PyCairo frames...');
    run('python', ['-u', '-m', 'scripts.pawn_don.render_episode', '--slug', slug, '--render'], { shell: false });
    run('npx', ['remotion', 'render', slug, mp4, '--concurrency=2', '--timeout=120000', '--log=error']);
    master(mp4);
  } else {
    run('npx', ['remotion', 'render', slug, mp4, '--concurrency=50%', '--log=error']);
    master(mp4);
  }
}

// ---- 3. covers ---------------------------------------------------------------------
step(3, 'Covers');
let coverFrame = 45;
if (cover) {
  const w = timing.words.find((x) => x.line === cover.line && clean(x.text) === clean(cover.word));
  coverFrame = Math.round((delay + w.start) * 30) + 10; // a few frames after the word, so its effects have popped in
}
const propsFile = path.join(outDir, '.cover-props.json');
fs.writeFileSync(propsFile, JSON.stringify({ slug, cover: (wide && F['thumbnail text']) || F['cover text'] || F.title || '' }));
const thumb = path.join(outRel, 'youtube', 'thumbnail.jpg');
if (use25d) {
  const coverSec = Math.max(0.1, coverFrame / 30).toFixed(2);
  run('ffmpeg', ['-v', 'error', '-y', '-ss', coverSec, '-i', mp4, '-frames:v', '1', '-q:v', '2', thumb], { shell: false });
} else if (wide) {
  // a long video's thumbnail: 1280x720 (YouTube's size), drawn at full size and scaled down, under 2 MB
  const big = path.join(outRel, 'youtube', '.thumbnail-1920.png');
  run('npx', ['remotion', 'still', slug, big, `--frame=${coverFrame}`, `--props=${propsFile}`, '--log=error']);
  run('ffmpeg', ['-v', 'error', '-y', '-i', big, '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '2', thumb], { shell: false });
  fs.rmSync(path.join(ROOT, big), { force: true });
} else run('npx', ['remotion', 'still', slug, thumb, `--frame=${coverFrame}`, `--props=${propsFile}`, '--image-format=jpeg', '--jpeg-quality=92', '--log=error']);
fs.rmSync(propsFile, { force: true });
if (!wide) {
  fs.copyFileSync(path.join(ROOT, thumb), path.join(igDir, 'cover.jpg'));
  run('ffmpeg', ['-v', 'error', '-y', '-i', thumb, '-vf', 'crop=1080:1350:0:100', '-q:v', '2', path.join(outRel, 'instagram', 'grid-4x5.jpg')], { shell: false });
}

// ---- 4. subtitles + text --------------------------------------------------------------
step(4, 'Subtitles and post text');
const ts = (sec) => {
  const ms = Math.max(0, Math.round(sec * 1000));
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const srt = timing.lines
  .map((text, li) => {
    const ws = timing.words.filter((w) => w.line === li);
    const next = timing.words.find((w) => w.line === li + 1);
    const end = Math.min(delay + ws.at(-1).end + 0.4, next ? delay + next.start - 0.05 : Infinity);
    const who = timing.speakers?.[li];
    return `${li + 1}\n${ts(delay + ws[0].start)} --> ${ts(end)}\n${who ? `${who.toUpperCase()}: ` : ''}${text}\n`;
  })
  .join('\n');
fs.writeFileSync(path.join(ytDir, 'captions.srt'), srt);
// chapter timestamps for the description: "0:00 Intro", then each chapter where its title card starts
const mmss = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
const lineEnd = (li) => timing.words.filter((w) => w.line === li).at(-1).end;
const stamps = (timing.chapters ?? []).map((c) => ({ title: c.title, t: c.line === 0 ? 0 : delay + lineEnd(c.line - 1) + 0.35 }));
const chapterText = stamps.length ? [...(stamps[0].t > 0 ? ['0:00 Intro'] : []), ...stamps.map((s) => `${mmss(s.t)} ${s.title}`)].join('\n') : '';
const finalDesc = ytDesc.replace('{chapters}', chapterText).replace(/\n{3,}/g, '\n\n');
// YouTube ignores all the chapters if any one of them is shorter than 10 seconds
const narrationEnd = delay + timing.duration;
stamps.forEach((s, i) => {
  const len = (stamps[i + 1]?.t ?? narrationEnd) - s.t;
  if (len < 10) warnings.push(`Chapter "${s.title}" is only ${len.toFixed(1)} s long. YouTube needs every chapter to be at least 10 seconds, or it shows none.`);
});
if (stamps.length && stamps[0].t > 0 && stamps[0].t < 10) warnings.push(`The intro before the first chapter is only ${stamps[0].t.toFixed(1)} s. YouTube counts it as a chapter too ("0:00 Intro"), so it needs at least 10 seconds.`);
if (finalDesc.length > 5000) warnings.push(`The description with its chapters is ${finalDesc.length} characters (YouTube allows 5000).`);
fs.writeFileSync(path.join(ytDir, 'youtube.txt'), `===== TITLE (${ytTitle.length}/100) =====\n${ytTitle}\n\n===== DESCRIPTION =====\n${finalDesc}\n\n===== TAGS =====\n${ytTags.join(', ')}\n`);
if (!wide) fs.writeFileSync(path.join(igDir, 'caption.txt'), `${igFull}\n`);

// ---- 5. checklist ------------------------------------------------------------------
step(5, 'Upload checklist');
// the finished video's real length (end screen included), or the narration's if there's no video yet
const total = fs.existsSync(path.join(ROOT, mp4)) ? audioDuration(path.join(ROOT, mp4)) : timing.duration + delay + 3;
if (!wide && total >= 60) warnings.push(`This Short is ${total.toFixed(1)} s long. Keep it under 60 seconds: shorten the script, or lower "linePause" in videos\\${slug}\\config.json.`);
if (wide) fs.writeFileSync(
  path.join(outDir, 'UPLOAD.txt'),
  `UPLOAD: ${F.title ?? slug}
Long YouTube video: ${slug}.mp4  (1920x1080, about ${mmss(total)})

YOUTUBE   (YouTube Studio > Create > Upload videos)
  1. Upload ${slug}.mp4.
  2. Title, Description, Tags: paste from youtube\\youtube.txt  (Tags are under "Show more").
     The description already has the chapter timestamps${stamps.length ? ` (${stamps.length} chapters)` : ''}; YouTube turns them into chapters by itself.
  3. Thumbnail: upload youtube\\thumbnail.jpg  (1280x720).
  4. Playlist: add it to the playlist of its series (for example "Naruto Powers Explained").
  5. Audience: "No, it's not made for kids".
  6. Subtitles: Show more > Subtitles > Upload file > With timing > youtube\\captions.srt
  7. Altered or synthetic content: No (animated explainer).
  8. End screen: Editor > End screen. The last 20 seconds show two frames and a circle: put two "Video" elements
     (for example "Best for viewer" and your newest video) over the frames, and "Subscribe" over the circle.
  9. Visibility: Public, or Schedule.

AFTER IT IS UP
  - In each Short of this series: Studio > Content > Shorts > the Short > Details > Related video: pick this video.
    Viewers of the Short then get a tappable link to the full guide.
  - Pin this comment: "Which anime should we explain next? Comment it and we'll make it!"
${credits ? `\nMUSIC CREDIT (already in the description)\n  ${credits.replace(/\n/g, '\n  ')}\n` : ''}`,
);
else fs.writeFileSync(
  path.join(outDir, 'UPLOAD.txt'),
  `UPLOAD: ${F.title ?? slug}
Video for both platforms: ${slug}.mp4  (1080x1920, about ${Math.round(total)}s)

YOUTUBE SHORTS   (YouTube Studio > Create > Upload, or the YouTube app)
  1. Upload ${slug}.mp4. It's vertical and under 3 minutes, so it becomes a Short.
  2. Title, Description, Tags: paste from youtube\\youtube.txt  (Tags are under "Show more").
  3. Thumbnail: youtube\\thumbnail.jpg  (in the YouTube app you can pick a frame or upload it).
  4. Audience: "No, it's not made for kids".
  5. Subtitles > Upload file > With timing > youtube\\captions.srt
  6. Altered or synthetic content: No (animated explainer).
  7. Visibility: Public, or Schedule.
  8. When it is up, pin this comment: "Which anime should we explain next? Comment it and we'll make it!"

INSTAGRAM REEL   (Instagram app > + > Reel)
  1. Select ${slug}.mp4.${musicTrack ? ' Don\'t add Instagram music (the video already has its own).' : ''}
  2. Edit cover > Add from camera roll > instagram\\cover.jpg. Check the profile grid crop (instagram\\grid-4x5.jpg shows how it looks).
  3. Caption: paste all of instagram\\caption.txt
  4. Share.
${musicInfo?.credit ? `\nMUSIC CREDIT (already in the YouTube description; add it to Instagram too)\n  ${musicInfo.credit}\n` : ''}`,
);

log(`\n✔ Done in ${Math.round((Date.now() - t0) / 1000)}s → ${outRel}\\`);
log(`   ${slug}.mp4\n   youtube\\    thumbnail.jpg  captions.srt  youtube.txt${wide ? '' : '\n   instagram\\  cover.jpg  grid-4x5.jpg  caption.txt'}\n   UPLOAD.txt`);
if (warnings.length) log(`\n⚠ ${warnings.join('\n⚠ ')}`);
log(`\nNext: open ${outRel}\\UPLOAD.txt and follow it.`);
