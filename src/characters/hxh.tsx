import React from 'react';
import { interpolate, random, useCurrentFrame } from 'remotion';
import { useStyle } from '../engine/context';
import { INK, LETTER_FONT, MANGA_SPOT, PAPER, SFX_FONT, clamp } from '../widgets/theme';
import { useViewBox } from '../widgets/size';

// Hunter x Hunter props. All positioned by their centre (x, y) on the 1080 x 1920 canvas.

const SKIN = '#f6d2b4';
const SKIN_SHADE = '#e3b593';
const SLEEVE = '#3f8f4a';

const Abs: React.FC<{ x: number; y: number; w: number; h: number; rotate?: number; children: React.ReactNode; vb: string; ink?: boolean }> = ({ x, y, w, h, rotate = 0, children, vb, ink }) => {
  const manga = useStyle() === 'manga';
  return (
    <svg
      viewBox={vb}
      width={w}
      height={h}
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        overflow: 'visible',
        transform: `rotate(${rotate}deg)`,
        filter: manga && ink !== false ? 'grayscale(1) contrast(1.3)' : undefined,
      }}
    >
      {children}
    </svg>
  );
};

/** Rock / paper / scissors hand (back of the hand facing us, wrist at the bottom). */
export const Hand: React.FC<{ pose: 'rock' | 'paper' | 'scissors'; x: number; y: number; size?: number; rotate?: number; scale?: number }> = ({ pose, x, y, size = 360, rotate = 0, scale = 1 }) => {
  const s = { fill: SKIN, stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const };
  const finger = (fx: number, len: number, angle: number, w = 44) => (
    <rect x={fx - w / 2} y={240 - len} width={w} height={len + 30} rx={w / 2} {...s} transform={`rotate(${angle} ${fx} 250)`} />
  );
  const curled = (fx: number) => <rect x={fx - 23} y={196} width={46} height={74} rx={22} {...s} />;
  return (
    <Abs x={x} y={y} w={size * scale} h={size * 1.25 * scale} rotate={rotate} vb="0 0 400 500">
      {/* sleeve + wrist */}
      <rect x={140} y={380} width={120} height={140} fill={SKIN_SHADE} stroke={INK} strokeWidth={7} />
      <rect x={118} y={440} width={164} height={80} rx={10} fill={SLEEVE} stroke={INK} strokeWidth={7} />
      {pose === 'paper' && (
        <>
          {finger(140, 150, -14)}
          {finger(186, 190, -5)}
          {finger(232, 198, 4)}
          {finger(276, 160, 13)}
        </>
      )}
      {pose === 'scissors' && (
        <>
          {curled(250)}
          {curled(288)}
          {finger(158, 200, -16)}
          {finger(210, 210, 6)}
        </>
      )}
      {pose === 'rock' && (
        <>
          {curled(140)}
          {curled(186)}
          {curled(232)}
          {curled(278)}
        </>
      )}
      {/* palm */}
      <rect x={108} y={232} width={196} height={176} rx={58} {...s} />
      {pose === 'rock' && (
        <>
          <path d="M 163 236 L 163 262 M 209 236 L 209 262 M 255 236 L 255 262" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          {/* thumb across the front */}
          <rect x={112} y={262} width={150} height={52} rx={26} {...s} transform="rotate(-8 112 288)" />
        </>
      )}
      {pose === 'scissors' && <rect x={214} y={262} width={110} height={48} rx={24} {...s} transform="rotate(-6 214 286)" />}
      {pose === 'paper' && <rect x={40} y={272} width={150} height={50} rx={25} {...s} transform="rotate(-38 160 297)" />}
      <path d="M 150 360 Q 200 380 262 356" fill="none" stroke={SKIN_SHADE} strokeWidth={6} strokeLinecap="round" />
    </Abs>
  );
};

