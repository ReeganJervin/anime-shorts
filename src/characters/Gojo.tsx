import React from 'react';

// Flat-vector Gojo, drawn entirely with SVG shapes (viewBox 600 x 700).
// Everything that changes between scenes is a prop, so the drawing stays identical shot to shot.
export type GojoProps = {
  /** 1 = blindfold fully on, 0 = pushed up into the hair */
  blindfold: number;
  /** glow strength of the eyes (open eyes, or seen through the blindfold) 0..1 */
  glow?: number;
  /** show the eyes faintly through the blindfold */
  seeThrough?: number;
  mouth?: 'calm' | 'smirk' | 'strain';
  /** 0..1 sweat drop */
  sweat?: number;
  /** blink 0 = open, 1 = closed */
  blink?: number;
  style?: React.CSSProperties;
};

const INK = '#16141f';
const SKIN = '#f3d6c1';
const SKIN_SHADE = '#e2b9a0';
const HAIR = '#f4f6fb';
const HAIR_SHADE = '#cfd6ea';
const IRIS = '#47c3ff';
const UNIFORM = '#1d2436';
const UNIFORM_LIGHT = '#2a3550';

const Eye: React.FC<{ cx: number; flip?: boolean; blink: number; glow: number }> = ({ cx, flip, blink, glow }) => {
  const cy = 350;
  const s = flip ? -1 : 1;
  const open = 1 - blink;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s} ${Math.max(open, 0.06)})`}>
      {/* almond */}
      <path d="M -42 4 Q -6 -30 40 -4 Q 6 22 -42 4 Z" fill="#ffffff" stroke={INK} strokeWidth={4} />
      <clipPath id={`eye-clip-${cx}`}>
        <path d="M -42 4 Q -6 -30 40 -4 Q 6 22 -42 4 Z" />
      </clipPath>
      <g clipPath={`url(#eye-clip-${cx})`}>
        <circle cx={0} cy={0} r={19} fill="url(#iris)" />
        <circle cx={0} cy={0} r={19} fill="none" stroke="#1a6fb0" strokeWidth={3} />
        <circle cx={0} cy={0} r={7} fill="#0b3a66" />
        <circle cx={-6} cy={-7} r={5} fill="#ffffff" />
        <circle cx={7} cy={6} r={2.5} fill="#ffffff" opacity={0.9} />
      </g>
      {/* white upper lashes, Gojo's signature */}
      <path d="M -46 3 Q -8 -36 44 -6 L 50 -14 M 30 -18 L 38 -28 M 12 -24 L 16 -34" fill="none" stroke={HAIR} strokeWidth={7} strokeLinecap="round" />
      <path d="M -46 3 Q -8 -36 44 -6" fill="none" stroke={INK} strokeWidth={2} opacity={0.5} />
      {glow > 0 && <circle cx={0} cy={0} r={34} fill={IRIS} opacity={0.35 * glow} filter="url(#glow)" />}
    </g>
  );
};

