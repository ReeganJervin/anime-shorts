import React from 'react';
import { interpolate, random, useCurrentFrame } from 'remotion';
import { INK, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';
import { useViewBox } from '../widgets/size';

// Eight Gates props: the gate ladder, gate locks on the chakra network, the gate aura, Madara's silhouette,
// Guy's Night Guy dragon kick, and Naruto's Six Paths glow.

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

export const GATE_NAMES = ['OPENING', 'HEALING', 'LIFE', 'PAIN', 'LIMIT', 'VIEW', 'WONDER', 'DEATH'] as const;

/** A gate door, w x h at (x, y) top-left. `open` 0..1 swings it open onto a burst; `death` paints it red. */
const Door: React.FC<{ x: number; y: number; w: number; h: number; open: number; death?: boolean }> = ({ x, y, w, h, open, death }) => {
  const o = c01(open);
  const leaf = w / 2;
  const fill = death ? MANGA_SPOT : INK;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={o > 0 ? fill : PAPER} stroke={INK} strokeWidth={6} />
      {o > 0 &&
        Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2;
          const cx = x + w / 2;
          const cy = y + h / 2;
          return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * w * 0.45 * o} y2={cy + Math.sin(a) * h * 0.45 * o} stroke={PAPER} strokeWidth={4} opacity={0.8} />;
        })}
      {/* two door leaves folding back */}
      <rect x={x} y={y} width={leaf * (1 - o * 0.85)} height={h} fill={PAPER} stroke={INK} strokeWidth={5} />
      <rect x={x + w - leaf * (1 - o * 0.85)} y={y} width={leaf * (1 - o * 0.85)} height={h} fill={PAPER} stroke={INK} strokeWidth={5} />
      {o < 0.2 && <circle cx={x + w / 2} cy={y + h / 2} r={Math.min(w, h) * 0.08} fill={INK} />}
    </g>
  );
};

/**
 * The eight gates as a ladder, gate 1 at the bottom and Death at the top.
 * `lit` 0..8 = how many are open (fractions animate the next door).
 * Full size shows numbers + names; `compact` draws a horizontal row of small doors instead.
 */
export const GateLadder: React.FC<{ lit: number; top: number; bottom?: number; compact?: boolean; x?: number; w?: number }> = ({ lit, top, bottom = 1700, compact = false, x = 540, w = 760 }) => {
  if (compact) {
    const dw = 96;
    const gap = 14;
    const total = 8 * dw + 7 * gap;
    const left = x - total / 2;
    return (
      <Svg>
        {GATE_NAMES.map((name, i) => {
          const dx = left + i * (dw + gap);
          return (
            <g key={name}>
              <Door x={dx} y={top} w={dw} h={120} open={lit - i} death={i === 7} />
              <text x={dx + dw / 2} y={top + 160} textAnchor="middle" fontFamily={SFX_FONT} fontSize={34} fill={lit - i > 0.5 ? (i === 7 ? MANGA_SPOT : INK) : '#9a978f'}>
                {i + 1}
              </text>
            </g>
          );
        })}
      </Svg>
    );
  }
  const rowH = (bottom - top) / 8;
  const doorH = rowH * 0.78;
  const doorW = doorH * 0.8;
  const left = x - w / 2;
  return (
    <Svg>
      <line x1={left + 60} y1={top} x2={left + 60} y2={bottom} stroke={INK} strokeWidth={6} opacity={0.3} />
      {GATE_NAMES.map((name, i) => {
        const y = bottom - (i + 1) * rowH + (rowH - doorH) / 2;
        const k = c01(lit - i);
        const death = i === 7;
        return (
          <g key={name} opacity={0.45 + 0.55 * c01(k * 3)}>
            <text x={left + 60} y={y + doorH * 0.68} textAnchor="middle" fontFamily={SFX_FONT} fontSize={doorH * 0.56} fill={k > 0.5 ? (death ? MANGA_SPOT : INK) : '#9a978f'}>
              {i + 1}
            </text>
            <Door x={left + 130} y={y} w={doorW} h={doorH} open={k} death={death} />
            <text
              x={left + 150 + doorW}
              y={y + doorH * 0.7}
              fontFamily={SFX_FONT}
              fontSize={doorH * 0.62}
              letterSpacing={3}
              fill={k > 0.5 ? (death ? MANGA_SPOT : INK) : '#9a978f'}
              transform={`translate(${(1 - c01(k * 2)) * 30} 0)`}
            >
              {name}
            </text>
          </g>
        );
      })}
    </Svg>
  );
};

