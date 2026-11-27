import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { SFX_FONT } from '../../widgets/theme';
import {
  Cracks,
  Defs,
  DustBurst,
  ESCANOR_EYES,
  Embers,
  EscanorSilhouette,
  EstarossaBack,
  FocusLines,
  GiantBoot,
  Glint,
  GodRays,
  Ground,
  Sky,
  Sun,
} from './art';
import { DrawnImage, useDrawn, type DrawnName } from './drawn';
import { DURATION_FRAMES, FPS, H, T, W, clamp01, easeInCubic, easeInOutCubic, easeOutBack, easeOutCubic, hash, lerp, prog, shake } from './timeline';

export { DURATION_FRAMES, FPS, H, W };

// Escanor walks toward Estarossa: a silhouette-and-light test shot (no character art needed).
// S1 dawn approach · S2 giant footsteps · S3 tilt up to the sun behind his head · S4 Estarossa's eyes · S5 face to face, hit, title.

const Frame: React.FC<{ children: React.ReactNode; t: number; cam?: { x?: number; y?: number; r?: number; zoom?: number }; haze?: number }> = ({ children, t, cam = {}, haze = 1 }) => {
  const { x = 0, y = 0, r = 0, zoom = 1 } = cam;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <Defs t={t} haze={haze} />
      <rect width={W} height={H} fill="#000" />
      <g transform={`translate(${W / 2 + x} ${H / 2 + y}) rotate(${r}) scale(${zoom}) translate(${-W / 2} ${-H / 2})`}>{children}</g>
    </svg>
  );
};

/** place the Escanor drawing so his feet stand at (x, feetY) and his body is `height` tall */
const escanorAt = (x: number, feetY: number, height: number) => {
  const s = height / 1000;
  return { s, transform: `translate(${x - 300 * s} ${feetY - 1000 * s}) scale(${s})` };
};

// ---------- S1: a tiny silhouette walks out of the rising sun ----------
const Shot1: React.FC<{ t: number }> = ({ t }) => {
  const k = prog(t, T.s1, T.s2a);
  const horizon = 1180;
  const sunY = lerp(1080, 985, easeOutCubic(k));
  const cam = shake(t, T.farSteps.map((at) => ({ at, amp: 5, decay: 7 })));
  const height = lerp(120, 360, k * 0.55 + easeInCubic(k) * 0.45);
  const feetY = lerp(horizon + 8, horizon + 110, k);
  const walk = (t - T.farSteps[0]) * Math.PI + Math.PI / 2;
  const bob = Math.abs(Math.cos(walk)) * height * 0.012;
  const { transform } = escanorAt(540, feetY - bob, height);
  return (
    <Frame t={t} cam={{ ...cam, zoom: lerp(1, 1.1, easeInOutCubic(k)) }}>
      <g filter="url(#ew-haze)">
        <Sky />
        <GodRays cx={540} cy={sunY} len={1500} t={t} power={0.8} />
        <Sun cx={540} cy={sunY} r={190} />
        <Ground horizon={horizon} />
        <g transform={transform}>
          <EscanorSilhouette t={t} walk={walk} />
        </g>
      </g>
      {/* light wrap: the sun eating into the silhouette's edges */}
      <circle cx={540} cy={sunY} r={520} fill="url(#ew-bloom)" opacity={0.35} style={{ mixBlendMode: 'screen' }} />
      <Embers t={t} count={36} y0={500} y1={1900} power={0.8} />
      <rect width={W} height={H} fill="#000" opacity={1 - easeOutCubic(prog(t, 0, 1.1))} />
    </Frame>
  );
};

