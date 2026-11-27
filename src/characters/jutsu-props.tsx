import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useStyle } from '../engine/context';
import { INK, PAPER } from '../widgets/theme';
import { useSize, useViewBox } from '../widgets/size';

// Jutsu props (Naruto). Positioned by centre (x, y) on the 1080 x 1920 canvas.

const SKIN = '#f6d2b4';
const SKIN_SHADE = '#dcae88';
const SLEEVE = '#26315a';

export type SignName = 'rat' | 'ox' | 'tiger' | 'hare' | 'dragon' | 'snake' | 'horse' | 'ram' | 'monkey' | 'bird' | 'dog' | 'boar';

/** How each sign is drawn (simplified, recognisable shapes, not exact anatomy). */
const SHAPE: Record<SignName, 'tiger' | 'ram' | 'snake' | 'horse' | 'monkey' | 'boar' | 'bird' | 'dog'> = {
  rat: 'ram',
  ox: 'boar',
  tiger: 'tiger',
  hare: 'dog',
  dragon: 'monkey',
  snake: 'snake',
  horse: 'horse',
  ram: 'ram',
  monkey: 'monkey',
  bird: 'bird',
  dog: 'dog',
  boar: 'boar',
};

/** Two hands forming a ninja hand sign, forearms coming up from the bottom. */
export const HandSign: React.FC<{ sign: SignName; x: number; y: number; size?: number; rotate?: number; ghost?: number }> = ({ sign, x, y, size = 420, rotate = 0, ghost = 0 }) => {
  const manga = useStyle() === 'manga';
  const shape = SHAPE[sign];
  const s = { fill: SKIN, stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const };
  const finger = (fx: number, fy: number, len: number, angle: number, w = 34) => (
    <rect x={fx - w / 2} y={fy - len} width={w} height={len + 20} rx={w / 2} transform={`rotate(${angle} ${fx} ${fy})`} {...s} />
  );
  const knuckles = (cx: number, cy: number, n: number, dir: 1 | -1) =>
    Array.from({ length: n }, (_, i) => <rect key={i} x={cx - 18 + dir * i * 6} y={cy + i * 26} width={40} height={30} rx={14} {...s} />);
  const forearms = (
    <>
      <path d="M 40 470 L 120 300 L 186 330 L 130 490 Z" fill={manga ? '#3a3a3a' : SLEEVE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 360 470 L 280 300 L 214 330 L 270 490 Z" fill={manga ? '#3a3a3a' : SLEEVE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 118 300 L 150 250 L 200 270 L 186 332 Z" {...s} fill={SKIN_SHADE} />
      <path d="M 282 300 L 250 250 L 200 270 L 214 332 Z" {...s} fill={SKIN_SHADE} />
    </>
  );
  let hands: React.ReactNode;
  switch (shape) {
    case 'tiger': // palms together, index + middle fingers of both hands pointing up
      hands = (
        <>
          {finger(186, 150, 130, -2, 36)}
          {finger(214, 150, 130, 2, 36)}
          <rect x={140} y={140} width={120} height={140} rx={50} {...s} />
          {knuckles(132, 160, 3, 1)}
          {knuckles(228, 160, 3, -1)}
          <path d="M 200 150 L 200 270" stroke={INK} strokeWidth={4} />
        </>
      );
      break;
    case 'ram': // one hand's two fingers up, the other hand wrapped around them
      hands = (
        <>
          {finger(200, 150, 120, 0, 40)}
          <path d="M 200 40 L 200 160" stroke={INK} strokeWidth={4} />
          <rect x={146} y={150} width={108} height={130} rx={46} {...s} />
          <rect x={120} y={176} width={160} height={46} rx={23} {...s} />
          <rect x={126} y={214} width={150} height={44} rx={22} {...s} />
        </>
      );
      break;
    case 'snake': // fingers interlocked, hands clasped
      hands = (
        <>
          <rect x={132} y={150} width={136} height={130} rx={56} {...s} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={140 + i * 30} y={i % 2 ? 118 : 128} width={32} height={62} rx={16} {...s} />
          ))}
          <path d="M 200 180 L 200 276" stroke={INK} strokeWidth={4} />
        </>
      );
      break;
    case 'horse': // index fingers + thumbs form a triangle
      hands = (
        <>
          {finger(176, 190, 130, 18, 34)}
          {finger(224, 190, 130, -18, 34)}
          <rect x={126} y={176} width={148} height={110} rx={46} {...s} />
          <path d="M 170 210 L 200 250 L 230 210" fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </>
      );
      break;
    case 'monkey': // flat palms crossed
      hands = (
        <>
          <rect x={150} y={60} width={70} height={210} rx={30} transform="rotate(-20 185 220)" {...s} />
          <rect x={180} y={60} width={70} height={210} rx={30} transform="rotate(20 215 220)" {...s} />
          <path d="M 170 120 L 182 230 M 230 120 L 218 230" stroke={INK} strokeWidth={3} opacity={0.6} />
        </>
      );
      break;
    case 'boar': // fingers flat and pointing out, thumbs up
      hands = (
        <>
          <rect x={90} y={196} width={110} height={64} rx={30} {...s} />
          <rect x={200} y={196} width={110} height={64} rx={30} {...s} />
          {finger(170, 200, 60, -8, 30)}
          {finger(230, 200, 60, 8, 30)}
        </>
      );
      break;
    case 'bird': // fingers spread like wings
      hands = (
        <>
          {[-40, -24, -8].map((a, i) => finger(170, 210, 110, a, 28 - i * 2))}
          {[40, 24, 8].map((a, i) => finger(230, 210, 110, a, 28 - i * 2))}
          <rect x={136} y={190} width={128} height={100} rx={42} {...s} />
        </>
      );
      break;
    case 'dog': // one flat hand resting on a fist
    default:
      hands = (
        <>
          <rect x={136} y={190} width={128} height={96} rx={44} {...s} />
          <rect x={110} y={150} width={180} height={56} rx={26} {...s} />
          <path d="M 150 160 L 150 196 M 190 156 L 190 198 M 230 156 L 230 198" stroke={INK} strokeWidth={3} opacity={0.6} />
        </>
      );
  }
  const body = (
    <g>
      {forearms}
      {hands}
    </g>
  );
  return (
    <svg viewBox="0 0 400 480" width={size} height={size * 1.2} style={{ position: 'absolute', left: x - size / 2, top: y - size * 0.6, overflow: 'visible', transform: `rotate(${rotate}deg)`, filter: manga ? 'grayscale(1) contrast(1.3)' : undefined }}>
      {ghost > 0 && (
        <>
          <g transform="translate(-60 6)" opacity={0.25 * ghost}>{body}</g>
          <g transform="translate(60 -6)" opacity={0.25 * ghost}>{body}</g>
          <g transform="translate(-30 3)" opacity={0.45 * ghost}>{body}</g>
        </>
      )}
      {body}
    </svg>
  );
};

