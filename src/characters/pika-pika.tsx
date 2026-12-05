import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';

// ============================================================================
// ADMIRAL BORSALINO (KIZARU) & PIKA PIKA NO MI VISUAL LIBRARY
// Episode 07 — One Piece Devil Fruits Explained
// ============================================================================

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

const place = (x: number, y: number, size: number, box = 700, w = 600, flip = false) => {
  const s = size / box;
  return `translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(${-w / 2} ${-box / 2})`;
};

// Light & Kizaru Palette
const LIGHT_CORE = '#ffffff';
const LIGHT_PALE = '#fffbe0';
const LIGHT_GOLD = '#ffe14d';
const LIGHT_AMBER = '#ffb703';
const LIGHT_DEEP = '#d98600';
const SKIN = '#e0b899';
const SKIN_SHADE = '#b88b6d';
const HAIR_BLACK = '#15161e';
const SUIT_YELLOW = '#eab308';
const SUIT_SHADE = '#b8860b';
const SUIT_STRIPE = '#8c6208';
const SHIRT_DARK = '#1e3a2f';
const TIE_GOLD = '#d97706';
const COAT_WHITE = '#f4f6fa';
const COAT_SHADE = '#cdd5e2';
const COAT_DEEP = '#94a3b8';
const GLASSES_AMBER = '#f59e0b';
const HAKI_DARK = '#16131f';
const HAKI_CRIMSON = '#d6262f';
const HAKI_PURPLE = '#7c3aed';

