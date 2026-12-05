import React from 'react';
import { staticFile } from 'remotion';
import { Cel, INK, LAMP, Line, RIM, Stroke, useUid, useCharacterArt, type Viseme } from './paint';
import type { ArmPose, CharacterRigPose, HandShape } from './animEngine';

// ============================================================================
// THE OWNER: an authoritative elder appraiser.
// Bald crown, flowing swept-back white hair & tied ponytail, sculpted white
// brows, integrated drooping moustache and tapered beard, brass jeweller's loupe
// over his near eye, crisp white appraisal gloves, tailored dark coat with
// structured shoulders & burgundy waistcoat with gold watch chain.
// Bust, 3/4 view facing screen-left (towards Jack). Local frame: 1000 x 1400,
// head centered around (510, 470), near eye / loupe at (472, 458).
// ============================================================================

export type OwnerFace = {
  /** where the eyes look: x -1 (screen-left, at Jack) .. 1, y -1 (up) .. 1 (down) */
  look?: [number, number];
  /** 0 = open, 1 = closed (blink) */
  blink?: number;
  /** -1 = brows down (stern, angry) .. 0 .. 1 = raised (surprised) */
  brow?: number;
  /** 0..1 mouth open (lip-sync) */
  mouth?: number;
  /** word-estimated viseme shape */
  viseme?: Viseme;
  /** 0..1 shrinks the irises and widens the eyes (shock) */
  shock?: number;
  /** 0..1 eyes half-lidded (suspicious, scheming) */
  narrow?: number;
  /** 0..1 a band of steel-light across the eyes (the blade's reflection) */
  reflect?: number;
  /** a drop of sweat on the temple 0..1 */
  sweat?: number;
  /** head turn/tilt in degrees (positive = chin towards screen-right) */
  tilt?: number;
  /** -1..1 head down/up offset (nod) */
  nod?: number;
  /** -1..1 torso lean (-1 = back, +1 = forward towards Jack / sword) */
  lean?: number;
  /** 0..1 shoulders rise (breathing, polishing) */
  shoulder?: number;
  /** strength of the warm key light 0..1.5 and the cold rim 0..1.5 */
  key?: number;
  rim?: number;
  /** optional articulated rig pose from animEngine */
  rig?: CharacterRigPose;
};

const SKIN = '#e9b48a';
const SKIN_SHADE = '#b97a5e';
const SKIN_DEEP = '#8b5244';
const SKIN_HI = '#ffdab5';
const HAIR = '#f2eee7';
const HAIR_MID = '#cfc9d6';
const HAIR_SHADE = '#a29bb5';
const SHIRT = '#f1eae0';
const SHIRT_SHADE = '#afa49e';
const VEST = '#6e1e29';
const VEST_SHADE = '#3c0e17';
const COAT = '#292030';
const COAT_LAPEL = '#382c42';
const COAT_SHADE = '#140f18';
const BRASS = '#dca84a';
const BRASS_DARK = '#76501c';
const IRIS = '#d79a2b';

// ---------------------------------------------------------------- the head, piece by piece

const FACE =
  'M 398 324 C 432 238 562 200 644 250 C 696 284 712 360 702 440 C 696 500 682 542 652 570 C 628 608 596 644 544 668 C 502 688 446 692 414 676 C 390 664 376 626 370 590 L 358 552 C 340 546 324 536 320 524 C 322 510 344 488 368 456 C 374 438 368 422 374 402 C 379 378 386 350 398 324 Z';
const FACE_SHADE =
  'M 552 218 C 590 294 568 354 588 420 C 602 470 564 520 574 560 C 582 600 562 648 504 696 L 780 716 L 780 190 Z M 368 600 C 420 638 480 650 558 632 L 558 720 L 330 720 Z M 404 398 C 452 384 522 382 600 398 L 600 428 C 538 416 470 418 404 428 Z';
const FACE_DEEP = 'M 640 254 C 688 332 688 438 670 518 C 662 558 648 588 628 608 L 796 638 L 796 220 Z';

const EAR = 'M 616 440 C 634 412 668 414 678 446 C 688 478 676 520 652 536 C 638 546 624 538 620 524';

// Swept-back flowing white temple hair (no paper-zigzag spikes)
const SIDE_HAIR =
  'M 588 334 C 626 292 694 294 748 330 C 776 348 796 364 812 372 L 774 388 C 794 408 806 426 814 440 L 766 444 C 782 468 786 492 782 516 L 742 504 C 748 532 742 554 726 574 L 690 544 C 676 496 658 440 618 394 C 602 376 594 354 588 334 Z';
const SIDE_HAIR_SHADE = 'M 642 426 C 684 446 724 480 762 530 L 704 600 L 620 560 Z M 700 302 C 742 330 776 356 822 376 L 822 300 Z';

const BEARD =
  'M 660 526 C 660 592 624 652 562 692 C 526 716 496 742 466 792 L 456 744 L 424 780 L 428 724 C 402 714 382 688 372 648 C 400 666 442 676 488 668 C 546 656 598 612 628 542 Z';
const BEARD_SHADE = 'M 640 560 C 628 620 588 680 518 730 L 470 810 L 700 810 L 700 540 Z';

// Integrated flowing elder moustache (sits naturally under nose, frames mouth cleanly)
const MOUSTACHE =
  'M 356 544 C 330 556 302 586 286 636 C 304 620 326 608 348 602 C 368 596 388 595 408 598 C 446 598 480 614 506 644 C 522 660 536 680 546 700 C 552 654 532 600 492 574 C 454 550 404 540 356 544 Z';
const MOUSTACHE_SHADE = 'M 300 630 C 332 612 380 604 432 612 C 482 620 520 656 546 700 L 560 714 L 280 714 Z';

// ---------------------------------------------------------------- tailored shopkeeper body

const COAT_D =
  'M 106 1400 C 120 1190 156 1018 240 924 C 296 862 380 834 468 824 L 664 824 C 742 842 814 880 874 956 C 942 1044 966 1196 974 1400 Z';
const COAT_SHADE_D =
  'M 650 824 C 760 886 894 992 936 1176 L 984 1400 L 704 1400 C 722 1200 704 1000 650 824 Z M 106 1400 C 124 1244 162 1110 228 1024 C 218 1140 228 1290 256 1400 Z';
