// npm run voice -- <slug>
// Reads the script (the story file's "script:" block, or script.txt) + config.json, makes public/videos/<slug>/voice.wav
// and videos/<slug>/timing.json (every word with its line and start/end seconds).
// The narrator reads words respelled by pronunciations.txt; captions keep the original words.
//
// Dialogue: script lines written "[Jack] I want to sell this." are spoken by that cast member, with the voice
// from config.json "cast" (filled in from the story's "cast:" block). Each run of lines by one speaker is made
// separately, then the runs are joined with a short pause ("dialoguePause" in config.json, seconds).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, ELEVEN_FEELS, ELEVEN_DEFAULT_MODEL, elevenHasSpeed, audioDuration, fail, getSlug, loadEnv, parseChapters, parseScript, publicDir, readJson, readScriptText, respell, run, speechSegments, videoDir, voiceKey, writeRegistry } from './lib.mjs';

const slug = getSlug();
const dir = videoDir(slug);
const config = readJson(path.join(dir, 'config.json'));
const scriptText = readScriptText(slug);
const lines = parseScript(scriptText);
// long videos: a chapter's first line waits for its title card (the pause before it is this long)
const chapters = parseChapters(scriptText);
const chapterStarts = new Set(chapters.map((c) => c.line).filter((l) => l > 0));
const CHAPTER_PAUSE = config.voice?.chapterPause ?? 3.2;
const scriptWords = lines.flatMap((l, li) => l.words.map((w) => ({ ...w, line: li })));
fs.mkdirSync(publicDir(slug), { recursive: true });
const wav = path.join(publicDir(slug), 'voice.wav');

// ---- who says what -------------------------------------------------------------------
const cast = config.cast ?? {};
const dialogue = lines.some((l) => l.speaker);
if (dialogue) {
  const missing = [...new Set(lines.map((l) => l.speaker).filter((s) => s && !cast[s]))];
  if (missing.length) fail(`No voice for ${missing.map((m) => `[${m}]`).join(', ')}. Add them to the story's "cast:" block (then run make-video, which copies the cast into config.json).`);
}
const voiceOf = (l) => (l.speaker ? cast[l.speaker] : config.voice) ?? {};
/** consecutive lines with the same speaker: [{ speaker, lineIds, voice }] */
const runs = [];
lines.forEach((l, li) => {
  const speaker = l.speaker ?? null;
  // a "[pause N]" before a line starts a new part, so the silence can go in between
  if (runs.at(-1)?.speaker === speaker && !l.pauseBefore) runs.at(-1).lineIds.push(li);
  else runs.push({ speaker, lineIds: [li], voice: voiceOf(l), pauseBefore: l.pauseBefore ?? 0 });
});
const providers = [...new Set(runs.map((r) => r.voice.provider ?? 'windows'))];
console.log(`▶ ${slug}: ${lines.length} lines, ${scriptWords.length} words, voice = ${providers.join(' + ')}${dialogue ? ` · dialogue: ${Object.keys(cast).join(', ')} (${runs.length} parts)` : ''}`);

