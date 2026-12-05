import React from 'react';
import { staticFile } from 'remotion';
import { Cel, INK, JADE, LAMP, Line, RIM, Stroke, useUid, useCharacterArt, type Viseme } from './paint';
import type { ArmPose, CharacterRigPose, HandShape } from './animEngine';
import { BerryBag } from './Owner';

// ============================================================================
// JACK: a young hooded seller. Deep charcoal-navy hood with layered folds,
// sharp anime jawline lit by the shop lamp, shadowed brow with jade eye glints,
// flowing silver bangs, fitted teal scarf with silver-jade brooch, black leather
// gloves with wrist straps.
// Bust, 3/4 view facing screen-right. Local frame 1000 x 1400, head ~ (540, 520).
// ============================================================================

export type JackFace = {
  /** 0..1 mouth open (lip-sync) */
  mouth?: number;
  /** word-estimated viseme shape */
  viseme?: Viseme;
  /** 0..1.5 how bright the eye glints are under the hood */
  glint?: number;
  /** 0..1 a slight smirk at the corner of the mouth */
  smirk?: number;
  /** head tilt in degrees (positive = towards screen-right) */
  tilt?: number;
  /** -1..1 lean / nod */
  nod?: number;
  /** -1..1 torso lean (+1 = forward towards Owner) */
  lean?: number;
  /** 0..1 shoulders rise (breathing) */
  shoulder?: number;
  /** eyes look direction x (-1..1) */
  look?: number;
  /** 0..1 blink */
  blink?: number;
  /** the hood's shadow line: 0 = normal (eyes in shadow), 1 = lifted (eyes almost lit) */
  reveal?: number;
  key?: number;
  rim?: number;
  /** optional articulated rig pose from animEngine */
  rig?: CharacterRigPose;
};

const HOOD = '#252a3d';
const HOOD_MID = '#1c2030';
const HOOD_SHADE = '#11131d';
const HOOD_HI = '#414968';
const INSIDE = '#07070c';
const SKIN = '#f0c4a0';
const SKIN_SHADE = '#ba8370';
const SKIN_DEEP = '#8b574b';
const SKIN_HI = '#ffe6cf';
const HAIR = '#c4cde0';
const HAIR_MID = '#909bb6';
const HAIR_SHADE = '#464e68';
const SCARF = '#1b5b5c';
const SCARF_MID = '#144446';
const SCARF_SHADE = '#0c2a2d';
const SCARF_HI = '#318484';
const SILVER = '#d2dbe6';

// Sculpted anime 3/4 face facing screen-right (head center ~ 540, 520)
const FACE =
  'M 412 430 C 424 374 522 356 594 388 C 632 406 648 456 646 508 L 648 532 L 672 586 C 674 594 666 600 650 603 C 648 632 642 652 630 676 L 598 722 C 584 736 566 742 544 736 C 504 724 468 698 446 664 C 416 618 400 526 412 430 Z';
const FACE_SHADE =
  'M 392 420 C 422 508 432 586 468 654 C 496 704 542 732 598 728 L 570 760 L 380 760 Z M 632 598 L 650 603 L 642 632 L 622 612 Z';
const NECK_D = 'M 442 654 L 440 778 L 572 778 L 574 696 C 534 714 486 700 442 654 Z';
const NECK_SHADE_D = 'M 440 654 C 482 708 530 726 574 700 L 574 778 L 440 778 Z';

// Tailored cloak & hood silhouettes
const HOOD_OUTER =
  'M 252 940 C 264 764 282 618 318 494 C 344 402 402 316 498 292 C 580 272 664 304 704 378 C 728 424 736 488 722 558 C 708 622 686 672 672 730 C 668 756 678 794 718 836 C 646 882 544 898 442 886 C 358 876 296 896 252 940 Z';
const HOOD_OPENING_DARK =
  'M 374 510 C 378 410 444 344 542 342 C 624 340 682 404 686 498 C 690 582 668 668 624 726 L 420 740 C 384 682 370 596 374 510 Z';
const CLOAK =
  'M 70 1400 C 86 1210 132 1044 218 938 C 282 862 356 830 436 818 L 644 818 C 722 832 794 868 854 934 C 940 1030 976 1200 988 1400 Z';
const CLOAK_SHADE =
  'M 70 1400 C 96 1226 144 1086 226 984 C 242 1130 256 1270 294 1400 Z M 632 820 C 706 942 728 1140 718 1400 L 988 1400 C 974 1196 932 1028 838 922 Z';
const MANTLE_D =
  'M 164 1038 C 216 930 296 860 398 832 L 664 832 C 752 858 818 920 860 1018 C 790 1054 718 1068 648 1058 C 588 1050 532 1012 464 1020 C 362 1032 260 1060 164 1038 Z';

// Layered angular anime neck scarf (clean diagonal folds, tucked into the mantle)
const SCARF_BACK =
  'M 402 748 C 464 728 556 730 624 752 C 646 760 660 778 656 802 C 646 832 612 856 560 868 C 492 882 432 872 394 844 C 378 828 378 796 388 770 C 392 758 398 752 402 748 Z';
const SCARF_WRAP_FRONT =
  'M 382 790 C 440 822 522 832 644 776 L 654 818 C 618 864 532 894 426 882 C 384 876 368 844 374 812 Z';
const SCARF_TAIL =
  'M 548 866 C 586 942 598 1056 576 1190 L 622 1152 L 624 1236 C 670 1134 676 998 636 870 Z';

export const Jack: React.FC<JackFace> = (props) => {
  if (useCharacterArt() === 'sheet') return <JackSheet {...props} />;
  return <JackCode {...props} />;
};

