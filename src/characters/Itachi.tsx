import React from 'react';

// Flat-vector Itachi: long dark hair in a low ponytail, centre-parted bangs, tear-trough lines,
// slashed headband, Akatsuki cloak (high collar, red clouds). Same 600 x 700 viewBox (place with <Stage>).
export type ItachiProps = {
  eyes?: 'normal' | 'sharingan' | 'closed';
  mouth?: 'neutral' | 'soft';
  style?: React.CSSProperties;
};

const INK = '#16141f';
const SKIN = '#f3dac6';
const SKIN_SHADE = '#ddb79c';
const HAIR = '#1b1c26';
const HAIR_HI = '#3a4060';
const CLOAK = '#15151c';
const CLOUD = '#c8243a';
const CLOTH = '#26355f';
const METAL = '#cfd5de';

const Cloud: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -40 10 Q -46 -14 -22 -14 Q -16 -32 4 -26 Q 22 -38 34 -18 Q 54 -16 46 6 Q 44 18 28 16 L -30 16 Q -42 18 -40 10 Z" fill={CLOUD} stroke="#ffffff" strokeWidth={5} />
  </g>
);

export const Itachi: React.FC<ItachiProps> = ({ eyes = 'normal', mouth = 'neutral', style }) => (
  <svg viewBox="0 0 600 700" style={{ overflow: 'visible', ...style }}>
    {/* hair behind the head + low ponytail over the shoulder */}
    <path d="M 186 300 Q 176 380 206 430 L 394 430 Q 424 380 414 300 Z" fill={HAIR} stroke={INK} strokeWidth={6} />
    <path d="M 392 420 Q 430 470 420 560 Q 412 600 396 620 Q 404 560 384 470 Z" fill={HAIR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />

    {/* Akatsuki cloak with high collar */}
    <path d="M 50 720 Q 70 590 190 548 L 410 548 Q 530 590 550 720 Z" fill={CLOAK} stroke={INK} strokeWidth={6} />
    <path d="M 196 480 L 404 480 L 418 600 Q 300 630 182 600 Z" fill={CLOAK} stroke="#3a3a46" strokeWidth={6} strokeLinejoin="round" />
    <path d="M 300 500 L 300 620" stroke="#3a3a46" strokeWidth={5} />
    <Cloud x={130} y={660} />
    <Cloud x={470} y={650} s={0.9} />

    {/* head */}
    <path d="M 182 330 Q 178 212 300 206 Q 422 212 418 330 Q 418 436 350 480 Q 300 500 250 480 Q 182 436 182 330 Z" fill={SKIN} stroke={INK} strokeWidth={6} />

    {/* slashed forehead protector */}
    <path d="M 180 252 Q 300 230 420 252 L 422 290 Q 300 270 178 290 Z" fill={CLOTH} stroke={INK} strokeWidth={5} />
    <rect x={238} y={240} width={124} height={48} rx={8} fill={METAL} stroke={INK} strokeWidth={5} />
    <path d="M 314 252 Q 296 246 286 260 Q 280 274 298 276 Q 310 276 308 264 Q 304 258 298 262 M 314 252 L 326 274 L 300 278" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 252 276 L 348 250" stroke={INK} strokeWidth={6} strokeLinecap="round" />

    {/* top hair + centre-parted bangs falling past the cheeks */}
    <path d="M 176 262 Q 180 196 300 188 Q 420 196 424 262 L 420 240 Q 300 214 180 240 Z" fill={HAIR} stroke={INK} strokeWidth={5} />
    <path d="M 182 280 Q 162 360 182 450 L 204 360 L 214 300 Z" fill={HAIR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 418 280 Q 438 360 418 450 L 396 360 L 386 300 Z" fill={HAIR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 290 286 L 270 340 L 300 300 L 330 340 L 310 286 Z" fill={HAIR} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 190 300 Q 180 360 192 420" fill="none" stroke={HAIR_HI} strokeWidth={5} />

    {/* brows */}
    <path d="M 220 334 L 276 338" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <path d="M 380 334 L 324 338" stroke={INK} strokeWidth={6} strokeLinecap="round" />

    {/* eyes */}
    {[250, 350].map((cx, i) =>
      eyes === 'closed' ? (
        <path key={cx} d={`M ${cx - 28} 374 Q ${cx} 384 ${cx + 28} 374`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      ) : (
        <g key={cx} transform={`translate(${cx} 372) scale(${i ? -1 : 1} 1)`}>
          <path d="M -32 6 Q -8 -20 32 -6 Q 16 16 -32 6 Z" fill="#ffffff" stroke={INK} strokeWidth={5} />
          <circle cx={2} cy={0} r={12} fill={eyes === 'sharingan' ? '#d4141f' : '#1b1b24'} stroke={INK} strokeWidth={2} />
          <circle cx={2} cy={0} r={4} fill={INK} />
          <path d="M -36 4 Q -8 -26 36 -8" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      ),
    )}
    {/* tear-trough lines */}
    <path d="M 224 392 Q 232 410 226 426 M 376 392 Q 368 410 374 426" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />

    {/* nose + mouth */}
    <path d="M 300 404 L 295 422 L 304 424" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    {mouth === 'neutral' ? (
      <path d="M 282 452 L 318 452" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    ) : (
      <path d="M 280 450 Q 300 460 320 450" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    )}
  </svg>
);
