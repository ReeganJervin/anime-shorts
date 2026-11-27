import React from 'react';

// Flat-vector Naruto (Shippuden look), same 600 x 700 viewBox as the other characters (place with <Stage>).
export type NarutoProps = {
  mouth?: 'grin' | 'smile' | 'determined' | 'tired' | 'curious';
  /** eyes: open, closed happy arcs (^ ^), half-closed (exhausted), spirals (dazed), or Sage Mode (pigment + toad pupils) */
  eyes?: 'open' | 'happy' | 'tired' | 'dazed' | 'sage';
  /** brows angled down = fierce */
  fierce?: number;
  /** 0..1 sweat drops */
  sweat?: number;
  blink?: number;
  style?: React.CSSProperties;
};

const INK = '#16141f';
const SKIN = '#f8d3ae';
const SKIN_SHADE = '#e7b48a';
const HAIR = '#f7c832';
const HAIR_SHADE = '#e0a51b';
const IRIS = '#2f7fd8';
const ORANGE = '#f28a24';
const ORANGE_DARK = '#d26a10';
const BLACK = '#24232b';
const CLOTH = '#26355f';
const METAL = '#cfd5de';

const Eye: React.FC<{ cx: number; flip?: boolean; eyes: NonNullable<NarutoProps['eyes']>; blink: number }> = ({ cx, flip, eyes, blink }) => {
  const s = flip ? -1 : 1;
  if (eyes === 'dazed') {
    // spiral eyes: caught in a genjutsu
    return <path d={`M ${cx} 376 m 0 -4 a 4 4 0 1 1 -4 4 a 9 9 0 1 1 9 9 a 15 15 0 1 1 -15 -15 a 21 21 0 1 1 21 21`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" transform={flip ? `scale(-1 1) translate(${-2 * cx} 0)` : undefined} />;
  }
  if (eyes === 'happy') {
    return <path d={`M ${cx - 28} 382 Q ${cx} 352 ${cx + 28} 382`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />;
  }
  if (eyes === 'sage') {
    // Sage Mode: dark pigment around the eye, yellow iris, horizontal toad pupil
    return (
      <g transform={`translate(${cx} 376) scale(${s} 1)`}>
        <path d="M -46 6 Q -36 -38 10 -30 Q 46 -24 44 -4 Q 40 22 0 22 Q -34 22 -46 6 Z" fill="#f0a27a" stroke={INK} strokeWidth={3} />
        <path d="M -30 22 Q 0 34 30 20" fill="none" stroke="#c9603c" strokeWidth={5} strokeLinecap="round" />
        <path d="M -36 4 Q -10 -30 34 -8 Q 20 26 -36 4 Z" fill="#ffffff" stroke={INK} strokeWidth={5} />
        <circle cx={2} cy={0} r={16} fill="#e8b923" stroke={INK} strokeWidth={2} />
        <rect x={-10} y={-4} width={24} height={8} rx={3} fill={INK} />
        <path d="M -40 2 Q -10 -36 38 -10" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      </g>
    );
  }
  const open = Math.max(0.08, (eyes === 'tired' ? 0.45 : 1) * (1 - blink));
  return (
    <g transform={`translate(${cx} 376) scale(${s} ${open})`}>
      <path d="M -36 4 Q -10 -30 34 -8 Q 20 26 -36 4 Z" fill="#ffffff" stroke={INK} strokeWidth={5} />
      <circle cx={2} cy={0} r={17} fill={IRIS} />
      <circle cx={2} cy={0} r={8} fill="#0e2a52" />
      <circle cx={-5} cy={-6} r={5} fill="#ffffff" />
      <path d="M -40 2 Q -10 -36 38 -10" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

export const Naruto: React.FC<NarutoProps> = ({ mouth = 'grin', eyes = 'open', fierce = 0, sweat = 0, blink = 0, style }) => {
  const tilt = 4 + fierce * 12;
  return (
    <svg viewBox="0 0 600 700" style={{ overflow: 'visible', ...style }}>
      {/* jacket: orange with black shoulders and a high collar */}
      <path d="M 60 720 Q 80 590 200 552 L 400 552 Q 520 590 540 720 Z" fill={ORANGE} stroke={INK} strokeWidth={6} />
      <path d="M 60 720 Q 80 590 200 552 L 236 552 Q 150 610 132 720 Z" fill={BLACK} />
      <path d="M 540 720 Q 520 590 400 552 L 364 552 Q 450 610 468 720 Z" fill={BLACK} />
      <path d="M 60 720 Q 80 590 200 552 L 400 552 Q 520 590 540 720" fill="none" stroke={INK} strokeWidth={6} />
      <rect x={266} y={470} width={68} height={86} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
      <path d="M 222 520 L 378 520 L 392 600 Q 300 626 208 600 Z" fill={BLACK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 300 528 L 300 640" stroke={ORANGE_DARK} strokeWidth={6} />
      <rect x={292} y={560} width={16} height={22} rx={3} fill={METAL} stroke={INK} strokeWidth={3} />

      {/* ears */}
      <ellipse cx={176} cy={392} rx={20} ry={30} fill={SKIN} stroke={INK} strokeWidth={5} />
      <ellipse cx={424} cy={392} rx={20} ry={30} fill={SKIN} stroke={INK} strokeWidth={5} />

      {/* head with a slightly pointed chin */}
      <path d="M 178 330 Q 172 210 300 204 Q 428 210 422 330 Q 424 440 350 486 Q 300 508 250 486 Q 176 440 178 330 Z" fill={SKIN} stroke={INK} strokeWidth={6} />

      {/* spiky blond hair: big crown + bangs at the sides */}
      <path
        d="M 168 336 L 110 300 L 158 282 L 92 214 L 170 222 L 120 128 L 214 176 L 210 66 L 276 160 L 312 40 L 344 158 L 410 70 L 398 180 L 486 128 L 438 224 L 512 214 L 446 282 L 494 300 L 432 336
           L 424 300 L 404 270 L 196 270 L 176 300 Z"
        fill={HAIR}
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d="M 196 270 L 182 350 L 206 300 Z M 404 270 L 418 350 L 394 300 Z" fill={HAIR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 214 176 L 244 236 M 312 70 L 306 200 M 398 180 L 368 236 M 158 282 L 190 270" stroke={HAIR_SHADE} strokeWidth={7} strokeLinecap="round" />

      {/* forehead protector: cloth band + metal plate with a leaf swirl */}
      <path d="M 178 262 Q 300 238 422 262 L 424 304 Q 300 282 176 304 Z" fill={CLOTH} stroke={INK} strokeWidth={5} />
      <rect x={232} y={248} width={136} height={56} rx={8} fill={METAL} stroke={INK} strokeWidth={5} />
      <circle cx={242} cy={258} r={3.5} fill={INK} />
      <circle cx={358} cy={258} r={3.5} fill={INK} />
      <circle cx={242} cy={294} r={3.5} fill={INK} />
      <circle cx={358} cy={294} r={3.5} fill={INK} />
      <path d="M 318 266 Q 296 258 286 274 Q 280 290 298 292 Q 312 292 310 280 Q 306 272 298 276 M 318 266 L 330 290 L 300 294" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />

      {/* brows */}
      <path d={`M 214 ${334 - tilt * 0.3} L 276 ${336 + tilt}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d={`M 386 ${334 - tilt * 0.3} L 324 ${336 + tilt}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />

      <Eye cx={248} eyes={eyes} blink={blink} />
      <Eye cx={352} flip eyes={eyes} blink={blink} />

      {/* whisker marks */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <path d={`M ${196} ${410 + i * 16} L ${236} ${414 + i * 13}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d={`M ${404} ${410 + i * 16} L ${364} ${414 + i * 13}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      ))}

      {/* nose */}
      <path d="M 300 408 L 294 426 L 304 428" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />

      {/* mouth */}
      {mouth === 'grin' && (
        <g>
          <path d="M 246 448 Q 300 510 354 448 Z" fill="#7a1f24" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 250 450 L 350 450 L 342 462 L 258 462 Z" fill="#ffffff" />
        </g>
      )}
      {mouth === 'smile' && <path d="M 264 454 Q 300 480 336 454" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      {mouth === 'determined' && <path d="M 272 462 Q 300 454 328 462" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      {mouth === 'curious' && <ellipse cx={300} cy={462} rx={13} ry={15} fill="#7a1f24" stroke={INK} strokeWidth={5} />}
      {mouth === 'tired' && (
        <g>
          <path d="M 270 452 Q 300 440 330 452 Q 326 484 300 486 Q 274 484 270 452 Z" fill="#7a1f24" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 278 452 Q 300 446 322 452" fill="none" stroke="#ffffff" strokeWidth={5} />
        </g>
      )}

      {/* sweat */}
      {sweat > 0 && (
        <g opacity={sweat} transform={`translate(0 ${(1 - sweat) * -20})`}>
          <path d="M 446 300 Q 468 336 456 352 Q 438 366 428 346 Q 424 330 446 300 Z" fill="#9fdcff" stroke={INK} strokeWidth={4} />
          <path d="M 158 330 Q 174 356 166 368 Q 152 378 146 364 Q 144 352 158 330 Z" fill="#9fdcff" stroke={INK} strokeWidth={4} />
        </g>
      )}
    </svg>
  );
};
