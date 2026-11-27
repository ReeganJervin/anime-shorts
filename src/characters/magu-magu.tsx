import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';

// ============================================================================
// FLEET ADMIRAL SAKAZUKI (AKAINU) & MAGU MAGU NO MI VISUAL LIBRARY
// Episode 05 — One Piece Devil Fruits Explained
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

const MAGMA_CORE = '#ffe169';
const MAGMA_ORANGE = '#ff6a00';
const MAGMA_RED = '#d92b34';
const MAGMA_CRUST = '#241416';
const MAGMA_CRUST_LIGHT = '#442226';
const GOLD = '#f5c538';
const GOLD_LIGHT = '#ffea85';
const GOLD_SHADE = '#a87914';
const SKIN = '#e0b899';
const SKIN_SHADE = '#b58768';
const SKIN_DEEP = '#8a5e42';
const SUIT_WHITE = '#f4f6fa';
const SUIT_SHADE = '#cbd3e0';
const SUIT_DEEP = '#94a0b4';
const SHIRT_CRIMSON = '#a31b24';
const ROSE_PINK = '#e8437f';
const HAIR_DARK = '#16171f';

export interface MaguMaguFruitProps {
  x: number;
  y: number;
  size?: number;
  glow?: number;
  rotate?: number;
  levitate?: boolean;
  scale?: number;
  opacity?: number;
}

/** Magu Magu no Mi (Magma-Magma Fruit):
 *  - Volcanic obsidian crust with cracked glowing magma fissures
 *  - Double-stroked Karakusa spiral grooves with molten yellow-orange cores
 *  - Gnarled charred stem with T-shaped spiral tip
 *  - Orbiting volcanic embers, heat rings, and dripping lava droplets
 */
