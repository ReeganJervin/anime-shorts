import React from 'react';
import { staticFile } from 'remotion';
import { Cel, INK, Line, useUid } from './paint';

// ============================================================================
// THE ITEM: the one thing that changes from episode to episode. Two kinds, set in episode.json "item":
//
//   a sword drawn in code (any colours):
//     { "kind": "katana", "saya": "#f2efe8", "tsuka": "#f4f1ea", "wrap": "#262833", "tsuba": "#d6ad55",
//       "fittings": "#d6ad55", "cord": "#e6dfd2", "blade": "#e2ebf2", "tsubaShape": "round" | "square" | "flower" }
//
//   any other item, as a picture with a transparent background (PNG) in public/:
//     { "kind": "image", "src": "art/pawn-shop/items/straw-hat.png", "aspect": 1.4 }
//     aspect = width / height of the picture. It is laid on the counter, glints, goes in the case, etc.
//
// Every shot draws the item through <ItemArt>, centred on (0, 0), `length` pixels long (its longest side).
// ============================================================================

export type KatanaSpec = {
  kind: 'katana';
  saya?: string;
  tsuka?: string;
  wrap?: string;
  tsuba?: string;
  fittings?: string;
  cord?: string;
  blade?: string;
  tsubaShape?: 'round' | 'square' | 'flower';
};
export type ImageSpec = { kind: 'image'; src: string; aspect?: number };
export type ItemSpec = KatanaSpec | ImageSpec;

export const isSword = (item: ItemSpec) => item.kind === 'katana';

/**
 * drawn: 0 = sheathed, 1 = the "one inch" draw (about 13% of the blade shows), 2+ = more of the blade.
 * gleam: 0..1 position of a light sweeping along it (null = none). silhouette: solid black (flashbacks).
 */
export const ItemArt: React.FC<{ item: ItemSpec; length: number; drawn?: number; gleam?: number | null; silhouette?: boolean; color?: string }> = ({ item, length, drawn = 0, gleam = null, silhouette = false, color }) => {
  if (item.kind === 'image') return <ImageItem item={item} length={length} gleam={gleam} silhouette={silhouette} color={color} />;
  return <Katana spec={item} length={length} drawn={drawn} gleam={gleam} silhouette={silhouette} color={color} />;
};

// ---------------------------------------------------------------- the katana