// ---------- S2: ground level, a giant boot slams down ----------
const Shot2: React.FC<{ t: number; stepAt: number; mirror?: boolean; seed: number; from: number }> = ({ t, stepAt, mirror = false, seed, from }) => {
  const horizon = 1430;
  const contact = { x: 540, y: 1640 };
  const fall = easeInCubic(prog(t, stepAt - 0.34, stepAt));
  const drop = lerp(-1900, 0, fall);
  const after = t - stepAt;
  const sq = after > 0 ? 1 - 0.03 * Math.exp(-after * 14) : 1;
  const punch = after > 0 ? 0.07 * Math.exp(-after * 7) : 0;
  const cam = shake(t, [{ at: stepAt, amp: 42, decay: 5 }]);
  const drift = lerp(1.04, 1.0, easeOutCubic(prog(t, from, from + 1.6)));
  const shadow = clamp01(prog(t, stepAt - 0.7, stepAt));
  const flash = after > 0 ? Math.exp(-after * 18) * 0.35 : 0;
  return (
    <Frame t={t} cam={{ ...cam, zoom: drift + punch }}>
      <g transform={mirror ? `translate(${W} 0) scale(-1 1)` : undefined}>
        <g filter="url(#ew-haze)">
          <Sky />
          <GodRays cx={690} cy={1370} len={1500} t={t} power={1.1} />
          <Sun cx={690} cy={1370} r={170} />
          <Ground horizon={horizon} />
        </g>
        {/* the leg's shadow growing on the ground before it lands */}
        <ellipse cx={contact.x - 40} cy={contact.y + 10} rx={lerp(140, 300, shadow)} ry={lerp(30, 60, shadow)} fill="#000" opacity={0.65 * shadow} filter="url(#ew-blur-20)" />
        <Cracks x={contact.x} y={contact.y} k={easeOutCubic(prog(t, stepAt, stepAt + 0.28))} seed={seed} reach={620} />
        <g transform={`translate(${contact.x + 40} ${contact.y + drop}) scale(${1 / sq} ${sq})`}>
          <GiantBoot t={t} />
        </g>
        <DustBurst x={contact.x} y={contact.y} age={after} seed={seed} scale={1.45} />
        <Embers t={t} count={30} y0={700} y1={1900} power={0.7} seed={seed} />
      </g>
      <rect width={W} height={H} fill="#ffe2b0" opacity={flash} style={{ mixBlendMode: 'screen' }} />
    </Frame>
  );
};

// ---------- S3: tilt up the towering silhouette to the sun behind his head ----------
const Shot3: React.FC<{ t: number }> = ({ t }) => {
  const p = easeInOutCubic(prog(t, T.s3 + 0.15, T.tiltEnd));
  const camY = lerp(1720, 2420, p);
  const height = 2000;
  const { s, transform } = escanorAt(540, camY, height);
  const sunY = 640 + (camY - 2420) * 0.6;
  const horizonY = 1500 + (camY - 1720) * 0.5;
  const stepBob = t > T.stepC ? 14 * Math.exp(-(t - T.stepC) * 6) : 0;
  const cam = shake(t, [{ at: T.stepC, amp: 26, decay: 5 }]);
  const glintK = t < T.glint ? 0 : easeOutBack(prog(t, T.glint, T.glint + 0.16)) * lerp(1, 0.55, prog(t, T.glint + 0.16, T.s4));
  const eyes = ESCANOR_EYES.map((e) => ({ x: 540 + (e.x - 300) * s, y: camY + (e.y - 1000) * s + stepBob }));
  return (
    <Frame t={t} cam={{ ...cam, zoom: 1 + 0.03 * p }}>
      <g filter="url(#ew-haze)">
        <Sky />
        <GodRays cx={540} cy={sunY} len={1900} t={t} power={0.9 + 0.6 * p} count={26} />
        <Sun cx={540} cy={sunY} r={300} power={0.8 + 0.3 * p} />
        <Ground horizon={horizonY} rocks={false} />
        <g transform={`translate(0 ${stepBob}) ${transform}`}>
          <EscanorSilhouette t={t} walk={0.4} />
        </g>
      </g>
      <circle cx={540} cy={sunY} r={760} fill="url(#ew-bloom)" opacity={0.28 + 0.15 * p} style={{ mixBlendMode: 'screen' }} />
      <Embers t={t} count={44} power={0.9} seed={3} />
      {eyes.map((e, i) => (
        <Glint key={i} x={e.x} y={e.y} size={70} k={glintK} />
      ))}
    </Frame>
  );
};

