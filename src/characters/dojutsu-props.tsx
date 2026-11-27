import React, { useId } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, INK, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';
import { useViewBox } from '../widgets/size';

// Dōjutsu comparison props: top-down vision circle with a tiny blind spot, x-ray wall,
// the chakra network with its chakra points, and a category scoreboard.

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const useSafeId = () => useId().replace(/[^a-zA-Z0-9]/g, '');

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

const pie = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const rad = (d: number) => (d * Math.PI) / 180;
  const p0 = [cx + Math.cos(rad(a0)) * r, cy + Math.sin(rad(a0)) * r];
  const p1 = [cx + Math.cos(rad(a1)) * r, cy + Math.sin(rad(a1)) * r];
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${large} 1 ${p1[0]} ${p1[1]} Z`;
};

/**
 * Top-down view of a head with its field of vision. The head faces up.
 * `sweep` 0..1 spreads the field from the front around both sides; `blind` 0..1 highlights the tiny gap behind the neck.
 */
export const VisionCircle: React.FC<{ x: number; y: number; r?: number; sweep: number; blind?: number; gap?: number }> = ({ x, y, r = 380, sweep, blind = 0, gap = 9 }) => {
  const id = useSafeId();
  const half = (180 - gap / 2) * sweep;
  return (
    <Svg>
      <defs>
        <pattern id={`vt${id}`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="6" cy="6" r="2.4" fill={INK} opacity={0.35} />
        </pattern>
      </defs>
      <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="10 12" opacity={0.5} />
      {sweep > 0 && (
        <>
          <path d={pie(x, y, r, -90 - half, -90 + half)} fill={PAPER} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={pie(x, y, r, -90 - half, -90 + half)} fill={`url(#vt${id})`} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = -90 - half + ((2 * half) / 12) * (i + 0.5);
            const ra = (a * Math.PI) / 180;
            return <line key={i} x1={x + Math.cos(ra) * r * 0.3} y1={y + Math.sin(ra) * r * 0.3} x2={x + Math.cos(ra) * r * 0.95} y2={y + Math.sin(ra) * r * 0.95} stroke={INK} strokeWidth={3} opacity={0.3} />;
          })}
        </>
      )}
      {blind > 0 && (
        <g opacity={c01(blind * 2)}>
          <path d={pie(x, y, r, 90 - gap / 2, 90 + gap / 2)} fill={INK} stroke={MANGA_SPOT} strokeWidth={6} strokeLinejoin="round" />
          <circle cx={x} cy={y + r * 0.62} r={r * 0.11 * (1 + 0.15 * Math.sin(blind * 12))} fill="none" stroke={MANGA_SPOT} strokeWidth={7} />
        </g>
      )}
      {/* the head from above: hair, nose pointing forward */}
      <path d={`M ${x - 16} ${y - r * 0.2} L ${x} ${y - r * 0.28} L ${x + 16} ${y - r * 0.2} Z`} fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={x} cy={y} r={r * 0.21} fill={INK} />
      <path d={`M ${x - r * 0.14} ${y - r * 0.1} Q ${x} ${y - r * 0.2} ${x + r * 0.14} ${y - r * 0.1}`} fill="none" stroke={PAPER} strokeWidth={4} opacity={0.6} />
    </Svg>
  );
};

const PERSON =
  'M 150 22 C 186 22 204 50 204 80 C 204 112 186 136 150 136 C 114 136 96 112 96 80 C 96 50 114 22 150 22 Z M 128 140 L 172 140 L 176 158 Q 232 164 244 196 L 284 352 Q 290 372 272 376 Q 258 378 254 362 L 222 252 L 214 330 L 226 584 L 186 600 L 156 400 L 144 400 L 114 600 L 74 584 L 86 330 L 78 252 L 46 362 Q 42 378 28 376 Q 10 372 16 352 L 56 196 Q 68 164 124 158 Z';

