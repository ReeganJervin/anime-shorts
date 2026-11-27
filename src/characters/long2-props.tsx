import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';

// Props for long video 2 (the Sharingan): a plain silhouette bust for characters who have no design yet,
// Kamui's vortex and its other dimension, a kunai, Kotoamatsukami's thought bubble, Izanami's loop,
// Danzō's arm of eyes, a bleeding eye, the Rinnegan, and a balance scale for "power vs price".

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

export type BustEyes = 'none' | 'sharingan' | 'mangekyo' | 'byakugan' | 'one';

/**
 * A solid ink head-and-shoulders silhouette with a name plate, for characters without a design (Obito, Shisui, Danzō, Neji...).
 * (x, y) is the centre of the figure; it is `size` tall. `eyes` adds a glint: red Sharingan, white Byakugan, or one red eye
 * with the other bandaged (Danzō). `scale` pops it in.
 */
export const Bust: React.FC<{ x: number; y: number; size?: number; name?: string; eyes?: BustEyes; scale?: number; opacity?: number }> = ({
  x,
  y,
  size = 420,
  name,
  eyes = 'none',
  scale = 1,
  opacity = 1,
}) => {
  if (scale <= 0.01) return null;
  const s = (size / 420) * scale;
  const eye = (ex: number, kind: 'red' | 'white' | 'band') =>
    kind === 'band' ? (
      <rect key={ex} x={ex - 34} y={-150} width={68} height={30} rx={8} fill={PAPER} stroke={INK} strokeWidth={4} transform={`rotate(-8 ${ex} -135)`} />
    ) : (
      <g key={ex}>
        <path d={`M ${ex - 26} -134 Q ${ex} -152 ${ex + 26} -134 Q ${ex} -120 ${ex - 26} -134 Z`} fill={kind === 'red' ? MANGA_SPOT : PAPER} stroke={PAPER} strokeWidth={3} />
        {kind === 'red' && <circle cx={ex} cy={-135} r={5} fill={INK} />}
      </g>
    );
  return (
    <Svg opacity={opacity}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {/* shoulders */}
        <path d="M -190 210 Q -190 70 -60 40 L 60 40 Q 190 70 190 210 Z" fill={INK} stroke={PAPER} strokeWidth={5} strokeLinejoin="round" />
        {/* neck + head with a few hair spikes */}
        <rect x={-34} y={-20} width={68} height={70} fill={INK} />
        <path d="M -92 -120 Q -100 -40 0 -14 Q 100 -40 92 -120 L 110 -170 L 70 -158 L 60 -214 L 20 -180 L -10 -230 L -36 -182 L -80 -206 L -78 -156 L -114 -168 Z" fill={INK} stroke={PAPER} strokeWidth={5} strokeLinejoin="round" />
        {eyes === 'sharingan' || eyes === 'mangekyo' ? [eye(-40, 'red'), eye(40, 'red')] : null}
        {eyes === 'byakugan' ? [eye(-40, 'white'), eye(40, 'white')] : null}
        {eyes === 'one' ? [eye(-40, 'band'), eye(40, 'red')] : null}
        {name && (
          <g transform="translate(0 250)">
            <rect x={-170} y={-38} width={340} height={76} fill={INK} stroke={PAPER} strokeWidth={4} transform="rotate(-2)" />
            <text x={0} y={18} textAnchor="middle" fontFamily={SFX_FONT} fontSize={50} letterSpacing={2} fill={PAPER} transform="rotate(-2)">
              {name}
            </text>
          </g>
        )}
      </g>
    </Svg>
  );
};

/** Kamui's spiral, spinning at (x, y). `t` 0..1 opens it; `spin` speeds it up. */
export const KamuiVortex: React.FC<{ x: number; y: number; r?: number; t: number; spin?: number }> = ({ x, y, r = 260, t, spin = 1 }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  const rot = frame * 6 * spin;
  const R = r * (0.3 + 0.7 * c01(t));
  const arm = (k: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2.4 + (k * Math.PI * 2) / 3;
      const rr = R * (1 - i / 44);
      pts.push(`${Math.cos(a) * rr},${Math.sin(a) * rr}`);
    }
    return `M ${pts.join(' L ')}`;
  };
  return (
    <Svg opacity={c01(t * 2)}>
      <g transform={`translate(${x} ${y}) rotate(${rot})`}>
        <circle r={R * 1.12} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="10 14" opacity={0.6} />
        <circle r={R} fill={PAPER} stroke={INK} strokeWidth={8} />
        {[0, 1, 2].map((k) => (
          <path key={k} d={arm(k)} fill="none" stroke={INK} strokeWidth={14 - k * 2} strokeLinecap="round" />
        ))}
        <circle r={R * 0.12} fill={INK} />
      </g>
    </Svg>
  );
};