// ---------- S4: Estarossa's eyes, lit by one strip of sunlight ----------
const Eye: React.FC<{ cx: number; cy: number; flip?: boolean; shock: number; jitter: { x: number; y: number } }> = ({ cx, cy, flip, shock, jitter }) => {
  const id = flip ? 'r' : 'l';
  const iris = lerp(78, 46, shock);
  const pupil = lerp(30, 7, shock);
  const open = lerp(0.82, 1.12, shock);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${flip ? -1 : 1} ${open})`}>
      <defs>
        <clipPath id={`ew-eye-${id}`}>
          <path d="M -170 16 Q -70 -112 162 -48 Q 130 72 -170 16 Z" />
        </clipPath>
        <radialGradient id={`ew-iris-${id}`} cx="0.5" cy="0.35" r="0.65">
          <stop offset="0" stopColor="#a9a6bd" />
          <stop offset="0.5" stopColor="#4a4760" />
          <stop offset="1" stopColor="#0d0c14" />
        </radialGradient>
      </defs>
      <path d="M -170 16 Q -70 -112 162 -48 Q 130 72 -170 16 Z" fill="#f7e4cf" />
      <g clipPath={`url(#ew-eye-${id})`}>
        {/* upper-lid shadow on the eyeball */}
        <path d="M -180 -40 Q 0 0 180 -70 L 180 -130 L -180 -130 Z" fill="#8c4a35" opacity={0.55} />
        <g transform={`translate(${jitter.x} ${jitter.y - 6})`}>
          <circle r={iris} fill={`url(#ew-iris-${id})`} />
          <circle r={iris} fill="none" stroke="#07070b" strokeWidth={5} />
          <circle r={pupil} fill="#030305" />
          <circle cx={-iris * 0.35} cy={-iris * 0.45} r={iris * 0.2} fill="#ffffff" />
          <circle cx={iris * 0.28} cy={-iris * 0.3} r={iris * 0.11} fill="#ffcf7a" />
        </g>
      </g>
      <path d="M -178 20 Q -72 -126 164 -54 L 188 -76 Q 124 -52 170 -42 Q -70 -104 -164 30 Z" fill="#070505" />
      <path d="M -150 30 Q 0 66 150 0" stroke="#2a110c" strokeWidth={4} fill="none" />
      {/* tension lines under the eye */}
      <g opacity={shock} stroke="#2a110c" strokeWidth={3} strokeLinecap="round">
        <path d="M -90 70 L -76 92" />
        <path d="M -50 76 L -40 98" />
        <path d="M -10 78 L -4 100" />
      </g>
    </g>
  );
};

/** S4 from whole eye-strip pictures: calm eyes, then a hard cut to the shocked eyes with a punch-in and tremble */
const StripShot4: React.FC<{ t: number; drawn: Map<string, string> }> = ({ t, drawn }) => {
  const shocked = t >= T.shock;
  const after = t - T.shock;
  const tremble = shocked ? { x: Math.sin(t * 71) * 3.5, y: Math.cos(t * 59) * 2.5 } : { x: 0, y: 0 };
  const cam = shake(t, [{ at: T.shock, amp: 16, decay: 4 }]);
  const punch = shocked ? 0.08 * Math.exp(-after * 6) : 0;
  const zoom = lerp(1.0, 1.12, easeInOutCubic(prog(t, T.s4, T.s5))) + punch;
  const lines = shocked ? 0.85 * Math.exp(-after * 1.4) + 0.3 : 0;
  const sweatK = prog(t, T.sweat, T.sweat + 1.4);
  const bandOpen = easeOutCubic(prog(t, T.s4, T.s4 + 0.45));
  const calm = drawn.get('estarossa-eyes-calm');
  const shock = drawn.get('estarossa-eyes-shock')!;
  const bangs = drawn.get('estarossa-bangs');
  const flash = shocked ? Math.exp(-after * 22) * 0.5 : 0;
  return (
    <Frame t={t} cam={{ ...cam, zoom }} haze={0}>
      <defs>
        <linearGradient id="ew-strip-grade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#140907" />
          <stop offset="0.28" stopColor="#7a3d26" />
          <stop offset="0.45" stopColor="#ffe2c2" />
          <stop offset="0.6" stopColor="#ffd9b0" />
          <stop offset="0.8" stopColor="#6e3220" />
          <stop offset="1" stopColor="#120605" />
        </linearGradient>
        <clipPath id="ew-strip-band">
          <rect x={-200} y={lerp(1000, 790, bandOpen)} width={W + 400} height={lerp(0, 420, bandOpen)} />
        </clipPath>
      </defs>
      <g clipPath="url(#ew-strip-band)">
        <g transform={`translate(${tremble.x} ${tremble.y})`}>
          {shocked || !calm ? <DrawnImage name="estarossa-eyes-shock" url={shock} /> : <DrawnImage name="estarossa-eyes-calm" url={calm} />}
          {bangs && <DrawnImage name="estarossa-bangs" url={bangs} />}
        </g>
        {/* sunlight across the eyes, shadow above and below */}
        <rect x={-200} y={790} width={W + 400} height={420} fill="url(#ew-strip-grade)" style={{ mixBlendMode: 'multiply' }} />
        <rect x={-200} y={790} width={W + 400} height={420} fill="#ff9a40" opacity={0.1} style={{ mixBlendMode: 'screen' }} />
        {sweatK > 0 && (
          <g transform={`translate(${lerp(930, 950, sweatK)} ${lerp(830, 1150, easeInCubic(sweatK))}) scale(${lerp(0.5, 0.85, Math.min(1, sweatK * 3))})`}>
            <path d="M 0 -46 Q 26 -6 22 14 Q 16 36 0 36 Q -16 36 -22 14 Q -26 -6 0 -46 Z" fill="#ffe3c4" opacity={0.85} />
            <path d="M 0 -46 Q 26 -6 22 14 Q 16 36 0 36 Q -16 36 -22 14 Q -26 -6 0 -46 Z" fill="none" stroke="#3a1a10" strokeWidth={3} />
            <ellipse cx={-7} cy={6} rx={5} ry={10} fill="#fff" />
          </g>
        )}
        <FocusLines cx={540} cy={1000} k={lines} seed={7} color="#000" />
        <rect x={-200} y={790} width={W + 400} height={420} fill="#fff" opacity={flash} />
      </g>
    </Frame>
  );
};

