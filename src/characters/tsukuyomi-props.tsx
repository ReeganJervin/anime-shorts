import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';
import { useViewBox } from '../widgets/size';

// Tsukuyomi + Susanoo props.

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

/** The Tsukuyomi world: red sky, black moon, inverted (white-on-black) ground. Full-frame background. `t` 0..1 fades it in. */
export const TsukuyomiWorld: React.FC<{ t?: number }> = ({ t = 1 }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  return (
    <Svg opacity={t}>
      <defs>
        <pattern id="tw-tone" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="6" cy="6" r="3" fill="#000" opacity={0.45} />
        </pattern>
        <linearGradient id="tw-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8e0f1a" />
          <stop offset="100%" stopColor={MANGA_SPOT} />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="#09090d" />
      <rect width="1080" height="1250" fill="url(#tw-sky)" />
      <rect width="1080" height="1250" fill="url(#tw-tone)" />
      {/* black moon with a pale rim */}
      <circle cx={540} cy={700} r={230} fill="#09090d" stroke={PAPER} strokeWidth={8} />
      {/* drifting dark clouds */}
      {[0, 1, 2].map((i) => {
        const x = ((frame * (0.6 + i * 0.3) + i * 380) % 1500) - 200;
        return <ellipse key={i} cx={x} cy={460 + i * 220} rx={220} ry={46} fill="#09090d" opacity={0.75} />;
      })}
      {/* white-ink ground lines */}
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M 0 ${1290 + i * 90} Q 540 ${1270 + i * 90 + (i % 2 ? 20 : -20)} 1080 ${1290 + i * 90}`} stroke={PAPER} strokeWidth={3} opacity={0.35} fill="none" />
      ))}
    </Svg>
  );
};

/** Side-profile head silhouette with cracks spreading across it. `t` 0..1. */
export const CrackedHead: React.FC<{ x: number; y: number; size?: number; t: number }> = ({ x, y, size = 620, t }) => {
  const s = size / 600;
  const cracks = Array.from({ length: 7 }, (_, i) => {
    const pts: string[] = [`${300 + (random(`hc${i}`) - 0.5) * 80},${150 + random(`hd${i}`) * 80}`];
    let px = 300;
    let py = 180;
    for (let k = 0; k < 6; k++) {
      px += (random(`hx${i}${k}`) - 0.5) * 120;
      py += 40 + random(`hy${i}${k}`) * 40;
      pts.push(`${px},${py}`);
    }
    return pts.join(' ');
  });
  return (
    <svg viewBox="0 0 600 720" width={size} height={size * 1.2} style={{ position: 'absolute', left: x - size / 2, top: y - size * 0.6, overflow: 'visible' }}>
      <path d="M 200 640 L 200 560 Q 120 520 120 380 Q 120 140 320 120 Q 500 110 520 300 Q 530 360 560 410 Q 570 430 540 440 L 530 500 Q 520 540 470 540 L 430 540 L 430 640 Z" fill={PAPER} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <g>
        {cracks.map((p, i) => (
          <polyline key={i} points={p} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - Math.max(0, Math.min(1, t * 1.3 - i * 0.08)))} />
        ))}
      </g>
    </svg>
  );
};

/** Susanoo's ribcage rising behind someone. `t` 0..1 = how much has formed. Centred on x, base at y. */
export const SusanooRibs: React.FC<{ x: number; y: number; size?: number; t: number }> = ({ x, y, size = 900, t }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  const glow = 0.85 + Math.sin(frame / 6) * 0.1;
  return (
    <svg viewBox="-450 -1000 900 1000" width={size} height={size * 1.11} style={{ position: 'absolute', left: x - size / 2, top: y - size * 1.11, overflow: 'visible', opacity: Math.min(1, t * 1.4) * glow }}>
      <defs>
        <pattern id="sr-tone" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="6" cy="6" r="2.6" fill={MANGA_SPOT} />
        </pattern>
      </defs>
      {/* spine: a column of vertebrae */}
      {Array.from({ length: 9 }, (_, i) => {
        const vy = -60 - i * 105;
        if (-vy > 980 * t) return null;
        return <rect key={`v${i}`} x={-30} y={vy - 40} width={60} height={80} rx={18} fill={MANGA_SPOT} stroke={INK} strokeWidth={8} />;
      })}
      {/* ribs: bones that leave the spine, arc outward and curve back down and in, like a cage */}
      {Array.from({ length: 6 }, (_, i) => {
        const ry = -880 + i * 130;
        const shown = Math.max(0, Math.min(1, t * 7 - (5 - i)));
        if (shown <= 0) return null;
        const w = (250 + i * 24) * shown;
        const d = (sd: number) => `M ${sd * 26} ${ry} C ${sd * w * 0.55} ${ry - 50} ${sd * w * 1.02} ${ry + 30} ${sd * w * 0.9} ${ry + 150} C ${sd * w * 0.84} ${ry + 190} ${sd * w * 0.7} ${ry + 200} ${sd * w * 0.6} ${ry + 190}`;
        return (
          <g key={i}>
            {[-1, 1].map((sd) => (
              <path key={sd} d={d(sd)} fill="none" stroke={INK} strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" />
            ))}
            {[-1, 1].map((sd) => (
              <path key={`f${sd}`} d={d(sd)} fill="none" stroke={MANGA_SPOT} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
            ))}
          </g>
        );
      })}
    </svg>
  );
};
