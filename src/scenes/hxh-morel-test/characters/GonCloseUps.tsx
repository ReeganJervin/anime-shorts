import React from 'react';
import { clamp01, lerp } from '../timeline';

const INK = '#12101a';
const SKIN = '#f4cca8';
const SKIN_SHADE = '#cf9974';
const JACKET = '#357f42';
const JACKET_TRIM = '#d98a2b';

/** Tight insert shot: Gon's right hand clenching into a Jajanken fist (Scene 03a: 9.5-11.8s). */
export const GonFistInsert: React.FC<{ clench: number; aura: number; time: number }> = ({ clench, aura, time }) => {
  const c = clamp01(clench);
  const tremor = aura > 0.1 ? Math.sin(time * 42) * aura * 3 : 0;
  // Fingers curl progressively from open-relaxed (0) to tight white-knuckle fist (1)
  const curl = (idx: number) => clamp01(c * 1.25 - idx * 0.07);
  const fH = (idx: number) => lerp(145, 78, curl(idx));
  const fY = (idx: number) => lerp(140, 222, curl(idx));

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id="fistBg" cx="50%" cy="55%" r="65%">
          <stop offset="0%" stopColor={aura > 0.05 ? '#3b2c12' : '#14192b'} />
          <stop offset="100%" stopColor="#04050a" />
        </radialGradient>
        <radialGradient id="fistNen" cx="50%" cy="54%" r="45%">
          <stop offset="0%" stopColor="#fff7cc" stopOpacity={aura * 0.9} />
          <stop offset="45%" stopColor="#ffc83d" stopOpacity={aura * 0.45} />
          <stop offset="100%" stopColor="#ff8800" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={1080} height={1920} fill="url(#fistBg)" />

      {/* Subtle golden aura halo awakening around the knuckles */}
      {aura > 0.02 && <circle cx={540} cy={1040} r={440} fill="url(#fistNen)" />}

      <g transform={`translate(${540 + tremor} ${1050 + tremor * 0.6}) rotate(${lerp(-14, -4, c)}) scale(${1 + c * 0.08})`}>
        {/* Green Jacket Sleeve + Forearm rising from lower-left */}
        <path d="M -180 540 L -115 240 L 115 240 L 180 540 Z" fill={JACKET} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <path d="M -125 220 L 125 220 L 132 275 L -132 275 Z" fill={JACKET_TRIM} stroke={INK} strokeWidth={10} />
        <path d="M -92 40 L -105 222 L 105 222 L 92 40 Z" fill={SKIN_SHADE} stroke={INK} strokeWidth={11} />

        {/* Palm base */}
        <rect x={-165} y={-140} width={330} height={240} rx={72} fill={SKIN} stroke={INK} strokeWidth={12} />
        <path d="M -95 45 Q 0 85 110 38" fill="none" stroke={SKIN_SHADE} strokeWidth={9} strokeLinecap="round" />

        {/* 4 Articulated Fingers curling tightly */}
        {[-112, -38, 36, 110].map((fx, i) => (
          <g key={i}>
            <rect
              x={fx - 34}
              y={fY(i) - 360}
              width={68}
              height={fH(i)}
              rx={32}
              fill={SKIN}
              stroke={INK}
              strokeWidth={11}
            />
            {/* Knuckle tension highlight */}
            <line
              x1={fx - 16}
              y1={fY(i) - 340 + fH(i) * 0.45}
              x2={fx + 16}
              y2={fY(i) - 340 + fH(i) * 0.45}
              stroke={SKIN_SHADE}
              strokeWidth={6}
              strokeLinecap="round"
              opacity={0.5 + curl(i) * 0.5}
            />
          </g>
        ))}

        {/* Thumb locking hard across the curled fingers */}
        <g transform={`translate(${lerp(-145, -108, c)} ${lerp(-10, -82, c)}) rotate(${lerp(-42, -8, c)})`}>
          <rect x={0} y={-34} width={225} height={74} rx={36} fill={SKIN} stroke={INK} strokeWidth={11} />
          <path d="M 165 -14 L 195 -14" stroke={SKIN_SHADE} strokeWidth={6} strokeLinecap="round" />
        </g>

        {/* Rim light on knuckles as Nen wakes up */}
        {aura > 0.05 && (
          <ellipse
            cx={0}
            cy={-110}
            rx={175}
            ry={55}
            fill="none"
            stroke="#ffe680"
            strokeWidth={6 + aura * 8}
            opacity={aura * 0.75}
          />
        )}
      </g>
    </svg>
  );
};