/** S4 from your drawing: the code adds the light strip, the pupil shrink, the tremble, the brows, the sweat and the lines */
const DrawnShot4: React.FC<{ t: number; drawn: Map<string, string> }> = ({ t, drawn }) => {
  const shock = easeOutCubic(prog(t, T.shock, T.shock + 0.1));
  const tremble = t > T.shock ? { x: Math.sin(t * 71) * 3, y: Math.cos(t * 59) * 2.4 } : { x: 0, y: 0 };
  const cam = shake(t, [{ at: T.shock, amp: 14, decay: 4 }]);
  const zoom = lerp(1.02, 1.16, easeInOutCubic(prog(t, T.s4, T.s5)));
  const lines = t < T.shock ? 0 : 0.85 * Math.exp(-(t - T.shock) * 1.4) + 0.3;
  const sweatK = prog(t, T.sweat, T.sweat + 1.4);
  const bandOpen = easeOutCubic(prog(t, T.s4, T.s4 + 0.5));
  const open = lerp(0.94, 1.07, shock);
  const layer = (name: DrawnName, extra?: { transform?: string; opacity?: number }) => {
    const url = drawn.get(name);
    return url ? <DrawnImage name={name} url={url} transform={extra?.transform} style={{ opacity: extra?.opacity ?? 1 }} /> : null;
  };
  const shockIris = drawn.has('estarossa-iris-shock');
  return (
    <Frame t={t} cam={{ ...cam, zoom }} haze={0}>
      <defs>
        <linearGradient id="ew-strip-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d0605" />
          <stop offset="0.33" stopColor="#3a1f18" />
          <stop offset="0.44" stopColor="#ffd6ae" />
          <stop offset="0.56" stopColor="#fff2e2" />
          <stop offset="0.66" stopColor="#cf8f66" />
          <stop offset="0.76" stopColor="#2a130d" />
          <stop offset="1" stopColor="#0a0404" />
        </linearGradient>
        <mask id="ew-whites-mask" style={{ maskType: 'alpha' }}>{layer('estarossa-whites')}</mask>
        <clipPath id="ew-band-d">
          <rect x={-100} y={lerp(1000, 520, bandOpen)} width={W + 200} height={lerp(0, 900, bandOpen)} />
        </clipPath>
      </defs>
      <g clipPath="url(#ew-band-d)">
        {layer('estarossa-face')}
        <g transform={`translate(0 1000) scale(1 ${open}) translate(0 -1000)`}>
          {layer('estarossa-whites')}
          <g mask="url(#ew-whites-mask)" transform={`translate(${tremble.x} ${tremble.y})`}>
            {layer('estarossa-iris', { opacity: shockIris ? 1 - shock : 1, transform: shockIris ? undefined : `translate(540 1000) scale(${lerp(1, 0.7, shock)}) translate(-540 -1000)` })}
            {shockIris && layer('estarossa-iris-shock', { opacity: shock })}
          </g>
          {layer('estarossa-lashes')}
        </g>
        {layer('estarossa-brows', { transform: `translate(0 ${-shock * 24})` })}
        {layer('estarossa-hair')}
        {/* the strip of sunlight across the eyes; everything above and below falls into shadow */}
        <rect x={-100} y={500} width={W + 200} height={940} fill="url(#ew-strip-light)" style={{ mixBlendMode: 'multiply' }} />
        <rect x={-100} y={500} width={W + 200} height={940} fill="#ff8a2e" opacity={0.08} style={{ mixBlendMode: 'screen' }} />
        {sweatK > 0 && (
          <g transform={`translate(${lerp(918, 944, sweatK)} ${lerp(860, 1110, easeInCubic(sweatK))}) scale(${lerp(0.6, 1, Math.min(1, sweatK * 3))})`}>
            <path d="M 0 -46 Q 26 -6 22 14 Q 16 36 0 36 Q -16 36 -22 14 Q -26 -6 0 -46 Z" fill="#ffd9b0" opacity={0.85} />
            <path d="M 0 -46 Q 26 -6 22 14 Q 16 36 0 36 Q -16 36 -22 14 Q -26 -6 0 -46 Z" fill="none" stroke="#3a1a10" strokeWidth={3} />
            <ellipse cx={-7} cy={6} rx={5} ry={10} fill="#fff" />
          </g>
        )}
        <FocusLines cx={540} cy={1000} k={lines} seed={7} color="#000" />
      </g>
    </Frame>
  );
};