let timed; // [{ start, end }] per script word
if (runs.length === 1) timed = withTempo(runs[0].voice, wav, await synth(runs[0], wav));
else {
  // make each part, then join them with a pause between speakers
  // the silence after part i: the speaker change pause, or the "[pause N]" written before the next part
  const gapAfter = (i) => (i < runs.length - 1 ? Math.max(config.dialoguePause ?? 0.3, runs[i + 1].pauseBefore) : 0);
  const parts = [];
  timed = [];
  let at = 0;
  for (const [i, r] of runs.entries()) {
    const part = path.join(publicDir(slug), `voice-part-${i}.wav`);
    console.log(`  part ${i + 1}/${runs.length}: ${r.speaker ?? 'narrator'} (lines ${r.lineIds[0] + 1}-${r.lineIds.at(-1) + 1})`);
    const t = withTempo(r.voice, part, await synth(r, part));
    timed.push(...t.map((w) => ({ start: w.start + at, end: w.end + at })));
    at += audioDuration(part) + gapAfter(i);
    parts.push(part);
  }
  const chains = parts.map((_, i) => `[${i}:a]aresample=48000,aformat=sample_fmts=s16:channel_layouts=mono${gapAfter(i) ? `,apad=pad_dur=${gapAfter(i)}` : ''}[a${i}]`);
  const filter = `${chains.join(';')};${parts.map((_, i) => `[a${i}]`).join('')}concat=n=${parts.length}:v=0:a=1[out]`;
  run('ffmpeg', ['-v', 'error', '-y', ...parts.flatMap((p) => ['-i', p]), '-filter_complex', filter, '-map', '[out]', wav], { shell: false });
  for (const p of parts) fs.rmSync(p, { force: true });
}

const duration = audioDuration(wav);
const words = scriptWords.map((w, i) => ({ text: w.text, line: w.line, start: +timed[i].start.toFixed(3), end: +timed[i].end.toFixed(3), key: w.key }));
fs.writeFileSync(
  path.join(dir, 'timing.json'),
  JSON.stringify({
    duration: +duration.toFixed(3),
    voiceKey: voiceKey(scriptText, config.voice, dialogue ? cast : null),
    lines: lines.map((l) => l.spoken),
    ...(dialogue ? { speakers: lines.map((l) => l.speaker ?? null) } : {}),
    ...(chapters.length ? { chapters } : {}),
    words,
  }, null, 1),
);
writeRegistry();

lines.forEach((l, li) => {
  const ws = words.filter((w) => w.line === li);
  console.log(`  ${String(li).padStart(2)}  ${ws[0].start.toFixed(2).padStart(6)}s  ${l.speaker ? `[${l.speaker}] ` : ''}${l.spoken}`);
});
console.log(`✔ voice ${duration.toFixed(1)}s → public/videos/${slug}/voice.wav, timing → videos/${slug}/timing.json`);

// ---------------------------------------------------------------------------

/**
 * A voice's "tempo" (cast: "eleven rusty, emotional, tempo 1.12"): speeds the finished clip up (or down) with ffmpeg,
 * keeping the pitch, and scales its word timings to match. For ElevenLabs v3/v4, which have no speed setting.
 */
function withTempo(voice, file, words) {
  const k = voice?.tempo;
  if (!k || k === 1) return words;
  const tmp = file.replace(/\.wav$/, '.tempo.wav');
  run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-filter:a', `atempo=${k}`, tmp], { shell: false });
  fs.renameSync(tmp, file);
  console.log(`  tempo ×${k}`);
  return words.map((w) => ({ start: w.start / k, end: w.end / k }));
}

/** Speaks one run of lines with its voice into `out`; returns [{ start, end }] for each of the run's words. */
async function synth(r, out) {
  const job = {
    lineIds: r.lineIds,
    words: scriptWords.filter((w) => r.lineIds.includes(w.line)),
    voice: r.voice,
    wav: out,
  };
  const provider = r.voice.provider ?? 'windows';
  if (provider === 'kokoro') return kokoroVoice(job);
  if (provider === 'windows') return windowsVoice(job);
  if (provider === 'elevenlabs') return elevenLabsVoice(job);
  fail(`Unknown voice provider "${provider}" (use "kokoro", "windows" or "elevenlabs").`);
}

