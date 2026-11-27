import React from 'react';
import { DrawnImage, useDrawn } from './drawn';
import { H, W, hash } from './timeline';

// Drawing pieces for the Escanor walk: sky, sun, god rays, ground, silhouettes, dust, embers.
// Everything is backlit: dark shapes with a glowing rim, the sun doing all the drama.

export const INK = '#0a0405';

/** Gradients and filters shared by every shot. `t` animates the heat haze. */
export const Defs: React.FC<{ t: number; haze?: number }> = ({ t, haze = 1 }) => (
  <defs>
    <linearGradient id="ew-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0c0207" />
      <stop offset="0.3" stopColor="#2e0810" />
      <stop offset="0.58" stopColor="#8f2416" />
      <stop offset="0.8" stopColor="#ea6d22" />
      <stop offset="1" stopColor="#ffd58a" />
    </linearGradient>
    <radialGradient id="ew-sun">
      <stop offset="0" stopColor="#ffffff" />
      <stop offset="0.22" stopColor="#fff6d6" />
      <stop offset="0.4" stopColor="#ffd681" />
      <stop offset="0.62" stopColor="#ff9b34" stopOpacity="0.6" />
      <stop offset="1" stopColor="#ff5a14" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="ew-bloom">
      <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.85" />
      <stop offset="0.35" stopColor="#ff8a2e" stopOpacity="0.35" />
      <stop offset="1" stopColor="#ff5a14" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="ew-ray-fade">
      <stop offset="0" stopColor="#fff" stopOpacity="1" />
      <stop offset="0.55" stopColor="#fff" stopOpacity="0.35" />
      <stop offset="1" stopColor="#fff" stopOpacity="0" />
    </radialGradient>
    <mask id="ew-ray-mask" maskContentUnits="objectBoundingBox">
      <rect width="1" height="1" fill="url(#ew-ray-fade)" />
    </mask>
    <linearGradient id="ew-ground" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#6b2a12" />
      <stop offset="0.12" stopColor="#3a160b" />
      <stop offset="0.6" stopColor="#170806" />
      <stop offset="1" stopColor="#070303" />
    </linearGradient>
    <linearGradient id="ew-horizon-glow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffcf7a" stopOpacity="0" />
      <stop offset="0.5" stopColor="#ffcf7a" stopOpacity="0.55" />
      <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
    </linearGradient>

    {/* backlight: a warm glow spilling around the silhouette, and a thin bright edge */}
    {(['gold', 'silver'] as const).map((tone) => (
      <filter key={tone} id={`ew-rim-${tone}`} x="-40%" y="-40%" width="180%" height="180%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="fat" />
        <feGaussianBlur in="fat" stdDeviation="16" result="soft" />
        <feFlood floodColor={tone === 'gold' ? '#ffae45' : '#e9eeff'} floodOpacity="0.95" />
        <feComposite in2="soft" operator="in" result="glow" />
        <feMorphology in="SourceAlpha" operator="erode" radius="3" result="thin" />
        <feComposite in="SourceAlpha" in2="thin" operator="out" result="edge" />
        <feGaussianBlur in="edge" stdDeviation="1.2" result="edgeSoft" />
        <feFlood floodColor={tone === 'gold' ? '#ffe6a8' : '#ffffff'} floodOpacity="0.9" />
        <feComposite in2="edgeSoft" operator="in" result="edgeLit" />
        <feMerge>
          <feMergeNode in="glow" />
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="edgeLit" />
        </feMerge>
      </filter>
    ))}

    {/* heat haze: drifting noise that bends the picture a little */}
    <filter id="ew-haze" x="0" y="-60%" width="100%" height="220%" filterUnits="objectBoundingBox">
      <feTurbulence type="fractalNoise" baseFrequency="0.005 0.04" numOctaves={2} seed={4} result="noise" />
      <feOffset in="noise" dy={-((t * 55) % 900)} result="drift" />
      <feDisplacementMap in="SourceGraphic" in2="drift" scale={11 * haze} xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="ew-soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3" />
    </filter>
    <filter id="ew-blur-8" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8" />
    </filter>
    <filter id="ew-blur-20" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="20" />
    </filter>
  </defs>
);

