import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';

// One Piece: Luffy's Gears. Gear Second steam, the three Gear Fourth forms and numbered Gear badges.
// (Gear Third uses <HakiFist hard={0}>, Gear Fifth uses <Luffy nika>.)
// Drawn straight onto the frame, in ink, paper and greys with red as the only spot colour.

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const SKIN = '#f3e2cf';

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

/** Gear Second: curls of steam rising off a body. (x, y) is the centre of the body, `w`/`h` its size; `t` 0..1 = how strong. */
export const GearSteam: React.FC<{ x: number; y: number; w?: number; h?: number; t?: number; count?: number }> = ({ x, y, w = 520, h = 700, t = 1, count = 18 }) => {
  const frame = useCurrentFrame();
  if (t <= 0.01) return null;
  return (
    <Svg opacity={c01(t)}>
      {Array.from({ length: count }, (_, i) => {
        const life = ((frame * (0.8 + random(`gs-s${i}`) * 0.6) + random(`gs-o${i}`) * 90) % 90) / 90; // 0..1 rising
        const px = x + (random(`gs-x${i}`) - 0.5) * w + Math.sin(frame / 8 + i) * 18;
        const py = y + h * 0.35 - life * h * 0.9;
        const r = 26 + random(`gs-r${i}`) * 34 + life * 30;
        return (
          <path
            key={i}
            d={`M ${px - r} ${py} q ${r * 0.3} ${-r} ${r} ${-r * 0.4} q ${r * 0.8} ${-r * 0.6} ${r} ${r * 0.4} q ${r * 0.2} ${r * 0.9} ${-r} ${r * 0.6} q ${-r * 0.8} ${r * 0.2} ${-r} ${-r * 0.6} Z`}
            fill={PAPER}
            stroke={INK}
            strokeWidth={4}
            opacity={(1 - life) * 0.9}
          />
        );
      })}
    </Svg>
  );
};

/** Gear Fourth, one of its three forms as a bold silhouette (straw hat on top, Haki-black arms, steam on the shoulders).
 *  boundman: huge puffed chest and arms; tankman: a giant round ball body; snakeman: lean, with long coiling arms.
 *  (x, y) is the centre, `size` the height; `t` 0..1 pops it in. */
