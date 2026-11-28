import React from 'react';
import { Cel, INK, LAMP, Line, RIM, Stroke, useUid } from './paint';

// ============================================================================
// THE OWNER: an old appraiser. Bald crown, white hair swept back, heavy white brows, a big drooping white
// moustache and a pointed beard, a brass jeweller's loupe in his right eye, white appraisal gloves,
// a burgundy waistcoat with a gold watch chain under a long dark coat.
// Bust, three-quarter view facing screen-left (towards Jack). Local frame: 1000 x 1400, the head
// about 330 x 460 around (510, 470). Place it with <g transform>.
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
  /** 0..1 shoulders rise (breathing, polishing) */
  shoulder?: number;
  /** strength of the warm key light 0..1.5 and the cold rim 0..1.5 */
  key?: number;
  rim?: number;
};

const SKIN = '#e9b48a';
const SKIN_SHADE = '#b97a5e';
const SKIN_DEEP = '#8e5547';
const SKIN_HI = '#ffd9b4';
const HAIR = '#f1ede6';
const HAIR_SHADE = '#a9a3bb';
const HAIR_DEEP = '#7b7593';
const SHIRT = '#efe7da';
const SHIRT_SHADE = '#a99e9a';
const VEST = '#6e1f2a';
const VEST_SHADE = '#3e0f19';
const COAT = '#2b2130';
const COAT_SHADE = '#151018';
const BRASS = '#d9a648';
const BRASS_DARK = '#7a5420';
const IRIS = '#d79a2b';

// ---------------------------------------------------------------- the head, piece by piece

const FACE =
  'M 398 322 C 432 236 560 196 642 246 C 694 280 714 356 704 438 C 698 500 684 540 654 566 C 632 604 600 642 544 668 C 502 688 446 694 414 678 C 388 664 374 626 368 590 L 356 556 C 342 552 324 542 318 530 C 320 516 342 494 368 458 C 374 440 366 424 372 404 C 377 380 384 350 398 322 Z';
/** the cel shadow on the face: the far cheek, the back of the skull, under the jaw */
const FACE_SHADE =
  'M 548 214 C 590 290 566 352 586 420 C 600 470 560 520 572 560 C 580 600 560 650 500 700 L 780 720 L 780 190 Z M 366 600 C 420 640 480 652 560 632 L 560 720 L 330 720 Z M 404 398 C 450 384 520 380 600 396 L 600 430 C 540 418 470 420 404 430 Z';
const FACE_DEEP = 'M 640 250 C 690 330 690 440 672 520 C 664 560 650 590 630 610 L 800 640 L 800 220 Z';

const EAR = 'M 618 438 C 636 410 672 412 682 444 C 692 478 680 520 656 538 C 640 548 626 540 622 526';

const SIDE_HAIR =
  'M 586 330 C 628 296 690 292 742 330 L 796 340 L 752 366 L 812 398 L 752 412 L 800 458 L 742 462 L 772 520 L 712 506 L 728 556 L 676 530 C 670 480 652 430 612 388 C 600 372 592 352 586 330 Z';
const SIDE_HAIR_SHADE = 'M 640 420 C 680 440 720 470 760 520 L 700 600 L 620 560 Z M 700 300 C 740 330 770 360 820 380 L 820 300 Z';

const BEARD =
  'M 662 526 C 664 590 628 650 566 690 C 530 716 496 744 462 800 L 456 750 L 418 790 L 424 724 C 398 712 380 686 372 650 C 398 666 440 676 486 668 C 546 656 600 610 630 540 Z';
const BEARD_SHADE = 'M 640 560 C 630 620 590 680 520 730 L 470 820 L 700 820 L 700 540 Z';

const MOUSTACHE =
  'M 356 548 C 330 562 302 594 284 650 C 300 632 324 616 348 610 C 366 604 384 603 400 606 C 438 604 474 618 504 648 C 522 664 536 682 546 704 C 552 660 534 604 494 578 C 454 552 404 544 356 548 Z';
const MOUSTACHE_SHADE = 'M 300 640 C 330 620 380 612 430 618 C 480 626 520 660 546 704 L 560 720 L 280 720 Z';

// ---------------------------------------------------------------- the body

const COAT_D =
  'M 90 1400 C 104 1170 170 1010 300 930 C 360 895 420 872 468 846 L 650 836 C 720 860 800 900 860 960 C 940 1050 972 1200 980 1400 Z';
