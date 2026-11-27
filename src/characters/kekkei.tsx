import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useStyle } from '../engine/context';
import { INK, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';
import { useViewBox } from '../widgets/size';

// Kekkei Genkai props: Sharingan + Byakugan close-ups, Wood / Ice / Lava effects, combo badges,
// family tree, chakra helix. Positioned on the 1080 x 1920 canvas.

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
    {children}
  </svg>
);

/** Close-up Sharingan eye. Keeps its red even in manga style (the one spot colour). */
export const SharinganEye: React.FC<{ x: number; y: number; size?: number; tomoe?: 1 | 2 | 3; spin?: number; open?: number }> = ({ x, y, size = 620, tomoe = 3, spin = 1, open = 1 }) => {
  const frame = useCurrentFrame();
  const rot = frame * 2.2 * spin;
  const o = Math.max(0.05, open);
  return (
    <svg viewBox="-160 -100 320 200" width={size} height={size * 0.625} style={{ position: 'absolute', left: x - size / 2, top: y - size * 0.3125, overflow: 'visible' }}>
      <defs>
        <clipPath id="shar-clip">
          <path d={`M -150 0 Q 0 ${-110 * o} 150 0 Q 0 ${110 * o} -150 0 Z`} />
        </clipPath>
      </defs>
      <path d={`M -150 0 Q 0 ${-110 * o} 150 0 Q 0 ${110 * o} -150 0 Z`} fill="#ffffff" stroke={INK} strokeWidth={7} />
      <g clipPath="url(#shar-clip)">
        <circle r={62} fill={MANGA_SPOT} stroke={INK} strokeWidth={5} />
        <circle r={38} fill="none" stroke={INK} strokeWidth={3} opacity={0.85} />
        <circle r={14} fill={INK} />
        <g transform={`rotate(${rot})`}>
          {Array.from({ length: tomoe }, (_, i) => (
            <g key={i} transform={`rotate(${(i * 360) / tomoe}) translate(0 -38)`}>
              <circle r={9} fill={INK} />
              <path d="M 6 -4 Q 22 2 12 18" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            </g>
          ))}
        </g>
        <circle cx={-22} cy={-24} r={9} fill="#ffffff" opacity={0.9} />
      </g>
      <path d={`M -158 -2 Q 0 ${-122 * o} 158 -2`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

/** Close-up Byakugan: pale, pupil-less eye with bulging veins at the sides. `veins` 0..1. */
export const ByakuganEye: React.FC<{ x: number; y: number; size?: number; veins?: number }> = ({ x, y, size = 620, veins = 1 }) => {
  const manga = useStyle() === 'manga';
  const v = Math.max(0, Math.min(1, veins));
  const vein = (side: 1 | -1, i: number) => {
    const sx = side * (150 + i * 4);
    const sy = -30 + i * 26;
    return `M ${sx} ${sy} q ${side * 20 * v} ${-12 * v} ${side * 40 * v} ${-4 * v} t ${side * 34 * v} ${-14 * v}`;
  };
  return (
    <svg viewBox="-200 -110 400 220" width={size * 1.25} height={size * 0.69} style={{ position: 'absolute', left: x - size * 0.625, top: y - size * 0.345, overflow: 'visible' }}>
      <path d="M -150 0 Q 0 -110 150 0 Q 0 110 -150 0 Z" fill="#ffffff" stroke={INK} strokeWidth={7} />
      <circle r={62} fill={manga ? '#ece9f4' : '#e9e4ff'} stroke={INK} strokeWidth={4} opacity={0.95} />
      <circle r={44} fill="none" stroke={INK} strokeWidth={2} opacity={0.3} />
      <circle cx={-20} cy={-22} r={8} fill="#ffffff" />
      <path d="M -158 -2 Q 0 -122 158 -2" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      {v > 0 &&
        [-1, 1].map((side) =>
          [0, 1, 2].map((i) => <path key={`${side}${i}`} d={vein(side as 1 | -1, i)} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={v} />),
        )}
    </svg>
  );
};

/** Wood Release: roots burst from the ground at (x, ground) and grow into a tree. `t` 0..1. */
export const WoodRoots: React.FC<{ x: number; ground: number; t: number; height?: number }> = ({ x, ground, t, height = 760 }) => {
  const manga = useStyle() === 'manga';
  if (t <= 0) return null;
  const fill = manga ? PAPER : '#8a5a33';
  const grow = Math.min(1, t * 1.3);
  const crown = Math.max(0, (t - 0.55) / 0.45);
  const top = ground - height * grow;
  return (
    <Svg>
      {/* roots */}
      {[-1, 1].map((s) =>
        [0, 1].map((i) => (
          <path key={`${s}${i}`} d={`M ${x + s * 30} ${ground - 40} Q ${x + s * (120 + i * 60) * grow} ${ground - 10} ${x + s * (220 + i * 90) * grow} ${ground + 40}`} fill="none" stroke={INK} strokeWidth={30 - i * 8} strokeLinecap="round" />
        )),
      )}
      {/* trunk */}
      <path d={`M ${x - 70} ${ground} Q ${x - 40} ${(ground + top) / 2} ${x - 34} ${top} L ${x + 34} ${top} Q ${x + 40} ${(ground + top) / 2} ${x + 70} ${ground} Z`} fill={fill} stroke={INK} strokeWidth={9} />
      {[0.2, 0.5, 0.8].map((k, i) => (
        <path key={i} d={`M ${x - 40 + i * 30} ${ground - 20} Q ${x - 30 + i * 30} ${ground - (ground - top) * k} ${x - 20 + i * 20} ${top + 30}`} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
      ))}
      {/* branches + leaf clusters */}
      {crown > 0 &&
        [
          [-1, 0.3],
          [1, 0.45],
          [-1, 0.6],
          [1, 0.15],
        ].map(([s, k], i) => {
          const by = top + (ground - top) * (k as number) * 0.6;
          const len = 200 * crown;
          return (
            <g key={i}>
              <path d={`M ${x} ${by} Q ${x + (s as number) * len * 0.6} ${by - 40} ${x + (s as number) * len} ${by - 90 * crown}`} fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
              <circle cx={x + (s as number) * len} cy={by - 90 * crown} r={70 * crown} fill={manga ? '#ffffff' : '#57b85f'} stroke={INK} strokeWidth={6} />
            </g>
          );
        })}
      {crown > 0 && <circle cx={x} cy={top - 40 * crown} r={120 * crown} fill={manga ? '#ffffff' : '#57b85f'} stroke={INK} strokeWidth={7} />}
    </Svg>
  );
};

/** Haku's ice mirrors forming a dome around (cx, cy). `t` 0..1 = how many have formed. */
export const IceMirrors: React.FC<{ cx: number; cy: number; t: number; count?: number; r?: number }> = ({ cx, cy, t, count = 9, r = 380 }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  return (
    <Svg>
      {Array.from({ length: count }, (_, i) => {
        const k = Math.max(0, Math.min(1, t * count - i));
        if (k <= 0) return null;
        const a = Math.PI + (i / (count - 1)) * Math.PI;
        const mx = cx + Math.cos(a) * r;
        const my = cy + Math.sin(a) * r * 0.8;
        const w = 120 * k;
        const h = 190 * k;
        const shine = (frame + i * 7) % 40 < 6;
        return (
          <g key={i} transform={`translate(${mx} ${my}) rotate(${(a * 180) / Math.PI + 90})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={manga ? '#ffffff' : '#d9f2ff'} stroke={INK} strokeWidth={6} />
            <path d={`M ${-w / 2 + 14} ${-h / 2 + 18} L ${-w / 2 + 38} ${-h / 2 + 18} L ${-w / 2 + 14} ${-h / 2 + 60} Z`} fill={shine ? INK : '#9fd4ff'} opacity={manga ? 0.35 : 0.8} />
          </g>
        );
      })}
    </Svg>
  );
};

/** Bubbling lava blob. `t` 0..1 grows it. */
export const LavaBlob: React.FC<{ x: number; y: number; r?: number; t: number }> = ({ x, y, r = 240, t }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  if (t <= 0) return null;
  const R = r * t;
  const pts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const wob = 1 + Math.sin(frame / 5 + i * 1.3) * 0.06 + (i % 3 === 0 ? 0.08 : 0);
    pts.push(`${x + Math.cos(a) * R * wob},${y + Math.sin(a) * R * 0.75 * wob}`);
  }
  return (
    <Svg>
      <defs>
        <pattern id="lava-tone" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="5.5" cy="5.5" r="3" fill={INK} />
        </pattern>
      </defs>
      <path d={`M ${pts.join(' L ')} Z`} fill={manga ? 'url(#lava-tone)' : '#ff5a1f'} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {Array.from({ length: 6 }, (_, i) => {
        const ph = ((frame + i * 13) % 40) / 40;
        const bx = x + (random(`lv${i}`) - 0.5) * R * 1.3;
        const by = y - R * 0.3 + (random(`lw${i}`) - 0.5) * R * 0.6 - ph * 40;
        return <circle key={i} cx={bx} cy={by} r={(10 + random(`lr${i}`) * 18) * (1 - ph)} fill={manga ? PAPER : '#ffd27a'} stroke={INK} strokeWidth={4} />;
      })}
      {[-0.5, 0.1, 0.6].map((k, i) => (
        <path key={`d${i}`} d={`M ${x + k * R} ${y + R * 0.7} q -10 40 0 ${50 + i * 20} q 10 -20 0 ${-(50 + i * 20)}`} fill={manga ? INK : '#ff5a1f'} stroke={INK} strokeWidth={3} />
      ))}
    </Svg>
  );
};

export type Combo = 'wood' | 'ice' | 'lava';

/** Badge for a combined nature (Kekkei Genkai). */
export const ComboBadge: React.FC<{ kind: Combo; x: number; y: number; size?: number; scale?: number; label?: boolean }> = ({ kind, x, y, size = 260, scale = 1, label = true }) => {
  const manga = useStyle() === 'manga';
  if (scale <= 0.01) return null;
  const s = size * scale;
  const sym =
    kind === 'wood' ? (
      <g fill={manga ? INK : '#ffffff'}>
        <path d="M -12 80 L -12 10 L 12 10 L 12 80 Z" />
        <circle cy={-20} r={52} />
        <circle cx={-42} cy={6} r={30} />
        <circle cx={42} cy={6} r={30} />
      </g>
    ) : kind === 'ice' ? (
      <g stroke={manga ? INK : '#ffffff'} strokeWidth={12} strokeLinecap="round">
        {[0, 60, 120].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <line x1={0} y1={-84} x2={0} y2={84} />
            <line x1={0} y1={-56} x2={-20} y2={-76} />
            <line x1={0} y1={-56} x2={20} y2={-76} />
            <line x1={0} y1={56} x2={-20} y2={76} />
            <line x1={0} y1={56} x2={20} y2={76} />
          </g>
        ))}
      </g>
    ) : (
      <g fill={manga ? INK : '#ffffff'}>
        <path d="M -70 10 C -70 -50 -20 -70 0 -40 C 20 -76 76 -50 70 10 C 66 50 30 64 0 60 C -30 64 -70 50 -70 10 Z" />
        <circle cx={-30} cy={76} r={12} />
        <circle cx={24} cy={84} r={9} />
      </g>
    );
  return (
    <>
      <svg viewBox="-130 -130 260 260" width={s} height={s} style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible' }}>
        <circle r={124} fill="none" stroke={MANGA_SPOT} strokeWidth={12} />
        <circle r={112} fill={manga ? PAPER : kind === 'wood' ? '#57b85f' : kind === 'ice' ? '#7fd0ff' : '#ff5a1f'} stroke={INK} strokeWidth={10} />
        {sym}
      </svg>
      {label && (
        <div style={{ position: 'absolute', left: x, top: y + s * 0.55, transform: 'translateX(-50%)', fontFamily: SFX_FONT, fontSize: Math.max(40, s * 0.2), letterSpacing: 2, color: MANGA_SPOT, whiteSpace: 'nowrap', WebkitTextStroke: `5px ${PAPER}`, paintOrder: 'stroke fill' }}>
          {kind.toUpperCase()}
        </div>
      )}
    </>
  );
};

/** Simple family tree; the highlighted line (`glow` 0..1) runs from the top ancestor to the bottom child. */
export const FamilyTree: React.FC<{ cx?: number; top?: number; glow?: number; t?: number }> = ({ cx = 540, top = 560, glow = 1, t = 1 }) => {
  const manga = useStyle() === 'manga';
  const rows = [[0], [-240, 240], [-360, -120, 120, 360], [-120]];
  const ys = rows.map((_, i) => top + i * 260);
  const node = (x: number, y: number, hi: boolean, key: string, k: number) => (
    <g key={key} opacity={k}>
      <circle cx={x} cy={y} r={hi ? 58 : 48} fill={hi && glow > 0 ? MANGA_SPOT : manga ? PAPER : '#e8ecf5'} stroke={INK} strokeWidth={7} />
      <circle cx={x} cy={y - 10} r={14} fill={INK} opacity={hi ? 0.9 : 0.5} />
      <path d={`M ${x - 22} ${y + 26} Q ${x} ${y} ${x + 22} ${y + 26}`} fill={INK} opacity={hi ? 0.9 : 0.5} />
    </g>
  );
  const hiPath = [cx, cx - 240, cx - 120, cx - 120];
  return (
    <Svg>
      {rows.slice(1).map((row, ri) =>
        row.map((dx) => {
          const parent = rows[ri].reduce((best, p) => (Math.abs(p - dx) < Math.abs(best - dx) ? p : best), rows[ri][0]);
          const hi = cx + parent === hiPath[ri] && cx + dx === hiPath[ri + 1];
          return (
            <line
              key={`${ri}${dx}`}
              x1={cx + parent}
              y1={ys[ri]}
              x2={cx + dx}
              y2={ys[ri + 1]}
              stroke={hi && glow > 0 ? MANGA_SPOT : INK}
              strokeWidth={hi ? 12 : 6}
              opacity={Math.max(0, Math.min(1, t * 4 - ri))}
            />
          );
        }),
      )}
      {rows.map((row, ri) => row.map((dx) => node(cx + dx, ys[ri], hiPath[ri] === cx + dx, `n${ri}${dx}`, Math.max(0, Math.min(1, t * 4 - ri + 0.5)))))}
    </Svg>
  );
};

/** Chakra "DNA" helix, the bloodline being passed down. */
export const ChakraHelix: React.FC<{ x: number; y: number; h?: number; t?: number }> = ({ x, y, h = 900, t = 1 }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  const n = 16;
  const ph = frame / 8;
  const shown = Math.round(n * Math.max(0, Math.min(1, t)));
  return (
    <Svg>
      {Array.from({ length: shown }, (_, i) => {
        const yy = y - h / 2 + (i / (n - 1)) * h;
        const a = Math.sin(ph + i * 0.6) * 150;
        return (
          <g key={i}>
            <line x1={x - a} y1={yy} x2={x + a} y2={yy} stroke={INK} strokeWidth={4} opacity={0.6} />
            <circle cx={x - a} cy={yy} r={16} fill={manga ? MANGA_SPOT : '#4fb3ff'} stroke={INK} strokeWidth={4} />
            <circle cx={x + a} cy={yy} r={16} fill={manga ? PAPER : '#ffffff'} stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
    </Svg>
  );
};
