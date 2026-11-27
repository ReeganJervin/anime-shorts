import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';

// Black Clover: Clover Kingdom skyline, Grimoires (3/4/5-leaf), Magic Circles,
// Magic Knights crest, Wizard King, and Asta (with Demon-Slayer Sword & Anti-Magic).
// Drawn straight onto the frame so spot colors survive in manga style.

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

const place = (x: number, y: number, size: number, box = 700, w = 600, flip = false) => {
  const s = size / box;
  return `translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(${-w / 2} ${-box / 2})`;
};

/** Clover Kingdom: Demon skull silhouette, Gothic royal spires, layered depth, and floating mana. */
export const CloverKingdom: React.FC<{ x?: number; y?: number; size?: number; glow?: number }> = ({
  x = 540, y = 1120, size = 920, glow = 0.8,
}) => {
  const frame = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <radialGradient id="bc-sky-glow" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.42 * glow} />
          <stop offset="55%" stopColor="#3b82f6" stopOpacity={0.14 * glow} />
          <stop offset="100%" stopColor="#0f172a" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="bc-citadel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#090d16" />
        </linearGradient>
      </defs>

      <g transform={place(x, y, size, 700, 900)}>
        {/* Mana sky aura */}
        <ellipse cx={450} cy={350} rx={480} ry={320} fill="url(#bc-sky-glow)" />

        {/* Distant Demon Skull Silhouette (iconic Black Clover landmark) */}
        <g opacity={0.48}>
          <path
            d="M 270 490 Q 250 320 340 245 Q 450 185 560 245 Q 650 320 630 490 Z"
            fill="#1e293b"
            stroke={INK}
            strokeWidth={5}
          />
          {/* Curved Demon Horns */}
          <path d="M 310 280 Q 210 210 190 120 Q 245 170 330 235 Z" fill="#1e293b" stroke={INK} strokeWidth={5} />
          <path d="M 590 280 Q 690 210 710 120 Q 655 170 570 235 Z" fill="#1e293b" stroke={INK} strokeWidth={5} />
          {/* Hollow Skull Eyes */}
          <ellipse cx={390} cy={340} rx={36} ry={26} fill="#090d16" />
          <ellipse cx={510} cy={340} rx={36} ry={26} fill="#090d16" />
        </g>

        {/* Distant ridge */}
        <path
          d="M 10 580 Q 170 430 330 510 Q 450 420 580 505 Q 740 425 890 580 Z"
          fill="#0f172a"
          stroke={INK}
          strokeWidth={5}
        />

        {/* Gothic Royal Capital */}
        <g fill="url(#bc-citadel)" stroke={INK} strokeWidth={5} strokeLinejoin="round">
          {/* Outer battlements */}
          <rect x={115} y={420} width={670} height={160} fill="#0b1120" />
          {/* Left spires */}
          <rect x={145} y={355} width={72} height={225} />
          <polygon points="135,355 181,225 227,355" fill="#273549" />
          <rect x={245} y={300} width={86} height={280} />
          <polygon points="236,300 288,155 340,300" fill="#273549" />

          {/* Grand Central Citadel */}
          <rect x={352} y={220} width={196} height={360} />
          <polygon points="340,220 450,45 560,220" fill="#334155" />
          {/* Buttresses */}
          <path d="M 352 340 L 312 450 L 352 450 Z" fill="#1e293b" />
          <path d="M 548 340 L 588 450 L 548 450 Z" fill="#1e293b" />
          {/* Spire crown */}
          <line x1={450} y1={45} x2={450} y2={8} stroke="#facc15" strokeWidth={6} />
          <circle cx={450} cy={12} r={10} fill="#facc15" stroke={INK} strokeWidth={3} />

          {/* Right spires */}
          <rect x={569} y={300} width={86} height={280} />
          <polygon points="560,300 612,155 664,300" fill="#273549" />
          <rect x={683} y={355} width={72} height={225} />
          <polygon points="673,355 719,225 765,355" fill="#273549" />

          {/* Grand Arch Gate */}
          <path d="M 412 580 L 412 465 Q 450 415 488 465 L 488 580 Z" fill="#020617" stroke="#facc15" strokeWidth={4} />
        </g>

        {/* Glowing arched windows */}
        {[
          [181, 395], [288, 345], [288, 410],
          [395, 280], [450, 260], [505, 280],
          [395, 355], [505, 355],
          [612, 345], [612, 410], [719, 395],
        ].map(([wx, wy], i) => (
          <path
            key={i}
            d={`M ${wx - 7} ${wy + 20} L ${wx - 7} ${wy + 5} Q ${wx} ${wy - 4} ${wx + 7} ${wy + 5} L ${wx + 7} ${wy + 20} Z`}
            fill="#fde047"
            opacity={0.72 + 0.28 * Math.sin(frame * 0.1 + i)}
          />
        ))}

        {/* Floating mana motes */}
        {Array.from({ length: 16 }, (_, i) => {
          const mx = 60 + random(`bc-mx-${i}`) * 780;
          const my = 90 + ((random(`bc-my-${i}`) * 420 - frame * (0.9 + (i % 3) * 0.45) + 420) % 420);
          return (
            <circle
              key={i}
              cx={mx}
              cy={my}
              r={3.5 + (i % 4)}
              fill={i % 2 === 0 ? '#60a5fa' : '#34d399'}
              opacity={0.8}
            />
          );
        })}
      </g>
    </Svg>
  );
};

