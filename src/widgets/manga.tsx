import React, { useId } from 'react';
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { INK, MANGA_SPOT, PAPER, SFX_FONT, clamp } from './theme';
import { useSize, useViewBox } from './size';

// Manga building blocks. Coordinates are canvas pixels (1080 x 1920 in a Short, 1920 x 1080 in a wide video).

export type Pt = [number, number];
const safeId = (id: string) => id.replace(/[^a-zA-Z0-9]/g, '');
const ptsToString = (pts: Pt[]) => pts.map(([x, y]) => `${x},${y}`).join(' ');

/** Rectangle panel points, optionally slanted: `slantTop`/`slantBottom` move the right corners up/down. */
export const panelRect = (x: number, y: number, w: number, h: number, slantTop = 0, slantBottom = 0): Pt[] => [
  [x, y],
  [x + w, y - slantTop],
  [x + w, y + h - slantBottom],
  [x, y + h],
];

/** Standard full-page panel (inside the page margins). */
export const FULL_PANEL: Pt[] = panelRect(36, 60, 1008, 1760);
/** The full-page panel for any canvas size (the same margins; FULL_PANEL in a Short). */
export const fullPanel = (W: number, H: number): Pt[] => panelRect(36, 60, W - 72, H - 160);

/** Paper with a faint fibre texture. */
export const Paper: React.FC<{ color?: string }> = ({ color = PAPER }) => {
  const id = safeId(useId());
  const { W, H } = useSize();
  return (
    <AbsoluteFill style={{ background: color }}>
      <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0 }}>
        <filter id={`grain${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.06 0" />
        </filter>
        <rect width={W} height={H} filter={`url(#grain${id})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Halftone dot screen. `mask` = "edges" (dots grow toward the edges), "center" (grow toward the centre) or "flat". */
export const Screentone: React.FC<{ dot?: number; spacing?: number; opacity?: number; mask?: 'flat' | 'edges' | 'center' | 'top' | 'bottom'; color?: string; cx?: number; cy?: number }> = ({
  dot = 0.35,
  spacing = 14,
  opacity = 1,
  mask = 'flat',
  color = INK,
  cx: cx0,
  cy: cy0,
}) => {
  const id = safeId(useId());
  const { W, H } = useSize();
  // (a Short keeps its original numbers: centre 540, 1000; radii 1100, 700)
  const k = Math.max(W, H) / 1920, cx = cx0 ?? W / 2, cy = cy0 ?? Math.round((H * 1000) / 1920);
  const grad =
    mask === 'edges' ? (
      <radialGradient id={`m${id}`} cx={cx} cy={cy} r={1100 * k} gradientUnits="userSpaceOnUse">
        <stop offset="25%" stopColor="#000" />
        <stop offset="100%" stopColor="#fff" />
      </radialGradient>
    ) : mask === 'center' ? (
      <radialGradient id={`m${id}`} cx={cx} cy={cy} r={700 * k} gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fff" />
        <stop offset="100%" stopColor="#000" />
      </radialGradient>
    ) : mask === 'top' || mask === 'bottom' ? (
      <linearGradient id={`m${id}`} x1="0" y1={mask === 'top' ? 0 : H} x2="0" y2={((mask === 'top' ? 1100 : 820) * H) / 1920} gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fff" />
        <stop offset="100%" stopColor="#000" />
      </linearGradient>
    ) : null;
  return (
    <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
      <defs>
        <pattern id={`p${id}`} width={spacing} height={spacing} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx={spacing / 2} cy={spacing / 2} r={(spacing / 2) * dot * 1.4} fill={color} />
        </pattern>
        {grad}
        {grad && (
          <mask id={`k${id}`}>
            <rect width={W} height={H} fill={`url(#m${id})`} />
          </mask>
        )}
      </defs>
      <rect width={W} height={H} fill={`url(#p${id})`} mask={grad ? `url(#k${id})` : undefined} />
    </svg>
  );
};

/** Manga focus lines: black spikes converging on (cx, cy), leaving a clear centre. Re-drawn every 2 frames for the hand-drawn jitter. */
export const SpeedLines: React.FC<{ cx?: number; cy?: number; inner?: number; count?: number; color?: string; opacity?: number }> = ({
  cx: cx0,
  cy: cy0,
  inner = 330,
  count = 90,
  color = INK,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2);
  const { W, H, wide } = useSize();
  const cx = cx0 ?? W / 2, cy = cy0 ?? Math.round((H * 1000) / 1920);
  return (
    <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
      {new Array(count).fill(0).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + (random(`sa${i}-${seed}`) - 0.5) * 0.05;
        const r0 = inner * (0.85 + random(`sr${i}-${seed}`) * 0.6);
        const w = 0.006 + random(`sw${i}`) * 0.018;
        const R = wide ? Math.hypot(W, H) : 1500;
        return (
          <polygon
            key={i}
            points={ptsToString([
              [cx + Math.cos(a) * r0, cy + Math.sin(a) * r0],
              [cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R],
              [cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R],
            ])}
            fill={color}
          />
        );
      })}
    </svg>
  );
};