const Shot4: React.FC<{ t: number }> = ({ t }) => {
  const shock = easeOutCubic(prog(t, T.shock, T.shock + 0.1));
  const tremble = t > T.shock ? { x: Math.sin(t * 71) * 3, y: Math.cos(t * 59) * 2.4 } : { x: 0, y: 0 };
  const cam = shake(t, [{ at: T.shock, amp: 14, decay: 4 }]);
  const zoom = lerp(1.02, 1.16, easeInOutCubic(prog(t, T.s4, T.s5)));
  const lines = t < T.shock ? 0 : 0.85 * Math.exp(-(t - T.shock) * 1.4) + 0.3;
  const sweatK = prog(t, T.sweat, T.sweat + 1.4);
  const flicker = 0.9 + 0.1 * Math.sin(t * 13) * Math.sin(t * 7.3);
  const browLift = shock * 26;
  const bandOpen = easeOutCubic(prog(t, T.s4, T.s4 + 0.5));
  const drawn = useDrawn();
  if (drawn.has('estarossa-eyes-shock')) return <StripShot4 t={t} drawn={drawn} />;
  if (drawn.has('estarossa-face')) return <DrawnShot4 t={t} drawn={drawn} />;
  return (
    <Frame t={t} cam={{ ...cam, zoom }} haze={0}>
      <defs>
        {/* the only light: a horizontal strip of sun across the eyes, everything else in deep shadow */}
        <linearGradient id="ew-strip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120706" />
          <stop offset="0.36" stopColor="#3d1a12" />
          <stop offset="0.45" stopColor="#d9895a" />
          <stop offset="0.55" stopColor="#f2b382" />
          <stop offset="0.64" stopColor="#c0683f" />
          <stop offset="0.74" stopColor="#2c120c" />
          <stop offset="1" stopColor="#0b0404" />
        </linearGradient>
        <linearGradient id="ew-strand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#07070a" />
          <stop offset="0.75" stopColor="#1b1c24" />
          <stop offset="1" stopColor="#9ea3b8" />
        </linearGradient>
        <clipPath id="ew-band">
          <rect x={-100} y={lerp(1000, 520, bandOpen)} width={W + 200} height={lerp(0, 900, bandOpen)} />
        </clipPath>
      </defs>
      <g clipPath="url(#ew-band)">
        <rect x={-100} y={500} width={W + 200} height={940} fill="url(#ew-strip)" opacity={flicker} />
        <path d={`M 140 ${872 - browLift} Q 300 ${820 - browLift * 1.4} 470 ${852 - browLift}`} stroke="#1c1012" strokeWidth={18} strokeLinecap="round" fill="none" />
        <path d={`M 940 ${872 - browLift} Q 780 ${820 - browLift * 1.4} 610 ${852 - browLift}`} stroke="#1c1012" strokeWidth={18} strokeLinecap="round" fill="none" />
        <Eye cx={305} cy={1000} shock={shock} jitter={tremble} />
        <Eye cx={775} cy={1000} flip shock={shock} jitter={{ x: -tremble.x, y: tremble.y }} />
        {/* dark bangs, only their tips catching the light */}
        {Array.from({ length: 13 }, (_, i) => {
          const x = -40 + i * 92 + hash(i) * 30;
          const len = 230 + hash(i + 9) * 150 + (i % 3 === 1 ? 80 : 0);
          const bend = (hash(i + 3) - 0.5) * 80;
          const avoidEyes = Math.abs(x - 305) < 90 || Math.abs(x - 775) < 90 ? -90 : 0;
          return <path key={i} d={`M ${x - 80} 520 Q ${x + bend} ${560 + (len + avoidEyes) * 0.6} ${x + bend * 1.4} ${560 + len + avoidEyes} Q ${x + 40 + bend} ${560 + len * 0.5} ${x + 82} 520 Z`} fill="url(#ew-strand)" />;
        })}
        {sweatK > 0 && (
          <g transform={`translate(${lerp(918, 944, sweatK)} ${lerp(860, 1110, easeInCubic(sweatK))}) scale(${lerp(0.6, 1, Math.min(1, sweatK * 3))})`}>
            <path d="M 0 -46 Q 26 -6 22 14 Q 16 36 0 36 Q -16 36 -22 14 Q -26 -6 0 -46 Z" fill="#ffd9b0" opacity={0.85} />
            <path d="M 0 -46 Q 26 -6 22 14 Q 16 36 0 36 Q -16 36 -22 14 Q -26 -6 0 -46 Z" fill="none" stroke="#3a1a10" strokeWidth={3} />
            <ellipse cx={-7} cy={6} rx={5} ry={10} fill="#fff" />
          </g>
        )}
        <FocusLines cx={540} cy={1000} k={lines} seed={7} color="#000" />
      </g>
    </Frame>
  );
};

