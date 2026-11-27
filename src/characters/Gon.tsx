import React from 'react';

// Flat-vector Gon (Hunter x Hunter), same 600 x 700 viewBox as the other characters (place with <Stage>).
export type GonProps = {
  mouth?: 'grin' | 'smile' | 'determined' | 'shout';
  /** brows angled down = fierce */
  fierce?: number;
  /** blink 0 = open, 1 = closed */
  blink?: number;
  style?: React.CSSProperties;
};

const INK = '#16141f';
const SKIN = '#f6d2b4';
const SKIN_SHADE = '#e3b593';
const HAIR = '#1b1d22';
const HAIR_HI = '#3d6b46';
const JACKET = '#3f8f4a';
const JACKET_DARK = '#2c6b36';
const SHIRT = '#1f2b22';

const Eye: React.FC<{ cx: number; blink: number }> = ({ cx, blink }) => {
  const open = Math.max(0.08, 1 - blink);
  return (
    <g transform={`translate(${cx} 372) scale(1 ${open})`}>
      <ellipse rx={30} ry={34} fill="#ffffff" stroke={INK} strokeWidth={5} />
      <ellipse cx={2} cy={4} rx={21} ry={26} fill="#5a3a22" />
      <ellipse cx={2} cy={6} rx={12} ry={15} fill="#140c08" />
      <circle cx={-7} cy={-6} r={8} fill="#ffffff" />
      <circle cx={9} cy={14} r={3.5} fill="#ffffff" />
    </g>
  );
};

export const Gon: React.FC<GonProps> = ({ mouth = 'grin', fierce = 0, blink = 0, style }) => {
  const browTilt = 6 + fierce * 14;
  return (
    <svg viewBox="0 0 600 700" style={{ overflow: 'visible', ...style }}>
      {/* jacket with big folded collar */}
      <path d="M 60 720 Q 80 585 205 548 L 395 548 Q 520 585 540 720 Z" fill={JACKET} stroke={INK} strokeWidth={6} />
      <path d="M 250 548 L 300 640 L 350 548 Z" fill={SHIRT} stroke={INK} strokeWidth={5} />
      <path d="M 205 548 L 300 640 L 228 690 L 160 600 Z" fill={JACKET_DARK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 395 548 L 300 640 L 372 690 L 440 600 Z" fill={JACKET_DARK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={266} y={470} width={68} height={80} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />

      {/* ears */}
      <ellipse cx={176} cy={385} rx={20} ry={30} fill={SKIN} stroke={INK} strokeWidth={5} />
      <ellipse cx={424} cy={385} rx={20} ry={30} fill={SKIN} stroke={INK} strokeWidth={5} />

      {/* head */}
      <path d="M 178 330 Q 172 200 300 196 Q 428 200 422 330 Q 426 450 352 486 Q 300 508 248 486 Q 174 450 178 330 Z" fill={SKIN} stroke={INK} strokeWidth={6} />

      {/* tall spiky hair, swept up and back */}
      <path
        d="M 170 330 L 128 250 L 176 262 L 120 150 L 196 196 L 168 60 L 246 160 L 262 18 L 312 150 L 366 30 L 368 168 L 448 70 L 420 200 L 492 160 L 446 262 L 486 268 L 430 330
           L 420 290 L 398 300 L 384 262 L 352 282 L 330 248 L 300 280 L 276 246 L 250 284 L 222 258 L 204 300 L 182 292 Z"
        fill={HAIR}
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d="M 262 60 L 282 170 M 366 70 L 340 175 M 196 196 L 228 230 M 448 110 L 404 210" stroke={HAIR_HI} strokeWidth={9} strokeLinecap="round" />

      {/* brows */}
      <path d={`M 214 ${318 - browTilt * 0.2} L 278 ${318 + browTilt}`} stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <path d={`M 386 ${318 - browTilt * 0.2} L 322 ${318 + browTilt}`} stroke={INK} strokeWidth={11} strokeLinecap="round" />

      <Eye cx={246} blink={blink} />
      <Eye cx={354} blink={blink} />

      {/* nose */}
      <path d="M 300 405 L 294 425 L 304 427" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />

      {/* mouth */}
      {mouth === 'grin' && (
        <g>
          <path d="M 252 444 Q 300 500 348 444 Z" fill="#7a1f24" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 256 446 L 344 446 L 338 458 L 262 458 Z" fill="#ffffff" />
        </g>
      )}
      {mouth === 'smile' && <path d="M 266 448 Q 300 474 334 448" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      {mouth === 'determined' && <path d="M 272 456 Q 300 448 328 456" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      {mouth === 'shout' && (
        <g>
          <ellipse cx={300} cy={458} rx={34} ry={30} fill="#7a1f24" stroke={INK} strokeWidth={5} />
          <path d="M 270 442 Q 300 432 330 442 L 326 450 Q 300 442 274 450 Z" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
};
