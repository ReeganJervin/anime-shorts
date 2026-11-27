import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';

// ============================================================================
// EDWARD NEWGATE (WHITEBEARD) & GURA GURA NO MI MASTER VECTOR LIBRARY
// Premium 2D Manga/Anime Art Style - True to One Piece Canon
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

// Canonical Color Palette
const WB_SKIN = '#edd1ba';
const WB_SKIN_SHADOW = '#c79f82';
const WB_SKIN_DEEP = '#9c7358';
const WB_SCAR = '#a6443c';
const WB_SCAR_CORE = '#6e2b25';
const GOLD = '#f5c538';
const GOLD_SHADOW = '#ab7a16';
const GOLD_LIGHT = '#ffea85';
const COAT_WHITE = '#fcfdfe';
const COAT_SHADE = '#cbd2dc';
const COAT_DARK = '#96a0b0';
const NAVY_LAPEL = '#1a2238';
const BANDANA_BLACK = '#18191f';
const BANDANA_SHINE = '#313442';
const QUAKE_CORE = '#ffffff';
const QUAKE_NEON = '#6fe7ff';
const QUAKE_GLOW = '#38b6ff';
const QUAKE_DEEP = '#10528a';

export interface WhitebeardProps {
  x: number;
  y: number;
  size?: number;
  pose?: 'stand' | 'punch' | 'hold-weapon';
  coat?: boolean;
  bandana?: boolean;
  quakeFist?: boolean;
  scale?: number;
  flip?: boolean;
  opacity?: number;
}

/** Edward Newgate ("Whitebeard") - Emperor of the Sea:
 *  - Massive chiseled jaw with cleft chin and veteran battle creases
 *  - Majestic stark white crescent mustache curving upward to eye level
 *  - Tightly wrapped black pirate bandana with ties
 *  - Fierce amber eyes with intense manga linework and heavy brow
 *  - Colossal muscular physique with traps, pecs, abs, and giant crossed scars
 *  - Iconic Captain's coat with navy lapels, large gold buttons, and golden fringed epaulets
 */