/** Padlocks at the eight gates, in the same 300 x 600 body box as ChakraNetwork (centred on x, y, `size` tall). `opened` 0..8. */
export const GateLocks: React.FC<{ x: number; y: number; size?: number; show?: number; opened?: number }> = ({ x, y, size = 820, show = 1, opened = 0 }) => {
  const P: [number, number][] = [
    [150, 64], [150, 108], [150, 162], [150, 206], [150, 252], [150, 298], [150, 344], [186, 226],
  ];
  return (
    <svg viewBox="0 0 300 600" width={size * 0.5} height={size} style={{ position: 'absolute', left: x - size * 0.25, top: y - size / 2, overflow: 'visible' }}>
      {P.map(([px, py], i) => {
        const s = c01(show * 8 - i);
        if (s <= 0) return null;
        const op = c01(opened - i);
        const red = i === 7;
        return (
          <g key={i} transform={`translate(${px} ${py}) scale(${0.6 + 0.4 * s})`} opacity={s}>
            <path d={`M -8 -2 L -8 ${-12 - op * 8} Q -8 ${-22 - op * 8} 0 ${-22 - op * 8} Q 8 ${-22 - op * 8} 8 ${-12 - op * 8} L 8 ${-6 - op * 8}`} fill="none" stroke={INK} strokeWidth={3.5} />
            <rect x={-12} y={-4} width={24} height={20} rx={3} fill={red ? MANGA_SPOT : op > 0.5 ? PAPER : INK} stroke={INK} strokeWidth={2.5} />
          </g>
        );
      })}
    </svg>
  );
};

/** Flickering gate aura (rising steam tongues) behind a character, centred on (x, y). `level` 0..8 grows it; level 8 turns it red. */
export const GateAura: React.FC<{ x: number; y: number; w?: number; level: number; red?: boolean }> = ({ x, y, w = 560, level, red }) => {
  const frame = useCurrentFrame();
  if (level <= 0) return null;
  const k = c01(level / 8);
  const color = red ? MANGA_SPOT : INK;
  const R = w * (0.42 + 0.25 * k);
  return (
    <Svg>
      {Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2;
        const flick = Math.sin(frame / 3 + i * 1.7) * 0.5 + 0.5;
        const len = R * (0.35 + 0.45 * k) * (0.6 + 0.4 * flick);
        const bx = x + Math.cos(a) * R * 0.75;
        const by = y + Math.sin(a) * R * 0.95;
        const tx = bx + Math.cos(a) * len * 0.4;
        const ty = by - len * (0.7 + 0.3 * Math.abs(Math.sin(a)));
        return (
          <path
            key={i}
            d={`M ${bx - 18} ${by} Q ${(bx + tx) / 2 - 24} ${(by + ty) / 2} ${tx} ${ty} Q ${(bx + tx) / 2 + 24} ${(by + ty) / 2} ${bx + 18} ${by} Z`}
            fill={color}
            opacity={0.18 + 0.3 * k}
          />
        );
      })}
      {/* steam wisps */}
      {Array.from({ length: 10 }, (_, i) => {
        const ph = ((frame * 0.03 + random(`ga${i}`)) % 1);
        const sx = x + (random(`gx${i}`) - 0.5) * R * 1.6;
        const sy = y + R * 0.6 - ph * R * 2.2;
        return <circle key={`s${i}`} cx={sx} cy={sy} r={14 + 20 * ph} fill="none" stroke={color} strokeWidth={4} opacity={(1 - ph) * 0.5 * k} />;
      })}
    </Svg>
  );
};

const PERSON =
  'M 150 22 C 186 22 204 50 204 80 C 204 112 186 136 150 136 C 114 136 96 112 96 80 C 96 50 114 22 150 22 Z M 128 140 L 172 140 L 176 158 Q 232 164 244 196 L 284 352 Q 290 372 272 376 Q 258 378 254 362 L 222 252 L 214 330 L 226 584 L 186 600 L 156 400 L 144 400 L 114 600 L 74 584 L 86 330 L 78 252 L 46 362 Q 42 378 28 376 Q 10 372 16 352 L 56 196 Q 68 164 124 158 Z';

