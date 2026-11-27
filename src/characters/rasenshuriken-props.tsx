import React, { useId } from 'react';
import { random, useCurrentFrame } from 'remotion';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';
import { useViewBox } from '../widgets/size';

// Rasenshuriken props: the burst of microscopic wind blades, a magnified view of cells and chakra pathways being cut,
// red damage cracks, and the stone toad statue (too much natural energy).

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const useSafeId = () => useId().replace(/[^a-zA-Z0-9]/g, '');

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

/** The impact: a sphere that expands into countless tiny blade slashes. Centred on (x, y). `t` 0..1. */
export const BladeSphere: React.FC<{ x: number; y: number; r?: number; t: number; count?: number }> = ({ x, y, r = 360, t, count = 160 }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  const R = r * (0.25 + 0.75 * Math.sqrt(c01(t)));
  return (
    <Svg>
      <circle cx={x} cy={y} r={R} fill={PAPER} fillOpacity={0.55} stroke={INK} strokeWidth={8} />
      <circle cx={x} cy={y} r={R * 0.92} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="6 10" opacity={0.5} />
      {Array.from({ length: count }, (_, i) => {
        // spread points evenly in the disc, flickering every couple of frames
        const seed = `${i}-${Math.floor(frame / 2) % 4}`;
        const a = random(`ba${seed}`) * Math.PI * 2;
        const d = Math.sqrt(random(`bd${seed}`)) * R * 0.95;
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d;
        const len = 10 + random(`bl${seed}`) * 18;
        const ang = random(`bo${seed}`) * Math.PI;
        return (
          <line
            key={i}
            x1={px - Math.cos(ang) * len}
            y1={py - Math.sin(ang) * len}
            x2={px + Math.cos(ang) * len}
            y2={py + Math.sin(ang) * len}
            stroke={i % 7 === 0 ? MANGA_SPOT : INK}
            strokeWidth={i % 7 === 0 ? 4 : 3}
            strokeLinecap="round"
          />
        );
      })}
    </Svg>
  );
};

/**
 * A magnifier on the body: round cells with a chakra pathway running through them.
 * `cut` 0..1 sends tiny blades across: the pathway breaks and cells split with red cracks.
 */
export const CellZoom: React.FC<{ x: number; y: number; r?: number; cut: number }> = ({ x, y, r = 360, cut }) => {
  const frame = useCurrentFrame();
  const id = useSafeId();
  const cells: [number, number, number][] = [];
  for (let gy = -3; gy <= 3; gy++) {
    for (let gx = -3; gx <= 3; gx++) {
      const cx = x + gx * r * 0.3 + (gy % 2 ? r * 0.15 : 0) + (random(`cx${gx}${gy}`) - 0.5) * 16;
      const cy = y + gy * r * 0.27 + (random(`cy${gx}${gy}`) - 0.5) * 16;
      cells.push([cx, cy, r * 0.12 + random(`cr${gx}${gy}`) * r * 0.02]);
    }
  }
  const path = `M ${x - r} ${y + r * 0.05} C ${x - r * 0.4} ${y - r * 0.3} ${x + r * 0.2} ${y + r * 0.35} ${x + r} ${y - r * 0.05}`;
  const k = c01(cut);
  return (
    <Svg>
      <defs>
        <clipPath id={`cz${id}`}>
          <circle cx={x} cy={y} r={r} />
        </clipPath>
      </defs>
      <circle cx={x} cy={y} r={r} fill={PAPER} />
      <g clipPath={`url(#cz${id})`}>
        {cells.map(([cx, cy, cr], i) => {
          const hit = k > 0 && random(`ch${i}`) < 0.75 && random(`ct${i}`) < k * 1.2;
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r={cr} fill={hit ? '#e9c9c6' : PAPER} stroke={INK} strokeWidth={5} />
              <circle cx={cx + cr * 0.15} cy={cy - cr * 0.1} r={cr * 0.3} fill={INK} opacity={0.35} />
              {hit && <path d={`M ${cx - cr} ${cy - cr * 0.3} L ${cx - cr * 0.2} ${cy + cr * 0.1} L ${cx + cr * 0.1} ${cy - cr * 0.2} L ${cx + cr} ${cy + cr * 0.3}`} fill="none" stroke={MANGA_SPOT} strokeWidth={5} strokeLinejoin="round" />}
            </g>
          );
        })}
        {/* the chakra pathway: a glowing channel that breaks into pieces when cut */}
        <path d={path} fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" />
        <path d={path} fill="none" stroke={MANGA_SPOT} strokeWidth={20} strokeLinecap="round" strokeDasharray={k > 0.3 ? '60 40' : 'none'} />
        {/* blades sweeping across */}
        {k > 0 &&
          k < 1 &&
          Array.from({ length: 26 }, (_, i) => {
            const px = x - r + ((frame * 22 + i * 97) % (2 * r));
            const py = y - r + random(`sy${i}`) * 2 * r;
            return <line key={i} x1={px - 16} y1={py + 6} x2={px + 16} y2={py - 6} stroke={INK} strokeWidth={4} strokeLinecap="round" />;
          })}
      </g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={16} />
      <circle cx={x} cy={y} r={r - 12} fill="none" stroke={MANGA_SPOT} strokeWidth={5} />
      <path d={`M ${x + r * 0.68} ${y + r * 0.68} L ${x + r * 1.05} ${y + r * 1.05}`} stroke={INK} strokeWidth={34} strokeLinecap="round" />
    </Svg>
  );
};

