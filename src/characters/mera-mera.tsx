import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, PAPER } from '../widgets/theme';

// ============================================================================
// PORTGAS D. ACE, SABO & MERA MERA NO MI VISUAL LIBRARY (UPGRADED)
// Episode 06 — One Piece Devil Fruits Explained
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

const FLAME_CORE = '#fff8d6';
const FLAME_GOLD = '#ffbe0b';
const FLAME_ORANGE = '#ff6a00';
const FLAME_RED = '#d92638';
const FLAME_DEEP = '#7a1218';
const HAT_ORANGE = '#e6731a';
const HAT_SHADE = '#a34709';
const BEAD_RED = '#d62828';
const SKIN = '#e8be9e';
const SKIN_SHADE = '#bd8d6c';
const SKIN_DEEP = '#8f6043';
const HAIR_BLACK = '#15161e';
const SABO_BLONDE = '#f5d562';
const SABO_BLONDE_SHADE = '#c49d2c';
const COAT_NAVY = '#1c263b';
const COAT_SHADE = '#101624';
const MAGMA_CRUST = '#241416';
const MAGMA_ORANGE = '#ff5400';

/** Multi-layered anime flame tongue */
const FlameTongue: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  color?: string;
  innerColor?: string;
  opacity?: number;
}> = ({ x, y, scale = 1, rotate = 0, color = FLAME_ORANGE, innerColor = FLAME_CORE, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
    <path
      d="M 0 -98 C 22 -64 46 -32 34 10 C 26 36 14 48 0 48 C -14 48 -26 36 -34 10 C -46 -32 -22 -64 0 -98 Z"
      fill={color}
      stroke={INK}
      strokeWidth={4.5}
    />
    <path
      d="M 0 -64 C 14 -38 24 -16 16 14 C 10 30 -10 30 -16 14 C -24 -16 -14 -38 0 -64 Z"
      fill={innerColor}
      opacity={0.92}
    />
  </g>
);

export interface MeraMeraFruitHDProps {
  x: number;
  y: number;
  size?: number;
  glow?: number;
  rotate?: number;
  levitate?: boolean;
  scale?: number;
}

/** Upgraded Mera Mera no Mi (Flame-Flame Fruit):
 *  - Volumetric crimson-orange body with flame-tip silhouette ridges
 *  - Etched flame Karakusa spiral grooves with golden inner glow
 *  - Curled green stem with T-shaped spiral tip & orbiting fire embers
 */
export const MeraMeraFruitHD: React.FC<MeraMeraFruitHDProps> = ({
  x,
  y,
  size = 500,
  glow = 1,
  rotate = 0,
  levitate = true,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;

  const floatY = levitate ? Math.sin(frame / 8) * 8 : 0;
  const pulse = Math.sin(frame / 4) * 0.09 + 0.91;
  const s = (size / 450) * scale;

  return (
    <Svg>
      <g transform={`translate(${x} ${y + floatY}) rotate(${rotate}) scale(${s})`}>
        {glow > 0.01 && (
          <g opacity={glow}>
            <circle cx={0} cy={18} r={240 * pulse} fill={FLAME_ORANGE} opacity={0.22} />
            <circle cx={0} cy={18} r={212 * pulse} fill="none" stroke={FLAME_ORANGE} strokeWidth={8} strokeDasharray="24 14" opacity={0.8} />
            <circle cx={0} cy={18} r={255 * (1.08 - pulse * 0.1)} fill="none" stroke={FLAME_GOLD} strokeWidth={5} strokeDasharray="14 20" opacity={0.6} />
            {Array.from({ length: 10 }, (_, i) => {
              const angle = (frame * 2.4 + i * 36) * (Math.PI / 180);
              const dist = 200 + (i % 3) * 22;
              const px = Math.cos(angle) * dist;
              const py = 18 + Math.sin(angle) * dist - ((frame * 1.4 + i * 15) % 26);
              return (
                <circle key={i} cx={px} cy={py} r={4 + (i % 3) * 2} fill={i % 2 === 0 ? FLAME_CORE : FLAME_ORANGE} opacity={0.9} />
              );
            })}
          </g>
        )}

        {/* Curled Green Stem */}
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

        {/* Flame-Ridged Fruit Body */}
        <path
          d="M 0 -142 C 58 -144 128 -110 152 -42 C 178 24 156 112 96 154 C 42 184 -42 184 -96 154 C -156 112 -178 24 -152 -42 C -128 -110 -58 -144 0 -142 Z"
          fill={FLAME_RED}
          stroke={INK}
          strokeWidth={10}
        />
        {/* Volumetric Cel-Shading */}
        <path
          d="M -18 -136 C 46 -138 112 -104 136 -40 C 156 18 140 96 86 140 C 48 164 4 170 -28 166 C 40 132 76 58 64 -24 C 54 -84 22 -120 -18 -136 Z"
          fill={FLAME_ORANGE}
        />
        <ellipse cx={-64} cy={-44} rx={36} ry={58} transform="rotate(-24 -64 -44)" fill={FLAME_GOLD} opacity={0.42} />

        {/* Flame-Tip Karakusa Swirls */}
        {[-82, -26, 30, 86].map((dx, i) => {
          const dy = 26 + (i % 2) * 34;
          return (
            <g key={i}>
              <path
                d={`M ${dx} ${dy} C ${dx - 32} ${dy - 46} ${dx - 6} ${dy - 88} ${dx + 22} ${dy - 116} C ${dx + 4} ${dy - 74} ${dx + 38} ${dy - 44} ${dx} ${dy} Z`}
                fill={FLAME_GOLD}
                stroke={INK}
                strokeWidth={5}
              />
              <path
                d={`M ${dx} ${dy - 12} C ${dx - 16} ${dy - 42} ${dx} ${dy - 68} ${dx + 12} ${dy - 86}`}
                fill="none"
                stroke={FLAME_CORE}
                strokeWidth={4}
                strokeLinecap="round"
              />
            </g>
          );
        })}
        {/* Bottom Shadow Rim */}
        <path
          d="M -112 116 C -64 168 64 168 112 116"
          fill="none"
          stroke={FLAME_DEEP}
          strokeWidth={12}
          strokeLinecap="round"
          opacity={0.65}
        />
      </g>
    </Svg>
  );
};

export interface PortgasDAceProps {
  x?: number;
  y?: number;
  size?: number;
  scale?: number;
  fireFist?: boolean;
  logiaDisperse?: number;
  opacity?: number;
}

/** Upgraded Portgas D. Ace:
 *  - Anime proportions, sculpted jawline, sharp eyes, freckles, confident grin
 *  - Orange hat with red bead band & blue smiling/frowning badges
 *  - Red bead necklace, ASCE arm tattoo, elbow guard, articulated Fire Fist
 */
export const PortgasDAce: React.FC<PortgasDAceProps> = ({
  x = 540,
  y = 1040,
  size = 760,
  scale = 1,
  fireFist = true,
  logiaDisperse = 0,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const disp = c01(logiaDisperse);
  const flicker = Math.sin(frame / 2.4) * 4;

  return (
    <Svg opacity={opacity}>
      <g transform={place(x, y, size * scale, 700, 600)}>
        {/* Ambient Fire Aura */}
        {(fireFist || disp > 0.05) && (
          <g opacity={0.88}>
            <circle cx={300} cy={340} r={245 + flicker * 3} fill={FLAME_ORANGE} opacity={0.14} />
            {Array.from({ length: 8 }, (_, i) => {
              const ang = -70 + i * 20;
              const rx = 300 + Math.sin(ang * (Math.PI / 180)) * 205;
              const ry = 290 - Math.cos(ang * (Math.PI / 180)) * 125 - ((frame * 3.2 + i * 17) % 48);
              return (
                <FlameTongue
                  key={i}
                  x={rx}
                  y={ry}
                  scale={0.75 + (i % 3) * 0.25}
                  rotate={ang * 0.35}
                  color={i % 2 === 0 ? FLAME_ORANGE : FLAME_RED}
                  opacity={0.78}
                />
              );
            })}
          </g>
        )}

        {/* Torso & Left Arm */}
        <g opacity={1 - disp * 0.55}>
          {/* Sculpted Torso */}
          <path
            d="M 168 338 C 160 415 174 560 192 660 L 408 660 C 426 560 440 415 432 338 C 392 312 350 302 300 302 C 250 302 208 312 168 338 Z"
            fill={SKIN}
            stroke={INK}
            strokeWidth={7}
          />
          {/* Collarbone & Pectoral Cel-Shading */}
          <path
            d="M 218 336 Q 260 352 292 346 M 382 336 Q 340 352 308 346"
            fill="none"
            stroke={SKIN_DEEP}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
          <path
            d="M 188 386 Q 246 426 294 398 M 306 398 Q 354 426 412 386"
            fill="none"
            stroke={SKIN_SHADE}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <path
            d="M 300 408 L 300 572 M 252 462 Q 300 478 348 462 M 258 518 Q 300 534 342 518"
            fill="none"
            stroke={SKIN_SHADE}
            strokeWidth={5}
            strokeLinecap="round"
          />

          {/* Left Arm + ASCE Tattoo + Logia Pose & Elbow Guard */}
          <path
            d="M 172 342 C 118 372 96 462 104 590 L 166 592 C 164 495 174 432 190 402 Z"
            fill={SKIN}
            stroke={INK}
            strokeWidth={7}
          />
          {/* ASCE Tattoo on Left Bicep */}
          <text
            x={136}
            y={420}
            fill={INK}
            fontSize={20}
            fontWeight={900}
            textAnchor="middle"
            transform="rotate(-8 136 420)"
            opacity={0.85}
          >
            ASCE
          </text>
          <line x1={128} y1={404} x2={140} y2={424} stroke={BEAD_RED} strokeWidth={3.5} />
          {/* Orange Elbow Guard & Logia Pose */}
          <rect x={100} y={482} width={68} height={24} rx={7} fill={HAT_ORANGE} stroke={INK} strokeWidth={4} />
          <circle cx={134} cy={538} r={14} fill="#72efdd" stroke={INK} strokeWidth={4} />

          {/* Red Bead Necklace */}
          {Array.from({ length: 11 }, (_, i) => {
            const t = i / 10;
            const bx = 222 + t * 156;
            const by = 326 + Math.sin(t * Math.PI) * 36;
            return <circle key={i} cx={bx} cy={by} r={12.5} fill={BEAD_RED} stroke={INK} strokeWidth={3.5} />;
          })}

          {/* Belt & Gold Buckle */}
          <rect x={186} y={608} width={228} height={34} rx={6} fill="#252734" stroke={INK} strokeWidth={6} />
          <rect x={276} y={602} width={48} height={44} rx={8} fill={FLAME_GOLD} stroke={INK} strokeWidth={5} />
        </g>

        {/* Logia Dispersion Flame Columns */}
        {disp > 0.05 && (
          <g opacity={disp}>
            {Array.from({ length: 11 }, (_, i) => {
              const px = 184 + i * 23 + Math.sin(frame / 3 + i) * 10;
              const py = 585 - ((frame * 6 + i * 33) % 245) * disp;
              return (
                <FlameTongue
                  key={i}
                  x={px}
                  y={py}
                  scale={0.62 + (i % 3) * 0.24}
                  rotate={Math.sin(i + frame / 4) * 14}
                  color={i % 2 === 0 ? FLAME_ORANGE : FLAME_GOLD}
                />
              );
            })}
          </g>
        )}

        {/* Neck & Sculpted Head */}
        <rect x={266} y={248} width={68} height={68} rx={16} fill={SKIN_SHADE} stroke={INK} strokeWidth={6} />
        {/* Wavy Black Hair Back */}
        <path
          d="M 196 184 C 176 238 184 298 218 318 L 382 318 C 416 298 424 238 404 184 Z"
          fill={HAIR_BLACK}
          stroke={INK}
          strokeWidth={6}
        />
        {/* Face */}
        <path
          d="M 226 170 C 222 232 238 282 300 296 C 362 282 378 232 374 170 Z"
          fill={SKIN}
          stroke={INK}
          strokeWidth={6}
        />
        {/* Hair Bangs */}
        <path
          d="M 222 174 C 238 214 258 216 274 180 C 288 218 312 218 326 180 C 344 216 364 210 378 174 Z"
          fill={HAIR_BLACK}
          stroke={INK}
          strokeWidth={5}
        />
        {/* Determined Brows & Eyes */}
        <path d="M 244 202 L 284 212" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
        <path d="M 356 202 L 316 212" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
        <ellipse cx={265} cy={219} rx={11} ry={7.5} fill={PAPER} stroke={INK} strokeWidth={3} />
        <circle cx={266} cy={219} r={4.2} fill={INK} />
        <circle cx={268} cy={217} r={1.6} fill={PAPER} />
        <ellipse cx={335} cy={219} rx={11} ry={7.5} fill={PAPER} stroke={INK} strokeWidth={3} />
        <circle cx={334} cy={219} r={4.2} fill={INK} />
        <circle cx={336} cy={217} r={1.6} fill={PAPER} />
        {/* Nose Shadow & Freckles */}
        <path d="M 300 220 L 296 238 L 304 240" fill="none" stroke={SKIN_DEEP} strokeWidth={3.5} strokeLinecap="round" />
        {[246, 256, 266, 334, 344, 354].map((fx, idx) => (
          <circle key={idx} cx={fx} cy={238 + (idx % 2) * 5} r={2.5} fill="#8a4b2a" />
        ))}
        {/* Confident Grin */}
        <path
          d="M 272 258 Q 300 276 328 258 Q 300 266 272 258 Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth={4}
        />

        {/* Iconic Orange Cowboy Hat */}
        <ellipse cx={300} cy={166} rx={152} ry={34} fill={HAT_SHADE} stroke={INK} strokeWidth={6} />
        <path
          d="M 218 160 C 222 88 252 68 300 68 C 348 68 378 88 382 160 Z"
          fill={HAT_ORANGE}
          stroke={INK}
          strokeWidth={6}
        />
        {/* Red Bead Hatband */}
        {Array.from({ length: 8 }, (_, i) => (
          <circle key={i} cx={230 + i * 20} cy={148} r={10} fill={BEAD_RED} stroke={INK} strokeWidth={3} />
        ))}
        {/* Hat Smile & Frown Badges */}
        <circle cx={268} cy={114} r={18} fill="#3a86ff" stroke={INK} strokeWidth={3.5} />
        <circle cx={262} cy={110} r={2} fill={INK} />
        <circle cx={274} cy={110} r={2} fill={INK} />
        <path d="M 260 119 Q 268 127 276 119" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        <circle cx={332} cy={114} r={18} fill="#3a86ff" stroke={INK} strokeWidth={3.5} />
        <circle cx={326} cy={110} r={2} fill={INK} />
        <circle cx={338} cy={110} r={2} fill={INK} />
        <path d="M 324 123 Q 332 115 340 123" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />

        {/* Right Arm + Blazing Articulated Fire Fist */}
        {fireFist ? (
          <g transform={`translate(0 ${flicker * 0.6})`}>
            <path
              d="M 426 340 C 478 368 504 434 484 510 L 422 500 C 432 444 416 402 402 382 Z"
              fill={SKIN}
              stroke={INK}
              strokeWidth={7}
            />
            {/* Multi-layered Fire Fist Vortex */}
            <circle cx={456} cy={520} r={104 + flicker * 2} fill={FLAME_RED} opacity={0.42} />
            <circle cx={456} cy={520} r={78 + flicker} fill={FLAME_ORANGE} opacity={0.78} />
            <FlameTongue x={422} y={448} scale={0.95} rotate={-22} color={FLAME_ORANGE} />
            <FlameTongue x={492} y={456} scale={0.92} rotate={24} color={FLAME_RED} />
            <FlameTongue x={456} y={422} scale={1.15} rotate={0} color={FLAME_GOLD} />
            {/* Articulated Flaming Fist */}
            <path
              d="M 414 494 C 414 474 496 474 496 494 L 502 538 C 502 558 410 558 410 538 Z"
              fill={FLAME_GOLD}
              stroke={INK}
              strokeWidth={6}
            />
            <path
              d="M 434 482 L 434 522 M 456 480 L 456 524 M 478 482 L 478 522"
              stroke={INK}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            <path d="M 408 510 Q 432 528 456 516" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </g>
        ) : (
          <path
            d="M 426 342 C 478 372 504 462 496 590 L 434 592 C 436 495 426 432 410 402 Z"
            fill={SKIN}
            stroke={INK}
            strokeWidth={7}
          />
        )}
      </g>
    </Svg>
  );
};

export interface SaboProps {
  x?: number;
  y?: number;
  size?: number;
  scale?: number;
  fireFist?: boolean;
  opacity?: number;
}

/** Upgraded Sabo (Revolutionary Army Chief of Staff):
 *  - Black top hat with detailed blue goggles, blonde hair, left-eye burn scar
 *  - Navy Revolutionary coat, gold buttons, white cravat, inheriting Ace's flame
 */
export const Sabo: React.FC<SaboProps> = ({
  x = 540,
  y = 1040,
  size = 760,
  scale = 1,
  fireFist = true,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const flicker = Math.sin(frame / 2.5) * 4;

  return (
    <Svg opacity={opacity}>
      <g transform={place(x, y, size * scale, 700, 600)}>
        {/* Flame Aura */}
        {fireFist && (
          <g opacity={0.88}>
            <circle cx={444} cy={502} r={118 + flicker * 2} fill={FLAME_ORANGE} opacity={0.28} />
            <FlameTongue x={448} y={408} scale={1.15} rotate={12} color={FLAME_ORANGE} />
            <FlameTongue x={488} y={442} scale={0.9} rotate={28} color={FLAME_RED} />
          </g>
        )}

        {/* Revolutionary Coat & Cravat */}
        <path
          d="M 164 344 C 144 430 140 560 154 664 L 446 664 C 460 560 456 430 436 344 L 356 310 L 244 310 Z"
          fill={COAT_NAVY}
          stroke={INK}
          strokeWidth={7}
        />
        <path d="M 244 310 L 300 444 L 356 310 Z" fill={PAPER} stroke={INK} strokeWidth={5} />
        <path
          d="M 284 334 L 316 334 L 324 422 L 300 448 L 276 422 Z"
          fill="#d8e2ec"
          stroke={INK}
          strokeWidth={4}
        />
        <path d="M 234 318 L 284 436 M 366 318 L 316 436" stroke={COAT_SHADE} strokeWidth={8} strokeLinecap="round" />
        {/* Gold Coat Buttons */}
        {[475, 535, 595].map((by, i) => (
          <g key={i}>
            <circle cx={246} cy={by} r={8} fill={FLAME_GOLD} stroke={INK} strokeWidth={3} />
            <circle cx={354} cy={by} r={8} fill={FLAME_GOLD} stroke={INK} strokeWidth={3} />
          </g>
        ))}

        {/* Neck & Head */}
        <rect x={265} y={248} width={70} height={68} rx={16} fill={SKIN_SHADE} stroke={INK} strokeWidth={6} />
        <path
          d="M 202 182 C 180 232 184 288 218 310 L 382 310 C 416 288 420 232 398 182 Z"
          fill={SABO_BLONDE_SHADE}
          stroke={INK}
          strokeWidth={6}
        />
        <path
          d="M 226 170 C 222 232 238 282 300 296 C 362 282 378 232 374 170 Z"
          fill={SKIN}
          stroke={INK}
          strokeWidth={6}
        />
        {/* Left-Eye Burn Scar */}
        <path
          d="M 316 188 C 340 194 364 212 370 244 C 350 252 322 246 312 224 Z"
          fill="#c76657"
          opacity={0.78}
        />
        <path
          d="M 222 174 C 242 214 265 216 280 180 C 296 218 320 214 334 182 C 350 215 366 208 378 174 Z"
          fill={SABO_BLONDE}
          stroke={INK}
          strokeWidth={5}
        />
        <ellipse cx={265} cy={219} rx={10.5} ry={7.5} fill={PAPER} stroke={INK} strokeWidth={3} />
        <circle cx={266} cy={219} r={4} fill={INK} />
        <ellipse cx={335} cy={219} rx={10.5} ry={7.5} fill={PAPER} stroke={INK} strokeWidth={3} />
        <circle cx={334} cy={219} r={4} fill={INK} />
        <path d="M 274 256 Q 300 274 326 256" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />

        {/* Black Top Hat & Blue Goggles */}
        <ellipse cx={300} cy={166} rx={144} ry={30} fill="#181922" stroke={INK} strokeWidth={6} />
        <path
          d="M 228 160 L 236 56 C 260 48 340 48 364 56 L 372 160 Z"
          fill="#20222e"
          stroke={INK}
          strokeWidth={6}
        />
        <rect x={232} y={118} width={136} height={24} rx={8} fill="#3a2c22" stroke={INK} strokeWidth={4} />
        <circle cx={266} cy={130} r={22} fill="#4ea8de" stroke={INK} strokeWidth={5} />
        <circle cx={334} cy={130} r={22} fill="#4ea8de" stroke={INK} strokeWidth={5} />
        <circle cx={260} cy={123} r={6} fill={PAPER} opacity={0.75} />
        <circle cx={328} cy={123} r={6} fill={PAPER} opacity={0.75} />

        {/* Flaming Fist */}
        {fireFist && (
          <g transform={`translate(0 ${flicker * 0.5})`}>
            <circle cx={448} cy={505} r={70 + flicker} fill={FLAME_ORANGE} opacity={0.78} />
            <path
              d="M 410 486 C 410 468 486 468 486 486 L 490 526 C 490 544 406 544 406 526 Z"
              fill={FLAME_GOLD}
              stroke={INK}
              strokeWidth={6}
            />
          </g>
        )}
      </g>
    </Svg>
  );
};

/** Logia Fire Showcase:
 *  Blazing projectiles (Higan fire bullets) and swirling firestorms
 */
export const FireLogiaShowcase: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);

  return (
    <Svg opacity={p}>
      <ellipse
        cx={540}
        cy={1180}
        rx={380 * p}
        ry={110 * p}
        fill="none"
        stroke={FLAME_ORANGE}
        strokeWidth={12}
        strokeDasharray="36 18"
        opacity={0.78}
      />
      <ellipse
        cx={540}
        cy={1240}
        rx={440 * p}
        ry={130 * p}
        fill="none"
        stroke={FLAME_GOLD}
        strokeWidth={7}
        strokeDasharray="24 22"
        opacity={0.68}
      />
      {Array.from({ length: 8 }, (_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const t = (frame * 0.05 + i * 0.25) % 1;
        const bx = 540 + side * (160 + t * 320);
        const by = 820 + (i - 3.5) * 75;
        return (
          <g key={i} transform={`translate(${bx} ${by}) rotate(${side > 0 ? 90 : -90})`}>
            <path
              d="M 0 -50 C 20 -22 20 18 0 40 C -20 18 -20 -22 0 -50 Z"
              fill={FLAME_ORANGE}
              stroke={INK}
              strokeWidth={4}
            />
            <circle cx={0} cy={-6} r={10} fill={FLAME_CORE} />
          </g>
        );
      })}
    </Svg>
  );
};

/** Hiken — Fire Fist:
 *  Colossal roaring flame column with articulated giant fist sweeping through ships
 */
export const HikenFireFist: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);
  const flicker = Math.sin(frame / 2) * 8;
  const beamW = 960 * p;

  return (
    <Svg>
      {/* Ships being torn through */}
      {[320, 620, 860].map((sx, idx) => {
        const hit = p > 0.35 + idx * 0.15;
        const tilt = hit ? (idx % 2 === 0 ? -16 : 18) * p : 0;
        return (
          <g key={idx} transform={`translate(${sx} ${1300 + (idx % 2) * 55}) rotate(${tilt})`} opacity={0.88}>
            <path d="M -92 0 L 92 0 L 66 56 L -66 56 Z" fill="#2c2420" stroke={INK} strokeWidth={5} />
            <rect x={-6} y={-112} width={12} height={112} fill="#3d2c24" stroke={INK} strokeWidth={4} />
            <path d="M -4 -100 Q 50 -62 -4 -22 Z" fill={PAPER} stroke={INK} strokeWidth={4} opacity={0.88} />
          </g>
        );
      })}

      {/* Massive Horizontal Fire Fist Column */}
      <g transform="translate(60 980)">
        <path
          d={`M 0 -172 Q ${beamW * 0.5} ${-215 + flicker} ${beamW} -138 L ${beamW} 138 Q ${beamW * 0.5} ${215 - flicker} 0 172 Z`}
          fill={FLAME_RED}
          opacity={0.78}
        />
        <path
          d={`M 0 -126 Q ${beamW * 0.5} ${-156 - flicker} ${beamW - 20} -106 L ${beamW - 20} 106 Q ${beamW * 0.5} ${156 + flicker} 0 126 Z`}
          fill={FLAME_ORANGE}
          stroke={INK}
          strokeWidth={6}
        />
        <path
          d={`M 0 -66 Q ${beamW * 0.5} ${-82 + flicker * 0.5} ${beamW - 50} -56 L ${beamW - 50} 56 Q ${beamW * 0.5} ${82 - flicker * 0.5} 0 66 Z`}
          fill={FLAME_CORE}
          opacity={0.94}
        />
        {/* Articulated Giant Fire Fist */}
        <g transform={`translate(${Math.max(85, beamW - 35)} 0)`}>
          <circle cx={0} cy={0} r={150 + flicker * 0.8} fill={FLAME_ORANGE} opacity={0.45} />
          <path
            d="M -95 -75 C -95 -105 95 -105 95 -75 L 105 55 C 105 95 -95 95 -95 55 Z"
            fill={FLAME_GOLD}
            stroke={INK}
            strokeWidth={8}
          />
          <path
            d="M -35 -95 L -35 5 M 15 -98 L 15 8 M 62 -95 L 62 5"
            stroke={INK}
            strokeWidth={7}
            strokeLinecap="round"
          />
        </g>
      </g>
    </Svg>
  );
};

