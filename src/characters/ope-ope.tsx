import React from 'react';
import { useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, PAPER } from '../widgets/theme';

// ============================================================================
// TRAFALGAR D. WATER LAW & OPE OPE NO MI VISUAL LIBRARY
// Episode 04 — One Piece Devil Fruits Explained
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

const ROOM_BLUE = '#38b6ff';
const ROOM_CYAN = '#6fe7ff';
const ROOM_DEEP = '#0a2b4c';
const LAW_SKIN = '#ecd2bc';
const LAW_SKIN_SHADE = '#c4a287';
const LAW_COAT = '#191d29';
const LAW_COAT_LIGHT = '#2a3042';
const LAW_YELLOW = '#f2b705';
const LAW_YELLOW_SHADE = '#c79200';
const KIKOKU_FUR = '#e8ecf4';
const GOLD = '#f5c538';

export interface TrafalgarLawProps {
  x: number;
  y: number;
  size?: number;
  expression?: 'serious' | 'smirk' | 'exhausted';
  pose?: 'stand' | 'room' | 'sword' | 'kneel';
  kRoom?: boolean;
  scale?: number;
  flip?: boolean;
  opacity?: number;
}

/** Trafalgar D. Water Law ("Surgeon of Death"):
 *  - Plush white spotted fur hat with canon asymmetric spots
 *  - Calculating golden eyes, under-eye shadows, sideburns & pointed goatee
 *  - Black & yellow Heart Pirates coat with Jolly Roger crest & rolled cuffs
 *  - Kikoku nodachi with fur-trimmed tsuba, purple tsuka-ito, and K-ROOM blade coating
 *  - Hand tattoo markings on ROOM pose
 */
