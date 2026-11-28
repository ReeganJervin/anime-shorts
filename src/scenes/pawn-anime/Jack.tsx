import React from 'react';
import { Cel, INK, JADE, LAMP, Line, RIM, Stroke, useUid } from './paint';

// ============================================================================
// JACK: a young hooded seller. A deep charcoal-navy hood throws his eyes into shadow, so only two jade
// glints show; the lower face is lit. Silver hair spills from the hood. A teal scarf, a silver clasp
// with a jade stone, black gloves.
// Bust, three-quarter view facing screen-right (towards the owner). Local frame 1000 x 1400, the head
// around (500, 520).
// ============================================================================

export type JackFace = {
  /** 0..1 mouth open (lip-sync) */
  mouth?: number;
  /** 0..1.5 how bright the eye glints are under the hood */
  glint?: number;
  /** 0..1 a slight smirk at the corner of the mouth */
  smirk?: number;
  /** head tilt in degrees (positive = towards screen-right) */
  tilt?: number;
  /** -1..1 lean / nod */
  nod?: number;
  /** eyes look direction x (-1..1) */
  look?: number;
  /** 0..1 blink */
  blink?: number;
  /** the hood's shadow line: 0 = normal (eyes in shadow), 1 = lifted (eyes almost lit) */
  reveal?: number;
  key?: number;
  rim?: number;
};

const HOOD = '#262a3b';
const HOOD_SHADE = '#14161f';
const HOOD_HI = '#3f4660';
const INSIDE = '#07070b';
const SKIN = '#f0c6a2';
const SKIN_SHADE = '#b98572';
const SKIN_HI = '#ffe6cc';
const HAIR = '#aab3c8';
const HAIR_SHADE = '#4a5169';
const SCARF = '#1f5a5a';
const SCARF_SHADE = '#0f3134';
const SILVER = '#c9d2de';

// face (lower half visible), facing screen-right
const FACE = 'M 400 420 C 420 360 560 340 610 400 C 640 440 650 500 652 540 L 678 598 C 670 606 658 608 650 612 C 648 642 640 666 618 694 L 566 740 C 524 744 474 718 444 684 C 412 644 392 560 400 420 Z';
const FACE_SHADE = 'M 380 400 C 420 480 430 560 470 640 C 500 690 540 720 600 724 L 560 760 L 360 760 Z';
const HOOD_OUTER =
  'M 200 1040 C 210 840 230 640 270 520 C 300 400 360 300 470 262 C 560 232 660 250 720 320 C 770 380 790 470 780 560 C 776 620 760 680 730 720 C 720 760 700 800 690 860 C 770 900 840 960 880 1060 C 760 1120 600 1140 470 1120 C 360 1104 270 1080 200 1040 Z';
const HOOD_OPENING = 'M 360 470 C 380 380 470 330 560 336 C 640 342 700 400 712 480 C 720 540 716 600 700 640 C 680 600 660 520 640 470 C 600 410 520 400 470 420 C 420 440 380 480 360 520 Z';
const CLOAK =
  'M 40 1400 C 60 1200 120 1050 230 960 C 300 900 380 860 460 842 L 640 838 C 720 860 800 900 860 960 C 960 1050 990 1230 1000 1400 Z';
const CLOAK_SHADE = 'M 40 1400 C 70 1230 120 1100 210 1010 C 230 1150 250 1300 300 1400 Z M 620 840 C 700 960 730 1150 720 1400 L 1000 1400 C 990 1200 940 1040 820 940 Z';
const SCARF_D = 'M 400 770 C 450 752 530 754 600 752 C 660 754 696 774 712 810 C 720 846 700 874 650 890 C 570 906 480 904 424 884 C 384 870 366 840 372 812 C 376 792 386 778 400 770 Z';
const SCARF_SHADE_D = 'M 360 830 C 440 866 560 876 720 820 L 740 960 L 330 960 Z';
const SCARF_TAIL = 'M 570 880 C 610 950 626 1060 606 1180 L 652 1150 L 642 1240 C 692 1140 700 1010 664 890 Z';