/** Wraps a drawing and sucks it into a point (Kamui): it spins, shrinks and slides to (x, y) as `pull` goes 0 -> 1. */
export const Twist: React.FC<{ x: number; y: number; pull: number; children: React.ReactNode }> = ({ x, y, pull, children }) => {
  const p = c01(pull);
  if (p >= 0.99) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, transformOrigin: `${x}px ${y}px`, transform: `rotate(${p * 540}deg) scale(${1 - p})`, opacity: 1 - Math.max(0, p - 0.7) * 3 }}>
      {children}
    </div>
  );
};

/** Kamui's other dimension: floating stone blocks on a dark field. `t` fades it in. */
export const KamuiDimension: React.FC<{ t?: number }> = ({ t = 1 }) => {
  const frame = useCurrentFrame();
  const blocks: [number, number, number, number][] = [
    [180, 620, 160, 260], [420, 470, 120, 420], [700, 700, 220, 200], [1010, 540, 140, 360], [1260, 650, 260, 230], [1560, 500, 150, 400], [1780, 720, 110, 160],
  ];
  return (
    <Svg opacity={c01(t)}>
      <rect x={0} y={0} width={1920} height={1080} fill="#1a1a22" />
      {blocks.map(([bx, by, bw, bh], i) => {
        const bob = Math.sin(frame / 24 + i) * 10;
        return (
          <g key={i} transform={`translate(0 ${bob})`}>
            <rect x={bx - bw / 2} y={by - bh / 2} width={bw} height={bh} fill="#3a3a46" stroke={PAPER} strokeWidth={4} />
            <path d={`M ${bx - bw / 2} ${by - bh / 2} l 26 -26 l ${bw} 0 l -26 26 Z`} fill="#5a5a68" stroke={PAPER} strokeWidth={4} />
          </g>
        );
      })}
    </Svg>
  );
};

/** A kunai pointing along `angle` (degrees, 0 = right), centred at (x, y). */
export const Kunai: React.FC<{ x: number; y: number; size?: number; angle?: number; opacity?: number }> = ({ x, y, size = 220, angle = 0, opacity = 1 }) => {
  const s = size / 220;
  return (
    <Svg opacity={opacity}>
      <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
        <path d="M 110 0 L 20 -26 L -10 0 L 20 26 Z" fill={PAPER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 110 0 L -10 0" stroke={INK} strokeWidth={3} />
        <rect x={-70} y={-9} width={62} height={18} fill={INK} />
        {[-60, -46, -32, -18].map((hx) => <path key={hx} d={`M ${hx} -9 L ${hx + 8} 9`} stroke={PAPER} strokeWidth={3} />)}
        <circle cx={-88} cy={0} r={17} fill="none" stroke={INK} strokeWidth={7} />
      </g>
    </Svg>
  );
};

/** A manga thought bubble with its little trail of circles pointing to (tx, ty). Children are drawn inside it. `t` pops it in. */
export const ThoughtBubble: React.FC<{ x: number; y: number; w?: number; h?: number; tx: number; ty: number; t?: number; children?: React.ReactNode }> = ({
  x,
  y,
  w = 520,
  h = 300,
  tx,
  ty,
  t = 1,
  children,
}) => {
  if (t <= 0) return null;
  const k = c01(t);
  const bumps = 14;
  const d: string[] = [];
  for (let i = 0; i <= bumps; i++) {
    const a = (i / bumps) * Math.PI * 2;
    const px = Math.cos(a) * (w / 2);
    const py = Math.sin(a) * (h / 2);
    if (i === 0) d.push(`M ${px} ${py}`);
    else {
      const am = ((i - 0.5) / bumps) * Math.PI * 2;
      d.push(`Q ${Math.cos(am) * (w / 2) * 1.16} ${Math.sin(am) * (h / 2) * 1.2} ${px} ${py}`);
    }
  }
  return (
    <>
      <Svg opacity={c01(k * 2)}>
        {[0.35, 0.6, 0.8].map((f, i) => (
          <circle key={i} cx={tx + (x - tx) * f * 0.75} cy={ty + (y - ty) * f * 0.75} r={10 + i * 8} fill={PAPER} stroke={INK} strokeWidth={6} />
        ))}
        <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`}>
          <path d={d.join(' ')} fill={PAPER} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        </g>
      </Svg>
      <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: c01(k * 2 - 0.6) }}>
        {children}
      </div>
    </>
  );
};

/** Two arrows chasing each other round a circle (Izanami's loop). `t` 0..1 draws them; they keep turning. */
export const LoopArrows: React.FC<{ x: number; y: number; r?: number; t?: number; color?: string }> = ({ x, y, r = 220, t = 1, color = INK }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  const sweep = 150 * c01(t);
  const arc = (start: number) => {
    const a0 = (start * Math.PI) / 180;
    const a1 = ((start + sweep) * Math.PI) / 180;
    return `M ${Math.cos(a0) * r} ${Math.sin(a0) * r} A ${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r}`;
  };
  const head = (start: number) => {
    const a = ((start + sweep) * Math.PI) / 180;
    const hx = Math.cos(a) * r;
    const hy = Math.sin(a) * r;
    const deg = start + sweep + 90;
    return <path transform={`translate(${hx} ${hy}) rotate(${deg})`} d="M 0 -26 L 44 0 L 0 26 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
  };
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) rotate(${frame * 3})`}>
        {[0, 180].map((st) => (
          <g key={st}>
            <path d={arc(st)} fill="none" stroke={color} strokeWidth={26} strokeLinecap="round" />
            {t >= 0.9 && head(st)}
          </g>
        ))}
      </g>
    </Svg>
  );
};