/** Flickering flame-shaped aura around an ellipse. `power` 0..1 scales the flames. */
export const Aura: React.FC<{ x: number; y: number; rx: number; ry: number; power?: number; color?: string }> = ({ x, y, rx, ry, power = 1, color = '#ffd34d' }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  const viewBox = useViewBox(); // before any early return: hooks must run on every frame
  if (power <= 0.01) return null;
  const tongues = 22;
  const path = (scale: number, seed: string) => {
    const pts: string[] = [];
    for (let i = 0; i <= tongues * 2; i++) {
      const a = (i / (tongues * 2)) * Math.PI * 2 - Math.PI / 2;
      const outer = i % 2 === 0;
      const up = Math.max(0, -Math.sin(a)); // flames are taller at the top
      const flick = random(`${seed}${i}-${Math.floor(frame / 3)}`);
      const r = outer ? 1 + (0.18 + up * 0.55 + flick * 0.2) * power * scale : 1 + 0.06 * power;
      pts.push(`${x + Math.cos(a) * rx * r},${y + Math.sin(a) * ry * r - (outer ? up * 40 * power * scale : 0)}`);
    }
    return `M ${pts.join(' L ')} Z`;
  };
  return (
    <svg viewBox={viewBox} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {manga ? (
        <>
          <path d={path(1, 'a')} fill={PAPER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d={path(0.6, 'b')} fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" opacity={0.7} />
        </>
      ) : (
        <>
          <path d={path(1, 'a')} fill={color} opacity={0.35} />
          <path d={path(0.6, 'b')} fill="#fff6c8" opacity={0.5} />
        </>
      )}
    </svg>
  );
};

/** A glass of water with a leaf; `level` 0..1 = full, above 1 = overflowing. */
export const WaterGlass: React.FC<{ x: number; y: number; level: number; size?: number }> = ({ x, y, level, size = 520 }) => {
  const frame = useCurrentFrame();
  const WATER = useStyle() === 'manga' ? '#9a9a9a' : '#a9dcff';
  const fill = Math.min(level, 1);
  const top = 120 + (1 - fill) * 300; // water surface y (glass inner from y=120 to 420)
  const over = Math.max(0, level - 1);
  const wave = (k: number) => Math.sin(frame / 4 + k) * 4;
  const drips = [70, 128, 330, 280];
  return (
    <Abs x={x} y={y} w={size} h={size * 1.15} vb="0 0 400 460">
      <defs>
        <clipPath id="glass-in">
          <path d="M 92 100 L 308 100 L 286 430 L 114 430 Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#glass-in)">
        <path d={`M 60 ${top + wave(0)} Q 150 ${top - 10 + wave(1)} 200 ${top + wave(2)} T 340 ${top + wave(3)} L 340 460 L 60 460 Z`} fill={WATER} stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={150 + i * 45} cy={400 - ((frame * (1.5 + i * 0.4) + i * 50) % 260)} r={6 - i} fill="#ffffff" opacity={0.8} />
        ))}
      </g>
      {/* overflow sheets + drips */}
      {over > 0 && (
        <g>
          <path d={`M 92 100 Q 70 ${130 + over * 300} 66 ${130 + over * 330}`} fill="none" stroke={WATER} strokeWidth={12} strokeLinecap="round" />
          <path d={`M 308 100 Q 330 ${130 + over * 300} 334 ${130 + over * 330}`} fill="none" stroke={WATER} strokeWidth={12} strokeLinecap="round" />
          {drips.map((dx, i) => {
            const t = ((frame * 6 + i * 70) % 260) / 260;
            return <ellipse key={i} cx={dx} cy={110 + t * 360} rx={7} ry={11} fill={WATER} stroke={INK} strokeWidth={3} opacity={Math.min(1, over * 4)} />;
          })}
        </g>
      )}
      {/* glass */}
      <path d="M 86 92 L 314 92 L 290 438 L 110 438 Z" fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 110 120 L 126 400" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
      {/* leaf on the surface */}
      <g transform={`translate(${200 + Math.sin(frame / 9) * 20} ${Math.min(top, 430) - 6 - over * 30}) rotate(${Math.sin(frame / 7) * 12})`}>
        <path d="M -48 0 Q 0 -32 48 0 Q 0 32 -48 0 Z" fill="#57b85f" stroke={INK} strokeWidth={5} />
        <path d="M -40 0 L 44 0" stroke={INK} strokeWidth={3} />
      </g>
    </Abs>
  );
};

const NEN_TYPES = ['ENHANCEMENT', 'TRANSMUTATION', 'CONJURATION', 'SPECIALIZATION', 'MANIPULATION', 'EMISSION'] as const;