/** Arcane Magic Circle rotating behind characters or spells. */
export const MagicCircle: React.FC<{
  x: number; y: number; size?: number; kind?: 'fire' | 'wind' | 'anti' | 'gold';
}> = ({ x, y, size = 460, kind = 'gold' }) => {
  const frame = useCurrentFrame();
  const palette = {
    fire: '#f97316',
    wind: '#34d399',
    anti: '#ef4444',
    gold: '#facc15',
  }[kind];
  const r = size * 0.46;

  return (
    <Svg>
      <g transform={`translate(${x} ${y})`}>
        <circle cx={0} cy={0} r={r * 1.05} fill={palette} opacity={0.08} />
        <g transform={`rotate(${frame * 1.3})`}>
          <circle cx={0} cy={0} r={r} fill="none" stroke={palette} strokeWidth={5} opacity={0.88} />
          <circle cx={0} cy={0} r={r * 0.86} fill="none" stroke={palette} strokeWidth={3} strokeDasharray="14 9" opacity={0.85} />
          <polygon
            points={`0,${-r * 0.92} ${r * 0.8},${r * 0.46} ${-r * 0.8},${r * 0.46}`}
            fill="none"
            stroke={palette}
            strokeWidth={4}
            opacity={0.78}
          />
          <polygon
            points={`0,${r * 0.92} ${r * 0.8},${-r * 0.46} ${-r * 0.8},${-r * 0.46}`}
            fill="none"
            stroke={palette}
            strokeWidth={4}
            opacity={0.78}
          />
        </g>
        <g transform={`rotate(${-frame * 1.8})`}>
          <rect x={-r * 0.36} y={-r * 0.36} width={r * 0.72} height={r * 0.72} fill="none" stroke={palette} strokeWidth={3.5} opacity={0.7} />
          <circle cx={0} cy={0} r={r * 0.22} fill="none" stroke={palette} strokeWidth={4} />
        </g>
      </g>
    </Svg>
  );
};