const JackSheet: React.FC<JackFace> = ({ mouth = 0, viseme, glint, smirk, tilt, nod, lean, shoulder, blink = 0, rig }) => {
  const rGlint = glint ?? rig?.face.glint ?? 1;
  const rSmirk = smirk ?? rig?.face.smirk ?? 0;
  const rTilt = tilt ?? rig?.headTilt ?? 0;
  const rNod = nod ?? rig?.headNod ?? 0;
  const rLean = lean ?? rig?.torsoLean ?? 0;
  const rShoulder = shoulder ?? rig?.shoulderL ?? 0;
  const rLift = rig?.torsoLift ?? 0;
  const rTwist = rig?.torsoTwist ?? 0;

  const lift = -(rShoulder + rLift * 0.6) * 10;
  const leanX = rLean * 18;
  const leanY = Math.abs(rLean) * 8;
  const leanRot = rLean * 3.5 + rTwist * 0.25;

  // Choose expression sprite from live speech / blink / smirk state
  const useBlink = blink > 0.52;
  const useWide = !useBlink && (mouth >= 0.45 || viseme === 'wide' || viseme === 'o');
  const useLow = !useBlink && !useWide && (mouth >= 0.1 || viseme === 'ae' || viseme === 'fv');
  const useExpr = useBlink || useWide || useLow;
  const exprSrc = useBlink
    ? 'art/pawn-shop/characters/jack/expr-blink.png'
    : useWide
      ? 'art/pawn-shop/characters/jack/expr-talk-wide.png'
      : 'art/pawn-shop/characters/jack/expr-talk-low.png';

  const arm = rig?.armNear;
  const showArm = arm && arm.visible > 0.25;
  const armSrc =
    arm?.hand === 'point'
      ? 'art/pawn-shop/characters/jack/hand-point.png'
      : arm?.hand === 'open' || arm?.hand === 'offer'
        ? 'art/pawn-shop/characters/jack/hand-open.png'
        : arm?.hand === 'fist' || arm?.hand === 'hold'
          ? 'art/pawn-shop/characters/jack/hand-fist.png'
          : 'art/pawn-shop/characters/jack/hand-raise.png';

  const faceMaskId = useUid('jfm');
  const faceGradId = useUid('jfg');
  return (
    <g transform={`translate(${leanX} ${leanY + lift * 0.5}) rotate(${leanRot} 520 1200)`}>
      <defs>
        <radialGradient id={faceGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={1} />
          <stop offset="76%" stopColor="#ffffff" stopOpacity={1} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
        </radialGradient>
        <mask id={faceMaskId}>
          <ellipse cx={538} cy={495} rx={152} ry={172} fill={`url(#${faceGradId})`} />
        </mask>
      </defs>
      <g transform={`rotate(${rTilt * 0.6} 540 820) translate(${rNod * 10} ${rNod * 8})`}>
        {/* Lower cloak continuation tucked behind feathered bust-main bottom (y=1150..1600) so tall shots never terminate mid-frame */}
        {!(rSmirk > 0.55 && !showArm && !useExpr) && (
          <>
            <path d="M 86 1152 L 788 1152 C 818 1300 842 1450 860 1600 L 58 1600 C 68 1450 76 1300 86 1152 Z" fill="#181c31" />
            <path d="M 86 1152 L 240 1152 C 230 1300 220 1450 210 1600 L 58 1600 C 68 1450 76 1300 86 1152 Z" fill="#2c3050" />
            <path d="M 410 1152 L 535 1152 C 532 1300 528 1450 524 1600 L 392 1600 C 398 1450 404 1300 410 1152 Z" fill="#0d0f1d" />
            <path d="M 535 1152 L 635 1152 C 642 1300 648 1450 654 1600 L 542 1600 C 538 1450 536 1300 535 1152 Z" fill="#1e6662" stroke={INK} strokeWidth={3.5} />
            <path d="M 86 1152 C 76 1300 68 1450 58 1600 M 788 1152 C 818 1300 842 1450 860 1600" fill="none" stroke={INK} strokeWidth={5} />
          </>
        )}
        {/* Always keep full Flow bust-main underneath so shoulders, cloak folds and brooch stay intact */}
        <image href={staticFile(rSmirk > 0.55 && !showArm && !useExpr ? 'art/pawn-shop/characters/jack/bust-crossed.png' : 'art/pawn-shop/characters/jack/bust-main.png')} x={72} y={232} width={760} height={967} preserveAspectRatio="xMidYMid meet" />
        {/* Composite aligned expression face softly inside the hood interior during speech/blink */}
        {useExpr && (
          <g mask={`url(#${faceMaskId})`}>
            <image href={staticFile(exprSrc)} x={227.5} y={221.6} width={513.2} height={595.7} preserveAspectRatio="xMidYMid meet" />
          </g>
        )}
        {/* Subtle jade eye-glint boost when dramatic */}
        {!useBlink && rGlint > 1.05 && (
          <g opacity={Math.min(0.45, (rGlint - 1) * 0.6)} style={{ mixBlendMode: 'screen' }}>
            <ellipse cx={506} cy={500} rx={22} ry={10} fill={JADE} />
            <ellipse cx={592} cy={500} rx={22} ry={10} fill={JADE} />
          </g>
        )}
      </g>
      {showArm && (
        <g opacity={Math.min(1, arm.visible)} transform={`translate(${265 + arm.shoulder * 1.3} ${885 - arm.elbow * 0.6}) rotate(${-arm.shoulder * 0.14})`}>
          {arm.prop === 'berry-bag' && (
            <g transform="translate(275 180)">
              <BerryBag s={0.95} />
            </g>
          )}
          <image href={staticFile(armSrc)} x={0} y={0} width={330} height={300} preserveAspectRatio="xMidYMid meet" />
        </g>
      )}
    </g>
  );
};

const JackCode: React.FC<JackFace> = ({ mouth = 0, viseme, glint, smirk, tilt, nod, lean, shoulder, look, blink = 0, reveal, key = 1, rim = 1, rig }) => {
  const faceClip = useUid('jface');
  const glow = useUid('jglow');
  const keyId = useUid('jkey');

  const rGlint = glint ?? rig?.face.glint ?? 1;
  const rSmirk = smirk ?? rig?.face.smirk ?? 0;
  const rTilt = tilt ?? rig?.headTilt ?? 0;
  const rNod = nod ?? rig?.headNod ?? 0;
  const rLean = lean ?? rig?.torsoLean ?? 0;
  const rShoulder = shoulder ?? rig?.shoulderL ?? 0;
  const rLift = rig?.torsoLift ?? 0;
  const rTwist = rig?.torsoTwist ?? 0;
  const rSway = rig?.secondarySway ?? 0;
  const rLook = look ?? rig?.face.lookX ?? 0.3;
  const rReveal = reveal ?? rig?.face.reveal ?? 0;

  const shadowLine = 548 - rReveal * 68;
  const lift = -(rShoulder + rLift * 0.6) * 10;
  const leanX = rLean * 18;
  const leanY = Math.abs(rLean) * 8;
  const leanRot = rLean * 3.5 + rTwist * 0.25;

  return (
    <g transform={`translate(${leanX} ${leanY + lift * 0.5}) rotate(${leanRot} 520 1200)`}>
      <defs>
        <clipPath id={faceClip}>
          <path d={FACE} />
        </clipPath>
        <radialGradient id={glow}>
          <stop offset="0%" stopColor="#d8ffe2" stopOpacity={1} />
          <stop offset="35%" stopColor={JADE} stopOpacity={0.75} />
          <stop offset="100%" stopColor={JADE} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={keyId} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={LAMP} stopOpacity={0.55} />
          <stop offset="60%" stopColor={LAMP} stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* main cloak torso */}
      <Cel d={CLOAK} fill={HOOD} shade={HOOD_SHADE} shadeD={CLOAK_SHADE} sw={5.5}>
        <Line d="M 288 1030 C 314 1160 326 1280 318 1400" w={3.5} color="#0b0c12" />
        <Line d="M 520 1030 L 520 1400" w={3.5} color="#0b0c12" opacity={0.7} />
        <Line d="M 758 1004 C 794 1140 812 1270 806 1400" w={3.5} color="#0b0c12" />
        {/* metal coat buttons along center seam */}
        {[1090, 1210, 1330].map((by) => (
          <circle key={by} cx={542} cy={by} r={7} fill={SILVER} stroke={INK} strokeWidth={2.5} />
        ))}
        <path d="M 854 934 C 940 1030 976 1200 988 1400 L 962 1400 C 950 1220 918 1054 834 954 Z" fill={LAMP} opacity={0.38 * key} />
        <path d="M 70 1400 C 86 1210 132 1044 218 938 L 236 954 C 154 1058 108 1220 96 1400 Z" fill={RIM} opacity={0.38 * rim} />
      </Cel>

      {/* shoulder mantle / capelet */}
      <Cel d={MANTLE_D} fill={HOOD_MID} shade={HOOD_SHADE} shadeD="M 164 1038 C 250 1000 340 974 440 980 L 440 1070 L 150 1070 Z M 630 832 C 720 870 790 940 860 1018 L 690 1070 L 630 832 Z" sw={5}>
        <path d="M 664 832 C 752 858 818 920 860 1018 L 836 1024 C 798 932 738 874 652 848 Z" fill={LAMP} opacity={0.4 * key} />
        <path d="M 164 1038 C 216 930 296 860 398 832 L 408 846 C 312 874 236 942 186 1042 Z" fill={RIM} opacity={0.4 * rim} />
        <Line d="M 326 882 C 304 940 294 992 292 1036" w={3} color="#0c0e16" opacity={0.75} />
        <Line d="M 724 880 C 750 936 764 988 768 1040" w={3} color="#0c0e16" opacity={0.75} />
      </Cel>

      {/* head + hood group */}
      <g transform={`rotate(${rTilt} 520 840) translate(${rNod * 12} ${rNod * 10})`}>
        {/* neck */}
        <Cel d={NECK_D} fill={SKIN} shade={SKIN_SHADE} shadeD={NECK_SHADE_D} sw={4.5} />

        {/* outer hood back & draped sides */}
        <Cel
          d={HOOD_OUTER}
          fill={HOOD}
          shade={HOOD_SHADE}
          shadeD="M 260 510 C 290 660 320 790 364 892 L 244 950 L 244 490 Z M 668 328 C 726 402 738 504 714 596 L 672 730 L 740 850 L 760 320 Z"
          sw={5.5}
        >
          {/* hood crown highlight & drape folds */}
          <path d="M 340 426 C 384 334 458 296 544 294 C 474 322 414 374 366 468 Z" fill={HOOD_HI} opacity={0.75} />
          <Line d="M 318 574 C 334 686 356 782 396 862" w={3.5} color="#0b0c12" />
          <Line d="M 358 430 C 340 500 338 584 352 668" w={3} color="#0b0c12" opacity={0.7} />
          <path d="M 672 340 C 718 400 732 480 718 558 C 706 620 684 670 670 726 L 656 704 C 674 644 696 574 694 504 C 692 436 672 380 644 340 Z" fill={LAMP} opacity={0.48 * key} />
        </Cel>

        {/* deep shadow cavity inside hood */}
        <path d={HOOD_OPENING_DARK} fill={INSIDE} />

        {/* face */}
        <Cel d={FACE} fill={SKIN} shade={SKIN_SHADE} shadeD={FACE_SHADE} sw={0}>
          <rect x={390} y={350} width={300} height={410} fill={`url(#${keyId})`} opacity={key} />
          {/* sculpted nose bridge + nostril */}
          <path d="M 636 530 C 648 552 664 572 670 584 C 668 594 656 598 644 598" fill="none" stroke={SKIN_SHADE} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M 642 544 C 652 558 660 570 664 580" stroke={SKIN_HI} strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.85} />
          <circle cx={650} cy={590} r={2.8} fill={SKIN_DEEP} opacity={0.7} />
          {/* cheekbone & jaw highlights */}
          <Stroke from={[562, 594]} via={[602, 588]} to={[630, 604]} w={4} color={SKIN_HI} opacity={0.75} />
          <Line d="M 480 656 C 508 696 538 716 574 720" w={2.5} color={SKIN_SHADE} opacity={0.85} />
          {/* hood shadow cast across brow & upper face */}
          <path
            d={`M 370 320 L 700 320 L 700 ${shadowLine - 16} C 664 ${shadowLine} 620 ${shadowLine + 8} 562 ${shadowLine} C 504 ${shadowLine - 6} 448 ${shadowLine + 16} 396 ${shadowLine + 44} Z`}
            fill={INSIDE}
            opacity={0.93}
          />
          {/* subtle soft transition edge under the shadow */}
          <path
            d={`M 396 ${shadowLine + 44} C 448 ${shadowLine + 16} 504 ${shadowLine - 6} 562 ${shadowLine} C 620 ${shadowLine + 8} 664 ${shadowLine} 700 ${shadowLine - 16} L 700 ${shadowLine + 4} C 664 ${shadowLine + 20} 620 ${shadowLine + 24} 562 ${shadowLine + 16} C 504 ${shadowLine + 10} 448 ${shadowLine + 32} 396 ${shadowLine + 62} Z`}
            fill="#2c1c26"
            opacity={0.5}
          />
        </Cel>
        <path d={FACE} fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />

        {/* mouth */}
        <JackMouth open={mouth} smirk={rSmirk} viseme={viseme} />

        {/* sharp shadowed anime eyes */}
        <JackEyes glint={rGlint} look={rLook} blink={blink} reveal={rReveal} glowId={glow} />

        {/* flowing asymmetrical silver anime bangs & side locks */}
        <Cel
          d="M 392 528 C 390 432 438 360 536 352 C 620 346 678 394 688 474 C 690 508 684 538 674 562 C 668 522 658 488 642 462 C 646 502 642 536 626 566 C 624 522 614 484 596 456 C 594 504 576 548 548 584 C 556 534 552 486 534 452 C 516 496 492 534 456 560 C 468 514 470 476 462 448 C 444 494 422 536 406 588 C 396 568 392 548 392 528 Z"
          fill={HAIR}
          shade={HAIR_SHADE}
          shadeD="M 386 446 C 470 430 590 432 692 462 L 692 590 L 386 590 Z"
          sw={3.8}
        >
          <path d="M 464 384 C 518 362 586 360 636 382 C 584 378 524 384 476 402 Z" fill="#ffffff" opacity={0.58} />
          <Line d="M 556 376 C 586 402 606 438 612 484" w={2.5} color={HAIR_MID} />
          <Line d="M 498 388 C 516 414 526 446 528 486" w={2.5} color={HAIR_MID} />
        </Cel>

        {/* front hood rim framing the face cleanly */}
        <path d="M 380 526 C 384 416 446 346 544 342 C 626 340 682 406 686 498 C 690 580 668 666 626 724" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d="M 556 345 C 632 350 678 416 682 500 C 686 576 666 658 626 718" fill="none" stroke={LAMP} strokeWidth={3.5} opacity={0.68 * key} strokeLinecap="round" />
        <path d="M 384 522 C 390 426 448 358 534 346" fill="none" stroke={RIM} strokeWidth={3} opacity={0.55 * rim} strokeLinecap="round" />
      </g>

      {/* layered teal scarf + fluttering tail + silver-jade brooch */}
      <g transform={`rotate(${rSway * 10} 610 860)`}>
        <Cel d={SCARF_TAIL} fill={SCARF} shade={SCARF_SHADE} shadeD="M 594 876 C 632 986 640 1094 622 1236 L 680 1236 L 680 870 Z" sw={4.5}>
          <Line d="M 594 920 C 612 996 614 1072 602 1146" w={3} color={SCARF_SHADE} />
        </Cel>
      </g>
      <Cel d={SCARF_BACK} fill={SCARF_MID} shade={SCARF_SHADE} shadeD="M 374 812 C 454 844 570 848 684 804 L 684 896 L 370 896 Z" sw={5}>
        <Line d="M 412 778 C 478 796 566 798 656 778" w={3} color={SCARF_SHADE} />
      </Cel>
      <Cel d={SCARF_WRAP_FRONT} fill={SCARF} shade={SCARF_SHADE} shadeD="M 376 842 C 454 874 568 874 668 824 L 668 910 L 376 910 Z" sw={5}>
        <path d="M 410 818 C 470 838 552 840 634 812 C 562 848 476 848 410 826 Z" fill={SCARF_HI} opacity={0.65} />
        <path d="M 604 804 C 636 794 656 798 660 820 L 640 842 C 630 820 614 812 594 812 Z" fill={LAMP} opacity={0.42 * key} />
      </Cel>
      {/* silver clasp with jade gem */}
      <g transform="translate(462 872)">
        <circle r={24} fill={SILVER} stroke={INK} strokeWidth={4.5} />
        <circle r={17} fill="none" stroke="#7c879c" strokeWidth={2} />
        <circle r={12.5} fill="#258b5e" stroke={INK} strokeWidth={2.5} />
        <circle cx={-4} cy={-4} r={4} fill="#dcffea" />
      </g>

      {/* articulated foreground arm + black tactical glove */}
      {rig && rig.armNear.visible > 0.04 && <JackArm arm={rig.armNear} lift={lift} />}
    </g>
  );
};

