import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';

// ============================================================================
// MARSHALL D. TEACH (BLACKBEARD) & YAMI YAMI NO MI VISUAL LIBRARY
// Episode 03 — One Piece Devil Fruits Explained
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

// Canonical Yami Yami no Mi & Blackbeard Palette
const YAMI_BLACK = '#0b0812';
const YAMI_DEEP = '#1f1038';
const YAMI_PURPLE = '#5b2a9d';
const YAMI_VIOLET = '#9b5de5';
const YAMI_GLOW = '#c77dff';
const GOLD = '#f5c538';
const GOLD_SHADE = '#a87914';
const GOLD_LIGHT = '#ffea85';
const BB_SKIN = '#dfb99a';
const BB_SKIN_SHADE = '#b38667';
const BB_SKIN_DEEP = '#8a5f45';
const BB_COAT = '#1e202b';
const BB_COAT_LIGHT = '#313547';
const BB_COAT_DARK = '#101118';
const BB_SHIRT = '#eef1f6';
const BB_SHIRT_SHADE = '#c4cad6';
const BB_HAIR = '#16171f';
const BB_HAIR_HIGHLIGHT = '#35384a';
const BB_SASH = '#b81d28';
const BB_SASH_DARK = '#7a1118';
const STEM_DARK = '#2a3d28';
const STEM_LIGHT = '#4a6b44';

export interface YamiYamiFruitProps {
  x: number;
  y: number;
  size?: number;
  glow?: number;
  rotate?: number;
  levitate?: boolean;
  scale?: number;
  opacity?: number;
}

/** Yami Yami no Mi (Dark-Dark Fruit):
 *  - Clustered dark-purple/violet bulbous fruit with spiky flame-like lobes
 *  - Swirling Karakusa spiral patterns etched across the surface
 *  - Curled dark stem with T-shaped spiral tip
 *  - Gravitational vortex rings pulling small rock/debris specks inward
 */