/** Grimoire: 3-leaf, 4-leaf (gold), or 5-leaf (black/red Anti-Magic) spellbook with ornate filigree. */
export const Grimoire: React.FC<{
  x: number; y: number; size?: number; leaves?: 3 | 4 | 5; scale?: number; tilt?: number;
}> = ({ x, y, size = 340, leaves = 5, scale = 1, tilt = -6 }) => {
  if (scale <= 0.01) return null;
  const isFive = leaves === 5;
  const isFour = leaves === 4;
  const coverTop = isFive ? '#27272a' : isFour ? '#1e40af' : '#1f2937';
  const coverBot = isFive ? '#09090b' : isFour ? '#172554' : '#0f172a';
  const trim = isFive ? '#ef4444' : isFour ? '#facc15' : '#60a5fa';
  const leafColor = isFive ? '#ef4444' : isFour ? '#facc15' : '#34d399';
  const gradId = `bc-book-${leaves}`;

  return (
    <Svg>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={coverTop} />
          <stop offset="100%" stopColor={coverBot} />
        </linearGradient>
      </defs>
      <g transform={`${place(x, y, size * scale, 400, 320)} rotate(${tilt} 160 200)`}>
        {/* Drop shadow */}
        <rect x={54} y={52} width={226} height={310} rx={16} fill="#000000" opacity={0.35} />
        {/* Pages thickness */}
        <rect x={54} y={44} width={226} height={310} rx={14} fill={PAPER} stroke={INK} strokeWidth={6} />
        <line x1={270} y1={56} x2={270} y2={342} stroke="#cbd5e1" strokeWidth={3} />
        {/* Front Cover */}
        <rect x={38} y={36} width={226} height={316} rx={14} fill={`url(#${gradId})`} stroke={INK} strokeWidth={7} />
        {/* Spine */}
        <rect x={38} y={36} width={32} height={316} rx={6} fill="#09090b" stroke={INK} strokeWidth={5} />
        {[90, 194, 298].map((ry) => (
          <rect key={ry} x={36} y={ry} width={36} height={14} rx={3} fill={trim} stroke={INK} strokeWidth={3} />
        ))}
        {/* Ornate Inner Frame & Corner Brackets */}
        <rect x={82} y={58} width={162} height={272} rx={8} fill="none" stroke={trim} strokeWidth={4} />
        <circle cx={163} cy={194} r={66} fill="none" stroke={trim} strokeWidth={3} strokeDasharray="8 6" opacity={0.75} />

        {/* Clover Emblem */}
        <g transform="translate(163 194)" fill={leafColor} stroke={INK} strokeWidth={4}>
          <path d="M 0 -10 C -28 -62 28 -62 0 -10 Z" />
          <path d="M -10 0 C -62 -28 -62 28 -10 0 Z" />
          <path d="M 10 0 C 62 -28 62 28 10 0 Z" />
          {(isFour || isFive) && <path d="M 0 10 C -28 62 28 62 0 10 Z" />}
          {isFive && (
            <path d="M 12 12 C 52 38 24 70 0 22 Z" fill={MANGA_SPOT} stroke={INK} strokeWidth={4} />
          )}
          <circle cx={0} cy={0} r={8} fill={trim} />
        </g>
      </g>
    </Svg>
  );
};

