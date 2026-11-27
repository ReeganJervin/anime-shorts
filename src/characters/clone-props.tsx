import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { INK, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';
import { useViewBox } from '../widgets/size';

// Shadow Clone props: a training clock, the shared-chakra bar, the memory stream back to the original, and a kunai.

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

/** A clock whose hands spin fast (training time racing by). `speed` = minute-hand turns per second. */
export const TrainingClock: React.FC<{ x: number; y: number; r?: number; speed?: number }> = ({ x, y, r = 150, speed = 1.5 }) => {
  const frame = useCurrentFrame();
  const m = (frame / 30) * speed * 360;
  const h = m / 12;
  return (
    <Svg>
      <circle cx={x} cy={y} r={r} fill={PAPER} stroke={INK} strokeWidth={12} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={x + Math.cos(a) * r * 0.8} y1={y + Math.sin(a) * r * 0.8} x2={x + Math.cos(a) * r * 0.92} y2={y + Math.sin(a) * r * 0.92} stroke={INK} strokeWidth={i % 3 === 0 ? 8 : 4} />;
      })}
      <line x1={x} y1={y} x2={x} y2={y - r * 0.5} stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${h} ${x} ${y})`} />
      <line x1={x} y1={y} x2={x} y2={y - r * 0.78} stroke={MANGA_SPOT} strokeWidth={8} strokeLinecap="round" transform={`rotate(${m} ${x} ${y})`} />
      {/* motion blur arc behind the minute hand */}
      <path
        d={`M ${x} ${y - r * 0.7} A ${r * 0.7} ${r * 0.7} 0 0 0 ${x - r * 0.7 * Math.sin(Math.PI / 3)} ${y - r * 0.7 * Math.cos(Math.PI / 3)}`}
        fill="none"
        stroke={MANGA_SPOT}
        strokeWidth={5}
        opacity={0.35}
        transform={`rotate(${m} ${x} ${y})`}
      />
      <circle cx={x} cy={y} r={12} fill={INK} />
    </Svg>
  );
};

/** One chakra bar shared between the original and its clones: `n` slots (1 = original only). */
export const ChakraSplit: React.FC<{ n: number; top: number; label?: string }> = ({ n, top, label = 'CHAKRA' }) => {
  const W = 900;
  const slots = Math.max(1, Math.round(n));
  return (
    <div style={{ position: 'absolute', left: (1080 - W) / 2, top, width: W }}>
      <div style={{ fontFamily: SFX_FONT, fontSize: 48, color: INK, letterSpacing: 2, marginBottom: 8 }}>{label}</div>
      <div style={{ display: 'flex', height: 70, border: `7px solid ${INK}`, background: PAPER, boxShadow: `8px 8px 0 ${INK}` }}>
        {Array.from({ length: slots }, (_, i) => (
          <div key={i} style={{ flex: 1, background: i === 0 ? MANGA_SPOT : INK, opacity: i === 0 ? 1 : 0.75, borderLeft: i ? `5px solid ${PAPER}` : 'none' }} />
        ))}
      </div>
      <div style={{ display: 'flex', fontFamily: SFX_FONT, fontSize: 46, marginTop: 10 }}>
        <div style={{ width: W / slots, color: MANGA_SPOT, whiteSpace: 'nowrap' }}>ORIGINAL</div>
        {slots > 1 && <div style={{ flex: 1, textAlign: 'center', color: INK }}>{slots - 1 === 1 ? 'CLONE' : `${slots - 1} CLONES`}</div>}
      </div>
    </div>
  );
};

const ICONS = ['scroll', 'star', 'swirl', 'fist'] as const;

const Icon: React.FC<{ kind: (typeof ICONS)[number]; s: number }> = ({ kind, s }) => {
  if (kind === 'scroll')
    return (
      <g>
        <rect x={-s * 0.5} y={-s * 0.32} width={s} height={s * 0.64} rx={6} fill={PAPER} stroke={INK} strokeWidth={5} />
        <line x1={-s * 0.3} y1={-s * 0.08} x2={s * 0.3} y2={-s * 0.08} stroke={INK} strokeWidth={4} />
        <line x1={-s * 0.3} y1={s * 0.1} x2={s * 0.15} y2={s * 0.1} stroke={INK} strokeWidth={4} />
      </g>
    );
  if (kind === 'star') {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 ? s * 0.22 : s * 0.5;
      return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
    }).join(' ');
    return <polygon points={pts} fill={MANGA_SPOT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
  }
  if (kind === 'swirl')
    return (
      <g>
        <circle r={s * 0.5} fill={PAPER} stroke={INK} strokeWidth={5} />
        <path d={`M 0 0 m ${s * 0.05} 0 a ${s * 0.1} ${s * 0.1} 0 1 1 -${s * 0.2} 0 a ${s * 0.2} ${s * 0.2} 0 1 1 ${s * 0.4} 0 a ${s * 0.3} ${s * 0.3} 0 1 1 -${s * 0.6} 0`} fill="none" stroke={MANGA_SPOT} strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  return (
    <g>
      <rect x={-s * 0.4} y={-s * 0.3} width={s * 0.8} height={s * 0.6} rx={s * 0.18} fill={PAPER} stroke={INK} strokeWidth={5} />
      {[-0.2, 0, 0.2].map((k) => (
        <line key={k} x1={s * k} y1={-s * 0.3} x2={s * k} y2={-s * 0.05} stroke={INK} strokeWidth={4} />
      ))}
    </g>
  );
};

/**
 * Memories flying from each vanished clone (in `from`) along an arc into the original's head at (tx, ty).
 * `t` 0..1 = the journey; each source sends a few icons, staggered.
 */
export const MemoryStream: React.FC<{ from: [number, number][]; tx: number; ty: number; t: number; size?: number }> = ({ from, tx, ty, t, size = 70 }) => {
  if (t <= 0) return null;
  return (
    <Svg>
      {from.map(([fx, fy], si) => {
        const mx = (fx + tx) / 2;
        const my = Math.min(fy, ty) - 260;
        return (
          <g key={si}>
            <path d={`M ${fx} ${fy} Q ${mx} ${my} ${tx} ${ty}`} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="4 16" strokeLinecap="round" opacity={0.45 * c01(t * 3)} />
            {[0, 1, 2].map((k) => {
              const p = c01(t * 1.5 - k * 0.18 - si * 0.08);
              if (p <= 0 || p >= 1) return null;
              const q = 1 - p;
              const x = q * q * fx + 2 * q * p * mx + p * p * tx;
              const y = q * q * fy + 2 * q * p * my + p * p * ty;
              const kind = ICONS[(si + k) % ICONS.length];
              return (
                <g key={k} transform={`translate(${x} ${y}) scale(${0.6 + 0.6 * (1 - p)}) rotate(${(random(`mi${si}${k}`) - 0.5) * 40})`}>
                  <Icon kind={kind} s={size} />
                </g>
              );
            })}
          </g>
        );
      })}
    </Svg>
  );
};

/** Minato's three-pronged Flying Thunder God kunai, centred on (x, y), pointing at `angle` degrees (0 = up). */
export const ThunderKunai: React.FC<{ x: number; y: number; size?: number; angle?: number }> = ({ x, y, size = 300, angle = 0 }) => {
  const s = size / 300;
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
        <path d="M 0 -150 L 22 -40 L 0 -20 L -22 -40 Z" fill={PAPER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M -12 -44 L -60 -96 L -46 -40 Z M 12 -44 L 60 -96 L 46 -40 Z" fill={PAPER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={-9} y={-22} width={18} height={110} fill={INK} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={-9} y1={-8 + i * 26} x2={9} y2={4 + i * 26} stroke={PAPER} strokeWidth={4} />
        ))}
        <circle cx={0} cy={108} r={20} fill="none" stroke={INK} strokeWidth={8} />
        {/* the seal formula wrapped on the grip */}
        <rect x={14} y={-10} width={34} height={70} fill={PAPER} stroke={INK} strokeWidth={4} />
        <path d="M 22 4 L 40 4 M 31 4 L 31 46 M 22 26 L 40 26" stroke={MANGA_SPOT} strokeWidth={4} />
      </g>
    </Svg>
  );
};
