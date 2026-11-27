import React from 'react';

// Flat-vector Yamato: helmet-style forehead protector with cheek guards, short dark hair, big round dark eyes, Jonin vest.
// Same 600 x 700 viewBox (place with <Stage>).
export type YamatoProps = {
  mouth?: 'neutral' | 'smile' | 'stern';
  /** normal, or the wide "scary face" stare */
  eyes?: 'normal' | 'scary';
  style?: React.CSSProperties;
};

const INK = '#16141f';
const SKIN = '#f2d2b4';
const SKIN_SHADE = '#dcb090';
const HAIR = '#4a3626';
const METAL = '#cfd5de';
const METAL_SHADE = '#a9b1bd';
const CLOTH = '#2a3350';
const VEST = '#6b7f4a';
const VEST_DARK = '#556638';

export const Yamato: React.FC<YamatoProps> = ({ mouth = 'neutral', eyes = 'normal', style }) => (
  <svg viewBox="0 0 600 700" style={{ overflow: 'visible', ...style }}>
    {/* dark shirt + Jonin flak vest */}
    <path d="M 60 720 Q 80 590 200 552 L 400 552 Q 520 590 540 720 Z" fill={CLOTH} stroke={INK} strokeWidth={6} />
    <path d="M 100 720 Q 112 604 216 560 L 300 604 L 384 560 Q 488 604 500 720 Z" fill={VEST} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[156, 444].map((x) => (
      <rect key={x} x={x - 22} y={634} width={44} height={60} rx={6} fill={VEST_DARK} stroke={INK} strokeWidth={4} />
    ))}
    <path d="M 300 604 L 300 720" stroke={INK} strokeWidth={5} />
    <rect x={266} y={470} width={68} height={90} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
    <path d="M 210 536 Q 300 514 390 536 L 400 590 L 300 606 L 200 590 Z" fill={VEST} stroke={INK} strokeWidth={6} strokeLinejoin="round" />

    {/* head */}
    <path d="M 180 330 Q 176 214 300 208 Q 424 214 420 330 Q 420 440 356 484 Q 300 508 244 484 Q 180 440 180 330 Z" fill={SKIN} stroke={INK} strokeWidth={6} />

    {/* short hair poking out above the helmet */}
    <path d="M 196 236 L 214 176 L 244 214 L 268 160 L 298 204 L 328 158 L 352 210 L 384 174 L 402 236 Z" fill={HAIR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />

    {/* helmet-style forehead protector: plate across the brow, guards down both cheeks */}
    <path d="M 172 240 Q 300 200 428 240 L 432 300 Q 300 270 168 300 Z" fill={CLOTH} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 168 290 L 166 470 Q 186 486 206 474 L 204 304 Z M 432 290 L 434 470 Q 414 486 394 474 L 396 304 Z" fill={CLOTH} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 220 236 Q 300 214 380 236 L 382 282 Q 300 262 218 282 Z" fill={METAL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 226 270 Q 300 252 374 270" fill="none" stroke={METAL_SHADE} strokeWidth={4} />
    {/* leaf symbol on the plate */}
    <path d="M 300 236 Q 282 248 290 262 Q 300 270 312 258 Q 318 246 300 236 Z M 296 252 Q 300 248 304 252" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />

    {/* brows */}
    <path d="M 222 316 Q 248 306 274 318" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    <path d="M 378 316 Q 352 306 326 318" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />

    {/* big round dark eyes */}
    {[248, 352].map((cx) => (
      <g key={cx}>
        <ellipse cx={cx} cy={366} rx={eyes === 'scary' ? 30 : 26} ry={eyes === 'scary' ? 32 : 24} fill="#ffffff" stroke={INK} strokeWidth={5} />
        <circle cx={cx} cy={368} r={eyes === 'scary' ? 9 : 15} fill={INK} />
        {eyes === 'normal' && <circle cx={cx - 5} cy={362} r={4} fill="#ffffff" />}
      </g>
    ))}
    {eyes === 'scary' && <path d="M 200 300 Q 300 330 400 300 L 404 340 Q 300 350 196 340 Z" fill={INK} opacity={0.35} />}

    {/* nose */}
    <path d="M 300 396 L 294 420 L 306 422" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />

    {mouth === 'neutral' && <path d="M 276 454 L 324 454" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
    {mouth === 'smile' && <path d="M 270 448 Q 300 472 330 448" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
    {mouth === 'stern' && <path d="M 272 460 Q 300 448 328 460" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
  </svg>
);