// ---------------------------------------------------------------- articulated Jack arm + anatomically oriented glove
// NOTE on limb coordinate convention:
// Shoulder sits at (332, 972). Upper arm & forearm hang along +Y when angles = 0.
// Rotating by `-arm.shoulder` (e.g. -84 deg) aims +Y screen-RIGHT (toward Owner),
// and +X aims UP toward the ceiling!
// Therefore in handPose(), wrist is at (0, 0), fingers ALWAYS extend along +Y,
// and thumb sits on the +X side (top edge when pointing right)!

const JackGlove: React.FC<{ hand: HandShape }> = ({ hand }) => {
  const G = '#1e202b';
  const GS = '#0d0e14';
  const GL = '#3d4156';

  if (hand === 'point') {
    return (
      <g>
        {/* wrist strap */}
        <rect x={-26} y={-10} width={52} height={18} rx={5} fill="#14151e" stroke={INK} strokeWidth={3.5} />
        <rect x={-8} y={-8} width={14} height={14} rx={2} fill={SILVER} stroke={INK} strokeWidth={2} />
        {/* clenched palm */}
        <Cel d="M -26 6 C -30 30 -26 56 -12 66 C 4 72 22 66 26 48 L 28 6 Z" fill={G} shade={GS} shadeD="M -32 32 L 32 32 L 32 76 L -32 76 Z" sw={4.2} />
        {/* curled middle, ring, pinky knuckles */}
        {[-18, -4, 10].map((cx, i) => (
          <Cel key={i} d={`M ${cx - 6} 46 C ${cx - 7} 64 ${cx + 7} 66 ${cx + 7} 48 Z`} fill={G} shade={GS} shadeD={`M ${cx - 8} 54 L ${cx + 8} 54 L ${cx + 8} 70 L ${cx - 8} 70 Z`} sw={3.2} />
        ))}
        {/* extended index finger pointing along +Y (forward toward Owner) */}
        <Cel d="M 8 24 C 10 66 10 104 16 122 C 21 128 29 124 30 112 C 32 82 30 48 27 22 Z" fill={G} shade={GS} shadeD="M 6 60 L 34 60 L 34 130 L 6 130 Z" sw={4}>
          <Line d="M 15 62 L 24 62 M 16 92 L 25 92" w={2} color={GL} />
        </Cel>
        {/* opposing thumb tucked on +X side */}
        <Cel d="M 20 8 C 36 16 42 32 34 48 C 28 56 18 52 16 40 L 16 14 Z" fill={G} shade={GS} shadeD="M 22 26 L 44 26 L 44 58 L 22 58 Z" sw={3.8} />
      </g>
    );
  }

  if (hand === 'open' || hand === 'offer') {
    return (
      <g>
        <rect x={-26} y={-10} width={52} height={18} rx={5} fill="#14151e" stroke={INK} strokeWidth={3.5} />
        <rect x={-8} y={-8} width={14} height={14} rx={2} fill={SILVER} stroke={INK} strokeWidth={2} />
        {/* palm */}
        <Cel d="M -27 6 C -31 30 -28 56 -18 68 C 0 74 20 70 28 54 L 27 6 Z" fill={G} shade={GS} shadeD="M -32 36 L 32 36 L 32 76 L -32 76 Z" sw={4.2} />
        {/* 4 articulated fingers extending along +Y with natural lengths */}
        {[
          { x: -20, len: 92, tilt: -14 },
          { x: -7, len: 108, tilt: -4 },
          { x: 7, len: 112, tilt: 4 },
          { x: 20, len: 102, tilt: 11 },
        ].map((fg, i) => (
          <g key={i} transform={`translate(${fg.x} 60) rotate(${fg.tilt})`}>
            <Cel d={`M -6 -4 L -5 ${fg.len - 60} C -4 ${fg.len - 50} 5 ${fg.len - 50} 6 ${fg.len - 60} L 6 -4 Z`} fill={G} shade={GS} shadeD={`M -7 18 L 7 18 L 7 ${fg.len - 46} L -7 ${fg.len - 46} Z`} sw={3.2}>
              <Line d="M -3 18 L 3 18" w={1.8} color={GL} />
            </Cel>
          </g>
        ))}
        {/* thumb on +X side */}
        <Cel d="M 22 10 C 42 18 52 38 46 56 C 42 64 32 62 28 48 L 22 24 Z" fill={G} shade={GS} shadeD="M 26 28 L 54 28 L 54 66 L 26 66 Z" sw={3.8} />
        <Line d="M -12 34 L 14 34" w={2} color={GL} opacity={0.75} />
      </g>
    );
  }

  // fist / hold / rest
  return (
    <g>
      <rect x={-26} y={-10} width={52} height={18} rx={5} fill="#14151e" stroke={INK} strokeWidth={3.5} />
      <rect x={-8} y={-8} width={14} height={14} rx={2} fill={SILVER} stroke={INK} strokeWidth={2} />
      <Cel d="M -27 6 C -32 28 -28 56 -12 66 C 8 72 26 62 29 44 L 27 6 Z" fill={G} shade={GS} shadeD="M -32 32 L 32 32 L 32 74 L -32 74 Z" sw={4.2}>
        <Line d="M -16 26 L -14 54 M -4 24 L -2 56 M 8 24 L 10 56 M 18 26 L 20 52" w={2.2} color={GL} />
      </Cel>
      <Cel d="M 16 14 C 36 20 40 40 28 52 C 18 56 10 48 12 34 Z" fill={G} shade={GS} shadeD="M 18 28 L 42 28 L 42 58 L 18 58 Z" sw={3.8} />
    </g>
  );
};

