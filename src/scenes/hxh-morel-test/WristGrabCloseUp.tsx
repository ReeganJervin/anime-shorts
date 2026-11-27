import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { H, W, clamp01, hash, lerp } from './timeline';

export type WristGrabCloseUpProps = {
  /** 0..1: progress after exact physical arrest contact */
  contactProgress: number;
  /** 0..1: remaining Nen aura sputter */
  aura: number;
  /** frame for deterministic sparks & micro-vibration */
  frame: number;
  /** time in seconds */
  time: number;
};

/**
 * Tight, anatomical Madhouse-style anime close-up of Killua's two hands clamping fiercely
 * onto Gon's lunging Jajanken wrist/forearm inches before release.
 */
export const WristGrabCloseUp: React.FC<WristGrabCloseUpProps> = ({
  contactProgress,
  aura,
  frame,
}) => {
  const k = clamp01(contactProgress);
  const arrestPush = lerp(46, 0, Math.min(1, k * 3.8));
  const vib = (1 - Math.min(1, k * 2.5)) * 10;
  const vx = (hash(frame * 3.3) - 0.5) * vib;
  const vy = (hash(frame * 7.9) - 0.5) * vib;

  const INK = '#0e0d14';
  const GON_SKIN = '#d8b294';
  const GON_MID = '#b88d6e';
  const GON_DARK = '#7d5b44';
  const GON_JACKET = '#2b7038';
  const GON_JACKET_SHADE = '#1a4722';
  const GON_TRIM = '#cf7d28';
  const KILLUA_SKIN = '#cdd7e6';
  const KILLUA_MID = '#97a7bf';
  const KILLUA_SLEEVE = '#1a2038';
  const KILLUA_SLEEVE_SHADE = '#0e1222';

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#05070e' }}>
      <Img
        src={staticFile('assets/hxh-morel/bg-clearing.png')}
        style={{
          position: 'absolute',
          inset: -40,
          width: W + 80,
          height: H + 80,
          objectFit: 'cover',
          filter: 'blur(6px) brightness(0.58) contrast(1.18)',
        }}
      />

      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 56% 49%, rgba(255, 206, 84, ${0.18 + aura * 0.44}) 0%, rgba(110, 210, 255, ${(1 - k) * 0.24}) 36%, rgba(3, 5, 12, 0.72) 80%)`,
        }}
      />

      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          transform: `translate(${vx}px, ${vy}px)`,
        }}
      >
        <defs>
          <radialGradient id="grabOrb" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={Math.min(1, aura * 1.15)} />
            <stop offset="32%" stopColor="#ffe175" stopOpacity={aura * 0.85} />
            <stop offset="70%" stopColor="#ff8811" stopOpacity={aura * 0.35} />
            <stop offset="100%" stopColor="#ff4500" stopOpacity="0" />
          </radialGradient>
          <filter id="celGrain" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="2" seed="7" result="noise" />
            <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
            <feComponentTransfer in="grayNoise" result="softNoise">
              <feFuncA type="linear" slope="0.06" />
            </feComponentTransfer>
            <feComposite in="softNoise" in2="SourceGraphic" operator="atop" />
          </filter>
          <filter id="shockGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        <g filter="url(#celGrain)">
          {/* ── GON'S THRUSTING RIGHT ARM & JAJANKEN FIST (entering from bottom-left) ── */}
          <g transform={`translate(${arrestPush} ${-arrestPush * 0.22})`}>
            <path d="M -90 1445 L 210 1128 L 352 1285 L 40 1645 Z" fill={GON_JACKET} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            <path d="M 85 1375 L 280 1205 L 350 1285 L 40 1640 Z" fill={GON_JACKET_SHADE} opacity={0.8} />
            <path d="M 90 1310 Q 150 1290 195 1230 M 145 1375 Q 210 1340 250 1275" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />

            <path d="M 188 1142 L 334 1296 L 378 1252 L 232 1098 Z" fill={GON_TRIM} stroke={INK} strokeWidth={8.5} strokeLinejoin="round" />

            <path d="M 244 1114 Q 375 1005 538 898 L 622 1018 Q 470 1152 354 1246 Z" fill={GON_SKIN} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            <path d="M 322 1178 Q 455 1075 588 972 L 620 1018 Q 470 1150 354 1242 Z" fill={GON_MID} />
            <path d="M 278 1102 Q 395 1015 510 932" fill="none" stroke="#ffefc4" strokeWidth={4.5} strokeLinecap="round" opacity={0.45} />
            <path d="M 315 1122 Q 405 1052 478 996 M 345 1145 Q 425 1085 488 1038" fill="none" stroke={GON_DARK} strokeWidth={4} strokeLinecap="round" />

            {aura > 0.04 && <circle cx={675} cy={880} r={195 + aura * 135} fill="url(#grabOrb)" />}

            <g transform="translate(650 890) rotate(-32)">
              <path
                d="M -92 -52 Q -88 -92 -30 -92 L 75 -82 Q 118 -76 118 -36 L 112 52 Q 108 86 64 90 L -42 86 Q -94 82 -94 34 Z"
                fill={GON_SKIN}
                stroke={INK}
                strokeWidth={9}
                strokeLinejoin="round"
              />
              <path d="M -84 22 Q 10 42 108 18 L 106 58 Q 92 86 62 88 L -42 84 Q -88 80 -84 22 Z" fill={GON_MID} />
              <path d="M 36 -84 Q 95 -84 108 -54 Q 106 -34 40 -36 Z" fill={GON_SKIN} stroke={INK} strokeWidth={6.5} />
              <path d="M 46 -38 Q 112 -40 118 -8 Q 114 14 48 10 Z" fill={GON_SKIN} stroke={INK} strokeWidth={6.5} />
              <path d="M 44 10 Q 108 12 114 42 Q 106 64 42 56 Z" fill={GON_MID} stroke={INK} strokeWidth={6.5} />
              <path d="M 30 56 Q 88 58 96 80 Q 82 94 26 86 Z" fill={GON_MID} stroke={INK} strokeWidth={6.5} />
              {/* Subtle knuckle & fist aura rim highlight */}
              <path d="M 55 -74 Q 94 -72 102 -52 M 64 -28 Q 104 -28 110 -8 M 62 18 Q 100 20 106 38" fill="none" stroke="#fff3cf" strokeWidth={3.5} strokeLinecap="round" opacity={0.55} />
              <path
                d="M -32 -88 Q 32 -98 76 -70 Q 84 -42 42 -36 L -28 -44 Q -46 -62 -32 -88 Z"
                fill={GON_SKIN}
                stroke={INK}
                strokeWidth={7.5}
                strokeLinejoin="round"
              />
              <path d="M 28 -22 L 42 -20 M 28 24 L 40 26 M -20 40 Q 8 52 28 38" stroke={GON_DARK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
            </g>
          </g>

          {/* ── KILLUA'S UPPER HAND & SLEEVE CLAMPING DOWN ON GON'S WRIST ── */}
          <g>
            <path d="M 1145 435 L 605 790 L 682 908 L 1225 570 Z" fill={KILLUA_SLEEVE} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            <path d="M 650 858 L 1180 510 L 1222 570 L 682 908 Z" fill={KILLUA_SLEEVE_SHADE} opacity={0.85} />
            <path d="M 740 740 Q 790 770 815 805 M 845 675 Q 890 705 910 740" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />

            <path
              d="M 548 820 Q 595 768 654 768 L 708 872 Q 666 916 606 932 L 542 885 Z"
              fill={KILLUA_SKIN}
              stroke={INK}
              strokeWidth={8.5}
              strokeLinejoin="round"
            />
            <path d="M 550 880 L 642 825 L 706 870 L 608 930 Z" fill={KILLUA_MID} opacity={0.85} />
            <path d="M 564 818 Q 608 776 650 778" fill="none" stroke="#f2f8ff" strokeWidth={3.5} strokeLinecap="round" opacity={0.65} />

            {[
              { x: 472, y: 884, rot: 40, len: 108 },
              { x: 506, y: 862, rot: 38, len: 118 },
              { x: 540, y: 842, rot: 36, len: 114 },
              { x: 580, y: 834, rot: 38, len: 94 },
            ].map((fgr, i) => (
              <g key={i} transform={`translate(${fgr.x + 12} ${fgr.y + 8}) rotate(${fgr.rot + 5})`}>
                <path
                  d={`M -13 0 Q -16 ${fgr.len * 0.55} -8 ${fgr.len} Q 2 ${fgr.len + 10} 11 ${fgr.len - 2} Q 14 ${fgr.len * 0.5} 13 0 Z`}
                  fill={i % 2 === 0 ? KILLUA_SKIN : KILLUA_MID}
                  stroke={INK}
                  strokeWidth={6.5}
                />
                <path
                  d={`M -6 ${fgr.len * 0.18} Q -7 ${fgr.len * 0.58} -3 ${fgr.len * 0.84}`}
                  fill="none"
                  stroke="#f4f9ff"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  opacity={0.55}
                />
              </g>
            ))}

            <path d="M 554 832 Q 608 808 656 822 Q 664 846 628 858 L 560 866 Z" fill={KILLUA_SKIN} stroke={INK} strokeWidth={7.5} />
          </g>

          {/* ── KILLUA'S LOWER HAND & SLEEVE BRACING UNDERNEATH FOREARM ── */}
          <g>
            <path d="M 1160 1165 L 522 1045 L 494 1168 L 1145 1310 Z" fill={KILLUA_SLEEVE} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            <path d="M 505 1118 L 1152 1252 L 1144 1308 L 494 1168 Z" fill={KILLUA_SLEEVE_SHADE} opacity={0.85} />

            <path
              d="M 382 1018 Q 450 1005 524 1046 L 498 1166 Q 422 1165 362 1126 Z"
              fill={KILLUA_SKIN}
              stroke={INK}
              strokeWidth={8.5}
              strokeLinejoin="round"
            />
            <path d="M 366 1118 L 502 1122 L 496 1164 Q 422 1164 366 1118 Z" fill={KILLUA_MID} opacity={0.85} />

            {[
              { x: 374, y: 1034, rot: -18, len: 74 },
              { x: 408, y: 1046, rot: -16, len: 82 },
              { x: 442, y: 1062, rot: -14, len: 76 },
            ].map((fgr, i) => (
              <path
                key={i}
                d={`M -11 0 Q -13 ${-fgr.len * 0.5} -9 ${-fgr.len} Q 0 ${-fgr.len - 9} 10 ${-fgr.len} Q 13 ${-fgr.len * 0.5} 11 0 Z`}
                fill={i === 1 ? KILLUA_SKIN : KILLUA_MID}
                stroke={INK}
                strokeWidth={6.5}
                transform={`translate(${fgr.x} ${fgr.y}) rotate(${fgr.rot})`}
              />
            ))}
          </g>
        </g>

        {Array.from({ length: 24 }, (_, i) => {
          const a = hash(i * 11.3) * Math.PI * 2;
          const dist = 55 + k * (240 + hash(i * 5.7) * 440);
          const cx = 560 + Math.cos(a) * dist;
          const cy = 960 + Math.sin(a) * dist;
          const len = (1 - k * 0.7) * (35 + hash(i * 17.1) * 55);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={cx + Math.cos(a) * len}
              y2={cy + Math.sin(a) * len}
              stroke={i % 3 === 0 ? '#8ef0ff' : '#ffe378'}
              strokeWidth={4 + (1 - k) * 4}
              strokeLinecap="round"
              opacity={(1 - k) * 0.95}
            />
          );
        })}

        {k > 0.02 && k < 0.85 && (
          <g opacity={(1 - k) * 0.78}>
            <circle
              cx={560}
              cy={960}
              r={70 + k * 760}
              fill="none"
              stroke="#ffd86b"
              strokeWidth={(1 - k) * 24 + 4}
              filter="url(#shockGlow)"
              opacity={0.65}
            />
            <circle
              cx={560}
              cy={960}
              r={70 + k * 760}
              fill="none"
              stroke="#fff7df"
              strokeWidth={(1 - k) * 9 + 1.5}
              opacity={0.92}
            />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