const VEST_D = 'M 336 1400 C 336 1204 356 1022 426 880 L 522 942 L 610 872 C 658 1004 686 1204 696 1400 Z';
const VEST_SHADE_D = 'M 562 930 C 618 1052 648 1220 656 1400 L 716 1400 L 696 900 Z';
const SHIRT_D = 'M 432 828 L 522 956 L 614 834 C 598 784 580 758 564 740 L 468 756 C 450 784 440 806 432 828 Z';
const COLLAR_L = 'M 468 748 L 434 838 L 508 886 L 518 794 Z';
const COLLAR_R = 'M 566 738 L 608 836 L 540 878 L 530 788 Z';
const NECK = 'M 442 636 C 452 698 456 742 460 792 L 596 792 C 606 736 626 686 658 590 Z';
const NECK_SHADE = 'M 442 636 C 500 708 580 728 658 590 L 658 796 L 442 796 Z';
const LAPEL_L =
  'M 278 902 C 338 866 404 844 468 824 L 432 856 C 400 960 370 1100 352 1254 L 306 1110 C 330 1044 334 966 278 902 Z';
const LAPEL_R =
  'M 664 824 C 718 844 762 868 796 902 C 742 954 714 1054 700 1184 C 680 1060 660 946 622 866 Z';

export const Owner: React.FC<OwnerFace & { style?: React.CSSProperties }> = (props) => {
  if (useCharacterArt() === 'sheet') return <OwnerSheet {...props} />;
  return <OwnerCode {...props} />;
};