const COAT_SHADE_D = 'M 640 836 C 760 900 900 1000 940 1180 L 990 1400 L 700 1400 C 720 1200 700 1000 640 836 Z M 90 1400 C 110 1250 150 1120 220 1040 C 210 1150 220 1300 250 1400 Z';
const VEST_D = 'M 330 1400 C 330 1200 350 1020 420 880 L 520 940 L 610 870 C 660 1000 690 1200 700 1400 Z';
const VEST_SHADE_D = 'M 560 930 C 620 1050 650 1220 660 1400 L 720 1400 L 700 900 Z';
const SHIRT_D = 'M 430 840 L 520 960 L 616 846 C 600 790 580 760 560 740 L 470 760 C 450 790 438 815 430 840 Z';
const COLLAR_L = 'M 470 752 L 432 850 L 510 900 L 518 800 Z';
const COLLAR_R = 'M 566 740 L 612 846 L 540 890 L 528 790 Z';
const NECK = 'M 440 640 C 452 700 458 744 462 796 L 590 796 C 600 740 624 690 660 590 Z';
const NECK_SHADE = 'M 440 640 C 500 710 580 730 660 590 L 660 800 L 440 800 Z';
const LAPEL_L = 'M 300 930 C 360 895 420 872 468 846 L 430 860 C 400 960 370 1100 350 1250 L 300 1100 C 330 1040 340 980 300 930 Z';
const LAPEL_R = 'M 650 836 C 700 860 740 880 780 910 C 730 960 710 1060 700 1180 C 680 1060 660 950 620 870 Z';