export const Sky: React.FC<{ y?: number; h?: number }> = ({ y = 0, h = H }) => <rect x={-200} y={y} width={W + 400} height={h} fill="url(#ew-sky)" />;

/** the sun with a wide bloom */
export const Sun: React.FC<{ cx: number; cy: number; r: number; power?: number }> = ({ cx, cy, r, power = 1 }) => (
  <g>
    <circle cx={cx} cy={cy} r={r * 3.2} fill="url(#ew-bloom)" opacity={0.75 * power} />
    <circle cx={cx} cy={cy} r={r * 1.5} fill="url(#ew-sun)" opacity={power} />
    <circle cx={cx} cy={cy} r={r * 0.5} fill="#fffdf2" opacity={Math.min(1, power)} />
  </g>
);

/** god rays fanning out of the sun */
export const GodRays: React.FC<{ cx: number; cy: number; len: number; t: number; power?: number; count?: number }> = ({ cx, cy, len, t, power = 1, count = 22 }) => (
  <g opacity={0.32 * power} style={{ mixBlendMode: 'screen' }} filter="url(#ew-blur-8)">
    <g mask="url(#ew-ray-mask)">
      <rect x={cx - len} y={cy - len} width={len * 2} height={len * 2} fill="none" />
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + t * 0.05 + hash(i) * 0.2;
        const w = 0.018 + hash(i + 40) * 0.045;
        const l = len * (0.55 + hash(i + 80) * 0.45);
        const p = (ang: number) => `${cx + Math.cos(ang) * l} ${cy + Math.sin(ang) * l}`;
        return <path key={i} d={`M ${cx} ${cy} L ${p(a - w)} L ${p(a + w)} Z`} fill={i % 3 === 0 ? '#fff3cf' : '#ffbf66'} />;
      })}
    </g>
  </g>
);

/** glowing embers / dust motes drifting up through the light */
export const Embers: React.FC<{ t: number; count?: number; y0?: number; y1?: number; power?: number; seed?: number }> = ({ t, count = 40, y0 = 0, y1 = H, power = 1, seed = 0 }) => (
  <g style={{ mixBlendMode: 'screen' }}>
    {Array.from({ length: count }, (_, i) => {
      const k = i + seed * 100;
      const speed = 20 + hash(k * 3.1) * 70;
      const span = y1 - y0;
      const y = y1 - ((hash(k * 1.7) * span + t * speed) % span);
      const x = hash(k * 5.3) * W + Math.sin(t * (0.6 + hash(k) * 1.4) + k) * 28;
      const r = 1.2 + hash(k * 7.7) * 3.2;
      const flick = 0.55 + 0.45 * Math.sin(t * (3 + hash(k) * 5) + k * 2);
      return <circle key={i} cx={x} cy={y} r={r} fill={hash(k * 9) > 0.6 ? '#fff1c4' : '#ff9d3d'} opacity={flick * power * 0.85} />;
    })}
  </g>
);

/** the desert floor from the horizon down, with a hot shimmer line at the horizon */
export const Ground: React.FC<{ horizon: number; rocks?: boolean }> = ({ horizon, rocks = true }) => (
  <g>
    <rect x={-200} y={horizon} width={W + 400} height={H * 2} fill="url(#ew-ground)" />
    <rect x={-200} y={horizon - 26} width={W + 400} height={52} fill="url(#ew-horizon-glow)" />
    {rocks &&
      Array.from({ length: 9 }, (_, i) => {
        const x = hash(i * 3.3) * W;
        const w = 40 + hash(i * 5.1) * 170;
        const h = 8 + hash(i * 2.2) * 34;
        return <path key={i} d={`M ${x - w / 2} ${horizon + 2} Q ${x - w / 4} ${horizon - h} ${x} ${horizon - h * 0.8} Q ${x + w / 3} ${horizon - h * 1.1} ${x + w / 2} ${horizon + 2} Z`} fill="#1a0806" opacity={0.9} />;
      })}
    {/* dry ground streaks, squashed by perspective */}
    {Array.from({ length: 26 }, (_, i) => {
      const d = hash(i * 1.9);
      const y = horizon + 20 + d * d * (H - horizon);
      const x = hash(i * 4.4) * W;
      const len = 60 + d * 320;
      return <path key={`s${i}`} d={`M ${x - len / 2} ${y} Q ${x} ${y - 3 - d * 6} ${x + len / 2} ${y + 2}`} stroke="#000" strokeOpacity={0.35} strokeWidth={1 + d * 3} fill="none" />;
    })}
  </g>
);