/** Red damage cracks spreading out from (x, y) toward `angle` degrees. `t` 0..1. */
export const DamageCracks: React.FC<{ x: number; y: number; len?: number; angle?: number; t: number }> = ({ x, y, len = 300, angle = -90, t }) => {
  if (t <= 0) return null;
  const base = (angle * Math.PI) / 180;
  return (
    <Svg>
      {Array.from({ length: 5 }, (_, i) => {
        const a = base + (i - 2) * 0.28;
        let px = x;
        let py = y;
        const pts = [`${px},${py}`];
        for (let k = 0; k < 6; k++) {
          px += Math.cos(a) * (len / 6) + (random(`dc${i}${k}`) - 0.5) * 30;
          py += Math.sin(a) * (len / 6) + (random(`dd${i}${k}`) - 0.5) * 30;
          pts.push(`${px},${py}`);
        }
        return (
          <polyline key={i} points={pts.join(' ')} fill="none" stroke={MANGA_SPOT} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - c01(t * 1.3 - i * 0.07)} />
        );
      })}
    </Svg>
  );
};

/** A stone toad statue on a plinth, base centre (x, y). `stone` 0..1 turns it from flesh-light to cracked grey stone. */
export const StoneToad: React.FC<{ x: number; y: number; size?: number; stone?: number }> = ({ x, y, size = 520, stone = 1 }) => {
  const id = useSafeId();
  const s = size / 520;
  const fill = stone > 0.5 ? '#9a978f' : PAPER;
  return (
    <Svg>
      <defs>
        <pattern id={`st${id}`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="7" cy="7" r="2.6" fill={INK} opacity={0.35} />
        </pattern>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {/* plinth */}
        <rect x={-230} y={-60} width={460} height={60} fill={fill} stroke={INK} strokeWidth={9} />
        {/* body */}
        <path d="M -200 -60 Q -230 -250 -110 -330 Q 0 -380 110 -330 Q 230 -250 200 -60 Z" fill={fill} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <path d="M -200 -60 Q -230 -250 -110 -330 Q 0 -380 110 -330 Q 230 -250 200 -60 Z" fill={`url(#st${id})`} opacity={stone} />
        {/* eyes on top of the head */}
        {[-90, 90].map((ex) => (
          <g key={ex}>
            <circle cx={ex} cy={-340} r={58} fill={fill} stroke={INK} strokeWidth={10} />
            <rect x={ex - 30} y={-348} width={60} height={14} rx={6} fill={INK} />
          </g>
        ))}
        {/* wide mouth line + front legs */}
        <path d="M -150 -220 Q 0 -150 150 -220" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <path d="M -170 -60 Q -190 -130 -130 -150 Q -100 -100 -110 -60 Z M 170 -60 Q 190 -130 130 -150 Q 100 -100 110 -60 Z" fill={fill} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {/* stone cracks */}
        {stone > 0 && (
          <g stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={stone}>
            <polyline points="-60,-320 -40,-260 -70,-200 -40,-130" />
            <polyline points="80,-300 60,-240 100,-180" />
            <polyline points="-150,-110 -110,-90 -120,-60" />
          </g>
        )}
      </g>
    </Svg>
  );
};