/** Big flame blast. `t` 0..1 grows it; centred on (x, y) with radius r. */
export const Fireball: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  const viewBox = useViewBox(); // before any early return: hooks must run on every frame
  if (t <= 0) return null;
  const R = r * t;
  const tongues = 26;
  const flame = (k: number, seed: string) => {
    const p: string[] = [];
    for (let i = 0; i <= tongues * 2; i++) {
      const a = (i / (tongues * 2)) * Math.PI * 2;
      const out = i % 2 === 0;
      const j = random(`${seed}${i}-${Math.floor(frame / 3)}`);
      const rr = R * k * (out ? 1 + 0.18 + j * 0.22 : 0.92);
      p.push(`${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`);
    }
    return `M ${p.join(' L ')} Z`;
  };
  return (
    <svg viewBox={viewBox} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <defs>
        <pattern id="fb-tone" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="6" cy="6" r="3" fill={INK} />
        </pattern>
      </defs>
      <path d={flame(1, 'a')} fill={manga ? 'url(#fb-tone)' : '#ff6a1a'} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d={flame(0.72, 'b')} fill={manga ? PAPER : '#ffb02e'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={flame(0.42, 'c')} fill={manga ? '#ffffff' : '#fff2b0'} stroke={manga ? INK : 'none'} strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
    {children}
  </svg>
);

/** Curling water wave rising from the bottom. `t` 0..1 = how high it has risen. */
export const Wave: React.FC<{ x: number; y: number; w: number; h: number; t: number }> = ({ x, y, w, h, t }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  if (t <= 0) return null;
  const H = h * t;
  const wob = Math.sin(frame / 5) * 10;
  const L = x - w / 2;
  const R = x + w / 2;
  const top = y - H;
  // a big breaking wave: body rises from the left, crest curls over to the right
  const body = `M ${L} ${y} L ${L} ${top + H * 0.45} C ${L + w * 0.15} ${top + H * 0.1 + wob} ${L + w * 0.45} ${top - 10} ${L + w * 0.7} ${top + 6}
    C ${L + w * 0.95} ${top + 20} ${R + 10} ${top + H * 0.22} ${R - w * 0.08} ${top + H * 0.36}
    C ${R - w * 0.14} ${top + H * 0.42} ${R - w * 0.3} ${top + H * 0.3} ${R - w * 0.26} ${top + H * 0.2}
    C ${R - w * 0.22} ${top + H * 0.14} ${R - w * 0.12} ${top + H * 0.2} ${R - w * 0.16} ${top + H * 0.28}
    C ${R - w * 0.05} ${top + H * 0.5} ${R} ${top + H * 0.7} ${R} ${y} Z`;
  const foam = Array.from({ length: 7 }, (_, i) => {
    const fx = L + w * 0.62 + i * w * 0.06;
    const fy = top + 10 + Math.sin(i * 1.7 + frame / 4) * 8;
    return <circle key={i} cx={fx} cy={fy} r={10 + (i % 3) * 5} fill={manga ? '#ffffff' : '#e8f6ff'} stroke={INK} strokeWidth={4} />;
  });
  return (
    <Svg>
      <defs>
        <pattern id="wave-tone" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="6" cy="6" r="3.2" fill={INK} />
        </pattern>
        <clipPath id="wave-clip">
          <path d={body} />
        </clipPath>
      </defs>
      <path d={body} fill={manga ? 'url(#wave-tone)' : '#2f8fe8'} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <g clipPath="url(#wave-clip)">
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${L - 20} ${top + H * (0.5 + i * 0.13)} Q ${x} ${top + H * (0.38 + i * 0.13) + wob} ${R + 20} ${top + H * (0.55 + i * 0.13)}`} fill="none" stroke={manga ? '#ffffff' : '#bfe3ff'} strokeWidth={10} strokeLinecap="round" opacity={0.9} />
        ))}
      </g>
      {foam}
    </Svg>
  );
};

/** Smoke cloud ("POOF!"), e.g. a clone appearing or vanishing. `t` 0..1 grows then fades. */
export const SmokePuff: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => {
  const manga = useStyle() === 'manga';
  if (t <= 0 || t >= 1) return null;
  const grow = Math.min(1, t * 2.2);
  const fade = t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1;
  const blobs = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    const d = r * 0.55 * grow;
    return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d} r={r * (0.42 + random(`sp${i}`) * 0.18) * grow} fill={manga ? PAPER : '#e9ecf2'} stroke={INK} strokeWidth={6} />;
  });
  return (
    <Svg>
      <g opacity={fade}>
        {blobs}
        <circle cx={x} cy={y} r={r * 0.55 * grow} fill={manga ? PAPER : '#e9ecf2'} />
      </g>
    </Svg>
  );
};

/** Glass-shatter: the frame breaks into shards flying outward from `t` = 0 to 1 (draw it over an illusion). */
export const Shatter: React.FC<{ t: number; cx?: number; cy?: number }> = ({ t, cx = 540, cy = 1000 }) => {
  const manga = useStyle() === 'manga';
  if (t <= 0 || t >= 1) return null;
  const shards = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * Math.PI * 2 + random(`sa${i}`) * 0.2;
    const d0 = 80 + random(`sd${i}`) * 500;
    const d = d0 + t * (500 + random(`sv${i}`) * 700);
    const sx = cx + Math.cos(a) * d;
    const sy = cy + Math.sin(a) * d + t * t * 300;
    const s = 50 + random(`ss${i}`) * 90;
    const rot = t * (random(`sr${i}`) - 0.5) * 540;
    return (
      <polygon
        key={i}
        points={`${-s / 2},${-s / 3} ${s / 2},${-s / 2} ${s / 3},${s / 2} ${-s / 2},${s / 3}`}
        transform={`translate(${sx} ${sy}) rotate(${rot})`}
        fill={manga ? '#ffffff' : 'rgba(220,240,255,0.9)'}
        stroke={INK}
        strokeWidth={4}
        opacity={1 - t}
      />
    );
  });
  const cracks = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * 1400} y2={cy + Math.sin(a) * 1400} stroke={INK} strokeWidth={5} opacity={Math.max(0, 1 - t * 3)} />;
  });
  return (
    <Svg>
      {cracks}
      {shards}
    </Svg>
  );
};

/** Genjutsu overlay: rippling rings + warped tone. `power` 0..1. */
export const IllusionWarp: React.FC<{ power: number; cx?: number; cy?: number }> = ({ power, cx = 540, cy = 900 }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  if (power <= 0) return null;
  return (
    <Svg>
      <g opacity={power}>
        {Array.from({ length: 9 }, (_, i) => {
          const r = ((frame * 6 + i * 140) % 1260) + 40;
          const wob = Math.sin(frame / 4 + i) * 30;
          return <ellipse key={i} cx={cx + wob} cy={cy} rx={r} ry={r * 0.8} fill="none" stroke={manga ? INK : '#b28cff'} strokeWidth={10 - i * 0.6} strokeDasharray={i % 2 ? '30 20' : undefined} opacity={1 - r / 1300} />;
        })}
      </g>
    </Svg>
  );
};

/** A flying kick coming in from the left (green suit leg, orange leg warmer). `t` 0..1 = travel. */
export const KickLeg: React.FC<{ y: number; t: number; size?: number; x?: number }> = ({ y, t, size = 820, x: to }) => {
  const manga = useStyle() === 'manga';
  const { CX } = useSize();
  if (t <= 0) return null;
  // flies in from the left edge to `x` (the centre by default)
  const x = -size * 0.6 + t * ((to ?? CX) + size * 0.35);
  return (
    <svg viewBox="0 0 600 260" width={size} height={size * 0.43} style={{ position: 'absolute', left: x - size / 2, top: y - size * 0.215, overflow: 'visible', filter: manga ? 'grayscale(1) contrast(1.3)' : undefined }}>
      <path d="M 0 90 L 330 100 L 330 170 L 0 180 Z" fill="#3e9b45" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 320 92 L 420 96 L 420 174 L 320 178 Z" fill="#f08a2a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 420 100 Q 520 90 560 120 Q 590 150 560 176 L 420 172 Z" fill="#2d2f3a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 440 170 L 572 168" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={-40 - i * 50} y1={100 + i * 16} x2={-220 - i * 60} y2={100 + i * 16} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      ))}
    </svg>
  );
};