export const Owner: React.FC<OwnerFace & { style?: React.CSSProperties }> = ({
  look = [-0.4, 0],
  blink = 0,
  brow = 0,
  mouth = 0,
  shock = 0,
  narrow = 0,
  reflect = 0,
  sweat = 0,
  tilt = 0,
  nod = 0,
  shoulder = 0,
  key = 1,
  rim = 1,
}) => {
  const lensId = useUid('lens');
  const brassId = useUid('brass');
  const rimId = useUid('rimg');
  const reflId = useUid('refl');
  const faceClip = useUid('faceclip');
  const keyId = useUid('keyg');

  const headY = nod * 18;
  const lift = -shoulder * 14;
  return (
    <g>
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
          <stop offset="0%" stopColor={LAMP} stopOpacity={0.55} />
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
        <Cel d={COAT_D} fill={COAT} shade={COAT_SHADE} shadeD={COAT_SHADE_D} sw={6}>
          {/* coat folds */}
          <Line d="M 230 1080 C 250 1200 250 1300 240 1400" w={4} color="#0b080c" />
          <Line d="M 820 1000 C 860 1120 880 1260 870 1400" w={4} color="#0b080c" />
          <path d="M 90 1400 C 104 1170 170 1010 300 930 L 320 945 C 210 1030 150 1180 140 1400 Z" fill="#4a3a52" opacity={0.6 * key} />
        </Cel>
        <Cel d={VEST_D} fill={VEST} shade={VEST_SHADE} shadeD={VEST_SHADE_D} sw={5}>
          <path d="M 350 1400 C 352 1220 370 1060 430 900 L 452 914 C 400 1060 384 1240 384 1400 Z" fill="#9c3442" opacity={0.7 * key} />
        </Cel>
        {/* buttons + watch chain */}
        {[1010, 1110, 1210, 1310].map((y, i) => (
          <g key={y}>
            <circle cx={520 + i * 6} cy={y} r={13} fill={`url(#${brassId})`} stroke={INK} strokeWidth={3} />
            <circle cx={516 + i * 6} cy={y - 4} r={3.5} fill="#fff6d8" />
          </g>
        ))}
        <path d="M 526 1110 C 470 1170 420 1180 380 1160" fill="none" stroke={BRASS} strokeWidth={5} strokeDasharray="7 5" />
        <path d="M 526 1110 C 470 1170 420 1180 380 1160" fill="none" stroke="#fff3c4" strokeWidth={2} strokeDasharray="3 9" opacity={0.8} />
        <Cel d={SHIRT_D} fill={SHIRT} shade={SHIRT_SHADE} shadeD="M 540 760 L 620 850 L 520 960 Z" sw={5} />
        <Cel d={LAPEL_L} fill="#3a2d40" shade={COAT_SHADE} shadeD="M 330 1000 L 350 1250 L 300 1100 Z" sw={5} />
        <Cel d={LAPEL_R} fill="#3a2d40" shade={COAT_SHADE} shadeD="M 650 836 C 700 860 740 880 780 910 L 700 1180 Z" sw={5} />
        {/* cravat */}
        <Cel d="M 482 842 C 500 830 540 828 560 840 L 548 870 L 524 862 L 496 872 Z" fill="#1d2a3a" shade="#0d141e" shadeD="M 524 830 L 560 840 L 548 870 Z" sw={4} />
        <Cel d="M 506 866 L 540 866 L 552 960 L 524 990 L 494 958 Z" fill="#22344a" shade="#0d141e" shadeD="M 524 866 L 552 960 L 524 990 Z" sw={4} />
        <circle cx={523} cy={880} r={9} fill={IRIS} stroke={INK} strokeWidth={3} />
      </g>

      {/* ---------------- neck + head (tilt around the neck) */}
      <g transform={`rotate(${tilt} 540 760) translate(0 ${headY + lift * 0.6})`}>
        <Cel d={NECK} fill={SKIN} shade={SKIN_SHADE} shadeD={NECK_SHADE} sw={5} />
        <Cel d={COLLAR_L} fill={SHIRT} shade={SHIRT_SHADE} shadeD="M 470 752 L 518 800 L 510 900 Z" sw={4} />
        <Cel d={COLLAR_R} fill={SHIRT} shade={SHIRT_SHADE} shadeD="M 566 740 L 612 846 L 560 880 Z" sw={4} />

        {/* hair at the back of the head (behind the ear) */}
        <path d="M 640 260 C 720 280 770 340 790 420 C 800 480 780 540 740 590 C 720 560 700 520 690 470 C 690 400 670 320 640 260 Z" fill={HAIR_SHADE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* the tied tail falling behind */}
        <Cel d="M 736 470 C 800 510 838 590 832 690 C 828 760 806 820 770 870 L 776 810 L 744 846 C 760 770 752 690 716 620 Z" fill={HAIR} shade={HAIR_SHADE} shadeD="M 700 600 C 760 640 790 720 790 860 L 900 860 L 900 500 Z" sw={5}>
          <Line d="M 760 520 C 790 580 800 660 790 760" w={3} color={HAIR_SHADE} />
        </Cel>
        <path d="M 728 500 C 744 494 760 500 768 512 L 756 540 C 746 530 734 528 722 530 Z" fill="#6e1f2a" stroke={INK} strokeWidth={4} />

        {/* face */}
        <Cel d={FACE} fill={SKIN} shade={SKIN_SHADE} shadeD={FACE_SHADE} sw={0}>
          <path d={FACE_DEEP} fill={SKIN_DEEP} opacity={0.55} />
          {/* warm key from the lamp, upper-left */}
          <rect x={300} y={200} width={420} height={500} fill={`url(#${keyId})`} opacity={key} />
          {/* bald crown shine */}
          <path d="M 430 262 C 470 236 530 226 580 236 C 540 240 490 252 450 278 Z" fill={SKIN_HI} opacity={0.95} />
          <path d="M 470 300 C 500 290 520 288 545 290" stroke="#fff3df" strokeWidth={5} strokeLinecap="round" opacity={0.6} fill="none" />
          {/* nose shading + tip light */}
          <path d="M 368 458 C 360 480 344 500 330 520 L 352 536 C 360 520 372 500 380 470 Z" fill={SKIN_SHADE} opacity={0.75} />
          <path d="M 324 524 C 330 516 338 512 346 512" stroke={SKIN_HI} strokeWidth={4} strokeLinecap="round" fill="none" />
          {/* eye sockets */}
          <path d="M 412 432 C 440 418 500 414 538 430 C 520 446 470 452 430 450 Z" fill={SKIN_SHADE} opacity={0.7} />
          {/* cheek wrinkle and the fold from the nose to the moustache */}
          <Line d="M 420 504 C 412 520 404 540 400 556" w={3.5} color={SKIN_DEEP} />
          <Line d="M 520 500 C 536 520 548 540 552 566" w={3} color={SKIN_DEEP} opacity={0.6} />
          {/* forehead lines */}
          <Line d="M 410 352 C 440 340 480 336 520 340" w={3} color={SKIN_DEEP} opacity={0.55} />
          <Line d="M 404 376 C 436 366 470 362 500 364" w={3} color={SKIN_DEEP} opacity={0.5} />
          {/* an old scar through the far brow */}
          <Line d="M 360 380 L 410 468" w={4} color="#9a4a46" />
          <Line d="M 366 392 L 374 386 M 380 418 L 390 412 M 394 444 L 404 438" w={3} color="#9a4a46" />
          {/* cold rim on the back edge */}
          <rect x={300} y={200} width={420} height={520} fill={`url(#${rimId})`} opacity={rim} />
        </Cel>
        <path d={FACE} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />

        {/* ear */}
        <path d={`${EAR} Z`} fill={SKIN_SHADE} />
        <path d={EAR} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <Line d="M 642 450 C 660 452 666 474 656 500" w={3.5} color={SKIN_DEEP} />

        {/* side hair over the temple */}
        <Cel d={SIDE_HAIR} fill={HAIR} shade={HAIR_SHADE} shadeD={SIDE_HAIR_SHADE} sw={5}>
          <Line d="M 610 350 C 660 330 710 334 760 350" w={3} color={HAIR_SHADE} />
          <Line d="M 630 390 C 680 380 720 392 770 420" w={3} color={HAIR_SHADE} />
          <path d={SIDE_HAIR} fill={`url(#${rimId})`} opacity={rim * 0.8} />
        </Cel>

        <Eyes look={look} blink={blink} shock={shock} narrow={narrow} brow={brow} />

        {/* mouth opening (under the moustache) */}
        <MouthShape open={mouth} />

        {/* beard + moustache */}
        <Cel d={BEARD} fill={HAIR} shade={HAIR_SHADE} shadeD={BEARD_SHADE} sw={5}>
          <Line d="M 470 700 C 470 730 462 760 456 790" w={3} color={HAIR_SHADE} />
          <Line d="M 530 690 C 520 720 500 740 486 760" w={3} color={HAIR_SHADE} />
          <Line d="M 600 640 C 590 670 570 690 548 706" w={3} color={HAIR_SHADE} />
        </Cel>
        <g transform={`translate(0 ${mouth * 4})`}>
          <Cel d={MOUSTACHE} fill={HAIR} shade={HAIR_SHADE} shadeD={MOUSTACHE_SHADE} sw={5}>
            <Line d="M 330 590 C 360 576 390 572 420 576" w={3} color={HAIR_SHADE} />
            <Line d="M 420 584 C 460 590 494 612 520 646" w={3} color={HAIR_SHADE} />
            <path d="M 350 560 C 380 552 420 552 460 562 C 420 560 390 562 360 572 Z" fill="#ffffff" opacity={0.9} />
          </Cel>
        </g>

        {/* the loupe in the near eye, with a little chain to the ear */}
        <path d="M 510 470 C 560 500 600 500 628 486" fill="none" stroke={BRASS} strokeWidth={4} strokeDasharray="6 5" />
        <g>
          <circle cx={472} cy={458} r={44} fill={`url(#${lensId})`} />
          <circle cx={472} cy={458} r={44} fill="none" stroke={INK} strokeWidth={17} />
          <circle cx={472} cy={458} r={44} fill="none" stroke={`url(#${brassId})`} strokeWidth={10} />
          <circle cx={472} cy={458} r={51} fill="none" stroke={INK} strokeWidth={3} />
          <path d="M 446 432 C 456 422 470 418 484 420" fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
          <circle cx={494} cy={482} r={4} fill="#ffffff" opacity={0.7} />
          {/* lens glint */}
          <path d="M 434 466 L 450 442" stroke="#ffffff" strokeWidth={3} opacity={0.5} />
        </g>

        {/* the blade's light across the eyes */}
        {reflect > 0 && (
          <g clipPath={`url(#${faceClip})`} style={{ mixBlendMode: 'screen' }}>
            <rect x={280} y={420} width={480} height={74} fill={`url(#${reflId})`} opacity={reflect} />
          </g>
        )}
        {reflect > 0 && <rect x={420} y={444} width={110} height={26} rx={13} fill="#ffffff" opacity={reflect * 0.35} />}

        {/* sweat */}
        {sweat > 0 && (
          <g opacity={sweat} transform={`translate(0 ${sweat * 30})`}>
            <path d="M 588 356 C 600 376 606 392 598 402 C 588 410 574 402 576 388 C 578 376 584 368 588 356 Z" fill="#cdeeff" stroke={INK} strokeWidth={3} />
            <circle cx={584} cy={390} r={3} fill="#ffffff" />
          </g>
        )}
      </g>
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
  // near eye: center (472, 458) inside the loupe; far eye (392, 452), squeezed by the turn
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
        {/* shadow of the upper lid */}
        <path d={`M 420 ${nT - 20} L 530 ${nT - 20} L 530 ${nT + 7} C 494 ${nT + 3} 452 ${nT + 5} 420 ${nT + 9} Z`} fill="#9b5f4a" opacity={0.55} />
      </g>
      {/* thick upper lash line with a flick at the outer corner */}
      <path d={`M 428 ${465} C 440 ${nT - 5} 496 ${nT - 12} 518 ${452 - 6 * open} L 532 ${446 - 6 * open} L 520 ${458 - 5 * open} C 500 ${nT + 2} 448 ${nT + 4} 436 ${466} Z`} fill={INK} />
      <path d={`M 446 ${nB + 1} C 468 ${nB + 4} 494 ${nB + 2} 508 ${nB - 4}`} fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" opacity={0.85} />
      {/* crow's feet */}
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

      {/* heavy white brows, flaring up and out */}
      <g transform={`translate(0 ${-browLift}) rotate(${browAngle} 480 400)`}>
        <path
          d="M 410 424 C 440 396 500 382 560 384 L 618 360 L 586 392 L 640 388 L 590 410 L 628 424 L 566 420 C 520 414 470 420 428 434 Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path d="M 436 420 C 478 404 524 398 572 402" stroke={HAIR_SHADE} strokeWidth={3.5} fill="none" />
        <path d="M 446 426 C 486 414 520 412 560 414" stroke={HAIR_SHADE} strokeWidth={2.5} fill="none" opacity={0.7} />
        <path d="M 350 420 C 362 402 388 394 414 398 L 412 416 C 392 414 372 418 356 428 Z" fill={HAIR} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
    </g>
  );
};