/** The six Nen types on a hexagon (Enhancement on top). `highlight` circles one type from frame `at`. */
export const NenChart: React.FC<{ x: number; y: number; size?: number; highlight?: (typeof NEN_TYPES)[number]; at?: number; reveal?: number }> = ({
  x,
  y,
  size = 820,
  highlight,
  at = 0,
  reveal = 1,
}) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  const R = 250;
  const pt = (i: number, r = R) => [Math.cos((i / 6) * Math.PI * 2 - Math.PI / 2) * r, Math.sin((i / 6) * Math.PI * 2 - Math.PI / 2) * r] as const;
  const hi = highlight ? NEN_TYPES.indexOf(highlight) : -1;
  const ring = interpolate(frame, [at, at + 8], [0, 1], clamp);
  const spot = manga ? MANGA_SPOT : '#ffd34d';
  const line = manga ? INK : '#e8ecf5';
  return (
    <Abs x={x} y={y} w={size} h={size} vb="-420 -420 840 840" ink={false}>
      <polygon points={NEN_TYPES.map((_, i) => pt(i).join(',')).join(' ')} fill={manga ? PAPER : 'rgba(10,12,22,0.7)'} stroke={line} strokeWidth={8} />
      {NEN_TYPES.map((_, i) => (
        <line key={i} x1={0} y1={0} x2={pt(i)[0]} y2={pt(i)[1]} stroke={line} strokeWidth={3} opacity={0.5} />
      ))}
      <text x={0} y={18} textAnchor="middle" fontFamily={SFX_FONT} fontSize={64} fill={line}>
        NEN
      </text>
      {NEN_TYPES.map((name, i) => {
        const [lx, ly] = pt(i, R + 92);
        const show = interpolate(reveal * 6 - i, [0, 1], [0, 1], clamp);
        const isHi = i === hi && frame >= at;
        return (
          <g key={name} opacity={show}>
            <circle cx={pt(i)[0]} cy={pt(i)[1]} r={isHi ? 26 : 16} fill={isHi ? spot : line} stroke={INK} strokeWidth={4} />
            <text x={lx} y={ly + 12} textAnchor="middle" fontFamily={LETTER_FONT} fontWeight={700} fontSize={isHi ? 40 : 30} fill={isHi ? spot : line}>
              {name}
            </text>
          </g>
        );
      })}
      {hi >= 0 && frame >= at && (
        <ellipse
          cx={pt(hi, R + 92)[0]}
          cy={pt(hi, R + 92)[1]}
          rx={190 * ring}
          ry={58 * ring}
          fill="none"
          stroke={spot}
          strokeWidth={8}
          strokeDasharray="1300"
          strokeDashoffset={1300 * (1 - ring)}
          transform={`rotate(-4 ${pt(hi, R + 92)[0]} ${pt(hi, R + 92)[1]})`}
        />
      )}
    </Abs>
  );
};

/** Aura blast ball flying along a direction (Jajanken: Paper). `t` 0..1 = travel progress. */
export const AuraBlast: React.FC<{ fromX: number; fromY: number; toX: number; toY: number; t: number; r?: number }> = ({ fromX, fromY, toX, toY, t, r = 120 }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  const viewBox = useViewBox(); // before any early return: hooks must run on every frame
  if (t <= 0) return null;
  const cx = fromX + (toX - fromX) * t;
  const cy = fromY + (toY - fromY) * t;
  const ang = Math.atan2(toY - fromY, toX - fromX);
  const wob = 1 + Math.sin(frame / 2) * 0.05;
  const trail = Array.from({ length: 10 }, (_, i) => {
    const off = (random(`tr${i}`) - 0.5) * r * 1.4;
    const len = r * (1.5 + random(`tl${i}`) * 2.5);
    const sx = cx - Math.cos(ang) * r * 0.6 + Math.cos(ang + Math.PI / 2) * off;
    const sy = cy - Math.sin(ang) * r * 0.6 + Math.sin(ang + Math.PI / 2) * off;
    return <line key={i} x1={sx} y1={sy} x2={sx - Math.cos(ang) * len} y2={sy - Math.sin(ang) * len} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  });
  return (
    <svg viewBox={viewBox} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {trail}
      <circle cx={cx} cy={cy} r={r * 1.25 * wob} fill={manga ? PAPER : '#ffe58a'} stroke={INK} strokeWidth={8} opacity={manga ? 1 : 0.5} />
      <circle cx={cx} cy={cy} r={r * wob} fill={manga ? '#fff' : '#fff6c8'} stroke={INK} strokeWidth={5} strokeDasharray="22 14" />
      <circle cx={cx} cy={cy} r={r * 0.5} fill={manga ? INK : '#ffffff'} opacity={manga ? 0.15 : 0.9} />
    </svg>
  );
};

/** Aura blade extending from a point (Jajanken: Scissors). `t` 0..1 = how far it has grown. */
export const AuraBlade: React.FC<{ x: number; y: number; angle: number; length?: number; t: number }> = ({ x, y, angle, length = 520, t }) => {
  const manga = useStyle() === 'manga';
  const viewBox = useViewBox(); // before any early return: hooks must run on every frame
  if (t <= 0) return null;
  const L = length * t;
  return (
    <svg viewBox={viewBox} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <g transform={`translate(${x} ${y}) rotate(${angle})`}>
        <path d={`M 0 -46 L ${L} -8 L ${L + 70} 0 L ${L} 8 L 0 46 Z`} fill={manga ? PAPER : '#ffe58a'} stroke={INK} strokeWidth={8} strokeLinejoin="round" opacity={manga ? 1 : 0.85} />
        <path d={`M 10 0 L ${L + 40} 0`} stroke={INK} strokeWidth={4} />
        <path d={`M 10 -22 L ${L * 0.8} -8`} stroke={manga ? INK : '#ffffff'} strokeWidth={3} opacity={0.6} />
      </g>
    </svg>
  );
};
