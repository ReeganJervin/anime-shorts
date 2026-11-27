import React from 'react';
import { clamp01, lerp } from '../timeline';

export type GonRigProps = {
  /** 0 = upright standing, 1 = deep Jajanken combat squat */
  stance?: number;
  /** 0 = relaxed hand, 1 = clenched fist + left wrist support */
  fistClench?: number;
  /** 0 = charging at hip, 1 = punching thrust right before interruption */
  lunge?: number;
  /** 0..1: Nen aura intensity (drives hair lift, jacket hem flutter, golden rim glow) */
  aura?: number;
  /** 0..1: dark brow shadow descending over upper face (emotional danger) */
  shadowFace?: number;
  /** 0..1: brow anger / fierceness */
  fierce?: number;
  /** 0 = open, 1 = closed */
  blink?: number;
  /** mouth expression */
  mouth?: 'calm' | 'determined' | 'grit' | 'shout';
  /** gaze offset (-1 left .. 1 right) */
  lookX?: number;
  /** time in seconds for subtle breathing / fabric motion */
  time?: number;
  /** flip horizontally (default faces right toward Morel) */
  flip?: boolean;
  /** 0..1: arm lowered at end (aftermath) */
  armRelax?: number;
};

const INK = '#12101a';
const SKIN = '#f4cca8';
const SKIN_SHADE = '#d4a17c';
const SKIN_DEEP = '#a67456';
const HAIR = '#141918';
const HAIR_TIP = '#2f5e3b';
const JACKET = '#357f42';
const JACKET_SHADE = '#21572b';
const JACKET_TRIM = '#d98a2b';
const SHORTS = '#265c30';
const BOOT = '#1f4a28';
const BOOT_SOLE = '#141815';

