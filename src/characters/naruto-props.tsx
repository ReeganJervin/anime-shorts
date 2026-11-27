import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useStyle } from '../engine/context';
import { INK, PAPER, SFX_FONT } from '../widgets/theme';

// Naruto props. Positioned by centre (x, y) on the 1080 x 1920 canvas.

const CHAKRA = '#4fb3ff';

/**
 * Front-view body outline with the chakra network.
 *  network 0..1 = how much of the pathway system is lit
 *  points  0..1 = how many chakra points (tenketsu) are shown
 *  glow    'body' lights the whole body (physical energy), 'mind' lights the head (spiritual energy)
 *  drain   0..1 = chakra running out (network fades, flickers)
 */
export const ChakraBody: React.FC<{ x: number; y: number; height?: number; network?: number; points?: number; glow?: 'none' | 'body' | 'mind'; glowAmount?: number; drain?: number }> = ({
  x,
  y,
  height = 1000,
  network = 0,
  points = 0,
  glow = 'none',
  glowAmount = 1,
  drain = 0,
}) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  const w = height * 0.5;
  const line = manga ? INK : CHAKRA;
  const flick = drain > 0 ? (random(`fl${Math.floor(frame / 2)}`) > drain * 0.8 ? 1 : 0.2) : 1;
  const silhouette =
    'M 150 22 C 186 22 204 50 204 80 C 204 112 186 136 150 136 C 114 136 96 112 96 80 C 96 50 114 22 150 22 Z ' +
    'M 128 140 L 172 140 L 176 158 Q 232 164 244 196 L 284 352 Q 290 372 272 376 Q 258 378 254 362 L 222 252 L 214 330 L 226 584 Q 228 600 210 600 L 186 600 Q 172 600 170 584 L 156 400 L 144 400 L 130 584 Q 128 600 114 600 L 90 600 Q 72 600 74 584 L 86 330 L 78 252 L 46 362 Q 42 378 28 376 Q 10 372 16 352 L 56 196 Q 68 164 124 158 Z';
  // main chakra pathways, all starting at the chest
  const paths = [
    'M 150 210 L 150 120 L 150 60',
    'M 150 210 Q 110 200 80 230 L 58 300 L 32 358',
    'M 150 210 Q 190 200 220 230 L 242 300 L 268 358',
    'M 150 210 L 150 330 Q 128 380 120 460 L 108 580',
    'M 150 210 L 150 330 Q 172 380 180 460 L 192 580',
    'M 150 260 Q 112 280 100 320',
    'M 150 260 Q 188 280 200 320',
    'M 150 120 Q 124 96 122 70',
    'M 150 120 Q 176 96 178 70',
  ];
  const dots = Array.from({ length: 72 }, (_, i) => {
    const p = paths[i % paths.length];
    const nums = p.match(/-?\d+(\.\d+)?/g)!.map(Number);
    const pairs: [number, number][] = [];
    for (let k = 0; k < nums.length; k += 2) pairs.push([nums[k], nums[k + 1]]);
    const t = random(`d${i}`);
    const seg = Math.min(pairs.length - 2, Math.floor(t * (pairs.length - 1)));
    const f = t * (pairs.length - 1) - seg;
    const [ax, ay] = pairs[seg];
    const [bx, by] = pairs[seg + 1];
    return [ax + (bx - ax) * f + (random(`dx${i}`) - 0.5) * 18, ay + (by - ay) * f + (random(`dy${i}`) - 0.5) * 18] as const;
  });
  return (
    <svg viewBox="0 0 300 620" width={w} height={height * 1.033} style={{ position: 'absolute', left: x - w / 2, top: y - height / 2, overflow: 'visible' }}>
      <defs>
        <filter id="cb-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <clipPath id="cb-body">
          <path d={silhouette} />
        </clipPath>
        <pattern id="cb-tone" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="3.5" cy="3.5" r="1.7" fill={INK} />
        </pattern>
      </defs>
      <path d={silhouette} fill={manga ? PAPER : 'rgba(255,255,255,0.08)'} stroke={manga ? INK : '#cfe8ff'} strokeWidth={5} strokeLinejoin="round" fillRule="nonzero" />
      {glow !== 'none' && glowAmount > 0 && (
        <g clipPath="url(#cb-body)" opacity={glowAmount}>
          {glow === 'body' ? (
            manga ? (
              <rect width="300" height="620" fill="url(#cb-tone)" opacity={0.75} />
            ) : (
              <rect width="300" height="620" fill="#ff9a3c" opacity={0.45} />
            )
          ) : manga ? (
            <circle cx={150} cy={80} r={60} fill="url(#cb-tone)" opacity={0.85} />
          ) : (
            <circle cx={150} cy={80} r={70} fill="#b28cff" opacity={0.6} />
          )}
        </g>
      )}
      {glow === 'mind' && glowAmount > 0 && (
        <g opacity={glowAmount}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i / 8) * Math.PI * 2 + frame / 30;
            return <line key={i} x1={150 + Math.cos(a) * 70} y1={80 + Math.sin(a) * 70} x2={150 + Math.cos(a) * 96} y2={80 + Math.sin(a) * 96} stroke={manga ? INK : '#b28cff'} strokeWidth={5} strokeLinecap="round" />;
          })}
        </g>
      )}
      {network > 0 && (
        <g opacity={flick * (1 - drain * 0.85)}>
          {!manga && paths.map((d, i) => <path key={`g${i}`} d={d} fill="none" stroke={CHAKRA} strokeWidth={14} opacity={0.5} filter="url(#cb-glow)" strokeDasharray={600} strokeDashoffset={600 * (1 - network)} />)}
          {paths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={line} strokeWidth={manga ? 5 : 6} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - network)} />
          ))}
          <circle cx={150} cy={210} r={16 * network} fill={manga ? INK : '#ffffff'} stroke={line} strokeWidth={4} />
        </g>
      )}
      {points > 0 &&
        dots.slice(0, Math.round(dots.length * points)).map(([dx, dy], i) => (
          <circle key={i} cx={dx} cy={dy} r={4.5} fill={manga ? PAPER : '#ffffff'} stroke={manga ? INK : CHAKRA} strokeWidth={2.5} opacity={1 - drain * 0.8} />
        ))}
    </svg>
  );
};