/** The job's words grouped into phrases (split after . ? ! and at line ends), as arrays of indexes into job.words. */
function phraseGroups(job) {
  const groups = [];
  let wi = 0;
  for (const li of job.lineIds) {
    let cur = [];
    lines[li].words.forEach((w, k) => {
      cur.push(wi++);
      const lineEnd = k === lines[li].words.length - 1;
      if (/[.?!]["')]*$/.test(w.text) || lineEnd) {
        groups.push({ idx: cur, line: li, lineEnd });
        cur = [];
      }
    });
  }
  return groups;
}

function kokoroVoice(job) {
  const v = job.voice;
  const groups = phraseGroups(job);
  const jobFile = path.join(publicDir(slug), 'kokoro-job.json');
  const res = path.join(publicDir(slug), 'kokoro-out.json');
  fs.writeFileSync(jobFile, JSON.stringify({
    models: path.join(ROOT, '.models'),
    voice: v.voice ?? 'bm_george',
    lang: v.lang ?? (String(v.voice ?? 'bm_').startsWith('b') ? 'en-gb' : 'en-us'),
    speed: v.speed ?? 1.0,
    phrases: groups.map((g) => respell(g.idx.map((i) => job.words[i].text).join(' '))),
    // pause after each phrase: longer between caption lines
    gaps: groups.map((g, i) => (i === groups.length - 1 ? 0.2 : g.lineEnd && chapterStarts.has(g.line + 1) ? CHAPTER_PAUSE : g.lineEnd ? (v.linePause ?? 0.55) : (v.phrasePause ?? 0.3))),
    out_wav: job.wav,
    out_json: res,
  }));
  const r = spawnSync(process.env.PYTHON ?? 'python', [path.join(ROOT, 'scripts', 'kokoro-tts.py'), jobFile], { stdio: 'inherit' });
  fs.rmSync(jobFile, { force: true });
  if (r.status !== 0) fail('Kokoro failed. First-time setup:  npm run setup-kokoro');
  const { phrases } = readJson(res);
  fs.rmSync(res, { force: true });

  // Inside a phrase, spread words by length (roughly how long they take to say), with a little extra after commas.
  const out = new Array(job.words.length);
  groups.forEach((g, gi) => {
    const [s0, s1] = phrases[gi];
    const weight = g.idx.map((i) => {
      const t = job.words[i].text;
      // digits are spoken as long words ("361" = three hundred sixty-one)
      return t.replace(/[^a-z]/gi, '').length + (t.match(/\d/g)?.length ?? 0) * 6 + 2 + (/[,;:]$/.test(t) ? 3 : 0);
    });
    const total = weight.reduce((a, b) => a + b, 0);
    let acc = 0;
    g.idx.forEach((wi, j) => {
      const start = s0 + (acc / total) * (s1 - s0);
      acc += weight[j];
      out[wi] = { start, end: s0 + (acc / total) * (s1 - s0) };
    });
  });
  return out;
}

function windowsVoice(job) {
  if (process.platform !== 'win32') fail('The "windows" voice only works on Windows. Use "elevenlabs" in config.json.');
  const txt = path.join(publicDir(slug), 'voice-input.txt');
  const raw = path.join(dir, 'voice-raw.json');
  fs.writeFileSync(txt, job.lineIds.map((li) => respell(lines[li].spoken)).join('\n'), 'utf8');
  const args = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(ROOT, 'scripts', 'windows-tts.ps1'), '-InFile', txt, '-OutWav', job.wav, '-OutJson', raw, '-Rate', String(job.voice.rate ?? 1)];
  if (job.voice.voiceName) args.push('-VoiceName', job.voice.voiceName);
  const r = spawnSync('powershell', args, { stdio: 'inherit' });
  fs.rmSync(txt, { force: true });
  if (r.status !== 0) fail('Windows speech failed.');
  const events = readJson(raw);
  fs.rmSync(raw, { force: true });
  if (events.length !== job.words.length) fail(`Speech reported ${events.length} words but the script has ${job.words.length}. Avoid symbols/numbers written as digits (write "twenty" not "20").`);

  // Windows reports drifting positions, so pin each phrase to the real speech found by silence detection,
  // and only use the reported positions for spacing inside a phrase.
  const phrases = phraseGroups(job).map((g) => g.idx);
  const segs = speechSegments(job.wav);
  // Extra pauses (commas, breaths): merge the segments separated by the shortest gaps.
  while (segs.length > phrases.length) {
    let best = 0;
    for (let i = 1; i < segs.length - 1; i++) if (segs[i + 1][0] - segs[i][1] < segs[best + 1][0] - segs[best][1]) best = i;
    segs.splice(best, 2, [segs[best][0], segs[best + 1][1]]);
  }
  const out = new Array(job.words.length);
  if (segs.length === phrases.length) {
    phrases.forEach((idx, pi) => {
      const [s0, s1] = segs[pi];
      const r0 = events[idx[0]].start;
      const rN = events[idx.at(-1) + 1]?.start ?? events[idx.at(-1)].start + 0.5;
      const span = Math.max(rN - r0, 0.01);
      const pos = (k) => s0 + ((events[k].start - r0) / span) * (s1 - s0);
      idx.forEach((k, j) => (out[k] = { start: pos(k), end: j + 1 < idx.length ? pos(idx[j + 1]) : s1 }));
    });
  } else {
    // Fallback: stretch reported positions to the audio length.
    console.warn(`  ! found ${segs.length} pauses-separated phrases, expected ${phrases.length}; using approximate timing`);
    const lastSpeech = segs.at(-1)?.[1] ?? audioDuration(job.wav);
    const k = lastSpeech / (events.at(-1).start + 0.5);
    events.forEach((e, i) => (out[i] = { start: e.start * k, end: (events[i + 1]?.start ?? e.start + 0.5) * k }));
  }
  return out;
}

