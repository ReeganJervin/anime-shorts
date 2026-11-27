import React from 'react';

// Flat-vector Rock Lee: bowl cut, huge brows, round eyes, green jumpsuit. Same 600 x 700 viewBox (place with <Stage>).
export type RockLeeProps = {
  mouth?: 'grin' | 'shout' | 'determined';
  /** 0..1 shine on the teeth (his signature "nice guy" smile) */
  sparkle?: number;
  fierce?: number;
  style?: React.CSSProperties;
};

const INK = '#16141f';
const SKIN = '#f6d6b8';
const SKIN_SHADE = '#e2b896';
const HAIR = '#111219';
const HAIR_HI = '#3d4a66';
const GREEN = '#3e9b45';
const GREEN_DARK = '#2c7432';
const VEST = '#5d7d3f';

export const RockLee: React.FC<RockLeeProps> = ({ mouth = 'grin', sparkle = 0, fierce = 0, style }) => {
  const tilt = fierce * 14;
  return (
    <svg viewBox="0 0 600 700" style={{ overflow: 'visible', ...style }}>
      {/* green jumpsuit + vest */}
      <path d="M 60 720 Q 80 590 200 552 L 400 552 Q 520 590 540 720 Z" fill={GREEN} stroke={INK} strokeWidth={6} />
      <path d="M 120 720 Q 140 616 220 566 L 260 720 Z M 480 720 Q 460 616 380 566 L 340 720 Z" fill={VEST} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={266} y={470} width={68} height={86} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
      <path d="M 222 520 L 378 520 L 388 584 Q 300 610 212 584 Z" fill={GREEN_DARK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />

      {/* ears */}
      <ellipse cx={174} cy={400} rx={20} ry={30} fill={SKIN} stroke={INK} strokeWidth={5} />
      <ellipse cx={426} cy={400} rx={20} ry={30} fill={SKIN} stroke={INK} strokeWidth={5} />

      {/* head */}
      <path d="M 176 330 Q 172 214 300 208 Q 428 214 424 330 Q 424 446 352 488 Q 300 508 248 488 Q 176 446 176 330 Z" fill={SKIN} stroke={INK} strokeWidth={6} />

      {/* glossy bowl cut with a straight fringe */}
      <path d="M 160 372 Q 150 190 300 176 Q 450 190 440 372 L 418 372 L 414 300 L 186 300 L 182 372 Z" fill={HAIR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 186 300 L 414 300" stroke={INK} strokeWidth={6} />
      <path d="M 220 214 Q 300 196 370 214" fill="none" stroke={HAIR_HI} strokeWidth={12} strokeLinecap="round" />

      {/* the brows */}
      <path d={`M 196 ${322 - tilt * 0.2} Q 236 ${300 + tilt * 0.4} 282 ${326 + tilt} L 278 ${346 + tilt} Q 236 ${328 + tilt * 0.4} 200 ${344 - tilt * 0.2} Z`} fill={HAIR} stroke={INK} strokeWidth={4} />
      <path d={`M 404 ${322 - tilt * 0.2} Q 364 ${300 + tilt * 0.4} 318 ${326 + tilt} L 322 ${346 + tilt} Q 364 ${328 + tilt * 0.4} 400 ${344 - tilt * 0.2} Z`} fill={HAIR} stroke={INK} strokeWidth={4} />

      {/* big round eyes, tiny pupils */}
      {[246, 354].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={382} r={30} fill="#ffffff" stroke={INK} strokeWidth={5} />
          <circle cx={cx} cy={382} r={7} fill={INK} />
        </g>
      ))}

      {/* nose */}
      <path d="M 300 410 L 294 430 L 304 432" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />

      {mouth === 'grin' && (
        <g>
          <path d="M 246 452 Q 300 500 354 452 Z" fill="#ffffff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 262 456 L 262 470 M 282 456 L 282 476 M 300 456 L 300 478 M 318 456 L 318 476 M 338 456 L 338 470" stroke={INK} strokeWidth={2.5} />
        </g>
      )}
      {mouth === 'shout' && (
        <g>
          <ellipse cx={300} cy={466} rx={38} ry={30} fill="#7a1f24" stroke={INK} strokeWidth={5} />
          <path d="M 268 450 Q 300 440 332 450 L 328 458 Q 300 450 272 458 Z" fill="#ffffff" />
        </g>
      )}
      {mouth === 'determined' && <path d="M 270 466 Q 300 456 330 466" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}

      {sparkle > 0 && (
        <path transform={`translate(360 446) scale(${sparkle})`} d="M 0 -30 L 7 -7 L 30 0 L 7 7 L 0 30 L -7 7 L -30 0 L -7 -7 Z" fill="#ffffff" stroke={INK} strokeWidth={3} />
      )}
    </svg>
  );
};
