// Escanor walks toward Estarossa: timing (seconds), easing and deterministic noise.

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION_SEC = 15.5;
export const DURATION_FRAMES = Math.round(DURATION_SEC * FPS);

export const T = {
  // S1: dawn, a tiny silhouette walks out of the rising sun
  s1: 0,
  farSteps: [0.9, 1.9, 2.9],
  // S2: ground-level close-ups, two giant footsteps (a cut between them)
  s2a: 3.6,
  stepA: 4.3,
  s2b: 5.2,
  stepB: 5.7,
  // S3: the camera tilts up the whole towering silhouette, the sun behind his head
  s3: 6.6,
  stepC: 7.6,
  tiltEnd: 9.5,
  glint: 9.4,
  // S4: Estarossa's eyes: the pupils shrink, a sweat drop
  s4: 10.0,
  shock: 10.45,
  sweat: 11.1,
  // S5: face to face, silence, a riser, the hit, the title
  s5: 12.6,
  hit: 14.1,
  title: 14.3,
  end: DURATION_SEC,
} as const;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const prog = (t: number, a: number, b: number) => clamp01((t - a) / Math.max(1e-6, b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const easeOutCubic = (k: number) => 1 - (1 - k) ** 3;
export const easeInCubic = (k: number) => k ** 3;
export const easeInOutCubic = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
export const easeOutBack = (k: number) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;

/** 0..1, stable for a given n */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** smooth -1..1 wobble */
const wob = (t: number, seed: number) => Math.sin(t * 53.1 + seed) * 0.55 + Math.sin(t * 97.7 + seed * 2.3) * 0.3 + Math.sin(t * 31.3 + seed * 4.1) * 0.15;

/** camera shake from a list of impacts: each kicks hard, then dies away */
export const shake = (t: number, hits: { at: number; amp: number; decay?: number }[]) => {
  let x = 0, y = 0, r = 0;
  for (const h of hits) {
    if (t < h.at) continue;
    const k = Math.exp(-(t - h.at) * (h.decay ?? 6)) * h.amp;
    x += wob(t, h.at * 7) * k;
    y += wob(t, h.at * 13 + 5) * k * 1.3;
    r += wob(t, h.at * 3 + 9) * k * 0.02;
  }
  return { x, y, r };
};
