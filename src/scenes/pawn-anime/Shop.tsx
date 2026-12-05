import React from 'react';
import { random } from 'remotion';
import { Cel, Glow, INK, LAMP, LAMP_HOT, Line, RIM, useUid, W } from './paint';

// ============================================================================
// THE SHOP: every set, drawn in code. Warm lamplight inside, cold rain-light from the door.
// ============================================================================

const WOOD = '#4a2c22';
const WOOD_DARK = '#2a1712';
const WOOD_HI = '#7a4a34';
const WALL = '#231a24';

// ---------------------------------------------------------------- relics on the shelves

type RelicKind = 'jar' | 'vase' | 'mask' | 'helmet' | 'skull' | 'books' | 'scroll' | 'orb' | 'chest' | 'hourglass' | 'candle' | 'bottle' | 'statue' | 'bell' | 'swords';

/** one relic, standing on y = 0, about `s` * 100 tall */
export const Relic: React.FC<{ kind: RelicKind; s?: number; frame?: number; seed?: number }> = ({ kind, s = 1, frame = 0, seed = 0 }) => {
  const sw = 4 / Math.max(0.5, s);
  const hi = (d: string) => <path d={d} fill={LAMP} opacity={0.4} />;
  let body: React.ReactNode = null;
  switch (kind) {
    case 'jar':
      body = (
        <Cel d="M -36 0 C -50 -30 -50 -70 -30 -86 L -22 -100 L 22 -100 L 30 -86 C 50 -70 50 -30 36 0 Z" fill="#3e5a64" shade="#1d2c33" shadeD="M 10 -110 L 60 -110 L 60 10 L 0 10 Z" sw={sw}>
          <Line d="M -40 -50 L 40 -50" w={6} color="#c9a24c" />
          {hi('M -36 -60 C -40 -40 -36 -20 -30 -6 L -24 -8 C -30 -24 -32 -44 -28 -62 Z')}
        </Cel>
      );
      break;
    case 'vase':
      body = (
        <Cel d="M -22 0 C -40 -20 -46 -60 -20 -90 C -14 -100 -14 -120 -22 -130 L 22 -130 C 14 -120 14 -100 20 -90 C 46 -60 40 -20 22 0 Z" fill="#e8e1d2" shade="#9b93a3" shadeD="M 6 -140 L 60 -140 L 60 10 L 0 10 Z" sw={sw}>
          <path d="M -34 -60 C -20 -70 20 -50 34 -64 L 34 -50 C 20 -38 -20 -56 -36 -46 Z" fill="#2f5c9a" />
          <circle cx={-6} cy={-30} r={8} fill="#2f5c9a" />
          {hi('M -30 -80 C -38 -60 -36 -30 -26 -10 L -20 -12 C -28 -34 -30 -60 -24 -80 Z')}
        </Cel>
      );
      break;
    case 'mask':
      // an oni-style festival mask on a little stand
      body = (
        <g>
          <path d="M -4 0 L 4 0 L 4 -20 L -4 -20 Z" fill={WOOD_DARK} />
          <Cel d="M -42 -30 C -50 -80 -30 -120 0 -122 C 30 -120 50 -80 42 -30 C 30 -14 -30 -14 -42 -30 Z" fill="#b8282c" shade="#6a1218" shadeD="M 8 -130 L 60 -130 L 60 0 L 10 0 Z" sw={sw}>
            <path d="M -30 -110 L -40 -140 L -18 -116 Z M 30 -110 L 40 -140 L 18 -116 Z" fill="#efe6d2" stroke={INK} strokeWidth={sw * 0.7} />
            <path d="M -28 -78 L -10 -70 L -28 -64 Z M 28 -78 L 10 -70 L 28 -64 Z" fill="#f7d34a" stroke={INK} strokeWidth={sw * 0.6} />
            <path d="M -22 -40 C -10 -30 10 -30 22 -40 L 16 -30 L 8 -36 L 0 -28 L -8 -36 L -16 -30 Z" fill="#efe6d2" stroke={INK} strokeWidth={sw * 0.6} />
            <path d="M -30 -98 L -8 -88 M 30 -98 L 8 -88" stroke={INK} strokeWidth={sw * 1.4} />
          </Cel>
        </g>
      );
      break;
    case 'helmet':
      body = (
        <Cel d="M -56 0 C -60 -30 -50 -70 -20 -84 C -6 -90 6 -90 20 -84 C 50 -70 60 -30 56 0 L 40 -6 L 20 -4 L 0 -10 L -20 -4 L -40 -6 Z" fill="#2c2d36" shade="#121218" shadeD="M 10 -100 L 80 -100 L 80 10 L 10 10 Z" sw={sw}>
          <path d="M -40 -70 C -30 -110 -10 -130 0 -140 C 10 -130 30 -110 40 -70 C 20 -80 -20 -80 -40 -70 Z" fill="#d6ad55" stroke={INK} strokeWidth={sw} />
          <Line d="M -54 -30 C -20 -40 20 -40 54 -30" w={5} color="#8a6a2c" />
          {hi('M -46 -50 C -40 -66 -26 -78 -10 -82 L -12 -76 C -26 -70 -36 -60 -40 -48 Z')}
        </Cel>
      );
      break;
    case 'skull':
      body = (
        <Cel d="M -34 -10 C -46 -40 -40 -80 0 -84 C 40 -80 46 -40 34 -10 L 22 -10 L 22 0 L -22 0 L -22 -10 Z" fill="#e7dcc4" shade="#9a8c7e" shadeD="M 4 -90 L 60 -90 L 60 10 L 10 10 Z" sw={sw}>
          <ellipse cx={-14} cy={-40} rx={10} ry={12} fill={INK} />
          <ellipse cx={14} cy={-40} rx={10} ry={12} fill={INK} />
          <path d="M -4 -22 L 0 -30 L 4 -22 Z" fill={INK} />
          <Line d="M -16 -8 L -16 0 M -6 -8 L -6 0 M 6 -8 L 6 0 M 16 -8 L 16 0" w={2.5} />
        </Cel>
      );
      break;
    case 'books':
      body = (
        <g>
          {[['#6e1f2a', -44, 92, 0], ['#2f4f3a', -24, 106, 0], ['#3c3555', -4, 86, 0], ['#7a5a2a', 16, 100, 0], ['#5a2230', 36, 78, -14]].map(([c, x, h, r], i) => (
            <g key={i} transform={`rotate(${r} ${(x as number) + 10} 0)`}>
              <Cel d={`M ${x} 0 L ${x} ${-(h as number)} L ${(x as number) + 20} ${-(h as number)} L ${(x as number) + 20} 0 Z`} fill={c as string} shade="#120a0e" shadeD={`M ${(x as number) + 12} ${-(h as number) - 10} L ${(x as number) + 30} ${-(h as number) - 10} L ${(x as number) + 30} 10 L ${(x as number) + 12} 10 Z`} sw={sw * 0.8}>
                <Line d={`M ${x} ${-(h as number) * 0.8} L ${(x as number) + 20} ${-(h as number) * 0.8} M ${x} ${-(h as number) * 0.2} L ${(x as number) + 20} ${-(h as number) * 0.2}`} w={3} color="#d6ad55" />
              </Cel>
            </g>
          ))}
        </g>
      );
      break;
    case 'scroll':
      body = (
        <g>
          <Cel d="M -60 0 L -60 -34 L 60 -34 L 60 0 Z" fill="#e9dcc0" shade="#a89878" shadeD="M -70 -16 L 70 -16 L 70 10 L -70 10 Z" sw={sw} />
          <rect x={-70} y={-38} width={12} height={42} rx={4} fill={WOOD_HI} stroke={INK} strokeWidth={sw * 0.7} />
          <rect x={58} y={-38} width={12} height={42} rx={4} fill={WOOD_HI} stroke={INK} strokeWidth={sw * 0.7} />
          <path d="M 10 -34 L 10 0" stroke="#b3161c" strokeWidth={6} />
        </g>
      );
      break;
    case 'orb': {
      const pulse = 0.75 + 0.25 * Math.sin(frame / 14 + seed);
      body = (
        <g>
          <Glow cx={0} cy={-50} r={110} color="#7f6bff" opacity={0.35 * pulse} />
          <path d="M -30 0 L 30 0 L 22 -16 L -22 -16 Z" fill="#d6ad55" stroke={INK} strokeWidth={sw} />
          <circle cx={0} cy={-52} r={38} fill="#3d2c8a" stroke={INK} strokeWidth={sw} />
          <circle cx={0} cy={-52} r={30} fill="#7f6bff" opacity={0.55 * pulse} />
          <path d="M -20 -70 C -10 -80 4 -82 14 -78" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" fill="none" />
          <path d={`M -16 -50 C -6 ${-60 + Math.sin(frame / 9) * 6} 8 -40 18 -54`} stroke="#d8d0ff" strokeWidth={3} fill="none" opacity={0.8} />
        </g>
      );
      break;
    }
    case 'chest':
      body = (
        <Cel d="M -60 0 L -60 -50 C -60 -80 60 -80 60 -50 L 60 0 Z" fill="#5a3422" shade="#2a1712" shadeD="M 20 -90 L 80 -90 L 80 10 L 20 10 Z" sw={sw}>
          <Line d="M -60 -50 L 60 -50" w={5} color="#c9a24c" />
          <Line d="M -40 -76 L -40 0 M 40 -76 L 40 0" w={6} color="#c9a24c" />
          <rect x={-8} y={-56} width={16} height={18} rx={3} fill="#e8c27a" stroke={INK} strokeWidth={sw * 0.6} />
        </Cel>
      );
      break;
    case 'hourglass':
      body = (
        <g>
          <rect x={-30} y={-8} width={60} height={8} fill={WOOD_HI} stroke={INK} strokeWidth={sw * 0.7} />
          <rect x={-30} y={-108} width={60} height={8} fill={WOOD_HI} stroke={INK} strokeWidth={sw * 0.7} />
          <path d="M -22 -100 C -22 -70 -4 -62 -4 -54 C -4 -46 -22 -38 -22 -8 L 22 -8 C 22 -38 4 -46 4 -54 C 4 -62 22 -70 22 -100 Z" fill="#cfe7ff" opacity={0.35} stroke={INK} strokeWidth={sw * 0.7} />
          <path d="M -18 -8 C -14 -24 14 -24 18 -8 Z M -14 -90 C -4 -76 4 -76 14 -90 Z" fill="#e8c27a" />
          <path d="M 0 -60 L 0 -24" stroke="#e8c27a" strokeWidth={2} />
        </g>
      );
      break;
    case 'candle': {
      const fl = 1 + Math.sin(frame / 3 + seed) * 0.12 + Math.sin(frame / 1.7 + seed) * 0.06;
      body = (
        <g>
          <Glow cx={0} cy={-80} r={70} color={LAMP} opacity={0.5} />
          <rect x={-12} y={-60} width={24} height={60} fill="#efe6d2" stroke={INK} strokeWidth={sw * 0.7} />
          <path d={`M 0 ${-60 - 34 * fl} C 10 -80 8 -66 0 -62 C -8 -66 -10 -80 0 ${-60 - 34 * fl} Z`} fill={LAMP_HOT} />
        </g>
      );
      break;
    }
    case 'bottle':
      body = (
        <Cel d="M -20 0 C -30 -10 -30 -50 -16 -60 L -10 -64 L -10 -96 L 10 -96 L 10 -64 L 16 -60 C 30 -50 30 -10 20 0 Z" fill="#2f6b4f" shade="#143524" shadeD="M 6 -100 L 50 -100 L 50 10 L 6 10 Z" sw={sw}>
          <rect x={-20} y={-44} width={40} height={22} fill="#e9dcc0" />
          {hi('M -20 -50 C -24 -36 -22 -16 -16 -6 L -12 -8 C -16 -20 -18 -36 -14 -50 Z')}
        </Cel>
      );
      break;
    case 'statue':
      body = (
        <Cel d="M -30 0 L -26 -40 C -40 -50 -36 -80 -20 -88 C -24 -110 -10 -124 0 -124 C 10 -124 24 -110 20 -88 C 36 -80 40 -50 26 -40 L 30 0 Z" fill="#c9a24c" shade="#6c5220" shadeD="M 4 -130 L 60 -130 L 60 10 L 4 10 Z" sw={sw}>
          {hi('M -24 -84 C -32 -70 -30 -54 -22 -44 L -18 -48 C -24 -58 -26 -72 -20 -82 Z')}
        </Cel>
      );
      break;
    case 'bell':
      body = (
        <Cel d="M -40 0 C -40 -20 -34 -60 -20 -76 C -14 -84 14 -84 20 -76 C 34 -60 40 -20 40 0 Z" fill="#5f7b6a" shade="#2c3c33" shadeD="M 6 -90 L 60 -90 L 60 10 L 6 10 Z" sw={sw}>
          <Line d="M -38 -20 L 38 -20 M -34 -40 L 34 -40" w={4} color="#2c3c33" />
        </Cel>
      );
      break;
    case 'swords':
      body = (
        <g>
          <rect x={-70} y={-10} width={140} height={10} fill={WOOD_HI} stroke={INK} strokeWidth={sw * 0.7} />
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(0 ${-30 - i * 34})`}>
              <rect x={-66} y={-6} width={132} height={10} rx={4} fill={i ? '#1c1c24' : '#6e1f2a'} stroke={INK} strokeWidth={sw * 0.6} />
              <rect x={-44} y={-12} width={5} height={22} fill="#c9a24c" />
            </g>
          ))}
          <path d="M -64 0 L -60 -90 M 64 0 L 60 -90" stroke={WOOD_HI} strokeWidth={8} />
        </g>
      );
      break;
  }
  return <g transform={`scale(${s})`}>{body}</g>;
};

// ---------------------------------------------------------------- the back wall of shelves

const SHELF_ITEMS: RelicKind[][] = [
  ['jar', 'books', 'mask', 'vase', 'skull', 'bottle', 'helmet', 'hourglass'],
  ['scroll', 'statue', 'orb', 'books', 'bell', 'vase', 'candle', 'jar'],
  ['helmet', 'chest', 'bottle', 'mask', 'books', 'skull', 'statue', 'scroll'],
  ['swords', 'jar', 'bell', 'hourglass', 'chest', 'vase', 'books', 'orb'],
];

/** wall of shelves, `w` wide starting at x0, shelves from y0 every `gap` px. Lamp-lit from `lampX` */
export const Shelves: React.FC<{ frame: number; x0?: number; w?: number; y0?: number; gap?: number; rows?: number; scale?: number; lampX?: number }> = ({
  frame,
  x0 = 0,
  w = W,
  y0 = 300,
  gap = 260,
  rows = 4,
  scale = 1,
  lampX = W / 2,
}) => {
  const wallId = useUid('wall');
  return (
    <g>
      <defs>
        <radialGradient id={wallId} cx={0.5} cy={0.35} r={0.8}>
          <stop offset="0%" stopColor="#5a3a32" />
          <stop offset="45%" stopColor="#33232a" />
          <stop offset="100%" stopColor={WALL} />
        </radialGradient>
      </defs>
      <rect x={x0} y={y0 - gap * 1.2} width={w} height={gap * (rows + 1.6)} fill={`url(#${wallId})`} />
      {/* wall panel seams */}
      {Array.from({ length: Math.ceil(w / 180) + 1 }, (_, i) => (
        <line key={i} x1={x0 + i * 180} y1={y0 - gap * 1.2} x2={x0 + i * 180} y2={y0 + gap * rows} stroke="#140d12" strokeWidth={3} opacity={0.6} />
      ))}
      {Array.from({ length: rows }, (_, r) => {
        const y = y0 + r * gap;
        const items = SHELF_ITEMS[r % SHELF_ITEMS.length];
        const n = Math.max(3, Math.round(w / (150 * scale)));
        return (
          <g key={r}>
            {Array.from({ length: n }, (_, i) => {
              const kind = items[(i + r * 3) % items.length];
              const x = x0 + ((i + 0.5) * w) / n + (random(`sx${r}-${i}`) - 0.5) * 30;
              const s = scale * (0.9 + random(`ss${r}-${i}`) * 0.35);
              const dist = Math.abs(x - lampX) / W;
              return (
                <g key={i} transform={`translate(${x} ${y})`} opacity={1 - Math.min(0.55, dist * 0.6)}>
                  <Relic kind={kind} s={s} frame={frame} seed={i + r * 10} />
                </g>
              );
            })}
            {/* the shelf board */}
            <rect x={x0} y={y} width={w} height={22 * scale} fill={WOOD} />
            <rect x={x0} y={y} width={w} height={6 * scale} fill={WOOD_HI} />
            <rect x={x0} y={y + 22 * scale} width={w} height={26 * scale} fill="#000" opacity={0.45} />
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- lamps

/** a hanging brass lantern. (x, y) = the lamp body; it hangs on a chain from above and sways */
export const Lantern: React.FC<{ frame: number; x: number; y: number; s?: number; seed?: number; glow?: number }> = ({ frame, x, y, s = 1, seed = 0, glow = 1 }) => {
  const sway = Math.sin(frame / 45 + seed) * 2.2;
  const flick = glow * (0.92 + Math.sin(frame / 2.3 + seed) * 0.04 + Math.sin(frame / 5.1 + seed) * 0.04);
  return (
    <g transform={`rotate(${sway} ${x} ${y - 900 * s})`}>
      <line x1={x} y1={y - 900 * s} x2={x} y2={y - 60 * s} stroke="#1a1214" strokeWidth={5 * s} />
      <Glow cx={x} cy={y} r={520 * s} color={LAMP} opacity={0.32 * flick} />
      <Glow cx={x} cy={y} r={180 * s} color={LAMP_HOT} opacity={0.6 * flick} />
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M -40 -60 L 40 -60 L 30 -76 L -30 -76 Z" fill="#7a5420" stroke={INK} strokeWidth={4} />
        <path d="M -44 -60 L 44 -60 L 52 40 L -52 40 Z" fill={LAMP_HOT} opacity={0.95 * flick} />
        <path d="M -44 -60 L 44 -60 L 52 40 L -52 40 Z" fill="none" stroke="#3a2610" strokeWidth={6} />
        <path d="M 0 -60 L 0 40 M -22 -60 L -26 40 M 22 -60 L 26 40" stroke="#3a2610" strokeWidth={4} />
        <path d="M -60 40 L 60 40 L 44 58 L -44 58 Z" fill="#7a5420" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-84} r={9} fill="none" stroke="#3a2610" strokeWidth={4} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- the counter

/** the counter seen from the front: top surface from y to y+depth, front panel below */
export const Counter: React.FC<{ x: number; y: number; w: number; depth?: number; front?: number; frame?: number }> = ({ x, y, w, depth = 60, front = 400 }) => {
  const topId = useUid('ctop');
  return (
    <g>
      <defs>
        <linearGradient id={topId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#5a3324" />
          <stop offset="50%" stopColor="#8a5236" />
          <stop offset="100%" stopColor="#4a2a1e" />
        </linearGradient>
      </defs>
      <path d={`M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + depth} L ${x} ${y + depth} Z`} fill={`url(#${topId})`} stroke={INK} strokeWidth={5} />
      <path d={`M ${x + 20} ${y + 14} L ${x + w - 20} ${y + 14}`} stroke="#d99a6a" strokeWidth={3} opacity={0.6} />
      <path d={`M ${x} ${y + depth} L ${x + w} ${y + depth} L ${x + w} ${y + depth + front} L ${x} ${y + depth + front} Z`} fill={WOOD_DARK} stroke={INK} strokeWidth={5} />
      {Array.from({ length: Math.floor(w / 200) }, (_, i) => (
        <rect key={i} x={x + 30 + i * 200} y={y + depth + 40} width={160} height={front - 80} rx={8} fill="none" stroke="#4a2c22" strokeWidth={6} />
      ))}
      <rect x={x} y={y + depth} width={w} height={30} fill="#000" opacity={0.35} />
    </g>
  );
};

// ---------------------------------------------------------------- the door (from inside)

/**
 * The shop door from inside, in a wall, centred on x, floor at y. `open` 0..1 swings it inward (to the left),
 * letting cold blue rain-light in. `children` is drawn in the doorway (a silhouette), behind the door leaf.
 */
export const Door: React.FC<{ frame: number; x: number; y: number; s?: number; open: number; children?: React.ReactNode; rain?: number }> = ({ frame, x, y, s = 1, open, children, rain = 1 }) => {
  const dw = 300 * s;
  const dh = 640 * s;
  const left = x - dw / 2;
  const top = y - dh;
  const leaf = Math.cos((open * Math.PI) / 2.2); // the leaf's apparent width
  const outId = useUid('outside');
  const clipId = useUid('doorclip');
  return (
    <g>
      <defs>
        <linearGradient id={outId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0c1a33" />
          <stop offset="60%" stopColor="#1d3a63" />
          <stop offset="100%" stopColor="#3a6a9a" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x={left} y={top} width={dw} height={dh} />
        </clipPath>
      </defs>
      {/* frame */}
      <rect x={left - 30 * s} y={top - 30 * s} width={dw + 60 * s} height={dh + 30 * s} fill={WOOD_DARK} stroke={INK} strokeWidth={5} />
      <rect x={left - 30 * s} y={top - 30 * s} width={dw + 60 * s} height={12 * s} fill={WOOD_HI} opacity={0.6} />
      {/* outside: rainy night, a street lamp far away */}
      <g clipPath={`url(#${clipId})`}>
        <rect x={left} y={top} width={dw} height={dh} fill={`url(#${outId})`} opacity={open > 0 ? 1 : 0} />
        {open > 0 && (
          <>
            <Glow cx={left + dw * 0.7} cy={top + dh * 0.25} r={160 * s} color="#cfe6ff" opacity={0.7} />
            <path d={`M ${left} ${top + dh * 0.72} L ${left + dw} ${top + dh * 0.66} L ${left + dw} ${top + dh} L ${left} ${top + dh} Z`} fill="#0a1424" />
            <g opacity={rain}>
              {Array.from({ length: 30 }, (_, i) => {
                const rx = left + random(`dr${i}`) * dw;
                const ry = top + ((random(`dy${i}`) * dh + frame * (30 + random(`dv${i}`) * 20)) % dh);
                return <line key={i} x1={rx} y1={ry} x2={rx - 6} y2={ry - 40 * s} stroke="#bfe0ff" strokeWidth={2} opacity={0.6} />;
              })}
            </g>
            {children}
          </>
        )}
      </g>
      {/* the door leaf: hinged on the left, swinging inward */}
      <g transform={`translate(${left} 0) scale(${Math.max(0.02, leaf)} 1) translate(${-left} 0)`}>
        <rect x={left} y={top} width={dw} height={dh} fill="#3a2219" stroke={INK} strokeWidth={6} />
        <rect x={left + 30 * s} y={top + 40 * s} width={dw - 60 * s} height={dh * 0.4} fill="#1f3550" stroke={INK} strokeWidth={5} />
        {/* frosted window glowing with the outside light */}
        <rect x={left + 30 * s} y={top + 40 * s} width={dw - 60 * s} height={dh * 0.4} fill="#5b8bc0" opacity={0.45} />
        <line x1={x} y1={top + 40 * s} x2={x} y2={top + 40 * s + dh * 0.4} stroke={INK} strokeWidth={5} />
        <line x1={left + 30 * s} y1={top + 40 * s + dh * 0.2} x2={left + dw - 30 * s} y2={top + 40 * s + dh * 0.2} stroke={INK} strokeWidth={5} />
        <rect x={left + 30 * s} y={top + dh * 0.55} width={dw - 60 * s} height={dh * 0.38} fill="none" stroke="#24140f" strokeWidth={6} />
        <circle cx={left + dw - 40 * s} cy={top + dh * 0.52} r={12 * s} fill="#d6ad55" stroke={INK} strokeWidth={4} />
        {/* the bolt */}
        <rect x={left + dw - 70 * s} y={top + dh * 0.47} width={50 * s} height={14 * s} rx={4} fill="#8a8a96" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};

/** the cold light the open door throws across the floor (a trapezoid fanning out towards the viewer) */
export const DoorSpill: React.FC<{ x: number; y: number; s?: number; open: number; reach?: number }> = ({ x, y, s = 1, open, reach = 700 }) => {
  if (open <= 0) return null;
  const id = useUid('spill');
  const w = 300 * s * open;
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={RIM} stopOpacity={0.55} />
          <stop offset="100%" stopColor={RIM} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`M ${x - 150 * s} ${y} L ${x - 150 * s + w} ${y} L ${x + w * 1.6} ${y + reach} L ${x - 300 * s} ${y + reach} Z`} fill={`url(#${id})`} />
    </g>
  );
};

// ---------------------------------------------------------------- the floor

export const Floor: React.FC<{ y: number; h: number; vanishX?: number }> = ({ y, h, vanishX = W / 2 }) => {
  const id = useUid('floor');
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a1a16" />
          <stop offset="100%" stopColor="#120b0a" />
        </linearGradient>
      </defs>
      <rect x={-200} y={y} width={W + 400} height={h} fill={`url(#${id})`} />
      {Array.from({ length: 13 }, (_, i) => {
        const fx = -600 + i * 190;
        return <line key={i} x1={vanishX + (fx - vanishX) * 0.25} y1={y} x2={fx} y2={y + h} stroke="#0b0606" strokeWidth={3} opacity={0.7} />;
      })}
      {[0.12, 0.3, 0.55, 0.85].map((k, i) => (
        <line key={i} x1={-200} y1={y + h * k} x2={W + 200} y2={y + h * k} stroke="#0b0606" strokeWidth={2} opacity={0.35} />
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- the glass display case

/**
 * A glass case on a dark wooden plinth, velvet inside. (x, y) = the centre of the velvet bed; `w` its width.
 * lid 0 = closed, 1 = open (raised). light 0..1 the case's own light humming on. `children` = the item on the velvet.
 */
export const GlassCase: React.FC<{ frame: number; x: number; y: number; w: number; lid: number; light: number; children?: React.ReactNode; lock?: number }> = ({ frame, x, y, w, lid, light, children, lock = 0 }) => {
  const h = w * 0.22;
  const left = x - w / 2;
  const velvetId = useUid('velvet');
  const glassId = useUid('glass');
  const hum = light * (0.9 + Math.sin(frame / 3) * 0.03);
  return (
    <g>
      <defs>
        <radialGradient id={velvetId} cx={0.5} cy={0.5} r={0.7}>
          <stop offset="0%" stopColor="#8a1a2c" />
          <stop offset="100%" stopColor="#3a0812" />
        </radialGradient>
        <linearGradient id={glassId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0.35} />
          <stop offset="40%" stopColor="#bfe6ff" stopOpacity={0.08} />
          <stop offset="60%" stopColor="#bfe6ff" stopOpacity={0.05} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0.25} />
        </linearGradient>
      </defs>
      {/* plinth */}
      <path d={`M ${left - 40} ${y + h * 0.6} L ${left + w + 40} ${y + h * 0.6} L ${left + w + 60} ${y + h * 0.6 + 140} L ${left - 60} ${y + h * 0.6 + 140} Z`} fill={WOOD_DARK} stroke={INK} strokeWidth={5} />
      <rect x={left - 40} y={y + h * 0.6} width={w + 80} height={14} fill={WOOD_HI} opacity={0.7} />
      {/* velvet bed */}
      <path d={`M ${left} ${y - h * 0.5} L ${left + w} ${y - h * 0.5} L ${left + w + 20} ${y + h * 0.6} L ${left - 20} ${y + h * 0.6} Z`} fill={`url(#${velvetId})`} stroke={INK} strokeWidth={5} />
      <Glow cx={x} cy={y} r={w * 0.7} ry={h * 2} color={LAMP_HOT} opacity={0.45 * hum} />
      {children}
      {/* glass box: back edges, then the lid */}
      <path d={`M ${left} ${y - h * 0.5} L ${left} ${y - h * 2.6} L ${left + w} ${y - h * 2.6} L ${left + w} ${y - h * 0.5}`} fill="none" stroke="#cfe6ff" strokeWidth={3} opacity={0.5} />
      <path d={`M ${left - 20} ${y + h * 0.6} L ${left - 20} ${y - h * 1.6} L ${left + w + 20} ${y - h * 1.6} L ${left + w + 20} ${y + h * 0.6} Z`} fill={`url(#${glassId})`} stroke="#d9efff" strokeWidth={4} opacity={0.95} />
      {/* the lid: hinged at the back, lifts up */}
      <g transform={`translate(0 ${-lid * h * 2.2})`}>
        <path d={`M ${left - 20} ${y - h * 1.6} L ${left} ${y - h * 2.6} L ${left + w} ${y - h * 2.6} L ${left + w + 20} ${y - h * 1.6} Z`} fill="#dff3ff" opacity={0.25} stroke="#e8f6ff" strokeWidth={4} />
        <path d={`M ${left + 30} ${y - h * 1.9} L ${left + w * 0.45} ${y - h * 2.4}`} stroke="#ffffff" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
      </g>
      {/* glass reflections */}
      <path d={`M ${left + w * 0.1} ${y + h * 0.4} L ${left + w * 0.28} ${y - h * 1.4}`} stroke="#ffffff" strokeWidth={10} opacity={0.25} strokeLinecap="round" />
      <path d={`M ${left + w * 0.18} ${y + h * 0.4} L ${left + w * 0.3} ${y - h * 0.6}`} stroke="#ffffff" strokeWidth={4} opacity={0.3} strokeLinecap="round" />
      {/* the lock on the front */}
      <g transform={`translate(${x} ${y + h * 0.6 + 50})`}>
        <rect x={-26} y={-26} width={52} height={52} rx={8} fill="#d6ad55" stroke={INK} strokeWidth={4} />
        <g transform={`rotate(${lock * 90})`}>
          <path d="M -4 -14 L 4 -14 L 4 14 L -4 14 Z" fill={INK} />
        </g>
      </g>
      {/* case light (a strip along the top) */}
      {light > 0 && <rect x={left} y={y - h * 1.6 - 8} width={w} height={6} fill={LAMP_HOT} opacity={hum} />}
    </g>
  );
};

// ---------------------------------------------------------------- the street outside (cold open)

/** The way down: a rainy night alley, stone steps, and at the bottom the shop's door under a hanging 質 sign.
 *  Drawn 1080 wide and `h` tall (the camera pans down it). */
export const Alley: React.FC<{ frame: number; h?: number; doorGlow?: number }> = ({ frame, h = 3400, doorGlow = 1 }) => {
  const skyId = useUid('sky');
  const stepId = useUid('step');
  const steps = 16;
  const stairTop = 1300;
  const stairBottom = h - 760;
  const doorY = h - 420;
  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#050913" />
          <stop offset="30%" stopColor="#0d1a33" />
          <stop offset="60%" stopColor="#101c2e" />
          <stop offset="100%" stopColor="#07090f" />
        </linearGradient>
        <linearGradient id={stepId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a4658" />
          <stop offset="100%" stopColor="#1a2130" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={h} fill={`url(#${skyId})`} />
      {/* moon behind clouds */}
      <Glow cx={700} cy={260} r={420} color="#9fc4ff" opacity={0.35} />
      <circle cx={700} cy={260} r={80} fill="#e6f0ff" opacity={0.9} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${-200 + ((frame * 0.6 + i * 500) % 1600)} ${200 + i * 70} c 80 -60 200 -60 260 0 c 60 -30 140 -20 180 20 c 40 0 80 20 90 50 l -540 0 Z`} fill="#0b1426" opacity={0.85} />
      ))}
      {/* rooftops and buildings on both sides, windows lit */}
      {[
        [-40, 520, 360],
        [260, 700, 160],
        [700, 560, 220],
        [880, 460, 260],
      ].map(([bx, by, bw], i) => (
        <g key={i}>
          <path d={`M ${bx} ${by} L ${bx + bw / 2} ${by - 90} L ${bx + bw} ${by} L ${bx + bw} ${h} L ${bx} ${h} Z`} fill={i % 2 ? '#0b0f1a' : '#0e1322'} stroke="#05070c" strokeWidth={4} />
          {Array.from({ length: 6 }, (_, k) =>
            random(`win${i}-${k}`) > 0.45 ? (
              <g key={k}>
                <rect x={bx + 30 + (k % 2) * (bw / 2 - 20)} y={by + 60 + Math.floor(k / 2) * 150} width={44} height={66} fill="#ffb45e" opacity={0.75} />
                <Glow cx={bx + 52 + (k % 2) * (bw / 2 - 20)} cy={by + 93 + Math.floor(k / 2) * 150} r={90} color="#ffb45e" opacity={0.25} />
              </g>
            ) : null,
          )}
        </g>
      ))}
      {/* the alley walls closing in */}
      <path d={`M 0 ${stairTop - 200} L 260 ${stairTop} L 230 ${h} L 0 ${h} Z`} fill="#101522" stroke="#05070c" strokeWidth={5} />
      <path d={`M ${W} ${stairTop - 200} L ${W - 260} ${stairTop} L ${W - 230} ${h} L ${W} ${h} Z`} fill="#0c111c" stroke="#05070c" strokeWidth={5} />
      {Array.from({ length: 14 }, (_, i) => (
        <g key={i}>
          <line x1={0} y1={stairTop + i * 140} x2={240} y2={stairTop + i * 140 + 20} stroke="#1c2436" strokeWidth={3} />
          <line x1={W} y1={stairTop + i * 140} x2={W - 240} y2={stairTop + i * 140 + 20} stroke="#1a2232" strokeWidth={3} />
        </g>
      ))}
      {/* a paper lantern on the wall halfway down */}
      <g transform={`translate(220 ${stairTop + 520})`}>
        <Glow cx={0} cy={0} r={260} color={LAMP} opacity={0.4} />
        <ellipse rx={40} ry={56} fill="#e0503c" stroke={INK} strokeWidth={4} />
        <ellipse rx={40} ry={56} fill={LAMP_HOT} opacity={0.35} />
        <path d="M -40 -20 L 40 -20 M -40 20 L 40 20" stroke="#7a1f18" strokeWidth={3} />
      </g>
      {/* stone steps going down: dark wet treads, deep risers, joints, the door's warm light on the lowest ones */}
      {Array.from({ length: steps }, (_, i) => {
        const k = i / steps;
        const y = stairTop + k * (stairBottom - stairTop);
        const sh = (stairBottom - stairTop) / steps;
        const inset = 262 - k * 24;
        const warm = Math.pow(k, 2.2);
        return (
          <g key={i}>
            <rect x={inset} y={y} width={W - inset * 2} height={sh * 0.3} fill="#2a3444" />
            <rect x={inset} y={y + sh * 0.3} width={W - inset * 2} height={sh * 0.7} fill="#121822" />
            <rect x={inset} y={y + sh * 0.3} width={W - inset * 2} height={sh * 0.7} fill={LAMP} opacity={0.16 * warm} />
            <line x1={inset} y1={y + 1} x2={W - inset} y2={y + 1} stroke="#7f98ba" strokeWidth={2.5} opacity={0.55} />
            <line x1={inset} y1={y + sh * 0.3} x2={W - inset} y2={y + sh * 0.3} stroke="#05070c" strokeWidth={3} />
            {[0, 1, 2].map((j) => {
              const jx = inset + (0.15 + random(`jt${i}-${j}`) * 0.7) * (W - inset * 2);
              return <line key={j} x1={jx} y1={y} x2={jx} y2={y + sh * 0.3} stroke="#141a24" strokeWidth={3} />;
            })}
            {/* moss and wet shine at the edges */}
            <ellipse cx={inset + 14} cy={y + sh * 0.28} rx={26} ry={8} fill="#2f4a32" opacity={0.8} />
            <ellipse cx={W - inset - 18} cy={y + sh * 0.28} rx={20} ry={7} fill="#2f4a32" opacity={0.7} />
            {random(`pud${i}`) > 0.45 && <ellipse cx={inset + 60 + random(`pux${i}`) * (W - inset * 2 - 120)} cy={y + sh * 0.15} rx={70} ry={7} fill={warm > 0.2 ? '#ffb45e' : '#9fc4ff'} opacity={0.2 + 0.25 * warm} />}
          </g>
        );
      })}
      {/* the shop entrance */}
      <g>
        <rect x={170} y={stairBottom} width={W - 340} height={h - stairBottom} fill="#120c0e" />
        <Glow cx={W / 2} cy={doorY} r={520} color={LAMP} opacity={0.55 * doorGlow} />
        {/* door */}
        <rect x={W / 2 - 170} y={doorY - 300} width={340} height={480} fill="#2e1a14" stroke={INK} strokeWidth={6} />
        <rect x={W / 2 - 140} y={doorY - 270} width={280} height={190} fill={LAMP_HOT} opacity={0.75 * doorGlow} />
        <line x1={W / 2} y1={doorY - 270} x2={W / 2} y2={doorY - 80} stroke={INK} strokeWidth={6} />
        <line x1={W / 2 - 140} y1={doorY - 175} x2={W / 2 + 140} y2={doorY - 175} stroke={INK} strokeWidth={6} />
        <rect x={W / 2 - 172} y={doorY + 170} width={344} height={10} fill={LAMP_HOT} opacity={0.8 * doorGlow} />
        {/* the shop's sign, swinging on two chains above the door: 質 (the pawnbroker's mark) + ANIME PAWN SHOP */}
        <line x1={W / 2 - 270} y1={doorY - 560} x2={W / 2 + 270} y2={doorY - 560} stroke="#1a1214" strokeWidth={14} strokeLinecap="round" />
        <g transform={`rotate(${Math.sin(frame / 26) * 2.6} ${W / 2} ${doorY - 560})`}>
          <line x1={W / 2 - 200} y1={doorY - 560} x2={W / 2 - 200} y2={doorY - 500} stroke="#1a1214" strokeWidth={5} strokeDasharray="10 5" />
          <line x1={W / 2 + 200} y1={doorY - 560} x2={W / 2 + 200} y2={doorY - 500} stroke="#1a1214" strokeWidth={5} strokeDasharray="10 5" />
          <Glow cx={W / 2} cy={doorY - 440} r={300} ry={120} color={LAMP} opacity={0.3 * doorGlow} />
          <rect x={W / 2 - 250} y={doorY - 500} width={500} height={124} rx={10} fill="#3a2219" stroke="#d6ad55" strokeWidth={6} />
          <rect x={W / 2 - 238} y={doorY - 488} width={476} height={100} rx={6} fill="none" stroke="#d6ad55" strokeWidth={2} opacity={0.55} />
          <text x={W / 2 - 192} y={doorY - 412} fontSize={68} textAnchor="middle" fill="#f0d38a" fontFamily="'Yu Mincho', 'MS Mincho', serif" fontWeight={700}>
            質
          </text>
          <line x1={W / 2 - 146} y1={doorY - 478} x2={W / 2 - 146} y2={doorY - 398} stroke="#d6ad55" strokeWidth={2} opacity={0.6} />
          <text x={W / 2 + 40} y={doorY - 447} fontSize={40} textAnchor="middle" fill="#f0d38a" fontFamily="var(--pa-sign), serif" fontWeight={800} letterSpacing={5}>
            ANIME
          </text>
          <text x={W / 2 + 40} y={doorY - 404} fontSize={32} textAnchor="middle" fill="#f0d38a" fontFamily="var(--pa-sign), serif" fontWeight={800} letterSpacing={4}>
            PAWN SHOP
          </text>
        </g>
      </g>
    </g>
  );
};

export { WOOD, WOOD_DARK, WOOD_HI, WALL };
