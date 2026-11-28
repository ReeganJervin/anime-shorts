import React from 'react';
import { AbsoluteFill, random } from 'remotion';
import { H, W } from './paint';

// Effects layered over the drawings: rain, dust, light, focus lines, impact frames, grain, vignette.

/** rain streaks, falling at an angle. `opacity` and `speed` let a shot fade it out (door shut) */
export const Rain: React.FC<{ frame: number; count?: number; opacity?: number; color?: string; angle?: number; area?: [number, number, number, number] }> = ({
  frame,
  count = 120,
  opacity = 0.5,
  color = '#a9d4ff',
  angle = 12,
  area = [0, 0, W, H],
}) => {
  const [ax, ay, aw, ah] = area;
  return (
    <g opacity={opacity}>
      {Array.from({ length: count }, (_, i) => {
        const speed = 38 + random(`rs${i}`) * 30;
        const len = 40 + random(`rl${i}`) * 70;
        const x0 = random(`rx${i}`) * (aw + 300) - 150;
        const y = ((random(`ry${i}`) * (ah + 200) + frame * speed) % (ah + 200)) - 100;
        const x = x0 - (y * Math.tan((angle * Math.PI) / 180));
        const dx = Math.tan((angle * Math.PI) / 180) * len;
        return <line key={i} x1={ax + x} y1={ay + y} x2={ax + x - dx} y2={ay + y - len} stroke={color} strokeWidth={1.5 + random(`rw${i}`) * 1.8} opacity={0.35 + random(`ro${i}`) * 0.6} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** warm dust motes drifting in lamp light */
export const Dust: React.FC<{ frame: number; count?: number; color?: string; opacity?: number }> = ({ frame, count = 36, color = '#ffd9a0', opacity = 1 }) => (
  <g opacity={opacity}>
    {Array.from({ length: count }, (_, i) => {
      const sx = random(`dx${i}`) * W;
      const sy = random(`dy${i}`) * H;
      const x = (sx + Math.sin(frame / (50 + i * 3) + i) * 40 + frame * (0.15 + random(`dv${i}`) * 0.3)) % W;
      const y = (sy - frame * (0.25 + random(`du${i}`) * 0.4) + H * 4) % H;
      const r = 1.4 + random(`dr${i}`) * 3.2;
      const tw = 0.3 + 0.7 * Math.abs(Math.sin(frame / (18 + i) + i));
      return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={0.32 * tw} />;
    })}
  </g>
);

/** radial anime focus lines (speed lines) around a centre, leaving a clear middle */
export const FocusLines: React.FC<{ frame: number; cx?: number; cy?: number; inner?: number; opacity?: number; color?: string; count?: number }> = ({
  frame,
  cx = W / 2,
  cy = H / 2,
  inner = 420,
  opacity = 0.8,
  color = '#ffffff',
  count = 90,
}) => {
  const f = Math.floor(frame / 2); // re-randomise every 2 frames, like hand-drawn lines
  return (
    <g opacity={opacity}>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + random(`fa${i}-${f}`) * 0.05;
        const r0 = inner + random(`fr${i}-${f}`) * 260;
        const w = 2 + random(`fw${i}-${f}`) * 9;
        const r1 = 2000;
        const x0 = cx + Math.cos(a) * r0;
        const y0 = cy + Math.sin(a) * r0;
        const px = -Math.sin(a) * w;
        const py = Math.cos(a) * w;
        const x1 = cx + Math.cos(a) * r1;
        const y1 = cy + Math.sin(a) * r1;
        return <path key={i} d={`M ${x0} ${y0} L ${x1 + px} ${y1 + py} L ${x1 - px} ${y1 - py} Z`} fill={color} />;
      })}
    </g>
  );
};

/** god rays from a point (a lamp, a door), slowly turning */
export const Rays: React.FC<{ frame: number; x: number; y: number; color?: string; opacity?: number; spread?: number; dir?: number; count?: number; length?: number }> = ({
  frame,
  x,
  y,
  color = '#ffd39a',
  opacity = 0.25,
  spread = 70,
  dir = 90,
  count = 9,
  length = 1800,
}) => (
  <g style={{ mixBlendMode: 'screen' }} opacity={opacity}>
    {Array.from({ length: count }, (_, i) => {
      const a = ((dir - spread / 2 + (spread * (i + 0.5)) / count + Math.sin(frame / 40 + i) * 2) * Math.PI) / 180;
      const w = ((spread / count) * (0.3 + random(`ray${i}`) * 0.5) * Math.PI) / 180;
      const x1 = x + Math.cos(a - w) * length;
      const y1 = y + Math.sin(a - w) * length;
      const x2 = x + Math.cos(a + w) * length;
      const y2 = y + Math.sin(a + w) * length;
      return <path key={i} d={`M ${x} ${y} L ${x1} ${y1} L ${x2} ${y2} Z`} fill={color} opacity={0.4 + random(`rayo${i}`) * 0.6} />;
    })}
  </g>
);

/** the grade over every shot: cold shadows, warm lamp bloom, vignette, grain */
export const Grade: React.FC<{ frame: number; warm?: number; cold?: number; vignette?: number; grain?: number; tint?: string }> = ({ frame, warm = 1, cold = 1, vignette = 0.7, grain = 0.07, tint }) => (
  <>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(18,28,60,${0.28 * cold}) 0%, rgba(0,0,0,0) 45%, rgba(30,12,8,${0.25 * cold}) 100%)`, mixBlendMode: 'multiply' }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 38%, rgba(255,170,90,${0.12 * warm}) 0%, rgba(255,140,60,0) 60%)`, mixBlendMode: 'screen' }} />
    {tint && <AbsoluteFill style={{ background: tint, mixBlendMode: 'color' }} />}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 48%, rgba(4,2,6,${vignette}) 100%)` }} />
    {grain > 0 && (
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: grain }}>
        <filter id="pa-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 24} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#pa-grain)" />
      </svg>
    )}
  </>
);

/** anime impact frame: a few frames of inverted, high-contrast colour, then a white flash fading out */
export const Impact: React.FC<{ frame: number; at: number; children?: React.ReactNode }> = ({ frame, at }) => {
  const d = frame - at;
  if (d < 0 || d > 14) return null;
  if (d < 2) return <AbsoluteFill style={{ background: '#fff', mixBlendMode: 'difference' }} />;
  if (d < 4) return <AbsoluteFill style={{ background: '#000', opacity: 0.85 }} />;
  return <AbsoluteFill style={{ background: '#fff', opacity: 0.55 * (1 - (d - 4) / 10) }} />;
};

/** a fade to/from a colour */
export const Fade: React.FC<{ k: number; color?: string }> = ({ k, color = '#000' }) => (k <= 0 ? null : <AbsoluteFill style={{ background: color, opacity: Math.min(1, k) }} />);

/** cinematic bars */
export const Bars: React.FC<{ k?: number; size?: number }> = ({ k = 1, size = 150 }) => (
  <>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: size * k, background: '#000' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: size * k, background: '#000' }} />
  </>
);
