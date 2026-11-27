import type { Timeline } from './timeline';

// Background-music mixing: ducking under the narration + impact "hits".

export type MusicConfig = {
  /** path inside public/, e.g. "music/action/battle-drums.mp3" */
  track: string;
  /** music level in the pauses, 0..1 (default 0.5) */
  volume?: number;
  /** how far the music dips while the narrator speaks, as a fraction of `volume` (default 0.4) */
  duck?: number;
  /** skip this many seconds into the track (e.g. past a slow intro) */
  start?: number;
};

/** A narration word where the music should "hit": dip to near silence right before, then swell on the word. */
export type MusicHit = { word: string; line: number; nth?: number; /** swell strength, default 1.4x */ boost?: number };

export const normaliseMusic = (music: string | MusicConfig | MusicConfig[] | null | undefined, legacyVolume?: number): MusicConfig | null => {
  if (!music) return null;
  if (typeof music === 'string') return { track: music, volume: legacyVolume };
  if (Array.isArray(music)) return music[0] ?? null;
  return music;
};

/** Every track of the music setting (one for a Short; a long video can list several, one per chapter in turn). */
export const musicTracks = (music: string | MusicConfig | MusicConfig[] | null | undefined, legacyVolume?: number): MusicConfig[] => {
  if (Array.isArray(music)) return music.filter(Boolean);
  const one = normaliseMusic(music, legacyVolume);
  return one ? [one] : [];
};

/** Per-frame volume for the music track. */
export const buildMusicEnvelope = ({
  timeline,
  offset,
  fps,
  durationInFrames,
  music,
  hits = [],
  extraSpeech = [],
}: {
  timeline: Timeline;
  offset: number;
  fps: number;
  durationInFrames: number;
  music: MusicConfig;
  hits?: MusicHit[];
  /** other speech to dip under, as [start, end] seconds on the video clock (the spoken ending) */
  extraSpeech?: [number, number][];
}): number[] => {
  const base = music.volume ?? 0.5;
  const duck = music.duck ?? 0.4;

  // 1. speech intervals (seconds on the video clock), merging words separated by short gaps
  const spans: [number, number][] = [];
  for (const w of timeline.timing.words) {
    const s = offset + w.start;
    const e = offset + w.end;
    const last = spans.at(-1);
    if (last && s - last[1] < 0.3) last[1] = Math.max(last[1], e);
    else spans.push([s, e]);
  }

  spans.push(...extraSpeech);

  // 2. duck target per frame (start dipping a little before the voice, release a little after)
  const target = new Array(durationInFrames).fill(1);
  for (const [s, e] of spans) {
    for (let fr = Math.max(0, Math.floor((s - 0.12) * fps)); fr < Math.min(durationInFrames, Math.ceil((e + 0.15) * fps)); fr++) target[fr] = duck;
  }

  // 3. smooth it: fast attack (going down), slower release (coming back up)
  const attack = 1 / (0.12 * fps);
  const release = 1 / (0.4 * fps);
  const env = new Array(durationInFrames);
  let cur = target[0];
  for (let fr = 0; fr < durationInFrames; fr++) {
    const t = target[fr];
    cur = t < cur ? Math.max(t, cur - attack) : Math.min(t, cur + release);
    env[fr] = cur;
  }

  // 4. hits: near-silence for ~0.3s before the word, then a swell that decays over ~1.2s
  for (const h of hits) {
    const T = (offset + timeline.word(h.word, h.line, h.nth)) * fps;
    const boost = h.boost ?? 1.4;
    for (let fr = 0; fr < durationInFrames; fr++) {
      const dt = (fr - T) / fps; // seconds relative to the hit
      if (dt >= -0.35 && dt < -0.04) env[fr] *= 0.12 + 0.88 * Math.max(0, (-0.04 - dt) / 0.31) ** 3;
      else if (dt >= -0.04 && dt < 1.2) env[fr] = Math.max(env[fr], boost * (1 - dt / 1.2) + (dt / 1.2) * env[fr]);
    }
  }

  // 5. fade in / out at the edges, scale to the track's level
  const fadeIn = 0.6 * fps;
  const fadeOut = 1.3 * fps;
  return env.map((v, fr) => Math.min(1, base * v * Math.min(1, fr / fadeIn, (durationInFrames - fr) / fadeOut)));
};