export const TrafalgarLaw: React.FC<TrafalgarLawProps> = ({
  x,
  y,
  size = 760,
  expression = 'serious',
  pose = 'stand',
  kRoom = false,
  scale = 1,
  flip = false,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;

  const breath = pose === 'kneel' ? Math.sin(frame / 4) * 5 : Math.sin(frame / 10) * 2.5;
  const kneelOffset = pose === 'kneel' ? 65 : 0;

  return (
    <Svg opacity={opacity}>
      <g transform={place(x, y + breath + kneelOffset, size * scale, 700, 600, flip)}>
        {/* === LAYER 1: KIKOKU NODACHI === */}
        {(pose === 'sword' || pose === 'stand' || pose === 'kneel') && (
          <g
            transform={
              pose === 'sword'
                ? 'translate(418 355) rotate(-32)'
                : pose === 'kneel'
                  ? 'translate(435 445) rotate(10)'
                  : 'translate(432 410) rotate(18)'
            }
          >
            {kRoom && (
              <g>
                <rect
                  x={-26}
                  y={-390}
                  width={52}
                  height={400}
                  rx={24}
                  fill={ROOM_CYAN}
                  opacity={0.42 + Math.sin(frame / 3) * 0.15}
                />
                <ellipse cx={0} cy={-240} rx={36} ry={12} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.8} />
                <ellipse cx={0} cy={-120} rx={34} ry={11} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.8} />
              </g>
            )}
            {/* Curved Nodachi Blade with Hamon Line */}
            <path
              d="M -7 0 L -7 -345 Q 0 -382 10 -348 L 10 0 Z"
              fill={kRoom ? ROOM_CYAN : '#dce4ef'}
              stroke={kRoom ? ROOM_BLUE : INK}
              strokeWidth={5}
            />
            <path d="M 3 -10 L 3 -335" stroke="#ffffff" strokeWidth={2.5} opacity={0.75} />
            {/* White Fur-Trimmed Crossguard */}
            <ellipse cx={0} cy={8} rx={32} ry={15} fill={KIKOKU_FUR} stroke={INK} strokeWidth={5} />
            <circle cx={-16} cy={8} r={6} fill={KIKOKU_FUR} stroke={INK} strokeWidth={3} />
            <circle cx={16} cy={8} r={6} fill={KIKOKU_FUR} stroke={INK} strokeWidth={3} />
            {/* Purple Hilt with Diamond Wrap & Gold Pommel */}
            <rect x={-7} y={22} width={14} height={95} fill="#3c2159" stroke={INK} strokeWidth={4} />
            <path d="M -7 38 L 7 48 M 7 38 L -7 48 M -7 62 L 7 72 M 7 62 L -7 72 M -7 86 L 7 96 M 7 86 L -7 96" stroke="#1d112b" strokeWidth={2.5} />
            <circle cx={0} cy={120} r={9} fill={GOLD} stroke={INK} strokeWidth={3.5} />
          </g>
        )}

        {/* === LAYER 2: HEART PIRATES COAT & HOODIE === */}
        <path
          d="M 105 332 Q 148 274 242 266 L 358 266 Q 452 274 495 332 L 542 695 L 58 695 Z"
          fill={LAW_COAT}
          stroke={INK}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        {/* Coat Shoulder & Fold Shading */}
        <path d="M 118 350 L 148 680 M 482 350 L 452 680" stroke={LAW_COAT_LIGHT} strokeWidth={8} strokeLinecap="round" />

        {/* Yellow Chest Panel & Collar */}
        <path d="M 210 268 L 234 458 L 366 458 L 390 268 Z" fill={LAW_YELLOW} stroke={INK} strokeWidth={6} />
        <path d="M 216 286 L 242 448 L 270 448 L 242 286 Z" fill={LAW_YELLOW_SHADE} opacity={0.55} />
        {/* Heart Pirates Jolly Roger Emblem */}
        <g transform="translate(300 375)">
          <circle cx={0} cy={0} r={38} fill="none" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={0} r={22} fill={LAW_COAT} stroke={INK} strokeWidth={4} />
          <path d="M -10 -4 Q 0 -14 10 -4 Q 10 8 0 10 Q -10 8 -10 -4 Z" fill={LAW_YELLOW} />
          <path d="M -32 0 L -22 0 M 22 0 L 32 0 M 0 -32 L 0 -22 M 0 22 L 0 32" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </g>

        {/* === LAYER 3: NECK, FACE, GOATEE & FUR HAT === */}
        <rect x={262} y={220} width={76} height={66} fill={LAW_SKIN_SHADE} stroke={INK} strokeWidth={5} />

        {/* Ears & Double Gold Hoop Earrings */}
        <path d="M 208 184 Q 186 180 188 212 Q 192 238 214 234 Z" fill={LAW_SKIN} stroke={INK} strokeWidth={5} />
        <path d="M 392 184 Q 414 180 412 212 Q 408 238 386 234 Z" fill={LAW_SKIN} stroke={INK} strokeWidth={5} />
        <circle cx={194} cy={236} r={8} fill="none" stroke={GOLD} strokeWidth={4} />
        <circle cx={406} cy={236} r={8} fill="none" stroke={GOLD} strokeWidth={4} />

        {/* Sharp Surgeon Jawline */}
        <path
          d="M 210 134 Q 210 88 300 88 Q 390 88 390 134 Q 392 232 346 268 Q 300 296 254 268 Q 208 232 210 134 Z"
          fill={LAW_SKIN}
          stroke={INK}
          strokeWidth={6}
        />
        {/* Cheekbone Shading & Nose */}
        <path d="M 228 216 Q 238 232 246 244 M 372 216 Q 362 232 354 244" fill="none" stroke={LAW_SKIN_SHADE} strokeWidth={4} strokeLinecap="round" />
        <path d="M 296 184 L 290 214 Q 300 220 310 214 L 304 184" fill={LAW_SKIN_SHADE} stroke={INK} strokeWidth={4} strokeLinejoin="round" />

        {/* Sideburns & Canon Pointed Goatee */}
        <path d="M 212 168 L 222 234 L 208 218 Z M 388 168 L 378 234 L 392 218 Z" fill={INK} />
        <path d="M 282 260 L 300 292 L 318 260 Q 300 270 282 260 Z" fill={INK} />

        {/* Plush White Spotted Fur Hat */}
        <g>
          <path
            d="M 174 140 Q 162 34 300 28 Q 438 34 426 140 Q 360 122 300 122 Q 240 122 174 140 Z"
            fill="#f5f7fb"
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path
            d="M 158 136 Q 300 106 442 136 Q 444 162 414 158 Q 300 134 186 158 Q 156 162 158 136 Z"
            fill="#dfe4ef"
            stroke={INK}
            strokeWidth={6}
          />
          {/* Canon Asymmetric Black Spots */}
          <circle cx={214} cy={110} r={13} fill={INK} />
          <circle cx={266} cy={84} r={15} fill={INK} />
          <circle cx={336} cy={88} r={14} fill={INK} />
          <circle cx={386} cy={112} r={12} fill={INK} />
          <circle cx={298} cy={128} r={10} fill={INK} />
          <circle cx={182} cy={142} r={8} fill={INK} />
          <circle cx={418} cy={142} r={8} fill={INK} />
        </g>

        {/* Jagged Black Hair Tufts */}
        <path
          d="M 210 146 L 232 168 L 254 144 L 284 164 L 300 140 L 322 164 L 350 144 L 370 168 L 390 146"
          fill="none"
          stroke={INK}
          strokeWidth={10}
          strokeLinecap="round"
        />

        {/* Dark Under-Eye Shadows & Calculating Golden Eyes */}
        <path d="M 234 198 Q 258 205 278 198 M 322 198 Q 342 205 366 198" fill="none" stroke={LAW_SKIN_SHADE} strokeWidth={4.5} />
        {expression === 'exhausted' ? (
          <g>
            <path d="M 234 184 L 278 188 M 322 188 L 366 184" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <path d="M 234 170 L 276 178 M 366 170 L 324 178" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <path d="M 222 154 Q 214 172 224 178" fill="none" stroke={ROOM_CYAN} strokeWidth={4.5} />
            <path d="M 378 158 Q 386 174 376 180" fill="none" stroke={ROOM_CYAN} strokeWidth={4.5} />
          </g>
        ) : (
          <g>
            <path d="M 230 168 L 280 176 M 370 168 L 320 176" stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
            <path d="M 236 182 Q 258 175 278 184 Q 258 194 236 186 Z" fill="#ffffff" stroke={INK} strokeWidth={4} />
            <path d="M 364 182 Q 342 175 322 184 Q 342 194 364 186 Z" fill="#ffffff" stroke={INK} strokeWidth={4} />
            <circle cx={258} cy={184} r={5.5} fill={LAW_YELLOW} stroke={INK} strokeWidth={2} />
            <circle cx={342} cy={184} r={5.5} fill={LAW_YELLOW} stroke={INK} strokeWidth={2} />
            <circle cx={256} cy={182} r={2} fill="#ffffff" />
            <circle cx={340} cy={182} r={2} fill="#ffffff" />
          </g>
        )}

        {/* Mouth */}
        {expression === 'smirk' && (
          <path d="M 272 238 Q 302 248 334 232" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        )}
        {expression === 'serious' && (
          <path d="M 276 238 L 324 238" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        )}
        {expression === 'exhausted' && (
          <ellipse cx={300} cy={240} rx={16} ry={10} fill="#4a1c24" stroke={INK} strokeWidth={4} />
        )}

        {/* === LAYER 4: RAISED HAND WITH TATTOO MARKINGS & ROOM SPARK === */}
        {pose === 'room' && (
          <g transform="translate(126 386)">
            <path d="M 48 48 L 0 0 L -24 24 L 24 76 Z" fill={LAW_COAT} stroke={INK} strokeWidth={6} />
            <circle cx={-12} cy={-6} r={24} fill={LAW_SKIN} stroke={INK} strokeWidth={5} />
            {/* Back-of-Hand Tattoo Markings */}
            <circle cx={-12} cy={-4} r={7} fill="none" stroke={INK} strokeWidth={3} />
            <circle cx={-12} cy={-6} r={38 + Math.sin(frame / 3) * 6} fill="none" stroke={ROOM_CYAN} strokeWidth={5} />
            <circle cx={-12} cy={-6} r={18} fill={ROOM_CYAN} opacity={0.55} />
          </g>
        )}
      </g>
    </Svg>
  );
};

