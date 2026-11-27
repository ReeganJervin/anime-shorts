import React from 'react';
import { clamp01, lerp } from '../timeline';

export type KilluaRigProps = {
  /** 'observe' = standing calmly watching; 'intervene' = lunging forward catching Gon's wrist */
  mode?: 'observe' | 'intervene';
  /** 0 = normal eyes, 1 = sharp cat-like assassin eyes */
  sharp?: number;
  /** mouth expression */
  mouth?: 'neutral' | 'tense' | 'shout';
  /** gaze offset (-1 left .. 1 right) */
  lookX?: number;
  /** 0..1: lowers Killua's grabbing arms smoothly during aftermath */
  armLower?: number;
  /** 0..1: wind flutter on hair & shirt */
  wind?: number;
  /** 0..1: cyan assassin electric spark during intervention */
  electric?: number;
  /** 0 = open, 1 = closed */
  blink?: number;
  /** time in seconds */
  time?: number;
  /** flip horizontally */
  flip?: boolean;
};

const INK = '#12101a';
const SKIN = '#f1dcc7';
const SKIN_SHADE = '#d2b79c';
const HAIR = '#e4ebf5';
const HAIR_SHADE = '#a8b3cc';
const SHIRT = '#241e3b';
const SHIRT_COLLAR = '#372e58';
const SHORTS = '#1d1c2e';
const BOOT = '#2b2847';

