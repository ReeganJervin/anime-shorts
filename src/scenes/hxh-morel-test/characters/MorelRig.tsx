import React from 'react';
import { clamp01 } from '../timeline';

export type MorelRigProps = {
  /** 0 = calm, 1 = slightly alert / observing intense Nen */
  alert?: number;
  /** mouth expression */
  mouth?: 'neutral' | 'smirk' | 'speak';
  /** wind flutter 0..1 from Gon's aura */
  wind?: number;
  /** 0..1: golden aura glare reflected on Morel's sunglasses */
  glare?: number;
  /** 0..1: subtle bead of sweat on temple in reaction shot */
  sweat?: number;
  /** time in seconds for gentle breathing & smoke bob */
  time?: number;
  /** flip horizontally */
  flip?: boolean;
};

const INK = '#12101a';
const SKIN = '#d6ae88';
const SKIN_SHADE = '#b58b67';
const HAIR = '#dbd5f2';
const HAIR_SHADE = '#a89fd0';
const COAT = '#52468f';
const COAT_DARK = '#362d66';
const SHIRT = '#e6e2f2';
const PANTS = '#28243b';
const PIPE_WOOD = '#6e4223';
const PIPE_GOLD = '#c79a44';
const GLASSES = '#101222';

export const MorelRig: React.FC<MorelRigProps> = ({
  alert = 0,
  mouth = 'neutral',
  wind = 0,
  glare = 0,
  sweat = 0,
  time = 0,
  flip = false,
}) => {
  const breath = Math.sin(time * 1.6) * 2;
  const coatSway = Math.sin(time * (2.5 + wind * 14)) * (2 + wind * 14) + wind * 18;
  const hairSway = Math.sin(time * (3 + wind * 16)) * (1 + wind * 6) + wind * 10;
  const headNod = Math.sin(time * 1.6) * 0.8 + (mouth === 'speak' ? Math.sin(time * 11) * 1.4 : 0);

  return (
    <svg viewBox="0 0 660 980" style={{ overflow: 'visible', width: '100%', height: '100%' }}>
      <defs>
        <linearGradient id="morelShadesGlare" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffd86b" stopOpacity={0.18 + glare * 0.7} />
          <stop offset="55%" stopColor="#ffffff" stopOpacity={0.12 + glare * 0.3} />
          <stop offset="100%" stopColor="#121324" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g transform={flip ? 'translate(660 0) scale(-1 1)' : undefined}>
        {/* Ground shadow */}
        <ellipse cx={330} cy={946} rx={135} ry={24} fill="#030408" opacity={0.78} />

        {/* Long flowing back-mane of Morel's lavender hair behind shoulders */}
        <path
          d={`M 250 160 L ${206 + hairSway} 310 L 236 330 L ${220 + hairSway * 0.8} 410 L 440 410 L ${424 + hairSway * 0.8} 330 L ${458 + hairSway} 300 L 410 160 Z`}
          fill={HAIR_SHADE}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />

        {/* Coat Tails behind legs */}
        <path
          d={`M 230 560 L ${202 + coatSway} 780 L 290 770 L 370 775 L ${458 + coatSway} 778 L 430 560 Z`}
          fill={COAT_DARK}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />

        {/* Legs & Boots */}
        <path d="M 248 560 L 222 926 L 298 928 L 314 560 Z" fill={PANTS} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 218 908 L 298 912 L 296 942 L 194 942 Q 196 916 218 908 Z" fill="#181622" stroke={INK} strokeWidth={4.5} />

        <path d="M 348 560 L 366 928 L 444 926 L 414 560 Z" fill={PANTS} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 366 912 L 446 908 Q 466 916 468 942 L 366 942 Z" fill="#181622" stroke={INK} strokeWidth={4.5} />

        {/* Torso & Coat */}
        <g transform={`translate(0 ${breath})`}>
          <path d="M 242 292 L 418 292 L 404 568 L 256 568 Z" fill={SHIRT} stroke={INK} strokeWidth={5} />
          <path d="M 284 292 L 330 412 L 376 292 Z" fill={SKIN} stroke={INK} strokeWidth={4} />
          <path d="M 330 336 L 330 408" stroke={SKIN_SHADE} strokeWidth={3.5} />
          <path d="M 298 342 Q 314 352 328 344 M 362 342 Q 346 352 332 344" stroke={SKIN_SHADE} strokeWidth={3} fill="none" />

          <path
            d={`M 206 296 Q 235 280 284 282 L 316 410 L 288 574 L ${202 + coatSway * 0.5} 574 L 192 405 Z`}
            fill={COAT}
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <path
            d={`M 454 296 Q 425 280 376 282 L 344 410 L 372 574 L ${458 + coatSway * 0.5} 574 L 468 405 Z`}
            fill={COAT}
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <path d="M 262 282 L 316 410 L 266 446 L 234 334 Z" fill={COAT_DARK} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M 398 282 L 344 410 L 394 446 L 426 334 Z" fill={COAT_DARK} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />

          {/* Left Arm — relaxed at hip */}
          <g transform="translate(202 310)">
            <path d="M 0 0 L -32 140 L -14 238 L 24 232 L 18 135 L 34 24 Z" fill={COAT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <ellipse cx={4} cy={248} rx={20} ry={22} fill={SKIN_SHADE} stroke={INK} strokeWidth={4.5} />
          </g>

          {/* Thick Neck */}
          <rect x={294} y={226} width={72} height={70} rx={12} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />

          {/* ── HEAD ── */}
          <g transform={`translate(330 226) rotate(${headNod}) translate(-330 -226)`}>
            <ellipse cx={256} cy={176} rx={15} ry={24} fill={SKIN_SHADE} stroke={INK} strokeWidth={4.5} />
            <ellipse cx={404} cy={176} rx={15} ry={24} fill={SKIN} stroke={INK} strokeWidth={4.5} />

            <path
              d="M 258 148 Q 254 80 330 76 Q 406 80 402 148 Q 404 214 366 238 Q 330 254 294 238 Q 256 214 258 148 Z"
              fill={SKIN}
              stroke={INK}
              strokeWidth={5.5}
            />
            <path d="M 284 196 L 302 214 M 302 196 L 284 214" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" />

            {/* Swept-back wild lavender pompadour */}
            <path
              d={`M 254 148 L ${226 + hairSway * 0.4} 96 L 246 66 L ${258 + hairSway} 18
                  L 304 ${36 - wind * 4} L 330 4 L 358 ${34 - wind * 4} L ${402 + hairSway} 18
                  L 414 66 L ${434 + hairSway * 0.4} 96 L 406 148
                  L 396 118 L 368 104 L 330 98 L 292 104 L 264 118 Z`}
              fill={HAIR}
              stroke={INK}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />
            <path d="M 282 48 L 296 96 M 330 24 L 330 92 M 378 48 L 364 96" stroke={HAIR_SHADE} strokeWidth={4.5} strokeLinecap="round" />

            <path d={`M 274 ${132 - alert * 4} L 320 ${136 + alert * 3}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
            <path d={`M 386 ${132 - alert * 4} L 340 ${136 + alert * 3}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />

            <rect x={268} y={142} width={56} height={36} rx={8} fill={GLASSES} stroke={INK} strokeWidth={5} />
            <rect x={336} y={142} width={56} height={36} rx={8} fill={GLASSES} stroke={INK} strokeWidth={5} />
            <line x1={324} y1={156} x2={336} y2={156} stroke={INK} strokeWidth={5} />
            <line x1={268} y1={154} x2={256} y2={148} stroke={INK} strokeWidth={4} />
            <line x1={392} y1={154} x2={404} y2={148} stroke={INK} strokeWidth={4} />
            <rect x={273} y={146} width={46} height={26} rx={5} fill="url(#morelShadesGlare)" />
            <rect x={341} y={146} width={46} height={26} rx={5} fill="url(#morelShadesGlare)" />

            <path d="M 328 182 L 320 200 L 332 203" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />

            {mouth === 'neutral' && <path d="M 310 220 Q 330 225 350 220" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />}
            {mouth === 'smirk' && <path d="M 308 220 Q 332 228 356 214" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />}
            {mouth === 'speak' && (
              <ellipse cx={330} cy={221} rx={16} ry={5 + Math.abs(Math.sin(time * 12)) * 6} fill="#591a22" stroke={INK} strokeWidth={4} />
            )}

            {sweat > 0.05 && (
              <path d="M 388 164 Q 394 176 388 186 Q 382 176 388 164 Z" fill="#b8dcff" stroke={INK} strokeWidth={2.5} opacity={clamp01(sweat)} />
            )}
          </g>

          {/* Giant Deep Purple Pipe + Right Arm gripping pipe shaft */}
          <g transform={`translate(0 ${breath * 0.6})`}>
            <line x1={346} y1={222} x2={548} y2={394} stroke={PIPE_WOOD} strokeWidth={18} strokeLinecap="round" />
            <circle cx={554} cy={402} r={34} fill={PIPE_GOLD} stroke={INK} strokeWidth={5} />
            <ellipse cx={558} cy={382} rx={28} ry={12} fill="#3e2412" stroke={INK} strokeWidth={4} />
            <ellipse cx={558} cy={382} rx={16} ry={6} fill="#ff7336" opacity={0.55 + Math.sin(time * 3) * 0.2} />

            <path d="M 454 310 L 504 422 L 466 436 L 424 380 L 414 334 Z" fill={COAT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M 470 420 L 478 346 L 502 350 L 496 426 Z" fill={SKIN} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
            <ellipse cx={488} cy={340} rx={22} ry={18} fill={SKIN} stroke={INK} strokeWidth={4.5} />
          </g>
        </g>
      </g>
    </svg>
  );
};
