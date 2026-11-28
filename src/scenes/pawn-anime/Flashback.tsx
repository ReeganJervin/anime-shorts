import React from 'react';
import { AbsoluteFill, random } from 'remotion';
import { ItemArt, type ItemSpec } from './Items';
import { BLOOD, H, W, useUid } from './paint';

// ============================================================================
// THE FLASHBACK: ink shadow-theatre on old paper. Black silhouettes, one red accent, a slow drift.
// The memory's pictures are reusable "panels" an episode picks in episode.json "flashback":
//   forge   a smith hammering the item on an anvil, sparks on every blow
//   duel    two young fighters with wooden swords; one keeps knocking the other down; a tally climbs to `count`
//   oath    a lone figure under a huge moon raises the item to the sky
//   relic   the item alone, turning slowly in a swirl of ink
// ============================================================================

export type FlashPanel = 'forge' | 'duel' | 'oath' | 'relic';

const PAPER = '#efe4cc';
const PAPER_DARK = '#c9b791';
const SUMI = '#14100e';

export const Paper: React.FC<{ frame: number; tone?: number }> = ({ frame, tone = 1 }) => {
  const id = useUid('paper');
  const fib = useUid('fib');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <radialGradient id={id} cx={0.5} cy={0.45} r={0.75}>
          <stop offset="0%" stopColor={PAPER} />
          <stop offset="70%" stopColor={PAPER_DARK} />
          <stop offset="100%" stopColor="#8f7a55" />
        </radialGradient>
        <filter id={fib}>
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.08" numOctaves={3} seed={3} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.18  0 0 0 0.55 0" />
        </filter>
      </defs>
      <rect width={W} height={H} fill={`url(#${id})`} opacity={tone} />
      <rect width={W} height={H} filter={`url(#${fib})`} opacity={0.5} />
      {/* ink wash clouds drifting */}
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={(200 + i * 380 + frame * (0.4 + i * 0.2)) % (W + 400) - 200} cy={300 + i * 520} rx={420} ry={90} fill={SUMI} opacity={0.06} />
      ))}
    </svg>
  );
};

// ---------------------------------------------------------------- a jointed silhouette figure

type Pose = {
  x: number;
  y: number; // the hip
  lean?: number; // torso angle from vertical (deg, + = leaning right)
  armR?: [number, number]; // shoulder angle (deg, 0 = straight down, + = forward/right), elbow bend
  armL?: [number, number];
  legR?: [number, number]; // hip angle, knee bend
  legL?: [number, number];
  head?: number;
  hair?: 'short' | 'tail' | 'spiky' | 'bald';
  facing?: 1 | -1;
  size?: number;
  /** what is in the right hand: 'bokken', 'hammer', 'item' or nothing; angle relative to the forearm */
  holds?: 'bokken' | 'hammer' | 'item';
  holdAngle?: number;
  item?: ItemSpec;
};

const rad = (d: number) => (d * Math.PI) / 180;
const limb = (x: number, y: number, a: number, len: number): [number, number] => [x + Math.sin(rad(a)) * len, y + Math.cos(rad(a)) * len];