async function elevenLabsVoice(job) {
  loadEnv();
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) fail('Set ELEVENLABS_API_KEY in .env (copy .env.example to .env).');
  const v = job.voice;
  const voiceId = v.voiceId;
  if (!voiceId) fail('The voice has no voiceId (copy a voice ID from the ElevenLabs voice library).');
  // ElevenLabs uses only the "eleven:" lines of pronunciations.txt (the Kokoro respellings sound choppy on it)
  const text = job.lineIds.map((li) => respell(lines[li].spoken, { ipa: false, eleven: true })).join('\n');
  const modelId = v.modelId ?? ELEVEN_DEFAULT_MODEL;
  const feel = { ...ELEVEN_FEELS[v.feel ?? 'emotional'], ...(v.settings ?? {}) };
  // v3/v4 take only stability + similarity; older models also take style, speaker boost and speed
  const voice_settings = elevenHasSpeed(modelId)
    ? { ...feel, speed: v.speed ?? 1 }
    : { stability: feel.stability, similarity_boost: feel.similarity_boost };
  console.log(`  ElevenLabs ${modelId} · feel ${v.feel ?? 'emotional'} · ${JSON.stringify(voice_settings)} · ${text.length} characters`);
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, model_id: modelId, voice_settings }),
  });
  if (!res.ok) fail(`ElevenLabs ${res.status}: ${await res.text()}${elevenHasSpeed(modelId) ? '' : `
  If ${modelId} can't return word timings, try "voice model: v2" in the story.`}`);
  const data = await res.json();
  const mp3 = job.wav.replace(/\.wav$/, '.mp3');
  fs.writeFileSync(mp3, Buffer.from(data.audio_base64, 'base64'));
  run('ffmpeg', ['-v', 'error', '-y', '-i', mp3, '-ar', '48000', job.wav]);
  fs.rmSync(mp3, { force: true });

  // characters -> words
  const a = data.alignment;
  const got = [];
  let cur = null;
  a.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      if (cur) got.push(cur);
      cur = null;
    } else if (!cur) cur = { start: a.character_start_times_seconds[i], end: a.character_end_times_seconds[i] };
    else cur.end = a.character_end_times_seconds[i];
  });
  if (cur) got.push(cur);
  if (got.length !== job.words.length) fail(`ElevenLabs returned ${got.length} words, script has ${job.words.length}.`);
  return got;
}
