import React from 'react';

// Flat-vector Sakura (Shippuden look): pink chin-length hair, forehead protector worn as a hairband, green eyes, red top.
// Same 600 x 700 viewBox as the other characters (place with <Stage>).
export type SakuraProps = {
  mouth?: 'smile' | 'grin' | 'determined' | 'shout';
  eyes?: 'open' | 'happy' | 'fierce';
  style?: React.CSSProperties;
};

const INK = '#16141f';
const SKIN = '#f8dcc6';
const SKIN_SHADE = '#e6b99c';
const HAIR = '#f39ac0';
const HAIR_SHADE = '#d9719e';
const IRIS = '#3aa76d';
const TOP = '#c8243a';
const TOP_DARK = '#9d1a2c';
const CLOTH = '#26355f';
const METAL = '#cfd5de';

export const Sakura: React.FC<SakuraProps> = ({ mouth = 'smile', eyes = 'open', style }) => (
  <svg viewBox="0 0 600 700" style={{ overflow: 'visible', ...style }}>
    {/* back hair */}
    <path d="M 168 300 Q 150 420 186 486 L 250 470 L 350 470 L 414 486 Q 450 420 432 300 Z" fill={HAIR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />

    {/* red top with a white circle motif and collar */}
    <path d="M 70 720 Q 90 594 208 556 L 392 556 Q 510 594 530 720 Z" fill={TOP} stroke={INK} strokeWidth={6} />
    <rect x={268} y={472} width={64} height={86} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
    <path d="M 236 530 L 364 530 L 372 586 Q 300 604 228 586 Z" fill={TOP_DARK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={150} cy={660} r={34} fill="none" stroke="#ffffff" strokeWidth={8} />
    <circle cx={450} cy={660} r={34} fill="none" stroke="#ffffff" strokeWidth={8} />

    {/* head (wide forehead) */}
    <path d="M 180 330 Q 176 200 300 194 Q 424 200 420 330 Q 420 436 350 482 Q 300 504 250 482 Q 180 436 180 330 Z" fill={SKIN} stroke={INK} strokeWidth={6} />

    {/* forehead protector as a hairband */}
    <path d="M 176 236 Q 300 188 424 236 L 428 270 Q 300 224 172 270 Z" fill={CLOTH} stroke={INK} strokeWidth={5} />
    <rect x={244} y={206} width={112} height={42} rx={7} fill={METAL} stroke={INK} strokeWidth={5} />
    <path d="M 312 218 Q 294 212 286 224 Q 282 236 296 238 Q 306 238 305 229 Q 302 223 296 226 M 312 218 L 322 236 L 300 239" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />

    {/* bangs: parted, framing the face */}
    <path d="M 172 270 Q 300 220 428 270 L 432 340 L 404 300 L 380 330 L 362 286 L 330 316 L 312 274 L 270 300 L 262 268 L 230 300 L 214 276 L 196 330 L 170 340 Z" fill={HAIR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 170 330 Q 160 400 190 470 M 430 330 Q 440 400 410 470" stroke={INK} strokeWidth={5} fill="none" />
    <path d="M 200 290 Q 300 250 400 290" stroke={HAIR_SHADE} strokeWidth={5} fill="none" opacity={0.8} />

    {/* eyes */}
    {eyes === 'happy'
      ? [250, 350].map((cx) => <path key={cx} d={`M ${cx - 26} 380 Q ${cx} 354 ${cx + 26} 380`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />)
      : [250, 350].map((cx, i) => (
          <g key={cx} transform={`translate(${cx} 376) scale(${i ? -1 : 1} 1)`}>
            <path d="M -32 4 Q -8 -30 32 -8 Q 18 24 -32 4 Z" fill="#ffffff" stroke={INK} strokeWidth={5} />
            <circle cx={2} cy={-1} r={15} fill={IRIS} />
            <circle cx={2} cy={-1} r={7} fill="#123d27" />
            <circle cx={-4} cy={-6} r={5} fill="#ffffff" />
            <path d={eyes === 'fierce' ? 'M -36 -14 L 34 -2' : 'M -36 2 Q -8 -32 36 -10'} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <path d="M 30 -10 L 42 -20" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}

    {/* nose + mouth */}
    <path d="M 300 410 L 296 424 L 304 425" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    {mouth === 'smile' && <path d="M 272 452 Q 300 474 328 452" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
    {mouth === 'grin' && (
      <g>
        <path d="M 260 448 Q 300 496 340 448 Z" fill="#8a2430" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 264 450 L 336 450 L 330 460 L 270 460 Z" fill="#ffffff" />
      </g>
    )}
    {mouth === 'determined' && <path d="M 278 460 Q 300 452 322 460" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
    {mouth === 'shout' && <ellipse cx={300} cy={462} rx={30} ry={24} fill="#8a2430" stroke={INK} strokeWidth={5} />}
    <ellipse cx={220} cy={432} rx={18} ry={8} fill="#f4a0a8" opacity={0.6} />
    <ellipse cx={380} cy={432} rx={18} ry={8} fill="#f4a0a8" opacity={0.6} />
  </svg>
);
