import React from 'react';
import { AbsoluteFill, interpolate, random, useCurrentFrame } from 'remotion';
import { useStyle } from '../engine/context';
import { Ink } from './manga';
import { ACCENT, INK, PINK, PURPLE, clamp } from './theme';
import { useSize, useViewBox } from './size';

/** In manga style every effect is drawn in ink. */
const useInk = (c: string) => (useStyle() === 'manga' ? INK : c);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
    {children}
  </svg>
);

/** Lines shooting outward from a point at frame `at`. */
export const Burst: React.FC<{ at: number; x?: number; y?: number; color?: string; count?: number }> = ({ at, x = 540, y = 1040, color: c = ACCENT, count = 28 }) => {
  const frame = useCurrentFrame();
  const color = useInk(c);
  const b = interpolate(frame, [at, at + 18], [0, 1], clamp);
  if (frame < at) return null;
  return (
    <Svg>
      {new Array(count).fill(0).map((_, i) => {
        const a = (i / count) * Math.PI * 2;
        const r0 = 120 + b * 200;
        const r1 = r0 + 140 + random(`b${i}`) * 260;
        return (
          <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={color} strokeWidth={5} strokeLinecap="round" opacity={(1 - b) * 0.9} />
        );
      })}
    </Svg>
  );
};

/** Particles flowing inward to a point (cursed energy, power gathering). */
export const Inflow: React.FC<{ x?: number; y?: number; count?: number; colors?: string[]; from?: number }> = ({ x = 540, y = 1060, count = 70, colors: cs = [PURPLE, PURPLE, PINK], from = 0 }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  const colors = manga ? [INK] : cs;
  return (
    <Svg>
      {new Array(count).fill(0).map((_, i) => {
        if (frame < from && i >= 12) return null;
        const period = 40 + random(`p${i}`) * 40;
        const phase = ((frame + random(`ph${i}`) * period) % period) / period;
        const a = random(`a${i}`) * Math.PI * 2;
        const dist = (1 - phase) * (520 + random(`d${i}`) * 300);
        return (
          <circle key={i} cx={x + Math.cos(a) * dist} cy={y + Math.sin(a) * dist * 1.3} r={6 + random(`rr${i}`) * 10} fill={colors[i % colors.length]} opacity={phase < 0.92 ? 0.85 : 0} />
        );
      })}
    </Svg>
  );
};

/** Curved threads drawn outward from the centre; `progress` 0..1. */
export const Threads: React.FC<{ progress: number; x?: number; y?: number; count?: number; bright?: boolean }> = ({ progress, x = 540, y = 1060, count = 48, bright }) => {
  const manga = useStyle() === 'manga';
  return (
  <Svg>
    {new Array(count).fill(0).map((_, i) => {
      const a = (i / count) * Math.PI * 2 + random(`ta${i}`) * 0.1;
      const len = 900;
      const bend = (random(`tb${i}`) - 0.5) * 300;
      const cx = x + Math.cos(a) * len * 0.5 + Math.cos(a + Math.PI / 2) * bend;
      const cy = y + Math.sin(a) * len * 0.5 + Math.sin(a + Math.PI / 2) * bend;
      return (
        <path key={i} d={`M ${x} ${y} Q ${cx} ${cy} ${x + Math.cos(a) * len} ${y + Math.sin(a) * len}`} fill="none" stroke={manga ? INK : i % 4 ? ACCENT : PINK} strokeWidth={manga ? 4 : 3}
          strokeDasharray={1000} strokeDashoffset={1000 * (1 - progress)} opacity={bright ? 1 : 0.55} />
      );
    })}
  </Svg>
  );
};

/** Random blinking dots; `density` 0..1. */
export const Flickers: React.FC<{ density: number; count?: number }> = ({ density, count = 60 }) => {
  const frame = useCurrentFrame();
  const color = useInk('#ffffff');
  if (density <= 0) return null;
  return (
    <Svg>
      {new Array(count).fill(0).map((_, i) =>
        random(`f${i}-${Math.floor(frame / 3)}`) < density ? (
          <circle key={i} cx={80 + random(`fx${i}`) * 920} cy={560 + random(`fy${i}`) * 1100} r={4 + random(`fr${i}`) * 9} fill={color} opacity={0.9} />
        ) : null,
      )}
    </Svg>
  );
};

/** Four-point sparkles popping in at frame `at`. */
export const Sparkles: React.FC<{ at: number; points?: [number, number][]; color?: string }> = ({
  at,
  points = [[250, 820], [840, 900], [200, 1250], [880, 1320], [540, 640]],
  color = '#bff0ff',
}) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  return (
    <Svg>
      {points.map(([x, y], i) => {
        const s = interpolate(frame, [at + i * 3, at + i * 3 + 8, at + i * 3 + 22], [0, 1, 0.4], clamp);
        return <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M 0 -34 L 8 -8 L 34 0 L 8 8 L 0 34 L -8 8 L -34 0 L -8 -8 Z" fill={manga ? '#fff' : color} stroke={manga ? INK : 'none'} strokeWidth={4} />;
      })}
    </Svg>
  );
};

/** Positions a character drawing (600x700 viewBox) on the canvas (centred by default). */
export const Stage: React.FC<{ children: React.ReactNode; y?: number; x?: number; width?: number; scale?: number; transform?: string }> = ({
  children,
  y = 760,
  x: x0,
  width = 760,
  scale = 1,
  transform = '',
}) => {
  const manga = useStyle() === 'manga';
  const { CX } = useSize();
  const x = x0 ?? CX;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: x - width / 2, top: y, width, transformOrigin: '50% 40%', transform: `${transform} scale(${scale})` }}>
        {manga ? <Ink>{children}</Ink> : children}
      </div>
    </AbsoluteFill>
  );
};