/** ShamblesSwap:
 *  Two targets inside ROOM swapping positions with spatial swap cubes, motion trails, and directional arcs.
 */
export const ShamblesSwap: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const p = c01(progress);
  const lx = 260 + p * 560;
  const rx = 820 - p * 560;
  const arcY = Math.sin(p * Math.PI) * 115;

  return (
    <Svg>
      {/* Swap Trajectory Arcs */}
      <path d="M 260 980 Q 540 810 820 980" fill="none" stroke={ROOM_CYAN} strokeWidth={6} strokeDasharray="18 12" opacity={0.8} />
      <path d="M 820 980 Q 540 1150 260 980" fill="none" stroke={ROOM_BLUE} strokeWidth={6} strokeDasharray="18 12" opacity={0.8} />

      {/* Target A (Person Silhouette inside Spatial Cube) */}
      <g transform={`translate(${lx} ${980 - arcY})`}>
        <rect x={-72} y={-72} width={144} height={144} rx={18} fill={ROOM_CYAN} opacity={0.14} stroke={ROOM_CYAN} strokeWidth={4} strokeDasharray="14 8" />
        <circle cx={0} cy={-26} r={24} fill="#252836" stroke={INK} strokeWidth={5} />
        <path d="M -32 45 L -22 0 L 22 0 L 32 45 Z" fill="#252836" stroke={INK} strokeWidth={5} />
      </g>

      {/* Target B (Boulder inside Spatial Cube) */}
      <g transform={`translate(${rx} ${980 + arcY})`}>
        <rect x={-72} y={-72} width={144} height={144} rx={18} fill={ROOM_BLUE} opacity={0.14} stroke={ROOM_BLUE} strokeWidth={4} strokeDasharray="14 8" />
        <polygon points="-46,-22 10,-48 50,-12 36,38 -28,42" fill="#4f566b" stroke={INK} strokeWidth={5} />
      </g>
    </Svg>
  );
};