export const MaguMaguFruit: React.FC<MaguMaguFruitProps> = ({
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

  const floatY = levitate ? Math.sin(frame / 9) * 8 : 0;
  const pulse = Math.sin(frame / 5) * 0.1 + 0.9;
  const s = (size / 450) * scale;

  return (
    <Svg opacity={opacity}>
      <g transform={`translate(${x} ${y + floatY}) rotate(${rotate}) scale(${s})`}>
        {glow > 0.01 && (
          <g opacity={glow}>
            <circle cx={0} cy={20} r={240 * pulse} fill={MAGMA_ORANGE} opacity={0.22} />
            <circle cx={0} cy={20} r={215 * pulse} fill="none" stroke={MAGMA_ORANGE} strokeWidth={8} strokeDasharray="24 14" opacity={0.8} />
            <circle cx={0} cy={20} r={260 * (1.08 - pulse * 0.1)} fill="none" stroke={MAGMA_RED} strokeWidth={5} strokeDasharray="14 20" opacity={0.55} />
            {/* Orbiting Volcanic Embers */}
            {Array.from({ length: 8 }, (_, i) => {
              const angle = (frame * 2.2 + i * 45) * (Math.PI / 180);
              const dist = 205 + (i % 3) * 24;
              const px = Math.cos(angle) * dist;
              const py = 20 + Math.sin(angle) * dist - ((frame * 1.2 + i * 18) % 30);
              return (
                <circle key={i} cx={px} cy={py} r={4 + (i % 3) * 2} fill={i % 2 === 0 ? MAGMA_CORE : MAGMA_ORANGE} opacity={0.85} />
              );
            })}
          </g>
        )}

        {/* Curled Charred Stem with Molten Rim */}
        <path
          d="M -6 -132 C -10 -192 28 -222 56 -196 C 74 -178 52 -150 32 -164 C 20 -172 34 -190 44 -180"
          fill="none"
          stroke={INK}
          strokeWidth={20}
          strokeLinecap="round"
        />
        <path
          d="M -6 -132 C -10 -192 28 -222 56 -196 C 74 -178 52 -150 32 -164 C 20 -172 34 -190 44 -180"
          fill="none"
          stroke="#4d2c1e"
          strokeWidth={11}
          strokeLinecap="round"
        />
        <path
          d="M -6 -132 C -8 -172 14 -200 38 -200"
          fill="none"
          stroke={MAGMA_ORANGE}
          strokeWidth={3.5}
          strokeLinecap="round"
          opacity={0.75}
        />

        {/* Volcanic Crown Lobes */}
        <path
          d="M -105 -86 Q -138 -126 -90 -138 Q -58 -114 -40 -144 Q 0 -164 40 -144 Q 58 -114 90 -138 Q 138 -126 105 -86 Z"
          fill={MAGMA_CRUST}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />

        {/* Main Volumetric Volcanic Body */}
        <path
          d="M 0 -134 C 98 -134 162 -64 154 34 C 146 124 86 184 0 184 C -86 184 -146 124 -154 34 C -162 -64 -98 -134 0 -134 Z"
          fill={MAGMA_RED}
          stroke={INK}
          strokeWidth={9}
        />
        {/* Cooled Obsidian Crust Plates & Rim Highlight */}
        <path
          d="M 42 -126 C 118 -94 154 -20 144 54 C 132 128 76 176 0 180 C 56 156 96 102 102 32 C 108 -38 80 -92 42 -126 Z"
          fill={MAGMA_CRUST}
          opacity={0.78}
        />
        <path
          d="M -112 -46 C -134 4 -128 68 -94 114"
          fill="none"
          stroke={MAGMA_CORE}
          strokeWidth={8}
          strokeLinecap="round"
          opacity={0.7}
        />

        {/* Cracked Glowing Magma Fissure Network */}
        <path
          d="M -98 -68 L -42 -18 L -88 38 M 94 -62 L 42 -12 L 88 46 M -20 -98 L 0 -32 L 16 45 L -12 135"
          fill="none"
          stroke={MAGMA_ORANGE}
          strokeWidth={9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M -98 -68 L -42 -18 L -88 38 M 94 -62 L 42 -12 L 88 46 M -20 -98 L 0 -32 L 16 45 L -12 135"
          fill="none"
          stroke={MAGMA_CORE}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Double-Stroked Glowing Karakusa Swirls */}
        {[
          { cx: -62, cy: -38, r: 44 },
          { cx: 64, cy: -36, r: 44 },
          { cx: 0, cy: 14, r: 52 },
          { cx: -70, cy: 66, r: 44 },
          { cx: 70, cy: 66, r: 44 },
        ].map((sw, idx) => (
          <g key={idx} transform={`translate(${sw.cx} ${sw.cy})`}>
            <circle cx={0} cy={0} r={sw.r} fill="none" stroke={MAGMA_CRUST_LIGHT} strokeWidth={4} opacity={0.55} />
            <path
              d={`M ${-sw.r * 0.45} ${-sw.r * 0.12} C ${-sw.r * 0.45} ${-sw.r * 0.55}, ${sw.r * 0.45} ${-sw.r * 0.55}, ${sw.r * 0.45} 0 C ${sw.r * 0.45} ${sw.r * 0.42}, ${-sw.r * 0.25} ${sw.r * 0.42}, ${-sw.r * 0.25} ${sw.r * 0.08}`}
              fill="none"
              stroke={INK}
              strokeWidth={11}
              strokeLinecap="round"
            />
            <path
              d={`M ${-sw.r * 0.45} ${-sw.r * 0.12} C ${-sw.r * 0.45} ${-sw.r * 0.55}, ${sw.r * 0.45} ${-sw.r * 0.55}, ${sw.r * 0.45} 0 C ${sw.r * 0.45} ${sw.r * 0.42}, ${-sw.r * 0.25} ${sw.r * 0.42}, ${-sw.r * 0.25} ${sw.r * 0.08}`}
              fill="none"
              stroke={MAGMA_CORE}
              strokeWidth={5}
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Viscous Dripping Lava Droplets with Specular Highlights */}
        <g>
          <path d="M -86 150 Q -94 202 -82 220 Q -70 202 -78 150 Z" fill={MAGMA_ORANGE} stroke={INK} strokeWidth={4.5} />
          <circle cx={-83} cy={204} r={3.5} fill={MAGMA_CORE} />
          <path d="M 66 156 Q 60 212 72 232 Q 84 212 76 156 Z" fill={MAGMA_ORANGE} stroke={INK} strokeWidth={4.5} />
          <circle cx={71} cy={214} r={4} fill={MAGMA_CORE} />
        </g>
      </g>
    </Svg>
  );
};

export interface SakazukiProps {
  x: number;
  y: number;
  size?: number;
  pose?: 'stand' | 'dai-funka' | 'meigo';
  magmaArm?: boolean;
  scale?: number;
  flip?: boolean;
  opacity?: number;
}

/** Fleet Admiral Sakazuki (formerly Admiral Akainu):
 *  - Post-timeskip Fleet Admiral design: white Marine cap with visor & emblem,
 *    stern square jaw, goatee & mustache, chiseled facial lines
 *  - Billowing white Justice coat over shoulders with gold-fringed epaulets
 *  - White double-breasted suit, crimson dress shirt, pink rose corsage
 *  - Full muscular molten magma arm with volcanic crust plates & dripping lava
 */
export const Sakazuki: React.FC<SakazukiProps> = ({
  x,
  y,
  size = 760,
  pose = 'stand',
  magmaArm = false,
  scale = 1,
  flip = false,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;

  const breath = Math.sin(frame / 10) * 2.5;
  const coatWave = Math.sin(frame / 6) * 6;
  const drip = Math.sin(frame / 4) * 6;

  return (
    <Svg opacity={opacity}>
      <g transform={place(x, y + breath, size * scale, 700, 600, flip)}>
        {/* === LAYER 1: MARINE JUSTICE COAT (BACK MANTLE & STANDING COLLAR) === */}
        <path
          d={`M 55 278 C 12 390 -16 545 ${12 + coatWave} 705 L 588 705 C 616 545 588 390 545 278 Q 425 245 300 245 Q 175 245 55 278 Z`}
          fill={SUIT_DEEP}
          stroke={INK}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        <path
          d={`M 75 282 C 38 390 12 540 ${34 + coatWave} 698 L 566 698 C 588 540 562 390 525 282 Q 420 254 300 254 Q 180 254 75 282 Z`}
          fill={SUIT_SHADE}
          stroke={INK}
          strokeWidth={5}
        />
        {/* High Standing Justice Collar */}
        <path d="M 168 258 L 148 168 L 214 214 L 222 276 Z" fill={SUIT_WHITE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 432 258 L 452 168 L 386 214 L 378 276 Z" fill={SUIT_WHITE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />

        {/* === LAYER 2: DOUBLE-BREASTED FLEET ADMIRAL SUIT & CRIMSON SHIRT === */}
        <path
          d="M 145 292 L 128 695 L 472 695 L 455 292 Q 375 268 300 268 Q 225 268 145 292 Z"
          fill={SUIT_WHITE}
          stroke={INK}
          strokeWidth={7}
        />
        {/* Suit Fold Shading */}
        <path d="M 160 410 L 185 680 M 440 410 L 415 680" stroke={SUIT_SHADE} strokeWidth={8} strokeLinecap="round" />

        {/* Crimson Dress Shirt & Sharp Lapels */}
        <path d="M 244 272 L 300 418 L 356 272 Z" fill={SHIRT_CRIMSON} stroke={INK} strokeWidth={5} />
        <path d="M 188 288 L 248 272 L 300 426 L 215 410 Z" fill={SUIT_SHADE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 412 288 L 352 272 L 300 426 L 385 410 Z" fill={SUIT_SHADE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />

        {/* Gold Double-Breasted Buttons */}
        {[448, 518, 588].map((by) => (
          <g key={by}>
            <circle cx={242} cy={by} r={11} fill={GOLD} stroke={INK} strokeWidth={3.5} />
            <circle cx={358} cy={by} r={11} fill={GOLD} stroke={INK} strokeWidth={3.5} />
          </g>
        ))}

        {/* Multi-Layered Pink Rose Corsage with Leaf */}
        <g transform="translate(364 344)">
          <path d="M -14 14 L -26 24 L -6 22 Z" fill="#2d7a47" stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={0} r={19} fill={ROSE_PINK} stroke={INK} strokeWidth={4} />
          <path d="M -9 -2 Q 0 -11 9 -2 Q 9 9 0 9 Q -7 9 -7 0" fill="none" stroke="#961646" strokeWidth={3.5} />
        </g>

        {/* Gold-Fringed Marine Epaulets */}
        {[
          { d: 'M 86 286 Q 145 246 212 276 L 198 314 Q 136 294 76 320 Z', fx: 80, dir: 1 },
          { d: 'M 514 286 Q 455 246 388 276 L 402 314 Q 464 294 524 320 Z', fx: 440, dir: -1 },
        ].map((ep, idx) => (
          <g key={idx}>
            <path d={ep.d} fill={GOLD} stroke={INK} strokeWidth={5} />
            <path d={ep.d} fill="none" stroke={GOLD_LIGHT} strokeWidth={2.5} opacity={0.7} />
          </g>
        ))}

        {/* === LAYER 3: CHISELED FACE, GOATEE & MARINE CAP === */}
        <rect x={252} y={214} width={96} height={74} fill={SKIN_SHADE} stroke={INK} strokeWidth={6} />
        {/* Cherry Blossom Tattoo Hint on Left Neck/Collar */}
        <circle cx={268} cy={262} r={8} fill="#b84a68" opacity={0.55} />

        {/* Ears */}
        <path d="M 204 176 Q 182 172 184 206 Q 188 234 210 230 Z" fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d="M 396 176 Q 418 172 416 206 Q 412 234 390 230 Z" fill={SKIN} stroke={INK} strokeWidth={5} />

        {/* Stern Square Jaw & Chiseled Face */}
        <path
          d="M 206 134 Q 206 88 300 88 Q 394 88 394 134 Q 398 228 366 270 Q 332 298 300 298 Q 268 298 234 270 Q 202 228 206 134 Z"
          fill={SKIN}
          stroke={INK}
          strokeWidth={7}
        />
        {/* Slicked-Back Dark Side Hair */}
        <path d="M 206 128 L 216 184 L 204 172 Z M 394 128 L 384 184 L 396 172 Z" fill={HAIR_DARK} />

        {/* Deep Cheekbone & Brow Creases */}
        <path d="M 244 216 L 234 256 M 356 216 L 366 256" stroke={SKIN_DEEP} strokeWidth={5} strokeLinecap="round" />

        {/* Marine Cap (White Crown + Navy Visor + Gold Emblem) */}
        <g>
          <path d="M 190 128 Q 184 50 300 44 Q 416 50 410 128 Z" fill={SUIT_WHITE} stroke={INK} strokeWidth={7} />
          <path d="M 190 128 Q 300 106 410 128 L 392 148 Q 300 130 208 148 Z" fill="#1b2234" stroke={INK} strokeWidth={6} />
          <circle cx={300} cy={88} r={17} fill={GOLD} stroke={INK} strokeWidth={4} />
          <circle cx={300} cy={88} r={8} fill={GOLD_SHADE} />
        </g>

        {/* Cap Shadow Over Upper Brow */}
        <path d="M 212 138 Q 300 122 388 138 L 386 156 Q 300 142 214 156 Z" fill={SKIN_SHADE} opacity={0.6} />

        {/* Heavy Shadowed Brow & Intense Eyes */}
        <path d="M 222 156 L 284 174 M 378 156 L 316 174" stroke={INK} strokeWidth={11} strokeLinecap="round" />
        <path d="M 230 176 Q 256 170 278 182 Q 256 192 230 184 Z" fill="#ffffff" stroke={INK} strokeWidth={4.5} />
        <path d="M 370 176 Q 344 170 322 182 Q 344 192 370 184 Z" fill="#ffffff" stroke={INK} strokeWidth={4.5} />
        <circle cx={256} cy={182} r={5.5} fill={INK} />
        <circle cx={344} cy={182} r={5.5} fill={INK} />

        {/* Nose */}
        <path d="M 294 178 L 286 214 Q 300 222 314 214 L 306 178" fill={SKIN_SHADE} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />

        {/* Post-Timeskip Fleet Admiral Mustache & Goatee */}
        <path d="M 258 242 Q 300 226 342 242" fill="none" stroke={HAIR_DARK} strokeWidth={8} strokeLinecap="round" />
        <path d="M 262 252 Q 300 242 338 252" fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
        <path d="M 278 272 L 300 298 L 322 272 Q 300 280 278 272 Z" fill={HAIR_DARK} stroke={INK} strokeWidth={3} />

        {/* === LAYER 4: FULL TRANSFORMED MOLTEN MAGMA ARM === */}
        {magmaArm && (
          <g transform={pose === 'dai-funka' ? 'translate(465 365)' : 'translate(455 415)'}>
            {/* Volcanic Smoke Puff at Shoulder */}
            <circle cx={-35} cy={-15} r={34} fill="#2b1e20" opacity={0.7} />
            <circle cx={0} cy={-30} r={28} fill="#3c2628" opacity={0.65} />

            {/* Muscular Magma Forearm & Fist */}
            <path
              d="M -68 20 Q 12 -32 82 14 Q 112 62 72 110 Q -12 126 -72 70 Z"
              fill={MAGMA_RED}
              stroke={INK}
              strokeWidth={8}
            />
            {/* Cooled Volcanic Crust Plates */}
            <path d="M -45 25 L -10 12 L 15 35 L -25 52 Z" fill={MAGMA_CRUST} stroke={INK} strokeWidth={3} />
            <path d="M 35 28 L 72 20 L 82 55 L 42 62 Z" fill={MAGMA_CRUST} stroke={INK} strokeWidth={3} />
            {/* Molten Core Veins */}
            <path d="M -40 36 Q 15 12 58 46 M -15 74 L 45 68" stroke={MAGMA_CORE} strokeWidth={7} strokeLinecap="round" />
            {/* Dripping Viscous Magma */}
            <path d={`M 18 106 Q 10 ${152 + drip} 22 ${168 + drip} Q 34 ${152 + drip} 28 106 Z`} fill={MAGMA_ORANGE} stroke={INK} strokeWidth={4} />
            <path d={`M 58 96 Q 52 ${134 - drip} 62 ${148 - drip} Q 72 ${134 - drip} 66 96 Z`} fill={MAGMA_ORANGE} stroke={INK} strokeWidth={4} />
          </g>
        )}
      </g>
    </Svg>
  );
};

/** MagmaCracks: Spreading volcanic magma fissures on a dark battlefield. */
export const MagmaCracks: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const p = c01(progress);
  if (p <= 0.01) return null;

  return (
    <Svg opacity={p}>
      <g transform="translate(540 1240)">
        <ellipse cx={0} cy={0} rx={480 * p} ry={170 * p} fill={MAGMA_CRUST} opacity={0.8} />
        {[
          'M 0 0 L -180 -60 L -340 -30',
          'M 0 0 L 190 -55 L 360 -20',
          'M 0 0 L -140 70 L -310 110',
          'M 0 0 L 160 75 L 330 115',
          'M 0 0 L -20 120 L -40 180',
        ].map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke={MAGMA_RED} strokeWidth={14} strokeLinecap="round" />
            <path d={d} fill="none" stroke={MAGMA_CORE} strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}
      </g>
    </Svg>
  );
};

/** MagmaEffectsShowcase: Melts metal, boils seawater, and vaporizes ice. */
export const MagmaEffectsShowcase: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);
  const steamY = (frame * 2) % 60;

  return (
    <Svg opacity={p}>
      {/* Left: Melting Metal Blade */}
      <g transform="translate(230 1050)">
        <rect x={-70} y={-95} width={140} height={190} rx={20} fill="#141620" stroke={MAGMA_ORANGE} strokeWidth={4} />
        <path d="M -18 -55 L 18 -55 L 14 25 Q 0 65 -14 25 Z" fill="#9aa5b8" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={52} r={14} fill={MAGMA_ORANGE} />
        <text x={0} y={82} textAnchor="middle" fill={PAPER} fontSize={20} fontWeight={900}>MELTS METAL</text>
      </g>

      {/* Center: Boiling Seawater */}
      <g transform="translate(540 1050)">
        <rect x={-75} y={-95} width={150} height={190} rx={20} fill="#141620" stroke={MAGMA_RED} strokeWidth={4} />
        <path d="M -50 15 Q -25 -5 0 15 Q 25 35 50 15 L 50 50 L -50 50 Z" fill="#2e86de" stroke={INK} strokeWidth={4} />
        <circle cx={-20} cy={-15 - steamY * 0.4} r={8} fill="#ffffff" opacity={0.7} />
        <circle cx={18} cy={-25 - steamY * 0.5} r={10} fill="#ffffff" opacity={0.7} />
        <text x={0} y={82} textAnchor="middle" fill={PAPER} fontSize={20} fontWeight={900}>BOILS SEA</text>
      </g>

      {/* Right: Vaporizing Ice */}
      <g transform="translate(850 1050)">
        <rect x={-70} y={-95} width={140} height={190} rx={20} fill="#141620" stroke="#6fe7ff" strokeWidth={4} />
        <polygon points="-35,40 -15,-40 15,-25 38,40" fill="#a8e6ff" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-45 - steamY * 0.4} r={14} fill="#ffffff" opacity={0.65} />
        <text x={0} y={82} textAnchor="middle" fill={PAPER} fontSize={20} fontWeight={900}>VAPORIZES ICE</text>
      </g>
    </Svg>
  );
};

/** DaiFunkaFist: Giant molten magma fist surging forward. */
export const DaiFunkaFist: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const p = c01(progress);
  const scale = 0.45 + p * 0.75;

  return (
    <Svg opacity={p}>
      <g transform={`translate(${540} ${980}) scale(${scale})`}>
        {/* Volcanic Smoke Trail */}
        <circle cx={-120} cy={40} r={95} fill="#2a1d22" opacity={0.65} />
        <circle cx={-60} cy={-50} r={80} fill="#382226" opacity={0.6} />

        {/* Giant Magma Fist with Sculpted Knuckles & Crust Plates */}
        <path
          d="M -165 -80 Q -60 -165 85 -135 Q 205 -100 215 12 Q 220 118 95 148 Q -45 168 -155 92 Z"
          fill={MAGMA_RED}
          stroke={INK}
          strokeWidth={10}
        />
        <path d="M -95 -55 Q 20 -105 135 -65 Q 165 15 102 88 Q 0 112 -98 46 Z" fill={MAGMA_ORANGE} />
        {/* Knuckle Ridges & Volcanic Crust */}
        <path d="M 105 -95 Q 155 -70 155 -20 M 120 -35 Q 175 -10 170 42 M 95 35 Q 145 55 135 98" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d="M -90 -35 L -45 -50 L -25 -15 L -65 5 Z" fill={MAGMA_CRUST} stroke={INK} strokeWidth={4} />
        <path d="M -40 -20 L 65 -35 M 10 25 L 120 15 M -65 35 L 28 55" stroke={MAGMA_CORE} strokeWidth={10} strokeLinecap="round" />
      </g>
    </Svg>
  );
};

/** RyuseiKazanMeteors: Multiple magma fists raining down like volcanic meteors. */
export const RyuseiKazanMeteors: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const p = c01(progress);
  const meteors = [
    { x: 220, y: 650, s: 0.75 },
    { x: 520, y: 580, s: 0.95 },
    { x: 820, y: 680, s: 0.7 },
    { x: 340, y: 920, s: 0.85 },
    { x: 700, y: 960, s: 0.9 },
  ];

  return (
    <Svg>
      {meteors.map((m, i) => {
        const drop = p * 420;
        const mx = m.x + drop * 0.25;
        const my = m.y + drop;
        return (
          <g key={i} transform={`translate(${mx} ${my}) scale(${m.s})`}>
            <line x1={-70} y1={-150} x2={0} y2={0} stroke={MAGMA_ORANGE} strokeWidth={24} strokeLinecap="round" opacity={0.65} />
            <circle cx={0} cy={0} r={54} fill={MAGMA_RED} stroke={INK} strokeWidth={7} />
            <circle cx={-8} cy={-8} r={28} fill={MAGMA_CORE} opacity={0.85} />
          </g>
        );
      })}
    </Svg>
  );
};