export const Whitebeard: React.FC<WhitebeardProps> = ({
  x,
  y,
  size = 780,
  pose = 'stand',
  coat = true,
  bandana = true,
  quakeFist = false,
  scale = 1,
  flip = false,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;

  const breath = Math.sin(frame / 10) * 3;
  const coatWave = Math.sin(frame / 6) * 6;

  return (
    <Svg opacity={opacity}>
      <g transform={place(x, y + breath, size * scale, 700, 600, flip)}>
        {/* === LAYER 1: CAPTAIN'S COAT (Back Mantle & Billowing Flaps) === */}
        {coat && (
          <g id="wb-coat-back">
            {/* Deep shadow interior */}
            <path
              d={`M 40 270
                  C -10 390 -50 560 -20 750
                  L 620 750
                  C 650 560 610 390 560 270
                  C 500 290 400 260 300 260
                  C 200 260 100 290 40 270 Z`}
              fill={COAT_DARK}
              stroke={INK}
              strokeWidth={7}
            />
            {/* Main white coat body with billowing ripples */}
            <path
              d={`M 55 275
                  C 10 380 -20 540 ${10 + coatWave} 740
                  L 590 740
                  C 620 540 590 380 545 275
                  C 480 290 390 270 300 270
                  C 210 270 120 290 55 275 Z`}
              fill={COAT_SHADE}
              stroke={INK}
              strokeWidth={6}
            />
            <path
              d={`M 75 280
                  C 35 380 10 530 ${35 + coatWave} 730
                  L 565 730
                  C 590 530 565 380 525 280
                  C 460 295 380 275 300 275
                  C 220 275 140 295 75 280 Z`}
              fill={COAT_WHITE}
              stroke={INK}
              strokeWidth={5}
            />

            {/* High standing collar behind neck */}
            <path
              d="M 170 240 C 150 160 160 120 180 90 L 220 140 L 220 220 Z"
              fill={NAVY_LAPEL}
              stroke={INK}
              strokeWidth={6}
            />
            <path
              d="M 430 240 C 450 160 440 120 420 90 L 380 140 L 380 220 Z"
              fill={NAVY_LAPEL}
              stroke={INK}
              strokeWidth={6}
            />
          </g>
        )}

        {/* === LAYER 2: MASSIVE TORSO & ANATOMY === */}
        <g id="wb-body">
          {/* Colossal Traps & Neck */}
          <path
            d="M 140 320
               C 150 200 200 170 300 170
               C 400 170 450 200 460 320
               L 480 480
               C 480 620 420 720 300 720
               C 180 720 120 620 120 480 Z"
            fill={WB_SKIN}
            stroke={INK}
            strokeWidth={8}
            strokeLinejoin="round"
          />

          {/* Neck shading and deep throat hollow */}
          <path
            d="M 220 230
               L 300 280
               L 380 230
               L 360 210
               L 240 210 Z"
            fill={WB_SKIN_SHADOW}
          />
          <path d="M 270 235 L 290 270 L 310 270 L 330 235" stroke={WB_SKIN_DEEP} strokeWidth={4} fill="none" />

          {/* Clavicles (Collarbones) */}
          <path d="M 180 270 Q 240 290 285 282" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />
          <path d="M 420 270 Q 360 290 315 282" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />
          <path d="M 180 278 Q 240 298 285 288" stroke={WB_SKIN_SHADOW} strokeWidth={8} strokeLinecap="round" fill="none" />
          <path d="M 420 278 Q 360 298 315 288" stroke={WB_SKIN_SHADOW} strokeWidth={8} strokeLinecap="round" fill="none" />

          {/* Massive Pectoral Muscles */}
          {/* Left Pec */}
          <path
            d="M 155 360
               C 180 440 270 445 295 400
               L 295 285
               C 230 285 170 310 155 360 Z"
            fill={WB_SKIN}
            stroke={INK}
            strokeWidth={6}
          />
          {/* Right Pec */}
          <path
            d="M 445 360
               C 420 440 330 445 305 400
               L 305 285
               C 370 285 430 310 445 360 Z"
            fill={WB_SKIN}
            stroke={INK}
            strokeWidth={6}
          />
          {/* Pec Under-Shading */}
          <path d="M 170 380 C 200 445 280 445 295 405" stroke={WB_SKIN_DEEP} strokeWidth={6} fill="none" />
          <path d="M 430 380 C 400 445 320 445 305 405" stroke={WB_SKIN_DEEP} strokeWidth={6} fill="none" />
          {/* Sternum Center Line */}
          <line x1={300} y1={285} x2={300} y2={540} stroke={INK} strokeWidth={6} strokeLinecap="round" />

          {/* Chiseled Abs & Serratus Anterior Rib Muscles */}
          <path d="M 230 450 Q 300 470 370 450" stroke={INK} strokeWidth={5} fill="none" />
          <path d="M 235 520 Q 300 540 365 520" stroke={INK} strokeWidth={5} fill="none" />
          <path d="M 245 590 Q 300 610 355 590" stroke={INK} strokeWidth={5} fill="none" />
          {/* Rib serrations */}
          <path d="M 160 460 L 200 480 M 165 510 L 205 530 M 175 560 L 210 580" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d="M 440 460 L 400 480 M 435 510 L 395 530 M 425 560 L 390 580" stroke={INK} strokeWidth={4} strokeLinecap="round" />

          {/* === THE ICONIC MASSIVE CROSSED SCARS === */}
          {/* Diagonal 1: Top-Left to Bottom-Right */}
          <path d="M 180 340 Q 280 415 390 485" stroke={WB_SCAR} strokeWidth={16} strokeLinecap="round" />
          <path d="M 180 340 Q 280 415 390 485" stroke={WB_SCAR_CORE} strokeWidth={8} strokeLinecap="round" />
          {/* Diagonal 2: Top-Right to Bottom-Left */}
          <path d="M 410 330 Q 300 420 190 495" stroke={WB_SCAR} strokeWidth={16} strokeLinecap="round" />
          <path d="M 410 330 Q 300 420 190 495" stroke={WB_SCAR_CORE} strokeWidth={8} strokeLinecap="round" />
          {/* Stitches across the scars */}
          {[
            [210, 360, 225, 385],
            [250, 385, 265, 410],
            [335, 440, 350, 465],
            [370, 460, 385, 485],
            [380, 350, 365, 375],
            [345, 380, 330, 405],
            [255, 445, 240, 470],
            [220, 470, 205, 495],
          ].map(([x1, y1, x2, y2], idx) => (
            <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          ))}

          {/* Waist Sash & Golden Studded Belt */}
          <path d="M 160 670 Q 300 705 440 670 L 445 725 Q 300 750 155 725 Z" fill="#201a24" stroke={INK} strokeWidth={7} />
          <path d="M 175 682 Q 300 715 425 682" stroke={GOLD} strokeWidth={5} fill="none" />
          <circle cx={300} cy={698} r={16} fill={GOLD} stroke={INK} strokeWidth={4} />
          <circle cx={300} cy={698} r={8} fill={GOLD_SHADOW} />
        </g>

        {/* === LAYER 3: ARMS & FISTS === */}
        <g id="wb-arms">
          {/* Left Arm (Relaxed or Flexed) */}
          <path
            d="M 450 310
               C 540 330 580 430 550 540
               C 520 630 470 650 430 630
               L 410 530"
            fill={WB_SKIN}
            stroke={INK}
            strokeWidth={8}
            strokeLinejoin="round"
          />
          {/* Left Bicep striations */}
          <path d="M 470 390 C 510 420 530 470 510 510" stroke={WB_SKIN_DEEP} strokeWidth={6} fill="none" />
          {/* Left Forearm Band / Wrist Guard */}
          <rect x={425} y={570} width={100} height={40} rx={8} fill="#242129" stroke={INK} strokeWidth={6} transform="rotate(15 475 590)" />

          {/* Right Arm */}
          {pose === 'punch' ? (
            // Cocked & Forward Punch Stance
            <g id="wb-punch-arm">
              {/* Massive shoulder and bicep pulled forward */}
              <path
                d="M 150 300
                   C 80 270 20 320 30 420
                   C 40 480 100 520 150 470 Z"
                fill={WB_SKIN}
                stroke={INK}
                strokeWidth={8}
                strokeLinejoin="round"
              />
              {/* Forearm driving toward the camera */}
              <path
                d="M 50 420
                   C 30 380 -20 380 -80 420
                   C -110 460 -95 530 -30 545
                   C 35 555 70 490 50 420 Z"
                fill={WB_SKIN}
                stroke={INK}
                strokeWidth={8}
                strokeLinejoin="round"
              />
              {/* Vascular Forearm Vein */}
              <path d="M 30 450 Q -20 440 -50 470" fill="none" stroke={WB_SKIN_DEEP} strokeWidth={5} strokeLinecap="round" />
              {/* Dark Leather Wrist Cuff with Gold Buckles */}
              <g transform="translate(-65 470) rotate(-25)">
                <rect x={-20} y={-35} width={40} height={70} rx={6} fill="#201f26" stroke={INK} strokeWidth={5} />
                <rect x={-8} y={-25} width={16} height={14} rx={3} fill={GOLD} stroke={INK} strokeWidth={3} />
                <rect x={-8} y={10} width={16} height={14} rx={3} fill={GOLD} stroke={INK} strokeWidth={3} />
              </g>

              {/* Massive Clenched Fist */}
              <g transform="translate(-85 465)">
                {/* Fist base silhouette */}
                <path
                  d="M -40 -35
                     C -10 -60 40 -55 65 -30
                     C 85 -5 80 45 55 65
                     C 25 80 -25 75 -50 50
                     C -75 25 -70 -10 -40 -35 Z"
                  fill={WB_SKIN}
                  stroke={INK}
                  strokeWidth={8}
                  strokeLinejoin="round"
                />
                {/* Finger knuckles & joints */}
                <path d="M -30 -20 Q 0 -40 30 -25 Q 55 -35 70 -10" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
                <path d="M -25 0 L 15 5 M -15 25 L 25 30 M 0 48 L 35 50" stroke={INK} strokeWidth={5} strokeLinecap="round" />
                {/* Thumb locked over fingers */}
                <path
                  d="M -35 -20 C -55 0 -45 35 -15 45 C 5 45 10 30 -5 15 Z"
                  fill={WB_SKIN_SHADOW}
                  stroke={INK}
                  strokeWidth={6}
                />

                {/* Quake Bubble Encapsulating Fist */}
                {quakeFist && (
                  <QuakeBubble cx={0} cy={10} radius={125} active />
                )}
              </g>
            </g>
          ) : (
            // Powerful Normal Right Arm
            <g id="wb-normal-right-arm">
              <path
                d="M 150 310
                   C 60 330 20 430 50 540
                   C 80 630 130 650 170 630
                   L 190 530"
                fill={WB_SKIN}
                stroke={INK}
                strokeWidth={8}
                strokeLinejoin="round"
              />
              <path d="M 130 390 C 90 420 70 470 90 510" stroke={WB_SKIN_DEEP} strokeWidth={6} fill="none" />
              <rect x={75} y={570} width={100} height={40} rx={8} fill="#242129" stroke={INK} strokeWidth={6} transform="rotate(-15 125 590)" />
            </g>
          )}
        </g>

        {/* === LAYER 4: COAT FRONT, EPAULETS & LAPELS === */}
        {coat && (
          <g id="wb-coat-front">
            {/* Left Shoulder Golden Epaulet */}
            <g transform="translate(60 260) rotate(-18)">
              <rect x={-55} y={-22} width={110} height={44} rx={12} fill={GOLD} stroke={INK} strokeWidth={6} />
              <rect x={-45} y={-14} width={90} height={28} rx={6} fill={GOLD_LIGHT} opacity={0.6} />
              {/* Golden Fringe / Tassels */}
              {[-45, -30, -15, 0, 15, 30, 45].map((tx) => (
                <line key={tx} x1={tx} y1={22} x2={tx + 5} y2={65} stroke={GOLD} strokeWidth={5} strokeLinecap="round" />
              ))}
              {[-45, -30, -15, 0, 15, 30, 45].map((tx) => (
                <line key={`sh-${tx}`} x1={tx} y1={22} x2={tx + 5} y2={65} stroke={GOLD_SHADOW} strokeWidth={2} />
              ))}
            </g>

            {/* Right Shoulder Golden Epaulet */}
            <g transform="translate(540 260) rotate(18)">
              <rect x={-55} y={-22} width={110} height={44} rx={12} fill={GOLD} stroke={INK} strokeWidth={6} />
              <rect x={-45} y={-14} width={90} height={28} rx={6} fill={GOLD_LIGHT} opacity={0.6} />
              {/* Golden Fringe / Tassels */}
              {[-45, -30, -15, 0, 15, 30, 45].map((tx) => (
                <line key={tx} x1={tx} y1={22} x2={tx - 5} y2={65} stroke={GOLD} strokeWidth={5} strokeLinecap="round" />
              ))}
              {[-45, -30, -15, 0, 15, 30, 45].map((tx) => (
                <line key={`sh-${tx}`} x1={tx} y1={22} x2={tx - 5} y2={65} stroke={GOLD_SHADOW} strokeWidth={2} />
              ))}
            </g>

            {/* Navy Blue Front Lapels with Gold Anchor Buttons */}
            <path
              d="M 120 270 L 150 480 L 180 480 L 160 270 Z"
              fill={NAVY_LAPEL}
              stroke={INK}
              strokeWidth={5}
            />
            <path
              d="M 480 270 L 450 480 L 420 480 L 440 270 Z"
              fill={NAVY_LAPEL}
              stroke={INK}
              strokeWidth={5}
            />
            {/* Gold Buttons */}
            {[320, 380, 440].map((by) => (
              <g key={by}>
                <circle cx={145} cy={by} r={10} fill={GOLD} stroke={INK} strokeWidth={3} />
                <circle cx={455} cy={by} r={10} fill={GOLD} stroke={INK} strokeWidth={3} />
              </g>
            ))}
          </g>
        )}

        {/* === LAYER 5: HEAD, BANDANA & ICONIC CRESCENT MUSTACHE === */}
        <g id="wb-head-group">
          {/* Head Base / Skull Structure */}
          <path
            d="M 210 150
               C 200 80 230 15 300 10
               C 370 15 400 80 390 150
               C 390 220 380 260 300 270
               C 220 260 210 220 210 150 Z"
            fill={WB_SKIN}
            stroke={INK}
            strokeWidth={8}
            strokeLinejoin="round"
          />

          {/* Heavy Chiseled Jaw & Cleft Chin */}
          <path
            d="M 230 200
               L 245 240
               C 260 260 280 270 300 270
               C 320 270 340 260 355 240
               L 370 200"
            fill="none"
            stroke={INK}
            strokeWidth={6}
            strokeLinecap="round"
          />
          {/* Cleft chin indentation */}
          <path d="M 295 255 Q 300 264 305 255" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />

          {/* Deep Black Pirate Bandana */}
          {bandana && (
            <g id="wb-bandana">
              {/* Main Bandana Cap */}
              <path
                d="M 195 130
                   C 200 25 240 0 300 0
                   C 360 0 400 25 405 130
                   C 375 145 340 150 300 150
                   C 260 150 225 145 195 130 Z"
                fill={BANDANA_BLACK}
                stroke={INK}
                strokeWidth={8}
                strokeLinejoin="round"
              />
              {/* Bandana Rim Fold */}
              <path
                d="M 196 122 Q 300 142 404 122 L 406 138 Q 300 158 194 138 Z"
                fill="#242630"
                stroke={INK}
                strokeWidth={5}
              />
              {/* Highlights on cloth sheen */}
              <path d="M 220 70 Q 300 45 380 70" stroke={BANDANA_SHINE} strokeWidth={6} strokeLinecap="round" fill="none" />
              <path d="M 230 100 Q 300 80 370 100" stroke={BANDANA_SHINE} strokeWidth={5} strokeLinecap="round" fill="none" />
              {/* Bandana ribbons/tails flowing out left */}
              <path
                d="M 198 120
                   C 170 140 150 180 140 230
                   C 155 220 175 180 185 150 Z"
                fill={BANDANA_BLACK}
                stroke={INK}
                strokeWidth={6}
              />
            </g>
          )}

          {/* Fierce Veteran Eyes, Brows & Battle Creases */}
          <g id="wb-face-features">
            {/* Thick furrowed warrior brows sloping inward */}
            <path d="M 225 135 L 285 148" stroke={INK} strokeWidth={10} strokeLinecap="round" />
            <path d="M 375 135 L 315 148" stroke={INK} strokeWidth={10} strokeLinecap="round" />

            {/* Brow Furrow Wrinkles */}
            <path d="M 292 130 L 295 148 M 305 130 L 302 148" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <path d="M 285 125 Q 300 120 315 125" stroke={INK} strokeWidth={4} fill="none" />

            {/* Left Eye */}
            <g id="eye-left">
              <ellipse cx={258} cy={160} rx={16} ry={11} fill="#ffffff" stroke={INK} strokeWidth={5} />
              {/* Amber / Golden Iris with dark pupil */}
              <circle cx={260} cy={160} r={7} fill={GOLD_SHADOW} />
              <circle cx={260} cy={160} r={4} fill={INK} />
              <circle cx={258} cy={158} r={2} fill="#ffffff" />
              {/* Lower eye wrinkle */}
              <path d="M 245 174 Q 260 178 275 174" stroke={INK} strokeWidth={4} fill="none" />
            </g>

            {/* Right Eye */}
            <g id="eye-right">
              <ellipse cx={342} cy={160} rx={16} ry={11} fill="#ffffff" stroke={INK} strokeWidth={5} />
              {/* Amber / Golden Iris with dark pupil */}
              <circle cx={340} cy={160} r={7} fill={GOLD_SHADOW} />
              <circle cx={340} cy={160} r={4} fill={INK} />
              <circle cx={338} cy={158} r={2} fill="#ffffff" />
              {/* Lower eye wrinkle */}
              <path d="M 325 174 Q 340 178 355 174" stroke={INK} strokeWidth={4} fill="none" />
            </g>

            {/* Battle scar crossing left eye brow */}
            <path d="M 240 122 L 250 152" stroke={WB_SCAR} strokeWidth={5} strokeLinecap="round" />

            {/* Prominent Sculpted Nose */}
            <path
              d="M 300 145
                 L 290 190
                 L 310 190"
              fill="none"
              stroke={INK}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Nostrils */}
            <path d="M 282 190 Q 300 196 318 190" stroke={INK} strokeWidth={5} fill="none" />

            {/* Nasolabial Fold / Smile Lines */}
            <path d="M 270 185 C 260 205 260 220 270 235" stroke={WB_SKIN_DEEP} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M 330 185 C 340 205 340 220 330 235" stroke={WB_SKIN_DEEP} strokeWidth={4} fill="none" strokeLinecap="round" />

            {/* Determined mouth */}
            <path d="M 265 225 Q 300 232 335 225" stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none" />
          </g>

          {/* === THE ICONIC CRESCENT MUSTACHE (MAJESTIC REWORK) === */}
          {/* Thick, powerful stark white crescent moon curving high past the cheeks */}
          <g id="wb-crescent-mustache">
            {/* Shadow under-layer for 3D depth */}
            <path
              d="M 300 206
                 C 230 204 150 190 70 135
                 C 50 120 25 88 18 52
                 C 32 78 70 125 130 162
                 C 195 200 260 216 300 216
                 C 340 216 405 200 470 162
                 C 530 125 568 78 582 52
                 C 575 88 550 120 530 135
                 C 450 190 370 204 300 206 Z"
              fill="#c2cad6"
              stroke={INK}
              strokeWidth={9}
              strokeLinejoin="round"
            />
            {/* Stark White Gleaming Mustache Body */}
            <path
              d="M 300 200
                 C 230 198 150 184 75 130
                 C 55 115 30 85 24 50
                 C 36 74 72 120 132 156
                 C 195 194 260 210 300 210
                 C 340 210 405 194 468 156
                 C 528 120 564 74 576 50
                 C 570 85 545 115 525 130
                 C 450 184 370 198 300 200 Z"
              fill="#ffffff"
              stroke={INK}
              strokeWidth={7}
              strokeLinejoin="round"
            />
            {/* Upper Ridge Highlight */}
            <path
              d="M 35 68 C 80 120 160 170 300 178 C 440 170 520 120 565 68"
              fill="none"
              stroke="#ffffff"
              strokeWidth={5}
              opacity={0.8}
            />
            {/* Central ridge spine */}
            <path
              d="M 85 132 C 170 182 240 198 300 199 C 360 198 430 182 515 132"
              fill="none"
              stroke="#e4e8ef"
              strokeWidth={5}
            />
          </g>
        </g>
      </g>
    </Svg>
  );
};