/** Danzō's right arm, lined with Sharingan eyes. (x, y) is the shoulder, the arm runs to the right. `closed` 0..10 shuts eyes one by one. */
export const EyeArm: React.FC<{ x: number; y: number; length?: number; closed?: number; scale?: number }> = ({ x, y, length = 820, closed = 0, scale = 1 }) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;
  const L = length;
  const eyes = Array.from({ length: 10 }, (_, i) => ({ ex: 110 + (i % 5) * ((L - 230) / 4) + (i >= 5 ? 40 : 0), ey: i < 5 ? -34 : 34 }));
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {/* the arm, with bandage bands and a hand at the end */}
        <path d={`M 0 -90 L ${L - 120} -70 Q ${L - 60} -70 ${L - 40} -40 L ${L} -30 Q ${L + 30} 0 ${L} 30 L ${L - 40} 40 Q ${L - 60} 70 ${L - 120} 70 L 0 90 Z`} fill="#e9e3d6" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        {[0.15, 0.4, 0.65, 0.88].map((f, i) => (
          <path key={i} d={`M ${(L - 120) * f} ${-88 + f * 16} L ${(L - 120) * f + 26} ${88 - f * 16}`} stroke={INK} strokeWidth={4} opacity={0.5} />
        ))}
        {eyes.map(({ ex, ey }, i) => {
          const shut = closed > i;
          return shut ? (
            <path key={i} d={`M ${ex - 30} ${ey} Q ${ex} ${ey + 14} ${ex + 30} ${ey}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          ) : (
            <g key={i}>
              <path d={`M ${ex - 32} ${ey} Q ${ex} ${ey - 26} ${ex + 32} ${ey} Q ${ex} ${ey + 26} ${ex - 32} ${ey} Z`} fill={PAPER} stroke={INK} strokeWidth={5} />
              <circle cx={ex} cy={ey} r={13} fill={MANGA_SPOT} stroke={INK} strokeWidth={3} />
              <g transform={`translate(${ex} ${ey}) rotate(${frame * 3 + i * 30})`}>
                {[0, 120, 240].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 8} cy={Math.sin((a * Math.PI) / 180) * 8} r={2.6} fill={INK} />)}
              </g>
            </g>
          );
        })}
      </g>
    </Svg>
  );
};

/** A red streak running down from (x, y), ending in a drop. `t` 0..1 grows it. */
export const BloodTear: React.FC<{ x: number; y: number; len?: number; t: number }> = ({ x, y, len = 140, t }) => {
  if (t <= 0) return null;
  const l = len * c01(t);
  return (
    <Svg>
      <path d={`M ${x - 7} ${y} Q ${x - 9} ${y + l * 0.6} ${x - 3} ${y + l} L ${x + 3} ${y + l} Q ${x + 9} ${y + l * 0.6} ${x + 7} ${y} Z`} fill={MANGA_SPOT} stroke={INK} strokeWidth={3} />
      <path d={`M ${x} ${y + l - 4} Q ${x - 16} ${y + l + 20} ${x} ${y + l + 30} Q ${x + 16} ${y + l + 20} ${x} ${y + l - 4} Z`} fill={MANGA_SPOT} stroke={INK} strokeWidth={4} />
    </Svg>
  );
};

/** The Rinnegan: an eye of concentric rings. `scale` pops it in. */
export const RinneganEye: React.FC<{ x: number; y: number; size?: number; scale?: number }> = ({ x, y, size = 560, scale = 1 }) => {
  if (scale <= 0.01) return null;
  const s = size * scale;
  return (
    <svg viewBox="-160 -100 320 200" width={s} height={s * 0.625} style={{ position: 'absolute', left: x - s / 2, top: y - s * 0.3125, overflow: 'visible' }}>
      <defs>
        <clipPath id="rinne-clip">
          <path d="M -150 0 Q 0 -110 150 0 Q 0 110 -150 0 Z" />
        </clipPath>
      </defs>
      <path d="M -150 0 Q 0 -110 150 0 Q 0 110 -150 0 Z" fill="#ffffff" stroke={INK} strokeWidth={7} />
      <g clipPath="url(#rinne-clip)">
        <circle r={70} fill="#b8b2cc" stroke={INK} strokeWidth={5} />
        {[54, 38, 22].map((rr) => <circle key={rr} r={rr} fill="none" stroke={INK} strokeWidth={4} />)}
        <circle r={8} fill={INK} />
      </g>
      <path d="M -158 -2 Q 0 -122 158 -2" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

/** A balance scale at (x, y) (top of the post). `tilt` -1..1 lowers the left or right pan. Labels sit on the pans. */
export const Balance: React.FC<{ x: number; y: number; w?: number; tilt?: number; left?: string; right?: string }> = ({ x, y, w = 760, tilt = 0, left, right }) => {
  const a = tilt * 14;
  const rad = (a * Math.PI) / 180;
  const half = w / 2;
  const lx = -Math.cos(rad) * half;
  const ly = -Math.sin(rad) * half;
  const pan = (px: number, py: number, label?: string) => (
    <g transform={`translate(${px} ${py})`}>
      <path d="M 0 0 L -110 170 M 0 0 L 110 170" stroke={INK} strokeWidth={5} />
      <path d="M -150 170 Q 0 250 150 170 Z" fill={PAPER} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {label && (
        <text x={0} y={150} textAnchor="middle" fontFamily={SFX_FONT} fontSize={54} fill={label === 'PRICE' ? MANGA_SPOT : INK}>
          {label}
        </text>
      )}
    </g>
  );
  return (
    <Svg>
      <g transform={`translate(${x} ${y})`}>
        <path d="M -14 0 L -24 520 L 24 520 L 14 0 Z" fill={INK} />
        <path d="M -160 520 L 160 520 L 130 560 L -130 560 Z" fill={INK} />
        <path d={`M ${lx} ${ly} L ${-lx} ${-ly}`} stroke={INK} strokeWidth={18} strokeLinecap="round" />
        <circle r={22} fill={MANGA_SPOT} stroke={INK} strokeWidth={6} />
        {pan(lx, ly, left)}
        {pan(-lx, -ly, right)}
      </g>
    </Svg>
  );
};

/** A few drifting sparks of chakra (for "consumes chakra"). Rising from (x, y). */
export const ChakraDrain: React.FC<{ x: number; y: number; spread?: number; t?: number; count?: number }> = ({ x, y, spread = 300, t = 1, count = 18 }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  return (
    <Svg opacity={c01(t)}>
      {Array.from({ length: count }, (_, i) => {
        const life = ((frame * (0.6 + random(`cd${i}`) * 0.6) + random(`co${i}`) * 90) % 90) / 90;
        const px = x + (random(`cx${i}`) - 0.5) * spread + Math.sin(frame / 12 + i) * 14;
        const py = y - life * 340;
        return <circle key={i} cx={px} cy={py} r={6 + random(`cr${i}`) * 8} fill={i % 3 ? INK : MANGA_SPOT} opacity={1 - life} />;
      })}
    </Svg>
  );
};