const JackArm: React.FC<{ arm: ArmPose; lift: number }> = ({ arm, lift }) => (
  <g opacity={Math.min(1, arm.visible)} transform={`translate(308 ${974 + lift}) rotate(${-arm.shoulder})`}>
    {/* rounded upper cloak sleeve cap so shoulder blends cleanly into mantle */}
    <Cel d="M -38 14 C -42 -22 38 -22 38 14 C 42 74 40 124 34 174 L -30 174 C -36 122 -40 74 -38 14 Z" fill={HOOD} shade={HOOD_SHADE} shadeD="M -46 -22 L -4 -22 L -4 180 L -46 180 Z" sw={5} />
    {/* elbow + tapered forearm cuff */}
    <g transform={`translate(0 168) rotate(${-arm.elbow})`}>
      <Cel d="M -32 -12 C -36 52 -30 112 -24 160 L 26 160 C 32 110 36 48 30 -12 Z" fill={HOOD} shade={HOOD_SHADE} shadeD="M -40 -12 L -2 -12 L -2 166 L -40 166 Z" sw={5} />
      {/* subtle cuff fold */}
      <path d="M -26 150 L 28 150 L 24 162 L -22 162 Z" fill={HOOD_HI} stroke={INK} strokeWidth={3.5} />
      <g transform={`translate(0 166) rotate(${-arm.wrist})`}>
        {arm.prop === 'berry-bag' && (
          <g transform="translate(14 68) rotate(80)">
            <BerryBag s={0.85} />
          </g>
        )}
        <JackGlove hand={arm.hand} />
      </g>
    </g>
  </g>
);

