import React from 'react';

// Flat-vector Might Guy: Lee's teacher. Longer bowl cut, heavier brows, square jaw, green jumpsuit under a jonin flak vest.
// Same 600 x 700 viewBox (place with <Stage>).
export type MightGuyProps = {
  mouth?: 'grin' | 'shout' | 'determined' | 'pained';
  /** open (round eyes), blank (white, no pupils: gates open), closed (exhausted) */
  eyes?: 'open' | 'blank' | 'closed';
  /** 0..1 hair standing up (Eighth Gate) */
  hairUp?: number;
  sparkle?: number;
  fierce?: number;
  style?: React.CSSProperties;
};

const INK = '#16141f';
const SKIN = '#f3cfae';
const SKIN_SHADE = '#ddb08c';
const HAIR = '#111219';
const HAIR_HI = '#3d4a66';
const GREEN = '#3e9b45';
const VEST = '#5f7d45';
const VEST_DARK = '#4a6534';

export const MightGuy: React.FC<MightGuyProps> = ({ mouth = 'grin', eyes = 'open', hairUp = 0, sparkle = 0, fierce = 0, style }) => {
  const tilt = fierce * 14;
  const up = Math.max(0, Math.min(1, hairUp));
  return (
    <svg viewBox="0 0 600 700" style={{ overflow: 'visible', ...style }}>
      {/* jumpsuit + jonin flak vest with scroll pouches */}
      <path d="M 50 720 Q 70 580 200 546 L 400 546 Q 530 580 550 720 Z" fill={GREEN} stroke={INK} strokeWidth={6} />
      <path d="M 92 720 Q 104 600 214 556 L 300 600 L 386 556 Q 496 600 508 720 Z" fill={VEST} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[150, 196, 404, 450].map((x) => (
        <rect key={x} x={x - 20} y={630} width={40} height={64} rx={6} fill={VEST_DARK} stroke={INK} strokeWidth={4} />
      ))}
      <path d="M 300 600 L 300 720" stroke={INK} strokeWidth={5} />
      <rect x={262} y={466} width={76} height={90} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
      {/* the vest's high collar */}
      <path d="M 206 534 Q 300 512 394 534 L 404 590 L 300 606 L 196 590 Z" fill={VEST} stroke={INK} strokeWidth={6} strokeLinejoin="round" />

      {/* ears */}
      <ellipse cx={166} cy={396} rx={20} ry={30} fill={SKIN} stroke={INK} strokeWidth={5} />
      <ellipse cx={434} cy={396} rx={20} ry={30} fill={SKIN} stroke={INK} strokeWidth={5} />

      {/* head: broader, with a square jaw */}
      <path d="M 168 326 Q 164 206 300 200 Q 436 206 432 326 Q 432 430 398 470 Q 360 506 300 508 Q 240 506 202 470 Q 168 430 168 326 Z" fill={SKIN} stroke={INK} strokeWidth={6} />
      <path d="M 292 494 Q 300 500 308 494" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" />

      {/* hair: a long glossy bowl cut that stands up in the Eighth Gate */}
      {up < 0.5 ? (
        <>
          <path d="M 150 388 Q 138 180 300 164 Q 462 180 450 388 L 426 388 L 420 296 L 180 296 L 174 388 Z" fill={HAIR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 180 296 L 420 296" stroke={INK} strokeWidth={6} />
          <path d="M 214 204 Q 300 184 376 204" fill="none" stroke={HAIR_HI} strokeWidth={12} strokeLinecap="round" />
        </>
      ) : (
        <path
          d="M 170 310 L 150 180 L 200 240 L 200 100 L 250 210 L 270 60 L 300 200 L 330 60 L 350 210 L 400 100 L 400 240 L 450 180 L 430 310 Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
          transform={`translate(0 ${(1 - up) * 40})`}
        />
      )}

      {/* the famous brows: thicker than Lee's */}
      <path d={`M 188 ${318 - tilt * 0.2} Q 232 ${290 + tilt * 0.4} 284 ${322 + tilt} L 280 ${348 + tilt} Q 232 ${326 + tilt * 0.4} 192 ${346 - tilt * 0.2} Z`} fill={HAIR} stroke={INK} strokeWidth={4} />
      <path d={`M 412 ${318 - tilt * 0.2} Q 368 ${290 + tilt * 0.4} 316 ${322 + tilt} L 320 ${348 + tilt} Q 368 ${326 + tilt * 0.4} 408 ${346 - tilt * 0.2} Z`} fill={HAIR} stroke={INK} strokeWidth={4} />

      {/* eyes */}
      {[244, 356].map((cx) => (
        <g key={cx}>
          {eyes === 'closed' ? (
            <path d={`M ${cx - 24} 382 Q ${cx} 394 ${cx + 24} 382`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          ) : (
            <>
              <ellipse cx={cx} cy={380} rx={26} ry={24} fill="#ffffff" stroke={INK} strokeWidth={5} />
              {eyes === 'open' && <circle cx={cx} cy={380} r={8} fill={INK} />}
            </>
          )}
          <path d={`M ${cx - 22} 410 Q ${cx} 416 ${cx + 22} 410`} fill="none" stroke={SKIN_SHADE} strokeWidth={3} />
        </g>
      ))}

      {/* nose */}
      <path d="M 300 404 L 292 432 L 306 434" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />

      {mouth === 'grin' && (
        <g>
          <path d="M 240 452 Q 300 504 360 452 Z" fill="#ffffff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 258 456 L 258 470 M 279 456 L 279 478 M 300 456 L 300 482 M 321 456 L 321 478 M 342 456 L 342 470" stroke={INK} strokeWidth={2.5} />
        </g>
      )}
      {mouth === 'shout' && (
        <g>
          <path d="M 256 446 Q 300 436 344 446 Q 350 492 300 500 Q 250 492 256 446 Z" fill="#7a1f24" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 262 448 Q 300 440 338 448 L 334 458 Q 300 450 266 458 Z" fill="#ffffff" />
        </g>
      )}
      {mouth === 'determined' && <path d="M 266 466 Q 300 454 334 466" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />}
      {mouth === 'pained' && <path d="M 262 474 Q 282 458 300 470 Q 318 458 338 474" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}

      {sparkle > 0 && (
        <path transform={`translate(366 446) scale(${sparkle})`} d="M 0 -30 L 7 -7 L 30 0 L 7 7 L 0 30 L -7 7 L -30 0 L -7 -7 Z" fill="#ffffff" stroke={INK} strokeWidth={3} />
      )}
    </svg>
  );
};
