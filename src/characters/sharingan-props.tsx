import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useStyle } from '../engine/context';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';
import { useViewBox } from '../widgets/size';

// Sharingan arc props: Uchiha fan crest, genjutsu crows, predicted-move ghosts, Mangekyō silhouette teaser.

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
    {children}
  </svg>
);

/** The Uchiha clan's paper fan (uchiwa) crest: red top, white bottom, handle. */
export const UchihaCrest: React.FC<{ x: number; y: number; size?: number; scale?: number }> = ({ x, y, size = 300, scale = 1 }) => {
  if (scale <= 0.01) return null;
  const s = size * scale;
  return (
    <svg viewBox="-110 -110 220 300" width={s} height={s * 1.36} style={{ position: 'absolute', left: x - s / 2, top: y - s * 0.5, overflow: 'visible' }}>
      <rect x={-12} y={84} width={24} height={100} rx={8} fill={PAPER} stroke={INK} strokeWidth={7} />
      <path d="M -96 10 A 96 96 0 0 1 96 10 Z" fill={MANGA_SPOT} stroke={INK} strokeWidth={7} />
      <path d="M -96 10 A 96 82 0 0 0 96 10 Z" fill="#ffffff" stroke={INK} strokeWidth={7} />
    </svg>
  );
};

/** Crows scattering across the frame (genjutsu imagery). `t` 0..1. */
export const Crows: React.FC<{ t: number; count?: number }> = ({ t, count = 9 }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  return (
    <Svg>
      {Array.from({ length: count }, (_, i) => {
        const sx = 540 + (random(`cx${i}`) - 0.5) * 300;
        const sy = 1000 + (random(`cy${i}`) - 0.5) * 300;
        const a = random(`ca${i}`) * Math.PI * 2;
        const d = t * (400 + random(`cd${i}`) * 500);
        const flap = Math.sin(frame / 2 + i) * 18;
        const sc = 0.7 + random(`cs${i}`) * 0.8;
        return (
          <g key={i} transform={`translate(${sx + Math.cos(a) * d} ${sy + Math.sin(a) * d}) scale(${sc})`} opacity={Math.min(1, t * 3)}>
            <path d={`M -60 ${-flap} Q -30 -10 0 6 Q 30 -10 60 ${-flap} Q 30 10 0 26 Q -30 10 -60 ${-flap} Z`} fill={INK} />
            <circle cx={0} cy={8} r={9} fill={INK} />
          </g>
        );
      })}
    </Svg>
  );
};

/** Faded "ghost" copies ahead of a moving object: where the Sharingan predicts it will be. */
export const PredictGhosts: React.FC<{ x1: number; y1: number; x2: number; y2: number; t: number; children: (x: number, y: number) => React.ReactNode }> = ({ x1, y1, x2, y2, t, children }) => {
  if (t <= 0) return null;
  return (
    <>
      {[0.35, 0.65, 1].map((k, i) => (
        <div key={i} style={{ position: 'absolute', inset: 0, opacity: 0.18 + i * 0.12, filter: 'grayscale(1)' }}>
          {children(x1 + (x2 - x1) * k * t, y1 + (y2 - y1) * k * t)}
        </div>
      ))}
      <Svg>
        <path d={`M ${x1} ${y1} L ${x1 + (x2 - x1) * t} ${y1 + (y2 - y1) * t}`} stroke={MANGA_SPOT} strokeWidth={8} strokeDasharray="22 16" markerEnd="url(#pg-head)" />
        <defs>
          <marker id="pg-head" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 Z" fill={MANGA_SPOT} />
          </marker>
        </defs>
      </Svg>
    </>
  );
};

/** Mangekyō teaser: an ink silhouette swallowing the iris (pattern deliberately hidden). `t` 0..1. */
export const MangekyoTeaser: React.FC<{ x: number; y: number; size?: number; t: number }> = ({ x, y, size = 620, t }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  if (t <= 0) return null;
  const r = 62 * t;
  return (
    <svg viewBox="-160 -100 320 200" width={size} height={size * 0.625} style={{ position: 'absolute', left: x - size / 2, top: y - size * 0.3125, overflow: 'visible' }}>
      <defs>
        <filter id="mt-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={6 * (1 - t) + 1.5} />
        </filter>
      </defs>
      <g filter="url(#mt-blur)">
        <circle r={r} fill={INK} />
        {[0, 1, 2].map((i) => (
          <path key={i} transform={`rotate(${frame * 6 + i * 120})`} d={`M 0 0 Q ${r * 1.1} ${-r * 0.4} ${r * 0.9} ${-r * 1.05} Q ${r * 0.4} ${-r * 0.5} 0 0 Z`} fill={manga ? MANGA_SPOT : '#a00'} opacity={0.6 * t} />
        ))}
      </g>
    </svg>
  );
};
