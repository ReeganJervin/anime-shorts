import React from 'react';
import { useCurrentFrame } from 'remotion';
import { useStyle } from '../engine/context';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';
import { useViewBox } from '../widgets/size';

// Amaterasu props: target circle, sun symbol, sealing scroll, burning cloak.

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
    {children}
  </svg>
);

/** Red targeting circle that snaps onto (x, y). `t` 0..1 (shrinks from large to tight). */
export const TargetLock: React.FC<{ x: number; y: number; t: number; r?: number }> = ({ x, y, t, r = 120 }) => {
  if (t <= 0) return null;
  const R = r * (2.4 - 1.4 * t);
  return (
    <Svg>
      <g opacity={Math.min(1, t * 2)}>
        <circle cx={x} cy={y} r={R} fill="none" stroke={MANGA_SPOT} strokeWidth={8} strokeDasharray={t < 1 ? '30 16' : undefined} />
        <circle cx={x} cy={y} r={R * 0.55} fill="none" stroke={MANGA_SPOT} strokeWidth={5} />
        {[0, 90, 180, 270].map((a) => (
          <line key={a} x1={x + Math.cos((a * Math.PI) / 180) * R * 0.75} y1={y + Math.sin((a * Math.PI) / 180) * R * 0.75} x2={x + Math.cos((a * Math.PI) / 180) * R * 1.3} y2={y + Math.sin((a * Math.PI) / 180) * R * 1.3} stroke={MANGA_SPOT} strokeWidth={8} strokeLinecap="round" />
        ))}
      </g>
    </Svg>
  );
};

/** Ink sun: circle with rays. */
export const SunSymbol: React.FC<{ x: number; y: number; r?: number; t?: number }> = ({ x, y, r = 200, t = 1 }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  if (t <= 0) return null;
  const R = r * t;
  return (
    <Svg>
      <g transform={`rotate(${frame * 0.4} ${x} ${y})`}>
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const long = i % 2 === 0;
          return (
            <line key={i} x1={x + Math.cos(a) * R * 1.15} y1={y + Math.sin(a) * R * 1.15} x2={x + Math.cos(a) * R * (long ? 1.7 : 1.45)} y2={y + Math.sin(a) * R * (long ? 1.7 : 1.45)} stroke={INK} strokeWidth={long ? 12 : 8} strokeLinecap="round" />
          );
        })}
      </g>
      <circle cx={x} cy={y} r={R} fill={manga ? PAPER : '#ffd34d'} stroke={INK} strokeWidth={10} />
      <circle cx={x} cy={y} r={R * 0.7} fill="none" stroke={INK} strokeWidth={4} opacity={0.5} />
    </Svg>
  );
};

/** A sealing scroll unrolling horizontally, centred on (x, y). `open` 0..1. */
export const SealScroll: React.FC<{ x: number; y: number; w?: number; open: number }> = ({ x, y, w = 760, open }) => {
  const frame = useCurrentFrame();
  const W = w * Math.max(0.08, open);
  const h = 230;
  return (
    <Svg>
      <rect x={x - W / 2} y={y - h / 2} width={W} height={h} fill={PAPER} stroke={INK} strokeWidth={7} />
      {open > 0.4 && (
        <g opacity={(open - 0.4) / 0.6} transform={`rotate(${frame * 2} ${x} ${y})`}>
          <circle cx={x} cy={y} r={80} fill="none" stroke={INK} strokeWidth={6} />
          <circle cx={x} cy={y} r={52} fill="none" stroke={MANGA_SPOT} strokeWidth={5} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <line key={i} x1={x + Math.cos(a) * 52} y1={y + Math.sin(a) * 52} x2={x + Math.cos(a) * 80} y2={y + Math.sin(a) * 80} stroke={INK} strokeWidth={5} />;
          })}
        </g>
      )}
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={x + (s * W) / 2 - 26} y={y - h / 2 - 26} width={52} height={h + 52} rx={14} fill={MANGA_SPOT} stroke={INK} strokeWidth={7} />
          <rect x={x + (s * W) / 2 - 16} y={y - h / 2 - 40} width={32} height={20} rx={6} fill={INK} />
          <rect x={x + (s * W) / 2 - 16} y={y + h / 2 + 20} width={32} height={20} rx={6} fill={INK} />
        </g>
      ))}
    </Svg>
  );
};

/** A cloak flying away (thrown off because it's burning). `t` 0..1 = how far it has flown. */
export const ThrownCloak: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const cx = x + t * 420;
  const cy = y - t * 360 + t * t * 200;
  return (
    <Svg>
      <g transform={`translate(${cx} ${cy}) rotate(${t * 70})`}>
        <path d="M -160 -110 Q 0 -150 160 -110 L 200 140 Q 0 180 -200 140 Z" fill={INK} stroke={PAPER} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -60 -40 Q -70 -70 -40 -70 Q -30 -96 0 -84 Q 26 -100 40 -70 Q 70 -66 60 -40 Z" fill={MANGA_SPOT} stroke="#ffffff" strokeWidth={4} />
      </g>
    </Svg>
  );
};
