import React from 'react';
import { useStyle } from '../engine/context';
import { MANGA_SPOT } from '../widgets/theme';

// Flat-vector Sasuke Uchiha (Genin / Part 1 look), same 600 x 700 viewBox as the other characters (place with <Stage>).
export type SasukeProps = {
  mouth?: 'neutral' | 'smirk' | 'determined' | 'blow';
  /** normal dark eyes, or the Sharingan with 1-3 tomoe */
  eyes?: 'normal' | 'sharingan' | 'closed';
  tomoe?: 1 | 2 | 3;
  fierce?: number;
  blink?: number;
  style?: React.CSSProperties;
};

const INK = '#12131d';
const SKIN = '#fae6d6';
const SKIN_SHADE = '#e8be9e';
const HAIR = '#131520';
const HAIR_MID = '#1e2234';
const HAIR_HI = '#3a476c';
const SHIRT = '#212a4b';
const SHIRT_DARK = '#141a30';
const SHIRT_HI = '#323f6e';
const CLOTH = '#1b2342';
const METAL = '#d2d8e4';
const METAL_HI = '#f2f5fa';
const METAL_SHADE = '#98a3b6';
const SHARINGAN = '#dc1828';
const WHITE = '#ffffff';
const ARM_BAND = '#e9edf4';

const Eye: React.FC<{
  cx: number;
  flip?: boolean;
  eyes: NonNullable<SasukeProps['eyes']>;
  tomoe: number;
  blink: number;
  red: string;
}> = ({ cx, flip, eyes, tomoe, blink, red }) => {
  if (eyes === 'closed') {
    return (
      <path
        d={`M ${cx - 30} 374 Q ${cx} 384 ${cx + 30} 374`}
        fill="none"
        stroke={INK}
        strokeWidth={5.5}
        strokeLinecap="round"
      />
    );
  }

  const s = flip ? -1 : 1;
  const open = Math.max(0.08, 1 - blink);

  return (
    <g transform={`translate(${cx} 372) scale(${s} ${open})`}>
      {/* Sclera / eye white: sharp anime almond contour */}
      <path
        d="M -34 4 Q -10 -18 34 -4 Q 16 15 -34 4 Z"
        fill={WHITE}
        stroke={INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />

      {/* Iris - positioned slightly tucked under upper lid for focused anime gaze */}
      {eyes === 'sharingan' ? (
        <g>
          {/* Outer red iris */}
          <circle cx={2} cy={-2} r={14} fill={red} stroke={INK} strokeWidth={2.4} />
          {/* Concentric tomoe ring */}
          <circle cx={2} cy={-2} r={9.2} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.75} />
          {/* Black pupil */}
          <circle cx={2} cy={-2} r={3.8} fill={INK} />
          {/* Tomoe commas */}
          {Array.from({ length: tomoe }, (_, i) => {
            const a = (i / tomoe) * Math.PI * 2 - Math.PI / 2;
            const tx = 2 + Math.cos(a) * 9.2;
            const ty = -2 + Math.sin(a) * 9.2;
            const deg = (a * 180) / Math.PI + 90;
            return (
              <g key={i} transform={`translate(${tx} ${ty}) rotate(${deg})`}>
                <circle cx={0} cy={0} r={2.7} fill={INK} />
                <path d="M 1.4 -2 Q 4.2 1 1.8 5 Q 0.4 2 0 0 Z" fill={INK} />
              </g>
            );
          })}
          {/* Specular highlight */}
          <circle cx={-3} cy={-6.5} r={2.5} fill={WHITE} opacity={0.9} />
        </g>
      ) : (
        <g>
          {/* Deep onyx iris */}
          <circle cx={2} cy={-2} r={13.5} fill="#181a24" />
          <circle cx={2} cy={-2} r={9.5} fill="#232738" opacity={0.6} />
          <circle cx={2} cy={-2} r={4.8} fill={INK} />
          {/* Eye reflection glints */}
          <circle cx={-3} cy={-6.5} r={3.5} fill={WHITE} />
          <circle cx={5} cy={3} r={1.5} fill={WHITE} opacity={0.5} />
        </g>
      )}

      {/* Thick upper lash line with signature anime flick */}
      <path
        d="M -38 2 Q -8 -22 36 -6"
        fill="none"
        stroke={INK}
        strokeWidth={6.2}
        strokeLinecap="round"
      />
      <path
        d="M 32 -7 L 40 -11"
        fill="none"
        stroke={INK}
        strokeWidth={4.5}
        strokeLinecap="round"
      />

      {/* Upper eyelid crease */}
      <path
        d="M -24 -14 Q -4 -24 22 -15"
        fill="none"
        stroke={INK}
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.6}
      />

      {/* Subtle lower eye corner tick (clean, no heavy bags) */}
      <path
        d="M 14 11 Q 22 11 28 6"
        fill="none"
        stroke={INK}
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.45}
      />
    </g>
  );
};