export const KilluaRig: React.FC<KilluaRigProps> = ({
  mode = 'observe',
  sharp = 0,
  mouth = 'neutral',
  lookX = 0,
  armLower = 0,
  wind = 0,
  electric = 0,
  blink = 0,
  time = 0,
  flip = false,
}) => {
  const breath = Math.sin(time * 2.1 + 1.2) * 1.8;
  const hairWave = Math.sin(time * (3.5 + wind * 15)) * (1.5 + wind * 6);
  const eyeOpen = Math.max(0.08, 1 - blink);
  const pupilW = lerp(8.5, 4.2, sharp);
  const isIntervene = mode === 'intervene';
  const low = clamp01(armLower) * 75;

  return (
    <svg viewBox="0 0 540 840" style={{ overflow: 'visible', width: '100%', height: '100%' }}>
      <g transform={flip ? 'translate(540 0) scale(-1 1)' : undefined}>
        {/* Ground shadow */}
        <ellipse cx={270} cy={792} rx={isIntervene ? 120 : 88} ry={18} fill="#030408" opacity={0.75} />

        {/* Legs */}
        {isIntervene ? (
          <g>
            <path d="M 218 492 L 154 646 L 194 652 L 248 504 Z" fill={SKIN_SHADE} stroke={INK} strokeWidth={4.5} />
            <path d="M 148 640 L 116 782 L 176 786 L 196 648 Z" fill={BOOT} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
            <path d="M 284 492 L 328 638 L 366 632 L 316 492 Z" fill={SKIN} stroke={INK} strokeWidth={4.5} />
            <path d="M 326 632 L 336 784 L 404 786 L 372 628 Z" fill={BOOT} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          </g>
        ) : (
          <g>
            <path d="M 232 496 L 222 652 L 254 652 L 262 496 Z" fill={SKIN_SHADE} stroke={INK} strokeWidth={4} />
            <path d="M 218 648 L 214 782 L 264 784 L 256 648 Z" fill={BOOT} stroke={INK} strokeWidth={4.5} />
            <path d="M 280 496 L 288 652 L 320 652 L 312 496 Z" fill={SKIN} stroke={INK} strokeWidth={4} />
            <path d="M 286 648 L 288 784 L 338 782 L 322 648 Z" fill={BOOT} stroke={INK} strokeWidth={4.5} />
          </g>
        )}

        {/* Shorts */}
        <path
          d={isIntervene ? 'M 216 446 L 326 446 L 352 532 L 188 532 Z' : 'M 220 446 L 320 446 L 330 534 L 210 534 Z'}
          fill={SHORTS}
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />

        {/* Upper Body */}
        <g transform={`translate(0 ${breath}) rotate(${isIntervene ? 12 : 0} 270 460)`}>
          {isIntervene ? (
            <g>
              <path d={`M 304 294 L 414 ${348 + low * 0.5} L 406 ${378 + low * 0.5} L 298 326 Z`} fill={SHIRT} stroke={INK} strokeWidth={4.5} />
              <path d={`M 410 ${350 + low * 0.5} L 492 ${396 + low} L 484 ${424 + low} L 402 ${378 + low * 0.5} Z`} fill={SKIN} stroke={INK} strokeWidth={4.5} />
              <ellipse cx={492} cy={410 + low} rx={22} ry={18} fill={SKIN} stroke={INK} strokeWidth={4.5} />
            </g>
          ) : (
            <g>
              <path d="M 298 292 L 336 420 L 312 430 L 284 322 Z" fill={SHIRT} stroke={INK} strokeWidth={4.5} />
              <ellipse cx={322} cy={438} rx={15} ry={18} fill={SKIN_SHADE} stroke={INK} strokeWidth={4} />
            </g>
          )}

          {/* Dark Turtleneck Torso */}
          <path d="M 222 284 L 318 284 L 324 452 L 216 452 Z" fill={SHIRT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 244 244 Q 270 260 296 244 L 302 286 L 238 286 Z" fill={SHIRT_COLLAR} stroke={INK} strokeWidth={4.5} />

          {isIntervene ? (
            <g>
              <path d={`M 232 296 L 346 ${368 + low * 0.5} L 336 ${400 + low * 0.5} L 222 330 Z`} fill={SHIRT} stroke={INK} strokeWidth={4.5} />
              <path d={`M 340 ${370 + low * 0.5} L 444 ${410 + low} L 438 ${438 + low} L 334 ${398 + low * 0.5} Z`} fill={SKIN} stroke={INK} strokeWidth={4.5} />
              <ellipse cx={448} cy={424 + low} rx={20} ry={17} fill={SKIN} stroke={INK} strokeWidth={4.5} />
            </g>
          ) : (
            <g>
              <path d="M 222 292 L 204 428 L 234 434 L 244 316 Z" fill={SHIRT} stroke={INK} strokeWidth={4.5} />
              <ellipse cx={218} cy={442} rx={16} ry={18} fill={SKIN} stroke={INK} strokeWidth={4} />
            </g>
          )}

          <rect x={252} y={214} width={36} height={42} fill={SKIN_SHADE} stroke={INK} strokeWidth={4} />

          <g transform={`translate(270 220) rotate(${isIntervene ? -4 : 0}) translate(-270 -220)`}>
            <ellipse cx={218} cy={176} rx={12} ry={20} fill={SKIN_SHADE} stroke={INK} strokeWidth={4} />
            <ellipse cx={322} cy={176} rx={12} ry={20} fill={SKIN} stroke={INK} strokeWidth={4} />
            <path
              d="M 220 158 Q 218 100 270 98 Q 322 100 320 158 Q 322 214 290 232 Q 270 242 250 232 Q 218 214 220 158 Z"
              fill={SKIN}
              stroke={INK}
              strokeWidth={4.8}
            />

            <g transform={`translate(248 172) scale(1 ${eyeOpen})`}>
              <ellipse rx={15} ry={17} fill="#ffffff" stroke={INK} strokeWidth={3.5} />
              <ellipse cx={1 + lookX * 4} cy={1} rx={10} ry={13} fill="#356dd1" />
              <ellipse cx={1 + lookX * 4} cy={2} rx={pupilW} ry={10} fill="#0a1638" />
              <circle cx={-3 + lookX * 4} cy={-4} r={3.5} fill="#ffffff" />
            </g>
            <g transform={`translate(294 172) scale(1 ${eyeOpen})`}>
              <ellipse rx={15} ry={17} fill="#ffffff" stroke={INK} strokeWidth={3.5} />
              <ellipse cx={1 + lookX * 4} cy={1} rx={10} ry={13} fill="#356dd1" />
              <ellipse cx={1 + lookX * 4} cy={2} rx={pupilW} ry={10} fill="#0a1638" />
              <circle cx={-3 + lookX * 4} cy={-4} r={3.5} fill="#ffffff" />
            </g>

            <path d={`M 232 ${152 - sharp * 4} L 263 ${155 + sharp * 7}`} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
            <path d={`M 308 ${152 - sharp * 4} L 277 ${155 + sharp * 7}`} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />

            <path d="M 271 188 L 275 198 L 268 200" fill="none" stroke={SKIN_SHADE} strokeWidth={3} strokeLinecap="round" />
            {mouth === 'neutral' && <path d="M 256 215 Q 270 220 284 215" fill="none" stroke={INK} strokeWidth={3.8} strokeLinecap="round" />}
            {mouth === 'tense' && <path d="M 256 218 L 284 216" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />}
            {mouth === 'shout' && (
              <path d="M 254 210 Q 270 206 286 210 Q 288 228 270 230 Q 252 228 254 210 Z" fill="#6b161e" stroke={INK} strokeWidth={3.8} />
            )}

            <path
              d={`M 216 160 L ${188 + hairWave * 0.4} 128 L 214 132 L ${174 + hairWave * 0.6} 84
                  L 224 102 L ${202 + hairWave} 44 L 246 84 L ${258 + hairWave * 0.5} 24
                  L 282 76 L ${308 + hairWave * 0.6} 26 L 312 86 L ${348 + hairWave * 0.7} 56
                  L 326 108 L ${364 + hairWave * 0.5} 102 L 332 138 L 348 142 L 322 162
                  L 314 138 L 298 148 L 284 126 L 270 146 L 254 128 L 240 146 L 226 136 Z`}
              fill={HAIR}
              stroke={INK}
              strokeWidth={4.8}
              strokeLinejoin="round"
            />
            <path d="M 258 46 L 270 98 M 304 48 L 296 98 M 208 72 L 234 110" stroke={HAIR_SHADE} strokeWidth={4} strokeLinecap="round" />
          </g>
        </g>

        {electric > 0.05 && (
          <g opacity={clamp01(electric)}>
            <polyline points="160,360 215,320 205,345 270,295" fill="none" stroke="#78e8ff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="360,240 410,210 398,238 455,205" fill="none" stroke="#b8f5ff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </g>
    </svg>
  );
};

// =========================================================================
// Dedicated Extreme Close-Up Rig for Scene 05 (Killua realizes the danger)
// =========================================================================
export type KilluaEyeCloseUpProps = {
  sharp: number;
  gazeX: number;
  auraReflect: number;
  sweat: number;
  time: number;
};

export const KilluaEyeCloseUp: React.FC<KilluaEyeCloseUpProps> = ({
  sharp,
  gazeX,
  auraReflect,
  sweat,
  time,
}) => {
  const s = clamp01(sharp);
  const breath = Math.sin(time * 2.2) * 3;
  const pupilRx = lerp(38, 13, s);
  const pupilRy = lerp(42, 49, s);
  const upperLidDrop = lerp(0, 15, s);
  const eyePulse = Math.sin(time * 18) * 1.4 * s;

  const renderEye = (cx: number, cy: number, flipSide: number) => (
    <g transform={`translate(${cx} ${cy + breath * 0.4})`}>
      <ellipse cx={0} cy={-8} rx={128} ry={82} fill="#cfa98a" opacity={0.45} />
      <path
        d={`M -116 ${12 - upperLidDrop * 0.25} Q -18 ${-76 + upperLidDrop} 112 ${0} Q 76 ${66} 0 ${66} Q -76 ${64} -116 ${12 - upperLidDrop * 0.25} Z`}
        fill="#f7f9fc"
        stroke={INK}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      <g transform={`translate(${gazeX * 18 + eyePulse} 4)`}>
        <ellipse cx={0} cy={0} rx={58} ry={62} fill="#163b82" stroke="#0c204d" strokeWidth={4} />
        <ellipse cx={0} cy={2} rx={48} ry={52} fill="#3c7ee8" />
        <ellipse cx={0} cy={22} rx={36} ry={22} fill="#88c2ff" opacity={0.58} />
        {auraReflect > 0.02 && (
          <ellipse cx={20 * flipSide} cy={8} rx={18} ry={24} fill="#ffd654" opacity={auraReflect * 0.72} />
        )}
        <ellipse cx={0} cy={0} rx={pupilRx} ry={pupilRy} fill="#050a1a" />
        <ellipse cx={-20} cy={-20} rx={11} ry={13} fill="#ffffff" opacity={0.95} />
        <circle cx={20} cy={18} r={5.5} fill="#ffffff" opacity={0.82} />
      </g>
      <path d={`M -120 ${12 - upperLidDrop * 0.25} Q -18 ${-80 + upperLidDrop} 116 ${0}`} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
      <path d={`M -88 ${-52 + upperLidDrop * 0.4} Q 0 ${-90 + upperLidDrop * 0.5} 90 ${-48}`} fill="none" stroke="#b59479" strokeWidth={4} strokeLinecap="round" />
    </g>
  );

  return (
    <svg viewBox="0 0 1080 1920" style={{ overflow: 'visible', width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id="killuaFaceBg" cx="50%" cy="48%" r="65%">
          <stop offset="0%" stopColor="#1b2236" />
          <stop offset="100%" stopColor="#04050a" />
        </radialGradient>
        <linearGradient id="killuaSkinGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f2decb" />
          <stop offset="65%" stopColor="#dfbfa3" />
          <stop offset="100%" stopColor="#9e7b62" />
        </linearGradient>
        <linearGradient id="killuaBrowShadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1c2238" stopOpacity={0.55 + s * 0.25} />
          <stop offset="100%" stopColor="#1c2238" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="killuaRimGold" x1="1" y1="0" x2="0" y2="0.5">
          <stop offset="0%" stopColor="#ffd257" stopOpacity={0.12 + auraReflect * 0.55} />
          <stop offset="40%" stopColor="#ffd257" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width={1080} height={1920} fill="url(#killuaFaceBg)" />

      <g transform={`translate(0 ${breath})`}>
        <path
          d="M 105 320 L 975 320 Q 980 860 932 1175 Q 845 1470 540 1585 Q 235 1470 148 1175 Q 100 860 105 320 Z"
          fill="url(#killuaSkinGrad)"
          stroke={INK}
          strokeWidth={8}
        />
        <path
          d="M 105 320 L 975 320 Q 980 860 932 1175 Q 845 1470 540 1585 Q 235 1470 148 1175 Q 100 860 105 320 Z"
          fill="url(#killuaRimGold)"
        />
        <rect x={110} y={560} width={860} height={310} fill="url(#killuaBrowShadow)" />

        <path d="M 544 1030 L 528 1140 L 552 1152" fill="none" stroke="#9e7a60" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />

        <path d={`M 454 ${1328 + s * 6} Q 540 ${1320 - s * 10} 626 ${1328 + s * 6}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d="M 505 1358 Q 540 1365 575 1358" fill="none" stroke="#b59479" strokeWidth={4} strokeLinecap="round" />

        {renderEye(316, 875, 1)}
        {renderEye(764, 875, 1)}

        <path d={`M 188 ${772 - s * 20} Q 312 ${748 - s * 14} 444 ${796 + s * 28}`} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" />
        <path d={`M 892 ${772 - s * 20} Q 768 ${748 - s * 14} 636 ${796 + s * 28}`} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" />

        {/* Tapered Anime Silver Hair Locks */}
        <path
          d="M -20 260 L 1100 260 L 1100 660 L 995 575 L 945 815 L 845 640 L 745 850 L 635 675 L 540 890 L 445 670 L 340 845 L 240 640 L 140 810 L 85 575 L -20 660 Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        <polygon points="540,875 495,520 585,520" fill={HAIR_SHADE} opacity={0.45} />
        <polygon points="745,838 705,520 790,520" fill={HAIR_SHADE} opacity={0.45} />
        <polygon points="340,835 300,520 385,520" fill={HAIR_SHADE} opacity={0.45} />
        <polygon points="945,800 905,500 985,500" fill={HAIR_SHADE} opacity={0.45} />
        <polygon points="140,795 105,500 180,500" fill={HAIR_SHADE} opacity={0.45} />

        {sweat > 0.05 && (
          <g transform={`translate(876 ${940 + sweat * 50})`} opacity={clamp01(sweat)}>
            <path d="M 0 0 Q 18 32 0 58 Q -18 32 0 0 Z" fill="#b4dcff" stroke={INK} strokeWidth={4} />
            <ellipse cx={-5} cy={32} rx={3} ry={8} fill="#ffffff" opacity={0.85} />
          </g>
        )}
      </g>

      <rect x={0} y={0} width={1080} height={340} fill="#03040a" />
      <rect x={0} y={1560} width={1080} height={360} fill="#03040a" />
      <rect x={0} y={330} width={1080} height={150} fill="url(#killuaBrowShadow)" />
    </svg>
  );
};