// ---------------------------------------------------------------------------------------------
// Escanor: front view, walking toward camera, Rhitta (the axe) resting on his right shoulder.
// Drawn in a box from (-60, -230) to (660, 1010); his boots stand on y = 1000.
// ---------------------------------------------------------------------------------------------

export const ESCANOR_BOX = { x: -60, y: -230, w: 720, h: 1240, feet: 1000 };
/** eye positions inside the box (for the glint) */
export const ESCANOR_EYES = [
  { x: 284, y: 102 },
  { x: 316, y: 102 },
];

export const EscanorSilhouette: React.FC<{ t: number; walk?: number; rim?: 'gold' | 'silver' | 'none'; fill?: string; code?: boolean }> = ({ t, walk = 0, rim = 'gold', fill = INK, code = false }) => {
  const drawn = useDrawn();
  const body = !code && drawn.get('escanor-body');
  if (body) {
    // your drawing: the cape sways from the shoulders, the body bobs with each step
    const cape = drawn.get('escanor-cape');
    const sway = Math.sin(t * 2.4) * 0.018 + Math.sin(t * 4.1) * 0.006;
    const bob = Math.abs(Math.cos(walk)) * 6;
    return (
      <g filter={rim === 'none' ? undefined : `url(#ew-rim-${rim})`} transform={`translate(0 ${-bob})`}>
        {cape && <DrawnImage name="escanor-cape" url={cape} transform={`translate(300 228) scale(${1 + sway} 1) skewX(${sway * 40}) translate(-300 -228)`} />}
        <DrawnImage name="escanor-body" url={body} />
      </g>
    );
  }
  const s = Math.sin(walk);
  const flap = (i: number) => Math.sin(t * 2.4 + i * 1.3) * 14 + Math.sin(t * 4.1 + i) * 5;
  const lFoot = 982 + 14 * s;
  const rFoot = 968 - 14 * s;
  const lKnee = 795 + 8 * s;
  const rKnee = 790 - 8 * s;
  const limb = { stroke: fill, strokeLinecap: 'round' as const, fill: 'none' };
  return (
    <g filter={rim === 'none' ? undefined : `url(#ew-rim-${rim})`}>
      {/* cape: behind the shoulders, flaring out at the sides, ending above the knees so the legs read */}
      <path
        d={`M 132 228 C 104 330, 72 500, ${36 + flap(0)} 712 Q ${96 + flap(1)} 690 ${150 + flap(2)} 724 L ${450 + flap(6)} 724 Q ${504 + flap(7)} 690 ${564 + flap(8)} 712 C 528 500, 496 330, 468 228 Z`}
        fill={fill}
      />
      {/* hips and legs, apart, with sky between them */}
      <path d="M 212 556 L 388 556 L 410 660 L 300 690 L 190 660 Z" fill={fill} />
      <path d={`M 244 620 L 222 ${lKnee}`} {...limb} strokeWidth={112} />
      <path d={`M 222 ${lKnee} L 206 ${lFoot - 30}`} {...limb} strokeWidth={90} />
      <path d={`M 358 620 L 380 ${rKnee}`} {...limb} strokeWidth={106} />
      <path d={`M 380 ${rKnee} L 396 ${rFoot - 30}`} {...limb} strokeWidth={86} />
      <path d={`M 140 ${lFoot} Q 150 ${lFoot - 48} 206 ${lFoot - 46} Q 262 ${lFoot - 46} 270 ${lFoot} Z`} fill={fill} />
      <path d={`M 334 ${rFoot} Q 342 ${rFoot - 44} 396 ${rFoot - 42} Q 450 ${rFoot - 42} 456 ${rFoot} Z`} fill={fill} />
      {/* torso: huge shoulders tapering to the waist */}
      <path d="M 232 186 C 180 198, 122 204, 94 240 C 68 272, 68 322, 84 352 L 120 362 C 150 452, 198 522, 214 566 L 386 566 C 402 522, 450 452, 480 362 L 516 352 C 532 322, 532 272, 506 240 C 478 204, 420 198, 368 186 Z" fill={fill} />
      {/* left arm hanging away from the body, fist */}
      <path d="M 86 286 L 40 448" {...limb} strokeWidth={82} />
      <path d="M 40 448 L 44 600" {...limb} strokeWidth={66} />
      <circle cx={46} cy={632} r={38} fill={fill} />
      {/* Rhitta: long handle across his right shoulder, a huge crescent blade high above */}
      <path d="M 602 476 L 362 -192" {...limb} strokeWidth={26} />
      <path d="M 377 -150 C 520 -268, 700 -112, 664 116 C 626 70, 542 50, 445 40 C 470 -20, 440 -100, 377 -150 Z" fill={fill} />
      <path d="M 404 -84 L 318 -70 L 416 -42 Z" fill={fill} />
      <path d="M 362 -192 L 350 -250 L 384 -204 Z" fill={fill} />
      {/* right arm raised, elbow out, hand on the handle beside his head */}
      <path d="M 494 268 L 586 196" {...limb} strokeWidth={80} />
      <path d="M 586 196 L 478 152" {...limb} strokeWidth={64} />
      <circle cx={474} cy={150} r={38} fill={fill} />
      {/* thick neck and traps */}
      <path d="M 262 138 L 338 138 L 352 200 Q 300 214 248 200 Z" fill={fill} />
      {/* head: tall swept-back hair, ears, a curled moustache */}
      <ellipse cx={300} cy={106} rx={40} ry={50} fill={fill} />
      <path d="M 256 104 C 242 62, 252 14, 300 6 C 348 14, 358 62, 344 104 Z" fill={fill} />
      <path d="M 296 12 C 304 -14, 326 -30, 344 -24 C 328 -16, 320 -2, 316 16 Z" fill={fill} />
      {/* strands swept back past the sides of the head, so it reads as hair, not a helmet */}
      <path d="M 256 82 L 222 54 L 250 62 L 230 30 L 262 52 Z" fill={fill} />
      <path d="M 344 82 L 378 54 L 350 62 L 370 30 L 338 52 Z" fill={fill} />
      <path d="M 270 22 L 252 -6 L 284 14 Z" fill={fill} />
      <ellipse cx={258} cy={108} rx={8} ry={15} fill={fill} />
      <ellipse cx={342} cy={108} rx={8} ry={15} fill={fill} />
      <path d="M 298 130 Q 266 134 234 130 Q 244 142 262 145 Q 282 148 298 142 Z" fill={fill} />
      <path d="M 302 130 Q 334 134 366 130 Q 356 142 338 145 Q 318 148 302 142 Z" fill={fill} />
    </g>
  );
};