const OwnerSheet: React.FC<OwnerFace> = ({
  blink = 0,
  brow,
  mouth = 0,
  shock,
  narrow,
  reflect,
  sweat,
  tilt,
  nod,
  lean,
  shoulder,
  rig,
}) => {
  const rBrow = brow ?? rig?.face.brow ?? 0;
  const rShock = shock ?? rig?.face.shock ?? 0;
  const rNarrow = narrow ?? rig?.face.narrow ?? 0;
  const rReflect = reflect ?? rig?.face.reflect ?? 0;
  const rSweat = sweat ?? rig?.face.sweat ?? 0;
  const rTilt = tilt ?? rig?.headTilt ?? 0;
  const rNod = nod ?? rig?.headNod ?? 0;
  const rLean = lean ?? rig?.torsoLean ?? 0;
  const rShoulder = shoulder ?? rig?.shoulderL ?? 0;
  const rLift = rig?.torsoLift ?? 0;
  const rTwist = rig?.torsoTwist ?? 0;

  const headY = rNod * 18;
  const lift = -(rShoulder + rLift * 0.6) * 14;
  const leanX = -rLean * 22;
  const leanY = Math.abs(rLean) * 10;
  const leanRot = -rLean * 3.8 + rTwist * 0.25;

  const arm = rig?.armNear;
  const showArm = arm && arm.visible > 0.25 && arm.prop !== 'cloth';
  const isPoint = arm?.hand === 'point';
  const isThink = rSweat > 0.2 && mouth < 0.1;
  const reflGradId = useUid('orefl');

  // Choose expressive sprite based on live action/speech/shock/blink
  let sprite: { src: string; w: number; h: number; fx: number; fy: number; scale: number; mirror: boolean } = {
    src: 'art/pawn-shop/characters/owner/bust-main.png',
    w: 514,
    h: 445,
    fx: 312,
    fy: 138,
    scale: 1.62,
    mirror: true,
  };
  if (rShock > 0.45) {
    sprite = { src: 'art/pawn-shop/characters/owner/bust-shock.png', w: 254, h: 368, fx: 140, fy: 122, scale: 1.6, mirror: false };
  } else if (blink > 0.52) {
    sprite = { src: 'art/pawn-shop/characters/owner/expr-blink.png', w: 247, h: 345, fx: 134, fy: 126, scale: 1.62, mirror: true };
  } else if (isPoint) {
    sprite = { src: 'art/pawn-shop/characters/owner/expr-point.png', w: 342, h: 337, fx: 152, fy: 115, scale: 1.62, mirror: true };
  } else if (isThink) {
    sprite = { src: 'art/pawn-shop/characters/owner/expr-think.png', w: 293, h: 343, fx: 130, fy: 149, scale: 1.62, mirror: true };
  } else if (rBrow < -0.4 && mouth >= 0.1) {
    sprite = { src: 'art/pawn-shop/characters/owner/expr-angry.png', w: 346, h: 353, fx: 189, fy: 150, scale: 1.62, mirror: true };
  }

  const drawW = sprite.w * sprite.scale;
  const drawH = sprite.h * sprite.scale;
  const anchorX = 486;
  const anchorY = 470;
  const imgX = anchorX - sprite.fx * sprite.scale;
  const imgY = anchorY - sprite.fy * sprite.scale;
  // Subtle speaking head-pulse when calm talking on bust-main
  const talkPulse = sprite.src.endsWith('bust-main.png') && mouth > 0.08 ? mouth * 4 : 0;

  // Compute mirrored left/right robe boundaries at bottom of current sprite so kimono extends seamlessly
  const leftEdge = sprite.mirror ? anchorX * 2 - (imgX + drawW) : imgX;
  const rightEdge = sprite.mirror ? anchorX * 2 - imgX : imgX + drawW;
  // Feather zone spans ~45px at bottom of sprite; tuck torso top ~44px inside it for a zero-seam blend
  const seamY = imgY + drawH - 44;
  const extL = Math.max(90, leftEdge + 16);
  const extR = Math.min(930, rightEdge - 16);
  const extW = extR - extL;

  const extraHandSrc =
    arm?.hand === 'offer' || arm?.hand === 'open'
      ? 'art/pawn-shop/characters/owner/hand-offer.png'
      : arm?.hand === 'fist'
        ? 'art/pawn-shop/characters/owner/hand-fist.png'
        : arm?.hand === 'hold'
          ? 'art/pawn-shop/characters/owner/hand-hold.png'
          : null;

  return (
    <g transform={`translate(${leanX} ${leanY}) rotate(${leanRot} 520 1200)`}>
      <defs>
        <linearGradient id={reflGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#dff6ff" stopOpacity={0} />
          <stop offset="22%" stopColor="#ffffff" stopOpacity={0.85} />
          <stop offset="78%" stopColor="#dff6ff" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#dff6ff" stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* Seamless kimono + haori lower extension aligned to current sprite bottom edge & palette (#3a3e51 / #815e41) */}
      <g transform={`translate(0 ${headY * 0.6 + lift * 0.5})`}>
        <path d={`M ${extL} ${seamY} L ${extR} ${seamY} L ${extR + 22} 1600 L ${extL - 22} 1600 Z`} fill="#3a3e51" />
        <path d={`M ${extL + 4} ${seamY} L ${extL + extW * 0.20} ${seamY} L ${extL + extW * 0.17} 1600 L ${extL - 18} 1600 Z`} fill="#815e41" />
        <path d={`M ${extL + extW * 0.535} ${seamY} L ${extL + extW * 0.805} ${seamY} L ${extL + extW * 0.835} 1600 L ${extL + extW * 0.565} 1600 Z`} fill="#815e41" />
        <path d={`M ${extL} ${seamY} L ${extL - 22} 1600 M ${extR} ${seamY} L ${extR + 22} 1600`} fill="none" stroke={INK} strokeWidth={5} />
      </g>

      <g transform={`rotate(${rTilt * 0.55} 510 740) translate(0 ${headY * 0.6 + lift * 0.5 + talkPulse})`}>
        <g transform={sprite.mirror ? `translate(${anchorX * 2} 0) scale(-1 1)` : undefined}>
          <image href={staticFile(sprite.src)} x={imgX} y={imgY} width={drawW} height={drawH} preserveAspectRatio="xMidYMid meet" />
        </g>

        {/* Soft steel blade reflection band across his eyes when inspecting blade */}
        {rReflect > 0 && (
          <g style={{ mixBlendMode: 'screen' }} opacity={rReflect * 0.72}>
            <rect x={375} y={404} width={220} height={32} rx={16} fill={`url(#${reflGradId})`} />
          </g>
        )}
      </g>

      {/* Foreground gesture hand when offering money / holding cloth / fist */}
      {showArm && !isPoint && extraHandSrc && (
        <g opacity={Math.min(1, arm.visible)} transform={`translate(${380 - arm.shoulder * 1.4} ${880 - arm.elbow * 0.8})`}>
          {arm.prop === 'berry-bag' && (
            <g transform="translate(20 65)">
              <BerryBag s={0.95} />
            </g>
          )}
          <g transform="translate(240 0) scale(-1 1)">
            <image href={staticFile(extraHandSrc)} x={0} y={0} width={240} height={190} preserveAspectRatio="xMidYMid meet" />
          </g>
        </g>
      )}
    </g>
  );
};

const OwnerCode: React.FC<OwnerFace & { style?: React.CSSProperties }> = ({
  look,
  blink = 0,
  brow,
  mouth = 0,
  viseme,
  shock,
  narrow,
  reflect,
  sweat,
  tilt,
  nod,
  lean,
  shoulder,
  key = 1,
  rim = 1,
  rig,
}) => {
  const lensId = useUid('lens');
  const brassId = useUid('brass');
  const rimId = useUid('rimg');
  const reflId = useUid('refl');
  const faceClip = useUid('faceclip');
  const keyId = useUid('keyg');

  const rLook: [number, number] = look ?? [rig?.face.lookX ?? -0.4, rig?.face.lookY ?? 0];
  const rBrow = brow ?? rig?.face.brow ?? 0;
  const rShock = shock ?? rig?.face.shock ?? 0;
  const rNarrow = narrow ?? rig?.face.narrow ?? 0;
  const rReflect = reflect ?? rig?.face.reflect ?? 0;
  const rSweat = sweat ?? rig?.face.sweat ?? 0;
  const rTilt = tilt ?? rig?.headTilt ?? 0;
  const rNod = nod ?? rig?.headNod ?? 0;
  const rLean = lean ?? rig?.torsoLean ?? 0;
  const rShoulder = shoulder ?? rig?.shoulderL ?? 0;
  const rLift = rig?.torsoLift ?? 0;
  const rTwist = rig?.torsoTwist ?? 0;
  const rSway = rig?.secondarySway ?? 0;

  const headY = rNod * 18;
  const lift = -(rShoulder + rLift * 0.6) * 14;
  const leanX = -rLean * 22;
  const leanY = Math.abs(rLean) * 10;
  const leanRot = -rLean * 3.8 + rTwist * 0.25;
  const mLift = viseme === 'closed' || viseme === 'mbp' ? 0 : mouth * 3.5;

  return (
    <g transform={`translate(${leanX} ${leanY}) rotate(${leanRot} 520 1200)`}>
      <defs>
        <radialGradient id={lensId} cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0.5} />
          <stop offset="45%" stopColor="#a8e6ff" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#264a5c" stopOpacity={0.35} />
        </radialGradient>
        <linearGradient id={brassId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff0b8" />
          <stop offset="35%" stopColor={BRASS} />
          <stop offset="100%" stopColor={BRASS_DARK} />
        </linearGradient>
        <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={RIM} stopOpacity={0} />
          <stop offset="70%" stopColor={RIM} stopOpacity={0} />
          <stop offset="100%" stopColor={RIM} stopOpacity={0.85} />
        </linearGradient>
        <linearGradient id={keyId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={LAMP} stopOpacity={0.52} />
          <stop offset="55%" stopColor={LAMP} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={reflId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dff6ff" stopOpacity={0} />
          <stop offset="45%" stopColor="#ffffff" stopOpacity={0.9} />
          <stop offset="55%" stopColor="#dff6ff" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#dff6ff" stopOpacity={0} />
        </linearGradient>
        <clipPath id={faceClip}>
          <path d={FACE} />
        </clipPath>
      </defs>

      {/* ---------------- body */}
      <g transform={`translate(0 ${lift})`}>
        <Cel d={COAT_D} fill={COAT} shade={COAT_SHADE} shadeD={COAT_SHADE_D} sw={5.5}>
          <Line d="M 228 1068 C 246 1196 248 1296 240 1400" w={3.5} color="#0b080c" />
          <Line d="M 822 1004 C 860 1126 878 1260 870 1400" w={3.5} color="#0b080c" />
          <path d="M 106 1400 C 120 1190 156 1018 240 924 L 260 938 C 194 1026 154 1188 144 1400 Z" fill="#4f3e58" opacity={0.58 * key} />
        </Cel>
        <Cel d={VEST_D} fill={VEST} shade={VEST_SHADE} shadeD={VEST_SHADE_D} sw={5}>
          <path d="M 354 1400 C 356 1220 374 1060 432 900 L 454 914 C 402 1060 388 1240 388 1400 Z" fill="#9c3442" opacity={0.68 * key} />
          <Line d="M 416 1178 L 462 1190" w={3} color="#28070d" />
        </Cel>
        {/* brass buttons + pocket watch chain */}
        {[1012, 1112, 1212, 1312].map((y, i) => (
          <g key={y}>
            <circle cx={520 + i * 6} cy={y} r={12.5} fill={`url(#${brassId})`} stroke={INK} strokeWidth={3} />
            <circle cx={516 + i * 6} cy={y - 4} r={3.5} fill="#fff6d8" />
          </g>
        ))}
        <path d="M 526 1112 C 474 1168 424 1180 382 1162" fill="none" stroke={BRASS} strokeWidth={5} strokeDasharray="7 5" />
        <path d="M 526 1112 C 474 1168 424 1180 382 1162" fill="none" stroke="#fff3c4" strokeWidth={2} strokeDasharray="3 9" opacity={0.8} />
        <Cel d={SHIRT_D} fill={SHIRT} shade={SHIRT_SHADE} shadeD="M 540 760 L 618 846 L 522 956 Z" sw={4.5} />
        <Cel d={LAPEL_L} fill={COAT_LAPEL} shade={COAT_SHADE} shadeD="M 330 1000 L 352 1254 L 306 1110 Z" sw={4.8} />
        <Cel d={LAPEL_R} fill={COAT_LAPEL} shade={COAT_SHADE} shadeD="M 664 824 C 718 844 762 868 796 902 L 700 1184 Z" sw={4.8} />
        {/* cravat */}
        <Cel d="M 484 834 C 502 824 540 822 558 834 L 548 864 L 524 856 L 496 864 Z" fill="#1d2a3a" shade="#0d141e" shadeD="M 524 824 L 558 834 L 548 864 Z" sw={4} />
        <Cel d="M 506 860 L 540 860 L 552 952 L 524 982 L 494 950 Z" fill="#23364d" shade="#0d141e" shadeD="M 524 860 L 552 952 L 524 982 Z" sw={4} />
        <circle cx={523} cy={874} r={8.5} fill={IRIS} stroke={INK} strokeWidth={3} />
      </g>

      {/* ---------------- neck + head */}
      <g transform={`rotate(${rTilt} 540 760) translate(0 ${headY + lift * 0.6})`}>
        <Cel d={NECK} fill={SKIN} shade={SKIN_SHADE} shadeD={NECK_SHADE} sw={4.5}>
          <Line d="M 504 714 L 492 778" w={2.5} color={SKIN_DEEP} opacity={0.45} />
        </Cel>
        <Cel d={COLLAR_L} fill={SHIRT} shade={SHIRT_SHADE} shadeD="M 468 748 L 518 794 L 508 886 Z" sw={4} />
        <Cel d={COLLAR_R} fill={SHIRT} shade={SHIRT_SHADE} shadeD="M 566 738 L 608 836 L 560 870 Z" sw={4} />

        {/* hair at back of skull */}
        <path d="M 640 262 C 718 282 768 342 786 420 C 796 478 776 538 738 588 C 718 558 700 518 690 470 C 690 400 670 322 640 262 Z" fill={HAIR_SHADE} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        {/* tied ponytail with secondary follow-through sway */}
        <g transform={`rotate(${rSway * 9} 736 500)`}>
          <Cel d="M 736 472 C 800 512 834 592 828 690 C 824 760 802 818 766 866 L 772 806 L 742 842 C 756 768 748 690 714 620 Z" fill={HAIR} shade={HAIR_SHADE} shadeD="M 700 600 C 760 640 788 720 788 856 L 896 856 L 896 500 Z" sw={4.5}>
            <Line d="M 758 522 C 788 582 798 660 788 758" w={3} color={HAIR_MID} />
          </Cel>
        </g>
        <path d="M 728 502 C 744 496 760 502 768 514 L 756 540 C 746 530 734 528 722 530 Z" fill={VEST} stroke={INK} strokeWidth={4} />

        {/* face */}
        <Cel d={FACE} fill={SKIN} shade={SKIN_SHADE} shadeD={FACE_SHADE} sw={0}>
          <path d={FACE_DEEP} fill={SKIN_DEEP} opacity={0.55} />
          <rect x={300} y={200} width={420} height={500} fill={`url(#${keyId})`} opacity={key} />
          {/* bald crown shine */}
          <path d="M 432 264 C 472 238 530 228 580 238 C 540 242 492 254 452 280 Z" fill={SKIN_HI} opacity={0.95} />
          <path d="M 472 300 C 500 290 520 288 544 290" stroke="#fff3df" strokeWidth={4.5} strokeLinecap="round" opacity={0.55} fill="none" />
          {/* nose bridge, tip light & nostril */}
          <path d="M 368 456 C 360 480 344 500 330 520 L 352 534 C 360 518 372 498 380 468 Z" fill={SKIN_SHADE} opacity={0.72} />
          <path d="M 326 522 C 332 514 340 510 348 510" stroke={SKIN_HI} strokeWidth={3.5} strokeLinecap="round" fill="none" />
          <circle cx={344} cy={532} r={2.8} fill={SKIN_DEEP} opacity={0.75} />
          {/* eye sockets */}
          <path d="M 412 432 C 440 418 500 414 538 430 C 520 446 470 452 430 450 Z" fill={SKIN_SHADE} opacity={0.68} />
          {/* cheek & expression creases */}
          <Line d="M 418 504 C 410 520 402 538 398 552" w={3.2} color={SKIN_DEEP} />
          <Line d="M 520 500 C 536 520 548 540 552 564" w={2.8} color={SKIN_DEEP} opacity={0.55} />
          <Line d="M 412 354 C 442 342 480 338 518 342" w={2.8} color={SKIN_DEEP} opacity={0.5} />
          <Line d="M 406 376 C 436 366 470 362 500 364" w={2.5} color={SKIN_DEEP} opacity={0.45} />
          {/* old scar through far brow */}
          <Line d="M 362 382 L 408 466" w={3.8} color="#9a4a46" />
          <Line d="M 368 394 L 376 388 M 382 420 L 392 414 M 394 444 L 404 438" w={2.8} color="#9a4a46" />
          <rect x={300} y={200} width={420} height={520} fill={`url(#${rimId})`} opacity={rim} />
        </Cel>
        <path d={FACE} fill="none" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />

        {/* ear */}
        <path d={`${EAR} Z`} fill={SKIN_SHADE} />
        <path d={EAR} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
        <Line d="M 640 450 C 658 452 664 474 654 498" w={3.2} color={SKIN_DEEP} />

        {/* swept-back side hair */}
        <Cel d={SIDE_HAIR} fill={HAIR} shade={HAIR_SHADE} shadeD={SIDE_HAIR_SHADE} sw={4.5}>
          <Line d="M 612 352 C 662 336 716 342 768 360" w={3} color={HAIR_MID} />
          <Line d="M 634 392 C 684 384 726 396 772 424" w={3} color={HAIR_MID} />
          <path d={SIDE_HAIR} fill={`url(#${rimId})`} opacity={rim * 0.75} />
        </Cel>

        <Eyes look={rLook} blink={blink} shock={rShock} narrow={rNarrow} brow={rBrow} />

        {/* mouth opening (framed beneath the moustache) */}
        <MouthShape open={mouth} viseme={viseme} />

        {/* beard + integrated moustache */}
        <Cel d={BEARD} fill={HAIR} shade={HAIR_SHADE} shadeD={BEARD_SHADE} sw={4.5}>
          <Line d="M 470 700 C 470 730 464 756 458 784" w={3} color={HAIR_MID} />
          <Line d="M 530 688 C 520 718 502 738 488 758" w={3} color={HAIR_MID} />
          <Line d="M 600 640 C 590 670 570 690 548 706" w={3} color={HAIR_MID} />
        </Cel>
        <g transform={`translate(0 ${mLift})`}>
          <Cel d={MOUSTACHE} fill={HAIR} shade={HAIR_SHADE} shadeD={MOUSTACHE_SHADE} sw={4.5}>
            <Line d="M 330 584 C 360 572 392 568 422 572" w={2.8} color={HAIR_MID} />
            <Line d="M 422 580 C 462 586 496 610 522 644" w={2.8} color={HAIR_MID} />
            <path d="M 352 556 C 382 548 422 548 462 558 C 422 556 392 558 362 568 Z" fill="#ffffff" opacity={0.88} />
          </Cel>
        </g>

        {/* brass jeweller's loupe at (472, 458) */}
        <path d="M 510 470 C 560 498 600 498 626 484" fill="none" stroke={BRASS} strokeWidth={3.8} strokeDasharray="6 5" />
        <g>
          <circle cx={472} cy={458} r={44} fill={`url(#${lensId})`} />
          <circle cx={472} cy={458} r={44} fill="none" stroke={INK} strokeWidth={16} />
          <circle cx={472} cy={458} r={44} fill="none" stroke={`url(#${brassId})`} strokeWidth={9.5} />
          <circle cx={472} cy={458} r={50.5} fill="none" stroke={INK} strokeWidth={2.8} />
          <path d="M 446 432 C 456 422 470 418 484 420" fill="none" stroke="#ffffff" strokeWidth={4.5} strokeLinecap="round" opacity={0.85} />
          <circle cx={494} cy={482} r={4} fill="#ffffff" opacity={0.7} />
          <path d="M 434 466 L 450 442" stroke="#ffffff" strokeWidth={3} opacity={0.45} />
        </g>

        {/* steel reflection across the eyes */}
        {rReflect > 0 && (
          <g clipPath={`url(#${faceClip})`} style={{ mixBlendMode: 'screen' }}>
            <rect x={280} y={420} width={480} height={74} fill={`url(#${reflId})`} opacity={rReflect} />
          </g>
        )}
        {rReflect > 0 && <rect x={420} y={444} width={110} height={26} rx={13} fill="#ffffff" opacity={rReflect * 0.35} />}

        {/* sweat */}
        {rSweat > 0 && (
          <g opacity={rSweat} transform={`translate(0 ${rSweat * 30})`}>
            <path d="M 588 356 C 600 376 606 392 598 402 C 588 410 574 402 576 388 C 578 376 584 368 588 356 Z" fill="#cdeeff" stroke={INK} strokeWidth={3} />
            <circle cx={584} cy={390} r={3} fill="#ffffff" />
          </g>
        )}
      </g>

      {/* ---------------- articulated foreground arm + white appraisal glove */}
      {rig && rig.armNear.visible > 0.04 && <OwnerArm arm={rig.armNear} lift={lift} />}
    </g>
  );
};

// ---------------------------------------------------------------- eyes and brows

const Eyes: React.FC<{ look: [number, number]; blink: number; shock: number; narrow: number; brow: number }> = ({ look, blink, shock, narrow, brow }) => {
  const nearClip = useUid('neareye');
  const farClip = useUid('fareye');
  const lid = Math.min(1, blink + narrow * 0.45);
  const open = 1 - lid;
  const wide = shock * 7;
  const nT = 458 - (21 + wide) * open;
  const nB = 458 + (13 + wide * 0.6) * Math.max(0.2, open);
  const nearD = `M 432 462 C 444 ${nT - 2} 494 ${nT - 8} 516 ${452 - 6 * open} C 504 ${nB + 4} 452 ${nB + 4} 432 462 Z`;
  const fT = 452 - (17 + wide) * open;
  const fB = 452 + (10 + wide * 0.5) * Math.max(0.2, open);
  const farD = `M 374 458 C 380 ${fT - 2} 404 ${fT - 4} 418 ${448 - 4 * open} C 410 ${fB + 3} 388 ${fB + 3} 374 458 Z`;
  const irisR = 17 - shock * 7;
  const lx = look[0] * 13;
  const ly = look[1] * 8;
  const browLift = brow * 16;
  const browAngle = -brow * 7;
  return (
    <g>
      <defs>
        <clipPath id={nearClip}>
          <path d={nearD} />
        </clipPath>
        <clipPath id={farClip}>
          <path d={farD} />
        </clipPath>
      </defs>
      {/* near eye */}
      <path d={nearD} fill="#fbf4e8" />
      <g clipPath={`url(#${nearClip})`}>
        <circle cx={472 + lx} cy={459 + ly} r={irisR + 2.5} fill="#5a2f08" />
        <circle cx={472 + lx} cy={459 + ly} r={irisR} fill={IRIS} />
        <path d={`M ${472 + lx - irisR} ${459 + ly} A ${irisR} ${irisR} 0 0 1 ${472 + lx + irisR} ${459 + ly} Z`} fill="#8f5410" opacity={0.75} />
        <circle cx={472 + lx} cy={461 + ly} r={irisR * 0.45} fill="#1e0d03" />
        <circle cx={465 + lx} cy={452 + ly} r={4.5} fill="#ffffff" />
        <circle cx={480 + lx} cy={468 + ly} r={2.2} fill="#ffffff" opacity={0.85} />
        <path d={`M 420 ${nT - 20} L 530 ${nT - 20} L 530 ${nT + 7} C 494 ${nT + 3} 452 ${nT + 5} 420 ${nT + 9} Z`} fill="#9b5f4a" opacity={0.55} />
      </g>
      <path d={`M 428 ${465} C 440 ${nT - 5} 496 ${nT - 12} 518 ${452 - 6 * open} L 532 ${446 - 6 * open} L 520 ${458 - 5 * open} C 500 ${nT + 2} 448 ${nT + 4} 436 ${466} Z`} fill={INK} />
      <path d={`M 446 ${nB + 1} C 468 ${nB + 4} 494 ${nB + 2} 508 ${nB - 4}`} fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" opacity={0.85} />
      <Line d="M 534 452 L 552 446 M 532 464 L 552 470" w={2.5} color="#8e5547" />

      {/* far eye */}
      <path d={farD} fill="#efe3d4" />
      <g clipPath={`url(#${farClip})`}>
        <ellipse cx={394 + lx * 0.8} cy={454 + ly} rx={(irisR - 3) * 0.72} ry={irisR - 3} fill={IRIS} />
        <ellipse cx={394 + lx * 0.8} cy={456 + ly} rx={4} ry={5.5} fill="#1e0d03" />
        <circle cx={391 + lx * 0.8} cy={449 + ly} r={3} fill="#ffffff" />
        <path d={`M 360 ${fT - 14} L 430 ${fT - 14} L 430 ${fT + 6} L 360 ${fT + 8} Z`} fill="#9b5f4a" opacity={0.5} />
      </g>
      <path d={`M 370 ${461} C 378 ${fT - 4} 404 ${fT - 7} 420 ${447 - 4 * open} L 424 ${452 - 4 * open} C 404 ${fT + 1} 382 ${fT + 2} 376 ${462} Z`} fill={INK} />

      {/* heavy white brows */}
      <g transform={`translate(0 ${-browLift}) rotate(${browAngle} 480 400)`}>
        <path
          d="M 410 424 C 440 396 500 382 560 384 L 616 362 L 586 392 L 636 390 L 590 410 L 622 424 L 566 420 C 520 414 470 420 428 434 Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={4.2}
          strokeLinejoin="round"
        />
        <path d="M 436 420 C 478 404 524 398 572 402" stroke={HAIR_SHADE} strokeWidth={3.2} fill="none" />
        <path d="M 350 420 C 362 402 388 394 414 398 L 412 416 C 392 414 372 418 356 428 Z" fill={HAIR} stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
      </g>
    </g>
  );
};

const MouthShape: React.FC<{ open: number; viseme?: Viseme }> = ({ open, viseme }) => {
  const v: Viseme = viseme ?? (open < 0.04 ? 'closed' : open < 0.35 ? 'ae' : 'wide');
  if (v === 'closed' || open < 0.03) {
    return <Line d="M 374 614 C 400 620 428 620 450 612" w={3.8} />;
  }
  if (v === 'mbp') {
    return (
      <g>
        <path d="M 370 613 C 396 618 428 618 452 612" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M 382 622 C 402 626 422 626 440 622" fill="none" stroke={SKIN_DEEP} strokeWidth={2.2} strokeLinecap="round" opacity={0.6} />
      </g>
    );
  }
  if (v === 'fv') {
    const h = 5 + open * 7;
    return (
      <g>
        <path d={`M 370 612 C 394 610 430 610 452 612 C 444 ${614 + h} 388 ${615 + h} 370 612 Z`} fill="#4a141a" stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
        <path d="M 374 612 C 396 616 428 616 448 612 L 446 618 C 426 621 398 621 376 618 Z" fill="#f4eee2" />
      </g>
    );
  }
  if (v === 'o') {
    const rx = 16 + open * 5;
    const ry = 8 + open * 10;
    return (
      <g>
        <path d={`M ${412 - rx} 618 Q 412 ${618 - ry} ${412 + rx} 618 Q 412 ${618 + ry} ${412 - rx} 618 Z`} fill="#3b1016" stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
        <ellipse cx={412} cy={618 + ry * 0.35} rx={rx * 0.5} ry={ry * 0.3} fill="#b54a4e" opacity={0.85} />
      </g>
    );
  }
  const h = v === 'wide' ? 11 + open * 24 : 7 + open * 15;
  const x0 = v === 'wide' ? 366 : 370;
  const x1 = v === 'wide' ? 458 : 454;
  return (
    <g>
      <path d={`M ${x0} 610 C 392 606 432 606 ${x1} 610 C ${x1 - 8} ${614 + h} 394 ${616 + h} ${x0} 610 Z`} fill="#3b1016" stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
      <path d={`M 386 ${612 + h * 0.7} C 404 ${606 + h * 0.56} 424 ${606 + h * 0.56} 440 ${612 + h * 0.7}`} fill="#b54a4e" opacity={0.85} />
      <path d="M 372 611 C 396 615 430 615 450 611 L 448 618 C 428 622 398 622 374 618 Z" fill="#f4eee2" opacity={open > 0.25 ? 0.92 : 0} />
    </g>
  );
};

/** a crisp white appraisal glove (fist, seen from the side), for the coin/goblet polishing shot. Local frame 0..200 */
export const GlovedFist: React.FC<{ thumbUp?: number; flip?: boolean }> = (props) => {
  return <GlovedFistCode {...props} />;
};

const GlovedFistCode: React.FC<{ thumbUp?: number; flip?: boolean }> = ({ thumbUp = 0, flip = false }) => {
  const G = '#f5f1e9';
  const GS = '#b7b0c4';
  const GD = '#8e879e';
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      {/* wrist cuff */}
      <Cel d="M -20 44 L 30 34 L 30 132 L -20 124 Z" fill={G} shade={GS} shadeD="M -20 88 L 32 88 L 32 138 L -20 138 Z" sw={4.5} />
      {/* fist body + 4 distinct finger knuckles */}
      <Cel d="M 22 36 C 36 12 76 6 120 10 C 166 14 192 34 192 72 C 192 118 164 146 112 146 C 64 146 32 122 22 86 Z" fill={G} shade={GS} shadeD="M 20 88 C 64 116 140 126 198 96 L 198 156 L 16 156 Z" sw={4.8}>
        <Line d="M 64 22 C 68 58 68 98 64 136" w={3} color={GD} />
        <Line d="M 104 16 C 108 58 108 98 104 142" w={3} color={GD} />
        <Line d="M 144 22 C 148 58 148 98 144 138" w={3} color={GD} />
      </Cel>
      {/* thumb wrapping across top */}
      <g transform={`rotate(${-thumbUp * 22} 166 42)`}>
        <Cel d="M 136 52 C 150 22 192 4 226 12 C 244 18 242 40 222 48 C 202 56 180 62 158 72 Z" fill={G} shade={GS} shadeD="M 156 54 L 242 36 L 242 78 L 156 78 Z" sw={4.5} />
      </g>
      <Stroke from={[44, 28]} via={[104, 12]} to={[166, 28]} w={5} color="#ffffff" opacity={0.8} />
    </g>
  );
};

/** the owner's hand holding a polishing cloth */
export const PolishCloth: React.FC<{ t: number }> = ({ t }) => {
  const y = Math.sin(t * 0.25) * 16;
  return (
    <g transform={`translate(0 ${y})`}>
      <Cel d="M 0 40 C 40 0 120 -10 180 20 C 220 40 230 90 200 120 C 150 150 60 150 20 120 C -10 100 -10 60 0 40 Z" fill="#c9b48a" shade="#8a7552" shadeD="M 0 90 C 80 120 160 120 230 80 L 230 160 L 0 160 Z" sw={5}>
        <Line d="M 40 40 C 80 60 120 60 170 40" w={3} color="#8a7552" />
        <Line d="M 30 80 C 80 100 140 100 200 76" w={3} color="#8a7552" />
      </Cel>
    </g>
  );
};

export { LAMP };

/**
 * A white-gloved hand gripping a horizontal scabbard, seen from the side (for Draw / Sheathe macro).
 */
export const GripFist: React.FC<{ thumb?: number; r?: number }> = (props) => {
  if (useCharacterArt() === 'sheet') {
    const thumb = props.thumb ?? 60;
    const shift = -(thumb - 50) * 0.45;
    return (
      <g transform={`translate(${shift} -74)`}>
        {/* Continuous kimono sleeve extending off the right side of the frame */}
        <path d="M 245 48 L 620 155 L 580 370 L 210 185 Z" fill="#252c40" stroke={INK} strokeWidth={6} />
        <g transform="translate(290 0) scale(-1 1)">
          <image href={staticFile('art/pawn-shop/characters/owner/hand-drop.png')} x={0} y={0} width={350} height={240} preserveAspectRatio="xMidYMid meet" />
        </g>
      </g>
    );
  }
  return <GripFistCode {...props} />;
};

const GripFistCode: React.FC<{ thumb?: number; r?: number }> = ({ thumb = 60, r = 58 }) => {
  const G = '#f6f2ea';
  const GS = '#b8b1c6';
  const GD = '#8d86a0';
  const fingers = [
    { x: 0, w: 37, top: -r - 6, bot: r * 0.92 },
    { x: 39, w: 38, top: -r - 4, bot: r * 0.94 },
    { x: 79, w: 37, top: -r, bot: r * 0.88 },
    { x: 118, w: 34, top: -r + 5, bot: r * 0.8 },
  ];
  return (
    <g>
      {/* back of the hand and wrist cuff entering coat sleeve */}
      <Cel
        d={`M 10 ${r * 0.6} C 56 ${r * 1.3} 144 ${r * 1.6} 226 ${r * 2.2} L 296 ${r * 3.3} L 122 ${r * 3.5} C 60 ${r * 2.6} 20 ${r * 1.8} -6 ${r * 0.9} Z`}
        fill={G}
        shade={GS}
        shadeD={`M 40 ${r * 1.6} L 320 ${r * 2.4} L 320 ${r * 4} L 0 ${r * 4} Z`}
        sw={5}
      />
      <Cel
        d={`M 198 ${r * 2.5} C 258 ${r * 2.3} 338 ${r * 2.7} 400 ${r * 3.3} L 400 ${r * 5} L 142 ${r * 5} C 142 ${r * 4} 162 ${r * 3} 198 ${r * 2.5} Z`}
        fill={COAT}
        shade={COAT_SHADE}
        shadeD={`M 260 ${r * 2.6} L 420 ${r * 3} L 420 ${r * 5} L 300 ${r * 5} Z`}
        sw={5}
      />
      {/* four tapered fingers wrapped over the scabbard */}
      {fingers.map((fg, i) => (
        <g key={i}>
          <Cel
            d={`M ${fg.x} ${fg.top + 14} C ${fg.x} ${fg.top} ${fg.x + fg.w} ${fg.top} ${fg.x + fg.w} ${fg.top + 14} L ${fg.x + fg.w} ${fg.bot - 12} C ${fg.x + fg.w} ${fg.bot + 4} ${fg.x} ${fg.bot + 4} ${fg.x} ${fg.bot - 12} Z`}
            fill={G}
            shade={GS}
            shadeD={`M ${fg.x + fg.w * 0.56} ${fg.top - 10} L ${fg.x + fg.w + 12} ${fg.top - 10} L ${fg.x + fg.w + 12} ${fg.bot + 10} L ${fg.x + fg.w * 0.56} ${fg.bot + 10} Z`}
            sw={4.3}
          >
            <path d={`M ${fg.x + 4} ${fg.top + 10} C ${fg.x + 10} ${fg.top + 4} ${fg.x + 20} ${fg.top + 4} ${fg.x + 26} ${fg.top + 8}`} stroke="#ffffff" strokeWidth={3.8} fill="none" strokeLinecap="round" />
          </Cel>
          <Line d={`M ${fg.x + 6} ${-r * 0.15} C ${fg.x + 15} ${-r * 0.1} ${fg.x + 24} ${-r * 0.1} ${fg.x + fg.w - 5} ${-r * 0.15}`} w={2.4} color={GD} />
          <Line d={`M ${fg.x + 6} ${r * 0.4} C ${fg.x + 15} ${r * 0.45} ${fg.x + 24} ${r * 0.45} ${fg.x + fg.w - 5} ${r * 0.4}`} w={2.4} color={GD} />
        </g>
      ))}
      {/* thumb along the top of the scabbard */}
      <Cel
        d={`M 30 ${-r - 2} C ${10 - thumb * 0.3} ${-r - 26} ${-thumb + 20} ${-r - 30} ${-thumb} ${-r - 16} C ${-thumb - 12} ${-r - 8} ${-thumb - 8} ${-r + 10} ${-thumb + 8} ${-r + 12} C ${-thumb * 0.4} ${-r + 10} 10 ${-r + 8} 30 ${-r + 4} Z`}
        fill={G}
        shade={GS}
        shadeD={`M ${-thumb - 20} ${-r} L 40 ${-r} L 40 ${-r + 20} L ${-thumb - 20} ${-r + 20} Z`}
        sw={4.5}
      >
        <path d={`M ${-thumb + 2} ${-r - 12} C ${-thumb + 10} ${-r - 20} ${-thumb + 22} ${-r - 20} ${-thumb + 28} ${-r - 14}`} stroke="#ffffff" strokeWidth={3.8} fill="none" strokeLinecap="round" />
      </Cel>
    </g>
  );
};

/** a canvas Berry pouch held out during hand-over-money */
export const BerryBag: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <Cel d="M -44 10 C -58 30 -60 88 -42 112 C -20 130 22 130 44 112 C 62 88 58 30 42 10 L 22 -14 L 36 -38 L -36 -38 L -22 -14 Z" fill="#c9a870" shade="#8a6c40" shadeD="M 6 -40 L 66 -40 L 66 135 L 0 135 Z" sw={4.5}>
      <path d="M -26 -14 L 26 -14" stroke="#6e1f2a" strokeWidth={8} strokeLinecap="round" />
      <text x={0} y={76} textAnchor="middle" fontSize={54} fontWeight={800} fill="#3d2410" style={{ fontFamily: 'serif' }}>฿</text>
    </Cel>
  </g>
);

// ---------------------------------------------------------------- articulated Owner arm + anatomically oriented glove
// Rotating `+arm.shoulder` aims +Y screen-LEFT (toward Jack), and -X aims UP.
// So fingers extend along +Y, and the thumb sits on the -X side (top edge when pointing left).

const OwnerGlove: React.FC<{ hand: HandShape }> = ({ hand }) => {
  const G = '#f5f1e9';
  const GS = '#b9b3c4';
  const GD = '#8e879c';

  if (hand === 'point') {
    return (
      <g>
        <Cel d="M -26 6 C -24 48 -10 68 12 66 C 26 56 30 30 26 6 Z" fill={G} shade={GS} shadeD="M -30 32 L 30 32 L 30 74 L -30 74 Z" sw={4.2} />
        {[18, 4, -10].map((cx, i) => (
          <Cel key={i} d={`M ${cx - 7} 48 C ${cx - 7} 66 ${cx + 7} 64 ${cx + 6} 46 Z`} fill={G} shade={GS} shadeD={`M ${cx - 8} 54 L ${cx + 8} 54 L ${cx + 8} 70 L ${cx - 8} 70 Z`} sw={3.2} />
        ))}
        {/* index finger extending along +Y (forward toward Jack) */}
        <Cel d="M -27 22 C -30 48 -32 82 -30 112 C -29 124 -21 128 -16 122 C -10 104 -10 66 -8 24 Z" fill={G} shade={GS} shadeD="M -34 60 L -6 60 L -6 130 L -34 130 Z" sw={4}>
          <Line d="M -25 62 L -16 62 M -25 92 L -16 92" w={2} color={GD} />
        </Cel>
        {/* thumb on -X side */}
        <Cel d="M -16 14 L -16 40 C -18 52 -28 56 -34 48 C -42 32 -36 16 -20 8 Z" fill={G} shade={GS} shadeD="M -44 26 L -18 26 L -18 58 L -44 58 Z" sw={3.8} />
      </g>
    );
  }

  if (hand === 'open' || hand === 'offer') {
    return (
      <g>
        <Cel d="M -27 6 L -28 54 C -20 70 0 74 18 68 C 28 56 31 30 27 6 Z" fill={G} shade={GS} shadeD="M -32 36 L 32 36 L 32 76 L -32 76 Z" sw={4.2} />
        {[
          { x: 20, len: 92, tilt: 14 },
          { x: 7, len: 108, tilt: 4 },
          { x: -7, len: 112, tilt: -4 },
          { x: -20, len: 102, tilt: -11 },
        ].map((fg, i) => (
          <g key={i} transform={`translate(${fg.x} 60) rotate(${fg.tilt})`}>
            <Cel d={`M -6 -4 L -5 ${fg.len - 60} C -4 ${fg.len - 50} 5 ${fg.len - 50} 6 ${fg.len - 60} L 6 -4 Z`} fill={G} shade={GS} shadeD={`M -7 18 L 7 18 L 7 ${fg.len - 46} L -7 ${fg.len - 46} Z`} sw={3.2}>
              <Line d="M -3 18 L 3 18" w={1.8} color={GD} />
            </Cel>
          </g>
        ))}
        {/* thumb on -X side */}
        <Cel d="M -22 10 C -42 18 -52 38 -46 56 C -42 64 -32 62 -28 48 L -22 24 Z" fill={G} shade={GS} shadeD="M -54 28 L -22 28 L -22 66 L -54 66 Z" sw={3.8} />
        <Line d="M -14 34 L 12 34" w={2} color={GD} opacity={0.75} />
      </g>
    );
  }

  return (
    <g>
      <Cel d="M -27 6 L -29 44 C -26 62 -8 72 12 66 C 28 56 32 28 27 6 Z" fill={G} shade={GS} shadeD="M -32 32 L 32 32 L 32 74 L -32 74 Z" sw={4.2}>
        <Line d="M -20 26 L -18 52 M -10 24 L -8 56 M 2 24 L 4 56 M 14 26 L 16 54" w={2.2} color={GD} />
      </Cel>
      <Cel d="M -16 14 C -36 20 -40 40 -28 52 C -18 56 -10 48 -12 34 Z" fill={G} shade={GS} shadeD="M -42 28 L -14 28 L -14 58 L -42 58 Z" sw={3.8} />
    </g>
  );
};

const OwnerArm: React.FC<{ arm: ArmPose; lift: number }> = ({ arm, lift }) => (
  <g opacity={Math.min(1, arm.visible)} transform={`translate(700 ${972 + lift}) rotate(${arm.shoulder})`}>
    {/* upper coat sleeve */}
    <Cel d="M -44 -20 C -48 58 -40 124 -34 178 L 36 178 C 42 114 46 48 38 -20 Z" fill={COAT} shade={COAT_SHADE} shadeD="M 6 -20 L 50 -20 L 50 184 L 6 184 Z" sw={5} />
    {/* elbow + forearm + white shirt cuff */}
    <g transform={`translate(0 172) rotate(${arm.elbow})`}>
      <Cel d="M -36 -12 C -38 56 -30 116 -24 162 L 26 162 C 32 114 36 52 32 -12 Z" fill={COAT} shade={COAT_SHADE} shadeD="M 2 -12 L 40 -12 L 40 168 L 2 168 Z" sw={5} />
      <rect x={-28} y={150} width={54} height={18} rx={4} fill={SHIRT} stroke={INK} strokeWidth={3.8} />
      <g transform={`translate(0 170) rotate(${arm.wrist})`}>
        {arm.prop === 'berry-bag' && (
          <g transform="translate(-18 68) rotate(-80)">
            <BerryBag s={0.85} />
          </g>
        )}
        {arm.prop === 'cloth' && (
          <g transform="translate(-32 62) scale(0.42)">
            <path d="M 0 40 C 40 0 120 -10 180 20 C 220 40 230 90 200 120 C 150 150 60 150 20 120 Z" fill="#c9b48a" stroke={INK} strokeWidth={6} />
          </g>
        )}
        <OwnerGlove hand={arm.hand} />
      </g>
    </g>
  </g>
);

/** a small golden goblet (for the polishing shot). Base on y = 0, about 260 tall */
export const Goblet: React.FC = () => (
  <g>
    <Cel d="M -90 0 C -80 -24 -30 -30 -16 -40 L -14 -110 C -70 -130 -110 -180 -110 -260 L 110 -260 C 110 -180 70 -130 14 -110 L 16 -40 C 30 -30 80 -24 90 0 Z" fill="#d9a648" shade="#7a5420" shadeD="M 20 -270 L 130 -270 L 130 10 L 20 10 Z" sw={6}>
      <path d="M -96 -240 C -96 -190 -76 -150 -40 -130 L -30 -142 C -62 -162 -78 -196 -80 -240 Z" fill="#fff0b8" opacity={0.9} />
      <Line d="M -106 -220 L 106 -220" w={5} color="#7a5420" />
      <circle cx={0} cy={-180} r={18} fill="#b3161c" stroke={INK} strokeWidth={4} />
      <circle cx={-5} cy={-186} r={5} fill="#ffd0d0" />
    </Cel>
  </g>
);