export const Figure: React.FC<Pose & { color?: string }> = (p) => {
  const s = p.size ?? 1;
  const f = p.facing ?? 1;
  const c = p.color ?? SUMI;
  const lean = (p.lean ?? 0) * f;
  // torso up from the hip
  const [nx, ny] = limb(p.x, p.y, 180 + lean, 150 * s);
  const shoulder: [number, number] = [nx, ny + 14 * s];
  const arm = (a: [number, number] | undefined) => {
    const [sa, el] = a ?? [10, 10];
    const [ex, ey] = limb(shoulder[0], shoulder[1], sa * f, 70 * s);
    const [hx, hy] = limb(ex, ey, (sa + el) * f, 64 * s);
    return { ex, ey, hx, hy, ang: (sa + el) * f };
  };
  const leg = (a: [number, number] | undefined) => {
    const [ha, kn] = a ?? [0, 0];
    const [kx, ky] = limb(p.x, p.y, ha * f, 86 * s);
    const [fx, fy] = limb(kx, ky, (ha - kn) * f, 84 * s);
    return { kx, ky, fx, fy };
  };
  const aR = arm(p.armR);
  const aL = arm(p.armL);
  const lR = leg(p.legR);
  const lL = leg(p.legL);
  const lw = 34 * s;
  const L = (pts: [number, number][], w = lw) => <path d={`M ${pts.map((q) => q.join(' ')).join(' L ')}`} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  const hx = nx + Math.sin(rad(lean + (p.head ?? 0) * f)) * -46 * s;
  const hy = ny - Math.cos(rad(lean)) * 46 * s;
  const holdA = aR.ang + (p.holdAngle ?? 90) * f;
  return (
    <g>
      {L([[p.x, p.y], [lL.kx, lL.ky], [lL.fx, lL.fy]])}
      {L([shoulder, [aL.ex, aL.ey], [aL.hx, aL.hy]], lw * 0.85)}
      {/* torso: a tapered wedge (wider at the shoulders), plus a hakama-like flare at the hip */}
      <path d={`M ${p.x - 34 * s} ${p.y + 10 * s} L ${p.x + 34 * s} ${p.y + 10 * s} L ${nx + 44 * s} ${ny + 6 * s} C ${nx + 30 * s} ${ny - 14 * s} ${nx - 30 * s} ${ny - 14 * s} ${nx - 44 * s} ${ny + 6 * s} Z`} fill={c} />
      <path d={`M ${p.x - 30 * s} ${p.y - 10 * s} L ${p.x + 30 * s} ${p.y - 10 * s} L ${p.x + 54 * s} ${p.y + 90 * s} L ${p.x - 54 * s} ${p.y + 90 * s} Z`} fill={c} opacity={0.94} />
      {L([[p.x, p.y], [lR.kx, lR.ky], [lR.fx, lR.fy]])}
      {/* head + hair */}
      <circle cx={hx} cy={hy} r={40 * s} fill={c} />
      {p.hair === 'tail' && <path d={`M ${hx - 30 * s * f} ${hy - 20 * s} C ${hx - 80 * s * f} ${hy - 10 * s} ${hx - 100 * s * f} ${hy + 30 * s} ${hx - 120 * s * f} ${hy + 60 * s} L ${hx - 70 * s * f} ${hy + 10 * s} Z`} fill={c} />}
      {p.hair === 'spiky' && <path d={`M ${hx - 44 * s} ${hy} L ${hx - 56 * s} ${hy - 40 * s} L ${hx - 20 * s} ${hy - 36 * s} L ${hx - 10 * s} ${hy - 66 * s} L ${hx + 14 * s} ${hy - 38 * s} L ${hx + 44 * s} ${hy - 54 * s} L ${hx + 40 * s} ${hy - 10 * s} Z`} fill={c} />}
      {p.hair === 'short' && <path d={`M ${hx - 44 * s} ${hy + 6 * s} C ${hx - 50 * s} ${hy - 50 * s} ${hx + 50 * s} ${hy - 60 * s} ${hx + 44 * s} ${hy + 4 * s} L ${hx + 30 * s * f} ${hy - 10 * s} Z`} fill={c} />}
      {/* the right arm and what it holds */}
      {p.holds && (
        <g transform={`translate(${aR.hx} ${aR.hy}) rotate(${-holdA + 90})`}>
          {p.holds === 'bokken' && <path d={`M ${-30 * s} ${-7 * s} L ${200 * s} ${-5 * s} C ${210 * s} ${-4 * s} ${214 * s} ${4 * s} ${204 * s} ${6 * s} L ${-30 * s} ${7 * s} Z`} fill={c} />}
          {p.holds === 'hammer' && (
            <g>
              <rect x={-10 * s} y={-6 * s} width={120 * s} height={12 * s} fill={c} />
              <rect x={100 * s} y={-26 * s} width={34 * s} height={52 * s} rx={4} fill={c} />
            </g>
          )}
          {p.holds === 'item' && p.item && (
            <g transform={`translate(${170 * s} 0)`}>
              <ItemArt item={p.item} length={380 * s} silhouette color={c} />
            </g>
          )}
        </g>
      )}
      {L([shoulder, [aR.ex, aR.ey], [aR.hx, aR.hy]], lw * 0.85)}
    </g>
  );
};

// ---------------------------------------------------------------- the panels

const Ground: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <path d={`M -100 ${y} C 200 ${y - 14} 500 ${y + 10} 760 ${y - 6} C 900 ${y - 12} 1040 ${y + 4} 1180 ${y} L 1180 ${H} L -100 ${H} Z`} fill={SUMI} />
    <path d={`M -100 ${y - 4} C 240 ${y - 20} 600 ${y + 4} 1180 ${y - 10}`} stroke={SUMI} strokeWidth={10} fill="none" opacity={0.4} />
  </g>
);