const JackEyes: React.FC<{ glint: number; look: number; blink: number; reveal: number; glowId: string }> = ({ glint, look, blink, reveal, glowId }) => {
  const open = 1 - blink;
  const lx = look * 6;
  // Properly spaced 3/4 eyes (no cross-eyed drift)
  const eyes: [number, number, number][] = [
    [594, 496, 1],
    [492, 500, 0.86],
  ];
  return (
    <g>
      {eyes.map(([cx, cy, s], i) => (
        <g key={i} transform={`translate(${cx} ${cy}) scale(${s} ${s * Math.max(0.08, open)})`}>
          <ellipse rx={64} ry={34} fill={`url(#${glowId})`} opacity={0.5 * glint} />
          {/* sharp anime eye shape */}
          <path d="M -34 4 C -18 -13 18 -15 36 -4 C 22 9 -14 11 -34 4 Z" fill={reveal > 0.45 ? '#eaf4ec' : '#101d16'} opacity={0.95} />
          <ellipse cx={2 + lx} cy={-1} rx={10} ry={10.5} fill={JADE} opacity={Math.min(1, 0.65 + glint * 0.35)} />
          <ellipse cx={2 + lx} cy={-1} rx={4.2} ry={6.2} fill="#06140c" />
          <circle cx={-3 + lx} cy={-5} r={3.2} fill="#ffffff" opacity={Math.min(1, glint)} />
          {/* sharp upper eyelid line */}
          <path d="M -38 2 C -18 -17 18 -19 39 -6 L 45 -11" fill="none" stroke="#040408" strokeWidth={5.2} strokeLinecap="round" />
          <path d="M -24 9 C -4 11 16 9 30 3" fill="none" stroke="#0a120e" strokeWidth={2.2} strokeLinecap="round" opacity={0.75} />
        </g>
      ))}
    </g>
  );
};