export const Gojo: React.FC<GojoProps> = ({ blindfold, glow = 0, seeThrough = 0, mouth = 'calm', sweat = 0, blink = 0, style }) => {
  const lift = (1 - blindfold) * -175;
  return (
    <svg viewBox="0 0 600 700" style={{ overflow: 'visible', ...style }}>
      <defs>
        <radialGradient id="iris" cx="45%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#d8f6ff" />
          <stop offset="45%" stopColor={IRIS} />
          <stop offset="100%" stopColor="#1f7fd0" />
        </radialGradient>
        <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <linearGradient id="band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a2833" />
          <stop offset="100%" stopColor="#0f0e14" />
        </linearGradient>
      </defs>

      {/* body + high-collar uniform */}
      <path d="M 70 720 Q 90 590 200 555 L 400 555 Q 510 590 530 720 Z" fill={UNIFORM} stroke={INK} strokeWidth={6} />
      <path d="M 200 555 Q 300 600 400 555" fill="none" stroke={UNIFORM_LIGHT} strokeWidth={10} />
      <rect x={262} y={455} width={76} height={70} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
      <path d="M 228 500 L 372 500 L 384 575 Q 300 600 216 575 Z" fill={UNIFORM_LIGHT} stroke={INK} strokeWidth={6} />
      <line x1={300} y1={505} x2={300} y2={590} stroke={INK} strokeWidth={4} />

      {/* ears */}
      <ellipse cx={168} cy={365} rx={20} ry={32} fill={SKIN} stroke={INK} strokeWidth={5} />
      <ellipse cx={432} cy={365} rx={20} ry={32} fill={SKIN} stroke={INK} strokeWidth={5} />

      {/* head */}
      <path d="M 170 330 Q 165 180 300 175 Q 435 180 430 330 Q 432 430 360 470 Q 300 500 240 470 Q 168 430 170 330 Z" fill={SKIN} stroke={INK} strokeWidth={6} />

      {/* eyes */}
      <g opacity={1 - blindfold * 0.999}>
        <Eye cx={243} blink={blink} glow={glow} />
        <Eye cx={357} flip blink={blink} glow={glow} />
      </g>

      {/* nose + mouth */}
      <path d="M 302 380 L 296 405 L 306 407" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      {mouth === 'calm' && <path d="M 280 432 Q 300 440 320 432" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
      {mouth === 'smirk' && <path d="M 276 434 Q 302 444 330 424" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
      {mouth === 'strain' && <path d="M 276 436 Q 284 428 292 436 Q 300 444 308 436 Q 316 428 324 436" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}

      {/* blindfold band: slides up behind the hair when lifted */}
      <g transform={`translate(0 ${lift})`} opacity={Math.min(1, blindfold * 3)}>
        <path d="M 160 318 Q 300 300 440 318 L 444 376 Q 300 360 156 376 Z" fill="url(#band)" stroke={INK} strokeWidth={5} />
        <path d="M 175 330 Q 300 315 425 330" fill="none" stroke="#4a4757" strokeWidth={3} opacity={0.7} />
        {/* knot tails */}
        <path d="M 440 330 Q 480 345 492 395 Q 470 380 452 372 Z" fill="#141319" stroke={INK} strokeWidth={4} />
      </g>

      {/* eyes seen through the blindfold */}
      {seeThrough > 0 && (
        <g opacity={seeThrough}>
          {[243, 357].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={347} rx={34} ry={13} fill={IRIS} opacity={0.5} filter="url(#glow)" />
              <ellipse cx={x} cy={347} rx={22} ry={8} fill="none" stroke="#9fe3ff" strokeWidth={3} />
              <circle cx={x} cy={347} r={5} fill="#d8f6ff" />
            </g>
          ))}
        </g>
      )}

      {/* spiky white hair, drawn last so it covers the lifted blindfold */}
      <path
        d="M 158 345 L 132 262 L 184 282 L 150 180 L 222 222 L 222 110 L 280 190 L 306 70 L 340 182 L 392 104 L 384 214 L 452 168 L 422 272 L 474 256 L 442 345
           L 428 318 L 412 262 L 392 304 L 366 248 L 342 300 L 312 240 L 290 302 L 262 246 L 238 304 L 212 258 L 196 316 L 176 290 Z"
        fill={HAIR}
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d="M 222 222 L 250 250 M 306 120 L 312 200 M 384 214 L 360 240 M 180 282 L 200 300" stroke={HAIR_SHADE} strokeWidth={6} strokeLinecap="round" />

      {/* sweat drop */}
      {sweat > 0 && (
        <path
          d="M 448 270 Q 470 305 458 322 Q 440 336 430 316 Q 426 300 448 270 Z"
          fill="#9fdcff"
          stroke={INK}
          strokeWidth={4}
          opacity={sweat}
          transform={`translate(0 ${(1 - sweat) * -20})`}
        />
      )}
    </svg>
  );
};
