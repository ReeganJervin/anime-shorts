import React from 'react';
import { random, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { useStyle } from '../engine/context';
import { INK, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';
import { ELEMENTS, ElementIcon, type Element } from './elements';
import { useSize, useViewBox } from '../widgets/size';

// Element battles: the advantage cycle wheel, rock wall, wind slash, lightning bolt, "WINS" stamp.

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
    {children}
  </svg>
);

/** Fire -> wind -> lightning -> earth -> water -> fire, drawn as a ring. `arrows` 0..1 draws the arrows in order. */
export const ElementCycle: React.FC<{ cx?: number; cy?: number; r?: number; arrows?: number; icons?: number; highlight?: Element; size?: number }> = ({
  cx = 540,
  cy = 1080,
  r = 330,
  arrows = 1,
  icons = 1,
  highlight,
  size = 190,
}) => {
  const manga = useStyle() === 'manga';
  const pos = (i: number) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
  };
  return (
    <>
      <Svg>
        <defs>
          <marker id="cyc-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 Z" fill={manga ? MANGA_SPOT : '#ffd34d'} />
          </marker>
        </defs>
        {ELEMENTS.map((_, i) => {
          const k = Math.max(0, Math.min(1, arrows * 5 - i));
          if (k <= 0) return null;
          const [x1, y1] = pos(i);
          const [x2, y2] = pos((i + 1) % 5);
          const sx = x1 + (x2 - x1) * 0.27;
          const sy = y1 + (y2 - y1) * 0.27;
          const ex = x1 + (x2 - x1) * (0.27 + 0.46 * k);
          const ey = y1 + (y2 - y1) * (0.27 + 0.46 * k);
          return <line key={i} x1={sx} y1={sy} x2={ex} y2={ey} stroke={manga ? MANGA_SPOT : '#ffd34d'} strokeWidth={12} strokeLinecap="round" markerEnd={k > 0.95 ? 'url(#cyc-head)' : undefined} />;
        })}
      </Svg>
      {ELEMENTS.map((e, i) => {
        const [x, y] = pos(i);
        const sc = Math.max(0, Math.min(1, icons * 5 - i));
        return <ElementIcon key={e.id} kind={e.id} x={x} y={y} size={size} scale={sc} highlight={highlight === e.id} />;
      })}
    </>
  );
};

/** Stone wall. `crack` 0..1 breaks it apart. */
export const RockWall: React.FC<{ x: number; y: number; w?: number; h?: number; crack?: number }> = ({ x, y, w = 260, h = 520, crack = 0 }) => {
  const manga = useStyle() === 'manga';
  const cols = 3;
  const rows = 5;
  const bw = w / cols;
  const bh = h / rows;
  return (
    <Svg>
      <defs>
        <pattern id="rock-tone" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="5" cy="5" r="2.4" fill={INK} />
        </pattern>
      </defs>
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols;
        const row = Math.floor(i / cols);
        const off = row % 2 ? bw / 2 : 0;
        const bx = x - w / 2 + c * bw + off - (row % 2 ? bw / 2 : 0);
        const by = y - h / 2 + row * bh;
        const fly = crack * (0.6 + random(`rw${i}`) * 0.8);
        const dx = (random(`rx${i}`) - 0.2) * 260 * fly;
        const dy = (random(`ry${i}`) - 0.5) * 200 * fly + fly * fly * 200;
        return (
          <rect
            key={i}
            x={bx + 3}
            y={by + 3}
            width={bw - 6}
            height={bh - 6}
            rx={10}
            transform={`translate(${dx} ${dy}) rotate(${fly * (random(`rr${i}`) - 0.5) * 120} ${bx + bw / 2} ${by + bh / 2})`}
            fill={manga ? (i % 3 === 1 ? 'url(#rock-tone)' : PAPER) : i % 2 ? '#8d7b66' : '#a08c74'}
            stroke={INK}
            strokeWidth={6}
            opacity={1 - Math.max(0, crack - 0.7) * 2}
          />
        );
      })}
    </Svg>
  );
};

/** Crescent wind slashes flying from (x1,y1) towards (x2,y2). `t` 0..1. */
export const WindSlash: React.FC<{ x1: number; y1: number; x2: number; y2: number; t: number; count?: number }> = ({ x1, y1, x2, y2, t, count = 3 }) => {
  const manga = useStyle() === 'manga';
  if (t <= 0) return null;
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <Svg>
      {Array.from({ length: count }, (_, i) => {
        const k = Math.max(0, Math.min(1, t * 1.3 - i * 0.15));
        if (k <= 0) return null;
        const cx = x1 + (x2 - x1) * k;
        const cy = y1 + (y2 - y1) * k + (i - (count - 1) / 2) * 90;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) rotate(${ang})`} opacity={1 - Math.max(0, k - 0.85) * 6}>
            <path d="M -40 -110 Q 70 0 -40 110 Q 20 0 -40 -110 Z" fill={manga ? PAPER : '#c9f5e2'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M -140 -50 L -60 -40 M -160 0 L -60 0 M -140 50 L -60 40" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </g>
        );
      })}
    </Svg>
  );
};

/** Jagged lightning bolt from (x1,y1) to (x2,y2). `t` 0..1 = how far it reaches; `broken` cuts it in the middle. */
export const LightningBolt: React.FC<{ x1: number; y1: number; x2: number; y2: number; t: number; broken?: number }> = ({ x1, y1, x2, y2, t, broken = 0 }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  if (t <= 0) return null;
  const seed = Math.floor(frame / 2);
  const ex = x1 + (x2 - x1) * t;
  const ey = y1 + (y2 - y1) * t;
  const pts: string[] = [];
  const segs = 9;
  for (let i = 0; i <= segs; i++) {
    const k = i / segs;
    const nx = -(ey - y1);
    const ny = ex - x1;
    const len = Math.hypot(nx, ny) || 1;
    const off = i === 0 || i === segs ? 0 : (random(`lb${i}-${seed}`) - 0.5) * 70;
    pts.push(`${x1 + (ex - x1) * k + (nx / len) * off},${y1 + (ey - y1) * k + (ny / len) * off}`);
  }
  const d = `M ${pts.join(' L ')}`;
  return (
    <Svg>
      <g opacity={1 - broken * 0.9}>
        <path d={d} fill="none" stroke={INK} strokeWidth={26} strokeLinejoin="round" strokeLinecap="round" />
        <path d={d} fill="none" stroke={manga ? PAPER : '#fff1a6'} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
      </g>
    </Svg>
  );
};

/** Rubber "WINS" stamp that slams in at `delay`. */
export const WinStamp: React.FC<{ text: string; x?: number; y: number; delay?: number; rotate?: number }> = ({ text, x: x0, y, delay = 0, rotate = -10 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { CX } = useSize();
  const x = x0 ?? CX;
  if (frame < delay) return null;
  const p = spring({ frame: frame - delay, fps, config: { damping: 9, stiffness: 260 } });
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${2.2 - 1.2 * p})`,
        opacity: Math.min(1, p * 1.5),
        border: `10px solid ${MANGA_SPOT}`,
        outline: `4px solid ${MANGA_SPOT}`,
        outlineOffset: 6,
        padding: '6px 34px 0',
        fontFamily: SFX_FONT,
        fontSize: 120,
        letterSpacing: 6,
        color: MANGA_SPOT,
        background: 'rgba(244,241,234,0.85)',
        whiteSpace: 'nowrap',
        zIndex: 8,
      }}
    >
      {text}
    </div>
  );
};