/** Crisp 4-point star glint for clean photonic light effects */
const StarGlint: React.FC<{
  x: number;
  y: number;
  r?: number;
  rotate?: number;
  color?: string;
  opacity?: number;
}> = ({ x, y, r = 40, rotate = 0, color = LIGHT_CORE, opacity = 1 }) => {
  const inner = r * 0.18;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`} opacity={opacity}>
      <path
        d={`M 0 ${-r} L ${inner} ${-inner} L ${r} 0 L ${inner} ${inner} L 0 ${r} L ${-inner} ${inner} L ${-r} 0 L ${-inner} ${-inner} Z`}
        fill={color}
      />
    </g>
  );
};

export interface PikaPikaFruitProps {
  x: number;
  y: number;
  size?: number;
  glow?: number;
  rotate?: number;
  levitate?: boolean;
  scale?: number;
  opacity?: number;
}

/** Pika Pika no Mi (Glint-Glint Fruit):
 *  - Luminous faceted golden-amber pear-star silhouette
 *  - Etched golden Karakusa spirals with white-hot core highlights
 *  - Curled green Devil Fruit stem with T-shaped spiral tip
 *  - Orbiting 4-point photonic star glints and clean prism halo rings
 */
export const PikaPikaFruit: React.FC<PikaPikaFruitProps> = ({
  x,
  y,
  size = 500,
  glow = 1,
  rotate = 0,
  levitate = true,
  scale = 1,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;

  const floatY = levitate ? Math.sin(frame / 8) * 8 : 0;
  const pulse = Math.sin(frame / 4) * 0.08 + 0.92;
  const s = (size / 450) * scale;

  return (
    <Svg opacity={opacity}>
      <g transform={`translate(${x} ${y + floatY}) rotate(${rotate}) scale(${s})`}>
        {glow > 0.01 && (
          <g opacity={glow}>
            <circle cx={0} cy={18} r={245 * pulse} fill={LIGHT_GOLD} opacity={0.22} />
            <circle cx={0} cy={18} r={175 * pulse} fill={LIGHT_CORE} opacity={0.18} />
            <circle cx={0} cy={18} r={218 * pulse} fill="none" stroke={LIGHT_GOLD} strokeWidth={7} strokeDasharray="34 14" opacity={0.85} />
            <circle cx={0} cy={18} r={260 * (1.06 - pulse * 0.08)} fill="none" stroke={LIGHT_CORE} strokeWidth={4} strokeDasharray="16 22" opacity={0.65} />

            {/* Clean radial light rays */}
            {Array.from({ length: 8 }, (_, i) => {
              const ang = (frame * 1.4 + i * 45) * (Math.PI / 180);
              const x1 = Math.cos(ang) * 185;
              const y1 = 18 + Math.sin(ang) * 185;
              const x2 = Math.cos(ang) * (250 + (i % 2) * 35);
              const y2 = 18 + Math.sin(ang) * (250 + (i % 2) * 35);
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={i % 2 === 0 ? LIGHT_CORE : LIGHT_GOLD}
                  strokeWidth={i % 2 === 0 ? 5 : 3}
                  strokeLinecap="round"
                  opacity={0.75}
                />
              );
            })}

            {/* Orbiting 4-point star sparkles */}
            {Array.from({ length: 6 }, (_, i) => {
              const ang = (frame * 2.2 + i * 60) * (Math.PI / 180);
              const dist = 205 + (i % 2) * 32;
              return (
                <StarGlint
                  key={i}
                  x={Math.cos(ang) * dist}
                  y={18 + Math.sin(ang) * dist}
                  r={18 + (i % 3) * 7}
                  rotate={frame * 2 + i * 25}
                  color={i % 2 === 0 ? LIGHT_CORE : LIGHT_GOLD}
                  opacity={0.9}
                />
              );
            })}
          </g>
        )}

        {/* Curled Green Devil Fruit Stem */}
        <path
          d="M -6 -134 C -10 -195 28 -225 58 -198 C 76 -180 54 -150 32 -164 C 20 -172 34 -192 44 -182"
          fill="none"
          stroke={INK}
          strokeWidth={20}
          strokeLinecap="round"
        />
        <path
          d="M -6 -134 C -10 -195 28 -225 58 -198 C 76 -180 54 -150 32 -164 C 20 -172 34 -192 44 -182"
          fill="none"
          stroke="#27ae60"
          strokeWidth={11}
          strokeLinecap="round"
        />

        {/* Faceted Pear-Star Fruit Body */}
        <path
          d="M 0 -142 C 62 -142 126 -102 146 -36 C 170 36 146 122 86 162 C 36 186 -36 186 -86 162 C -146 122 -170 36 -146 -36 C -126 -102 -62 -142 0 -142 Z"
          fill={LIGHT_AMBER}
          stroke={INK}
          strokeWidth={10}
        />
        {/* Upper-left radiant highlight */}
        <path
          d="M -18 -136 C 42 -136 104 -98 128 -36 C 148 26 130 104 78 144 C 44 166 4 170 -26 166 C 36 132 70 58 60 -24 C 52 -82 22 -118 -18 -136 Z"
          fill={LIGHT_GOLD}
        />
        {/* Crystalline Prism Facets */}
        <polygon points="0,-132 58,-68 0,4 -58,-68" fill={LIGHT_PALE} opacity={0.55} />
        <polygon points="-124,-12 -58,-68 0,4 -82,78" fill={LIGHT_CORE} opacity={0.32} />
        <polygon points="124,-12 58,-68 0,4 82,78" fill={LIGHT_DEEP} opacity={0.35} />
        <ellipse cx={-66} cy={-48} rx={30} ry={52} transform="rotate(-24 -66 -48)" fill={LIGHT_CORE} opacity={0.62} />

        {/* Luminous Karakusa Spirals */}
        {[
          { cx: -62, cy: -34, r: 42 },
          { cx: 64, cy: -34, r: 42 },
          { cx: 0, cy: 22, r: 48 },
          { cx: -64, cy: 84, r: 40 },
          { cx: 64, cy: 84, r: 40 },
        ].map((sw, idx) => (
          <g key={idx} transform={`translate(${sw.cx} ${sw.cy})`}>
            <path
              d={`M ${-sw.r * 0.45} ${-sw.r * 0.12} C ${-sw.r * 0.45} ${-sw.r * 0.55}, ${sw.r * 0.45} ${-sw.r * 0.55}, ${sw.r * 0.45} 0 C ${sw.r * 0.45} ${sw.r * 0.42}, ${-sw.r * 0.25} ${sw.r * 0.42}, ${-sw.r * 0.25} ${sw.r * 0.08}`}
              fill="none"
              stroke={INK}
              strokeWidth={10}
              strokeLinecap="round"
            />
            <path
              d={`M ${-sw.r * 0.45} ${-sw.r * 0.12} C ${-sw.r * 0.45} ${-sw.r * 0.55}, ${sw.r * 0.45} ${-sw.r * 0.55}, ${sw.r * 0.45} 0 C ${sw.r * 0.45} ${sw.r * 0.42}, ${-sw.r * 0.25} ${sw.r * 0.42}, ${-sw.r * 0.25} ${sw.r * 0.08}`}
              fill="none"
              stroke={LIGHT_CORE}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
          </g>
        ))}

        <StarGlint x={-70} y={-88} r={28} rotate={frame * 2} color={LIGHT_CORE} />
      </g>
    </Svg>
  );
};

export interface KizaruProps {
  x?: number;
  y?: number;
  size?: number;
  pose?: 'stand' | 'kick' | 'finger-laser' | 'sword';
  lightPower?: boolean;
  logiaDisperse?: number;
  scale?: number;
  flip?: boolean;
  opacity?: number;
}

/** Marine Admiral Borsalino (Kizaru):
 *  - Recognizable One Piece design: yellow pinstriped suit, dark-green shirt & gold tie,
 *    amber-tinted sunglasses with crisp lens glare, curly black hair, thin goatee/stubble, cool calm smirk
 *  - White Marine Admiral Justice coat draped over shoulders with gold epaulets
 *  - Pose variants: stand, light-speed kick, finger laser charge, and Ama no Murakumo light sword
 *  - Logia disperse effect: breaks silhouette into streaking golden photon shards
 */
export const Kizaru: React.FC<KizaruProps> = ({
  x = 540,
  y = 1040,
  size = 760,
  pose = 'stand',
  lightPower = true,
  logiaDisperse = 0,
  scale = 1,
  flip = false,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;

  const disp = c01(logiaDisperse);
  const floatY = Math.sin(frame / 9) * 3;
  const coatWave = Math.sin(frame / 5.5) * 8;
  const pulse = Math.sin(frame / 3) * 0.1 + 0.9;

  return (
    <Svg opacity={opacity}>
      <g transform={place(x, y + floatY, size * scale, 700, 600, flip)}>
        {/* Ambient Photon Aura */}
        {(lightPower || disp > 0.05) && (
          <g opacity={0.85}>
            <circle cx={300} cy={340} r={245 * pulse} fill={LIGHT_GOLD} opacity={0.14} />
            {Array.from({ length: 6 }, (_, i) => {
              const ang = -60 + i * 24;
              const rx = 300 + Math.sin((ang * Math.PI) / 180) * 210;
              const ry = 220 + (i % 3) * 95 - ((frame * 4 + i * 22) % 45);
              return <StarGlint key={i} x={rx} y={ry} r={16 + (i % 3) * 8} rotate={frame * 3 + i * 20} color={i % 2 === 0 ? LIGHT_CORE : LIGHT_GOLD} opacity={0.8} />;
            })}
          </g>
        )}

        {/* === LAYER 1: WHITE ADMIRAL JUSTICE COAT (BACK MANTLE) === */}
        <g opacity={1 - disp * 0.65}>
          <path
            d={`M 68 274 C 24 390 -6 545 ${18 + coatWave} 695 L 582 695 C 606 545 576 390 532 274 Q 420 242 300 242 Q 180 242 68 274 Z`}
            fill={COAT_DEEP}
            stroke={INK}
            strokeWidth={7}
          />
          <path
            d={`M 88 280 C 48 395 22 545 ${42 + coatWave * 0.7} 690 L 558 690 C 578 545 552 395 512 280 Q 410 250 300 250 Q 190 250 88 280 Z`}
            fill={COAT_WHITE}
            stroke={INK}
            strokeWidth={6}
          />
          {/* Standing Admiral Coat Collar */}
          <path
            d="M 190 254 L 164 176 Q 230 198 300 198 Q 370 198 436 176 L 410 254 Z"
            fill={COAT_SHADE}
            stroke={INK}
            strokeWidth={6}
          />
          {/* Gold-Fringed Admiral Epaulets */}
          <g>
            <ellipse cx={116} cy={278} rx={48} ry={22} transform="rotate(-14 116 278)" fill={LIGHT_AMBER} stroke={INK} strokeWidth={5} />
            <ellipse cx={484} cy={278} rx={48} ry={22} transform="rotate(14 484 278)" fill={LIGHT_AMBER} stroke={INK} strokeWidth={5} />
            {[-26, -12, 2, 16, 30].map((dx, i) => (
              <g key={i}>
                <line x1={116 + dx} y1={290} x2={112 + dx} y2={316} stroke={LIGHT_GOLD} strokeWidth={5} strokeLinecap="round" />
                <line x1={484 + dx} y1={290} x2={488 + dx} y2={316} stroke={LIGHT_GOLD} strokeWidth={5} strokeLinecap="round" />
              </g>
            ))}
          </g>
        </g>

        {/* === LAYER 2: YELLOW PINSTRIPED SUIT TORSO === */}
        <g opacity={1 - disp * 0.5}>
          <path
            d="M 176 310 C 164 410 174 560 192 678 L 408 678 C 426 560 436 410 424 310 C 384 282 346 272 300 272 C 254 272 216 282 176 310 Z"
            fill={SUIT_YELLOW}
            stroke={INK}
            strokeWidth={7}
          />
          {/* Vertical Pinstripes */}
          {[-96, -70, -44, 44, 70, 96].map((dx, i) => (
            <line
              key={i}
              x1={300 + dx}
              y1={304}
              x2={300 + dx * 0.9}
              y2={672}
              stroke={SUIT_STRIPE}
              strokeWidth={3.5}
              opacity={0.7}
            />
          ))}
          {/* Dark Green Shirt & Tie */}
          <path d="M 248 272 L 300 448 L 352 272 Z" fill={SHIRT_DARK} stroke={INK} strokeWidth={5} />
          <path d="M 290 296 L 310 296 L 316 408 L 300 440 L 284 408 Z" fill={TIE_GOLD} stroke={INK} strokeWidth={4} />
          {/* Suit Lapels */}
          <path d="M 248 272 L 210 340 L 236 355 L 222 390 L 300 452 Z" fill={SUIT_SHADE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 352 272 L 390 340 L 364 355 L 378 390 L 300 452 Z" fill={SUIT_SHADE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>

        {/* === LAYER 3: NECK, HEAD, CURLY HAIR & AMBER SUNGLASSES === */}
        <g opacity={1 - disp * 0.45}>
          {/* Neck */}
          <rect x={268} y={228} width={64} height={64} rx={14} fill={SKIN_SHADE} stroke={INK} strokeWidth={6} />
          {/* Curly Black Hair Back/Crown */}
          <path
            d="M 206 176 C 194 128 214 88 248 76 C 270 54 330 54 352 76 C 386 88 406 128 394 176 C 398 198 386 218 372 224 L 228 224 C 214 218 202 198 206 176 Z"
            fill={HAIR_BLACK}
            stroke={INK}
            strokeWidth={6}
          />
          {/* Sculpted Long Face */}
          <path
            d="M 224 142 C 220 202 234 258 300 272 C 366 258 380 202 376 142 C 372 106 340 94 300 94 C 260 94 228 106 224 142 Z"
            fill={SKIN}
            stroke={INK}
            strokeWidth={6}
          />
          {/* Curly Hair Bangs */}
          <path
            d="M 224 138 C 236 112 258 108 274 126 C 288 104 312 104 326 126 C 342 108 364 112 376 138 C 362 118 338 118 324 134 C 308 116 292 116 276 134 C 262 118 238 118 224 138 Z"
            fill={HAIR_BLACK}
            stroke={INK}
            strokeWidth={4}
          />
          {/* Subtle Cheek & Nose Shading */}
          <path d="M 250 184 L 244 218 M 350 184 L 356 218" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" />
          <path d="M 300 162 L 294 202 L 308 206" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />

          {/* Iconic Amber-Tinted Rectangular Sunglasses */}
          <g>
            <line x1={222} y1={154} x2={378} y2={154} stroke={INK} strokeWidth={6} />
            <rect x={236} y={142} width={54} height={32} rx={6} fill={GLASSES_AMBER} stroke={INK} strokeWidth={5} />
            <rect x={310} y={142} width={54} height={32} rx={6} fill={GLASSES_AMBER} stroke={INK} strokeWidth={5} />
            {/* Sharp White Glare on Lenses */}
            <polygon points="244,146 260,146 250,170 240,170" fill={LIGHT_CORE} opacity={0.85} />
            <polygon points="318,146 334,146 324,170 314,170" fill={LIGHT_CORE} opacity={0.85} />
            <StarGlint x={242} y={144} r={16} rotate={frame * 2} color={LIGHT_CORE} opacity={0.95} />
          </g>

          {/* Thin Neat Jawline Stubble & Cool Laid-Back Smirk */}
          <path
            d="M 254 246 Q 300 264 346 246"
            fill="none"
            stroke={HAIR_BLACK}
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.7}
          />
          <path
            d="M 278 226 Q 306 238 330 220"
            fill="none"
            stroke={INK}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        </g>

        {/* === LAYER 4: POSE-SPECIFIC ACTION ARMS / KICK / LIGHT WEAPONS === */}
        {pose === 'kick' && (
          <g>
            {/* High-speed golden photon kick sweeping diagonally across foreground */}
            <path
              d="M 260 540 L 110 400 L 145 355 L 315 475 Z"
              fill={SUIT_YELLOW}
              stroke={INK}
              strokeWidth={7}
              strokeLinejoin="round"
            />
            <path
              d="M 110 400 L 72 360 L 106 318 L 145 355 Z"
              fill={LIGHT_GOLD}
              stroke={INK}
              strokeWidth={6}
              strokeLinejoin="round"
            />
            {/* Blinding Light Charge on Kick Foot */}
            <circle cx={96} cy={352} r={86 * pulse} fill={LIGHT_GOLD} opacity={0.45} />
            <circle cx={96} cy={352} r={54 * pulse} fill={LIGHT_CORE} opacity={0.85} />
            <StarGlint x={96} y={352} r={130 * pulse} rotate={18 + frame * 3} color={LIGHT_CORE} />
            {/* Sweeping Speed-of-Light Trail */}
            <path
              d="M 96 352 Q 260 260 490 300"
              fill="none"
              stroke={LIGHT_GOLD}
              strokeWidth={14}
              strokeLinecap="round"
              opacity={0.85}
            />
            <path
              d="M 96 352 Q 260 276 490 310"
              fill="none"
              stroke={LIGHT_CORE}
              strokeWidth={6}
              strokeLinecap="round"
            />
          </g>
        )}

        {pose === 'finger-laser' && (
          <g>
            {/* Extended Right Arm & Pointing Index Finger */}
            <path
              d="M 382 332 L 495 360 L 485 408 L 368 386 Z"
              fill={SUIT_YELLOW}
              stroke={INK}
              strokeWidth={7}
              strokeLinejoin="round"
            />
            <circle cx={496} cy={382} r={22} fill={SKIN} stroke={INK} strokeWidth={5} />
            <line x1={512} y1={376} x2={548} y2={370} stroke={SKIN} strokeWidth={12} strokeLinecap="round" />
            <line x1={512} y1={376} x2={548} y2={370} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            {/* Concentrated Photon Sphere at Fingertip */}
            <circle cx={552} cy={368} r={58 * pulse} fill={LIGHT_GOLD} opacity={0.55} />
            <circle cx={552} cy={368} r={30 * pulse} fill={LIGHT_CORE} opacity={0.95} />
            <StarGlint x={552} y={368} r={92 * pulse} rotate={frame * 4} color={LIGHT_CORE} />
          </g>
        )}

        {pose === 'sword' && (
          <g>
            {/* Arm gripping Ama no Murakumo */}
            <path
              d="M 390 340 L 478 418 L 444 454 L 358 386 Z"
              fill={SUIT_YELLOW}
              stroke={INK}
              strokeWidth={7}
              strokeLinejoin="round"
            />
            <circle cx={466} cy={436} r={22} fill={SKIN} stroke={INK} strokeWidth={5} />
            {/* Ama no Murakumo — Glowing Golden Light Sword */}
            <g transform="translate(466 436) rotate(-38)">
              <rect x={-10} y={-20} width={20} height={80} rx={6} fill={LIGHT_AMBER} stroke={INK} strokeWidth={4} />
              <ellipse cx={0} cy={-24} rx={36} ry={12} fill={LIGHT_GOLD} stroke={INK} strokeWidth={4} />
              <polygon points="-18,-26 0,-390 18,-26" fill={LIGHT_GOLD} stroke={INK} strokeWidth={5} />
              <polygon points="-8,-34 0,-365 8,-34" fill={LIGHT_CORE} opacity={0.95} />
              <StarGlint x={0} y={-24} r={62 * pulse} rotate={frame * 3} color={LIGHT_CORE} />
            </g>
          </g>
        )}

        {/* === LAYER 5: LOGIA GOLDEN PARTICLE DISPERSION === */}
        {disp > 0.05 && (
          <g>
            {Array.from({ length: 24 }, (_, i) => {
              const px = 170 + ((i * 73) % 270) + disp * (i % 2 === 0 ? 110 : -110) * Math.sin(i + frame * 0.1);
              const py = 140 + ((i * 59) % 440) - disp * ((frame * 2.5 + i * 19) % 90);
              const r = (6 + (i % 4) * 4) * disp;
              return (
                <g key={i}>
                  <circle cx={px} cy={py} r={r} fill={i % 2 === 0 ? LIGHT_GOLD : LIGHT_CORE} opacity={0.9} />
                  {i % 3 === 0 && <StarGlint x={px} y={py} r={r * 2.2} rotate={frame * 4 + i * 15} color={LIGHT_CORE} opacity={0.85} />}
                </g>
              );
            })}
          </g>
        )}
      </g>
    </Svg>
  );
};

/** Scene 03 Visuals: Logia Light Transformation + Physical Strike Passing Through + Distant Laser Detonation */
export const LightTransformationShowcase: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);
  const strikeX = 140 + p * 520;
  const laserLen = Math.max(0, (p - 0.35) / 0.65);

  return (
    <Svg>
      {/* Distant Laser Beam & Explosion Dome (Upper Right Horizon) */}
      {laserLen > 0.02 && (
        <g>
          <line
            x1={600}
            y1={930}
            x2={600 + 340 * laserLen}
            y2={930 - 210 * laserLen}
            stroke={LIGHT_AMBER}
            strokeWidth={24}
            strokeLinecap="round"
            opacity={0.75}
          />
          <line
            x1={600}
            y1={930}
            x2={600 + 340 * laserLen}
            y2={930 - 210 * laserLen}
            stroke={LIGHT_CORE}
            strokeWidth={10}
            strokeLinecap="round"
          />
          {laserLen > 0.7 && (
            <g transform="translate(940 720)">
              <circle cx={0} cy={0} r={115 * laserLen} fill={LIGHT_GOLD} opacity={0.45} />
              <circle cx={0} cy={0} r={72 * laserLen} fill={LIGHT_CORE} opacity={0.92} />
              <StarGlint x={0} y={0} r={170 * laserLen} rotate={frame * 2} color={LIGHT_GOLD} />
            </g>
          )}
        </g>
      )}

      {/* Physical Fist/Strike Passing Harmlessly Through Light Body */}
      <g opacity={0.9}>
        <path
          d={`M ${strikeX - 240} 1020 L ${strikeX - 30} 1005 L ${strikeX - 30} 1065 L ${strikeX - 240} 1055 Z`}
          fill="#475569"
          stroke={INK}
          strokeWidth={6}
        />
        <path
          d={`M ${strikeX - 40} 988 C ${strikeX + 20} 985 ${strikeX + 25} 1085 ${strikeX - 40} 1082 Z`}
          fill="#64748b"
          stroke={INK}
          strokeWidth={6}
        />
        {/* Golden Photon Ripple Where Strike Passes Through */}
        <ellipse cx={540} cy={1035} rx={32} ry={95} fill="none" stroke={LIGHT_GOLD} strokeWidth={6} opacity={0.85} />
        <StarGlint x={540} y={1035} r={54} rotate={frame * 4} color={LIGHT_CORE} opacity={0.9} />
      </g>
    </Svg>
  );
};

/** Scene 04 Visuals: Yata no Kagami (Reflected Light Path Travel) */
export const YataNoKagamiPath: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);

  // Zigzag mirror bounce nodes
  const pts: [number, number][] = [
    [220, 1440],
    [840, 1180],
    [240, 940],
    [820, 760],
  ];

  const totalSegs = pts.length - 1;
  const segPos = p * totalSegs;
  const curIdx = Math.min(totalSegs - 1, Math.floor(segPos));
  const localT = segPos - curIdx;
  const curX = pts[curIdx][0] + (pts[curIdx + 1][0] - pts[curIdx][0]) * localT;
  const curY = pts[curIdx][1] + (pts[curIdx + 1][1] - pts[curIdx][1]) * localT;

  return (
    <Svg>
      {/* Reflective Mirror Nodes */}
      {pts.map(([px, py], i) => {
        const active = segPos >= i - 0.1;
        return (
          <g key={i} transform={`translate(${px} ${py})`} opacity={active ? 1 : 0.25}>
            <polygon
              points="0,-54 48,0 0,54 -48,0"
              fill={active ? LIGHT_PALE : '#334155'}
              stroke={INK}
              strokeWidth={6}
            />
            <polygon points="0,-34 30,0 0,34 -30,0" fill={LIGHT_GOLD} opacity={0.85} />
            {active && <StarGlint x={0} y={0} r={88} rotate={frame * 3 + i * 20} color={LIGHT_CORE} opacity={0.9} />}
          </g>
        );
      })}

      {/* Golden Laser Path Segments */}
      {pts.slice(0, -1).map(([x1, y1], i) => {
        const [x2, y2] = pts[i + 1];
        const segP = c01(segPos - i);
        if (segP <= 0) return null;
        const ex = x1 + (x2 - x1) * segP;
        const ey = y1 + (y2 - y1) * segP;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={LIGHT_AMBER} strokeWidth={28} strokeLinecap="round" opacity={0.65} />
            <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={LIGHT_GOLD} strokeWidth={16} strokeLinecap="round" />
            <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={LIGHT_CORE} strokeWidth={7} strokeLinecap="round" />
          </g>
        );
      })}

      {/* High-Speed Light Orb / Kizaru Streak */}
      <g transform={`translate(${curX} ${curY})`}>
        <circle cx={0} cy={0} r={54} fill={LIGHT_GOLD} opacity={0.5} />
        <circle cx={0} cy={0} r={28} fill={LIGHT_CORE} />
        <StarGlint x={0} y={0} r={115} rotate={frame * 6} color={LIGHT_CORE} />
      </g>
    </Svg>
  );
};

/** Scene 05 Visuals: Ama no Murakumo (Sword of Light Clash & Golden Slash Trail) */
export const AmaNoMurakumoClash: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);
  const pulse = Math.sin(frame / 2.5) * 0.1 + 0.9;

  return (
    <Svg>
      {/* Sweeping Golden Slash Arc */}
      <path
        d={`M 140 1280 Q 540 ${760 - 120 * p} 960 660`}
        fill="none"
        stroke={LIGHT_AMBER}
        strokeWidth={34 * p}
        strokeLinecap="round"
        opacity={0.55}
      />
      <path
        d={`M 140 1280 Q 540 ${760 - 120 * p} 960 660`}
        fill="none"
        stroke={LIGHT_CORE}
        strokeWidth={14 * p}
        strokeLinecap="round"
      />

      {/* Ama no Murakumo (Golden Light Blade) */}
      <g transform={`translate(360 1120) rotate(${-42 + p * 8})`}>
        <rect x={-14} y={-20} width={28} height={110} rx={8} fill={LIGHT_AMBER} stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={-26} rx={50} ry={16} fill={LIGHT_GOLD} stroke={INK} strokeWidth={5} />
        <polygon points="-24,-28 0,-560 24,-28" fill={LIGHT_GOLD} stroke={INK} strokeWidth={6} />
        <polygon points="-10,-42 0,-525 10,-42" fill={LIGHT_CORE} />
      </g>

      {/* Opposing Steel Blade */}
      <g transform={`translate(760 1090) rotate(${40 - p * 8})`}>
        <rect x={-12} y={-20} width={24} height={100} rx={6} fill="#1e293b" stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={-24} rx={44} ry={14} fill="#94a3b8" stroke={INK} strokeWidth={5} />
        <polygon points="-18,-26 0,-510 18,-26" fill="#cbd5e1" stroke={INK} strokeWidth={6} />
        <polygon points="-6,-36 0,-485 6,-36" fill="#f8fafc" />
      </g>

      {/* Blinding Clash Point & Sharp Sparks */}
      {p > 0.35 && (
        <g transform="translate(555 860)">
          <circle cx={0} cy={0} r={96 * pulse} fill={LIGHT_GOLD} opacity={0.45} />
          <StarGlint x={0} y={0} r={190 * pulse} rotate={frame * 4} color={LIGHT_CORE} />
          {Array.from({ length: 10 }, (_, i) => {
            const ang = (i * 36 + 15) * (Math.PI / 180);
            const r1 = 60;
            const r2 = 140 + (i % 3) * 50 * p;
            return (
              <line
                key={i}
                x1={Math.cos(ang) * r1}
                y1={Math.sin(ang) * r1}
                x2={Math.cos(ang) * r2}
                y2={Math.sin(ang) * r2}
                stroke={i % 2 === 0 ? LIGHT_CORE : LIGHT_GOLD}
                strokeWidth={7}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      )}
    </Svg>
  );
};

/** Scene 06 Visuals: Yasakani no Magatama (Sky Barrage of Light Projectiles) */
export const YasakaniBarrage: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);

  const bolts = [
    { sx: 480, sy: 850, ex: 160, ey: 1420, delay: 0.0 },
    { sx: 510, sy: 855, ex: 320, ey: 1480, delay: 0.08 },
    { sx: 540, sy: 860, ex: 480, ey: 1430, delay: 0.14 },
    { sx: 560, sy: 855, ex: 660, ey: 1490, delay: 0.05 },
    { sx: 590, sy: 850, ex: 840, ey: 1420, delay: 0.12 },
    { sx: 500, sy: 865, ex: 240, ey: 1310, delay: 0.2 },
    { sx: 550, sy: 865, ex: 560, ey: 1330, delay: 0.24 },
    { sx: 580, sy: 865, ex: 770, ey: 1300, delay: 0.18 },
    { sx: 525, sy: 870, ex: 400, ey: 1360, delay: 0.28 },
    { sx: 575, sy: 870, ex: 920, ey: 1340, delay: 0.22 },
  ];

  return (
    <Svg>
      {/* Floating Kizaru Crossed-Wrist Halo Above Battlefield */}
      <g transform="translate(540 810)">
        <circle cx={0} cy={0} r={145} fill={LIGHT_GOLD} opacity={0.32} />
        <circle cx={0} cy={0} r={88} fill={LIGHT_CORE} opacity={0.85} />
        <StarGlint x={0} y={0} r={210} rotate={frame * 3} color={LIGHT_GOLD} />
      </g>

      {/* Streaking Light Projectiles & Impact Explosions */}
      {bolts.map((b, i) => {
        const t = c01((p - b.delay) / 0.65);
        if (t <= 0) return null;
        const cx = b.sx + (b.ex - b.sx) * t;
        const cy = b.sy + (b.ey - b.sy) * t;
        const tx = b.sx + (b.ex - b.sx) * Math.max(0, t - 0.35);
        const ty = b.sy + (b.ey - b.sy) * Math.max(0, t - 0.35);
        const explode = t > 0.78 ? (t - 0.78) / 0.22 : 0;

        return (
          <g key={i}>
            <line x1={tx} y1={ty} x2={cx} y2={cy} stroke={LIGHT_AMBER} strokeWidth={18} strokeLinecap="round" opacity={0.78} />
            <line x1={tx} y1={ty} x2={cx} y2={cy} stroke={LIGHT_CORE} strokeWidth={8} strokeLinecap="round" />
            <circle cx={cx} cy={cy} r={14} fill={LIGHT_CORE} stroke={LIGHT_GOLD} strokeWidth={4} />
            {explode > 0 && (
              <g transform={`translate(${b.ex} ${b.ey})`}>
                <circle cx={0} cy={0} r={95 * explode} fill={LIGHT_AMBER} opacity={0.55 * (1.1 - explode * 0.3)} />
                <circle cx={0} cy={0} r={58 * explode} fill={LIGHT_CORE} opacity={0.9} />
                <StarGlint x={0} y={0} r={130 * explode} rotate={i * 22} color={LIGHT_GOLD} />
              </g>
            )}
          </g>
        );
      })}
    </Svg>
  );
};

/** Scene 07 Visuals: Haki Intercepts Light (Dark Haki-Coated Blade vs Golden Light) */
export const HakiLightIntercept: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);
  const clashScale = Math.min(1, p * 1.4);

  return (
    <Svg>
      {/* Left Side: Incoming Golden Light Kick/Beam */}
      <g>
        <line x1={80} y1={1180} x2={525} y2={950} stroke={LIGHT_AMBER} strokeWidth={48} strokeLinecap="round" opacity={0.55} />
        <line x1={80} y1={1180} x2={525} y2={950} stroke={LIGHT_GOLD} strokeWidth={26} strokeLinecap="round" />
        <line x1={80} y1={1180} x2={525} y2={950} stroke={LIGHT_CORE} strokeWidth={10} strokeLinecap="round" />
      </g>

      {/* Right Side: Dark Haki-Coated Sword Slash Intercepting */}
      <g transform={`translate(560 950) rotate(${-32 + (1 - p) * 18})`}>
        {/* Haki Aura */}
        <polygon points="-28,280 0,-390 28,280" fill={HAKI_PURPLE} opacity={0.42} />
        {/* Black Blade (Armament Haki) */}
        <polygon points="-18,260 0,-360 18,260" fill={HAKI_DARK} stroke={HAKI_CRIMSON} strokeWidth={6} />
        <polygon points="-5,230 0,-330 5,230" fill="#475569" opacity={0.7} />
        {/* Haki Lightning Arcs */}
        {[-1, 1].map((side) => (
          <path
            key={side}
            d={`M ${side * 16} 180 L ${side * 58} 80 L ${side * 22} 0 L ${side * 66} -120 L ${side * 14} -240`}
            fill="none"
            stroke={HAKI_CRIMSON}
            strokeWidth={7}
            strokeLinecap="round"
            opacity={0.9}
          />
        ))}
      </g>

      {/* Clash Shockwave Ring & Scattering Sparks */}
      <g transform="translate(530 950)">
        <circle cx={0} cy={0} r={145 * clashScale} fill="none" stroke={HAKI_CRIMSON} strokeWidth={10} strokeDasharray="24 14" opacity={0.85} />
        <circle cx={0} cy={0} r={95 * clashScale} fill="none" stroke={LIGHT_GOLD} strokeWidth={8} opacity={0.9} />
        <StarGlint x={0} y={0} r={150 * clashScale} rotate={frame * 3} color={LIGHT_CORE} />
        {Array.from({ length: 8 }, (_, i) => {
          const ang = (i * 45 + 18) * (Math.PI / 180);
          const d = 110 + (i % 2) * 55 * p;
          return (
            <circle
              key={i}
              cx={Math.cos(ang) * d}
              cy={Math.sin(ang) * d}
              r={8}
              fill={i % 2 === 0 ? HAKI_CRIMSON : LIGHT_GOLD}
              stroke={INK}
              strokeWidth={3}
            />
          );
        })}
      </g>
    </Svg>
  );
};

/** Scene 08 Visuals: Converging Golden Light Rays Behind Kizaru */
export const ConvergingLightBurst: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);

  return (
    <Svg>
      <circle cx={540} cy={960} r={420 * p} fill={LIGHT_GOLD} opacity={0.18} />
      <circle cx={540} cy={960} r={260 * p} fill={LIGHT_CORE} opacity={0.22} />
      {Array.from({ length: 16 }, (_, i) => {
        const ang = (i * 22.5 + frame * 0.6) * (Math.PI / 180);
        const rInner = 160;
        const rOuter = 740 * p;
        return (
          <line
            key={i}
            x1={540 + Math.cos(ang) * rInner}
            y1={960 + Math.sin(ang) * rInner}
            x2={540 + Math.cos(ang) * rOuter}
            y2={960 + Math.sin(ang) * rOuter}
            stroke={i % 2 === 0 ? LIGHT_GOLD : LIGHT_CORE}
            strokeWidth={i % 2 === 0 ? 12 : 6}
            strokeLinecap="round"
            opacity={0.75}
          />
        );
      })}
    </Svg>
  );
};