/** Dai Enkai: Entei (Flame Emperor):
 *  Spiraling flames condense into a colossal sun-like fireball above Ace
 */
export const DaiEnkaiEntei: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);
  const pulse = Math.sin(frame / 3) * 10;
  const sunR = 110 + 210 * p + pulse;

  return (
    <Svg>
      {Array.from({ length: 12 }, (_, i) => {
        const ang = (frame * 3.5 + i * 30) * (Math.PI / 180);
        const r1 = sunR + 120;
        const r2 = sunR * 0.7;
        const x1 = 540 + Math.cos(ang) * r1;
        const y1 = 870 + Math.sin(ang) * r1;
        const x2 = 540 + Math.cos(ang + 0.5) * r2;
        const y2 = 870 + Math.sin(ang + 0.5) * r2;
        return (
          <path
            key={i}
            d={`M ${x1} ${y1} Q ${540 + Math.cos(ang + 0.25) * (sunR + 50)} ${870 + Math.sin(ang + 0.25) * (sunR + 50)} ${x2} ${y2}`}
            fill="none"
            stroke={i % 2 === 0 ? FLAME_ORANGE : FLAME_GOLD}
            strokeWidth={14}
            strokeLinecap="round"
            opacity={0.78}
          />
        );
      })}

      <circle cx={540} cy={870} r={sunR + 68} fill={FLAME_RED} opacity={0.34} />
      <circle cx={540} cy={870} r={sunR + 28} fill={FLAME_ORANGE} opacity={0.65} />
      <circle cx={540} cy={870} r={sunR} fill={FLAME_GOLD} stroke={INK} strokeWidth={8} />
      <circle cx={540} cy={870} r={sunR * 0.68} fill={FLAME_CORE} opacity={0.96} />

      {/* Ace Silhouette holding up Entei */}
      <g transform="translate(540 1380) scale(0.95)">
        <circle cx={0} cy={-90} r={30} fill={INK} />
        <ellipse cx={0} cy={-110} rx={54} ry={14} fill={HAT_ORANGE} stroke={INK} strokeWidth={4} />
        <path d="M -42 -55 L 42 -55 L 32 80 L -32 80 Z" fill={INK} />
        <path d="M -38 -50 L -72 -165 M 38 -50 L 72 -165" stroke={INK} strokeWidth={18} strokeLinecap="round" />
      </g>
    </Svg>
  );
};