/** two four-point star glints */
export const Glint: React.FC<{ x: number; y: number; size: number; k: number }> = ({ x, y, size, k }) => {
  if (k <= 0) return null;
  const s = size * k;
  return (
    <g transform={`translate(${x} ${y}) rotate(${k * 25})`} style={{ mixBlendMode: 'screen' }}>
      <circle r={s * 0.9} fill="url(#ew-bloom)" />
      <path d={`M 0 ${-s} L ${s * 0.12} ${-s * 0.12} L ${s} 0 L ${s * 0.12} ${s * 0.12} L 0 ${s} L ${-s * 0.12} ${s * 0.12} L ${-s} 0 L ${-s * 0.12} ${-s * 0.12} Z`} fill="#fffbe8" />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Close-up leg and boot coming down (local coords: sole centre at 0,0; the leg goes up off-screen)
// ---------------------------------------------------------------------------------------------
export const GiantBoot: React.FC<{ fill?: string; t?: number; code?: boolean }> = ({ fill = INK, t = 0, code = false }) => {
  const drawn = useDrawn();
  const boot = !code && drawn.get('boot');
  if (boot) {
    return (
      <g filter="url(#ew-rim-gold)">
        <DrawnImage name="boot" url={boot} />
      </g>
    );
  }
  const flutter = Math.sin(t * 9) * 6;
  return (
    <g filter="url(#ew-rim-gold)">
      {/* trouser leg, slightly loose, with folds bunching at the ankle */}
      <path
        d={`M -70 -2600 L 300 -2600 L 268 -1500 C 262 -1100, 280 -800, 270 -560 L ${300 + flutter} -500 L 250 -470 L 286 -430 L 226 -420 L 14 -420 L -40 -440 L ${-6 - flutter} -480 L -56 -520 L -20 -560 C -40 -800, -30 -1100, -44 -1500 Z`}
        fill={fill}
      />
      {/* boot: toe pointing left, raised instep, heel block, thick sole */}
      <path d="M -330 -6 C -352 -60, -318 -120, -236 -150 C -150 -180, -60 -205, 6 -270 L 18 -460 L 236 -460 L 240 -96 C 250 -70, 252 -40, 244 -6 Z" fill={fill} />
      <path d="M -344 0 L 252 0 L 252 -34 L -330 -34 Q -352 -24 -344 0 Z" fill={fill} />
      <path d="M 120 0 L 252 0 L 252 -76 L 128 -76 Z" fill={fill} />
      {/* buckle strap */}
      <path d="M 10 -330 L 244 -360 L 244 -320 L 6 -290 Z" fill="#160807" />
    </g>
  );
};

/** cracks spreading from a point on the ground (k: 0..1 growth). Flattened for perspective. */
export const Cracks: React.FC<{ x: number; y: number; k: number; seed: number; reach?: number }> = ({ x, y, k, seed, reach = 520 }) => {
  if (k <= 0) return null;
  return (
    <g>
      {Array.from({ length: 11 }, (_, i) => {
        const a = (i / 11) * Math.PI * 2 + hash(seed + i) * 0.5;
        const len = reach * (0.45 + hash(seed + i * 7) * 0.55) * k;
        const pts: string[] = [`${x} ${y}`];
        for (let j = 1; j <= 5; j++) {
          const r = (len * j) / 5;
          const jit = (hash(seed + i * 13 + j) - 0.5) * 0.5;
          pts.push(`${x + Math.cos(a + jit) * r} ${y + Math.sin(a + jit) * r * 0.32}`);
        }
        return (
          <g key={i}>
            <path d={`M ${pts.join(' L ')}`} stroke="#ffb35a" strokeOpacity={0.7 * (1 - k * 0.4)} strokeWidth={12} fill="none" filter="url(#ew-blur-8)" />
            <path d={`M ${pts.join(' L ')}`} stroke="#050202" strokeWidth={8 - i * 0.3} strokeLinejoin="round" fill="none" />
          </g>
        );
      })}
    </g>
  );
};

/** dust bursting sideways along the ground, lit from behind, plus flying pebbles */
export const DustBurst: React.FC<{ x: number; y: number; age: number; seed: number; scale?: number }> = ({ x, y, age, seed, scale = 1 }) => {
  if (age < 0 || age > 2.6) return null;
  const k = 1 - Math.exp(-age * 3.2);
  const fade = Math.max(0, 1 - age / 2.6);
  return (
    <g>
      <g filter="url(#ew-blur-20)">
        {Array.from({ length: 14 }, (_, i) => {
          const side = i % 2 === 0 ? -1 : 1;
          const spread = (0.3 + hash(seed + i) * 0.7) * 620 * scale;
          const cx = x + side * spread * k;
          const cy = y - 20 - hash(seed + i * 3) * 160 * k * scale;
          const r = (60 + hash(seed + i * 5) * 90) * (0.4 + k) * scale;
          return <circle key={i} cx={cx} cy={cy} r={r} fill={hash(seed + i * 9) > 0.5 ? '#e0a06a' : '#8a4a2a'} opacity={0.7 * fade} />;
        })}
      </g>
      {Array.from({ length: 16 }, (_, i) => {
        const vx = (hash(seed + i * 17) - 0.5) * 900 * scale;
        const vy = -(380 + hash(seed + i * 19) * 700) * scale;
        const px = x + vx * age;
        const py = y + vy * age + 1300 * age * age * scale;
        if (py > y + 40) return null;
        const r = (5 + hash(seed + i * 23) * 12) * scale;
        return <rect key={`p${i}`} x={px - r} y={py - r} width={r * 2} height={r * 1.6} rx={r * 0.4} transform={`rotate(${age * 400 + i * 40} ${px} ${py})`} fill={INK} opacity={fade} />;
      })}
      {/* ground shock ring */}
      <ellipse cx={x} cy={y} rx={60 + age * 900 * scale} ry={(14 + age * 200) * scale} fill="none" stroke="#ffd59a" strokeWidth={6} opacity={Math.max(0, 0.6 - age * 1.5)} filter="url(#ew-blur-8)" />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Estarossa from behind (foreground of the last shot): spiky silver hair catching the light.
// Box (0, 0) to (600, 900); bottom edge runs off-screen.
// ---------------------------------------------------------------------------------------------
export const EstarossaBack: React.FC<{ t: number; fill?: string; code?: boolean }> = ({ t, fill = '#06060a', code = false }) => {
  const drawn = useDrawn();
  const back = !code && drawn.get('estarossa-back');
  const sway = Math.sin(t * 3) * 3;
  if (back) {
    return (
      <g filter="url(#ew-rim-silver)">
        <DrawnImage name="estarossa-back" url={back} transform={`translate(${sway * 0.5} 0)`} />
      </g>
    );
  }
  // a few big locks, all blown back toward the upper left (away from the sun), wide at the root
  const locks = [
    { a: 3.3, len: 150, w: 0.42 },
    { a: 3.75, len: 210, w: 0.4 },
    { a: 4.2, len: 250, w: 0.38 },
    { a: 4.65, len: 230, w: 0.36 },
    { a: 5.1, len: 190, w: 0.34 },
    { a: 5.55, len: 130, w: 0.3 },
  ];
  const spikes = locks.map(({ a, len, w }, i) => {
    const r0 = 140;
    const pt = (ang: number, r: number) => `${300 + Math.cos(ang) * r + sway * (r / 300)} ${330 + Math.sin(ang) * r * 1.05}`;
    const tip = a - 0.5 - hash(i) * 0.15;
    return `M ${pt(a - w, r0)} Q ${pt(a - w * 0.2, r0 + len * 0.55)} ${pt(tip, r0 + len)} Q ${pt(a + w * 0.1, r0 + len * 0.5)} ${pt(a + w, r0)} Z`;
  });
  return (
    <g filter="url(#ew-rim-silver)">
      {spikes.map((d, i) => (
        <path key={i} d={d} fill={fill} />
      ))}
      <ellipse cx={300} cy={330} rx={158} ry={176} fill={fill} />
      <path d="M 236 460 L 364 460 L 386 570 L 214 570 Z" fill={fill} />
      <path d="M 214 548 C 110 566, 20 610, -30 720 L -60 1000 L 660 1000 L 630 720 C 580 610, 490 566, 386 548 Z" fill={fill} />
      <path d="M 120 610 L 250 560 L 300 640 L 350 560 L 480 610 L 420 700 L 300 660 L 180 700 Z" fill={fill} />
    </g>
  );
};

/** manga focus lines converging on a point (shock moments) */
export const FocusLines: React.FC<{ cx: number; cy: number; k: number; seed?: number; color?: string }> = ({ cx, cy, k, seed = 0, color = '#000' }) => {
  if (k <= 0) return null;
  return (
    <g opacity={k}>
      {Array.from({ length: 90 }, (_, i) => {
        const a = (i / 90) * Math.PI * 2 + hash(seed + i) * 0.05;
        const inner = 360 + hash(seed + i * 3) * 260;
        const w = 0.004 + hash(seed + i * 5) * 0.01;
        const far = 2000;
        const p = (r: number, d: number) => `${cx + Math.cos(a + d) * r} ${cy + Math.sin(a + d) * r}`;
        return <path key={i} d={`M ${p(inner, 0)} L ${p(far, -w)} L ${p(far, w)} Z`} fill={color} />;
      })}
    </g>
  );
};
