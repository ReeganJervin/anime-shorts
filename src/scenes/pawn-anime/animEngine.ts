import { easeInOut, easeOut, ramp } from './paint';

// ============================================================================
// PAWN SHOP ANIMATION ENGINE V2
// Procedural character rig poses, reusable action library, anticipation &
// follow-through curves, secondary motion lag, and smooth state blending.
// ============================================================================

export type CharacterId = 'jack' | 'owner';

export type ActionName =
  | 'idle'
  | 'talk'
  | 'walk'
  | 'place-item-on-counter'
  | 'inspect-item'
  | 'point'
  | 'negotiate'
  | 'surprised'
  | 'hand-over-money';

export type HandShape = 'rest' | 'fist' | 'open' | 'point' | 'hold' | 'offer';
export type ArmProp = 'none' | 'cloth' | 'berry-bag';

export type ArmPose = {
  /** upper-arm angle in degrees (0 = resting down at side, + = raised forward toward counter) */
  shoulder: number;
  /** forearm bend in degrees (+ = bent upward/inward) */
  elbow: number;
  /** wrist angle in degrees */
  wrist: number;
  hand: HandShape;
  prop?: ArmProp;
  /** 0..1 whether the arm layer is visibly raised into the bust frame */
  visible: number;
};

export type FacePose = {
  lookX: number;
  lookY: number;
  brow: number;
  narrow: number;
  shock: number;
  smirk: number;
  glint: number;
  reflect: number;
  sweat: number;
  reveal: number;
};

export type CharacterRigPose = {
  torsoLean: number;
  torsoLift: number;
  torsoTwist: number;
  shoulderL: number;
  shoulderR: number;
  headTilt: number;
  headNod: number;
  /** lagged follow-through value (-1..1) for scarves, hair tails, coat hems */
  secondarySway: number;
  armNear: ArmPose;
  armFar: ArmPose;
  face: FacePose;
  walkPhase: number;
  walking: boolean;
};

export type AnimateCharacterOpts = {
  character: CharacterId;
  action: ActionName;
  /** current frame (on the same clock as startFrame, e.g. shot frame `f` or video frame) */
  frame: number;
  startFrame?: number;
  duration?: number;
  intensity?: number;
  /** smooth entry/exit blend in frames (default 8) */
  transitionFrames?: number;
  /** 0..1 speech activity from lip-sync, used by `talk` to pulse head & hand emphasis */
  speech?: number;
  /** optional overrides applied after blending */
  face?: Partial<FacePose>;
};

