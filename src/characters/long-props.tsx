import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';

// Props for the long videos: summoning (a giant toad, a tadpole, animal badges, blood prints), the Rasengan's
// training (a water balloon, a rubber ball), a sensor's radar, the Dust Release cube, and the power-system stack.

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

/** A giant toad (the Toad Boss): squat body, wide grin, a pipe and a short sword at its side. Base centre (x, y). `t` 0..1 grows it in. */
export const SummonToad: React.FC<{ x: number; y: number; size?: number; t?: number }> = ({ x, y, size = 700, t = 1 }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  const s = (size / 700) * (0.5 + 0.5 * t);
  const smoke = Math.sin(frame / 10);
  return (
    <Svg opacity={c01(t * 2)}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {/* short sword on its back */}
        <path d="M 230 -380 L 330 -560 L 350 -548 L 254 -368 Z" fill={PAPER} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <rect x={210} y={-372} width={60} height={24} rx={6} fill={INK} transform="rotate(-60 240 -360)" />
        {/* body */}
        <path d="M -330 0 Q -380 -260 -230 -380 Q 0 -470 230 -380 Q 380 -260 330 0 Z" fill="#cfcac0" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        {/* spots */}
        {[[-180, -250, 34], [120, -300, 26], [210, -150, 40], [-90, -120, 24]].map(([sx, sy, r], i) => (
          <ellipse key={i} cx={sx} cy={sy} rx={r} ry={r * 0.7} fill="#8f897d" />
        ))}
        {/* belly + front feet */}
        <path d="M -180 0 Q -170 -170 0 -190 Q 170 -170 180 0 Z" fill={PAPER} stroke={INK} strokeWidth={8} />
        <path d="M -330 0 Q -360 -70 -290 -90 Q -240 -40 -250 0 Z M 330 0 Q 360 -70 290 -90 Q 240 -40 250 0 Z" fill="#cfcac0" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        {/* eyes on top of the head, with angry brows */}
        {[-130, 130].map((ex) => (
          <g key={ex}>
            <circle cx={ex} cy={-410} r={62} fill="#cfcac0" stroke={INK} strokeWidth={11} />
            <ellipse cx={ex} cy={-410} rx={34} ry={14} fill={INK} />
            <path d={`M ${ex - 60} ${-480 + (ex < 0 ? -10 : 10)} L ${ex + 60} ${-480 + (ex < 0 ? 10 : -10)}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
          </g>
        ))}
        {/* wide mouth and the pipe */}
        <path d="M -230 -260 Q 0 -170 230 -260" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
        <path d="M 120 -235 L 300 -300" stroke={INK} strokeWidth={16} strokeLinecap="round" />
        <rect x={290} y={-330} width={46} height={50} rx={8} fill={INK} />
        <circle cx={320 + smoke * 6} cy={-370} r={14} fill="none" stroke={INK} strokeWidth={5} opacity={0.6} />
        <circle cx={330 - smoke * 8} cy={-410} r={20} fill="none" stroke={INK} strokeWidth={5} opacity={0.4} />
      </g>
    </Svg>
  );
};

/** A tiny tadpole wriggling at (x, y). */
export const Tadpole: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 120 }) => {
  const frame = useCurrentFrame();
  const s = size / 120;
  const w = Math.sin(frame / 3) * 18;
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d={`M 30 0 Q 70 ${w} 110 ${-w * 0.6} Q 80 ${w * 0.4 + 10} 40 14`} fill={INK} />
        <ellipse cx={0} cy={0} rx={42} ry={34} fill={INK} />
        <circle cx={-14} cy={-10} r={8} fill={PAPER} />
      </g>
    </Svg>
  );
};

export type Animal = 'toad' | 'slug' | 'snake' | 'dog';

/** A round badge with a summoning animal drawn in ink, and an optional caption under it. */
export const AnimalBadge: React.FC<{ kind: Animal; x: number; y: number; size?: number; label?: string; scale?: number }> = ({ kind, x, y, size = 220, label, scale = 1 }) => {
  if (scale <= 0) return null;
  const r = (size / 2) * scale;
  const k = r / 110;
  const art: Record<Animal, React.ReactNode> = {
    toad: (
      <g>
        <path d="M -60 40 Q -70 -20 -30 -40 Q 0 -50 30 -40 Q 70 -20 60 40 Z" fill={PAPER} stroke={INK} strokeWidth={7} />
        <circle cx={-26} cy={-42} r={16} fill={PAPER} stroke={INK} strokeWidth={6} />
        <circle cx={26} cy={-42} r={16} fill={PAPER} stroke={INK} strokeWidth={6} />
        <rect x={-34} y={-46} width={16} height={7} fill={INK} />
        <rect x={18} y={-46} width={16} height={7} fill={INK} />
        <path d="M -36 -4 Q 0 14 36 -4" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      </g>
    ),
    slug: (
      <g>
        <path d="M -70 40 Q -60 0 -10 -6 Q 40 -14 60 -40 Q 74 -10 64 40 Z" fill={PAPER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 52 -36 L 44 -66 M 64 -32 L 70 -62" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <circle cx={44} cy={-68} r={6} fill={INK} />
        <circle cx={70} cy={-64} r={6} fill={INK} />
      </g>
    ),
    snake: (
      <g>
        <path d="M -60 50 Q -80 10 -30 0 Q 30 -10 10 -40 Q -10 -64 30 -66" fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
        <path d="M -60 50 Q -80 10 -30 0 Q 30 -10 10 -40 Q -10 -64 30 -66" fill="none" stroke={PAPER} strokeWidth={14} strokeLinecap="round" />
        <circle cx={34} cy={-68} r={5} fill={INK} />
        <path d="M 46 -64 L 62 -58 M 62 -58 L 70 -64 M 62 -58 L 70 -52" stroke={MANGA_SPOT} strokeWidth={4} strokeLinecap="round" />
      </g>
    ),
    dog: (
      <g>
        <path d="M -44 -30 L -64 -70 L -24 -48 Z M 44 -30 L 64 -70 L 24 -48 Z" fill={INK} />
        <circle cx={0} cy={-10} r={52} fill={PAPER} stroke={INK} strokeWidth={7} />
        <circle cx={-18} cy={-18} r={6} fill={INK} />
        <circle cx={18} cy={-18} r={6} fill={INK} />
        <ellipse cx={0} cy={4} rx={13} ry={9} fill={INK} />
        <path d="M -30 -46 Q 0 -60 30 -46" fill="none" stroke={MANGA_SPOT} strokeWidth={8} />
      </g>
    ),
  };
  return (
    <Svg>
      <g transform={`translate(${x} ${y})`}>
        <circle r={r} fill={PAPER} stroke={INK} strokeWidth={9} />
        <circle r={r - 14} fill="none" stroke={INK} strokeWidth={3} opacity={0.4} />
        <g transform={`scale(${k})`}>{art[kind]}</g>
        {label && (
          <text y={r + 54} textAnchor="middle" fontFamily={SFX_FONT} fontSize={44} letterSpacing={2} fill={INK}>
            {label}
          </text>
        )}
      </g>
    </Svg>
  );
};

/** Red blood fingerprints pressed onto something, one by one. `t` 0..1. */
export const BloodPrints: React.FC<{ x: number; y: number; spread?: number; t: number; count?: number }> = ({ x, y, spread = 520, t, count = 5 }) => (
  <Svg>
    {Array.from({ length: count }, (_, i) => {
      const k = c01(t * count - i);
      if (k <= 0) return null;
      const px = x - spread / 2 + (spread / Math.max(1, count - 1)) * i;
      const py = y + (random(`bp${i}`) - 0.5) * 30;
      return (
        <g key={i} transform={`translate(${px} ${py}) rotate(${(random(`br${i}`) - 0.5) * 30}) scale(${0.6 + 0.4 * k})`} opacity={k}>
          <ellipse rx={22} ry={30} fill={MANGA_SPOT} />
          {[0, 1, 2].map((j) => (
            <ellipse key={j} rx={14 - j * 4} ry={20 - j * 5} fill="none" stroke="#8e1219" strokeWidth={2.5} />
          ))}
        </g>
      );
    })}
  </Svg>
);

/** A water balloon on a palm-sized scale. `spin` 0..1 makes bulges race around it; `burst` 0..1 pops it into a splash. */
export const WaterBalloon: React.FC<{ x: number; y: number; r?: number; spin?: number; burst?: number }> = ({ x, y, r = 150, spin = 0, burst = 0 }) => {
  const frame = useCurrentFrame();
  if (burst >= 1) return null;
  const pts = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const bump = spin * 0.12 * Math.sin(a * 5 + frame / 2) + spin * 0.06 * Math.sin(a * 3 - frame / 3);
    const rr = r * (1 + bump) * (1 + burst * 0.4);
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr * 1.08}`;
  });
  return (
    <Svg opacity={1 - c01(burst * 1.5)}>
      <path d={`M ${x - 10} ${y - r * 1.08} L ${x} ${y - r * 1.3} L ${x + 10} ${y - r * 1.08} Z`} fill={PAPER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <polygon points={pts.join(' ')} fill="#e9eef3" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d={`M ${x - r * 0.5} ${y - r * 0.4} Q ${x - r * 0.35} ${y - r * 0.65} ${x - r * 0.1} ${y - r * 0.7}`} fill="none" stroke={PAPER} strokeWidth={12} strokeLinecap="round" />
      {spin > 0 && <path d={`M ${x - r * 0.6} ${y + r * 0.2} Q ${x} ${y + r * 0.55} ${x + r * 0.6} ${y + r * 0.2}`} fill="none" stroke={INK} strokeWidth={4} opacity={0.4} />}
    </Svg>
  );
};

/** Drops and pieces flying out from a burst at (x, y). `t` 0..1. */
export const Splash: React.FC<{ x: number; y: number; r?: number; t: number; pieces?: boolean }> = ({ x, y, r = 220, t, pieces = false }) => {
  if (t <= 0 || t >= 1) return null;
  return (
    <Svg opacity={1 - t * 0.8}>
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2 + random(`sp${i}`) * 0.3;
        const d = r * (0.3 + t * (0.8 + random(`sd${i}`) * 0.6));
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d + t * t * 80;
        const s = 10 + random(`ss${i}`) * 14;
        return pieces ? (
          <rect key={i} x={px - s} y={py - s * 0.6} width={s * 2} height={s * 1.2} fill={MANGA_SPOT} stroke={INK} strokeWidth={4} transform={`rotate(${a * 57 + t * 200} ${px} ${py})`} />
        ) : (
          <path key={i} d={`M ${px} ${py - s} Q ${px + s * 0.7} ${py} ${px} ${py + s * 0.6} Q ${px - s * 0.7} ${py} ${px} ${py - s} Z`} fill="#dfe7ee" stroke={INK} strokeWidth={4} />
        );
      })}
    </Svg>
  );
};

/** A solid rubber ball (red, thick-walled). `squash` 0..1 deforms it; it disappears once `burst` > 0 (draw a Splash with pieces). */
export const RubberBall: React.FC<{ x: number; y: number; r?: number; squash?: number; burst?: number }> = ({ x, y, r = 140, squash = 0, burst = 0 }) => {
  const frame = useCurrentFrame();
  if (burst > 0) return null;
  const wob = squash * Math.sin(frame / 1.5) * 0.08;
  return (
    <Svg>
      <ellipse cx={x} cy={y} rx={r * (1 + wob + squash * 0.06)} ry={r * (1 - wob)} fill={MANGA_SPOT} stroke={INK} strokeWidth={10} />
      <ellipse cx={x} cy={y} rx={r * 0.62} ry={r * 0.62} fill="none" stroke={INK} strokeWidth={4} opacity={0.35} />
      <path d={`M ${x - r * 0.5} ${y - r * 0.45} Q ${x - r * 0.3} ${y - r * 0.7} ${x} ${y - r * 0.75}`} fill="none" stroke={PAPER} strokeWidth={12} strokeLinecap="round" opacity={0.8} />
    </Svg>
  );
};

/** A sensor's radar: rings pulsing out from (x, y), with a few chakra signals lighting up around it. `t` 0..1 fades it in. */
export const SensorRings: React.FC<{ x: number; y: number; r?: number; t?: number; dots?: [number, number][] }> = ({ x, y, r = 520, t = 1, dots = [] }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  return (
    <Svg opacity={c01(t * 2)}>
      {[0, 1, 2].map((i) => {
        const p = ((frame / 45 + i / 3) % 1);
        return <circle key={i} cx={x} cy={y} r={r * p} fill="none" stroke={INK} strokeWidth={6 * (1 - p) + 1} opacity={(1 - p) * 0.8} strokeDasharray="20 14" />;
      })}
      {dots.map(([dx, dy], i) => {
        const on = c01((t - 0.3) * 3 - i * 0.3);
        return (
          <g key={i} opacity={on}>
            <circle cx={dx} cy={dy} r={26 + Math.sin(frame / 5 + i) * 4} fill={MANGA_SPOT} opacity={0.35} />
            <circle cx={dx} cy={dy} r={12} fill={MANGA_SPOT} stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
    </Svg>
  );
};

/** Dust Release: a translucent cube with a bright core, spinning slowly. Centred on (x, y). `t` 0..1. */
export const DustCube: React.FC<{ x: number; y: number; size?: number; t: number }> = ({ x, y, size = 300, t }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  const s = (size / 2) * (0.4 + 0.6 * t);
  const a = frame / 40;
  // an isometric cube rotating about its vertical axis
  const top = Array.from({ length: 4 }, (_, i) => [x + Math.cos(a + (i * Math.PI) / 2) * s, y - s * 0.6 + Math.sin(a + (i * Math.PI) / 2) * s * 0.4] as [number, number]);
  const bot = top.map(([px, py]) => [px, py + s * 1.3] as [number, number]);
  const pts = (q: [number, number][]) => q.map((p) => p.join(',')).join(' ');
  return (
    <Svg opacity={c01(t * 2)}>
      <circle cx={x} cy={y} r={s * 1.25} fill={PAPER} opacity={0.5} />
      {[0, 1, 2, 3].map((i) => {
        const j = (i + 1) % 4;
        return <polygon key={i} points={pts([top[i], top[j], bot[j], bot[i]])} fill={PAPER} fillOpacity={0.35} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
      })}
      <polygon points={pts(top)} fill={PAPER} fillOpacity={0.6} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={x} cy={y + s * 0.05} r={s * 0.28} fill={MANGA_SPOT} stroke={INK} strokeWidth={5} />
      <circle cx={x} cy={y + s * 0.05} r={s * 0.12} fill={PAPER} />
    </Svg>
  );
};

/** The power system as a stack of blocks built from the ground up. `built` 0..N blocks shown; `lit` highlights one block (index). */
export const PowerStack: React.FC<{ labels: string[]; x: number; bottom: number; w?: number; h?: number; built: number; lit?: number }> = ({ labels, x, bottom, w = 560, h = 108, built, lit = -1 }) => (
  <>
    {labels.map((label, i) => {
      const k = c01(built - i);
      if (k <= 0) return null;
      const bw = w - i * 40;
      const on = i === lit;
      return (
        <div
          key={label}
          style={{
            position: 'absolute', left: x - bw / 2, top: bottom - (i + 1) * (h + 10), width: bw, height: h,
            background: on ? MANGA_SPOT : PAPER, border: `7px solid ${INK}`, boxShadow: `9px 9px 0 ${INK}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: SFX_FONT, fontSize: 52, letterSpacing: 3, color: on ? PAPER : INK,
            transform: `translateY(${(1 - k) * -160}px)`, opacity: k,
          }}
        >
          {label}
        </div>
      );
    })}
  </>
);