// ============================================================================
// GURA GURA NO MI (CANON ONE PIECE MAGAZINE VOL. 20 REDESIGN)
// ============================================================================

export interface GuraGuraFruitProps {
  x: number;
  y: number;
  size?: number;
  glow?: number;
  rotate?: number;
  showLabels?: boolean;
}

/** The Gura Gura no Mi (Tremor-Tremor Fruit) - Canonical Design:
 *  - Bulbous pear/gourd shape with rough stony/concrete-like texture
 *  - Earthy turquoise / muted slate grey-blue coloration
 *  - Distinctive seismic shockwave swirls and tectonic fault grooves
 *  - Gnarled dark moss-green stem with curling crown
 *  - Pulsating concentric seismic shockwave halos
 */
export const GuraGuraFruit: React.FC<GuraGuraFruitProps> = ({
  x,
  y,
  size = 480,
  glow = 1,
  rotate = 0,
  showLabels = false,
}) => {
  const frame = useCurrentFrame();
  const pulse = Math.sin(frame / 6) * 0.12 + 0.88;
  const s = size / 400;

  return (
    <Svg>
      <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
        {/* Pulsing Seismic Waves / Shockwave Auras */}
        {glow > 0.01 && (
          <g opacity={glow}>
            {/* Outer Quake Ring 1 */}
            <circle
              cx={0}
              cy={20}
              r={210 * pulse}
              fill="none"
              stroke={QUAKE_NEON}
              strokeWidth={10}
              strokeDasharray="18 12"
              opacity={0.7}
            />
            {/* Outer Quake Ring 2 */}
            <circle
              cx={0}
              cy={20}
              r={250 * (1.1 - pulse * 0.15)}
              fill="none"
              stroke={QUAKE_GLOW}
              strokeWidth={6}
              strokeDasharray="24 16"
              opacity={0.4}
            />
            {/* Ambient Shockwave Glow */}
            <circle
              cx={0}
              cy={20}
              r={185}
              fill={QUAKE_NEON}
              opacity={0.16 * pulse}
            />
          </g>
        )}

        {/* Fruit Body: Rounded bulbous calabash shape with rough stony look */}
        <g id="gura-body">
          {/* Dark under-shadow */}
          <path
            d="M 0 -115
               C 95 -115 165 -45 170 35
               C 175 115 140 195 0 200
               C -140 195 -175 115 -170 35
               C -165 -45 -95 -115 0 -115 Z"
            fill="#324c57"
            stroke={INK}
            strokeWidth={10}
            strokeLinejoin="round"
          />
          {/* Main Fruit Body - Muted Earthy Turquoise / Slate Grey-Blue */}
          <path
            d="M 0 -110
               C 90 -110 155 -40 160 35
               C 165 110 135 185 0 190
               C -135 185 -165 110 -160 35
               C -155 -40 -90 -110 0 -110 Z"
            fill="#5b7f8c"
            stroke={INK}
            strokeWidth={8}
            strokeLinejoin="round"
          />
          {/* Upper Lobe Highlight & Stony Texture */}
          <path
            d="M -30 -105
               C 50 -105 130 -50 135 15
               C 140 85 105 160 -10 175
               C 60 145 95 80 85 20
               C 75 -40 30 -85 -30 -105 Z"
            fill="#7ca2b0"
            opacity={0.65}
          />

          {/* Canonical Paramecia Swirls (Tectonic Seismic Shockwaves) */}
          {[
            { cx: -55, cy: -40, r: 32, rot: 15 },
            { cx: 60, cy: -30, r: 34, rot: -45 },
            { cx: -75, cy: 55, r: 38, rot: 75 },
            { cx: 50, cy: 70, r: 36, rot: -70 },
            { cx: -10, cy: 20, r: 40, rot: 10 },
            { cx: -5, cy: 130, r: 30, rot: 0 },
            { cx: 70, cy: 120, r: 24, rot: -30 },
            { cx: -80, cy: 110, r: 24, rot: 40 },
          ].map((swirl, idx) => (
            <g key={idx} transform={`translate(${swirl.cx} ${swirl.cy}) rotate(${swirl.rot})`}>
              {/* Outer swirl groove */}
              <path
                d={`M 0 0
                    m ${-swirl.r} 0
                    a ${swirl.r} ${swirl.r} 0 1 1 ${swirl.r * 1.75} ${swirl.r * 0.45}
                    a ${swirl.r * 0.65} ${swirl.r * 0.65} 0 1 1 ${-swirl.r * 1.1} ${-swirl.r * 0.45}`}
                fill="none"
                stroke={INK}
                strokeWidth={6}
                strokeLinecap="round"
              />
              {/* Glowing cyan fracture radiating from the swirl epicenter */}
              <path
                d={`M ${swirl.r * 0.8} ${swirl.r * 0.3} L ${swirl.r * 1.3} ${swirl.r * 0.7} L ${swirl.r * 1.6} ${swirl.r * 0.4}`}
                fill="none"
                stroke={QUAKE_NEON}
                strokeWidth={5}
                strokeLinecap="round"
              />
              <path
                d={`M ${swirl.r * 0.8} ${swirl.r * 0.3} L ${swirl.r * 1.3} ${swirl.r * 0.7} L ${swirl.r * 1.6} ${swirl.r * 0.4}`}
                fill="none"
                stroke="#ffffff"
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>

        {/* Gnarled Dark Moss-Green Stem with Curly T-Crown */}
        <g id="gura-stem">
          {/* Main stem trunk with bark texture */}
          <path
            d="M 0 -105
               C -15 -145 -10 -175 18 -190
               C 32 -198 48 -190 42 -172
               C 36 -160 18 -160 15 -142
               C 12 -125 18 -115 5 -105"
            fill="#2c4228"
            stroke={INK}
            strokeWidth={8}
            strokeLinejoin="round"
          />
          {/* T-Crown Cross Bar curling on both sides */}
          <path
            d="M -25 -180 C 10 -200 40 -185 60 -202"
            fill="none"
            stroke="#3d5a36"
            strokeWidth={10}
            strokeLinecap="round"
          />
          <path
            d="M -25 -180 C 10 -200 40 -185 60 -202"
            fill="none"
            stroke={INK}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </g>

        {/* Japanese Title & Classification Plaque */}
        {showLabels && (
          <g transform="translate(0 235)">
            <rect x={-160} y={-26} width={320} height={52} rx={26} fill={INK} stroke={GOLD} strokeWidth={5} />
            <text x={0} y={9} textAnchor="middle" fill={PAPER} fontSize={24} fontWeight="900" fontFamily="sans-serif" letterSpacing={2}>
              PARAMECIA TYPE
            </text>
          </g>
        )}
      </g>
    </Svg>
  );
};

// ============================================================================
// MURAKUMOGIRI (SAIJO O WAZAMONO - 12 SUPREME GRADE NAGINATA)
// ============================================================================

export interface MurakumogiriProps {
  x: number;
  y: number;
  size?: number;
  angle?: number;
  quakeCharge?: boolean;
  scale?: number;
}

/** Murakumogiri - Whitebeard's Supreme Grade Bisento/Naginata:
 *  - Canonical red and gold-striped segmented lacquered shaft
 *  - Heavy golden ferrule and ornate tomoe crossguard (tsuba)
 *  - Crimson silk tassel tied to guard ring
 *  - Massive curved single-edged blade with wavy hamon line and blood groove
 *  - Active quake charge enveloping blade in luminous shockwave orb
 */
export const Murakumogiri: React.FC<MurakumogiriProps> = ({
  x,
  y,
  size = 850,
  angle = -32,
  quakeCharge = false,
  scale = 1,
}) => {
  if (scale <= 0.01) return null;
  const s = (size / 850) * scale;

  return (
    <Svg>
      <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
        {/* Shaft Under-Layer */}
        <line x1={-380} y1={0} x2={260} y2={0} stroke="#541318" strokeWidth={24} strokeLinecap="round" />
        <line x1={-380} y1={0} x2={260} y2={0} stroke={INK} strokeWidth={6} strokeLinecap="round" />

        {/* Canonical Red and Gold Striped Lacquer Bands along Shaft */}
        {[-340, -280, -220, -160, -100, -40, 20, 80, 140, 200].map((bx, i) => (
          <g key={i}>
            <rect x={bx} y={-14} width={28} height={28} rx={3} fill="#a8232c" stroke={INK} strokeWidth={3} />
            <rect x={bx + 28} y={-14} width={28} height={28} rx={3} fill={GOLD} stroke={INK} strokeWidth={3} />
          </g>
        ))}

        {/* Golden Pommel / Butt Cap (Ishizuki) */}
        <g transform="translate(-390 0)">
          <polygon points="-25,-20 -5,-20 0,20 -25,20 -40,0" fill={GOLD} stroke={INK} strokeWidth={5} />
          <polygon points="-20,-12 -8,-12 -5,12 -20,12 -30,0" fill={GOLD_LIGHT} />
        </g>

        {/* Golden Tomoe Crossguard (Tsuba) & Habaki Collar */}
        <g transform="translate(260 0)">
          {/* Habaki collar gripping blade */}
          <rect x={-5} y={-18} width={22} height={36} rx={4} fill={GOLD_SHADOW} stroke={INK} strokeWidth={4} />
          {/* Main ornate circular guard disk */}
          <rect x={-10} y={-32} width={34} height={64} rx={8} fill={GOLD} stroke={INK} strokeWidth={6} />
          <circle cx={7} cy={0} r={12} fill={GOLD_SHADOW} stroke={INK} strokeWidth={3} />
          <circle cx={7} cy={0} r={5} fill={GOLD_LIGHT} />
          {/* Red Silk Decorative Tassel hanging from guard */}
          <path
            d="M 5 32
               Q -12 60 -5 95
               Q 0 115 -10 135"
            fill="none"
            stroke={MANGA_SPOT}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <circle cx={-10} cy={135} r={8} fill={MANGA_SPOT} stroke={INK} strokeWidth={3} />
        </g>

        {/* Gargantuan Curved Naginata Blade */}
        <g id="mura-blade">
          {/* Blade Spine (Dark Carbon Steel) */}
          <path
            d="M 280 -12
               L 480 -18
               C 560 -24 660 -60 740 -120
               C 700 -70 630 18 480 18
               L 280 14 Z"
            fill="#d2d7e0"
            stroke={INK}
            strokeWidth={9}
            strokeLinejoin="round"
          />

          {/* Polished Silver Cutting Edge (Hamon Section) */}
          <path
            d="M 285 -10
               L 480 -16
               C 555 -22 650 -55 730 -115
               C 660 -75 560 -25 460 -10
               L 285 -6 Z"
            fill="#ffffff"
            stroke={INK}
            strokeWidth={3}
          />

          {/* Undulating Wavy Hamon Temper Line */}
          <path
            d="M 285 -6
               Q 330 -10 380 -7
               Q 430 -14 480 -12
               Q 540 -20 600 -38
               Q 660 -65 725 -112"
            fill="none"
            stroke="#9ba5b5"
            strokeWidth={5}
            strokeLinecap="round"
          />

          {/* Blood Groove (Bo-Hi) running down blade */}
          <path
            d="M 300 2 L 470 2 C 540 -3 600 -18 640 -35"
            fill="none"
            stroke="#727c8a"
            strokeWidth={5}
            strokeLinecap="round"
          />

          {/* Metallic Specular Gleam */}
          <line x1={480} y1={-15} x2={600} y2={-40} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" />
        </g>

        {/* Concentrated Quake Bubble Coating the Blade */}
        {quakeCharge && (
          <g transform="translate(620 -50)">
            <QuakeBubble cx={0} cy={0} radius={140} active />
            <QuakeAirCrack cx={0} cy={0} radius={260} progress={1} />
          </g>
        )}
      </g>
    </Svg>
  );
};

// ============================================================================
// QUAKE AIR CRACK & SHOCKWAVE ORB (SPACE SHATTER REWORK)
// ============================================================================

export interface QuakeAirCrackProps {
  cx: number;
  cy: number;
  radius?: number;
  progress?: number;
  color?: string;
  glowColor?: string;
}

/** Signature Marineford Air Shatter Effect:
 *  - Concentric fracture shockwaves radiating from epicenter
 *  - High-voltage lightning-like glass cracks
 *  - Floating fractured space glass shards
 *  - Blinding white core with neon cyan glow and heavy manga ink borders
 */
export const QuakeAirCrack: React.FC<QuakeAirCrackProps> = ({
  cx,
  cy,
  radius = 480,
  progress = 1,
  color = INK,
  glowColor = QUAKE_NEON,
}) => {
  if (progress <= 0.01) return null;
  const p = c01(progress);

  // Radial crack branches shooting out
  const branches = [
    // Top-Right main fissure
    `M ${cx} ${cy} L ${cx + 80 * p} ${cy - 90 * p} L ${cx + 140 * p} ${cy - 70 * p} L ${cx + 250 * p} ${cy - 180 * p} L ${cx + 350 * p} ${cy - 210 * p} L ${cx + 440 * p} ${cy - 310 * p}`,
    // Sub-fissures TR
    `M ${cx + 140 * p} ${cy - 70 * p} L ${cx + 220 * p} ${cy - 45 * p} L ${cx + 300 * p} ${cy - 80 * p} L ${cx + 390 * p} ${cy - 60 * p}`,
    `M ${cx + 250 * p} ${cy - 180 * p} L ${cx + 270 * p} ${cy - 270 * p} L ${cx + 330 * p} ${cy - 340 * p}`,

    // Right main fissure
    `M ${cx} ${cy} L ${cx + 100 * p} ${cy + 10 * p} L ${cx + 180 * p} ${cy - 25 * p} L ${cx + 310 * p} ${cy + 35 * p} L ${cx + 410 * p} ${cy + 15 * p} L ${cx + 500 * p} ${cy + 70 * p}`,
    `M ${cx + 310 * p} ${cy + 35 * p} L ${cx + 360 * p} ${cy + 125 * p} L ${cx + 440 * p} ${cy + 170 * p}`,

    // Bottom-Right main fissure
    `M ${cx} ${cy} L ${cx + 60 * p} ${cy + 90 * p} L ${cx + 130 * p} ${cy + 160 * p} L ${cx + 210 * p} ${cy + 270 * p} L ${cx + 290 * p} ${cy + 370 * p}`,

    // Bottom-Left main fissure
    `M ${cx} ${cy} L ${cx - 70 * p} ${cy + 80 * p} L ${cx - 150 * p} ${cy + 140 * p} L ${cx - 200 * p} ${cy + 250 * p} L ${cx - 300 * p} ${cy + 350 * p} L ${cx - 380 * p} ${cy + 440 * p}`,
    `M ${cx - 150 * p} ${cy + 140 * p} L ${cx - 240 * p} ${cy + 115 * p} L ${cx - 330 * p} ${cy + 160 * p}`,

    // Left main fissure
    `M ${cx} ${cy} L ${cx - 90 * p} ${cy - 15 * p} L ${cx - 190 * p} ${cy + 20 * p} L ${cx - 290 * p} ${cy - 45 * p} L ${cx - 400 * p} ${cy - 25 * p} L ${cx - 490 * p} ${cy - 80 * p}`,
    `M ${cx - 290 * p} ${cy - 45 * p} L ${cx - 350 * p} ${cy - 140 * p} L ${cx - 430 * p} ${cy - 195 * p}`,

    // Top-Left main fissure
    `M ${cx} ${cy} L ${cx - 75 * p} ${cy - 85 * p} L ${cx - 130 * p} ${cy - 170 * p} L ${cx - 220 * p} ${cy - 240 * p} L ${cx - 310 * p} ${cy - 340 * p}`,
    `M ${cx - 130 * p} ${cy - 170 * p} L ${cx - 95 * p} ${cy - 250 * p} L ${cx - 130 * p} ${cy - 350 * p}`,

    // Straight Up fissure
    `M ${cx} ${cy} L ${cx + 20 * p} ${cy - 100 * p} L ${cx - 25 * p} ${cy - 200 * p} L ${cx + 35 * p} ${cy - 310 * p} L ${cx - 15 * p} ${cy - 410 * p}`,
  ];

  return (
    <Svg>
      <g id="quake-air-cracks">
        {/* Layer 1: Wide Neon Glow */}
        {branches.map((d, i) => (
          <path
            key={`glow-${i}`}
            d={d}
            fill="none"
            stroke={glowColor}
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="miter"
            opacity={0.85}
          />
        ))}

        {/* Layer 2: Electric Cyan Mid-Tone */}
        {branches.map((d, i) => (
          <path
            key={`cyan-${i}`}
            d={d}
            fill="none"
            stroke={QUAKE_GLOW}
            strokeWidth={11}
            strokeLinecap="round"
            strokeLinejoin="miter"
          />
        ))}

        {/* Layer 3: Blinding White Lightning Core */}
        {branches.map((d, i) => (
          <path
            key={`white-${i}`}
            d={d}
            fill="none"
            stroke="#ffffff"
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="miter"
          />
        ))}

        {/* Layer 4: Dark Manga Outline Borders */}
        {branches.map((d, i) => (
          <path
            key={`ink-${i}`}
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="miter"
          />
        ))}

        {/* Shattered Floating Reality Glass Shards */}
        {[
          { x: cx + 160 * p, y: cy - 110 * p, s: 28, rot: 30 },
          { x: cx + 270 * p, y: cy + 80 * p, s: 35, rot: -45 },
          { x: cx - 210 * p, y: cy - 100 * p, s: 30, rot: 55 },
          { x: cx - 160 * p, y: cy + 200 * p, s: 36, rot: -20 },
          { x: cx + 70 * p, y: cy - 240 * p, s: 32, rot: 75 },
          { x: cx + 330 * p, y: cy - 140 * p, s: 26, rot: -60 },
          { x: cx - 280 * p, y: cy + 130 * p, s: 34, rot: 40 },
        ].map((shard, idx) => (
          <g key={`shard-${idx}`} transform={`rotate(${shard.rot} ${shard.x} ${shard.y})`}>
            <polygon
              points={`${shard.x},${shard.y - shard.s} ${shard.x + shard.s * 0.85},${shard.y + shard.s * 0.65} ${shard.x - shard.s * 0.75},${shard.y + shard.s * 0.85}`}
              fill="#ffffff"
              stroke={INK}
              strokeWidth={3.5}
              opacity={0.9}
            />
            {/* Shard Neon Highlight */}
            <line
              x1={shard.x}
              y1={shard.y - shard.s * 0.8}
              x2={shard.x + shard.s * 0.6}
              y2={shard.y + shard.s * 0.4}
              stroke={QUAKE_NEON}
              strokeWidth={3}
            />
          </g>
        ))}
      </g>
    </Svg>
  );
};

export interface QuakeBubbleProps {
  cx: number;
  cy: number;
  radius?: number;
  active?: boolean;
}

/** Luminous Quake Shockwave Orb around fists and weapons */
export const QuakeBubble: React.FC<QuakeBubbleProps> = ({
  cx,
  cy,
  radius = 100,
  active = true,
}) => {
  const frame = useCurrentFrame();
  if (!active) return null;

  const pulse = Math.sin(frame / 3) * 0.09 + 1;
  const r = radius * pulse;

  return (
    <g id="quake-bubble">
      {/* Outer Cyan Electric Flare */}
      <circle cx={cx} cy={cy} r={r * 1.35} fill="none" stroke={QUAKE_NEON} strokeWidth={8} opacity={0.6} />
      {/* Translucent Shockwave Mantle */}
      <circle cx={cx} cy={cy} r={r * 1.15} fill={QUAKE_GLOW} opacity={0.35} />
      {/* Blinding White Core Sphere */}
      <circle cx={cx} cy={cy} r={r} fill="#ffffff" stroke={INK} strokeWidth={7} opacity={0.94} />
      {/* Internal Vibration Rings */}
      <circle cx={cx} cy={cy} r={r * 0.75} fill="none" stroke={QUAKE_NEON} strokeWidth={5} strokeDasharray="14 10" />
      <circle cx={cx} cy={cy} r={r * 0.45} fill="#ffffff" stroke={QUAKE_GLOW} strokeWidth={3} />
    </g>
  );
};

// ============================================================================
// TSUNAMI WAVE & TILTING MARINEFORD REWORK
// ============================================================================

export interface TsunamiWaveProps {
  progress?: number;
  height?: number;
}

/** Colossal Tidal Waves Towering over Marineford */
export const TsunamiWave: React.FC<TsunamiWaveProps> = ({
  progress = 1,
  height = 950,
}) => {
  const frame = useCurrentFrame();
  const p = c01(progress);
  const waveWobble = Math.sin(frame / 4) * 16;

  return (
    <Svg>
      <g id="tsunami-waves" opacity={p}>
        {/* Left Colossal Tidal Wall */}
        <path
          d={`M -60 1920
              L -60 ${1920 - height * p + waveWobble}
              C 140 ${1780 - height * p} 310 ${1680 - height * 0.9 * p} 350 ${1840 - height * 0.55 * p}
              C 270 ${1900 - height * 0.45 * p} 160 1920 40 1920 Z`}
          fill="#13334c"
          stroke={INK}
          strokeWidth={9}
        />
        {/* Wave water body highlight layer */}
        <path
          d={`M -50 ${1920 - height * p * 0.8}
              C 120 ${1800 - height * p * 0.8} 260 ${1730 - height * 0.7 * p} 300 ${1860 - height * 0.5 * p}`}
          fill="none"
          stroke="#2d6f99"
          strokeWidth={32}
        />
        {/* Left Wave Foaming Crest */}
        <path
          d={`M -50 ${1910 - height * p + waveWobble}
              C 150 ${1770 - height * p} 320 ${1670 - height * 0.9 * p} 360 ${1830 - height * 0.55 * p}`}
          fill="none"
          stroke="#ffffff"
          strokeWidth={20}
          strokeLinecap="round"
        />

        {/* Right Colossal Tidal Wall */}
        <path
          d={`M 1140 1920
              L 1140 ${1920 - height * p - waveWobble}
              C 940 ${1780 - height * p} 770 ${1680 - height * 0.9 * p} 730 ${1840 - height * 0.55 * p}
              C 810 ${1900 - height * 0.45 * p} 920 1920 1040 1920 Z`}
          fill="#13334c"
          stroke={INK}
          strokeWidth={9}
        />
        {/* Right wave water body highlight layer */}
        <path
          d={`M 1130 ${1920 - height * p * 0.8}
              C 960 ${1800 - height * p * 0.8} 820 ${1730 - height * 0.7 * p} 780 ${1860 - height * 0.5 * p}`}
          fill="none"
          stroke="#2d6f99"
          strokeWidth={32}
        />
        {/* Right Wave Foaming Crest */}
        <path
          d={`M 1130 ${1910 - height * p - waveWobble}
              C 930 ${1770 - height * p} 760 ${1670 - height * 0.9 * p} 720 ${1830 - height * 0.55 * p}`}
          fill="none"
          stroke="#ffffff"
          strokeWidth={20}
          strokeLinecap="round"
        />
      </g>
    </Svg>
  );
};

export interface IslandTiltProps {
  angle?: number;
  debris?: boolean;
}

/** Marineford Headquarters Tilted at an Extreme Angle */
export const IslandTilt: React.FC<IslandTiltProps> = ({
  angle = 22,
  debris = true,
}) => {
  return (
    <Svg>
      <g transform={`translate(540 1200) rotate(${angle}) translate(-540 -1200)`}>
        {/* Tilted Ocean Surface */}
        <rect x={-500} y={1140} width={2080} height={1100} fill="#0f2238" stroke={INK} strokeWidth={9} />
        {/* Foaming Waterline */}
        <line x1={-500} y1={1140} x2={1580} y2={1140} stroke="#ffffff" strokeWidth={10} />
        <line x1={-500} y1={1152} x2={1580} y2={1152} stroke="#3877a1" strokeWidth={8} />

        {/* Marineford Fortress Silhouette */}
        <g transform="translate(390 980)">
          {/* Main Headquarters Pagoda Roofs */}
          <polygon points="150,0 70,80 230,80" fill={INK} />
          <polygon points="150,15 85,75 215,75" fill="#303845" />
          <rect x={85} y={80} width={130} height={45} fill={INK} />
          <polygon points="160,125 35,170 265,170" fill={INK} />
          <polygon points="160,135 50,165 250,165" fill="#303845" />
          <rect x={60} y={170} width={180} height={95} fill={INK} />
          {/* Marineford "海軍" (NAVY) White Plaque */}
          <rect x={85} y={185} width={130} height={45} rx={6} fill={PAPER} stroke={INK} strokeWidth={4} />
          <text x={150} y={218} textAnchor="middle" fill={INK} fontSize={28} fontWeight="900" fontFamily="sans-serif">
            海軍
          </text>
        </g>

        {/* Shattered Ground Fault Lines & Sliding Tectonic Slabs */}
        <polygon points="60,1270 380,1250 360,1410 20,1390" fill="#4a4038" stroke={INK} strokeWidth={8} />
        <polygon points="400,1240 820,1220 840,1380 390,1400" fill="#342c26" stroke={INK} strokeWidth={8} />
        <polygon points="840,1210 1100,1200 1110,1360 850,1370" fill="#4a4038" stroke={INK} strokeWidth={8} />

        {/* Floating Flying Rubble */}
        {debris && (
          <g>
            <polygon points="280,1080 315,1060 325,1105 290,1115" fill="#342c26" stroke={INK} strokeWidth={5} />
            <polygon points="770,1030 805,1010 815,1055 780,1065" fill="#4a4038" stroke={INK} strokeWidth={5} />
            <polygon points="480,950 505,930 520,965 490,980" fill="#342c26" stroke={INK} strokeWidth={5} />
            <polygon points="620,1010 645,995 655,1025 630,1035" fill="#4a4038" stroke={INK} strokeWidth={4} />
          </g>
        )}
      </g>
    </Svg>
  );
};