export type ActionClip = {
  action: ActionName;
  startFrame: number;
  duration: number;
  intensity?: number;
  transitionFrames?: number;
  face?: Partial<FacePose>;
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const restingPose = (character: CharacterId): CharacterRigPose => ({
  torsoLean: 0,
  torsoLift: 0,
  torsoTwist: 0,
  shoulderL: 0,
  shoulderR: 0,
  headTilt: 0,
  headNod: 0,
  secondarySway: 0,
  armNear: { shoulder: 0, elbow: 12, wrist: 0, hand: 'rest', prop: 'none', visible: 0 },
  armFar: { shoulder: 0, elbow: 8, wrist: 0, hand: 'rest', prop: 'none', visible: 0 },
  face: {
    lookX: character === 'owner' ? -0.55 : 0.45,
    lookY: 0.05,
    brow: 0,
    narrow: character === 'owner' ? 0.15 : 0,
    shock: 0,
    smirk: 0,
    glint: 1,
    reflect: 0,
    sweat: 0,
    reveal: 0,
  },
  walkPhase: 0,
  walking: false,
});

const blendArm = (a: ArmPose, b: ArmPose, k: number): ArmPose => ({
  shoulder: lerp(a.shoulder, b.shoulder, k),
  elbow: lerp(a.elbow, b.elbow, k),
  wrist: lerp(a.wrist, b.wrist, k),
  hand: k >= 0.5 ? b.hand : a.hand,
  prop: k >= 0.35 ? b.prop ?? 'none' : a.prop ?? 'none',
  visible: lerp(a.visible, b.visible, k),
});

export const blendPoses = (a: CharacterRigPose, b: CharacterRigPose, k: number): CharacterRigPose => {
  const t = Math.max(0, Math.min(1, k));
  return {
    torsoLean: lerp(a.torsoLean, b.torsoLean, t),
    torsoLift: lerp(a.torsoLift, b.torsoLift, t),
    torsoTwist: lerp(a.torsoTwist, b.torsoTwist, t),
    shoulderL: lerp(a.shoulderL, b.shoulderL, t),
    shoulderR: lerp(a.shoulderR, b.shoulderR, t),
    headTilt: lerp(a.headTilt, b.headTilt, t),
    headNod: lerp(a.headNod, b.headNod, t),
    secondarySway: lerp(a.secondarySway, b.secondarySway, t),
    armNear: blendArm(a.armNear, b.armNear, t),
    armFar: blendArm(a.armFar, b.armFar, t),
    face: {
      lookX: lerp(a.face.lookX, b.face.lookX, t),
      lookY: lerp(a.face.lookY, b.face.lookY, t),
      brow: lerp(a.face.brow, b.face.brow, t),
      narrow: lerp(a.face.narrow, b.face.narrow, t),
      shock: lerp(a.face.shock, b.face.shock, t),
      smirk: lerp(a.face.smirk, b.face.smirk, t),
      glint: lerp(a.face.glint, b.face.glint, t),
      reflect: lerp(a.face.reflect, b.face.reflect, t),
      sweat: lerp(a.face.sweat, b.face.sweat, t),
      reveal: lerp(a.face.reveal, b.face.reveal, t),
    },
    walkPhase: t >= 0.5 ? b.walkPhase : a.walkPhase,
    walking: t >= 0.5 ? b.walking : a.walking,
  };
};

/** Evaluates a raw procedural pose for a specific action at local frame `lf` over `dur`. */
const evalAction = (
  character: CharacterId,
  action: ActionName,
  lf: number,
  dur: number,
  intensity: number,
  speech: number,
): CharacterRigPose => {
  const p = restingPose(character);
  const u = Math.max(0, Math.min(1, lf / Math.max(1, dur)));
  const breath = Math.sin(lf / 26) * 0.5 + 0.5;
  const lagBreath = Math.sin((lf - 5) / 26) * 0.5 + 0.5;

  switch (action) {
    case 'idle': {
      p.torsoLift = breath * 0.35 * intensity;
      p.shoulderL = breath * 0.3 * intensity;
      p.shoulderR = breath * 0.3 * intensity;
      p.torsoLean = Math.sin(lf / 52) * 0.05 * intensity;
      p.headTilt = Math.sin(lf / 64) * 1.2 * intensity;
      p.secondarySway = (lagBreath - 0.5) * 0.35 * intensity;
      return p;
    }

    case 'talk': {
      const pulse = Math.sin(lf / 7) * 0.5 + 0.5;
      const talkDrive = 0.35 + speech * 0.65;
      p.torsoLift = breath * 0.35 + speech * 0.15;
      p.torsoLean = (0.12 + pulse * 0.12 * talkDrive) * intensity;
      p.headNod = (-0.15 + Math.sin(lf / 8) * 0.25 * talkDrive) * intensity;
      p.headTilt = Math.sin(lf / 19) * 2.2 * intensity;
      p.shoulderL = breath * 0.25 + speech * 0.2;
      p.shoulderR = p.shoulderL;
      p.secondarySway = Math.sin((lf - 5) / 10) * 0.45 * talkDrive * intensity;
      p.armNear = {
        shoulder: (26 + Math.sin(lf / 9) * 8 * talkDrive) * intensity,
        elbow: (46 + Math.cos(lf / 9) * 10 * talkDrive) * intensity,
        wrist: Math.sin(lf / 7) * 8 * intensity,
        hand: 'open',
        prop: 'none',
        visible: 0.9 * intensity,
      };
      return p;
    }

    case 'walk': {
      const cyc = lf / 22;
      const ph = cyc * Math.PI * 2;
      p.walkPhase = cyc;
      p.walking = true;
      p.torsoLift = Math.abs(Math.sin(ph)) * 0.45 * intensity;
      p.torsoLean = 0.2 * intensity;
      p.torsoTwist = Math.sin(ph) * 4 * intensity;
      p.secondarySway = Math.sin(ph - 0.6) * 0.85 * intensity;
      return p;
    }

    case 'place-item-on-counter': {
      // 0..0.20 anticipation (lean back & lift), 0.20..0.52 reach forward & set down,
      // 0.52..0.70 fingers release, 0.70..1.0 follow-through return to rest
      const antic = ramp(u, 0, 0.2, easeOut);
      const reach = ramp(u, 0.2, 0.52, easeInOut);
      const release = ramp(u, 0.5, 0.68, easeOut);
      const ret = ramp(u, 0.7, 1.0, easeInOut);
      const lean = (-0.18 * antic + 0.72 * reach - 0.54 * ret) * intensity;
      const armReach = (reach - ret * 0.85) * intensity;
      p.torsoLean = lean;
      p.torsoLift = (0.25 * antic - 0.35 * reach + 0.2 * ret) * intensity;
      p.headNod = (0.35 * reach - 0.25 * ret) * intensity;
      p.headTilt = (-3 * reach + 2 * ret) * intensity;
      p.secondarySway = Math.sin(u * Math.PI * 2 - 0.5) * 0.65 * intensity;
      p.armNear = {
        shoulder: -14 * antic + 78 * armReach,
        elbow: 48 * antic + 22 * armReach,
        wrist: -12 * reach + 10 * release,
        hand: release > 0.45 ? 'open' : 'hold',
        prop: 'none',
        visible: Math.min(1, reach * 1.4) * (1 - ret * 0.6),
      };
      p.face.lookY = 0.55 * reach;
      return p;
    }

    case 'inspect-item': {
      const inK = ramp(u, 0, 0.35, easeOut);
      const settle = Math.sin(lf / 22) * 0.08;
      p.torsoLean = (0.48 * inK + settle) * intensity;
      p.torsoLift = breath * 0.22;
      p.headNod = (0.42 * inK) * intensity;
      p.headTilt = (-4.5 * inK + Math.sin(lf / 28) * 1.5) * intensity;
      p.secondarySway = Math.sin((lf - 6) / 22) * 0.35 * intensity;
      p.armNear = {
        shoulder: (36 * inK + Math.sin(lf / 18) * 4) * intensity,
        elbow: (62 * inK) * intensity,
        wrist: -8 * inK,
        hand: 'hold',
        prop: character === 'owner' && u < 0.35 ? 'cloth' : 'none',
        visible: inK * 0.95,
      };
      p.face.lookX = character === 'owner' ? -0.55 : 0.45;
      p.face.lookY = 0.55 * inK;
      p.face.narrow = (character === 'owner' ? 0.38 : 0.15) * inK;
      return p;
    }

    case 'point': {
      // anticipation pull-back -> sharp extension -> slight settle
      const antic = ramp(u, 0, 0.18, easeOut);
      const thrust = ramp(u, 0.18, 0.42, easeOut);
      const recoil = ramp(u, 0.42, 0.65, easeInOut);
      const ext = (thrust - 0.12 * recoil) * intensity;
      p.torsoLean = (-0.15 * antic + 0.52 * ext) * intensity;
      p.torsoTwist = (-6 * antic + 10 * ext) * intensity;
      p.headNod = (-0.15 * thrust) * intensity;
      p.headTilt = (3 * ext) * intensity;
      p.secondarySway = (-0.5 * antic + 0.75 * thrust - 0.3 * recoil) * intensity;
      p.armNear = {
        shoulder: -12 * antic + 84 * ext,
        elbow: 44 * antic + 8 * ext,
        wrist: 4 * ext,
        hand: thrust > 0.3 ? 'point' : 'fist',
        prop: 'none',
        visible: Math.min(1, thrust * 1.6),
      };
      p.face.brow = -0.55 * ext;
      p.face.glint = 1 + 0.3 * ext;
      return p;
    }

    case 'negotiate': {
      const sway = Math.sin(lf / 16);
      const inK = ramp(u, 0, 0.25, easeOut);
      p.torsoLean = (0.18 * inK + sway * 0.1) * intensity;
      p.torsoLift = breath * 0.3;
      p.headTilt = (-3.5 * inK + sway * 2.5) * intensity;
      p.headNod = (0.12 + Math.cos(lf / 14) * 0.15) * intensity;
      p.secondarySway = Math.sin((lf - 5) / 16) * 0.4 * intensity;
      p.armNear = {
        shoulder: (34 + sway * 10) * inK * intensity,
        elbow: (54 - sway * 12) * inK * intensity,
        wrist: sway * 10 * intensity,
        hand: 'open',
        prop: 'none',
        visible: inK * 0.95,
      };
      p.face.narrow = 0.35 * inK;
      p.face.brow = -0.35 * inK;
      p.face.smirk = character === 'jack' ? 0.35 * inK : 0;
      return p;
    }

    case 'surprised': {
      // micro-dip anticipation -> sudden recoil back & shoulders spike -> settle
      const spike = ramp(u, 0.05, 0.26, easeOut);
      const settle = ramp(u, 0.26, 0.9, easeInOut);
      const jolt = spike * (1 - settle * 0.45) * intensity;
      p.torsoLean = -0.34 * jolt;
      p.torsoLift = 0.75 * jolt;
      p.shoulderL = 0.9 * jolt;
      p.shoulderR = 0.9 * jolt;
      p.headNod = -0.45 * jolt;
      p.headTilt = (character === 'owner' ? 5 : -4) * jolt;
      p.secondarySway = -0.95 * ramp(u, 0.12, 0.45, easeOut) * (1 - settle * 0.55) * intensity;
      p.armNear = {
        shoulder: 28 * jolt,
        elbow: 68 * jolt,
        wrist: 12 * jolt,
        hand: 'open',
        prop: 'none',
        visible: jolt * 0.85,
      };
      p.face.shock = 0.78 * jolt;
      p.face.brow = 0.72 * jolt;
      p.face.narrow = 0;
      p.face.glint = 1 + 0.35 * jolt;
      return p;
    }

    case 'hand-over-money': {
      const extend = ramp(u, 0.1, 0.48, easeOut);
      const retract = ramp(u, 0.72, 1.0, easeInOut);
      const reach = (extend - retract * 0.7) * intensity;
      p.torsoLean = 0.46 * reach;
      p.torsoLift = breath * 0.2 - 0.15 * reach;
      p.headNod = 0.2 * reach;
      p.headTilt = -2 * reach;
      p.secondarySway = (extend - retract) * 0.45 * intensity;
      p.armNear = {
        shoulder: 72 * reach,
        elbow: 24 * reach,
        wrist: -6 * reach,
        hand: 'offer',
        prop: 'berry-bag',
        visible: Math.min(1, extend * 1.5) * (1 - retract * 0.8),
      };
      p.face.lookY = 0.25 * reach;
      return p;
    }
  }
};

/**
 * Procedural animation driver for a single character action.
 * Handles smooth entry/exit blending, weight, anticipation, follow-through, and secondary lag.
 */
export const animateCharacter = ({
  character,
  action,
  frame,
  startFrame = 0,
  duration = 60,
  intensity = 1,
  transitionFrames = 8,
  speech = 0,
  face,
}: AnimateCharacterOpts): CharacterRigPose => {
  const rest = restingPose(character);
  const lf = frame - startFrame;
  if (lf < 0) return rest;
  const target = evalAction(character, action, lf, duration, intensity, speech);
  const tr = Math.max(1, transitionFrames);
  const inBlend = ramp(lf, 0, tr, easeInOut);
  const outBlend = duration > tr * 2 ? 1 - ramp(lf, duration - tr, duration, easeInOut) : 1;
  const blend = action === 'idle' || action === 'talk' || action === 'walk' ? inBlend : Math.min(inBlend, outBlend);
  const posed = blendPoses(rest, target, blend);
  if (face) {
    posed.face = { ...posed.face, ...face };
  }
  return posed;
};

/**
 * Composes multiple sequential or overlapping action clips for a character,
 * smoothly blending states so poses never snap between beats.
 */
export const composeCharacterActions = (
  character: CharacterId,
  frame: number,
  clips: ActionClip[],
  speech = 0,
): CharacterRigPose => {
  let acc = animateCharacter({ character, action: 'idle', frame, duration: 9999, intensity: 0.7 });
  for (const c of clips) {
    const lf = frame - c.startFrame;
    if (lf < 0 || lf > c.duration + (c.transitionFrames ?? 8)) continue;
    const tr = Math.max(1, c.transitionFrames ?? 8);
    const inW = ramp(lf, 0, tr, easeInOut);
    const outW = lf > c.duration ? 1 - ramp(lf, c.duration, c.duration + tr, easeInOut) : 1;
    const w = Math.min(inW, outW);
    const evaluated = evalAction(character, c.action, Math.min(lf, c.duration), c.duration, c.intensity ?? 1, speech);
    if (c.face) evaluated.face = { ...evaluated.face, ...c.face };
    acc = blendPoses(acc, evaluated, w);
  }
  return acc;
};