/** a smith at the anvil. One blow every `beat` frames: sparks fly, the blade glows. */
const Forge: React.FC<{ frame: number; item: ItemSpec }> = ({ frame, item }) => {
  const beat = 20;
  const ph = (frame % beat) / beat;
  const up = ph < 0.6 ? ph / 0.6 : 1 - (ph - 0.6) / 0.4; // raise slowly, strike fast
  const strike = Math.floor(frame / beat);
  const hit = ph > 0.95 || ph < 0.12;
  return (
    <g>
      {/* forge fire behind */}
      <circle cx={760} cy={1040} r={230} fill={BLOOD} opacity={0.85} />
      <circle cx={760} cy={1040} r={300} fill={BLOOD} opacity={0.15} />
      <Ground y={1360} />
      {/* anvil */}
      <path d="M 430 1210 L 700 1210 C 700 1240 670 1250 640 1250 L 610 1300 L 640 1360 L 480 1360 L 510 1300 L 480 1250 C 440 1250 410 1240 400 1222 Z" fill={SUMI} />
      {/* the blade on the anvil, glowing */}
      <g transform="translate(560 1196)">
        <ItemArt item={item} length={360} silhouette />
        <rect x={-150} y={-6} width={300} height={8} fill="#ff6a2a" opacity={hit ? 0.95 : 0.5} />
      </g>
      {/* the smith */}
      <Figure x={300} y={1150} size={1.25} facing={1} lean={14} hair="bald" legR={[20, 10]} legL={[-18, 6]} armL={[60, 30]} armR={[160 - up * 140, -40 + up * 20]} holds="hammer" holdAngle={80} />
      {/* sparks */}
      {hit &&
        Array.from({ length: 22 }, (_, i) => {
          const a = rad(-160 + random(`sp${strike}-${i}`) * 140);
          const r = 40 + random(`spr${strike}-${i}`) * 220 * (ph < 0.12 ? ph / 0.12 : 0.2);
          const x = 560 + Math.cos(a) * r;
          const y = 1190 + Math.sin(a) * r;
          return <line key={i} x1={x} y1={y} x2={x - Math.cos(a) * 18} y2={y - Math.sin(a) * 18} stroke="#ff8a3a" strokeWidth={4} strokeLinecap="round" />;
        })}
    </g>
  );
};

/** two fighters: the left one keeps knocking the right one down. The tally climbs to `count` over `dur` frames. */
const Duel: React.FC<{ frame: number; count: number; dur: number }> = ({ frame, count, dur }) => {
  const beat = 16;
  const ph = (frame % beat) / beat;
  const n = Math.floor(frame / beat);
  const swing = ph < 0.35 ? ph / 0.35 : 1;
  const fall = ph < 0.3 ? 0 : ph < 0.6 ? (ph - 0.3) / 0.3 : ph < 0.8 ? 1 : 1 - (ph - 0.8) / 0.2;
  const k = Math.min(1, frame / Math.max(1, dur * 0.9));
  const tally = Math.max(1, Math.round(Math.pow(k, 2.2) * count));
  return (
    <g>
      {/* dojo: beams and a hanging scroll */}
      <rect x={-20} y={420} width={W + 40} height={34} fill={SUMI} opacity={0.85} />
      <rect x={120} y={454} width={30} height={900} fill={SUMI} opacity={0.6} />
      <rect x={930} y={454} width={30} height={900} fill={SUMI} opacity={0.6} />
      <rect x={470} y={500} width={140} height={300} fill={SUMI} opacity={0.12} />
      <circle cx={540} cy={620} r={44} fill={BLOOD} opacity={0.8} />
      <Ground y={1380} />
      {/* the winner (taller, ponytail) */}
      <Figure x={360} y={1180} size={1.05} facing={1} hair="tail" lean={8 + swing * 10} legR={[24, 14]} legL={[-22, 10]} armL={[40 + swing * 40, 30]} armR={[150 - swing * 100, -20]} holds="bokken" holdAngle={70 - swing * 50} />
      {/* the boy, knocked back and getting up again */}
      <g transform={`rotate(${fall * 70} 760 1370)`}>
        <Figure x={760} y={1190} size={0.95} facing={-1} hair="spiky" lean={6} legR={[16, 8]} legL={[-14, 8]} armL={[50, 30]} armR={[90, 10]} holds="bokken" holdAngle={70} />
      </g>
      {/* impact streaks on each hit */}
      {ph > 0.28 && ph < 0.45 && <path d="M 620 1000 L 760 960 L 640 1040 L 790 1040 L 640 1070 Z" fill={BLOOD} opacity={0.85} />}
      {/* the tally */}
      <g transform="translate(540 1600)">
        <text textAnchor="middle" fontSize={150} fontWeight={800} fill={BLOOD} style={{ fontFamily: 'var(--pa-sign)' }}>
          {tally.toLocaleString('en-US')}
        </text>
        <text y={64} textAnchor="middle" fontSize={34} letterSpacing={10} fill={PAPER} style={{ fontFamily: 'var(--pa-type)' }}>
          {n >= 0 ? 'DEFEATS' : ''}
        </text>
      </g>
    </g>
  );
};