/** A brick wall with an x-ray lens that reveals a person hiding behind it. Centred on (x, y). `lens` 0..1. */
export const XrayWall: React.FC<{ x: number; y: number; w?: number; h?: number; lens: number }> = ({ x, y, w = 900, h = 760, lens }) => {
  const id = useSafeId();
  const L = x - w / 2;
  const T = y - h / 2;
  const bh = 64;
  const bw = 150;
  const rows = Math.ceil(h / bh);
  const R = lens * Math.min(w, h) * 0.42;
  const bricks = (stroke: string, fill: string, dash?: string) =>
    Array.from({ length: rows }, (_, r) =>
      Array.from({ length: Math.ceil(w / bw) + 1 }, (_, c) => {
        const bx = L + c * bw - (r % 2 ? bw / 2 : 0);
        return <rect key={`${r}-${c}`} x={bx} y={T + r * bh} width={bw} height={bh} fill={fill} stroke={stroke} strokeWidth={5} strokeDasharray={dash} />;
      }),
    );
  const ps = (h * 0.8) / 600;
  return (
    <Svg>
      <defs>
        <clipPath id={`wc${id}`}>
          <rect x={L} y={T} width={w} height={h} />
        </clipPath>
        <clipPath id={`lc${id}`}>
          <circle cx={x} cy={y} r={R} />
        </clipPath>
      </defs>
      <g clipPath={`url(#wc${id})`}>{bricks(INK, PAPER)}</g>
      <rect x={L} y={T} width={w} height={h} fill="none" stroke={INK} strokeWidth={10} />
      {R > 2 && (
        <>
          <g clipPath={`url(#lc${id})`}>
            <rect x={L - 50} y={T - 50} width={w + 100} height={h + 100} fill="#09090d" />
            <g clipPath={`url(#wc${id})`} opacity={0.35}>{bricks(PAPER, 'none', '8 10')}</g>
            <path d={PERSON} transform={`translate(${x - 150 * ps} ${y - 300 * ps}) scale(${ps})`} fill={PAPER} stroke={MANGA_SPOT} strokeWidth={6 / ps} />
          </g>
          <circle cx={x} cy={y} r={R} fill="none" stroke={INK} strokeWidth={14} />
          <circle cx={x} cy={y} r={R - 10} fill="none" stroke={MANGA_SPOT} strokeWidth={6} />
        </>
      )}
    </Svg>
  );
};

// Chakra network: pathways (polylines in the 300 x 600 body box) with chakra points along them.
const PATHS: [number, number][][] = [
  [[150, 40], [150, 140], [150, 300], [150, 392]],
  [[150, 172], [104, 178], [74, 236], [52, 320], [30, 366]],
  [[150, 172], [196, 178], [226, 236], [248, 320], [270, 366]],
  [[150, 392], [124, 402], [108, 480], [96, 580]],
  [[150, 392], [176, 402], [192, 480], [204, 580]],
  [[150, 232], [112, 262], [102, 336]],
  [[150, 232], [188, 262], [198, 336]],
  Array.from({ length: 9 }, (_, i) => [150 + Math.cos((i / 8) * Math.PI * 2) * 34, 80 + Math.sin((i / 8) * Math.PI * 2) * 36] as [number, number]),
];
const DOTS: [number, number][] = (() => {
  const out: [number, number][] = [];
  PATHS.forEach((pl) => {
    for (let i = 0; i < pl.length - 1; i++) {
      const [ax, ay] = pl[i];
      const [bx, by] = pl[i + 1];
      const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 24));
      for (let k = 0; k < n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
    }
  });
  // reveal order: from the chest outward
  return out.sort((p, q) => Math.hypot(p[0] - 150, p[1] - 232) - Math.hypot(q[0] - 150, q[1] - 232));
})();

/**
 * A body with its chakra network. `net` 0..1 draws the pathways, `points` 0..1 lights the chakra points,
 * `blocked` 0..1 shuts the flow down (pathways fade, points go dark with red crosses).
 */