export const YamiYamiFruit: React.FC<YamiYamiFruitProps> = ({
  x,
  y,
  size = 520,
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
        {/* Gravitational Darkness Halos & Inward-Pulled Debris */}
        {glow > 0.01 && (
          <g opacity={glow}>
            <circle cx={0} cy={20} r={240 * pulse} fill={YAMI_DEEP} opacity={0.45} />
            <circle
              cx={0}
              cy={20}
              r={215 * pulse}
              fill="none"
              stroke={YAMI_VIOLET}
              strokeWidth={7}
              strokeDasharray="24 16"
              opacity={0.75}
            />
            <circle
              cx={0}
              cy={20}
              r={265 * (1.08 - pulse * 0.1)}
              fill="none"
              stroke={YAMI_PURPLE}
              strokeWidth={5}
              strokeDasharray="14 22"
              opacity={0.55}
            />
            {Array.from({ length: 8 }, (_, i) => {
              const phase = ((frame * 2.2 + i * 45) % 180) / 180;
              const angle = (i * 45 + frame * 1.4) * (Math.PI / 180);
              const dist = 270 * (1 - phase * 0.65);
              const px = Math.cos(angle) * dist;
              const py = 20 + Math.sin(angle) * dist;
              return (
                <g key={i} transform={`translate(${px} ${py}) rotate(${frame * 4 + i * 30})`} opacity={1 - phase * 0.4}>
                  <polygon points="-7,-5 6,-7 8,5 -4,8" fill={i % 2 === 0 ? YAMI_GLOW : '#3a3548'} stroke={INK} strokeWidth={2.5} />
                </g>
              );
            })}
          </g>
        )}

        {/* Curled Devil Fruit Stem */}
        <path
          d="M -8 -135 C -12 -195 28 -225 56 -198 C 76 -178 52 -152 34 -165 C 22 -174 34 -192 44 -182"
          fill="none"
          stroke={INK}
          strokeWidth={18}
          strokeLinecap="round"
        />
        <path
          d="M -8 -135 C -12 -195 28 -225 56 -198 C 76 -178 52 -152 34 -165 C 22 -174 34 -192 44 -182"
          fill="none"
          stroke={STEM_DARK}
          strokeWidth={10}
          strokeLinecap="round"
        />
        <path
          d="M -8 -135 C -10 -175 10 -202 36 -202"
          fill="none"
          stroke={STEM_LIGHT}
          strokeWidth={4}
          strokeLinecap="round"
        />

        {/* Crown of Flame-Like Dark Lobes */}
        <path
          d="M -110 -80 Q -145 -130 -95 -140 Q -65 -115 -50 -145 Q -15 -170 0 -138 Q 25 -170 55 -140 Q 80 -120 105 -138 Q 145 -125 112 -75 Z"
          fill={YAMI_DEEP}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />

        {/* Main Bulbous Dark-Purple Body */}
        <path
          d="M 0 -132
             C 95 -132 162 -62 155 32
             C 148 122 86 185 0 185
             C -86 185 -148 122 -155 32
             C -162 -62 -95 -132 0 -132 Z"
          fill={YAMI_PURPLE}
          stroke={INK}
          strokeWidth={9}
        />
        {/* Deep Shadow Crescent */}
        <path
          d="M 48 -124 C 122 -94 156 -22 146 52 C 134 128 76 178 0 182 C 58 158 96 104 102 32 C 108 -38 82 -92 48 -124 Z"
          fill={YAMI_DEEP}
          opacity={0.85}
        />
        {/* Rim Highlight */}
        <path
          d="M -112 -45 C -132 2 -128 65 -95 112"
          fill="none"
          stroke={YAMI_GLOW}
          strokeWidth={8}
          strokeLinecap="round"
          opacity={0.75}
        />

        {/* Clustered Lobes & Karakusa Swirls */}
        {[
          { cx: -65, cy: -40, r: 46 },
          { cx: 65, cy: -38, r: 46 },
          { cx: 0, cy: -18, r: 52 },
          { cx: -75, cy: 52, r: 48 },
          { cx: 75, cy: 52, r: 48 },
          { cx: 0, cy: 85, r: 54 },
        ].map((lobe, idx) => (
          <g key={idx} transform={`translate(${lobe.cx} ${lobe.cy})`}>
            <circle cx={0} cy={0} r={lobe.r} fill="none" stroke={INK} strokeWidth={5} opacity={0.45} />
            <path
              d={`M ${-lobe.r * 0.45} ${-lobe.r * 0.15}
                  C ${-lobe.r * 0.45} ${-lobe.r * 0.55}, ${lobe.r * 0.45} ${-lobe.r * 0.55}, ${lobe.r * 0.45} 0
                  C ${lobe.r * 0.45} ${lobe.r * 0.45}, ${-lobe.r * 0.25} ${lobe.r * 0.45}, ${-lobe.r * 0.25} ${lobe.r * 0.08}
                  C ${-lobe.r * 0.25} ${-lobe.r * 0.15}, ${lobe.r * 0.12} ${-lobe.r * 0.15}, ${lobe.r * 0.12} ${lobe.r * 0.06}`}
              fill="none"
              stroke={YAMI_BLACK}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <path
              d={`M ${-lobe.r * 0.4} ${-lobe.r * 0.15}
                  C ${-lobe.r * 0.4} ${-lobe.r * 0.5}, ${lobe.r * 0.4} ${-lobe.r * 0.5}, ${lobe.r * 0.4} 0`}
              fill="none"
              stroke={YAMI_GLOW}
              strokeWidth={2.5}
              strokeLinecap="round"
              opacity={0.7}
            />
          </g>
        ))}
      </g>
    </Svg>
  );
};

export interface BlackbeardProps {
  x: number;
  y: number;
  size?: number;
  expression?: 'grin' | 'serious' | 'pain';
  pose?: 'stand' | 'kurouzu' | 'pain';
  bandana?: boolean;
  darknessHand?: boolean;
  scale?: number;
  flip?: boolean;
  opacity?: number;
}

/** Marshall D. Teach (Blackbeard):
 *  - Broad, imposing build with captain's coat, open chest, red waist sash, gold rings
 *  - Shaggy black hair, black pirate bandana, thick black beard
 *  - Signature missing-teeth grin, serious glare, or amplified-pain grimace
 *  - Optional swirling darkness hand for Kurouzu / Yami Yami no Mi activation
 */