/** Parallel motion streaks (for something moving fast in `angle` degrees). */
export const ActionLines: React.FC<{ angle?: number; count?: number; color?: string; opacity?: number }> = ({ angle = 0, count = 40, color = INK, opacity = 0.9 }) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2);
  const { W, H } = useSize();
  return (
    <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
      <g transform={`rotate(${angle} ${W / 2} ${H / 2})`}>
        {new Array(count).fill(0).map((_, i) => {
          const y = -400 + random(`ay${i}`) * (H + 800);
          const len = 300 + random(`al${i}-${seed}`) * 900;
          const x = -400 + random(`ax${i}-${seed}`) * (W + 800);
          const h = 2 + random(`ah${i}`) * 7;
          return <polygon key={i} points={ptsToString([[x, y], [x + len, y - h / 2], [x + len, y + h / 2]])} fill={color} />;
        })}
      </g>
    </svg>
  );
};

/** A manga panel: content is clipped to the polygon, with an ink border. Children use canvas coordinates. */
export const Panel: React.FC<{
  points: Pt[];
  children?: React.ReactNode;
  delay?: number;
  enter?: 'left' | 'right' | 'up' | 'down' | 'pop' | 'none';
  border?: number;
  background?: string;
}> = ({ points, children, delay = 0, enter = 'pop', border = 9, background = PAPER }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter === 'none' ? 1 : spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 180 } });
  const viewBox = useViewBox(); // before any early return: hooks must run on every frame
  if (frame < delay && enter !== 'none') return null;
  const d = (1 - p) * 140;
  const tr =
    enter === 'left' ? `translateX(${-d}px)` : enter === 'right' ? `translateX(${d}px)` : enter === 'up' ? `translateY(${-d}px)` : enter === 'down' ? `translateY(${d}px)` : `scale(${0.9 + 0.1 * p})`;
  const xs = points.map((q) => q[0]);
  const ys = points.map((q) => q[1]);
  const origin = `${(Math.min(...xs) + Math.max(...xs)) / 2}px ${(Math.min(...ys) + Math.max(...ys)) / 2}px`;
  return (
    <AbsoluteFill style={{ transform: tr, transformOrigin: origin, opacity: Math.min(1, p * 2) }}>
      <AbsoluteFill style={{ clipPath: `polygon(${points.map(([x, y]) => `${x}px ${y}px`).join(',')})`, background }}>{children}</AbsoluteFill>
      <svg viewBox={viewBox} style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
        <polygon points={ptsToString(points)} fill="none" stroke={INK} strokeWidth={border} strokeLinejoin="miter" />
      </svg>
    </AbsoluteFill>
  );
};

/** Big hand-lettered sound effect ("DOOM", "ZAAA"). Pops in at `delay` with a little shake. */
export const SfxText: React.FC<{ children: string; x: number; y: number; delay?: number; size?: number; rotate?: number; color?: string; outline?: string }> = ({
  children,
  x,
  y,
  delay = 0,
  size = 190,
  rotate = -8,
  color = INK,
  outline = '#ffffff',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < delay) return null;
  const p = spring({ frame: frame - delay, fps, config: { damping: 7, stiffness: 220 } });
  const jitter = frame - delay < 10 ? (random(`j${frame}`) - 0.5) * 10 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotate + jitter * 0.3}deg) scale(${p}) translateX(${jitter}px)`,
        fontFamily: SFX_FONT,
        fontSize: size,
        lineHeight: 0.9,
        letterSpacing: 4,
        color,
        WebkitTextStroke: `${Math.max(6, size / 14)}px ${outline}`,
        paintOrder: 'stroke fill',
        whiteSpace: 'nowrap',
        filter: `drop-shadow(0 0 0 ${INK}) drop-shadow(4px 4px 0 ${INK})`,
        zIndex: 6,
      }}
    >
      {children}
    </div>
  );
};

/** Converts colour artwork into inked black-and-white (characters in manga style). */
export const Ink: React.FC<{ children: React.ReactNode; strength?: number }> = ({ children, strength = 1 }) => (
  <div style={{ filter: `grayscale(${strength}) contrast(${1 + 0.35 * strength}) brightness(${1 + 0.04 * strength})` }}>{children}</div>
);

/** Thick ink impact star behind a hit. */
export const ImpactStar: React.FC<{ x: number; y: number; at: number; size?: number; color?: string; spikes?: number }> = ({ x, y, at, size = 420, color = INK, spikes = 14 }) => {
  const frame = useCurrentFrame();
  const viewBox = useViewBox(); // before any early return: hooks must run on every frame
  if (frame < at) return null;
  const s = interpolate(frame, [at, at + 5], [0.3, 1], clamp);
  const pts: Pt[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2;
    const r = (i % 2 ? 0.45 + random(`is${i}`) * 0.15 : 0.9 + random(`il${i}`) * 0.25) * size * 0.5;
    pts.push([x + Math.cos(a) * r * s, y + Math.sin(a) * r * s]);
  }
  return (
    <svg viewBox={viewBox} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <polygon points={ptsToString(pts)} fill={color} />
    </svg>
  );
};

export { MANGA_SPOT };
