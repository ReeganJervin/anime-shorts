import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useStyle } from '../engine/context';
import { INK, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';
import { useViewBox } from '../widgets/size';

// Chakra natures: element icons, chakra paper test, Chidori lightning. Positioned by centre on the 1080 x 1920 canvas.

export type Element = 'fire' | 'wind' | 'lightning' | 'earth' | 'water';
export const ELEMENTS: { id: Element; name: string; jp: string }[] = [
  { id: 'fire', name: 'FIRE', jp: 'KATON' },
  { id: 'wind', name: 'WIND', jp: 'FŪTON' },
  { id: 'lightning', name: 'LIGHTNING', jp: 'RAITON' },
  { id: 'earth', name: 'EARTH', jp: 'DOTON' },
  { id: 'water', name: 'WATER', jp: 'SUITON' },
];

const COLOR: Record<Element, string> = { fire: '#ff6a1a', wind: '#7ad3a8', lightning: '#ffd93b', earth: '#a27148', water: '#3a9cf0' };

/** Jagged lightning path from (x1,y1) to (x2,y2); re-randomised by `seed`. */
const bolt = (x1: number, y1: number, x2: number, y2: number, seed: string, segs = 7, jag = 26) => {
  const p: string[] = [`M ${x1} ${y1}`];
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const nx = -(y2 - y1);
    const ny = x2 - x1;
    const len = Math.hypot(nx, ny) || 1;
    const off = (random(`${seed}${i}`) - 0.5) * 2 * jag;
    p.push(`L ${x1 + (x2 - x1) * t + (nx / len) * off} ${y1 + (y2 - y1) * t + (ny / len) * off}`);
  }
  p.push(`L ${x2} ${y2}`);
  return p.join(' ');
};

/** Round element badge with a drawn symbol. */
export const ElementIcon: React.FC<{ kind: Element; x: number; y: number; size?: number; label?: boolean; scale?: number; highlight?: boolean }> = ({
  kind,
  x,
  y,
  size = 220,
  label = false,
  scale = 1,
  highlight = false,
}) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  if (scale <= 0.01) return null;
  const fill = manga ? PAPER : COLOR[kind];
  const s = size * scale;
  const flick = Math.floor(frame / 3);
  let symbol: React.ReactNode;
  switch (kind) {
    case 'fire':
      symbol = (
        <g>
          <path d="M 0 70 C -60 60 -62 0 -30 -30 C -24 0 -6 4 -4 -14 C -2 -50 20 -70 18 -96 C 56 -60 66 -10 52 30 C 44 56 24 70 0 70 Z" fill={manga ? INK : '#ffffff'} />
          <path d="M 0 60 C -26 54 -30 24 -12 6 C -6 22 6 20 8 6 C 26 22 30 44 18 54 C 12 58 6 60 0 60 Z" fill={manga ? PAPER : COLOR.fire} />
        </g>
      );
      break;
    case 'wind':
      symbol = (
        <g fill="none" stroke={manga ? INK : '#ffffff'} strokeWidth={13} strokeLinecap="round">
          <path d="M -70 -36 L 30 -36 C 64 -36 64 -80 34 -80 C 16 -80 10 -66 12 -58" />
          <path d="M -80 4 L 54 4 C 92 4 92 50 58 50 C 38 50 32 36 34 28" />
          <path d="M -60 42 L -4 42" />
        </g>
      );
      break;
    case 'lightning':
      symbol = <path d="M 16 -92 L -46 10 L -6 10 L -24 92 L 52 -18 L 8 -18 Z" fill={manga ? INK : '#ffffff'} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
      break;
    case 'earth':
      symbol = (
        <g>
          <path d="M -86 60 L -34 -40 L -4 6 L 26 -70 L 86 60 Z" fill={manga ? INK : '#ffffff'} />
          <path d="M 26 -70 L 10 -30 L 26 -36 L 34 -50 Z" fill={manga ? PAPER : COLOR.earth} />
          <path d="M -60 60 L -40 30 M 40 60 L 50 34" stroke={manga ? PAPER : COLOR.earth} strokeWidth={6} />
        </g>
      );
      break;
    case 'water':
    default:
      symbol = (
        <g>
          <path d="M 0 -92 C 30 -40 62 -6 62 26 C 62 62 34 84 0 84 C -34 84 -62 62 -62 26 C -62 -6 -30 -40 0 -92 Z" fill={manga ? INK : '#ffffff'} />
          <path d="M -30 30 C -30 52 -14 64 6 66" fill="none" stroke={manga ? PAPER : COLOR.water} strokeWidth={9} strokeLinecap="round" />
        </g>
      );
  }
  return (
    <>
      <svg viewBox="-130 -130 260 260" width={s} height={s} style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible' }}>
        {highlight && <circle r={128} fill="none" stroke={MANGA_SPOT} strokeWidth={14} />}
        <circle r={112} fill={fill} stroke={INK} strokeWidth={10} />
        <circle r={96} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
        {kind === 'lightning' && !manga && <path d={bolt(-90, -90, 90, 90, `ib${flick}`)} stroke="#ffffff" strokeWidth={3} fill="none" opacity={0.5} />}
        {symbol}
      </svg>
      {label && (
        <div style={{ position: 'absolute', left: x, top: y + s * 0.52, transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: SFX_FONT, fontSize: Math.max(34, s * 0.2), letterSpacing: 2, color: INK, WebkitTextStroke: `5px ${PAPER}`, paintOrder: 'stroke fill' }}>
            {ELEMENTS.find((e) => e.id === kind)!.name}
          </div>
          <div style={{ fontFamily: SFX_FONT, fontSize: Math.max(24, s * 0.12), letterSpacing: 2, color: MANGA_SPOT }}>{ELEMENTS.find((e) => e.id === kind)!.jp}</div>
        </div>
      )}
    </>
  );
};