/** Tight low-angle shot on Gon's dangerously intense face (Scene 04 peak: 22.4-25.0s). */
export const GonFaceCloseUp: React.FC<{ intensity: number; time: number }> = ({ intensity, time }) => {
  const k = clamp01(intensity);
  const jitterX = Math.sin(time * 53) * k * 4;
  const jitterY = Math.cos(time * 47) * k * 3;
  const hairLift = k * 24 + Math.sin(time * 22) * 8;

  return (
    <svg viewBox="0 0 1080 1920" style={{ width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id="gonDarkBg" cx="50%" cy="62%" r="70%">
          <stop offset="0%" stopColor="#ffaa2b" stopOpacity={0.35 + k * 0.4} />
          <stop offset="55%" stopColor="#261408" />
          <stop offset="100%" stopColor="#040408" />
        </radialGradient>
        <linearGradient id="gonBrowCast" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#08060e" stopOpacity={0.96} />
          <stop offset="55%" stopColor="#140d18" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#140d18" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width={1080} height={1920} fill="url(#gonDarkBg)" />

      <g transform={`translate(${jitterX} ${jitterY})`}>
        {/* Shoulders / Jacket rising at bottom */}
        <path d="M 80 1920 Q 160 1440 410 1350 L 670 1350 Q 920 1440 1000 1920 Z" fill={JACKET} stroke={INK} strokeWidth={12} />
        <path d="M 420 1350 L 540 1640 L 660 1350 Z" fill="#162119" stroke={INK} strokeWidth={10} />
        <path d="M 390 1350 L 540 1640 L 450 1720 L 290 1460 Z" fill={JACKET_TRIM} stroke={INK} strokeWidth={10} />
        <path d="M 690 1350 L 540 1640 L 630 1720 L 790 1460 Z" fill={JACKET_TRIM} stroke={INK} strokeWidth={10} />

        {/* Neck */}
        <rect x={440} y={1140} width={200} height={240} fill={SKIN_SHADE} stroke={INK} strokeWidth={10} />

        {/* Head */}
        <path
          d="M 240 760 Q 225 410 540 395 Q 855 410 840 760 Q 850 1090 665 1190 Q 540 1245 415 1190 Q 230 1090 240 760 Z"
          fill={SKIN}
          stroke={INK}
          strokeWidth={12}
        />

        {/* Heavy menacing brow shadow covering upper face */}
        <path
          d="M 238 760 Q 225 410 540 395 Q 855 410 840 760 L 840 890 L 240 890 Z"
          fill="url(#gonBrowCast)"
        />
        {/* Golden Nen rim glow across cheekbones & chin */}
        <path
          d="M 255 960 Q 350 1165 540 1235 Q 730 1165 825 960"
          fill="none"
          stroke="#ffd454"
          strokeWidth={14}
          opacity={0.25 + k * 0.55}
        />

        {/* Piercing shadowed eyes with fierce golden Nen glow */}
        {[385, 695].map((cx, idx) => (
          <g key={idx} transform={`translate(${cx} 810)`}>
            <path d="M -86 -28 Q 0 -54 86 -20 L 78 36 Q 0 56 -78 34 Z" fill="#e8e2d5" stroke={INK} strokeWidth={9} />
            <ellipse cx={0} cy={4} rx={40} ry={42} fill="#703d14" />
            <ellipse cx={0} cy={4} rx={22} ry={24} fill="#140804" />
            <circle cx={0} cy={4} r={10} fill="#ffcf52" opacity={0.45 + k * 0.4} />
            <circle cx={-14} cy={-12} r={9} fill="#ffffff" opacity={0.8} />
          </g>
        ))}

        {/* Fierce lowered eyebrows */}
        <path d="M 272 720 L 478 784" stroke={INK} strokeWidth={24} strokeLinecap="round" />
        <path d="M 808 720 L 602 784" stroke={INK} strokeWidth={24} strokeLinecap="round" />

        {/* Nose */}
        <path d="M 540 895 L 522 975 L 558 985" fill="none" stroke={SKIN_SHADE} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />

        {/* Tightly gritted teeth */}
        <g>
          <rect x={426} y={1046} width={228} height={58} rx={16} fill="#ffffff" stroke={INK} strokeWidth={10} />
          <line x1={428} y1={1075} x2={652} y2={1075} stroke={INK} strokeWidth={7} />
          {[465, 505, 540, 575, 615].map((tx) => (
            <line key={tx} x1={tx} y1={1048} x2={tx} y2={1102} stroke={INK} strokeWidth={4} />
          ))}
        </g>

        {/* Tall spiky hair whipping upward in the golden Nen wind */}
        <path
          d={`M 230 740 L 120 ${540 - hairLift * 0.5} L 235 565 L 105 ${280 - hairLift * 0.8} L 285 410
              L 230 ${95 - hairLift} L 390 325 L 445 ${10 - hairLift * 1.2} L 540 300
              L 655 ${15 - hairLift * 1.2} L 690 320 L 855 ${110 - hairLift * 0.9} L 790 420
              L 975 ${290 - hairLift * 0.8} L 845 565 L 960 ${540 - hairLift * 0.5} L 850 740
              L 820 620 L 760 660 L 725 560 L 650 625 L 605 535 L 540 615 L 475 535 L 430 625 L 355 560 L 320 660 L 260 620 Z`}
          fill="#111615"
          stroke={INK}
          strokeWidth={11}
          strokeLinejoin="round"
        />
        {/* Golden rim highlights along hair */}
        <path
          d={`M 445 ${15 - hairLift * 1.1} L 500 280 M 655 ${18 - hairLift * 1.1} L 615 280 M 855 ${115 - hairLift * 0.85} L 760 390`}
          stroke="#ffd454"
          strokeWidth={10}
          strokeLinecap="round"
          opacity={0.35 + k * 0.55}
        />
      </g>
    </svg>
  );
};
