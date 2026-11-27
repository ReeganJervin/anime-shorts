// Deterministic timing, easing, seeded randomness, and shot markers for HxH Morel vs Gon (V2 Upgrade).

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION_SEC = 44.5;
export const DURATION_FRAMES = Math.round(DURATION_SEC * FPS); // 1335 frames

export const f = (sec: number) => Math.round(sec * FPS);

// Shot / Scene boundaries (in seconds)
export const T = {
  // SC01 — Establishing wide confrontation
  sc01Start: 0.0,
  sc01End: 5.2,

  // SC02 — Morel's calm challenge (medium hero shot)
  sc02Start: 5.2,
  sc02End: 10.0,
  morelLineAt: 5.8,
  morelLineDur: 3.5,

  // SC03 — Gon prepares Jajanken (Pose 1 -> Pose 2 -> Pose 3)
  sc03Start: 10.0,
  pose1End: 12.2,     // Pose 1: standing focused
  pose2End: 14.6,     // Pose 2: lowers body, white-knuckle fist clench
  sc03End: 17.5,      // Pose 3: tensed shoulders & Jajanken wrist-cup stance

  // SC04 — Power escalation (Pose 4 -> Morel reaction -> Pose 5 -> Pose 6)
  sc04Start: 17.5,
  pose4End: 20.5,     // Pose 4: aggressive expression & surging Nen
  morelReactEnd: 22.5, // Morel calm contrast reaction amidst golden wind
  pose5End: 24.5,     // Pose 5: fully committed deep crouch, blinding Nen & ground cracks
  sc04End: 26.0,      // Pose 6: tight extreme low-angle face + blazing fist brink

  // SC05 — Killua realizes the danger (live animated eyes inside painted close-up)
  sc05Start: 26.0,
  killuaShiftAt: 26.7,
  killuaRealizeAt: 27.4,
  killuaPauseAt: 29.4,
  sc05End: 30.5,

  // SC06 — The interruption (Lunge -> Dash -> Wrist Grab Contact -> Reaction cuts)
  sc06Start: 30.5,
  gonLungeEnd: 30.82,
  dashStart: 30.82,
  impactAt: 31.06,     // exact wrist-grab contact frame (frame 932)
  wristGrabEnd: 32.3,
  killuaReactEnd: 33.6,
  sc06End: 35.0,

  // SC07 — Aftermath (Gon stunned -> Morel observing -> Quiet wide pullback)
  sc07Start: 35.0,
  afterGonEnd: 37.8,
  afterMorelEnd: 40.6,
  sc07End: 44.5,
} as const;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const prog = (t: number, a: number, b: number) => clamp01((t - a) / Math.max(1e-6, b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeInOutCubic = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeInQuad = (x: number) => clamp01(x) * clamp01(x);
export const easeOutBack = (x: number) => {
  const t = clamp01(x) - 1;
  return 1 + 2.70158 * t * t * t + 1.70158 * t * t;
};

/** Deterministic hash -> [0, 1) */
export const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