// ---------- S5: face to face, silence, the hit ----------
const Shot5: React.FC<{ t: number }> = ({ t }) => {
  const build = easeInCubic(prog(t, T.s5, T.hit));
  const jitter = build * 7;
  const cam = { x: Math.sin(t * 61) * jitter, y: Math.cos(t * 47) * jitter, r: Math.sin(t * 23) * build * 0.25, zoom: lerp(1, 1.12, easeInOutCubic(prog(t, T.s5, T.hit))) };
  const { s, transform } = escanorAt(610, 1560, 1050);
  const eyes = ESCANOR_EYES.map((e) => ({ x: 610 + (e.x - 300) * s, y: 1560 + (e.y - 1000) * s }));
  const glow = 0.35 + 0.65 * prog(t, T.hit - 0.5, T.hit);
  return (
    <Frame t={t} cam={cam} haze={1 + build}>
      <g filter="url(#ew-haze)">
        <Sky />
        <GodRays cx={600} cy={600} len={1700} t={t * (1 + build * 3)} power={1 + build * 1.4} count={28} />
        <Sun cx={600} cy={600} r={300 * (1 + build * 0.25)} power={1 + build * 0.4} />
        <Ground horizon={1360} />
        <g transform={transform}>
          <EscanorSilhouette t={t} walk={0.2} />
        </g>
      </g>
      <circle cx={600} cy={600} r={820} fill="url(#ew-bloom)" opacity={0.3 + 0.3 * build} style={{ mixBlendMode: 'screen' }} />
      {eyes.map((e, i) => (
        <Glint key={i} x={e.x} y={e.y} size={44} k={glow} />
      ))}
      <Embers t={t} count={50 + Math.round(build * 40)} power={0.9 + build} seed={5} />
      <g transform="translate(-90 1190) scale(1.15)" filter="url(#ew-soft)">
        <EstarossaBack t={t} />
      </g>
      <rect width={W} height={H} fill="#fff" opacity={t >= T.hit ? 1 : 0} />
    </Frame>
  );
};