/** MeigoClaw: Close-range devastating magma claw thrust. */
export const MeigoClaw: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const p = c01(progress);

  return (
    <Svg opacity={p}>
      <g transform={`translate(${240 + p * 300} 960)`}>
        <path
          d="M -220 -55 L 150 -105 L 265 -55 L 185 -20 L 280 5 L 190 32 L 265 68 L 145 85 L -220 55 Z"
          fill={MAGMA_RED}
          stroke={INK}
          strokeWidth={10}
          strokeLinejoin="round"
        />
        <path d="M -165 -22 L 205 -48 M -150 5 L 220 5 M -140 32 L 205 56" stroke={MAGMA_CORE} strokeWidth={9} strokeLinecap="round" />
      </g>
    </Svg>
  );
};

/** PunkHazardSplit: Island split between volcanic magma and frozen terrain. */
export const PunkHazardSplit: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const p = c01(progress);

  return (
    <Svg opacity={p}>
      <g transform="translate(540 1040)">
        {/* Left Half: Volcanic Magma */}
        <path
          d="M -420 120 L -340 -80 L -210 -140 L -110 -40 L 0 -90 L 0 140 Z"
          fill={MAGMA_CRUST}
          stroke={INK}
          strokeWidth={8}
        />
        <path d="M -220 -130 L -190 120 M -120 -35 L -145 125" stroke={MAGMA_ORANGE} strokeWidth={12} strokeLinecap="round" />
        <ellipse cx={-210} cy={140} rx={210} ry={34} fill={MAGMA_RED} opacity={0.85} />

        {/* Right Half: Frozen Ice */}
        <path
          d="M 0 -90 L 120 -135 L 240 -60 L 350 -110 L 420 120 L 0 140 Z"
          fill="#8ad8ff"
          stroke={INK}
          strokeWidth={8}
        />
        <path d="M 120 -135 L 95 125 M 250 -60 L 235 120" stroke="#e8f8ff" strokeWidth={8} strokeLinecap="round" />
        <ellipse cx={210} cy={140} rx={210} ry={34} fill="#5ec2f5" opacity={0.85} />

        {/* Center Clash Line */}
        <line x1={0} y1={-170} x2={0} y2={170} stroke={PAPER} strokeWidth={5} strokeDasharray="14 10" />
      </g>
    </Svg>
  );
};

/** HakiClash: Armament Haki-coated fist connecting with a magma Logia body. */
export const HakiClash: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const p = c01(progress);

  return (
    <Svg opacity={p}>
      <g transform="translate(540 960)">
        {/* Magma Body Target */}
        <circle cx={140} cy={0} r={115} fill={MAGMA_RED} stroke={INK} strokeWidth={8} />
        <circle cx={140} cy={0} r={75} fill={MAGMA_ORANGE} opacity={0.8} />

        {/* Armament Haki Fist */}
        <g transform={`translate(${-220 + p * 235} 0)`}>
          <rect x={-160} y={-44} width={160} height={88} rx={16} fill="#181722" stroke="#9b5de5" strokeWidth={6} />
          <circle cx={20} cy={0} r={54} fill="#181722" stroke="#9b5de5" strokeWidth={7} />
        </g>

        {/* Impact Shockwave Ring */}
        {p > 0.4 && (
          <circle cx={40} cy={0} r={35 + (p - 0.4) * 180} fill="none" stroke={PAPER} strokeWidth={8} opacity={1 - (p - 0.4)} />
        )}
      </g>
    </Svg>
  );
};