/** Energy orb. kind: physical (warm, solid), spiritual (light, rings), chakra (both, spiral). */
export const EnergyOrb: React.FC<{ x: number; y: number; r: number; kind: 'physical' | 'spiritual' | 'chakra'; label?: string; scale?: number }> = ({ x, y, r, kind, label, scale = 1 }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  if (scale <= 0.01) return null;
  const R = r * scale * (1 + Math.sin(frame / 6) * 0.03);
  const spin = frame * 3;
  const fill = manga ? (kind === 'physical' ? '#3a3a3a' : PAPER) : kind === 'physical' ? '#ff8a3d' : kind === 'spiritual' ? '#a98bff' : CHAKRA;
  const detail = manga ? (kind === 'physical' ? PAPER : INK) : '#ffffff';
  return (
    <>
      <svg viewBox="-110 -110 220 220" width={R * 2.2} height={R * 2.2} style={{ position: 'absolute', left: x - R * 1.1, top: y - R * 1.1, overflow: 'visible' }}>
        {!manga && <circle r={100} fill={fill} opacity={0.35} />}
        <circle r={86} fill={fill} stroke={INK} strokeWidth={7} />
        <g transform={`rotate(${spin})`}>
          {kind === 'physical' &&
            [0, 1, 2, 3, 4, 5].map((i) => (
              <path key={i} transform={`rotate(${i * 60})`} d="M 0 -20 Q 28 -46 18 -74 Q 46 -50 30 -14 Z" fill={detail} opacity={0.85} />
            ))}
          {kind === 'spiritual' && (
            <>
              <circle r={62} fill="none" stroke={detail} strokeWidth={4} strokeDasharray="14 10" />
              <circle r={36} fill="none" stroke={detail} strokeWidth={4} strokeDasharray="8 8" />
              <circle r={12} fill={detail} />
            </>
          )}
          {kind === 'chakra' && <path d="M 0 0 C 30 -10 40 -50 0 -62 C -60 -70 -80 0 -40 46 C 0 90 80 60 74 0" fill="none" stroke={detail} strokeWidth={8} strokeLinecap="round" />}
        </g>
      </svg>
      {label && (
        <div
          style={{
            position: 'absolute',
            left: x,
            top: y + R * 1.25,
            transform: 'translate(-50%, 0) rotate(-3deg)',
            fontFamily: SFX_FONT,
            fontSize: Math.max(44, r * 0.42),
            letterSpacing: 2,
            color: manga ? INK : '#ffffff',
            WebkitTextStroke: `6px ${manga ? PAPER : '#000'}`,
            paintOrder: 'stroke fill',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      )}
    </>
  );
};
