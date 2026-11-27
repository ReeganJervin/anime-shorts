import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useStyle } from '../engine/context';
import { INK, PAPER } from '../widgets/theme';
import { useSize, useViewBox } from '../widgets/size';

// Naruto training scenery: tree trunk, ninja feet, water surface. Canvas coordinates (1080 x 1920).

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
    {children}
  </svg>
);

/** Vertical tree trunk with bark. `crack` 0..1 shows bark breaking on the right side at height `crackY`. */
export const TreeTrunk: React.FC<{ x: number; width?: number; top?: number; bottom?: number; crack?: number; crackY?: number }> = ({
  x,
  width = 260,
  top = 300,
  bottom = 1920,
  crack = 0,
  crackY = 1000,
}) => {
  const manga = useStyle() === 'manga';
  const L = x - width / 2;
  const R = x + width / 2;
  return (
    <Svg>
      <defs>
        <pattern id="bark-tone" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="5" cy="5" r="2.2" fill={INK} />
        </pattern>
      </defs>
      <path d={`M ${L} ${bottom} L ${L + 10} ${top} L ${R - 10} ${top} L ${R} ${bottom} Z`} fill={manga ? PAPER : '#8a5a33'} stroke={INK} strokeWidth={9} />
      {manga && <path d={`M ${L} ${bottom} L ${L + 10} ${top} L ${L + width * 0.35} ${top} L ${L + width * 0.3} ${bottom} Z`} fill="url(#bark-tone)" opacity={0.6} />}
      {[0.2, 0.45, 0.7, 0.85].map((k, i) => (
        <path key={i} d={`M ${L + width * k} ${top + 20} Q ${L + width * k + 18} ${(top + bottom) / 2} ${L + width * k - 6} ${bottom}`} fill="none" stroke={INK} strokeWidth={4} opacity={0.7} />
      ))}
      <ellipse cx={L + width * 0.6} cy={top + (bottom - top) * 0.3} rx={20} ry={34} fill="none" stroke={INK} strokeWidth={5} />
      {crack > 0 && (
        <g>
          {Array.from({ length: 7 }, (_, i) => {
            const a = ((i - 3) / 3) * 1.1;
            const len = (60 + random(`ck${i}`) * 90) * crack;
            return <line key={i} x1={R} y1={crackY} x2={R - Math.cos(a) * len} y2={crackY + Math.sin(a) * len} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
          })}
          {Array.from({ length: 6 }, (_, i) => (
            <rect
              key={`c${i}`}
              x={R + 20 + crack * (40 + i * 30)}
              y={crackY - 60 + i * 24 + crack * (random(`cy${i}`) - 0.5) * 120}
              width={22}
              height={14}
              transform={`rotate(${crack * 200 * (random(`cr${i}`) - 0.5)} ${R + 30} ${crackY})`}
              fill={manga ? PAPER : '#8a5a33'}
              stroke={INK}
              strokeWidth={4}
              opacity={1 - crack * 0.4}
            />
          ))}
        </g>
      )}
    </Svg>
  );
};

/** A ninja's lower legs and sandals in side view, soles at the bottom. Centre of the soles at (x, y).
 *  rotate 90 = standing on a wall to the left. glow 0..1 = chakra in the soles. */
export const NinjaFeet: React.FC<{ x: number; y: number; size?: number; rotate?: number; glow?: number }> = ({ x, y, size = 420, rotate = 0, glow = 0 }) => {
  const manga = useStyle() === 'manga';
  const h = size;
  const w = size * 0.95;
  const leg = (dx: number) => (
    <g transform={`translate(${dx} 0)`}>
      <path d="M 120 0 L 200 0 L 196 230 L 124 230 Z" fill={manga ? '#3a3a3a' : '#20243a'} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 124 200 L 196 200 L 196 250 L 124 250 Z" fill="#f2f2f2" stroke={INK} strokeWidth={6} />
      <path d="M 120 250 L 200 250 L 210 330 Q 270 328 300 352 Q 312 372 290 380 L 112 380 Q 100 330 120 250 Z" fill={manga ? '#9a9a9a' : '#3f63c8'} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 210 336 L 284 366" stroke={INK} strokeWidth={4} />
      <rect x={108} y={372} width={200} height={18} rx={8} fill={manga ? '#555555' : '#2a2a35'} stroke={INK} strokeWidth={5} />
    </g>
  );
  return (
    <svg
      viewBox="0 0 400 420"
      width={w}
      height={h}
      style={{ position: 'absolute', left: x - w / 2, top: y - h * (390 / 420), overflow: 'visible', transform: `rotate(${rotate}deg)`, transformOrigin: `${w / 2}px ${h * (390 / 420)}px` }}
    >
      {glow > 0 && (
        <g opacity={glow}>
          <ellipse cx={210} cy={392} rx={210} ry={38} fill={manga ? '#ffffff' : '#4fb3ff'} stroke={INK} strokeWidth={5} strokeDasharray="18 12" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M ${40 + i * 64} 404 q 10 24 0 44`} stroke={manga ? INK : '#4fb3ff'} strokeWidth={5} fill="none" strokeLinecap="round" />
          ))}
        </g>
      )}
      {leg(-50)}
      {leg(40)}
    </svg>
  );
};

/** Water surface with ripples spreading from x. `wobble` 0..1 makes the surface move. */
export const WaterSurface: React.FC<{ x: number; y: number; wobble?: number }> = ({ x, y, wobble = 0.5 }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  const wav = (k: number) => Math.sin(frame / 6 + k) * 14 * wobble;
  // across the whole picture (1080 wide in a Short, 1920 in a wide video)
  const { W, H } = useSize();
  const surf = `M 0 ${y + wav(0)} Q ${W / 4} ${y - 20 + wav(1)} ${W / 2} ${y + wav(2)} T ${W} ${y + wav(3)} L ${W} ${H} L 0 ${H} Z`;
  return (
    <Svg>
      <defs>
        <pattern id="water-tone" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="6" cy="6" r="2.6" fill={INK} />
        </pattern>
      </defs>
      <path d={surf} fill={manga ? 'url(#water-tone)' : '#2f8fe8'} stroke={INK} strokeWidth={8} opacity={manga ? 0.8 : 1} />
      {Array.from({ length: 4 }, (_, i) => {
        const r = ((frame * 4 + i * 90) % 360) + 30;
        return <ellipse key={i} cx={x} cy={y + 10} rx={r * 1.6} ry={r * 0.32} fill="none" stroke={manga ? '#ffffff' : '#e8f6ff'} strokeWidth={8} opacity={1 - r / 400} />;
      })}
    </Svg>
  );
};