// ---------- the title on black ----------
const Title: React.FC<{ t: number }> = ({ t }) => {
  const k = easeOutCubic(prog(t, T.title, T.title + 0.6));
  const out = prog(t, T.end - 0.45, T.end);
  const cam = shake(t, [{ at: T.title, amp: 16, decay: 6 }]);
  return (
    <AbsoluteFill style={{ background: '#000', alignItems: 'center', justifyContent: 'center', opacity: 1 - out }}>
      <div style={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(${lerp(1.3, 1, k)})`, textAlign: 'center' }}>
        <div
          style={{
            fontFamily: SFX_FONT, fontSize: 230, letterSpacing: 20, lineHeight: 1,
            background: 'linear-gradient(180deg, #fff6d8 0%, #ffd27a 45%, #ff8a2e 100%)', WebkitBackgroundClip: 'text', color: 'transparent',
            filter: 'drop-shadow(0 0 30px rgba(255,160,60,0.75)) drop-shadow(0 0 80px rgba(255,110,30,0.5))',
          }}
        >
          THE ONE
        </div>
        <div style={{ fontFamily: SFX_FONT, fontSize: 54, letterSpacing: 26, color: '#ffd9a0', opacity: 0.75 * k, marginTop: 30 }}>ESCANOR</div>
      </div>
    </AbsoluteFill>
  );
};

/** film grain + vignette over everything */
const Finish: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.62) 100%)' }} />
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: 'overlay', opacity: 0.16 }}>
      <filter id="ew-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 24} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={W} height={H} filter="url(#ew-grain)" />
    </svg>
  </>
);

const at = (sec: number) => Math.round(sec * FPS);
const Sfx: React.FC<{ sec: number; file: string; volume?: number; dur?: number }> = ({ sec, file, volume = 1, dur = 4 }) => (
  <Sequence from={at(sec)} durationInFrames={at(dur)} layout="none">
    <Audio src={staticFile(`sfx/escanor-walk/${file}.wav`)} volume={volume} />
  </Sequence>
);

const AudioTrack: React.FC = () => (
  <>
    <Sequence from={0} durationInFrames={at(T.hit)} layout="none">
      <Audio
        src={staticFile('sfx/escanor-walk/wind.wav')}
        volume={(f) => {
          const s = f / FPS;
          return s >= T.s4 && s < T.s5 ? 0.12 : s >= T.s5 ? 0.45 : 0.6;
        }}
      />
    </Sequence>
    {/* the drone swells, then cuts dead on Estarossa's eyes: silence is the scare */}
    <Sequence from={0} durationInFrames={at(T.s4)} layout="none">
      <Audio src={staticFile('sfx/escanor-walk/drone.wav')} volume={0.9} />
    </Sequence>
    {T.farSteps.map((s) => (
      <Sfx key={s} sec={s - 0.02} file="step-far" volume={0.7} dur={2} />
    ))}
    {[T.stepA, T.stepB, T.stepC].map((s) => (
      <React.Fragment key={s}>
        <Sfx sec={s - 0.03} file="step" volume={0.8} dur={2.2} />
        <Sfx sec={s + 0.05} file="rumble" volume={0.6} dur={2.5} />
      </React.Fragment>
    ))}
    <Sfx sec={T.glint} file="shing" volume={0.8} dur={1.6} />
    <Sfx sec={T.shock - 0.12} file="heartbeat" volume={1} dur={1.8} />
    <Sfx sec={T.hit - 1.65} file="riser" volume={0.9} dur={1.5} />
    <Sfx sec={T.hit} file="impact" volume={0.75} dur={4} />
  </>
);

export const EscanorWalkScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let shot: React.ReactNode;
  if (t < T.s2a) shot = <Shot1 t={t} />;
  else if (t < T.s2b) shot = <Shot2 t={t} stepAt={T.stepA} seed={11} from={T.s2a} />;
  else if (t < T.s3) shot = <Shot2 t={t} stepAt={T.stepB} seed={29} from={T.s2b} mirror />;
  else if (t < T.s4) shot = <Shot3 t={t} />;
  else if (t < T.s5) shot = <Shot4 t={t} />;
  else if (t < T.title) shot = <Shot5 t={t} />;
  else shot = <Title t={t} />;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {shot}
      <Finish frame={frame} />
      <AudioTrack />
    </AbsoluteFill>
  );
};