export const ChakraNetwork: React.FC<{ x: number; y: number; size?: number; net: number; points?: number; blocked?: number }> = ({ x, y, size = 820, net, points = 0, blocked = 0 }) => {
  const frame = useCurrentFrame();
  const shown = Math.round(DOTS.length * c01(points));
  return (
    <svg viewBox="0 0 300 600" width={size * 0.5} height={size} style={{ position: 'absolute', left: x - size * 0.25, top: y - size / 2, overflow: 'visible' }}>
      <path d={PERSON} fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <g opacity={c01(net) * (1 - 0.75 * c01(blocked))}>
        {PATHS.map((pl, i) => (
          <polyline
            key={i}
            points={pl.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke={MANGA_SPOT}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="10 6"
            strokeDashoffset={-frame * (1 - c01(blocked))}
          />
        ))}
      </g>
      {DOTS.slice(0, shown).map(([dx, dy], i) => (
        <circle key={i} cx={dx} cy={dy} r={4.2} fill={blocked > 0.5 ? INK : MANGA_SPOT} stroke={INK} strokeWidth={1.5} />
      ))}
      {blocked > 0 &&
        [[150, 200], [104, 250], [196, 250], [150, 330], [124, 440], [176, 440]].map(([bx, by], i) => {
          const k = c01(blocked * 6 - i);
          if (k <= 0) return null;
          const s = 12 * k;
          return <path key={i} d={`M ${bx - s} ${by - s} L ${bx + s} ${by + s} M ${bx + s} ${by - s} L ${bx - s} ${by + s}`} stroke={MANGA_SPOT} strokeWidth={6} strokeLinecap="round" />;
        })}
    </svg>
  );
};

const Check: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 60 60" width={60} height={60} style={{ display: 'block', margin: '0 auto' }}>
    <path d="M 8 32 L 24 48 L 52 12" fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export type ScoreRow = { label: string; winner: 'left' | 'right'; at: number };

/** Category scoreboard: BYAKUGAN (left) vs SHARINGAN (right); each row pops in at `at` with a mark on the winner's side. */
export const Scoreboard: React.FC<{ rows: ScoreRow[]; top: number; left?: string; right?: string }> = ({ rows, top, left = 'BYAKUGAN', right = 'SHARINGAN' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cell: React.CSSProperties = { width: 200, textAlign: 'center', fontFamily: SFX_FONT, fontSize: 58 };
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top, background: PAPER, border: `8px solid ${INK}`, boxShadow: `12px 12px 0 ${INK}` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: `6px solid ${INK}`, fontFamily: SFX_FONT, fontSize: 52, letterSpacing: 2 }}>
        <span style={{ color: INK }}>{left}</span>
        <span style={{ color: INK, opacity: 0.5, fontSize: 40 }}>VS</span>
        <span style={{ color: MANGA_SPOT }}>{right}</span>
      </div>
      {rows.map((r) => {
        const p = frame < r.at ? 0 : spring({ frame: frame - r.at, fps, config: { damping: 12, stiffness: 200 } });
        return (
          <div key={r.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', borderBottom: `3px solid ${INK}`, opacity: Math.min(1, p * 2), height: 92, boxSizing: 'border-box' }}>
            <div style={{ ...cell, color: INK, transform: `scale(${r.winner === 'left' ? p : 1})` }}>{r.winner === 'left' && p > 0 ? <Check color={INK} /> : null}</div>
            <div style={{ flex: 1, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 44, color: INK, letterSpacing: 1 }}>{r.label}</div>
            <div style={{ ...cell, color: MANGA_SPOT, transform: `scale(${r.winner === 'right' ? p : 1})` }}>{r.winner === 'right' && p > 0 ? <Check color={MANGA_SPOT} /> : null}</div>
          </div>
        );
      })}
    </div>
  );
};
