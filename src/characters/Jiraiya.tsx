import React from 'react';

// Flat-vector Jiraiya: huge spiky white mane falling down his back, horned headband, red lines running
// down from his eyes, red vest over green. Same 600 x 700 viewBox (place with <Stage>).
export type JiraiyaProps = {
  mouth?: 'grin' | 'serious' | 'shout';
  style?: React.CSSProperties;
};

const INK = '#16141f';
const SKIN = '#f2d2b4';
const SKIN_SHADE = '#ddb08c';
const HAIR = '#f2f3f6';
const HAIR_SHADE = '#c9ced9';
const RED = '#c8243a';
const GREEN = '#4c7a46';
const METAL = '#cfd5de';

export const Jiraiya: React.FC<JiraiyaProps> = ({ mouth = 'grin', style }) => (
  <svg viewBox="0 0 600 700" style={{ overflow: 'visible', ...style }}>
    {/* the mane: big spiky white hair behind the head and shoulders */}
    <path
      d="M 160 300 L 70 360 L 120 400 L 40 470 L 110 490 L 60 570 L 150 560 L 130 640 L 210 590 L 300 640 L 390 590 L 470 640 L 450 560 L 540 570 L 490 490 L 560 470 L 480 400 L 530 360 L 440 300 L 460 220 L 400 170 L 300 150 L 200 170 L 140 220 Z"
      fill={HAIR}
      stroke={INK}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <path d="M 120 400 L 190 430 M 110 490 L 190 480 M 480 400 L 410 430 M 490 490 L 410 480" stroke={HAIR_SHADE} strokeWidth={6} strokeLinecap="round" />

    {/* clothes: green robe, red vest */}
    <path d="M 60 720 Q 80 600 200 560 L 400 560 Q 520 600 540 720 Z" fill={GREEN} stroke={INK} strokeWidth={6} />
    <path d="M 160 720 Q 180 620 236 574 L 300 640 L 364 574 Q 420 620 440 720 Z" fill={RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={268} y={470} width={64} height={96} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />

    {/* head */}
    <path d="M 186 320 Q 180 214 300 208 Q 420 214 414 320 Q 416 440 352 484 Q 300 506 248 484 Q 184 440 186 320 Z" fill={SKIN} stroke={INK} strokeWidth={6} />

    {/* horned headband */}
    <path d="M 182 258 Q 300 236 418 258 L 420 300 Q 300 280 180 300 Z" fill={METAL} stroke={INK} strokeWidth={5} />
    <path d="M 214 250 L 196 196 L 240 244 Z M 386 250 L 404 196 L 360 244 Z" fill={METAL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={264} y={246} width={72} height={44} rx={6} fill="#ffffff" stroke={INK} strokeWidth={4} />
    <path d="M 286 256 L 286 280 M 300 252 L 300 284 M 314 256 L 314 280 M 280 268 L 320 268" stroke={INK} strokeWidth={4} strokeLinecap="round" />

    {/* brows + eyes */}
    <path d="M 216 328 L 276 336" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <path d="M 384 328 L 324 336" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    {[250, 350].map((cx, i) => (
      <g key={cx} transform={`translate(${cx} 366) scale(${i ? -1 : 1} 1)`}>
        <path d="M -30 4 Q -8 -18 30 -6 Q 14 14 -30 4 Z" fill="#ffffff" stroke={INK} strokeWidth={5} />
        <circle cx={2} cy={-1} r={10} fill="#1b1b24" />
        <path d="M -34 2 Q -8 -24 34 -8" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      </g>
    ))}
    {/* the red lines running down from his eyes */}
    <path d="M 236 384 L 226 444 M 364 384 L 374 444" stroke={RED} strokeWidth={10} strokeLinecap="round" />

    {/* nose + mouth */}
    <path d="M 300 396 L 294 420 L 306 422" fill="none" stroke={SKIN_SHADE} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    {mouth === 'grin' && (
      <g>
        <path d="M 254 448 Q 300 496 346 448 Z" fill="#7a1f24" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 258 450 L 342 450 L 336 462 L 264 462 Z" fill="#ffffff" />
      </g>
    )}
    {mouth === 'serious' && <path d="M 274 458 Q 300 450 326 458" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
    {mouth === 'shout' && <ellipse cx={300} cy={462} rx={32} ry={26} fill="#7a1f24" stroke={INK} strokeWidth={5} />}
  </svg>
);