/** Magic Knights Crest: crossed beveled swords behind a Golden Clover shield. */
export const MagicKnightsCrest: React.FC<{ x: number; y: number; size?: number; scale?: number }> = ({
  x, y, size = 440, scale = 1,
}) => {
  if (scale <= 0.01) return null;
  return (
    <Svg>
      <defs>
        <linearGradient id="bc-shield" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#090d16" />
        </linearGradient>
      </defs>
      <g transform={place(x, y, size * scale, 500, 500)}>
        {/* Crossed Swords */}
        {[-38, 38].map((ang, i) => (
          <g key={i} transform={`rotate(${ang} 250 250)`}>
            <polygon points="237,32 250,8 263,32 263,372 237,372" fill="#f1f5f9" stroke={INK} strokeWidth={6} />
            <line x1={250} y1={14} x2={250} y2={368} stroke="#94a3b8" strokeWidth={4} />
            <rect x={198} y={366} width={104} height={20} rx={6} fill="#facc15" stroke={INK} strokeWidth={5} />
            <rect x={240} y={386} width={20} height={62} rx={5} fill="#78350f" stroke={INK} strokeWidth={5} />
            <circle cx={250} cy={458} r={14} fill="#facc15" stroke={INK} strokeWidth={5} />
          </g>
        ))}

        {/* Shield */}
        <path
          d="M 136 116 L 364 116 L 364 260 Q 364 370 250 422 Q 136 370 136 260 Z"
          fill="#facc15"
          stroke={INK}
          strokeWidth={8}
        />
        <path
          d="M 156 136 L 344 136 L 344 256 Q 344 348 250 395 Q 156 348 156 256 Z"
          fill="url(#bc-shield)"
          stroke={INK}
          strokeWidth={5}
        />
        {/* Golden Clover */}
        <g transform="translate(250 252) scale(1.3)" fill="#facc15" stroke={INK} strokeWidth={4}>
          <path d="M 0 -8 C -28 -54 28 -54 0 -8 Z" />
          <path d="M -8 0 C -54 -28 -54 28 -8 0 Z" />
          <path d="M 8 0 C 54 -28 54 28 8 0 Z" />
          <path d="M -4 8 L 4 8 L 7 42 L -7 42 Z" />
        </g>
      </g>
    </Svg>
  );
};

/** Wizard King: cel-shaded regal silhouette with star-clover crown, gold pauldrons, and glowing eyes. */
export const WizardKing: React.FC<{ x: number; y: number; size?: number; scale?: number }> = ({
  x, y, size = 680, scale = 1,
}) => {
  if (scale <= 0.01) return null;
  return (
    <Svg>
      <defs>
        <radialGradient id="bc-wk-aura" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#fde047" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#facc15" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={place(x, y, size * scale, 700, 600)}>
        <circle cx={300} cy={300} r={270} fill="url(#bc-wk-aura)" />
        {/* Flowing Royal Cape */}
        <path
          d="M 185 268 L 70 660 L 530 660 L 415 268 Z"
          fill="#0f172a"
          stroke={INK}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        {/* Cape folds */}
        <path d="M 215 320 L 165 655 M 385 320 L 435 655" stroke="#1e293b" strokeWidth={8} />
        {/* Gold Mantle & Pauldrons */}
        <path
          d="M 155 280 Q 300 340 445 280 L 465 345 Q 300 405 135 345 Z"
          fill="#facc15"
          stroke={INK}
          strokeWidth={7}
        />
        {/* Neck & Jawline */}
        <rect x={266} y={245} width={68} height={55} fill="#090d16" stroke={INK} strokeWidth={5} />
        <path
          d="M 225 170 Q 220 260 300 282 Q 380 260 375 170 Q 370 115 300 115 Q 230 115 225 170 Z"
          fill="#090d16"
          stroke={INK}
          strokeWidth={7}
        />
        {/* Glowing Wizard King Eyes */}
        <path d="M 254 196 Q 272 186 288 198 Q 272 208 254 196 Z" fill="#fde047" />
        <path d="M 346 196 Q 328 186 312 198 Q 328 208 346 196 Z" fill="#fde047" />
        {/* Ornate Crown */}
        <polygon
          points="226,142 242,68 276,112 300,36 324,112 358,68 374,142"
          fill="#facc15"
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <circle cx={300} cy={104} r={13} fill="#60a5fa" stroke={INK} strokeWidth={4} />
        <circle cx={300} cy={100} r={4} fill="#ffffff" />
      </g>
    </Svg>
  );
};