/** AmputateSlice:
 *  Clean blue spatial cut slicing a target into two separated floating halves with glowing cross-sections.
 */
export const AmputateSlice: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const p = c01(progress);
  const sep = p * 88;

  return (
    <Svg>
      {/* Top Half Floating */}
      <g transform={`translate(${540 - sep * 0.5} ${940 - sep * 0.7}) rotate(${-p * 8})`}>
        <circle cx={0} cy={-65} r={42} fill="#262a38" stroke={INK} strokeWidth={6} />
        <path d="M -54 15 L -42 -22 L 42 -22 L 54 15 Z" fill="#262a38" stroke={INK} strokeWidth={6} />
        <ellipse cx={0} cy={15} rx={54} ry={14} fill={ROOM_CYAN} opacity={0.75} stroke="#ffffff" strokeWidth={3} />
      </g>

      {/* Bottom Half Floating */}
      <g transform={`translate(${540 + sep * 0.5} ${1010 + sep * 0.6}) rotate(${p * 6})`}>
        <ellipse cx={0} cy={0} rx={56} ry={14} fill={ROOM_CYAN} opacity={0.75} stroke="#ffffff" strokeWidth={3} />
        <path d="M -54 0 L 54 0 L 64 95 L -64 95 Z" fill="#262a38" stroke={INK} strokeWidth={6} />
      </g>

      {/* Spatial Slash Flash */}
      <line
        x1={230}
        y1={1125}
        x2={230 + p * 620}
        y2={1125 - p * 320}
        stroke="#ffffff"
        strokeWidth={14}
        strokeLinecap="round"
        opacity={1 - p * 0.35}
      />
      <line
        x1={230}
        y1={1125}
        x2={230 + p * 620}
        y2={1125 - p * 320}
        stroke={ROOM_CYAN}
        strokeWidth={7}
        strokeLinecap="round"
        opacity={1 - p * 0.25}
      />
    </Svg>
  );
};

/** TaktLevitation:
 *  Massive shaded boulders levitating inside glowing blue spatial rings.
 */
