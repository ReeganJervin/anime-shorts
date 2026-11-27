import React from 'react';
import { useCurrentFrame } from 'remotion';
import { useStyle } from '../engine/context';
import { INK, PAPER } from '../widgets/theme';

// Rasengan + Rasenshuriken. Centred on (x, y) on the 1080 x 1920 canvas.

const CHAKRA = '#4fb3ff';

/** Spinning chakra sphere. `compress` 0 = loose swirling chakra, 1 = a tight, finished Rasengan. */
export const Rasengan: React.FC<{ x: number; y: number; r?: number; compress?: number; scale?: number }> = ({ x, y, r = 160, compress = 1, scale = 1 }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  if (scale <= 0.01) return null;
  const R = r * scale * (1.5 - compress * 0.5);
  const spin = frame * (6 + compress * 10);
  const loose = 1 - compress;
  const arcs = [0.92, 0.74, 0.56, 0.38];
  return (
    <svg viewBox="-120 -120 240 240" width={R * 2.4} height={R * 2.4} style={{ position: 'absolute', left: x - R * 1.2, top: y - R * 1.2, overflow: 'visible' }}>
      <defs>
        <pattern id="ras-tone" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="3.5" cy="3.5" r="1.6" fill={INK} />
        </pattern>
      </defs>
      {!manga && <circle r={110} fill={CHAKRA} opacity={0.3} />}
      <circle r={100} fill={manga ? PAPER : '#bfe6ff'} stroke={INK} strokeWidth={6} opacity={0.4 + compress * 0.6} />
      {manga && <circle r={100} fill="url(#ras-tone)" opacity={0.35} />}
      {arcs.map((k, i) => (
        <g key={i} transform={`rotate(${spin * (i % 2 ? -1 : 1) * (1 + i * 0.25)})`}>
          <path
            d={`M ${100 * k} 0 A ${100 * k} ${100 * k * (1 - loose * 0.4)} 0 0 1 ${-60 * k} ${74 * k}`}
            fill="none"
            stroke={manga ? INK : '#ffffff'}
            strokeWidth={9 - i}
            strokeLinecap="round"
          />
          <path
            d={`M ${-100 * k} 0 A ${100 * k} ${100 * k * (1 - loose * 0.4)} 0 0 1 ${60 * k} ${-74 * k}`}
            fill="none"
            stroke={manga ? INK : CHAKRA}
            strokeWidth={6 - i * 0.6}
            strokeLinecap="round"
          />
        </g>
      ))}
      {/* loose chakra streaks before it is compressed */}
      {loose > 0.05 &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <path
            key={`l${i}`}
            transform={`rotate(${spin * 0.6 + i * 60})`}
            d="M 70 -20 Q 130 -60 120 -110"
            fill="none"
            stroke={manga ? INK : CHAKRA}
            strokeWidth={6}
            strokeLinecap="round"
            opacity={loose}
          />
        ))}
      <circle r={18 + compress * 8} fill="#ffffff" stroke={INK} strokeWidth={4} />
    </svg>
  );
};

/** Wind Release: Rasenshuriken. `blades` 0..1 grows the four wind blades and ring around the Rasengan core. */
export const Rasenshuriken: React.FC<{ x: number; y: number; r?: number; blades?: number }> = ({ x, y, r = 260, blades = 1 }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  const spin = frame * 14;
  const b = Math.max(0, Math.min(1, blades));
  return (
    <>
      <svg viewBox="-130 -130 260 260" width={r * 2.6} height={r * 2.6} style={{ position: 'absolute', left: x - r * 1.3, top: y - r * 1.3, overflow: 'visible' }}>
        {b > 0 && (
          <g transform={`rotate(${spin}) scale(${b})`}>
            <circle r={104} fill="none" stroke={manga ? INK : '#ffffff'} strokeWidth={4} strokeDasharray="16 10" opacity={0.7} />
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                transform={`rotate(${i * 90})`}
                d="M 26 -20 Q 70 -46 124 -20 Q 92 -8 70 6 Q 52 18 30 20 Z"
                fill={manga ? PAPER : '#e8fbff'}
                stroke={INK}
                strokeWidth={5}
                strokeLinejoin="round"
              />
            ))}
            {[0, 1, 2, 3].map((i) => (
              <path key={`s${i}`} transform={`rotate(${i * 90 + 18})`} d="M 40 -6 Q 80 -20 112 -12" fill="none" stroke={INK} strokeWidth={3} opacity={0.6} />
            ))}
          </g>
        )}
      </svg>
      <Rasengan x={x} y={y} r={r * 0.34} />
    </>
  );
};