const AstaEye: React.FC<{ cx: number; flip?: boolean; antiMagic: boolean }> = ({ cx, flip, antiMagic }) => {
  const cy = 224;
  const s = flip ? -1 : 1;
  const iris = antiMagic ? '#ef4444' : '#22c55e';
  const irisDark = antiMagic ? '#7f1d1d' : '#14532d';
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s} 1)`}>
      <path d="M -30 4 Q -4 -22 30 -3 Q 4 18 -30 4 Z" fill="#ffffff" stroke={INK} strokeWidth={4} />
      <clipPath id={`asta-eye-${cx}`}>
        <path d="M -30 4 Q -4 -22 30 -3 Q 4 18 -30 4 Z" />
      </clipPath>
      <g clipPath={`url(#asta-eye-${cx})`}>
        <circle cx={0} cy={0} r={14} fill={iris} stroke={irisDark} strokeWidth={3} />
        <circle cx={0} cy={0} r={5.5} fill="#09090b" />
        <circle cx={-5} cy={-5} r={4} fill="#ffffff" />
        <circle cx={5} cy={4} r={2} fill="#ffffff" opacity={0.85} />
      </g>
      {/* Fierce upper lash & brow */}
      <path d="M -32 3 Q -4 -24 32 -5" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d="M -28 -14 L 28 -4" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

/** Asta: cel-shaded anime proportions, spiky ash-blonde hair, Black Bulls headband & cloak,
 *  optional Demon-Slayer Sword (`sword`) and Black Asta Anti-Magic wing/aura (`antiMagic`). */
export const Asta: React.FC<{
  x: number; y: number; size?: number; scale?: number;
  sword?: boolean; antiMagic?: boolean; grit?: boolean;
}> = ({
  x, y, size = 700, scale = 1, sword = false, antiMagic = false, grit = true,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;
  const SKIN = '#f6dfca';
  const SKIN_SHADE = '#debba0';
  const HAIR = antiMagic ? '#27272a' : '#dddad0';
  const HAIR_SHADE = antiMagic ? '#09090b' : '#b2aea2';
  const pulse = 1 + Math.sin(frame * 0.25) * 0.04;

  return (
    <Svg>
      <g transform={place(x, y, size * scale, 700, 600)}>
        {/* Black Asta Anti-Magic Aura & Wing */}
        {antiMagic && (
          <g transform={`scale(${pulse})`} style={{ transformOrigin: '300px 360px' }}>
            <path
              d="M 255 340 C 125 215 55 125 35 230 C 78 272 105 330 52 385 C 125 395 190 378 255 405 Z"
              fill="#09090b"
              stroke="#ef4444"
              strokeWidth={6}
              strokeLinejoin="round"
            />
            <path d="M 105 240 L 195 315 M 90 315 L 185 355" stroke="#ef4444" strokeWidth={4} opacity={0.8} />
            <circle cx={300} cy={350} r={225} fill="none" stroke="#ef4444" strokeWidth={5} strokeDasharray="22 14" opacity={0.75} />
          </g>
        )}

        {/* Demon-Slayer Sword */}
        {sword && (
          <g transform="rotate(28 380 420)">
            <path
              d="M 348 45 L 385 6 L 422 45 L 422 422 L 348 422 Z"
              fill="#18181b"
              stroke={antiMagic ? '#ef4444' : INK}
              strokeWidth={7}
              strokeLinejoin="round"
            />
            {/* Fuller groove & edge bevel */}
            <line x1={385} y1={28} x2={385} y2={410} stroke="#3f3f46" strokeWidth={7} />
            {antiMagic && (
              <path d="M 355 50 L 385 18 L 415 50 L 415 416 L 355 416 Z" fill="none" stroke="#ef4444" strokeWidth={4} />
            )}
            <rect x={318} y={422} width={134} height={24} rx={6} fill="#27272a" stroke={INK} strokeWidth={6} />
            <rect x={372} y={446} width={26} height={95} rx={6} fill="#52525b" stroke={INK} strokeWidth={6} />
          </g>
        )}

        {/* Black Bulls Cloak & Shoulders */}
        <path
          d="M 145 650 Q 155 375 215 335 L 385 335 Q 445 375 455 650 Z"
          fill="#18181b"
          stroke={INK}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        {/* High Collar & Gold Trim */}
        <path
          d="M 190 330 L 165 445 Q 300 475 435 445 L 410 330 Q 300 365 190 330 Z"
          fill="#1f1f24"
          stroke="#facc15"
          strokeWidth={6}
        />
        {/* Red Undershirt */}
        <polygon points="245,335 300,405 355,335" fill="#dc2626" stroke={INK} strokeWidth={5} />

        {/* Neck & Chin Shadow */}
        <rect x={268} y={268} width={64} height={72} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />

        {/* Ears */}
        <ellipse cx={210} cy={228} rx={15} ry={24} fill={SKIN} stroke={INK} strokeWidth={5} />
        <ellipse cx={390} cy={228} rx={15} ry={24} fill={SKIN} stroke={INK} strokeWidth={5} />

        {/* Face */}
        <path
          d="M 212 175 Q 210 265 268 292 Q 300 306 332 292 Q 390 265 388 175 Q 385 110 300 110 Q 215 110 212 175 Z"
          fill={SKIN}
          stroke={INK}
          strokeWidth={6}
        />

        {/* Eyes */}
        <AstaEye cx={256} antiMagic={antiMagic} />
        <AstaEye cx={344} flip antiMagic={antiMagic} />

        {/* Nose & Mouth */}
        <path d="M 297 238 L 293 250 L 303 252" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        {grit ? (
          <path d="M 272 266 Q 300 258 328 266 L 324 282 Q 300 288 276 282 Z" fill="#ffffff" stroke={INK} strokeWidth={4} />
        ) : (
          <path d="M 282 272 Q 300 280 318 272" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
        )}

        {/* Back/Side Hair Shadow */}
        <path
          d="M 205 182 L 168 135 L 218 128 L 195 72 L 252 100 L 288 32 L 318 96 L 372 48 L 366 110 L 424 92 L 388 148 L 428 170 L 385 192 Q 300 148 205 182 Z"
          fill={HAIR_SHADE}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        {/* Front Hair Locks */}
        <path
          d="M 215 162 L 240 198 L 258 164 L 292 204 L 315 164 L 348 198 L 372 162 Q 300 132 215 162 Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />

        {/* Black Headband + Metallic Plate + Red Star */}
        <rect x={208} y={132} width={184} height={36} rx={8} fill="#09090b" stroke={INK} strokeWidth={6} />
        <rect x={282} y={135} width={36} height={30} rx={5} fill="#27272a" stroke="#52525b" strokeWidth={2} />
        <polygon
          points="300,139 305,149 316,149 307,156 310,166 300,160 290,166 293,156 284,149 295,149"
          fill="#ef4444"
        />
      </g>
    </Svg>
  );
};

/** One of Asta's 3 Anti-Magic Swords: 'slayer', 'dweller', or 'destroyer'. */
export const AntiMagicSword: React.FC<{
  kind: 'slayer' | 'dweller' | 'destroyer';
  x: number; y: number; size?: number; scale?: number; angle?: number; glow?: number;
}> = ({ kind, x, y, size = 560, scale = 1, angle = 0, glow = 0.8 }) => {
  if (scale <= 0.01) return null;
  const accent = kind === 'dweller' ? '#a855f7' : '#ef4444';
  return (
    <Svg>
      <g transform={`${place(x, y, size * scale, 600, 260)} rotate(${angle} 130 300)`}>
        {/* Anti-Magic edge aura */}
        {glow > 0 && (
          <ellipse cx={130} cy={230} rx={72} ry={210} fill={accent} opacity={0.14 * glow} />
        )}

        {kind === 'slayer' && (
          <>
            {/* Massive Demon-Slayer Broadsword */}
            <path
              d="M 88 70 L 130 16 L 172 70 L 172 425 L 88 425 Z"
              fill="#18181b"
              stroke={INK}
              strokeWidth={7}
              strokeLinejoin="round"
            />
            <line x1={130} y1={42} x2={130} y2={412} stroke="#3f3f46" strokeWidth={8} />
            <path d="M 96 76 L 130 28 L 164 76 L 164 417 L 96 417 Z" fill="none" stroke="#ef4444" strokeWidth={4} opacity={glow} />
            <rect x={60} y={425} width={140} height={24} rx={6} fill="#27272a" stroke={INK} strokeWidth={6} />
            <rect x={116} y={449} width={28} height={105} rx={6} fill="#52525b" stroke={INK} strokeWidth={6} />
            <circle cx={130} cy={565} r={18} fill="#27272a" stroke={INK} strokeWidth={6} />
          </>
        )}

        {kind === 'dweller' && (
          <>
            {/* Sleek Demon-Dweller Sword with glowing magic-absorbing fuller */}
            <path
              d="M 106 72 L 130 12 L 154 72 L 150 425 L 110 425 Z"
              fill="#1f1f26"
              stroke={INK}
              strokeWidth={7}
              strokeLinejoin="round"
            />
            <line x1={130} y1={48} x2={130} y2={410} stroke="#a855f7" strokeWidth={7} opacity={0.9} />
            <circle cx={130} cy={385} r={13} fill="#c084fc" stroke={INK} strokeWidth={4} />
            <path d="M 74 422 Q 130 444 186 422 L 180 444 Q 130 462 80 444 Z" fill="#27272a" stroke={INK} strokeWidth={6} />
            <rect x={119} y={448} width={22} height={98} rx={5} fill="#3f3f46" stroke={INK} strokeWidth={6} />
            <polygon points="116,546 144,546 130,574" fill="#a855f7" stroke={INK} strokeWidth={5} />
          </>
        )}

        {kind === 'destroyer' && (
          <>
            {/* Demon-Destroyer Sword with notched crescent tip & Causality Break core */}
            <path
              d="M 98 85 L 112 20 L 130 56 L 148 20 L 162 85 L 158 425 L 102 425 Z"
              fill="#111116"
              stroke={INK}
              strokeWidth={7}
              strokeLinejoin="round"
            />
            <path d="M 108 92 L 117 42 L 130 68 L 143 42 L 152 92 L 148 416 L 112 416 Z" fill="none" stroke="#ef4444" strokeWidth={4} opacity={glow} />
            <circle cx={130} cy={360} r={16} fill="#09090b" stroke="#ef4444" strokeWidth={5} />
            <rect x={76} y={425} width={108} height={22} rx={6} fill="#18181b" stroke="#ef4444" strokeWidth={5} />
            <rect x={118} y={447} width={24} height={96} rx={6} fill="#27272a" stroke={INK} strokeWidth={6} />
            <circle cx={130} cy={556} r={16} fill="#ef4444" stroke={INK} strokeWidth={5} />
          </>
        )}
      </g>
    </Svg>
  );
};

/** Enemy Magic Blast or Anti-Magic Slash Wave. */
export const AntiMagicSlash: React.FC<{
  x: number; y: number; size?: number; color?: string; flip?: boolean; progress?: number;
}> = ({ x, y, size = 500, color = '#ef4444', flip = false, progress = 1 }) => {
  if (progress <= 0.01) return null;
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * progress} ${progress})`}>
        <path
          d={`M ${-size * 0.45} ${-size * 0.25} Q ${size * 0.15} 0 ${-size * 0.45} ${size * 0.25} Q ${size * 0.45} 0 ${-size * 0.45} ${-size * 0.25} Z`}
          fill={color}
          stroke={INK}
          strokeWidth={6}
          opacity={0.9}
        />
        <path
          d={`M ${-size * 0.3} ${-size * 0.15} Q ${size * 0.1} 0 ${-size * 0.3} ${size * 0.15}`}
          fill="none"
          stroke="#ffffff"
          strokeWidth={5}
          strokeLinecap="round"
        />
      </g>
    </Svg>
  );
};