export const Jack: React.FC<JackFace> = ({ mouth = 0, glint = 1, smirk = 0, tilt = 0, nod = 0, look = 0.3, blink = 0, reveal = 0, key = 1, rim = 1 }) => {
  const faceClip = useUid('jface');
  const hoodShadow = useUid('jhoodsh');
  const glow = useUid('jglow');
  const keyId = useUid('jkey');
  const rimId = useUid('jrim');
  const shadowLine = 560 - reveal * 70; // the hood's shadow edge across the face
  return (
    <g>
      <defs>
        <clipPath id={faceClip}>
          <path d={FACE} />
        </clipPath>
        <linearGradient id={hoodShadow} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={INSIDE} stopOpacity={1} />
          <stop offset="78%" stopColor={INSIDE} stopOpacity={0.96} />
          <stop offset="100%" stopColor={INSIDE} stopOpacity={0} />
        </linearGradient>
        <radialGradient id={glow}>
          <stop offset="0%" stopColor="#d8ffe2" stopOpacity={1} />
          <stop offset="30%" stopColor={JADE} stopOpacity={0.8} />
          <stop offset="100%" stopColor={JADE} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={keyId} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={LAMP} stopOpacity={0.6} />
          <stop offset="60%" stopColor={LAMP} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={rimId} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor={RIM} stopOpacity={0} />
          <stop offset="75%" stopColor={RIM} stopOpacity={0} />
          <stop offset="100%" stopColor={RIM} stopOpacity={0.8} />
        </linearGradient>
      </defs>

      {/* cloak */}
      <Cel d={CLOAK} fill={HOOD} shade={HOOD_SHADE} shadeD={CLOAK_SHADE} sw={6}>
        <Line d="M 300 1000 C 320 1150 330 1280 320 1400" w={4} color="#0b0c12" />
        <Line d="M 760 980 C 800 1120 820 1260 812 1400" w={4} color="#0b0c12" />
        <path d="M 860 960 C 960 1050 990 1230 1000 1400 L 970 1400 C 960 1240 930 1080 840 980 Z" fill={LAMP} opacity={0.35 * key} />
        <path d="M 40 1400 C 60 1200 120 1050 230 960 L 250 975 C 150 1060 90 1220 76 1400 Z" fill={RIM} opacity={0.35 * rim} />
      </Cel>

      <g transform={`rotate(${tilt} 520 860) translate(${nod * 12} ${nod * 10})`}>
        {/* hood, back and sides */}
        <Cel d={HOOD_OUTER} fill={HOOD} shade={HOOD_SHADE} shadeD="M 220 520 C 260 700 300 900 360 1060 L 200 1060 L 200 500 Z M 700 300 C 780 420 790 560 760 700 L 860 1060 L 900 300 Z" sw={6}>
          <path d="M 300 420 C 360 300 460 262 560 258 C 480 290 410 350 350 470 Z" fill={HOOD_HI} opacity={0.8} />
          <Line d="M 280 640 C 300 760 330 880 380 1000" w={4} color="#0b0c12" />
          <Line d="M 740 640 C 730 720 712 780 700 840" w={4} color="#0b0c12" />
          <path d="M 720 320 C 770 380 790 470 780 560 C 776 620 760 680 730 720 L 712 700 C 742 640 760 560 752 480 C 744 410 720 360 690 320 Z" fill={LAMP} opacity={0.45 * key} />
        </Cel>

        {/* the dark inside of the hood */}
        <path d="M 330 520 C 340 400 440 330 560 330 C 660 334 730 420 740 520 C 750 640 720 740 650 790 L 380 790 C 340 720 326 620 330 520 Z" fill={INSIDE} />

        {/* the face */}
        <Cel d={FACE} fill={SKIN} shade={SKIN_SHADE} shadeD={FACE_SHADE} sw={0}>
          <rect x={380} y={330} width={320} height={420} fill={`url(#${keyId})`} opacity={key} />
          {/* nose */}
          <path d="M 640 540 C 652 560 668 580 676 596 C 668 604 656 606 646 606" fill="none" stroke={SKIN_SHADE} strokeWidth={4} />
          <path d="M 652 560 C 660 572 666 582 670 592" stroke={SKIN_HI} strokeWidth={3} strokeLinecap="round" fill="none" />
          {/* cheekbone light */}
          <Stroke from={[560, 600]} via={[600, 590]} to={[630, 610]} w={5} color={SKIN_HI} opacity={0.8} />
          {/* jaw definition */}
          <Line d="M 470 650 C 500 690 530 710 570 716" w={3} color={SKIN_SHADE} />
          {/* the hood's shadow over the eyes (hard anime shadow edge) */}
          <path d={`M 360 300 L 720 300 L 720 ${shadowLine - 10} C 680 ${shadowLine + 6} 620 ${shadowLine + 12} 560 ${shadowLine + 4} C 500 ${shadowLine - 4} 440 ${shadowLine + 24} 380 ${shadowLine + 60} Z`} fill={INSIDE} opacity={0.92} />
          <path d={`M 380 ${shadowLine + 60} C 440 ${shadowLine + 24} 500 ${shadowLine - 4} 560 ${shadowLine + 4} C 620 ${shadowLine + 12} 680 ${shadowLine + 6} 720 ${shadowLine - 10} L 720 ${shadowLine + 14} C 680 ${shadowLine + 30} 620 ${shadowLine + 34} 560 ${shadowLine + 26} C 500 ${shadowLine + 18} 440 ${shadowLine + 44} 380 ${shadowLine + 84} Z`} fill="#3a2430" opacity={0.6} />
        </Cel>
        <path d={FACE} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />

        {/* mouth */}
        <JackMouth open={mouth} smirk={smirk} />

        {/* the eyes: glints in the shadow */}
        <JackEyes glint={glint} look={look} blink={blink} reveal={reveal} glowId={glow} />

        {/* silver hair spilling out of the hood, over the eyes */}
        <Cel
          d="M 410 430 C 450 370 560 340 640 360 C 690 376 716 420 722 470 L 700 450 L 704 512 L 672 456 L 648 550 L 620 442 L 594 470 L 550 576 L 540 446 L 502 472 L 472 534 L 470 452 L 430 482 Z"
          fill={HAIR}
          shade={HAIR_SHADE}
          shadeD="M 400 440 C 480 420 560 430 720 460 L 720 560 L 400 560 Z"
          sw={4}
        >
          <Line d="M 520 380 C 560 400 590 430 600 470" w={2.5} color={HAIR_SHADE} />
          <path d="M 470 380 C 520 360 580 356 630 368 C 580 372 520 380 480 396 Z" fill="#ffffff" opacity={0.35} />
        </Cel>

        {/* hood rim (front edge), lit by the lamp on the right */}
        <path d="M 330 520 C 340 400 440 330 560 330 C 660 334 730 420 740 520 C 750 640 720 740 650 790" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M 560 336 C 650 340 722 420 732 520 C 740 620 714 720 650 780" fill="none" stroke={LAMP} strokeWidth={4} opacity={0.7 * key} strokeLinecap="round" />
        <path d="M 340 520 C 348 420 420 352 520 336" fill="none" stroke={RIM} strokeWidth={3} opacity={0.5 * rim} strokeLinecap="round" />
      </g>

      {/* scarf + clasp */}
      <Cel d={SCARF_TAIL} fill={SCARF} shade={SCARF_SHADE} shadeD="M 600 900 C 640 1000 650 1100 640 1240 L 700 1240 L 700 900 Z" sw={5} />
      <Cel d={SCARF_D} fill={SCARF} shade={SCARF_SHADE} shadeD={SCARF_SHADE_D} sw={6}>
        <Line d="M 400 800 C 470 816 560 818 680 798" w={3.5} color={SCARF_SHADE} />
        <Line d="M 420 846 C 480 858 580 860 690 836" w={3} color={SCARF_SHADE} />
        <path d="M 600 742 C 660 744 700 770 720 820 L 700 830 C 680 790 650 768 600 760 Z" fill={LAMP} opacity={0.5 * key} />
      </Cel>
      <g transform="translate(470 896)">
        <circle r={30} fill={SILVER} stroke={INK} strokeWidth={5} />
        <circle r={16} fill="#2f8f63" stroke={INK} strokeWidth={3} />
        <circle cx={-5} cy={-5} r={5} fill="#d8ffe8" />
      </g>
    </g>
  );
};

