// Magna vs Dante: one shared clock for the whole fight.
// "real" time = video seconds. "scene" time = fight time (slows down around the final punch).

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const REAL_SECONDS = 24;

export const TAU = Math.PI * 2;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x: number) => x * x * x;
export const easeOutBack = (x: number) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
/** cheap deterministic hash → [0,1) */
export const h = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

// ---- slow motion around the final punch ----
const SA = 20.3; // slow-mo starts (both clocks)
const SR = 1.2; // real seconds it lasts
const SS = 0.4; // scene seconds it covers
export const warp = (r: number) => (r < SA ? r : r < SA + SR ? SA + ((r - SA) * SS) / SR : r - (SR - SS));
export const unwarp = (s: number) => (s < SA ? s : s < SA + SS ? SA + ((s - SA) * SR) / SS : s + (SR - SS));

// ---- fight beats (scene seconds) ----
export const EV = {
  danteRaise: 3.0,
  wellForm: 3.4,
  crush: 4.0,
  breakFree: 6.45,
  regenStart: 9.1,
  regenEnd: 10.6,
  slam: 11.0,
  ringStart: 11.25,
  ringEnd: 12.6,
  linkStart: 12.6,
  linkEnd: 13.4,
  equalize: 13.6,
  dash: 15.0,
  dashEnd: 15.45,
  windup: 19.0,
  lunge: 20.0,
  impact: 20.4,
  landed: 21.6,
};

export const FIRE_LAUNCH = [7.2, 7.75, 8.3];
export const FIRE_FLIGHT = 0.45;
export const FIRE_HITS = FIRE_LAUNCH.map((l) => l + FIRE_FLIGHT);

export type Clash = { t: number; by: 'm' | 'd'; y: number; z: number };
export const CLASH: Clash[] = [
  { t: 15.6, by: 'm', y: 1.55, z: 0.12 },
  { t: 16.15, by: 'd', y: 1.5, z: -0.1 },
  { t: 16.7, by: 'm', y: 1.3, z: -0.12 },
  { t: 17.25, by: 'd', y: 1.62, z: 0.1 },
  { t: 17.8, by: 'm', y: 1.5, z: 0.12 },
  { t: 18.35, by: 'm', y: 1.65, z: -0.08 },
];

/** every hit that shakes the camera: [scene time, strength] */
export const IMPACTS: [number, number][] = [
  [EV.crush, 0.45],
  [EV.breakFree, 0.4],
  ...FIRE_HITS.map((t) => [t, 0.3] as [number, number]),
  [EV.slam, 0.5],
  [EV.equalize, 0.35],
  ...CLASH.map((c) => [c.t, 0.35] as [number, number]),
  [EV.impact, 1.2],
];

/** 0..~1 envelope that spikes on every impact */
export const impactEnv = (t: number) => {
  let e = 0;
  for (const [ti, s] of IMPACTS) {
    const d = t - ti;
    if (d >= 0 && d < 1.5) e += s * Math.exp(-d * 7);
  }
  return e;
};

/** continuous gravity pressure on Magna (0..1) */
export const crushAmount = (t: number) => prog(t, EV.wellForm, EV.crush) * (1 - prog(t, EV.breakFree - 0.05, EV.breakFree + 0.2));

const knock = (t: number, who: 'm' | 'd') => {
  let k = 0;
  for (const c of CLASH) {
    if (c.by === who) continue; // pushed back when the OTHER one lands a hit
    const d = t - c.t;
    if (d >= 0) k += 0.22 * (1 - Math.exp(-d * 40)) * Math.exp(-d * 5);
  }
  return k;
};

export const MAGNA_HOME = -3.5;
export const DANTE_HOME = 3.5;
const CLOSE = 0.72;

export const magnaX = (t: number) => {
  if (t < EV.dash) return MAGNA_HOME;
  if (t < EV.dashEnd) return lerp(MAGNA_HOME, -CLOSE, easeIn(prog(t, EV.dash, EV.dashEnd)) * 0.6 + prog(t, EV.dash, EV.dashEnd) * 0.4);
  if (t < EV.windup) return -CLOSE - knock(t, 'm');
  if (t < EV.lunge) return lerp(-CLOSE, -1.55, easeOut(prog(t, EV.windup, EV.windup + 0.6)));
  return lerp(-1.55, -0.5, easeIn(prog(t, EV.lunge, EV.impact)));
};

export const danteState = (t: number) => {
  if (t < EV.dash) return { x: DANTE_HOME, y: 0, fall: 0 };
  if (t < EV.dashEnd) return { x: lerp(DANTE_HOME, CLOSE, prog(t, EV.dash, EV.dashEnd)), y: 0, fall: 0 };
  if (t < EV.impact) return { x: CLOSE + knock(t, 'd'), y: 0, fall: 0 };
  const p = prog(t, EV.impact, EV.landed);
  const x = lerp(CLOSE, 9.5, easeOut(p));
  const y = Math.sin(Math.min(1, p * 1.05) * Math.PI) * 1.9 + (p >= 1 ? 0 : 0);
  return { x, y, fall: easeOut(prog(t, EV.impact + 0.1, EV.landed)) };
};

// ---- HUD values ----
const drop = (t: number, at: number, amount: number, dur = 0.25) => amount * easeOut(prog(t, at, at + dur));
export const magnaHp = (t: number) => {
  let hp = 1 - 0.3 * prog(t, EV.crush, EV.breakFree);
  for (const c of CLASH) if (c.by === 'd') hp -= drop(t, c.t, 0.08);
  return hp;
};
export const danteHp = (t: number) => {
  let hp = 1;
  for (const f of FIRE_HITS) hp -= drop(t, f, 0.13);
  hp += 0.39 * easeInOut(prog(t, EV.regenStart, EV.regenEnd)); // body magic heals it all back
  for (const c of CLASH) if (c.by === 'm') hp -= drop(t, c.t, 0.1);
  hp -= drop(t, EV.impact, 0.6, 0.5);
  return Math.max(0, hp);
};
export const magnaMana = (t: number) => lerp(0.22, 0.62, easeInOut(prog(t, EV.equalize - 0.3, EV.equalize + 0.5)));
export const danteMana = (t: number) => lerp(1, 0.62, easeInOut(prog(t, EV.equalize - 0.3, EV.equalize + 0.5)));
