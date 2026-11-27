import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useStyle } from '../engine/context';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';
import { useViewBox } from '../widgets/size';

// Mangekyō Sharingan close-ups (simplified patterns), black flames, falling petals, an empty silhouette.

export type MangekyoPattern = 'itachi' | 'kakashi' | 'sasuke' | 'eternal';

const Pattern: React.FC<{ kind: MangekyoPattern; r: number }> = ({ kind, r }) => {
  if (kind === 'itachi') {
    // three curved blades around the pupil
    return (
      <g>
        {[0, 120, 240].map((a) => (
          <path key={a} transform={`rotate(${a})`} d={`M 0 ${-r * 0.2} C ${r * 0.55} ${-r * 0.35} ${r * 0.95} ${-r * 0.1} ${r * 0.98} ${r * 0.18} C ${r * 0.62} ${r * 0.02} ${r * 0.3} ${-r * 0.02} 0 ${r * 0.18} Z`} fill={INK} />
        ))}
        <circle r={r * 0.22} fill={INK} />
      </g>
    );
  }
  if (kind === 'kakashi') {
    // three thin, sweeping scythes
    return (
      <g>
        {[0, 120, 240].map((a) => (
          <path key={a} transform={`rotate(${a})`} d={`M 0 ${-r * 0.16} Q ${r * 0.9} ${-r * 0.8} ${r * 0.96} ${r * 0.1} Q ${r * 0.6} ${-r * 0.4} 0 ${r * 0.1} Z`} fill={INK} />
        ))}
        <circle r={r * 0.26} fill="none" stroke={INK} strokeWidth={r * 0.08} />
        <circle r={r * 0.12} fill={INK} />
      </g>
    );
  }
  if (kind === 'sasuke') {
    // three overlapping ellipses forming a six-point star
    return (
      <g>
        {[0, 60, 120].map((a) => (
          <ellipse key={a} transform={`rotate(${a})`} rx={r * 0.92} ry={r * 0.22} fill="none" stroke={INK} strokeWidth={r * 0.1} />
        ))}
        <circle r={r * 0.2} fill={INK} />
      </g>
    );
  }
  // eternal: the star merged with the curved blades
  return (
    <g>
      {[0, 60, 120].map((a) => (
        <ellipse key={a} transform={`rotate(${a})`} rx={r * 0.9} ry={r * 0.2} fill="none" stroke={INK} strokeWidth={r * 0.08} />
      ))}
      {[30, 150, 270].map((a) => (
        <path key={a} transform={`rotate(${a})`} d={`M 0 ${-r * 0.16} C ${r * 0.45} ${-r * 0.3} ${r * 0.8} ${-r * 0.08} ${r * 0.82} ${r * 0.14} C ${r * 0.5} ${r * 0.02} ${r * 0.24} 0 0 ${r * 0.14} Z`} fill={INK} />
      ))}
      <circle r={r * 0.2} fill={INK} />
    </g>
  );
};