/** Fire vs Magma Split Matchup:
 *  Left: Ace's bright flames · Right: Akainu's dark-crusted molten magma pushing through
 */
export const FireVsMagmaSplit: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);
  const pushX = 540 - 150 * p;
  const flicker = Math.sin(frame / 2.2) * 6;

  return (
    <Svg>
      <path d={`M 0 360 L ${pushX + 30} 360 L ${pushX - 30} 1780 L 0 1780 Z`} fill="#2b0d06" />
      {Array.from({ length: 8 }, (_, i) => (
        <FlameTongue
          key={i}
          x={110 + (i % 3) * 85}
          y={660 + i * 120 + flicker}
          scale={1.1}
          rotate={24}
          color={i % 2 === 0 ? FLAME_ORANGE : FLAME_GOLD}
          opacity={0.85}
        />
      ))}

      <path d={`M ${pushX + 30} 360 L 1080 360 L 1080 1780 L ${pushX - 30} 1780 Z`} fill="#1e0807" />
      <path
        d={`M ${pushX - 70} 720 C ${pushX + 120} 760 860 740 1080 700 L 1080 1440 C 860 1400 ${pushX + 120} 1360 ${pushX - 95} 1280 Z`}
        fill={MAGMA_ORANGE}
        stroke={INK}
        strokeWidth={7}
      />
      {[0, 1, 2, 3, 4].map((i) => {
        const cx = pushX + 90 + i * 110;
        const cy = 860 + (i % 2) * 210;
        return (
          <polygon
            key={i}
            points={`${cx - 50},${cy - 30} ${cx + 45},${cy - 45} ${cx + 60},${cy + 35} ${cx - 35},${cy + 45}`}
            fill={MAGMA_CRUST}
            stroke={FLAME_GOLD}
            strokeWidth={4}
          />
        );
      })}

      <line x1={pushX + 30} y1={360} x2={pushX - 30} y2={1780} stroke={PAPER} strokeWidth={8} opacity={0.9} />
      {Array.from({ length: 12 }, (_, i) => {
        const sy = 460 + i * 102;
        const sx = pushX + (random(`spark-${i}`) - 0.5) * 40;
        return <circle key={i} cx={sx} cy={sy} r={6 + (i % 3) * 3} fill={FLAME_CORE} />;
      })}
    </Svg>
  );
};
