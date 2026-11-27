import React from 'react';

// Flat-vector Minato, the Fourth Hokage: spiky blond hair with long face-framing bangs, blue eyes,
// Jonin vest under a white Hokage cloak. Same 600 x 700 viewBox (place with <Stage>).
export type MinatoProps = {
  mouth?: 'smile' | 'determined' | 'focused';
  eyes?: 'open' | 'happy' | 'serious';
  style?: React.CSSProperties;
};

const INK = '#16141f';
const SKIN = '#f6d8bf';
const SKIN_SHADE = '#e3b898';
const HAIR = '#f6d24a';
const HAIR_SHADE = '#d9ab22';
const IRIS = '#2f7fd8';
const CLOAK = '#f4f4f2';
const FLAME = '#d6262f';
const VEST = '#6b7f4a';
const SHIRT = '#26315a';
const CLOTH = '#26355f';
const METAL = '#cfd5de';

export const Minato: React.FC<MinatoProps> = ({ mouth = 'smile', eyes = 'open', style }) => (
  <svg viewBox="0 0 600 700" style={{ overflow: 'visible', ...style }}>
    {/* white Hokage cloak over the vest */}
    <path d="M 50 720 Q 70 590 196 548 L 404 548 Q 530 590 550 720 Z" fill={CLOAK} stroke={INK} strokeWidth={6} />
    <path d="M 50 720 L 80 690 L 104 720 L 132 688 L 160 720 Z M 440 720 L 468 688 L 496 720 L 520 690 L 550 720 Z" fill={FLAME} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 196 556 L 260 720 L 340 720 L 404 556 Z" fill={VEST} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={268} y={472} width={64} height={84} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
    <path d="M 224 512 Q 300 494 376 512 L 388 586 Q 300 610 212 586 Z" fill={SHIRT} stroke={INK} strokeWidth={6} strokeLinejoin="round" />

    {/* ears */}
    <ellipse cx={178} cy={392} rx={18} ry={28} fill={SKIN} stroke={INK} strokeWidth={5} />
    <ellipse cx={422} cy={392} rx={18} ry={28} fill={SKIN} stroke={INK} strokeWidth={5} />

    {/* head */}
    <path d="M 180 330 Q 176 212 300 206 Q 424 212 420 330 Q 420 438 350 484 Q 300 506 250 484 Q 180 438 180 330 Z" fill={SKIN} stroke={INK} strokeWidth={6} />

    {/* spiky blond hair, swept back */}
    <path
      d="M 172 300 L 108 250 L 164 236 L 110 166 L 192 184 L 168 92 L 246 158 L 270 52 L 316 150 L 370 66 L 380 168 L 456 118 L 434 206 L 500 210 L 438 270 L 428 300 L 404 262 L 196 262 Z"
      fill={HAIR}
      stroke={INK}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <path d="M 192 184 L 226 230 M 270 70 L 282 196 M 380 168 L 352 226 M 456 128 L 410 230" stroke={HAIR_SHADE} strokeWidth={6} strokeLinecap="round" />

    {/* forehead protector */}
    <path d="M 180 262 Q 300 240 420 262 L 422 300 Q 300 280 178 300 Z" fill={CLOTH} stroke={INK} strokeWidth={5} />
    <rect x={238} y={248} width={124} height={50} rx={8} fill={METAL} stroke={INK} strokeWidth={5} />
    <path d="M 314 262 Q 296 254 286 268 Q 280 284 298 286 Q 310 286 308 274 Q 304 266 298 270 M 314 262 L 326 284 L 300 288" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />

    {/* the long bangs that frame his face */}
    <path d="M 186 290 Q 164 380 196 470 L 210 390 L 222 320 Z" fill={HAIR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 414 290 Q 436 380 404 470 L 390 390 L 378 320 Z" fill={HAIR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />

    {/* brows */}
    <path d="M 220 336 L 276 340" stroke={HAIR_SHADE} strokeWidth={7} strokeLinecap="round" />
    <path d="M 380 336 L 324 340" stroke={HAIR_SHADE} strokeWidth={7} strokeLinecap="round" />

    {/* eyes */}
    {eyes === 'happy'
      ? [250, 350].map((cx) => <path key={cx} d={`M ${cx - 26} 378 Q ${cx} 354 ${cx + 26} 378`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />)
      : [250, 350].map((cx, i) => (
          <g key={cx} transform={`translate(${cx} 374) scale(${i ? -1 : 1} 1)`}>
            <path d="M -34 6 Q -8 -24 34 -6 Q 18 20 -34 6 Z" fill="#ffffff" stroke={INK} strokeWidth={5} />
            <circle cx={2} cy={0} r={13} fill={IRIS} />
            <circle cx={2} cy={0} r={6} fill="#0e2a52" />
            <circle cx={-3} cy={-5} r={4} fill="#ffffff" />
            <path d={eyes === 'serious' ? 'M -38 -2 L 36 -10' : 'M -38 4 Q -8 -28 38 -8'} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}

    {/* nose + mouth */}
    <path d="M 300 406 L 295 424 L 304 426" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    {mouth === 'smile' && <path d="M 270 452 Q 300 474 330 452" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
    {mouth === 'determined' && <path d="M 276 460 Q 300 452 324 460" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
    {mouth === 'focused' && <path d="M 282 458 L 318 458" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
  </svg>
);