/** Close-up Mangekyō eye (red stays red in manga style). `blur` 0..1 fades the vision; `spin` turns the pattern. */
export const MangekyoEye: React.FC<{ x: number; y: number; size?: number; pattern?: MangekyoPattern; spin?: number; blur?: number; scale?: number }> = ({
  x,
  y,
  size = 620,
  pattern = 'itachi',
  spin = 0.6,
  blur = 0,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;
  const s = size * scale;
  const id = `mg-${pattern}`;
  return (
    <svg viewBox="-160 -100 320 200" width={s} height={s * 0.625} style={{ position: 'absolute', left: x - s / 2, top: y - s * 0.3125, overflow: 'visible', filter: blur > 0 ? `blur(${blur * 10}px)` : undefined }}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d="M -150 0 Q 0 -110 150 0 Q 0 110 -150 0 Z" />
        </clipPath>
      </defs>
      <path d="M -150 0 Q 0 -110 150 0 Q 0 110 -150 0 Z" fill="#ffffff" stroke={INK} strokeWidth={7} />
      <g clipPath={`url(#${id}-clip)`}>
        <circle r={64} fill={MANGA_SPOT} stroke={INK} strokeWidth={5} />
        <g transform={`rotate(${frame * spin})`}>
          <Pattern kind={pattern} r={60} />
        </g>
        <circle cx={-24} cy={-26} r={8} fill="#ffffff" opacity={0.9} />
      </g>
      <path d="M -158 -2 Q 0 -122 158 -2" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

/** Black flames (Amaterasu) rising from a base line. `t` 0..1. */
export const BlackFlames: React.FC<{ x: number; y: number; w?: number; h?: number; t: number }> = ({ x, y, w = 800, h = 520, t }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  const viewBox = useViewBox(); // before any early return: hooks must run on every frame
  if (t <= 0) return null;
  const n = 9;
  const tongues = Array.from({ length: n }, (_, i) => {
    const fx = x - w / 2 + (i + 0.5) * (w / n);
    const fh = h * t * (0.55 + random(`bf${i}`) * 0.45) * (0.9 + Math.sin(frame / 3 + i) * 0.1);
    const sway = Math.sin(frame / 4 + i * 1.7) * 26;
    const bw = (w / n) * 0.9;
    return { fx, fh, sway, bw };
  });
  return (
    <svg viewBox={viewBox} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {tongues.map(({ fx, fh, sway, bw }, i) => {
        // round-bellied tongue that narrows and curls at the tip
        const tip = { x: fx + sway, y: y - fh };
        const outer = `M ${fx - bw * 1.1} ${y} C ${fx - bw * 1.3} ${y - fh * 0.45} ${fx - bw * 0.2} ${y - fh * 0.55} ${tip.x - bw * 0.25} ${y - fh * 0.82} C ${tip.x - bw * 0.35} ${y - fh * 0.92} ${tip.x - bw * 0.1} ${tip.y} ${tip.x} ${tip.y} C ${tip.x + bw * 0.25} ${y - fh * 0.86} ${fx + bw * 0.9} ${y - fh * 0.55} ${fx + bw * 0.8} ${y - fh * 0.3} C ${fx + bw * 0.75} ${y - fh * 0.12} ${fx + bw * 1.15} ${y - fh * 0.05} ${fx + bw * 1.1} ${y} Z`;
        const inner = `M ${fx - bw * 0.5} ${y} C ${fx - bw * 0.6} ${y - fh * 0.3} ${fx} ${y - fh * 0.38} ${tip.x * 0.4 + fx * 0.6} ${y - fh * 0.58} C ${fx + bw * 0.35} ${y - fh * 0.36} ${fx + bw * 0.5} ${y - fh * 0.2} ${fx + bw * 0.5} ${y} Z`;
        return (
          <g key={i}>
            <path d={outer} fill={INK} stroke={manga ? PAPER : '#3a0010'} strokeWidth={6} strokeLinejoin="round" />
            <path d={inner} fill={manga ? '#3a3a46' : '#5a0018'} />
          </g>
        );
      })}
      <rect x={x - w / 2 - 40} y={y} width={w + 80} height={40} fill={INK} />
    </svg>
  );
};

/** Slowly falling petals / leaves across the frame. */
export const FallingPetals: React.FC<{ count?: number; opacity?: number }> = ({ count = 14, opacity = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
      {Array.from({ length: count }, (_, i) => {
        const x = random(`px${i}`) * 1080 + Math.sin(frame / 20 + i) * 60;
        const y = ((random(`py${i}`) * 1920 + frame * (2 + random(`ps${i}`) * 2)) % 2100) - 100;
        const rot = frame * 2 + i * 40;
        return <ellipse key={i} cx={x} cy={y} rx={18} ry={8} transform={`rotate(${rot} ${x} ${y})`} fill={PAPER} stroke={INK} strokeWidth={4} />;
      })}
    </svg>
  );
};

/** An empty, dashed person outline (someone who is gone). `fade` 0..1. */
export const EmptySilhouette: React.FC<{ x: number; y: number; size?: number; fade?: number }> = ({ x, y, size = 520, fade = 1 }) => (
  <svg viewBox="0 0 300 600" width={size * 0.5} height={size} style={{ position: 'absolute', left: x - size * 0.25, top: y - size / 2, opacity: fade, overflow: 'visible' }}>
    <path
      d="M 150 22 C 186 22 204 50 204 80 C 204 112 186 136 150 136 C 114 136 96 112 96 80 C 96 50 114 22 150 22 Z M 128 140 L 172 140 L 176 158 Q 232 164 244 196 L 284 352 Q 290 372 272 376 Q 258 378 254 362 L 222 252 L 214 330 L 226 584 L 186 600 L 156 400 L 144 400 L 114 600 L 74 584 L 86 330 L 78 252 L 46 362 Q 42 378 28 376 Q 10 372 16 352 L 56 196 Q 68 164 124 158 Z"
      fill="none"
      stroke={INK}
      strokeWidth={6}
      strokeDasharray="16 12"
    />
  </svg>
);