/** a lone figure under a huge moon lifts the item to the sky */
const Oath: React.FC<{ frame: number; item: ItemSpec; dur: number }> = ({ frame, item, dur }) => {
  const k = Math.min(1, frame / Math.max(1, dur * 0.6));
  const e = 1 - Math.pow(1 - k, 3);
  return (
    <g>
      <circle cx={540} cy={820} r={420} fill="#f7efdc" />
      <circle cx={540} cy={820} r={420} fill="none" stroke={SUMI} strokeWidth={4} opacity={0.3} />
      <circle cx={540} cy={820} r={520} fill="#ffffff" opacity={0.12} />
      {/* petals on the wind */}
      {Array.from({ length: 18 }, (_, i) => {
        const x = (random(`pt${i}`) * W + frame * (2 + random(`pv${i}`) * 3)) % (W + 100) - 50;
        const y = 300 + random(`py${i}`) * 1100 + Math.sin(frame / 12 + i) * 30;
        return <ellipse key={i} cx={x} cy={y} rx={10} ry={5} fill={BLOOD} opacity={0.75} transform={`rotate(${frame * 4 + i * 40} ${x} ${y})`} />;
      })}
      <Ground y={1420} />
      <path d="M 180 1420 C 260 1300 340 1260 420 1250 C 500 1260 560 1300 640 1420 Z" fill={SUMI} />
      <Figure x={420} y={1150} size={1.1} facing={1} hair="short" legR={[14, 4]} legL={[-12, 4]} armL={[20, 10]} armR={[30 + e * 140, -10 + e * 10]} holds="item" holdAngle={90 - e * 10} item={item} />
    </g>
  );
};

/** the item alone, turning slowly in ink */
const RelicPanel: React.FC<{ frame: number; item: ItemSpec }> = ({ frame, item }) => (
  <g>
    <circle cx={540} cy={900} r={360} fill={BLOOD} opacity={0.85} />
    <g transform={`translate(540 900) rotate(${-30 + Math.sin(frame / 40) * 6})`}>
      <ItemArt item={item} length={760} silhouette />
    </g>
    {Array.from({ length: 6 }, (_, i) => (
      <path key={i} d={`M ${100 + i * 160} 1500 C ${200 + i * 140} ${1400 - (frame % 120) * 2} ${300 + i * 120} 1300 ${400 + i * 110} ${1360 - i * 20}`} stroke={SUMI} strokeWidth={14 - i} fill="none" opacity={0.5} />
    ))}
  </g>
);

/** one flashback panel, full frame; `frame` counts from the panel's start, `dur` = its length in frames */
export const FlashbackPanel: React.FC<{ panel: FlashPanel; frame: number; dur: number; item: ItemSpec; count?: number }> = ({ panel, frame, dur, item, count = 100 }) => {
  const drift = 1.06 - Math.min(1, frame / Math.max(1, dur)) * 0.06;
  return (
    <AbsoluteFill>
      <Paper frame={frame} />
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, transform: `scale(${drift})` }}>
        {panel === 'forge' && <Forge frame={frame} item={item} />}
        {panel === 'duel' && <Duel frame={frame} count={count} dur={dur} />}
        {panel === 'oath' && <Oath frame={frame} item={item} dur={dur} />}
        {panel === 'relic' && <RelicPanel frame={frame} item={item} />}
      </svg>
      {/* brushed frame edges */}
      <AbsoluteFill style={{ boxShadow: `inset 0 0 160px 60px rgba(40,26,14,0.75)` }} />
    </AbsoluteFill>
  );
};

/** a brush-stroke wipe: k 0..1 covers the frame with ink from left to right, then reveals (used between worlds) */
export const BrushWipe: React.FC<{ k: number; color?: string }> = ({ k, color = SUMI }) => {
  if (k <= 0 || k >= 2) return null;
  const cover = k <= 1 ? k : 1;
  const reveal = k > 1 ? k - 1 : 0;
  const x0 = reveal * (W + 600) - 300;
  const x1 = cover * (W + 600) - 300;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 8 }, (_, i) => {
        const y = (i * H) / 8 - 40;
        const j = (random(`bw${i}`) - 0.5) * 160;
        return <path key={i} d={`M ${x0 + j} ${y} L ${x1 + j + 120} ${y + 10} L ${x1 + j} ${y + H / 8 + 80} L ${x0 + j - 120} ${y + H / 8 + 70} Z`} fill={color} />;
      })}
    </svg>
  );
};