export const GonRig: React.FC<GonRigProps> = ({
  stance = 0,
  fistClench = 0,
  lunge = 0,
  aura = 0,
  shadowFace = 0,
  fierce = 0,
  blink = 0,
  mouth = 'determined',
  lookX = 0.25,
  time = 0,
  flip = false,
  armRelax = 0,
}) => {
  const s = clamp01(stance);
  const breath = Math.sin(time * (2.2 + aura * 5)) * (2.2 + aura * 2);
  const clothWave = Math.sin(time * (4 + aura * 16)) * (2 + aura * 12);
  const hairLift = aura * 14 + Math.sin(time * (5 + aura * 18)) * (1.5 + aura * 6);

  const hipDrop = s * 76 + lunge * 12;
  const torsoLean = s * 14 + lunge * 16;
  const headDrop = s * 8 + shadowFace * 6;
  const headTilt = s * -6 + shadowFace * 8;

  // Joint kinematics matched with gonFistPos() in Scene.tsx
  const rShoulderX = lerp(308, 284, s);
  const rShoulderY = 294 + breath * 0.5;
  const rUpperAngle = lerp(-12, 26, s) - lunge * 136 + armRelax * 58;
  const rForeAngle = lerp(6, -88, s) + lunge * 96 + armRelax * 14;

  const lShoulderX = 228;
  const lShoulderY = 294 + breath * 0.5;
  const lUpperAngle = lerp(14, -46, s) + lunge * 36 + armRelax * 32;
  const lForeAngle = lerp(-8, -36, s) + lunge * 22;

  const rimColor = `rgba(255, 220, 105, ${0.15 + aura * 0.85})`;
  const eyeOpen = Math.max(0.08, 1 - blink);

  return (
    <svg viewBox="0 0 540 840" style={{ overflow: 'visible', width: '100%', height: '100%' }}>
      <defs>
        <linearGradient id="gonFaceShadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a0812" stopOpacity={0.35 + shadowFace * 0.62} />
          <stop offset={`${36 + shadowFace * 24}%`} stopColor="#140f1c" stopOpacity={shadowFace * 0.72} />
          <stop offset="100%" stopColor="#140f1c" stopOpacity="0" />
        </linearGradient>
        <filter id="gonRim" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="0" stdDeviation={2 + aura * 7} floodColor="#ffcf4d" floodOpacity={aura * 0.7} />
        </filter>
      </defs>

      <g transform={flip ? 'translate(540 0) scale(-1 1)' : undefined}>
        <ellipse cx={270} cy={792} rx={105 + s * 36 + lunge * 20} ry={20 + s * 5} fill="#030408" opacity={0.78} />

        {/* ── LEGS & BOOTS ── */}
        <g transform={`translate(${242 - s * 28} ${480 + hipDrop})`}>
          <path d={`M -22 0 L -36 ${108 - s * 18} L 12 ${114 - s * 18} L 18 0 Z`} fill={SHORTS} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d={`M -30 ${106 - s * 18} L -42 ${200 - s * 42} L -10 ${204 - s * 42} L 4 ${110 - s * 18} Z`} fill={SKIN_SHADE} stroke={INK} strokeWidth={4} />
          <path d={`M -44 ${194 - s * 42} L -52 ${295 - hipDrop} L 22 ${298 - hipDrop} L 10 ${265 - hipDrop} L -8 ${196 - s * 42} Z`} fill={BOOT} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d={`M -54 ${288 - hipDrop} L 24 ${292 - hipDrop} L 24 ${306 - hipDrop} L -54 ${304 - hipDrop} Z`} fill={BOOT_SOLE} stroke={INK} strokeWidth={3.5} />
        </g>

        <g transform={`translate(${295 + s * 32 + lunge * 24} ${480 + hipDrop})`}>
          <path d={`M -18 0 L 2 ${108 - s * 18} L 48 ${102 - s * 18} L 24 0 Z`} fill={SHORTS} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d={`M 6 ${104 - s * 18} L 16 ${200 - s * 42} L 48 ${196 - s * 42} L 42 ${100 - s * 18} Z`} fill={SKIN} stroke={INK} strokeWidth={4} />
          <path d={`M 14 ${194 - s * 42} L 12 ${295 - hipDrop} L 82 ${298 - hipDrop} L 66 ${262 - hipDrop} L 48 ${192 - s * 42} Z`} fill={BOOT} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d={`M 10 ${288 - hipDrop} L 84 ${292 - hipDrop} L 84 ${306 - hipDrop} L 10 ${304 - hipDrop} Z`} fill={BOOT_SOLE} stroke={INK} strokeWidth={3.5} />
        </g>

        {/* ── UPPER BODY ── */}
        <g
          transform={`translate(270 ${490 + hipDrop}) rotate(${torsoLean}) translate(-270 -490)`}
          filter={aura > 0.12 ? 'url(#gonRim)' : undefined}
        >
          {/* Back/Left Arm */}
          <g transform={`translate(${lShoulderX} ${lShoulderY}) rotate(${lUpperAngle})`}>
            <path d="M -18 -8 L -26 84 L 18 86 L 20 -4 Z" fill={JACKET_SHADE} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
            <g transform="translate(-4 80)">
              <g transform={`rotate(${lForeAngle})`}>
                <path d="M -14 0 L -12 88 L 16 88 L 16 0 Z" fill={SKIN_SHADE} stroke={INK} strokeWidth={4} />
                <ellipse cx={2} cy={96} rx={16} ry={18} fill={SKIN_SHADE} stroke={INK} strokeWidth={4} />
              </g>
            </g>
          </g>

          {/* Torso / Jacket */}
          <path
            d={`M 218 282 L 318 282 L 336 476 Q 348 498 ${346 + clothWave * 0.6} 508 L 194 ${508 - clothWave * 0.4} Q 202 486 208 468 Z`}
            fill={JACKET}
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <path d="M 218 282 L 246 282 L 236 502 L 194 504 Z" fill={JACKET_SHADE} opacity={0.7} />
          <path d="M 200 494 L 340 494 L 344 508 L 196 508 Z" fill={JACKET_TRIM} stroke={INK} strokeWidth={3.5} />
          <path d="M 244 282 L 274 352 L 304 282 Z" fill="#18231c" stroke={INK} strokeWidth={4} />
          <path d="M 226 282 L 274 352 L 250 374 L 210 318 Z" fill={JACKET_TRIM} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M 322 282 L 274 352 L 298 374 L 334 318 Z" fill={JACKET_TRIM} stroke={INK} strokeWidth={4} strokeLinejoin="round" />

          {aura > 0.08 && (
            <path d="M 318 282 L 336 476" stroke={rimColor} strokeWidth={4 + aura * 3} strokeLinecap="round" fill="none" />
          )}

          {/* Neck */}
          <rect x={252} y={232} width={44} height={56} rx={10} fill={SKIN_SHADE} stroke={INK} strokeWidth={4.5} />

          {/* ── HEAD & HAIR ── */}
          <g transform={`translate(274 ${235 + headDrop}) rotate(${headTilt}) translate(-274 -235)`}>
            <ellipse cx={216} cy={196} rx={13} ry={21} fill={SKIN_SHADE} stroke={INK} strokeWidth={4} />
            <ellipse cx={332} cy={196} rx={13} ry={21} fill={SKIN} stroke={INK} strokeWidth={4} />

            <path
              d="M 218 170 Q 216 106 276 104 Q 336 106 334 170 Q 336 232 300 252 Q 276 264 252 252 Q 216 232 218 170 Z"
              fill={SKIN}
              stroke={INK}
              strokeWidth={5}
            />
            <path
              d="M 218 175 Q 218 232 252 252 Q 274 262 292 254 Q 254 240 242 204 Z"
              fill={SKIN_SHADE}
              opacity={0.75}
            />
            <path
              d="M 218 170 Q 216 106 276 104 Q 336 106 334 170 L 334 212 L 218 212 Z"
              fill="url(#gonFaceShadow)"
            />

            {/* Eyes */}
            <g transform={`translate(252 188) scale(1 ${eyeOpen})`}>
              <path d="M -17 -10 Q 0 -16 17 -8 L 15 10 Q 0 15 -15 10 Z" fill="#ffffff" stroke={INK} strokeWidth={3.5} />
              <ellipse cx={lookX * 5} cy={1} rx={9.5} ry={11} fill="#5c361a" />
              <ellipse cx={lookX * 5} cy={2} rx={5} ry={6.5} fill="#140a05" />
              <circle cx={lookX * 5 - 3} cy={-3} r={3} fill="#ffffff" opacity={1 - shadowFace * 0.55} />
            </g>
            <g transform={`translate(304 188) scale(1 ${eyeOpen})`}>
              <path d="M -17 -8 Q 0 -16 17 -10 L 15 10 Q 0 15 -15 10 Z" fill="#ffffff" stroke={INK} strokeWidth={3.5} />
              <ellipse cx={lookX * 5} cy={1} rx={9.5} ry={11} fill="#5c361a" />
              <ellipse cx={lookX * 5} cy={2} rx={5} ry={6.5} fill="#140a05" />
              <circle cx={lookX * 5 - 3} cy={-3} r={3} fill="#ffffff" opacity={1 - shadowFace * 0.55} />
            </g>

            {/* Brows */}
            <path d={`M 233 ${168 - fierce * 5} L 269 ${171 + fierce * 10}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
            <path d={`M 323 ${168 - fierce * 5} L 287 ${171 + fierce * 10}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />

            {/* Nose */}
            <path d="M 280 202 L 285 215 L 276 218" fill="none" stroke={SKIN_DEEP} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />

            {/* Mouth */}
            {mouth === 'calm' && <path d="M 264 234 Q 278 237 292 234" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />}
            {mouth === 'determined' && <path d="M 260 236 Q 278 231 296 236" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />}
            {mouth === 'grit' && (
              <g>
                <rect x={258} y={228} width={40} height={13} rx={4} fill="#ffffff" stroke={INK} strokeWidth={3.5} />
                <line x1={259} y1={234.5} x2={297} y2={234.5} stroke={INK} strokeWidth={2.5} />
                <line x1={270} y1={229} x2={270} y2={240} stroke={INK} strokeWidth={1.8} />
                <line x1={284} y1={229} x2={284} y2={240} stroke={INK} strokeWidth={1.8} />
              </g>
            )}
            {mouth === 'shout' && (
              <g>
                <path d="M 255 225 Q 278 218 301 225 Q 304 248 278 250 Q 252 248 255 225 Z" fill="#6b161e" stroke={INK} strokeWidth={4} />
                <path d="M 258 226 Q 278 222 298 226 L 295 232 Q 278 228 261 232 Z" fill="#ffffff" />
              </g>
            )}

            {/* Tall Spiky Hair */}
            <path
              d={`M 214 174 L 186 ${132 - hairLift * 0.4} L 214 138 L 182 ${76 - hairLift * 0.7} L 226 104
                  L 210 ${28 - hairLift} L 254 86 L 266 ${6 - hairLift * 1.15} L 290 80
                  L 318 ${12 - hairLift * 1.1} L 318 88 L 362 ${38 - hairLift * 0.85} L 342 108
                  L 382 ${88 - hairLift * 0.5} L 352 142 L 374 146 L 336 174
                  L 330 148 L 316 156 L 306 134 L 290 148 L 276 128 L 262 148 L 246 134 L 234 156 L 222 148 Z`}
              fill={HAIR}
              stroke={INK}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <path
              d={`M 266 ${26 - hairLift * 0.9} L 278 82 M 316 ${28 - hairLift * 0.9} L 306 84 M 216 ${52 - hairLift * 0.7} L 242 96 M 356 ${56 - hairLift * 0.7} L 332 108`}
              stroke={HAIR_TIP}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
            {aura > 0.1 && (
              <path
                d={`M 318 ${12 - hairLift * 1.1} L 318 88 L 362 ${38 - hairLift * 0.85}`}
                stroke={rimColor}
                strokeWidth={3.5}
                strokeLinecap="round"
                fill="none"
              />
            )}
          </g>

          {/* Front / Right Arm (Jajanken Fist Arm) */}
          <g transform={`translate(${rShoulderX} ${rShoulderY}) rotate(${rUpperAngle})`}>
            <path d="M -20 -8 L -16 86 L 26 84 L 22 -8 Z" fill={JACKET} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
            <path d="M -18 76 L 27 74 L 28 88 L -17 90 Z" fill={JACKET_TRIM} stroke={INK} strokeWidth={3.5} />
            <g transform="translate(5 86)">
              <g transform={`rotate(${rForeAngle})`}>
                <path d="M -15 0 L -13 84 L 17 84 L 16 0 Z" fill={SKIN} stroke={INK} strokeWidth={4.5} />
                <g transform={`translate(2 92) scale(${1 + fistClench * 0.15})`}>
                  <rect x={-20} y={-12} width={42} height={38} rx={lerp(14, 10, fistClench)} fill={SKIN} stroke={INK} strokeWidth={4.5} />
                  <line x1={-8} y1={-10} x2={-8} y2={6} stroke={INK} strokeWidth={3} strokeLinecap="round" />
                  <line x1={3} y1={-10} x2={3} y2={6} stroke={INK} strokeWidth={3} strokeLinecap="round" />
                  <line x1={13} y1={-10} x2={13} y2={6} stroke={INK} strokeWidth={3} strokeLinecap="round" />
                  <rect x={-18} y={2} width={lerp(24, 34, fistClench)} height={14} rx={7} fill={SKIN_SHADE} stroke={INK} strokeWidth={3.5} />
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};