export const Blackbeard: React.FC<BlackbeardProps> = ({
  x,
  y,
  size = 760,
  expression = 'grin',
  pose = 'stand',
  bandana = true,
  darknessHand = false,
  scale = 1,
  flip = false,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;

  const breath = Math.sin(frame / 10) * 3;
  const vortexSpin = frame * 9;
  const tendrilWave = Math.sin(frame / 5) * 14;

  return (
    <Svg opacity={opacity}>
      <g transform={place(x, y + breath, size * scale, 700, 600, flip)}>
        {/* === LAYER 1: SWIRLING YAMI YAMI DARKNESS TENDRILS === */}
        {darknessHand && (
          <g opacity={0.92}>
            <circle cx={300} cy={380} r={255 + Math.sin(frame / 4) * 14} fill={YAMI_DEEP} opacity={0.45} />
            {/* Left Jagged Darkness Plume */}
            <path
              d={`M 120 620 Q ${20 + tendrilWave} 480 65 340 Q 95 250 155 215 Q 130 295 165 360 Q 115 415 145 505 Z`}
              fill={YAMI_BLACK}
              stroke={YAMI_VIOLET}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <path
              d={`M 95 540 Q ${48 + tendrilWave} 430 88 320`}
              fill="none"
              stroke={YAMI_GLOW}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={0.7}
            />
            {/* Right Jagged Darkness Plume */}
            <path
              d={`M 480 620 Q ${580 - tendrilWave} 480 535 340 Q 505 250 445 215 Q 470 295 435 360 Q 485 415 455 505 Z`}
              fill={YAMI_BLACK}
              stroke={YAMI_VIOLET}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <path
              d={`M 505 540 Q ${552 - tendrilWave} 430 512 320`}
              fill="none"
              stroke={YAMI_GLOW}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={0.7}
            />
          </g>
        )}

        {/* === LAYER 2: CAPTAIN'S COAT (BACK MANTLE & STANDING COLLAR) === */}
        <path
          d="M 55 295 L 10 695 L 590 695 L 545 295 Q 430 245 300 245 Q 170 245 55 295 Z"
          fill={BB_COAT_DARK}
          stroke={INK}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        <path
          d="M 75 300 L 35 690 L 565 690 L 525 300 Q 420 258 300 258 Q 180 258 75 300 Z"
          fill={BB_COAT}
          stroke={BB_COAT_LIGHT}
          strokeWidth={4}
        />
        {/* High Standing Pirate Collar */}
        <path d="M 162 275 L 138 188 L 210 225 L 218 282 Z" fill={BB_COAT_LIGHT} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 438 275 L 462 188 L 390 225 L 382 282 Z" fill={BB_COAT_LIGHT} stroke={INK} strokeWidth={6} strokeLinejoin="round" />

        {/* === LAYER 3: BROAD CHEST, OPEN WHITE PIRATE SHIRT & MUSCLE ANATOMY === */}
        {/* Open White Pirate Shirt Sleeves/Edges */}
        <path
          d="M 155 298 L 135 680 L 465 680 L 445 298 Q 370 270 300 270 Q 230 270 155 298 Z"
          fill={BB_SHIRT}
          stroke={INK}
          strokeWidth={7}
        />
        {/* Shirt Shading Folds */}
        <path d="M 165 360 L 185 570 M 435 360 L 415 570" stroke={BB_SHIRT_SHADE} strokeWidth={8} strokeLinecap="round" />

        {/* Bare Broad Muscular Chest (V-Opening) */}
        <path
          d="M 205 282 L 195 575 L 405 575 L 395 282 Q 350 268 300 268 Q 250 268 205 282 Z"
          fill={BB_SKIN}
          stroke={INK}
          strokeWidth={6}
        />
        {/* Collarbones & Deep Chest Shading */}
        <path d="M 205 312 Q 252 332 290 322" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M 395 312 Q 348 332 310 322" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path
          d="M 218 395 Q 258 432 298 412 Q 342 432 382 395"
          fill="none"
          stroke={BB_SKIN_SHADE}
          strokeWidth={8}
          strokeLinecap="round"
        />
        <path d="M 300 412 L 300 545" stroke={BB_SKIN_DEEP} strokeWidth={5} strokeLinecap="round" />
        {/* Chest Hair Curls */}
        <path
          d="M 242 428 Q 262 452 288 442 Q 300 468 312 442 Q 338 452 358 428 Q 346 488 300 512 Q 254 488 242 428 Z"
          fill={BB_HAIR}
          opacity={0.78}
        />

        {/* Open Captain's Coat Lapels with Gold Trim & Buttons */}
        <path d="M 108 292 L 214 295 L 188 695 L 82 695 Z" fill={BB_COAT_LIGHT} stroke={INK} strokeWidth={7} />
        <path d="M 492 292 L 386 295 L 412 695 L 518 695 Z" fill={BB_COAT_LIGHT} stroke={INK} strokeWidth={7} />
        {/* Gold Coat Buttons */}
        {[350, 425, 500].map((by) => (
          <g key={by}>
            <circle cx={178} cy={by} r={11} fill={GOLD} stroke={INK} strokeWidth={3.5} />
            <circle cx={422} cy={by} r={11} fill={GOLD} stroke={INK} strokeWidth={3.5} />
          </g>
        ))}

        {/* Golden Fringed Pirate Epaulets */}
        <g>
          <path d="M 80 288 Q 140 250 205 278 L 190 314 Q 130 296 72 322 Z" fill={GOLD} stroke={INK} strokeWidth={5} />
          <path d="M 520 288 Q 460 250 395 278 L 410 314 Q 470 296 528 322 Z" fill={GOLD} stroke={INK} strokeWidth={5} />
        </g>

        {/* Red Waist Sash & Iconic Three Flintlock Pistols */}
        <path d="M 160 568 Q 300 595 440 568 L 452 678 Q 300 700 148 678 Z" fill={BB_SASH} stroke={INK} strokeWidth={7} />
        <path d="M 156 618 Q 300 644 444 618" fill="none" stroke={BB_SASH_DARK} strokeWidth={7} />
        {/* Flintlock Pistol Grips Tucked in Sash */}
        {[
          { px: 235, rot: -22 },
          { px: 300, rot: -5 },
          { px: 365, rot: 18 },
        ].map(({ px, rot }, idx) => (
          <g key={idx} transform={`translate(${px} 588) rotate(${rot})`}>
            <path d="M -14 -32 Q 0 -46 16 -30 L 12 22 L -12 22 Z" fill="#6e4228" stroke={INK} strokeWidth={4} />
            <circle cx={1} cy={-32} r={8} fill={GOLD} stroke={INK} strokeWidth={3} />
          </g>
        ))}

        {/* Gold & Crimson Bead Necklaces */}
        <path d="M 225 292 Q 300 365 375 292" fill="none" stroke={INK} strokeWidth={4} />
        {[
          { cx: 238, cy: 312, c: GOLD },
          { cx: 262, cy: 332, c: MANGA_SPOT },
          { cx: 288, cy: 342, c: GOLD },
          { cx: 314, cy: 342, c: MANGA_SPOT },
          { cx: 340, cy: 332, c: GOLD },
          { cx: 362, cy: 312, c: MANGA_SPOT },
        ].map((b, idx) => (
          <circle key={idx} cx={b.cx} cy={b.cy} r={10} fill={b.c} stroke={INK} strokeWidth={3} />
        ))}

        {/* === LAYER 4: THICK NECK, WILD CURLY MANE & BROAD JAW === */}
        <rect x={246} y={214} width={108} height={82} fill={BB_SKIN_SHADE} stroke={INK} strokeWidth={6} />

        {/* Voluminous Curly Black Hair (Back) */}
        <g>
          <path
            d="M 185 110
               Q 130 140 138 195
               Q 118 230 142 272
               Q 138 312 182 318
               L 418 318
               Q 462 312 458 272
               Q 482 230 462 195
               Q 470 140 415 110 Z"
            fill={BB_HAIR}
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          {/* Curl Highlights */}
          <path d="M 155 190 Q 145 215 162 240 M 156 260 Q 150 285 170 298" fill="none" stroke={BB_HAIR_HIGHLIGHT} strokeWidth={5} strokeLinecap="round" />
          <path d="M 445 190 Q 455 215 438 240 M 444 260 Q 450 285 430 298" fill="none" stroke={BB_HAIR_HIGHLIGHT} strokeWidth={5} strokeLinecap="round" />
        </g>

        {/* Ears & Gold Hoop Earrings */}
        <path d="M 192 172 Q 165 168 168 206 Q 172 236 198 230 Z" fill={BB_SKIN} stroke={INK} strokeWidth={5} />
        <path d="M 408 172 Q 435 168 432 206 Q 428 236 402 230 Z" fill={BB_SKIN} stroke={INK} strokeWidth={5} />
        <circle cx={178} cy={234} r={10} fill="none" stroke={GOLD} strokeWidth={5} />
        <circle cx={422} cy={234} r={10} fill="none" stroke={GOLD} strokeWidth={5} />

        {/* Broad Heavy-Set Face & Square Jaw */}
        <path
          d="M 192 135
             Q 192 84 300 82
             Q 408 84 408 135
             Q 418 242 378 288
             Q 340 326 300 326
             Q 260 326 222 288
             Q 182 242 192 135 Z"
          fill={BB_SKIN}
          stroke={INK}
          strokeWidth={7}
        />
        {/* Cheekbone & Laugh Line Shading */}
        <path d="M 218 228 Q 232 242 236 262" fill="none" stroke={BB_SKIN_SHADE} strokeWidth={5} strokeLinecap="round" />
        <path d="M 382 228 Q 368 242 364 262" fill="none" stroke={BB_SKIN_SHADE} strokeWidth={5} strokeLinecap="round" />

        {/* === LAYER 5: ICONIC BUSHY MULTI-TUFTED BLACKBEARD === */}
        <path
          d="M 200 226
             Q 216 250 250 245
             Q 300 258 350 245
             Q 384 250 400 226
             Q 418 282 388 320
             Q 372 345 352 336
             Q 335 362 300 356
             Q 265 362 248 336
             Q 228 345 212 320
             Q 182 282 200 226 Z"
          fill={BB_HAIR}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        {/* Beard Texture & Gold Beard Rings */}
        <path d="M 248 312 L 248 338 M 300 318 L 300 354 M 352 312 L 352 338" stroke={BB_HAIR_HIGHLIGHT} strokeWidth={4} strokeLinecap="round" />
        <rect x={241} y={325} width={14} height={8} rx={3} fill={GOLD} stroke={INK} strokeWidth={2.5} />
        <rect x={293} y={336} width={14} height={8} rx={3} fill={GOLD} stroke={INK} strokeWidth={2.5} />
        <rect x={345} y={325} width={14} height={8} rx={3} fill={GOLD} stroke={INK} strokeWidth={2.5} />

        {/* Pirate Bandana with Pattern & Ties */}
        {bandana && (
          <g>
            <path
              d="M 186 134 Q 300 84 414 134 L 406 78 Q 300 38 194 78 Z"
              fill={BB_COAT_LIGHT}
              stroke={INK}
              strokeWidth={6}
              strokeLinejoin="round"
            />
            <path d="M 215 102 Q 300 72 385 102" fill="none" stroke={BB_COAT_DARK} strokeWidth={5} />
            {/* Subtle White Bandana Dots */}
            <circle cx={238} cy={92} r={4} fill={PAPER} opacity={0.6} />
            <circle cx={298} cy={78} r={4.5} fill={PAPER} opacity={0.6} />
            <circle cx={358} cy={90} r={4} fill={PAPER} opacity={0.6} />
            {/* Bandana Side Ties */}
            <path d="M 410 110 L 465 92 L 456 120 Z M 408 124 L 462 134 L 446 154 Z" fill={BB_COAT_LIGHT} stroke={INK} strokeWidth={5} />
          </g>
        )}

        {/* Jagged Front Hair Locks */}
        <path
          d="M 188 126 L 208 162 L 234 128 L 264 156 L 300 124 L 336 156 L 366 128 L 392 162 L 412 126"
          fill="none"
          stroke={INK}
          strokeWidth={11}
          strokeLinecap="round"
        />

        {/* Broad, Crooked / Hooked Nose */}
        <path
          d="M 290 168 L 278 214 Q 300 230 322 214 L 310 168"
          fill={BB_SKIN_SHADE}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path d="M 284 212 Q 290 218 296 212 M 304 212 Q 310 218 316 212" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />

        {/* Heavy Brow & Fierce Eyes */}
        {expression === 'pain' ? (
          <g>
            <path d="M 222 158 L 276 176 L 226 192" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 378 158 L 324 176 L 374 192" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 216 140 Q 208 156 218 162" fill="none" stroke={PAPER} strokeWidth={4} />
          </g>
        ) : (
          <g>
            <path d="M 218 150 L 280 168 M 382 150 L 320 168" stroke={INK} strokeWidth={11} strokeLinecap="round" />
            <path d="M 226 170 Q 252 164 276 176 Q 252 190 226 178 Z" fill="#ffffff" stroke={INK} strokeWidth={4.5} />
            <path d="M 374 170 Q 348 164 324 176 Q 348 190 374 178 Z" fill="#ffffff" stroke={INK} strokeWidth={4.5} />
            <circle cx={252} cy={176} r={6.5} fill={INK} />
            <circle cx={348} cy={176} r={6.5} fill={INK} />
            <circle cx={250} cy={174} r={2} fill="#ffffff" />
            <circle cx={346} cy={174} r={2} fill="#ffffff" />
          </g>
        )}

        {/* === LAYER 6: SIGNATURE WIDE MISSING-TEETH GRIN ("ZEHAHAHA!") === */}
        {expression === 'grin' && (
          <g>
            <path
              d="M 234 252 Q 300 238 366 252 Q 354 302 300 306 Q 246 302 234 252 Z"
              fill="#420c14"
              stroke={INK}
              strokeWidth={5}
            />
            {/* Tongue */}
            <path d="M 264 294 Q 300 278 336 294 Q 300 306 264 294 Z" fill="#a83242" />
            {/* Canon Missing-Teeth Pattern */}
            <rect x={244} y={251} width={17} height={15} rx={2} fill="#ffffff" stroke={INK} strokeWidth={2.5} />
            <rect x={280} y={248} width={18} height={15} rx={2} fill="#ffffff" stroke={INK} strokeWidth={2.5} />
            <rect x={318} y={249} width={17} height={15} rx={2} fill="#ffffff" stroke={INK} strokeWidth={2.5} />
            <rect x={262} y={284} width={17} height={14} rx={2} fill="#ffffff" stroke={INK} strokeWidth={2.5} />
            <rect x={301} y={284} width={18} height={14} rx={2} fill="#ffffff" stroke={INK} strokeWidth={2.5} />
            <rect x={338} y={279} width={15} height={14} rx={2} fill="#ffffff" stroke={INK} strokeWidth={2.5} />
          </g>
        )}
        {expression === 'serious' && (
          <path d="M 258 264 Q 300 256 342 264" fill="none" stroke={PAPER} strokeWidth={6} strokeLinecap="round" />
        )}
        {expression === 'pain' && (
          <g>
            <path
              d="M 244 256 Q 300 234 356 256 Q 350 298 300 302 Q 250 298 244 256 Z"
              fill="#6e1620"
              stroke={PAPER}
              strokeWidth={4}
            />
            <path d="M 252 270 L 348 270" stroke="#ffffff" strokeWidth={6} strokeDasharray="14 6" />
          </g>
        )}

        {/* === LAYER 7: KUROUZU DARKNESS HAND & GOLD RINGS === */}
        {pose === 'kurouzu' && (
          <g transform="translate(468 415)">
            <path d="M -85 45 L 0 0 L 20 40 L -65 85 Z" fill={BB_SKIN} stroke={INK} strokeWidth={7} />
            <circle cx={28} cy={10} r={44} fill={BB_SKIN} stroke={INK} strokeWidth={7} />
            <circle cx={10} cy={-16} r={9} fill={GOLD} stroke={INK} strokeWidth={3} />
            <circle cx={34} cy={-22} r={9} fill={GOLD} stroke={INK} strokeWidth={3} />
            <circle cx={54} cy={-6} r={9} fill={GOLD} stroke={INK} strokeWidth={3} />
            <g transform={`translate(28 10) rotate(${vortexSpin})`}>
              <circle cx={0} cy={0} r={64} fill={YAMI_BLACK} opacity={0.92} />
              <circle cx={0} cy={0} r={80} fill="none" stroke={YAMI_GLOW} strokeWidth={6} strokeDasharray="20 14" />
              <path
                d="M -48 0 C -48 -48, 48 -48, 48 0 C 48 34, -26 34, -26 0"
                fill="none"
                stroke={YAMI_VIOLET}
                strokeWidth={7}
                strokeLinecap="round"
              />
            </g>
          </g>
        )}
      </g>
    </Svg>
  );
};

/** DarknessVortex:
 *  Spreading black-purple darkness across the ground with gravitational suction lines
 *  and debris/buildings/light streaks pulled inward.
 */
export const DarknessVortex: React.FC<{
  cx?: number;
  cy?: number;
  radius?: number;
  progress?: number;
}> = ({ cx = 540, cy = 1120, radius = 500, progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);
  if (p <= 0.01) return null;

  const r = radius * p;

  return (
    <Svg>
      {/* Spreading Darkness Pool */}
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.44} fill={YAMI_BLACK} stroke={YAMI_VIOLET} strokeWidth={6} />
      <ellipse cx={cx} cy={cy} rx={r * 0.78} ry={r * 0.32} fill={YAMI_DEEP} opacity={0.85} />
      <ellipse cx={cx} cy={cy} rx={r * 0.45} ry={r * 0.18} fill={YAMI_BLACK} />

      {/* Swirling Spiral Rings */}
      <g transform={`translate(${cx} ${cy}) rotate(${frame * 4})`}>
        <ellipse cx={0} cy={0} rx={r * 0.88} ry={r * 0.36} fill="none" stroke={YAMI_GLOW} strokeWidth={5} strokeDasharray="34 24" opacity={0.75} />
        <ellipse cx={0} cy={0} rx={r * 0.62} ry={r * 0.25} fill="none" stroke={YAMI_PURPLE} strokeWidth={7} strokeDasharray="24 18" opacity={0.85} />
      </g>

      {/* Debris, Rocks & Light Streaks Being Pulled Inward */}
      {Array.from({ length: 14 }, (_, i) => {
        const speed = 1.8 + (i % 4) * 0.5;
        const t = ((frame * speed + i * 27) % 100) / 100;
        const angle = (i * 25.7 + t * 40) * (Math.PI / 180);
        const startDist = radius * 1.15;
        const dist = startDist * (1 - t * 0.85);
        const px = cx + Math.cos(angle) * dist;
        const py = cy + Math.sin(angle) * dist * 0.55 - (1 - t) * 180;
        const sz = (1 - t * 0.5) * (16 + (i % 3) * 8);
        return (
          <g key={i} opacity={(1 - t * 0.65) * p}>
            <line
              x1={px}
              y1={py}
              x2={px + (cx - px) * 0.18}
              y2={py + (cy - py) * 0.18}
              stroke={i % 3 === 0 ? YAMI_GLOW : '#88889a'}
              strokeWidth={3}
            />
            <polygon
              points={`${px - sz},${py - sz * 0.5} ${px + sz * 0.6},${py - sz * 0.8} ${px + sz},${py + sz * 0.5} ${px - sz * 0.4},${py + sz * 0.7}`}
              fill={i % 2 === 0 ? '#2b2538' : '#4a435c'}
              stroke={INK}
              strokeWidth={3}
            />
          </g>
        );
      })}
    </Svg>
  );
};