const JackEyes: React.FC<{ glint: number; look: number; blink: number; reveal: number; glowId: string }> = ({ glint, look, blink, reveal, glowId }) => {
  const open = 1 - blink;
  const lx = look * 8;
  const eyes: [number, number, number][] = [
    [600, 500, 1],
    [500, 504, 0.82],
  ];
  return (
    <g>
      {eyes.map(([cx, cy, s], i) => (
        <g key={i} transform={`translate(${cx + lx} ${cy}) scale(${s} ${s * Math.max(0.08, open)})`}>
          <ellipse rx={70} ry={40} fill={`url(#${glowId})`} opacity={0.55 * glint} />
          {/* sharp almond eye: lit iris only, the rest stays in shadow */}
          <path d="M -36 4 C -20 -14 20 -18 38 -6 C 22 8 -16 12 -36 4 Z" fill={reveal > 0.5 ? '#e9f3ea' : '#0f1a14'} opacity={0.9} />
          <ellipse cx={4} cy={-2} rx={11} ry={12} fill={JADE} opacity={Math.min(1, 0.55 + glint * 0.45)} />
          <ellipse cx={4} cy={-1} rx={4.5} ry={7} fill="#06130b" />
          <circle cx={-1} cy={-6} r={3.5} fill="#ffffff" opacity={Math.min(1, glint)} />
          <path d="M -40 2 C -22 -18 22 -22 42 -8 L 48 -14" fill="none" stroke="#000" strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

const JackMouth: React.FC<{ open: number; smirk: number }> = ({ open, smirk }) => {
  const h = open * 22;
  const sm = smirk * 8;
  if (open < 0.05)
    return (
      <g>
        <path d={`M 556 ${660} C 576 ${664 - sm * 0.3} 600 ${662 - sm} 616 ${654 - sm}`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
        <path d="M 570 680 C 584 684 596 684 606 680" fill="none" stroke={SKIN_SHADE} strokeWidth={3} strokeLinecap="round" />
      </g>
    );
  return (
    <g>
      <path d={`M 554 660 C 576 ${654} 604 ${652 - sm} 618 ${654 - sm} C 610 ${662 + h} 576 ${668 + h} 554 660 Z`} fill="#3a1218" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M 566 ${662 + h * 0.7} C 580 ${658 + h * 0.5} 598 ${656 + h * 0.5} 608 ${660 + h * 0.6}`} fill="#b0545a" opacity={0.8} />
      {open > 0.3 && <path d="M 560 660 C 580 656 602 655 614 657 L 612 662 C 596 661 578 662 562 665 Z" fill="#f4eee2" />}
    </g>
  );
};

/** a black-gloved hand from above, gripping something horizontal (the scabbard). Local frame ~ 0..220 x 0..160 */
export const GlovedGrip: React.FC<{ open?: number; key?: number }> = ({ open = 0, key = 1 }) => (
  <g>
    {/* the back of the hand */}
    <Cel d="M 10 40 C 30 0 120 -10 180 10 C 210 20 220 50 214 80 L 200 120 C 150 130 80 130 30 118 C 10 100 0 70 10 40 Z" fill="#1b1c24" shade="#0b0b10" shadeD="M 0 90 C 80 110 160 110 220 90 L 220 160 L 0 160 Z" sw={5}>
      <path d="M 40 20 C 90 2 150 2 190 20 C 150 14 90 16 50 32 Z" fill={LAMP} opacity={0.45 * key} />
      <Line d="M 70 40 C 110 30 150 32 180 44" w={2.5} color="#3a3c4c" />
    </Cel>
    {/* four fingers curling down over the scabbard (they straighten when he lets go) */}
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${40 + i * 42} ${116}) rotate(${-open * 35})`}>
        <Cel d={`M -18 -10 C -20 20 -16 ${44 - open * 10} -4 ${56 - open * 14} C 8 ${60 - open * 14} 18 ${50 - open * 12} 18 ${30 - open * 6} L 18 -10 Z`} fill="#1b1c24" shade="#0b0b10" shadeD="M 4 -20 L 30 -20 L 30 70 L 4 70 Z" sw={4} />
      </g>
    ))}
    {/* the cloak sleeve */}
    <Cel d="M 120 -10 C 160 -60 240 -120 320 -160 L 360 -60 C 300 -20 240 20 200 40 C 180 20 150 4 120 -10 Z" fill={HOOD} shade={HOOD_SHADE} shadeD="M 200 40 L 360 -60 L 360 60 Z" sw={5} />
  </g>
);

// ---------------------------------------------------------------- Jack seen from behind (wide shots, the door)

/**
 * Jack full length from behind, walking away or standing (local frame: feet at (0,0), about 640 tall).
 * `walk` = the walk cycle phase in cycles (0..n), `turn` 0..1 = turns his head to look back over his right shoulder.
 * `item` = what he carries in his right hand (drawn by the caller in a 0,0-centred frame, ~180 long).
 */
export const JackBack: React.FC<{ walk?: number; moving?: boolean; turn?: number; item?: React.ReactNode; key?: number; rim?: number; silhouette?: boolean }> = ({
  walk = 0,
  moving = false,
  turn = 0,
  item,
  key = 1,
  rim = 1,
  silhouette = false,
}) => {
  const ph = walk * Math.PI * 2;
  const bob = moving ? Math.abs(Math.sin(ph)) * -10 : 0;
  const sway = moving ? Math.sin(ph) * 3 : 0;
  const legL = moving ? Math.sin(ph) * 26 : 0;
  const legR = -legL;
  const C = silhouette ? '#05050a' : HOOD;
  const CS = silhouette ? '#05050a' : HOOD_SHADE;
  return (
    <g transform={`translate(0 ${bob}) rotate(${sway} 0 -300)`}>
      {/* boots */}
      <g transform={`translate(-34 ${Math.min(0, -Math.abs(legL) * 0.2)})`}>
        <path d={`M -26 ${-90 + legL * 0.2} L 22 ${-90 + legL * 0.2} L 26 -8 C 26 4 -30 4 -32 -8 Z`} fill="#121218" stroke={INK} strokeWidth={4} />
      </g>
      <g transform={`translate(34 ${Math.min(0, -Math.abs(legR) * 0.2)})`}>
        <path d={`M -22 ${-90 + legR * 0.2} L 26 ${-90 + legR * 0.2} L 32 -8 C 30 4 -26 4 -26 -8 Z`} fill="#121218" stroke={INK} strokeWidth={4} />
      </g>
      {/* cloak, flaring at the hem */}
      <Cel
        d={`M -70 -470 C -110 -400 -130 -260 -140 -140 C -146 -100 ${-150 + sway * 4} -80 ${-130 + sway * 6} -60 C -60 -76 60 -76 ${140 + sway * 6} -64 C 140 -120 120 -300 80 -470 C 40 -500 -30 -500 -70 -470 Z`}
        fill={C}
        shade={CS}
        shadeD="M 20 -500 C 80 -400 120 -260 150 -60 L 200 -60 L 200 -500 Z"
        sw={silhouette ? 0 : 5}
      >
        {!silhouette && (
          <>
            <Line d={`M -40 -380 C -50 -280 ${-60 + sway * 3} -180 ${-70 + sway * 5} -70`} w={3.5} color="#0b0c12" />
            <Line d={`M 30 -380 C 40 -280 ${50 + sway * 3} -180 ${60 + sway * 5} -72`} w={3.5} color="#0b0c12" />
            <path d="M -70 -470 C -110 -400 -130 -260 -140 -140 L -126 -140 C -116 -260 -96 -400 -60 -466 Z" fill={RIM} opacity={0.55 * rim} />
          </>
        )}
      </Cel>
      {/* the right arm and what he carries */}
      <g transform={`translate(96 -300) rotate(${moving ? -Math.sin(ph) * 8 : 0})`}>
        <path d="M -20 -120 C 0 -80 16 -30 20 30 L -10 40 C -18 -10 -30 -60 -40 -100 Z" fill={C} stroke={silhouette ? 'none' : INK} strokeWidth={4} />
        <circle cx={6} cy={44} r={16} fill="#121218" stroke={silhouette ? 'none' : INK} strokeWidth={3} />
        {item && <g transform="translate(6 44)">{item}</g>}
      </g>
      {/* hood from behind, turning to look back */}
      <g transform={`translate(${turn * 10} 0)`}>
        <Cel d="M -80 -470 C -96 -540 -60 -610 0 -616 C 62 -612 96 -546 82 -468 C 50 -486 -50 -486 -80 -470 Z" fill={C} shade={CS} shadeD="M 10 -620 C 60 -600 100 -540 86 -460 L 120 -460 L 120 -620 Z" sw={silhouette ? 0 : 5}>
          {!silhouette && <path d="M -80 -470 C -96 -540 -60 -610 0 -616 L -6 -600 C -56 -592 -84 -540 -70 -476 Z" fill={RIM} opacity={0.6 * rim} />}
        </Cel>
        {turn > 0.02 && (
          <g opacity={Math.min(1, turn * 1.6)}>
            {/* the edge of his face and one jade eye glint, over the right shoulder */}
            <path d={`M ${50 + turn * 20} -560 C ${70 + turn * 26} -540 ${76 + turn * 26} -510 ${66 + turn * 22} -488 L ${48 + turn * 14} -500 Z`} fill={SKIN_SHADE} stroke={INK} strokeWidth={3} />
            <ellipse cx={62 + turn * 22} cy={-548} rx={9} ry={4} fill={JADE} />
            <ellipse cx={62 + turn * 22} cy={-548} rx={26} ry={12} fill={JADE} opacity={0.3} />
          </g>
        )}
      </g>
    </g>
  );
};

export { SKIN, SKIN_SHADE };
