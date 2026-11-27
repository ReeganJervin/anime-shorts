import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';
import { useViewBox } from '../widgets/size';

// Flying Thunder God props: the marking formula, the teleport "blink", and a solid enemy silhouette that can carry a mark.

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

/** Inner marks of the formula, drawn in a -100..100 box. */
const FormulaMarks: React.FC<{ t: number; color: string }> = ({ t, color }) => {
  const strokes = [
    'M -46 -52 Q 0 -78 46 -52',
    'M -20 -30 L -20 40 Q -20 60 0 60 Q 20 60 20 40 L 20 -30',
    'M -52 -6 L 52 -6',
    'M -60 30 Q -70 50 -50 66',
    'M 60 30 Q 70 50 50 66',
  ];
  return (
    <>
      {strokes.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - c01(t * strokes.length - i)}
        />
      ))}
    </>
  );
};

/**
 * The Flying Thunder God formula: an ink seal in a ring. Centred on (x, y).
 * `t` 0..1 draws it stroke by stroke; `glow` 0..1 makes it pulse red (an active mark).
 */
export const ThunderFormula: React.FC<{ x: number; y: number; size?: number; t?: number; glow?: number }> = ({ x, y, size = 300, t = 1, glow = 0 }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  const s = size / 200;
  const pulse = glow * (0.6 + 0.4 * Math.sin(frame / 4));
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {glow > 0 && <circle r={100 + 18 * pulse} fill="none" stroke={MANGA_SPOT} strokeWidth={10} opacity={0.35 + 0.5 * pulse} />}
        <circle r={92} fill={PAPER} stroke={INK} strokeWidth={10} opacity={c01(t * 3)} />
        <circle r={78} fill="none" stroke={glow > 0 ? MANGA_SPOT : INK} strokeWidth={4} strokeDasharray="6 8" opacity={c01(t * 3)} />
        <FormulaMarks t={t} color={glow > 0.5 ? MANGA_SPOT : INK} />
      </g>
    </Svg>
  );
};

/** A teleport blink at (x, y) at frame `at`: a ring snapping outward with short rays, gone in ~10 frames. */
export const Blink: React.FC<{ x: number; y: number; at: number; r?: number }> = ({ x, y, at, r = 220 }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [at, at + 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (frame < at || k >= 1) return null;
  return (
    <Svg opacity={1 - k}>
      <circle cx={x} cy={y} r={r * (0.3 + 0.9 * k)} fill="none" stroke={INK} strokeWidth={14 * (1 - k) + 2} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const r1 = r * (0.5 + 0.8 * k);
        const r2 = r1 + r * 0.35;
        return <line key={i} x1={x + Math.cos(a) * r1} y1={y + Math.sin(a) * r1} x2={x + Math.cos(a) * r2} y2={y + Math.sin(a) * r2} stroke={i % 2 ? MANGA_SPOT : INK} strokeWidth={8} strokeLinecap="round" />;
      })}
    </Svg>
  );
};

const PERSON =
  'M 150 22 C 186 22 204 50 204 80 C 204 112 186 136 150 136 C 114 136 96 112 96 80 C 96 50 114 22 150 22 Z M 128 140 L 172 140 L 176 158 Q 232 164 244 196 L 284 352 Q 290 372 272 376 Q 258 378 254 362 L 222 252 L 214 330 L 226 584 L 186 600 L 156 400 L 144 400 L 114 600 L 74 584 L 86 330 L 78 252 L 46 362 Q 42 378 28 376 Q 10 372 16 352 L 56 196 Q 68 164 124 158 Z';

/** A solid ink enemy silhouette centred on (x, y). `mark` 0..1 shows a glowing formula on its shoulder; `hit` shakes it. */
export const EnemySilhouette: React.FC<{ x: number; y: number; size?: number; mark?: number; hit?: number }> = ({ x, y, size = 640, mark = 0, hit = 0 }) => {
  const frame = useCurrentFrame();
  const shake = hit > 0 && hit < 1 ? Math.sin(hit * 40) * 14 * (1 - hit) : 0;
  const pulse = 0.6 + 0.4 * Math.sin(frame / 4);
  return (
    <svg viewBox="0 0 300 600" width={size * 0.5} height={size} style={{ position: 'absolute', left: x - size * 0.25 + shake, top: y - size / 2, overflow: 'visible' }}>
      <path d={PERSON} fill="#2b2b33" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* headband line */}
      <path d="M 98 70 Q 150 60 202 70" stroke={PAPER} strokeWidth={6} opacity={0.5} fill="none" />
      {mark > 0 && (
        <g transform="translate(196 210) scale(0.32)" opacity={c01(mark * 2)}>
          <circle r={100 + 18 * pulse} fill="none" stroke={MANGA_SPOT} strokeWidth={14} opacity={0.4 + 0.5 * pulse} />
          <circle r={92} fill={PAPER} stroke={INK} strokeWidth={10} />
          <FormulaMarks t={mark} color={MANGA_SPOT} />
        </g>
      )}
    </svg>
  );
};