/** LiberationBlast:
 *  Crushed debris and dark-purple shockwaves erupting outward from the darkness.
 */
export const LiberationBlast: React.FC<{
  cx?: number;
  cy?: number;
  progress?: number;
}> = ({ cx = 540, cy = 1100, progress = 1 }) => {
  const p = c01(progress);
  if (p <= 0.01) return null;

  return (
    <Svg>
      {/* Expanding Shockwave Rings */}
      <circle cx={cx} cy={cy} r={120 + p * 480} fill="none" stroke={YAMI_GLOW} strokeWidth={12 * (1 - p * 0.6)} opacity={1 - p * 0.5} />
      <circle cx={cx} cy={cy} r={60 + p * 360} fill="none" stroke={MANGA_SPOT} strokeWidth={8 * (1 - p * 0.5)} opacity={1 - p * 0.4} />

      {/* Outward Erupting Crushed Debris */}
      {Array.from({ length: 16 }, (_, i) => {
        const angle = (-165 + i * 10 + (random(`lib-${i}`) - 0.5) * 6) * (Math.PI / 180);
        const dist = 90 + p * (480 + (i % 3) * 110);
        const px = cx + Math.cos(angle) * dist;
        const py = cy + Math.sin(angle) * dist;
        const sz = 22 + (i % 4) * 10;
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${p * 220 + i * 35})`} opacity={1 - p * 0.25}>
            <polygon
              points={`${-sz},${-sz * 0.6} ${sz * 0.7},${-sz} ${sz},${sz * 0.5} ${-sz * 0.5},${sz * 0.8}`}
              fill={i % 3 === 0 ? YAMI_PURPLE : '#3c3648'}
              stroke={INK}
              strokeWidth={4}
            />
          </g>
        );
      })}
    </Svg>
  );
};

/** KurouzuPull:
 *  Dark gravitational vortex stream pulling a fiery Devil Fruit user toward Blackbeard,
 *  canceling their elemental aura on contact.
 */
export const KurouzuPull: React.FC<{
  pull?: number;
  nullified?: number;
}> = ({ pull = 1, nullified = 0 }) => {
  const frame = useCurrentFrame();
  const p = c01(pull);
  const n = c01(nullified);

  // Opponent starts on left (x=180, y=900) and is dragged toward Blackbeard's hand (x=660, y=960)
  const oppX = 190 + p * 410;
  const oppY = 890 + p * 65 + Math.sin(frame / 2) * (1 - n) * 6;
  const flameOpacity = Math.max(0, 1 - n * 1.15);

  return (
    <Svg>
      {/* Suction Stream Lines */}
      {Array.from({ length: 6 }, (_, i) => {
        const yOff = (i - 2.5) * 34;
        return (
          <path
            key={i}
            d={`M ${oppX - 20} ${oppY + yOff} Q ${(oppX + 700) / 2} ${oppY + yOff * 0.4} 700 950`}
            fill="none"
            stroke={i % 2 === 0 ? YAMI_GLOW : YAMI_PURPLE}
            strokeWidth={6}
            strokeDasharray="28 18"
            strokeDashoffset={-frame * 14}
            opacity={0.8}
          />
        );
      })}

      {/* Pulled Opponent Silhouette */}
      <g transform={`translate(${oppX} ${oppY})`}>
        {/* Elemental Flame Aura (Vanishes on Contact!) */}
        {flameOpacity > 0.02 && (
          <g opacity={flameOpacity}>
            <path
              d="M -60 70 Q -95 -20 -40 -95 Q 0 -140 45 -90 Q 95 -20 60 70 Z"
              fill="#ff7b00"
              opacity={0.75}
            />
            <path
              d="M -40 50 Q -60 -15 -20 -70 Q 10 -100 35 -60 Q 60 -10 40 50 Z"
              fill="#ffd000"
              opacity={0.85}
            />
          </g>
        )}
        {/* Opponent Body */}
        <circle cx={0} cy={-48} r={34} fill="#23232c" stroke={INK} strokeWidth={6} />
        <path d="M -46 75 L -34 -12 L 34 -12 L 46 75 Z" fill="#23232c" stroke={INK} strokeWidth={6} />
      </g>

      {/* Contact Nullification Burst */}
      {n > 0.05 && (
        <g transform="translate(650 945)" opacity={1 - n * 0.15}>
          <circle cx={0} cy={0} r={40 + n * 130} fill="none" stroke={MANGA_SPOT} strokeWidth={10} />
          <circle cx={0} cy={0} r={20 + n * 85} fill="none" stroke={PAPER} strokeWidth={5} strokeDasharray="16 12" />
        </g>
      )}
    </Svg>
  );
};

/** FireImpact:
 *  Blazing fire blast hitting Blackbeard directly (showing he cannot become intangible).
 */
export const FireImpact: React.FC<{
  x?: number;
  y?: number;
  progress?: number;
}> = ({ x = 500, y = 950, progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);
  if (p <= 0.01) return null;

  const flicker = 1 + Math.sin(frame / 2) * 0.08;

  return (
    <Svg>
      <g transform={`translate(${x} ${y}) scale(${p * flicker})`}>
        <path
          d="M -220 -120 Q -90 -240 20 -150 Q 150 -250 220 -80 Q 280 50 160 150 Q 20 230 -130 150 Q -260 60 -220 -120 Z"
          fill="#ff6a00"
          stroke={INK}
          strokeWidth={8}
          opacity={0.9}
        />
        <path
          d="M -140 -70 Q -40 -160 30 -90 Q 110 -150 150 -40 Q 180 40 90 100 Q 0 150 -90 95 Q -170 30 -140 -70 Z"
          fill="#ffbe0b"
          opacity={0.92}
        />
        <circle cx={0} cy={0} r={65} fill="#ffffff" opacity={0.75} />
      </g>
    </Svg>
  );
};
