import React from 'react';

// Flat-vector Kakashi: tilted silver hair, mask over the lower face, headband over his left eye, Jonin vest.
// Same 600 x 700 viewBox as the other characters (place with <Stage>).
export type KakashiProps = {
  /** the visible right eye: lazy (half-lidded), happy (^ arc), serious */
  eye?: 'lazy' | 'happy' | 'serious';
  /** lift the headband to show the Sharingan eye */
  sharingan?: boolean;
  style?: React.CSSProperties;
};

const INK = '#16141f';
const SKIN = '#f3d6bf';
const SKIN_SHADE = '#ddb79a';
const HAIR = '#e9ecf2';
const HAIR_SHADE = '#b9c0cf';
const MASK = '#2a3350';
const VEST = '#6b7f4a';
const VEST_DARK = '#556638';
const CLOTH = '#26355f';
const METAL = '#cfd5de';

export const Kakashi: React.FC<KakashiProps> = ({ eye = 'lazy', sharingan = false, style }) => (
  <svg viewBox="0 0 600 700" style={{ overflow: 'visible', ...style }}>
    {/* Jonin vest over a dark shirt, high collar */}
    <path d="M 60 720 Q 80 590 200 552 L 400 552 Q 520 590 540 720 Z" fill={MASK} stroke={INK} strokeWidth={6} />
    <path d="M 110 720 Q 128 610 214 566 L 290 600 L 290 720 Z M 490 720 Q 472 610 386 566 L 310 600 L 310 720 Z" fill={VEST} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={150} y={632} width={70} height={56} rx={8} fill={VEST_DARK} stroke={INK} strokeWidth={4} />
    <rect x={380} y={632} width={70} height={56} rx={8} fill={VEST_DARK} stroke={INK} strokeWidth={4} />
    <path d="M 212 506 Q 300 488 388 506 L 404 592 Q 300 618 196 592 Z" fill={VEST} stroke={INK} strokeWidth={6} strokeLinejoin="round" />

    {/* ears */}
    <ellipse cx={176} cy={390} rx={18} ry={28} fill={SKIN} stroke={INK} strokeWidth={5} />
    <ellipse cx={424} cy={390} rx={18} ry={28} fill={SKIN} stroke={INK} strokeWidth={5} />

    {/* head */}
    <path d="M 178 330 Q 174 212 300 206 Q 426 212 422 330 Q 422 440 350 484 Q 300 506 250 484 Q 178 440 178 330 Z" fill={SKIN} stroke={INK} strokeWidth={6} />

    {/* mask: covers the face from the nose down */}
    <path d="M 180 380 Q 300 360 420 380 Q 424 446 352 486 Q 300 508 248 486 Q 176 446 180 380 Z" fill={MASK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 300 372 L 292 410" stroke={INK} strokeWidth={3} opacity={0.6} />

    {/* silver hair, swept up and leaning to his left */}
    <path
      d="M 172 300 L 120 250 L 176 238 L 128 168 L 206 186 L 194 96 L 262 160 L 290 50 L 330 150 L 400 70 L 392 170 L 488 120 L 444 220 L 520 222 L 432 286 L 430 260 L 170 260 Z"
      fill={HAIR}
      stroke={INK}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <path d="M 206 186 L 236 230 M 290 70 L 296 200 M 400 90 L 360 210 M 488 130 L 420 240" stroke={HAIR_SHADE} strokeWidth={6} strokeLinecap="round" />

    {/* headband: tilted down over his left eye (viewer's right) */}
    <path d="M 176 262 Q 300 246 424 290 L 424 336 Q 300 290 176 304 Z" fill={CLOTH} stroke={INK} strokeWidth={5} />
    <path d={sharingan ? 'M 236 252 L 366 262 L 362 312 L 232 302 Z' : 'M 300 262 L 424 300 L 424 372 L 296 318 Z'} fill={METAL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />

    {/* visible right eye (viewer's left) */}
    {eye === 'happy' ? (
      <path d="M 220 352 Q 248 326 276 352" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    ) : (
      <g>
        <path d="M 218 352 Q 248 334 280 350 Q 260 368 218 352 Z" fill="#ffffff" stroke={INK} strokeWidth={5} />
        <circle cx={250} cy={351} r={8} fill="#1b1b24" />
        <path d={eye === 'serious' ? 'M 214 340 L 282 344' : 'M 214 346 Q 248 336 284 346'} stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none" />
      </g>
    )}
    {sharingan && (
      <g>
        <path d="M 320 352 Q 350 334 382 350 Q 362 368 320 352 Z" fill="#ffffff" stroke={INK} strokeWidth={5} />
        <circle cx={352} cy={351} r={9} fill="#d4141f" stroke={INK} strokeWidth={2} />
        <circle cx={352} cy={351} r={3} fill={INK} />
        <path d="M 340 320 L 350 392" stroke={INK} strokeWidth={4} />
      </g>
    )}
    {/* brow */}
    <path d="M 214 322 L 280 326" stroke={HAIR_SHADE} strokeWidth={6} strokeLinecap="round" />
    <path d="M 300 360 L 296 376" stroke={SKIN_SHADE} strokeWidth={3} />
  </svg>
);