const MouthShape: React.FC<{ open: number }> = ({ open }) => {
  if (open < 0.04) return <Line d="M 372 622 C 400 628 430 628 452 620" w={4} />;
  const h = 6 + open * 30;
  return (
    <g>
      <path d={`M 366 616 C 392 ${612} 432 ${612} 458 616 C 450 ${620 + h} 394 ${622 + h} 366 616 Z`} fill="#3b1016" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M 386 ${618 + h * 0.75} C 404 ${612 + h * 0.6} 424 ${612 + h * 0.6} 440 ${618 + h * 0.75}`} fill="#b54a4e" opacity={0.85} />
      <path d="M 372 617 C 396 621 430 621 452 617 L 450 624 C 428 628 398 628 374 624 Z" fill="#f4eee2" opacity={open > 0.3 ? 0.9 : 0} />
    </g>
  );
};

/** a white appraisal glove (fist, seen from the side), for the macro shots. Local frame 0..200 */
export const GlovedFist: React.FC<{ thumbUp?: number; flip?: boolean }> = ({ thumbUp = 0, flip = false }) => (
  <g transform={flip ? 'scale(-1 1)' : undefined}>
    <Cel d="M 20 40 C 20 10 60 0 110 4 C 160 8 190 30 190 70 C 190 120 160 150 110 150 C 60 150 20 120 20 80 Z" fill="#f4f0e8" shade="#b9b3c4" shadeD="M 20 90 C 60 120 140 130 200 100 L 200 160 L 0 160 Z" sw={5}>
      <Line d="M 60 30 C 62 60 62 100 60 140" w={3} color="#9b94a8" />
      <Line d="M 100 22 C 102 60 102 100 100 146" w={3} color="#9b94a8" />
      <Line d="M 140 28 C 142 60 142 100 140 144" w={3} color="#9b94a8" />
    </Cel>
    <g transform={`rotate(${-thumbUp * 25} 170 40)`}>
      <Cel d="M 150 50 C 160 20 200 0 230 10 C 250 18 248 40 228 50 C 210 58 190 64 172 74 Z" fill="#f4f0e8" shade="#b9b3c4" shadeD="M 170 60 L 240 40 L 240 80 Z" sw={5} />
    </g>
    <Stroke from={[40, 30]} via={[100, 10]} to={[170, 30]} w={6} color="#ffffff" opacity={0.8} />
  </g>
);

/** the owner's hand holding a polishing cloth (rises and falls while he polishes) */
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
 * A white-gloved hand gripping a horizontal scabbard, seen from the side (fingers wrap over it as four bands,
 * the thumb runs along the top towards the guard). Local frame: the scabbard's axis is y = 0, the index finger
 * at x = 0, the hand extends to +x. `thumb` = how far the thumb reaches left (px).
 */
export const GripFist: React.FC<{ thumb?: number; r?: number }> = ({ thumb = 60, r = 58 }) => {
  const G = '#f6f2ea';
  const GS = '#b8b1c6';
  const GD = '#8d86a0';
  return (
    <g>
      {/* back of the hand and the wrist, going down-right, into a dark coat sleeve */}
      <Cel d={`M 10 ${r * 0.6} C 60 ${r * 1.3} 150 ${r * 1.6} 230 ${r * 2.2} L 300 ${r * 3.4} L 120 ${r * 3.6} C 60 ${r * 2.6} 20 ${r * 1.8} -6 ${r * 0.9} Z`} fill={G} shade={GS} shadeD={`M 40 ${r * 1.6} L 320 ${r * 2.4} L 320 ${r * 4} L 0 ${r * 4} Z`} sw={5} />
      <Cel d={`M 200 ${r * 2.6} C 260 ${r * 2.4} 340 ${r * 2.8} 400 ${r * 3.4} L 400 ${r * 5} L 140 ${r * 5} C 140 ${r * 4} 160 ${r * 3.1} 200 ${r * 2.6} Z`} fill="#2b2130" shade="#151018" shadeD={`M 260 ${r * 2.6} L 420 ${r * 3} L 420 ${r * 5} L 300 ${r * 5} Z`} sw={5} />
      {/* four fingers wrapped over the scabbard */}
      {[0, 1, 2, 3].map((i) => {
        const x = i * 40;
        const top = -r - 6 + i * 3;
        const bot = r * 0.9 - i * 2;
        return (
          <g key={i}>
            <Cel d={`M ${x} ${top + 14} C ${x} ${top} ${x + 38} ${top} ${x + 38} ${top + 14} L ${x + 38} ${bot - 12} C ${x + 38} ${bot + 4} ${x} ${bot + 4} ${x} ${bot - 12} Z`} fill={G} shade={GS} shadeD={`M ${x + 22} ${top - 10} L ${x + 50} ${top - 10} L ${x + 50} ${bot + 10} L ${x + 22} ${bot + 10} Z`} sw={4.5}>
              <path d={`M ${x + 4} ${top + 10} C ${x + 10} ${top + 4} ${x + 20} ${top + 4} ${x + 26} ${top + 8}`} stroke="#ffffff" strokeWidth={4} fill="none" strokeLinecap="round" />
            </Cel>
            <Line d={`M ${x + 6} ${-r * 0.15} C ${x + 16} ${-r * 0.1} ${x + 26} ${-r * 0.1} ${x + 34} ${-r * 0.15}`} w={2.5} color={GD} />
            <Line d={`M ${x + 6} ${r * 0.4} C ${x + 16} ${r * 0.45} ${x + 26} ${r * 0.45} ${x + 34} ${r * 0.4}`} w={2.5} color={GD} />
          </g>
        );
      })}
      {/* the thumb along the top of the scabbard, its tip on the guard */}
      <Cel d={`M 30 ${-r - 2} C ${10 - thumb * 0.3} ${-r - 26} ${-thumb + 20} ${-r - 30} ${-thumb} ${-r - 16} C ${-thumb - 12} ${-r - 8} ${-thumb - 8} ${-r + 10} ${-thumb + 8} ${-r + 12} C ${-thumb * 0.4} ${-r + 10} 10 ${-r + 8} 30 ${-r + 4} Z`} fill={G} shade={GS} shadeD={`M ${-thumb - 20} ${-r} L 40 ${-r} L 40 ${-r + 20} L ${-thumb - 20} ${-r + 20} Z`} sw={4.5}>
        <path d={`M ${-thumb + 2} ${-r - 12} C ${-thumb + 10} ${-r - 20} ${-thumb + 22} ${-r - 20} ${-thumb + 28} ${-r - 14}`} stroke="#ffffff" strokeWidth={4} fill="none" strokeLinecap="round" />
      </Cel>
    </g>
  );
};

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