const JackMouth: React.FC<{ open: number; smirk: number; viseme?: Viseme }> = ({ open, smirk, viseme }) => {
  const sm = smirk * 8;
  const v: Viseme = viseme ?? (open < 0.05 ? 'closed' : open < 0.4 ? 'ae' : 'wide');
  // Positioned anatomically between nose (~595) and chin (~736) -> y ~ 658
  if (v === 'closed' || open < 0.04) {
    return (
      <g>
        <path d={`M 556 660 C 578 ${664 - sm * 0.3} 602 ${661 - sm} 618 ${653 - sm}`} fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
        <path d="M 572 678 C 584 681 596 681 605 677" fill="none" stroke={SKIN_SHADE} strokeWidth={2.5} strokeLinecap="round" />
      </g>
    );
  }
  if (v === 'mbp') {
    return (
      <g>
        <path d={`M 555 660 C 578 ${663 - sm * 0.3} 602 ${660 - sm} 618 ${654 - sm}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M 572 674 C 584 677 596 677 605 674" fill="none" stroke={SKIN_SHADE} strokeWidth={2.2} strokeLinecap="round" />
      </g>
    );
  }
  if (v === 'fv') {
    const h = 4 + open * 6;
    return (
      <g>
        <path d={`M 556 659 C 578 656 602 ${655 - sm} 617 ${656 - sm} C 609 ${660 + h} 576 ${663 + h} 556 659 Z`} fill="#3a1218" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M 560 659 C 578 656 600 655 612 657 L 610 662 C 594 661 576 662 562 664 Z" fill="#f4eee2" />
      </g>
    );
  }
  if (v === 'o') {
    // Sleek anime oval/diamond mouth rather than a round hole
    const rx = 12 + open * 4;
    const ry = 6 + open * 8;
    return (
      <g>
        <path d={`M ${586 - rx} ${661 - sm * 0.3} Q 586 ${661 - ry - sm * 0.3} ${586 + rx} ${661 - sm * 0.3} Q 586 ${661 + ry - sm * 0.3} ${586 - rx} ${661 - sm * 0.3} Z`} fill="#3a1218" stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
        <ellipse cx={586} cy={661 - sm * 0.3 + ry * 0.35} rx={rx * 0.48} ry={ry * 0.28} fill="#b0545a" opacity={0.8} />
      </g>
    );
  }
  const h = v === 'wide' ? 8 + open * 16 : 5 + open * 11;
  return (
    <g>
      <path d={`M 554 660 C 576 654 604 ${652 - sm} 619 ${654 - sm} C 610 ${662 + h} 576 ${667 + h} 554 660 Z`} fill="#3a1218" stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
      <path d={`M 566 ${661 + h * 0.68} C 580 ${657 + h * 0.48} 598 ${655 + h * 0.48} 608 ${659 + h * 0.58}`} fill="#b0545a" opacity={0.8} />
      {open > 0.25 && <path d="M 560 660 C 580 656 602 655 614 657 L 612 662 C 596 661 578 662 562 665 Z" fill="#f4eee2" />}
    </g>
  );
};

/**
 * Jack's black-gloved right hand from above-side, placing/releasing a sword on the counter.
 * Natural 3/4 hand: sleeve & wrist cuff enter from upper-right, opposing thumb on the left/near side,
 * four tapered fingers of distinct lengths curling over the scabbard (straightening as `open` 0..1).
 */
export const GlovedGrip: React.FC<{ open?: number; key?: number }> = (props) => {
  if (useCharacterArt() === 'sheet') {
    const open = props.open ?? 0;
    return (
      <g transform={`translate(-28 ${-395 - open * 28}) rotate(${-open * 12} 135 320)`}>
        <image href={staticFile('art/pawn-shop/characters/jack/hand-drop.png')} x={0} y={0} width={276} height={566} preserveAspectRatio="xMidYMid meet" />
      </g>
    );
  }
  return <GlovedGripCode {...props} />;
};

const GlovedGripCode: React.FC<{ open?: number; key?: number }> = ({ open = 0, key = 1 }) => {
  const G = '#1d1e28';
  const GS = '#0d0e14';
  const GL = '#3f4358';
  const fingers = [
    { x: 34, w: 34, h: 52, rot: -6 }, // index
    { x: 70, w: 34, h: 58, rot: -2 }, // middle
    { x: 106, w: 32, h: 52, rot: 3 }, // ring
    { x: 139, w: 28, h: 42, rot: 8 }, // pinky
  ];
  return (
    <g>
      {/* cloak sleeve entering naturally from upper-right */}
      <Cel d="M 138 22 C 194 -18 268 -66 368 -110 L 408 -20 C 318 26 244 62 186 84 C 164 64 148 44 138 22 Z" fill={HOOD} shade={HOOD_SHADE} shadeD="M 164 66 L 410 -40 L 410 80 L 170 110 Z" sw={5}>
        <path d="M 164 12 C 218 -24 282 -62 356 -96" stroke={LAMP} strokeWidth={4} opacity={0.4 * key} fill="none" strokeLinecap="round" />
      </Cel>
      {/* fitted glove wrist cuff + silver clasp */}
      <Cel d="M 122 30 C 146 18 172 24 186 48 C 194 64 190 86 176 96 L 142 104 C 122 86 114 54 122 30 Z" fill="#14151e" shade="#09090e" shadeD="M 126 70 L 194 64 L 194 110 L 126 110 Z" sw={4} />
      <rect x={152} y={48} width={16} height={18} rx={3} fill={SILVER} stroke={INK} strokeWidth={2.5} transform="rotate(-18 160 57)" />

      {/* sculpted back of hand / metacarpals */}
      <Cel
        d="M 16 66 C 28 30 82 14 142 26 C 174 34 190 58 184 88 C 174 110 144 120 100 120 C 56 120 26 110 16 92 C 12 84 12 74 16 66 Z"
        fill={G}
        shade={GS}
        shadeD="M 10 86 C 68 106 138 106 188 82 L 188 134 L 10 134 Z"
        sw={4.5}
      >
        <path d="M 40 36 C 84 22 132 24 162 42 C 132 34 86 34 48 48 Z" fill={LAMP} opacity={0.42 * key} />
        <Line d="M 56 54 C 86 46 124 48 152 60" w={2.5} color={GL} />
        <Line d="M 44 74 C 78 68 118 70 148 80" w={2.2} color={GL} opacity={0.75} />
      </Cel>

      {/* opposing thumb wrapping from the near-left side */}
      <g transform={`translate(24 72) rotate(${18 - open * 28})`}>
        <Cel
          d="M 6 -12 C -20 -6 -44 12 -52 30 C -56 42 -48 52 -34 50 C -18 46 2 32 16 14 Z"
          fill={G}
          shade={GS}
          shadeD="M -56 26 L 18 12 L 18 56 L -56 56 Z"
          sw={4}
        >
          <Line d="M -26 20 C -18 24 -12 30 -10 36" w={2} color={GL} />
        </Cel>
      </g>

      {/* four tapered fingers wrapping over the scabbard, opening smoothly on release */}
      {fingers.map((fg, i) => {
        const len = fg.h - open * 18;
        const spread = fg.rot + (i - 1.5) * open * 8;
        return (
          <g key={i} transform={`translate(${fg.x} 108) rotate(${spread - open * 30})`}>
            <Cel
              d={`M ${-fg.w * 0.46} -8 L ${fg.w * 0.46} -8 L ${fg.w * 0.4} ${len - 10} C ${fg.w * 0.36} ${len + 6} ${-fg.w * 0.36} ${len + 6} ${-fg.w * 0.4} ${len - 10} Z`}
              fill={G}
              shade={GS}
              shadeD={`M 0 -10 L ${fg.w * 0.55} -10 L ${fg.w * 0.55} ${len + 10} L 0 ${len + 10} Z`}
              sw={3.8}
            >
              <Line d={`M ${-fg.w * 0.28} ${len * 0.42} L ${fg.w * 0.24} ${len * 0.42}`} w={2} color={GL} />
              <Line d={`M ${-fg.w * 0.22} ${len * 0.72} L ${fg.w * 0.2} ${len * 0.72}`} w={1.8} color={GL} opacity={0.75} />
            </Cel>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- Jack seen from behind (wide shots, the door)

/**
 * Jack full length from behind, walking away or standing (feet at (0,0), ~640 tall).
 * `walk` = walk cycle phase in cycles (0..n), `turn` 0..1 = turns his head to look back over his right shoulder.
 */
export const JackBack: React.FC<{ walk?: number; moving?: boolean; turn?: number; item?: React.ReactNode; key?: number; rim?: number; silhouette?: boolean }> = (props) => {
  if (useCharacterArt() === 'sheet') {
    const { walk = 0, moving = false, turn = 0, item, silhouette = false } = props;
    const ph = walk * Math.PI * 2;
    const bob = moving ? Math.abs(Math.sin(ph)) * -10 : 0;
    const sway = moving ? Math.sin(ph) * 2.5 : 0;
    const turned = turn > 0.25;
    return (
      <g transform={`translate(0 ${bob}) rotate(${sway} 0 -300)`}>
        <g style={silhouette ? { filter: 'brightness(0)' } : undefined}>
          <image
            href={staticFile(turned ? 'art/pawn-shop/characters/jack/back-turn.png' : 'art/pawn-shop/characters/jack/back-full.png')}
            x={turned ? -140 : -128}
            y={turned ? -642 : -636}
            width={turned ? 276 : 256}
            height={turned ? 642 : 636}
            preserveAspectRatio="xMidYMax meet"
          />
        </g>
        {item && <g transform={`translate(${turned ? 64 : 92} -252)`}>{item}</g>}
      </g>
    );
  }
  return <JackBackCode {...props} />;
};

const JackBackCode: React.FC<{ walk?: number; moving?: boolean; turn?: number; item?: React.ReactNode; key?: number; rim?: number; silhouette?: boolean }> = ({
  walk = 0,
  moving = false,
  turn = 0,
  item,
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
      {/* tailored boots */}
      <g transform={`translate(-36 ${Math.min(0, -Math.abs(legL) * 0.2)})`}>
        <path d={`M -26 ${-96 + legL * 0.2} L 20 ${-96 + legL * 0.2} L 24 -10 C 24 4 -30 4 -34 -8 L -28 -52 Z`} fill="#121218" stroke={silhouette ? 'none' : INK} strokeWidth={4} />
      </g>
      <g transform={`translate(36 ${Math.min(0, -Math.abs(legR) * 0.2)})`}>
        <path d={`M -20 ${-96 + legR * 0.2} L 26 ${-96 + legR * 0.2} L 34 -8 C 30 4 -24 4 -24 -10 L -22 -52 Z`} fill="#121218" stroke={silhouette ? 'none' : INK} strokeWidth={4} />
      </g>

      {/* flowing cloak with shoulder flare & pleated hem */}
      <Cel
        d={`M -84 -468 C -120 -390 -138 -250 -146 -130 C -150 -96 ${-154 + sway * 4} -76 ${-134 + sway * 6} -56 C -64 -76 64 -76 ${142 + sway * 6} -60 C 144 -120 124 -290 88 -468 C 46 -500 -42 -500 -84 -468 Z`}
        fill={C}
        shade={CS}
        shadeD="M 16 -500 C 82 -396 122 -256 154 -56 L 206 -56 L 206 -500 Z"
        sw={silhouette ? 0 : 5}
      >
        {!silhouette && (
          <>
            <Line d={`M -48 -384 C -58 -280 ${-68 + sway * 3} -180 ${-76 + sway * 5} -68`} w={3.5} color="#0b0c12" />
            <Line d={`M 0 -410 C 0 -290 ${sway * 3} -180 ${sway * 5} -72`} w={3} color="#0b0c12" opacity={0.7} />
            <Line d={`M 42 -384 C 52 -280 ${62 + sway * 3} -180 ${70 + sway * 5} -70`} w={3.5} color="#0b0c12" />
            <path d="M -84 -468 C -120 -390 -138 -250 -146 -130 L -130 -130 C -122 -250 -104 -390 -72 -464 Z" fill={RIM} opacity={0.55 * rim} />
          </>
        )}
      </Cel>

      {/* shoulder mantle from behind */}
      {!silhouette && (
        <Cel d="M -98 -466 C -54 -490 54 -490 100 -466 C 116 -434 122 -406 116 -384 C 60 -366 -60 -366 -116 -384 C -122 -406 -116 -434 -98 -466 Z" fill={HOOD_MID} shade={HOOD_SHADE} shadeD="M 10 -494 L 130 -494 L 130 -366 L 10 -366 Z" sw={4}>
          <path d="M -98 -466 C -112 -434 -116 -408 -112 -386 L -98 -382 C -104 -404 -100 -432 -86 -462 Z" fill={RIM} opacity={0.45 * rim} />
        </Cel>
      )}

      {/* right arm, gloved hand with fingers, and carried item */}
      <g transform={`translate(96 -324) rotate(${moving ? -Math.sin(ph) * 8 : 0})`}>
        <path d="M -18 -124 C 6 -78 20 -26 22 30 L -10 38 C -18 -14 -28 -64 -38 -106 Z" fill={C} stroke={silhouette ? 'none' : INK} strokeWidth={4} />
        {/* gloved hand */}
        <path d="M -8 30 L 20 26 L 22 48 C 20 62 4 68 -6 60 C -12 52 -12 40 -8 30 Z" fill="#181922" stroke={silhouette ? 'none' : INK} strokeWidth={3.2} />
        {item && <g transform="translate(8 46)">{item}</g>}
      </g>

      {/* hood from behind, turning smoothly to show 3/4 profile, silver hair & jade glint */}
      <g transform={`translate(${turn * 10} 0)`}>
        <Cel d="M -78 -470 C -92 -544 -58 -616 0 -622 C 60 -618 94 -548 80 -468 C 48 -486 -48 -486 -78 -470 Z" fill={C} shade={CS} shadeD="M 10 -626 C 62 -604 98 -542 84 -460 L 122 -460 L 122 -626 Z" sw={silhouette ? 0 : 5}>
          {!silhouette && (
            <>
              <Line d="M -26 -586 C -10 -548 -6 -510 -12 -478" w={3} color="#0b0c12" opacity={0.65} />
              <path d="M -78 -470 C -92 -544 -58 -616 0 -622 L -6 -606 C -54 -598 -82 -544 -68 -476 Z" fill={RIM} opacity={0.6 * rim} />
            </>
          )}
        </Cel>
        {turn > 0.02 && (
          <g opacity={Math.min(1, turn * 1.6)}>
            {/* turned jawline, silver hair lock, and sharp jade eye glint */}
            <path d={`M ${46 + turn * 16} -574 C ${68 + turn * 28} -556 ${78 + turn * 30} -526 ${68 + turn * 26} -496 L ${52 + turn * 16} -486 L ${42 + turn * 12} -510 Z`} fill={SKIN_SHADE} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <path d={`M ${44 + turn * 16} -582 C ${62 + turn * 24} -578 ${72 + turn * 26} -562 ${70 + turn * 26} -542 L ${54 + turn * 18} -556 Z`} fill={HAIR_MID} stroke={INK} strokeWidth={2.5} />
            <ellipse cx={62 + turn * 24} cy={-550} rx={8} ry={3.8} fill={JADE} />
            <ellipse cx={62 + turn * 24} cy={-550} rx={22} ry={10} fill={JADE} opacity={0.3} />
          </g>
        )}
      </g>
    </g>
  );
};

export { SKIN, SKIN_SHADE };