export const Sasuke: React.FC<SasukeProps> = ({
  mouth = 'neutral',
  eyes = 'normal',
  tomoe = 3,
  fierce = 0,
  blink = 0,
  style,
}) => {
  const manga = useStyle() === 'manga';
  const red = manga ? MANGA_SPOT : SHARINGAN;
  const tilt = 2 + fierce * 10;

  return (
    <svg viewBox="0 0 600 700" style={{ overflow: 'visible', ...style }}>
      <defs>
        <linearGradient id="sasukePlateGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={METAL_HI} />
          <stop offset="35%" stopColor={METAL} />
          <stop offset="100%" stopColor={METAL_SHADE} />
        </linearGradient>
      </defs>

      {/* 1. BACK HAIR SPIKES (Iconic Uchiha ducktail fan hair: dynamic outward-fanning clusters) */}
      <g>
        {/* Silhouette of back hair spikes */}
        <path
          d="M 178 300
             Q 130 286 98 258
             Q 124 242 144 228
             Q 88 202 70 162
             Q 116 160 142 146
             Q 96 102 96 60
             Q 142 84 182 104
             Q 156 38 174 14
             Q 214 46 250 78
             Q 276 36 300 12
             Q 324 36 350 78
             Q 386 46 426 14
             Q 444 38 418 104
             Q 458 84 504 60
             Q 504 102 458 146
             Q 484 160 530 162
             Q 512 202 456 228
             Q 476 242 502 258
             Q 470 286 422 300
             Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />

        {/* Inner hair depth shading and highlights */}
        <path
          d="M 144 228 Q 174 210 204 184
             M 142 146 Q 182 140 224 126
             M 182 104 Q 218 112 250 112
             M 250 78 Q 276 96 300 102
             M 350 78 Q 324 96 300 102
             M 418 104 Q 382 112 350 112
             M 458 146 Q 418 140 376 126
             M 456 228 Q 426 210 396 184"
          stroke={HAIR_HI}
          strokeWidth={4.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Hair fullness behind lower cheeks/ears */}
        <path
          d="M 144 256 Q 128 328 162 372 L 180 334 Z
             M 456 256 Q 472 328 438 372 L 420 334 Z"
          fill={HAIR_MID}
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
      </g>

      {/* 2. BODY & CLOTHING (Navy high funnel-collar shirt + white arm warmers) */}
      <g>
        {/* White arm warmers on the sides */}
        <path
          d="M 50 720 L 52 654 Q 94 636 122 642 L 128 720 Z"
          fill={ARM_BAND}
          stroke={INK}
          strokeWidth={5.5}
          strokeLinejoin="round"
        />
        <path
          d="M 550 720 L 548 654 Q 506 636 478 642 L 472 720 Z"
          fill={ARM_BAND}
          stroke={INK}
          strokeWidth={5.5}
          strokeLinejoin="round"
        />
        <path d="M 64 680 Q 96 666 124 672" stroke={INK} strokeWidth={3.5} fill="none" />
        <path d="M 536 680 Q 504 666 476 672" stroke={INK} strokeWidth={3.5} fill="none" />

        {/* Navy shirt body */}
        <path
          d="M 60 720
             Q 84 590 196 552
             L 404 552
             Q 516 590 540 720
             Z"
          fill={SHIRT}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />

        {/* Shoulder fold creases */}
        <path d="M 124 644 Q 152 594 196 572" stroke={SHIRT_DARK} strokeWidth={5} fill="none" />
        <path d="M 476 644 Q 448 594 404 572" stroke={SHIRT_DARK} strokeWidth={5} fill="none" />
        <path d="M 200 574 L 206 720" stroke={SHIRT_DARK} strokeWidth={4.5} />
        <path d="M 400 574 L 394 720" stroke={SHIRT_DARK} strokeWidth={4.5} />

        {/* Neck (base inside collar) */}
        <path d="M 264 444 L 264 534 L 336 534 L 336 444 Z" fill={SKIN} />
        {/* Chin shadow cast onto neck */}
        <path d="M 264 470 Q 300 496 336 470 L 336 518 Q 300 538 264 518 Z" fill={SKIN_SHADE} />

        {/* High funnel collar - back inner rim */}
        <path
          d="M 218 468 Q 300 442 382 468 L 394 526 Q 300 554 206 526 Z"
          fill={SHIRT_DARK}
          stroke={INK}
          strokeWidth={5.5}
          strokeLinejoin="round"
        />

        {/* High funnel collar - front outer wings flaring around jaw */}
        <path
          d="M 204 556
             Q 210 478 218 456
             Q 260 474 300 482
             Q 340 474 382 456
             Q 390 478 396 556
             Q 300 584 204 556 Z"
          fill={SHIRT}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        {/* Collar center line */}
        <path d="M 300 482 L 300 578" stroke={SHIRT_DARK} strokeWidth={4} strokeLinecap="round" />
        {/* Collar rim highlight */}
        <path
          d="M 222 462 Q 260 478 300 484 Q 340 478 378 462"
          stroke={SHIRT_HI}
          strokeWidth={3.5}
          fill="none"
        />
      </g>

      {/* 3. HEAD & EARS */}
      <g>
        {/* Ears */}
        <ellipse cx={174} cy={378} rx={16} ry={25} fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d="M 174 368 Q 180 378 174 390" stroke={SKIN_SHADE} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        <ellipse cx={426} cy={378} rx={16} ry={25} fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d="M 426 368 Q 420 378 426 390" stroke={SKIN_SHADE} strokeWidth={3.5} fill="none" strokeLinecap="round" />

        {/* Head: Handsome, slender Uchiha face with clean tapered jawline */}
        <path
          d="M 178 312
             Q 174 190 300 186
             Q 426 190 422 312
             Q 422 410 354 456
             Q 300 492 246 456
             Q 178 410 178 312 Z"
          fill={SKIN}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
      </g>

      {/* 4. TOP HAIR (Full volume covering the cranium) */}
      <path
        d="M 174 270
           Q 176 178 300 172
           Q 424 178 426 270
           Q 366 234 300 232
           Q 234 234 174 270 Z"
        fill={HAIR}
        stroke={INK}
        strokeWidth={5.5}
        strokeLinejoin="round"
      />
      {/* Top hair sheen & texture */}
      <path
        d="M 202 238 Q 238 202 300 200 Q 362 202 398 238"
        stroke={HAIR_HI}
        strokeWidth={4.5}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 234 212 Q 300 188 366 212"
        stroke={HAIR_MID}
        strokeWidth={3.5}
        strokeLinecap="round"
        fill="none"
      />

      {/* 5. FOREHEAD PROTECTOR (Leaf village headband) */}
      <g>
        {/* Navy cloth band wrapping around forehead */}
        <path
          d="M 176 248
             Q 300 228 424 248
             L 426 298
             Q 300 278 174 298
             Z"
          fill={CLOTH}
          stroke={INK}
          strokeWidth={5.5}
          strokeLinejoin="round"
        />
        <path d="M 184 268 Q 212 260 234 266" stroke={INK} strokeWidth={3} fill="none" opacity={0.6} />
        <path d="M 416 268 Q 388 260 366 266" stroke={INK} strokeWidth={3} fill="none" opacity={0.6} />

        {/* Metal plate */}
        <rect
          x={232}
          y={238}
          width={136}
          height={56}
          rx={8}
          fill="url(#sasukePlateGrad)"
          stroke={INK}
          strokeWidth={5}
        />
        {/* Metal bevel highlight */}
        <rect
          x={236}
          y={242}
          width={128}
          height={48}
          rx={5}
          fill="none"
          stroke={METAL_HI}
          strokeWidth={1.8}
          opacity={0.7}
        />

        {/* 4 Corner Rivets */}
        <circle cx={242} cy={248} r={3} fill={INK} />
        <circle cx={242} cy={248} r={1.2} fill={WHITE} />
        <circle cx={358} cy={248} r={3} fill={INK} />
        <circle cx={358} cy={248} r={1.2} fill={WHITE} />
        <circle cx={242} cy={284} r={3} fill={INK} />
        <circle cx={242} cy={284} r={1.2} fill={WHITE} />
        <circle cx={358} cy={284} r={3} fill={INK} />
        <circle cx={358} cy={284} r={1.2} fill={WHITE} />

        {/* Leaf Village (Konoha) Emblem */}
        <path
          d="M 314 258
             Q 294 248 285 264
             Q 280 280 297 282
             Q 311 282 309 270
             Q 305 262 297 266
             M 314 258
             L 326 280
             L 298 283"
          fill="none"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* 6. FRONT BANGS (Sasuke's signature long cheek-framing locks + parted side fringes) */}
      <g>
        {/* Left long cheek-framing lock */}
        <path
          d="M 180 242
             Q 156 324 182 434
             Q 196 404 204 358
             L 214 288
             Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path
          d="M 184 266 Q 174 334 188 404"
          stroke={HAIR_HI}
          strokeWidth={4.5}
          strokeLinecap="round"
          fill="none"
        />

        {/* Right long cheek-framing lock */}
        <path
          d="M 420 242
             Q 444 324 418 434
             Q 404 404 396 358
             L 386 288
             Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path
          d="M 416 266 Q 426 334 412 404"
          stroke={HAIR_HI}
          strokeWidth={4.5}
          strokeLinecap="round"
          fill="none"
        />

        {/* Left temple / forehead bang draping beside the metal plate */}
        <path
          d="M 212 246
             Q 224 274 236 304
             L 248 340
             L 254 300
             Q 240 270 236 244
             Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path d="M 228 274 L 246 332" stroke={HAIR_HI} strokeWidth={3} strokeLinecap="round" />

        {/* Right temple / forehead bang draping beside the metal plate */}
        <path
          d="M 388 246
             Q 376 274 364 304
             L 352 340
             L 346 300
             Q 360 270 364 244
             Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path d="M 372 274 L 354 332" stroke={HAIR_HI} strokeWidth={3} strokeLinecap="round" />

        {/* Subtle center hairline tuft (above the plate, leaves the Konoha leaf fully visible) */}
        <path
          d="M 284 238
             L 292 250
             L 300 242
             L 308 250
             L 316 238
             Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
      </g>

      {/* 7. EYEBROWS & EYES (Intense, sharp Uchiha gaze) */}
      <g>
        {/* Eyebrows: Handsome, sharp anime slant */}
        <path
          d={`M 216 ${350 - tilt * 0.2} Q 248 ${342 - tilt * 0.1} 278 ${346 + tilt * 0.6}`}
          fill="none"
          stroke={INK}
          strokeWidth={7.5}
          strokeLinecap="round"
        />
        <path
          d={`M 384 ${350 - tilt * 0.2} Q 352 ${342 - tilt * 0.1} 322 ${346 + tilt * 0.6}`}
          fill="none"
          stroke={INK}
          strokeWidth={7.5}
          strokeLinecap="round"
        />

        {/* Eyes (Left cx=248, Right cx=352) */}
        <Eye cx={248} eyes={eyes} tomoe={tomoe} blink={blink} red={red} />
        <Eye cx={352} flip eyes={eyes} tomoe={tomoe} blink={blink} red={red} />
      </g>

      {/* 8. NOSE */}
      <g>
        <path
          d="M 300 398 L 295 416 L 303 418"
          fill="none"
          stroke={SKIN_SHADE}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={298} cy={417} r={1.5} fill={INK} opacity={0.5} />
      </g>

      {/* 9. MOUTH */}
      <g>
        {/* Neutral: Composed, cool composure */}
        {mouth === 'neutral' && (
          <g>
            <path d="M 280 452 L 320 452" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <path d="M 320 452 L 322 455" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <path d="M 294 463 Q 300 466 306 463" stroke={SKIN_SHADE} strokeWidth={3} fill="none" />
          </g>
        )}

        {/* Smirk: Sasuke's confident smirk */}
        {mouth === 'smirk' && (
          <g>
            <path
              d="M 276 456 Q 298 458 322 444"
              fill="none"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
            <path d="M 322 444 L 326 442" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <path d="M 294 465 Q 302 467 312 463" stroke={SKIN_SHADE} strokeWidth={3} fill="none" />
          </g>
        )}

        {/* Determined: Focused, intense battle grit */}
        {mouth === 'determined' && (
          <g>
            <path
              d="M 276 454 Q 300 451 324 454"
              fill="none"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
            <path d="M 275 452 L 278 456" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
            <path d="M 325 452 L 322 456" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
            <path d="M 292 465 Q 300 468 308 465" stroke={SKIN_SHADE} strokeWidth={3} fill="none" />
          </g>
        )}

        {/* Blow: Great Fireball Technique (Katon: Gōkakyū no Jutsu) */}
        {mouth === 'blow' && (
          <g>
            <ellipse cx={300} cy={452} rx={16} ry={13} fill="#70181e" stroke={INK} strokeWidth={5} />
            <ellipse cx={300} cy={454} rx={10} ry={7} fill="#b82a32" />
            <circle cx={295} cy={448} r={3} fill={WHITE} opacity={0.6} />
            <path d="M 292 472 Q 300 475 308 472" stroke={SKIN_SHADE} strokeWidth={3} fill="none" />
          </g>
        )}
      </g>
    </svg>
  );
};
