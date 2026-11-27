import React, { useId } from 'react';
import { random, useCurrentFrame } from 'remotion';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';
import { useSize, useViewBox } from '../widgets/size';

// Chidori props: a flock of birds bursting out, the tunnel-vision mask, and a wooden training post.

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

/** Ink birds flapping outward from (x, y). `t` 0..1 = how far they have flown. */
export const BirdFlock: React.FC<{ x: number; y: number; t: number; count?: number; spread?: number }> = ({ x, y, t, count = 16, spread = 460 }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  return (
    <Svg>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + random(`ba${i}`) * 0.5;
        const d = (0.35 + random(`bd${i}`) * 0.75) * spread * t;
        const bx = x + Math.cos(a) * d;
        const by = y + Math.sin(a) * d * 1.15;
        const sz = 26 + random(`bs${i}`) * 26;
        const flap = Math.sin(frame / 2.2 + i) * 0.7;
        const wing = sz * (0.35 + flap * 0.45);
        return (
          <g key={i} transform={`translate(${bx} ${by}) rotate(${Math.cos(a) * 18})`} opacity={c01(t * 4)}>
            <path d={`M ${-sz} ${-wing} Q ${-sz * 0.45} ${-wing * 0.2} 0 ${sz * 0.12} Q ${sz * 0.45} ${-wing * 0.2} ${sz} ${-wing}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={0} cy={sz * 0.14} r={5} fill={INK} />
          </g>
        );
      })}
    </Svg>
  );
};

/** Tunnel vision: everything goes black except a circle around (cx, cy). `open` 0..1 (1 = clear view, ~0.15 = narrow tunnel). */
export const TunnelVision: React.FC<{ cx?: number; cy?: number; open: number }> = ({ cx = 540, cy = 960, open }) => {
  const frame = useCurrentFrame();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { W, H } = useSize(); // the dark mask covers the whole frame (vertical or wide)
  if (open >= 1) return null;
  const r = 150 + (1500 - 150) * open * open;
  return (
    <Svg>
      <defs>
        <radialGradient id={`tg${id}`} cx={cx} cy={cy} r={r * 1.25} gradientUnits="userSpaceOnUse">
          <stop offset={`${(1 / 1.25) * 100 * 0.82}%`} stopColor="#000" />
          <stop offset={`${(1 / 1.25) * 100}%`} stopColor="#fff" />
        </radialGradient>
        <mask id={`tm${id}`}>
          <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#fff" />
          <circle cx={cx} cy={cy} r={r * 1.25} fill={`url(#tg${id})`} />
        </mask>
      </defs>
      <g mask={`url(#tm${id})`}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#09090d" />
        {/* streaks rushing past in the dark */}
        {Array.from({ length: 48 }, (_, i) => {
          const a = (i / 48) * Math.PI * 2 + random(`ts${i}`) * 0.1;
          const ph = ((frame * 0.08 + random(`tp${i}`)) % 1);
          const r1 = r * 1.05 + ph * 900;
          const r2 = r1 + 120 + random(`tl${i}`) * 200;
          return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2} stroke={PAPER} strokeWidth={3 + random(`tw${i}`) * 4} opacity={0.45} />;
        })}
      </g>
    </Svg>
  );
};

/** A wooden training post with a target painted on it. Base centre (x, y). */
export const TargetPost: React.FC<{ x: number; y: number; size?: number; hit?: number }> = ({ x, y, size = 380, hit = 0 }) => {
  const s = size / 380;
  const w = 150 * s;
  const h = size;
  const shake = hit > 0 && hit < 1 ? Math.sin(hit * 40) * 10 * (1 - hit) : 0;
  return (
    <Svg>
      <g transform={`translate(${shake} 0)`}>
        <rect x={x - w / 2} y={y - h} width={w} height={h} rx={18 * s} fill={PAPER} stroke={INK} strokeWidth={9} />
        <ellipse cx={x} cy={y - h} rx={w / 2} ry={18 * s} fill={PAPER} stroke={INK} strokeWidth={8} />
        {[0.2, 0.5, 0.8].map((k) => (
          <path key={k} d={`M ${x - w / 2 + 8} ${y - h * k} q ${w * 0.25} ${10 * s} ${w * 0.4} 0`} fill="none" stroke={INK} strokeWidth={4} opacity={0.4} />
        ))}
        <circle cx={x} cy={y - h * 0.62} r={52 * s} fill={PAPER} stroke={MANGA_SPOT} strokeWidth={12 * s} />
        <circle cx={x} cy={y - h * 0.62} r={20 * s} fill={MANGA_SPOT} />
        <rect x={x - w * 0.75} y={y - 10} width={w * 1.5} height={14} rx={6} fill={INK} />
      </g>
    </Svg>
  );
};