export const GearFourthForm: React.FC<{ kind: 'boundman' | 'tankman' | 'snakeman'; x: number; y: number; size?: number; t?: number; label?: boolean }> = ({
  kind, x, y, size = 520, t = 1, label = true,
}) => {
  const frame = useCurrentFrame();
  if (t <= 0.01) return null;
  const s = (size / 400) * (0.6 + 0.4 * c01(t));
  const bob = Math.sin(frame / 5) * 8 * (kind === 'boundman' ? 1 : 0.3);
  const hat = (cx: number, cy: number, k = 1) => (
    <g transform={`translate(${cx} ${cy}) scale(${k})`}>
      <path d="M -34 0 Q -32 -40 0 -42 Q 32 -40 34 0 Z" fill="#efd893" stroke={INK} strokeWidth={4} />
      <path d="M -34 -14 L 34 -14 L 34 0 L -34 0 Z" fill={MANGA_SPOT} stroke={INK} strokeWidth={3} />
      <ellipse cx={0} cy={2} rx={62} ry={12} fill="#efd893" stroke={INK} strokeWidth={4} />
    </g>
  );
  const head = (cx: number, cy: number, r = 34) => (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={SKIN} stroke={INK} strokeWidth={4} />
      <path d={`M ${cx - r * 0.5} ${cy + r * 0.3} Q ${cx} ${cy + r * 0.75} ${cx + r * 0.5} ${cy + r * 0.3}`} fill="#ffffff" stroke={INK} strokeWidth={3} />
      <path d={`M ${cx - r * 0.55} ${cy - r * 0.25} L ${cx - r * 0.15} ${cy - r * 0.05} M ${cx + r * 0.55} ${cy - r * 0.25} L ${cx + r * 0.15} ${cy - r * 0.05}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
  const steam = (cx: number, cy: number) => (
    <path d={`M ${cx - 40} ${cy} q 10 -40 40 -20 q 30 -30 44 10 q 20 20 -10 30 q -40 16 -74 -20 Z`} fill={PAPER} stroke={INK} strokeWidth={3} opacity={0.85} />
  );
  let body: React.ReactNode;
  if (kind === 'boundman') {
    body = (
      <g transform={`translate(0 ${bob})`}>
        <path d="M 60 220 Q 40 120 120 100 L 280 100 Q 360 120 340 220 Q 330 280 250 290 L 150 290 Q 70 280 60 220 Z" fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d="M 150 150 q 20 30 50 10 q 30 20 50 -10 M 130 200 q 30 30 70 0 q 40 30 70 0" fill="none" stroke={MANGA_SPOT} strokeWidth={8} strokeLinecap="round" />
        <path d="M 60 140 Q -20 160 0 260 Q 20 330 90 300 Q 120 230 90 160 Z M 340 140 Q 420 160 400 260 Q 380 330 310 300 Q 280 230 310 160 Z" fill={INK} stroke={INK} strokeWidth={5} />
        <path d="M 150 290 L 140 370 L 190 370 L 196 290 Z M 250 290 L 260 370 L 210 370 L 204 290 Z" fill={INK} />
        {head(200, 70, 36)}
        {hat(200, 40)}
        {steam(70, 110)}
        {steam(330, 110)}
      </g>
    );
  } else if (kind === 'tankman') {
    body = (
      <g>
        <circle cx={200} cy={230} r={150} fill={SKIN} stroke={INK} strokeWidth={6} />
        <path d="M 120 240 q 80 50 160 0" fill="none" stroke={MANGA_SPOT} strokeWidth={8} strokeLinecap="round" />
        <path d="M 50 200 Q 10 220 24 260 L 60 250 Z M 350 200 Q 390 220 376 260 L 340 250 Z" fill={INK} stroke={INK} strokeWidth={4} />
        <path d="M 160 370 L 156 396 L 184 396 L 186 372 Z M 240 370 L 244 396 L 216 396 L 214 372 Z" fill={INK} />
        {head(200, 92, 30)}
        {hat(200, 66, 0.85)}
      </g>
    );
  } else {
    const coil = Math.sin(frame / 6) * 20;
    body = (
      <g>
        <path d="M 150 120 L 250 120 Q 270 220 240 300 L 160 300 Q 130 220 150 120 Z" fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d="M 170 150 q 30 20 60 0" fill="none" stroke={MANGA_SPOT} strokeWidth={7} strokeLinecap="round" />
        <path d={`M 150 140 Q 60 ${120 + coil} 40 ${200 - coil} Q 20 260 80 ${300 + coil}`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <path d={`M 250 140 Q 340 ${120 - coil} 360 ${200 + coil} Q 380 260 320 ${300 - coil}`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <path d="M 160 300 L 150 390 L 186 390 L 196 300 Z M 240 300 L 250 390 L 214 390 L 204 300 Z" fill={INK} />
        <path d="M 120 110 Q 200 60 280 110 L 300 170 Q 200 140 100 170 Z" fill={INK} opacity={0.9} />
        {head(200, 80, 32)}
        {hat(200, 52, 0.9)}
      </g>
    );
  }
  return (
    <Svg opacity={c01(t * 2)}>
      <g transform={`translate(${x} ${y}) scale(${s}) translate(-200 -200)`}>
        {body}
        {label && (
          <text x={200} y={440} textAnchor="middle" fontFamily={SFX_FONT} fontSize={78} fill={MANGA_SPOT} stroke={INK} strokeWidth={3} paintOrder="stroke">
            {kind.toUpperCase()}
          </text>
        )}
      </g>
    </Svg>
  );
};

/** A round "GEAR n" badge. `t` 0..1 pops it in; `lit` fills it red. */
export const GearBadge: React.FC<{ n: number; x: number; y: number; size?: number; t?: number; lit?: boolean }> = ({ n, x, y, size = 200, t = 1, lit = false }) => {
  if (t <= 0.01) return null;
  const r = (size / 2) * (0.6 + 0.4 * c01(t));
  const teeth = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return `M ${x + Math.cos(a) * r * 0.86} ${y + Math.sin(a) * r * 0.86} L ${x + Math.cos(a) * r * 1.12} ${y + Math.sin(a) * r * 1.12}`;
  }).join(' ');
  return (
    <Svg opacity={c01(t * 2)}>
      <path d={teeth} stroke={INK} strokeWidth={r * 0.24} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r} fill={lit ? MANGA_SPOT : PAPER} stroke={INK} strokeWidth={6} />
      <text x={x} y={y - r * 0.22} textAnchor="middle" fontFamily={SFX_FONT} fontSize={r * 0.36} fill={lit ? PAPER : INK}>GEAR</text>
      <text x={x} y={y + r * 0.62} textAnchor="middle" fontFamily={SFX_FONT} fontSize={r * 0.95} fill={lit ? PAPER : INK} stroke={INK} strokeWidth={lit ? 3 : 0}>{n}</text>
    </Svg>
  );
};