const Katana: React.FC<{ spec: KatanaSpec; length: number; drawn: number; gleam: number | null; silhouette: boolean; color?: string }> = ({ spec, length, drawn, gleam, silhouette, color }) => {
  const s = length / 1000; // designed 1000 long: handle -500..-250, tsuba -250, scabbard -236..500
  const saya = spec.saya ?? '#f2efe8';
  const tsuka = spec.tsuka ?? '#f4f1ea';
  const wrap = spec.wrap ?? '#262833';
  const tsubaC = spec.tsuba ?? '#d6ad55';
  const fit = spec.fittings ?? tsubaC;
  const cord = spec.cord ?? '#e6dfd2';
  const blade = spec.blade ?? '#e2ebf2';
  const pull = drawn * 92; // how far the handle has come out of the scabbard
  const bladeId = useUid('blade');
  const lacquer = useUid('lacq');
  const metal = useUid('metal');
  const gleamId = useUid('gleam');
  const solid = color ?? '#050505';

  if (silhouette) {
    return (
      <g transform={`scale(${s})`}>
        <path d={`M ${-500 - pull} -20 L ${-250 - pull} -22 L ${-250 - pull} 22 L ${-500 - pull} 20 Z`} fill={solid} />
        <rect x={-262 - pull} y={-44} width={16} height={88} rx={6} fill={solid} />
        <path d={`M ${-246 - pull} -10 L -236 -12 L -236 12 L ${-246 - pull} 12 Z`} fill={solid} />
        <path d="M -236 -24 L 470 -16 C 490 -14 500 -6 500 0 C 500 8 490 14 470 16 L -236 24 Z" fill={solid} />
      </g>
    );
  }

  return (
    <g transform={`scale(${s})`}>
      <defs>
        <linearGradient id={bladeId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor={blade} />
          <stop offset="62%" stopColor="#8796a6" />
          <stop offset="100%" stopColor="#dfe8f0" />
        </linearGradient>
        <linearGradient id={lacquer} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="22%" stopColor={saya} />
          <stop offset="70%" stopColor={saya} />
          <stop offset="100%" stopColor="#9a96a6" />
        </linearGradient>
        <linearGradient id={metal} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff2c2" />
          <stop offset="45%" stopColor={fit} />
          <stop offset="100%" stopColor="#5c3f12" />
        </linearGradient>
        <linearGradient id={gleamId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="50%" stopColor="#ffffff" stopOpacity={1} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* the exposed blade between the guard and the scabbard mouth */}
      {pull > 0 && (
        <g>
          <path d={`M ${-236 - pull} -13 L -230 -12 L -230 13 L ${-236 - pull} 14 Z`} fill={`url(#${bladeId})`} stroke={INK} strokeWidth={4} />
          {/* hamon (temper line) */}
          <path d={`M ${-236 - pull} 4 ${Array.from({ length: Math.max(1, Math.floor(pull / 14)) }, (_, i) => `Q ${-236 - pull + i * 14 + 7} ${i % 2 ? 0 : 8} ${-236 - pull + i * 14 + 14} 4`).join(' ')}`} fill="none" stroke="#ffffff" strokeWidth={2.5} opacity={0.8} />
        </g>
      )}

      {/* the scabbard (saya) */}
      <path d="M -236 -24 L 470 -16 C 490 -14 500 -6 500 0 C 500 8 490 14 470 16 L -236 24 Z" fill={`url(#${lacquer})`} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -220 -12 L 460 -6" stroke="#ffffff" strokeWidth={4} opacity={0.75} strokeLinecap="round" />
      <path d="M -220 16 L 460 10" stroke="#6f6a7c" strokeWidth={3} opacity={0.4} strokeLinecap="round" />
      {/* mouth (koiguchi), the cord knob (kurikata) with its cord, the tip (kojiri) */}
      <rect x={-240} y={-27} width={22} height={54} rx={5} fill={`url(#${metal})`} stroke={INK} strokeWidth={4} />
      <rect x={-120} y={-36} width={30} height={16} rx={6} fill={`url(#${metal})`} stroke={INK} strokeWidth={3.5} />
      <path d="M -112 -28 C -80 -70 20 -60 60 -40 C 100 -22 140 -26 160 -36" fill="none" stroke={cord} strokeWidth={9} strokeLinecap="round" />
      <path d="M -112 -28 C -80 -70 20 -60 60 -40 C 100 -22 140 -26 160 -36" fill="none" stroke={INK} strokeWidth={2} opacity={0.4} strokeDasharray="6 8" />
      <path d="M 452 -17 L 470 -16 C 490 -14 500 -6 500 0 C 500 8 490 14 470 16 L 452 17 Z" fill={`url(#${metal})`} stroke={INK} strokeWidth={4} />

      {/* handle, guard, collar: all slide out together */}
      <g transform={`translate(${-pull} 0)`}>
        {/* collar (habaki) */}
        <path d="M -250 -14 L -232 -15 L -232 15 L -250 14 Z" fill={`url(#${metal})`} stroke={INK} strokeWidth={3.5} />
        {/* the guard (tsuba), seen edge-on, a little turned so its face shows */}
        <Tsuba shape={spec.tsubaShape ?? 'square'} metalId={metal} color={tsubaC} />
        {/* the handle (tsuka): ray skin, then the diamond wrap */}
        <path d="M -500 -21 L -262 -23 L -262 23 L -500 21 Z" fill={tsuka} stroke={INK} strokeWidth={5} />
        <g>
          {Array.from({ length: 8 }, (_, i) => {
            const x = -490 + i * 29;
            return (
              <g key={i}>
                <path d={`M ${x} -20 L ${x + 14.5} 0 L ${x} 20 L ${x - 14.5} 0 Z`} fill={tsuka} />
                <path d={`M ${x - 14.5} -21 L ${x + 14.5} 21 M ${x + 14.5} -21 L ${x - 14.5} 21`} stroke={wrap} strokeWidth={9} />
                <path d={`M ${x} -10 L ${x + 6} 0 L ${x} 10 L ${x - 6} 0 Z`} fill={wrap} opacity={0.65} />
              </g>
            );
          })}
        </g>
        <path d="M -500 -21 L -262 -23 L -262 23 L -500 21 Z" fill="none" stroke={INK} strokeWidth={5} />
        <path d="M -494 -14 L -268 -16" stroke="#ffffff" strokeWidth={3} opacity={0.6} />
        {/* pommel (kashira) and the collar by the guard (fuchi) */}
        <path d="M -512 -22 L -498 -23 L -498 23 L -512 22 C -520 18 -522 -18 -512 -22 Z" fill={`url(#${metal})`} stroke={INK} strokeWidth={4} />
        <rect x={-272} y={-25} width={14} height={50} rx={4} fill={`url(#${metal})`} stroke={INK} strokeWidth={3.5} />
      </g>

      {/* a light sweeping along the whole sword */}
      {gleam !== null && gleam > -0.2 && gleam < 1.2 && (
        <g style={{ mixBlendMode: 'screen' }}>
          <rect x={-520 + gleam * 1040 - 70} y={-30} width={140} height={60} fill={`url(#${gleamId})`} opacity={0.8} transform={`skewX(-30)`} />
          <g transform={`translate(${-520 + gleam * 1040} -18)`}>
            <path d="M 0 -60 L 6 -6 L 60 0 L 6 6 L 0 60 L -6 6 L -60 0 L -6 -6 Z" fill="#ffffff" opacity={Math.sin(Math.max(0, Math.min(1, gleam)) * Math.PI)} />
          </g>
        </g>
      )}
    </g>
  );
};

const Tsuba: React.FC<{ shape: 'round' | 'square' | 'flower'; metalId: string; color: string }> = ({ shape, metalId }) => {
  // a flat disc seen almost edge-on: an ellipse 18 wide, 96 tall, with its rim
  const d =
    shape === 'round'
      ? 'M -258 -48 C -246 -48 -240 -26 -240 0 C -240 26 -246 48 -258 48 C -270 48 -276 26 -276 0 C -276 -26 -270 -48 -258 -48 Z'
      : shape === 'flower'
        ? 'M -258 -50 C -248 -44 -244 -34 -240 -26 C -236 -14 -246 -6 -240 0 C -246 6 -236 14 -240 26 C -244 34 -248 44 -258 50 C -268 44 -272 34 -276 26 C -280 14 -270 6 -276 0 C -270 -6 -280 -14 -276 -26 C -272 -34 -268 -44 -258 -50 Z'
        : 'M -266 -46 L -250 -46 C -244 -46 -240 -40 -240 -32 L -240 32 C -240 40 -244 46 -250 46 L -266 46 C -272 46 -276 40 -276 32 L -276 -32 C -276 -40 -272 -46 -266 -46 Z';
  return (
    <g>
      <path d={d} fill={`url(#${metalId})`} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M -264 -34 L -264 34" stroke="#fff6d0" strokeWidth={3} opacity={0.8} strokeLinecap="round" />
      <path d="M -252 -30 L -252 30" stroke="#5c3f12" strokeWidth={2.5} opacity={0.6} strokeLinecap="round" />
    </g>
  );
};

// ---------------------------------------------------------------- any other item, from a picture

const ImageItem: React.FC<{ item: ImageSpec; length: number; gleam: number | null; silhouette: boolean; color?: string }> = ({ item, length, gleam, silhouette, color }) => {
  const aspect = item.aspect ?? 1;
  const w = aspect >= 1 ? length : length * aspect;
  const h = aspect >= 1 ? length / aspect : length;
  const href = staticFile(item.src);
  const solidId = useUid('solid');
  const maskId = useUid('imask');
  const gleamId = useUid('igleam');
  return (
    <g>
      <defs>
        <filter id={solidId} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={silhouette ? '0 0 0 0 0.02  0 0 0 0 0.02  0 0 0 0 0.02  0 0 0 1 0' : '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0'} />
        </filter>
        <mask id={maskId}>
          <image href={href} x={-w / 2} y={-h / 2} width={w} height={h} filter={`url(#${solidId})`} />
        </mask>
        <linearGradient id={gleamId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="50%" stopColor="#ffffff" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
      </defs>
      {silhouette ? (
        <image href={href} x={-w / 2} y={-h / 2} width={w} height={h} filter={`url(#${solidId})`} style={color ? { opacity: 1 } : undefined} />
      ) : (
        <image href={href} x={-w / 2} y={-h / 2} width={w} height={h} />
      )}
      {!silhouette && gleam !== null && gleam > -0.2 && gleam < 1.2 && (
        <g mask={`url(#${maskId})`} style={{ mixBlendMode: 'screen' }}>
          <rect x={-w / 2 + gleam * w - w * 0.12} y={-h / 2} width={w * 0.24} height={h} fill={`url(#${gleamId})`} transform={`skewX(-25)`} />
        </g>
      )}
    </g>
  );
};

/** a small four-point star sparkle */
export const Sparkle: React.FC<{ x: number; y: number; r: number; opacity?: number; color?: string }> = ({ x, y, r, opacity = 1, color = '#ffffff' }) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    <path d={`M 0 ${-r} L ${r * 0.12} ${-r * 0.12} L ${r} 0 L ${r * 0.12} ${r * 0.12} L 0 ${r} L ${-r * 0.12} ${r * 0.12} L ${-r} 0 L ${-r * 0.12} ${-r * 0.12} Z`} fill={color} />
    <circle r={r * 0.18} fill={color} />
  </g>
);

export { Cel, Line };