export const TaktLevitation: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);

  const rocks = [
    { x: 245, baseY: 1180, lift: 320, sz: 72 },
    { x: 540, baseY: 1220, lift: 380, sz: 96 },
    { x: 835, baseY: 1160, lift: 300, sz: 78 },
  ];

  return (
    <Svg>
      {rocks.map((rk, i) => {
        const curY = rk.baseY - p * rk.lift + Math.sin(frame / 7 + i) * 10;
        return (
          <g key={i} transform={`translate(${rk.x} ${curY})`}>
            <ellipse cx={0} cy={rk.sz * 0.68} rx={rk.sz * 1.15} ry={22} fill={ROOM_BLUE} opacity={0.2} stroke={ROOM_CYAN} strokeWidth={5} />
            <polygon
              points={`${-rk.sz},${-rk.sz * 0.4} ${rk.sz * 0.2},${-rk.sz * 0.9} ${rk.sz},${-rk.sz * 0.2} ${rk.sz * 0.7},${rk.sz * 0.6} ${-rk.sz * 0.6},${rk.sz * 0.5}`}
              fill="#3d4354"
              stroke={INK}
              strokeWidth={6}
            />
            {/* Rock Strata Highlight */}
            <path d={`M ${-rk.sz * 0.5} ${-rk.sz * 0.2} L ${rk.sz * 0.2} ${-rk.sz * 0.45} L ${rk.sz * 0.5} ${rk.sz * 0.1}`} fill="none" stroke="#626b84" strokeWidth={5} strokeLinecap="round" />
          </g>
        );
      })}
    </Svg>
  );
};

/** KRoomStrike:
 *  Awakened Kikoku extending through a huge opponent with concentric internal shockwaves.
 */
export const KRoomStrike: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const p = c01(progress);
  const ext = 240 + p * 440;

  return (
    <Svg>
      {/* Huge Towering Opponent Silhouette */}
      <g transform="translate(690 950)">
        <path
          d="M -170 225 Q -190 -60 -95 -165 Q 0 -225 100 -165 Q 195 -60 175 225 Z"
          fill="#221e2b"
          stroke={INK}
          strokeWidth={8}
        />
        {p > 0.4 && (
          <g opacity={c01((p - 0.4) * 1.8)}>
            <circle cx={-10} cy={10} r={45 + (p - 0.4) * 280} fill="none" stroke={ROOM_CYAN} strokeWidth={11} />
            <circle cx={-10} cy={10} r={24 + (p - 0.4) * 185} fill="none" stroke={PAPER} strokeWidth={5} strokeDasharray="16 12" />
            <path d="M -80 -40 L -10 10 L 65 -35 M -65 65 L -10 10 L 70 60" stroke={ROOM_CYAN} strokeWidth={6} strokeLinecap="round" />
          </g>
        )}
      </g>

      {/* Extended K-ROOM Blade Piercing Through */}
      <g transform="translate(220 960)">
        <rect x={0} y={-24} width={ext} height={48} rx={22} fill={ROOM_CYAN} opacity={0.55} />
        <rect x={0} y={-10} width={ext - 12} height={20} rx={9} fill="#ffffff" stroke={ROOM_BLUE} strokeWidth={4} />
      </g>
    </Svg>
  );
};

/** RRoomSphere:
 *  Floating R-ROOM dome attached directly to a target with rotating spatial rings.
 */
export const RRoomSphere: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);
  const pulse = 1 + Math.sin(frame / 5) * 0.05;

  return (
    <Svg opacity={p}>
      <g transform="translate(540 980)">
        {/* Target Inside Attached R-ROOM */}
        <circle cx={0} cy={-40} r={34} fill="#252836" stroke={INK} strokeWidth={6} />
        <path d="M -46 75 L -34 -2 L 34 -2 L 46 75 Z" fill="#252836" stroke={INK} strokeWidth={6} />

        {/* Attached R-ROOM Sphere */}
        <circle cx={0} cy={10} r={215 * p * pulse} fill={ROOM_BLUE} opacity={0.2} />
        <g transform={`rotate(${frame * 2})`}>
          <circle cx={0} cy={10} r={215 * p * pulse} fill="none" stroke={ROOM_CYAN} strokeWidth={8} strokeDasharray="24 14" />
        </g>
        <ellipse cx={0} cy={10} rx={205 * p} ry={68 * p} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.75} />
      </g>
    </Svg>
  );
};