/** Chakra paper slip held at the top. `reaction` plays from t = 0 to 1. */
export const ChakraPaper: React.FC<{ x: number; y: number; w?: number; reaction?: Element | 'none'; t?: number }> = ({ x, y, w = 200, reaction = 'none', t = 0 }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  const h = w * 1.6;
  const L = -w / 2;
  const T = -h / 2;
  const paperFill = '#fbf7ec';
  const k = Math.max(0, Math.min(1, t));
  const rect = `M ${L} ${T} L ${-L} ${T} L ${-L} ${-T} L ${L} ${-T} Z`;
  // finger tips holding the slip
  const fingers = (
    <g>
      <rect x={-46} y={T - 70} width={40} height={96} rx={20} fill={manga ? '#cfcfcf' : '#f6d2b4'} stroke={INK} strokeWidth={6} />
      <rect x={6} y={T - 74} width={40} height={100} rx={20} fill={manga ? '#cfcfcf' : '#f6d2b4'} stroke={INK} strokeWidth={6} />
    </g>
  );
  let body: React.ReactNode;
  if (reaction === 'wind') {
    const gap = k * w * 0.45;
    const tilt = k * 10;
    body = (
      <g>
        <path d={`M ${L} ${T} L -4 ${T} L 4 ${T + h * 0.3} L -6 ${T + h * 0.6} L 2 ${-T} L ${L} ${-T} Z`} transform={`translate(${-gap} ${k * 20}) rotate(${-tilt})`} fill={paperFill} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M -4 ${T} L ${-L} ${T} L ${-L} ${-T} L 2 ${-T} L -6 ${T + h * 0.6} L 4 ${T + h * 0.3} Z`} transform={`translate(${gap} ${k * 20}) rotate(${tilt})`} fill={paperFill} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>
    );
  } else if (reaction === 'lightning') {
    const j = (i: number) => (random(`wr${i}`) - 0.5) * 30 * k;
    const crumpled = `M ${L + j(1)} ${T} L ${-L + j(2)} ${T + j(3)} L ${-L + j(4) * 0.6} ${T + h * 0.33} L ${-L + j(5)} ${T + h * 0.66} L ${-L + j(6)} ${-T} L ${L + j(7)} ${-T + j(8)} L ${L + j(9)} ${T + h * 0.5} Z`;
    body = (
      <g>
        <path d={crumpled} fill={paperFill} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {k > 0.1 &&
          [0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={bolt(L + 10, T + 30 + i * (h - 60) / 4, -L - 10, T + 50 + i * (h - 60) / 4, `cr${i}`, 6, 16 * k)} fill="none" stroke={INK} strokeWidth={3} opacity={k} />
          ))}
      </g>
    );
  } else if (reaction === 'earth') {
    const pieces = Array.from({ length: 24 }, (_, i) => {
      const cx = L + ((i % 4) + 0.5) * (w / 4);
      const cy = T + (Math.floor(i / 4) + 0.5) * (h / 6);
      const fall = Math.max(0, k * 1.4 - random(`ef${i}`) * 0.4);
      return (
        <rect
          key={i}
          x={cx - w / 8}
          y={cy - h / 12}
          width={w / 4 - 2}
          height={h / 6 - 2}
          transform={`translate(${(random(`ex${i}`) - 0.5) * 60 * fall} ${fall * fall * 260}) rotate(${fall * (random(`er${i}`) - 0.5) * 180} ${cx} ${cy})`}
          fill={k > 0.2 ? (manga ? '#bdb6a6' : '#b49a74') : paperFill}
          stroke={INK}
          strokeWidth={3}
          opacity={1 - Math.max(0, fall - 0.8)}
        />
      );
    });
    body = <g>{pieces}</g>;
  } else if (reaction === 'water') {
    const wet = -T - h * k;
    body = (
      <g>
        <defs>
          <pattern id="damp-tone" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <circle cx="4.5" cy="4.5" r="2.4" fill={INK} />
          </pattern>
          <clipPath id="damp-clip">
            <rect x={L} y={wet} width={w} height={h} />
          </clipPath>
        </defs>
        <path d={rect} fill={paperFill} stroke={INK} strokeWidth={6} />
        <path d={rect} fill={manga ? 'url(#damp-tone)' : '#8ec9f5'} clipPath="url(#damp-clip)" opacity={0.8} />
        {k > 0.4 &&
          [-0.3, 0.1, 0.35].map((dx, i) => {
            const dy = ((frame * 5 + i * 40) % 120) * k;
            return <ellipse key={i} cx={dx * w} cy={-T + 14 + dy} rx={8} ry={12} fill={manga ? INK : '#3a9cf0'} opacity={0.8} />;
          })}
      </g>
    );
  } else if (reaction === 'fire') {
    const burnTop = -T - h * k; // the paper burns from the bottom up
    const flames = Array.from({ length: 7 }, (_, i) => {
      const fx = L + (i + 0.5) * (w / 7);
      const fh = 30 + random(`fl${i}-${Math.floor(frame / 3)}`) * 40;
      return <path key={i} d={`M ${fx - 14} ${burnTop} Q ${fx} ${burnTop - fh} ${fx + 14} ${burnTop} Z`} fill={manga ? INK : '#ff7a1a'} />;
    });
    body = (
      <g>
        <clipPath id="burn-clip">
          <rect x={L - 10} y={T - 10} width={w + 20} height={burnTop - T + 10} />
        </clipPath>
        <path d={rect} fill={paperFill} stroke={INK} strokeWidth={6} clipPath="url(#burn-clip)" />
        <path d={`M ${L} ${burnTop} ${Array.from({ length: 9 }, (_, i) => `L ${L + ((i + 1) * w) / 9} ${burnTop + (i % 2 ? -10 : 8)}`).join(' ')}`} fill="none" stroke={INK} strokeWidth={8} />
        {k > 0 && k < 0.98 && flames}
      </g>
    );
  } else {
    body = <path d={rect} fill={paperFill} stroke={INK} strokeWidth={6} />;
  }
  const scale = w / 200;
  return (
    <svg viewBox={`${-w} ${-h} ${w * 2} ${h * 2}`} width={w * 2} height={h * 2} style={{ position: 'absolute', left: x - w, top: y - h, overflow: 'visible' }}>
      {body}
      <g transform={`scale(${scale})`}>{fingers}</g>
    </svg>
  );
};

/** Chidori: crackling lightning around a point (a hand). `power` 0..1. */
export const ChidoriSpark: React.FC<{ x: number; y: number; r?: number; power?: number }> = ({ x, y, r = 220, power = 1 }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  const viewBox = useViewBox(); // before any early return: hooks must run on every frame
  if (power <= 0) return null;
  const seed = Math.floor(frame / 2);
  const R = r * power;
  return (
    <svg viewBox={viewBox} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <circle cx={x} cy={y} r={R * 0.42} fill={manga ? PAPER : '#e6f4ff'} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + random(`ca${i}-${seed}`) * 0.4;
        const len = R * (0.7 + random(`cl${i}-${seed}`) * 0.6);
        return (
          <path
            key={i}
            d={bolt(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, `cb${i}-${seed}`, 6, 22)}
            fill="none"
            stroke={manga ? INK : '#9fd4ff'}
            strokeWidth={i % 3 ? 5 : 9}
            strokeLinejoin="round"
          />
        );
      })}
      <circle cx={x} cy={y} r={R * 0.18} fill="#ffffff" stroke={INK} strokeWidth={4} />
    </svg>
  );
};