/** Madara as a dark silhouette with his long, wild mane. Centred on (x, y). `crack` 0..1 splits him with red cracks; `hit` shakes. */
export const MadaraSilhouette: React.FC<{ x: number; y: number; size?: number; crack?: number; hit?: number }> = ({ x, y, size = 760, crack = 0, hit = 0 }) => {
  const shake = hit > 0 && hit < 1 ? Math.sin(hit * 40) * 16 * (1 - hit) : 0;
  const cracks = Array.from({ length: 7 }, (_, i) => {
    let px = 150;
    let py = 230;
    const a = -Math.PI / 2 + (i / 6) * Math.PI * 1.6 - 0.3;
    const pts = [`${px},${py}`];
    for (let k = 0; k < 6; k++) {
      px += Math.cos(a) * 26 + (random(`mc${i}${k}`) - 0.5) * 30;
      py += Math.sin(a) * 34 + (random(`md${i}${k}`) - 0.5) * 30;
      pts.push(`${px},${py}`);
    }
    return pts.join(' ');
  });
  return (
    <svg viewBox="0 0 300 600" width={size * 0.5} height={size} style={{ position: 'absolute', left: x - size * 0.25 + shake, top: y - size / 2, overflow: 'visible' }}>
      {/* the mane, behind the body */}
      <path d="M 92 70 Q 60 120 40 260 L 76 220 L 70 320 L 110 250 L 120 330 L 150 240 L 180 330 L 190 250 L 230 320 L 224 220 L 260 260 Q 240 120 208 70 Q 150 10 92 70 Z" fill="#1d1d24" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={PERSON} fill="#2b2b33" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* spiky fringe */}
      <path d="M 100 70 L 120 30 L 136 64 L 152 22 L 168 64 L 186 30 L 202 72 Q 150 40 100 70 Z" fill="#1d1d24" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {crack > 0 &&
        cracks.map((p, i) => (
          <polyline key={i} points={p} fill="none" stroke={MANGA_SPOT} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - c01(crack * 1.4 - i * 0.06))} />
        ))}
    </svg>
  );
};

/**
 * Night Guy: a red dragon-shaped trail of energy from (x1, y1) to (x2, y2). `t` 0..1 = how far the kick has travelled.
 */
export const DragonKick: React.FC<{ x1: number; y1: number; x2: number; y2: number; t: number }> = ({ x1, y1, x2, y2, t }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  const N = 26;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const f = (i / N) * t;
    const wav = Math.sin(f * Math.PI * 3 - frame / 3) * 90 * Math.sin(Math.PI * Math.min(1, f / Math.max(t, 0.01)));
    return [x1 + dx * f + nx * wav, y1 + dy * f + ny * wav] as [number, number];
  });
  const d = `M ${pts.map((p) => p.join(' ')).join(' L ')}`;
  const [hx, hy] = pts[N];
  const [px, py] = pts[N - 1];
  const ang = (Math.atan2(hy - py, hx - px) * 180) / Math.PI;
  return (
    <Svg>
      <path d={d} fill="none" stroke={INK} strokeWidth={130} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={MANGA_SPOT} strokeWidth={104} strokeLinecap="round" strokeLinejoin="round" />
      {/* scales */}
      <path d={d} fill="none" stroke={INK} strokeWidth={8} strokeDasharray="18 34" opacity={0.6} />
      {/* dragon head */}
      <g transform={`translate(${hx} ${hy}) rotate(${ang})`}>
        <path d="M -40 -80 L 90 -30 L 140 0 L 90 30 L -40 80 Z" fill={MANGA_SPOT} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <path d="M -30 -78 L -90 -150 L 0 -70 Z M -30 78 L -90 150 L 0 70 Z" fill={MANGA_SPOT} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <circle cx={50} cy={-26} r={12} fill={PAPER} stroke={INK} strokeWidth={5} />
        <path d="M 60 6 L 140 0 L 60 18" fill={PAPER} stroke={INK} strokeWidth={4} />
      </g>
    </Svg>
  );
};

/** Naruto's Six Paths glow at (x, y): warm rays and the ring of black truth-seeking orbs. `t` 0..1. */
export const SixPathsGlow: React.FC<{ x: number; y: number; r?: number; t: number }> = ({ x, y, r = 200, t }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  const k = interpolate(t, [0, 1], [0.3, 1]);
  return (
    <Svg opacity={c01(t * 2)}>
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + frame / 60;
        return <line key={i} x1={x + Math.cos(a) * r * 0.5 * k} y1={y + Math.sin(a) * r * 0.5 * k} x2={x + Math.cos(a) * r * 1.3 * k} y2={y + Math.sin(a) * r * 1.3 * k} stroke={INK} strokeWidth={i % 2 ? 4 : 8} opacity={0.4} strokeLinecap="round" />;
      })}
      <circle cx={x} cy={y} r={r * 0.45 * k} fill={PAPER} stroke={INK} strokeWidth={8} />
      <circle cx={x} cy={y} r={r * 0.3 * k} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 - frame / 40;
        return <circle key={`o${i}`} cx={x + Math.cos(a) * r * 0.85 * k} cy={y + Math.sin(a) * r * 0.85 * k} r={r * 0.08} fill={INK} />;
      })}
    </Svg>
  );
};
