import React from 'react';
import { useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';

// Fullmetal Alchemist: Edward Elric, Alphonse Elric's suit of armor, a transmutation circle,
// and a plain figure that can lose a leg, an arm or its whole body (Equivalent Exchange).
// Drawn straight onto the frame (no <Stage>), so the red spot colour survives in manga style.
// Each character is drawn in a 600 x 700 box; (x, y) is its centre and `size` its height.

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

const place = (x: number, y: number, size: number, flip = false) => {
  const s = size / 700;
  return `translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(-300 -350)`;
};

const SKIN = '#f3e6d6';
const SKIN_SHADE = '#cdb8a2';
const HAIR = '#f1ead2'; // blond reads as pale in ink
const HAIR_LINE = '#b9ac84';
const STEEL = '#c3c7cd';
const STEEL_DARK = '#8d939c';

export type EdwardProps = {
  x: number;
  y: number;
  size?: number;
  mouth?: 'determined' | 'shout' | 'sad' | 'grin';
  fierce?: number;
  /** 0..1 pops him in */
  scale?: number;
  flip?: boolean;
  opacity?: number;
};

/** Edward Elric: blond hair parted in the middle with one strand sticking up, a braid, golden eyes, a red coat over black. */
export const Edward: React.FC<EdwardProps> = ({ x, y, size = 700, mouth = 'determined', fierce = 0.4, scale = 1, flip = false, opacity = 1 }) => {
  if (scale <= 0.01) return null;
  const tilt = 2 + fierce * 12;
  return (
    <Svg opacity={opacity}>
      <g transform={place(x, y, size * scale, flip)}>
        {/* braid hanging behind his left shoulder */}
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse key={i} cx={414 + i * 6} cy={450 + i * 34} rx={20 - i * 1.5} ry={22} fill={HAIR} stroke={INK} strokeWidth={5} />
        ))}
        {/* red coat over the black jacket */}
        <path d="M 36 720 Q 58 584 196 548 L 404 548 Q 542 584 564 720 Z" fill={MANGA_SPOT} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 208 548 L 300 700 L 392 548 Z" fill={INK} />
        <path d="M 196 548 Q 230 610 214 720 M 404 548 Q 370 610 386 720" fill="none" stroke={INK} strokeWidth={6} />
        {/* neck and the high collar */}
        <rect x={266} y={468} width={68} height={86} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
        <path d="M 236 520 Q 300 506 364 520 L 372 566 Q 300 584 228 566 Z" fill={INK} stroke={INK} strokeWidth={4} />
        {/* ears */}
        <ellipse cx={178} cy={392} rx={17} ry={27} fill={SKIN} stroke={INK} strokeWidth={5} />
        <ellipse cx={422} cy={392} rx={17} ry={27} fill={SKIN} stroke={INK} strokeWidth={5} />
        {/* head */}
        <path d="M 182 330 Q 178 214 300 208 Q 422 214 418 330 Q 418 430 350 480 Q 300 504 250 480 Q 182 430 182 330 Z" fill={SKIN} stroke={INK} strokeWidth={6} />
        {/* hair: crown, middle parting, long side bangs */}
        <path d="M 172 330 Q 160 196 300 182 Q 440 196 428 330 Q 404 250 330 236 L 300 262 L 270 236 Q 196 250 172 330 Z" fill={HAIR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 270 236 Q 226 280 212 360 L 236 300 Z M 330 236 Q 374 280 388 360 L 364 300 Z" fill={HAIR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 178 300 Q 164 380 192 448 L 200 360 Z M 422 300 Q 436 380 408 448 L 400 360 Z" fill={HAIR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 230 214 Q 250 226 262 244 M 370 214 Q 350 226 338 244 M 300 186 L 300 236" fill="none" stroke={HAIR_LINE} strokeWidth={4} strokeLinecap="round" />
        {/* the strand that always sticks up */}
        <path d="M 298 186 Q 280 120 318 92 Q 300 130 312 184 Z" fill={HAIR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* brows */}
        <path d={`M 218 ${336 - tilt * 0.2} L 276 ${338 + tilt}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d={`M 382 ${336 - tilt * 0.2} L 324 ${338 + tilt}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        {/* golden eyes */}
        {[250, 350].map((cx, i) => (
          <g key={cx} transform={`translate(${cx} 378) scale(${i ? -1 : 1} 1)`}>
            <path d="M -36 6 Q -8 -22 36 -6 Q 18 18 -36 6 Z" fill="#ffffff" stroke={INK} strokeWidth={5} />
            <circle cx={2} cy={0} r={14} fill="#e3b64a" stroke={INK} strokeWidth={3} />
            <circle cx={2} cy={0} r={6} fill={INK} />
            <circle cx={-4} cy={-5} r={4} fill="#ffffff" />
            <path d="M -40 4 Q -8 -28 40 -8" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}
        <path d="M 300 408 L 295 426 L 304 428" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        {mouth === 'determined' && <path d="M 278 460 Q 300 452 322 460" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
        {mouth === 'grin' && <path d="M 270 450 Q 300 476 330 450 Z" fill="#ffffff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
        {mouth === 'sad' && <path d="M 280 464 Q 300 452 320 464" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
        {mouth === 'shout' && <path d="M 274 446 Q 300 440 326 446 Q 322 484 300 486 Q 278 484 274 446 Z" fill="#7a1f24" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
      </g>
    </Svg>
  );
};

export type AlphonseArmorProps = {
  x: number;
  y: number;
  size?: number;
  /** 0..1: the glow in the eye holes (his soul) */
  glow?: number;
  /** 0..1: shows the blood seal that binds his soul, glowing at the neck */
  seal?: number;
  scale?: number;
  opacity?: number;
};

/** Alphonse Elric's suit of armor: a spiked helmet with a long plume, a dark face plate with two glowing eyes, spiked pauldrons. */
export const AlphonseArmor: React.FC<AlphonseArmorProps> = ({ x, y, size = 700, glow = 1, seal = 0, scale = 1, opacity = 1 }) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;
  const pulse = 0.75 + 0.25 * Math.sin(frame / 6);
  return (
    <Svg opacity={opacity}>
      <defs>
        <radialGradient id="al-eye">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor={MANGA_SPOT} />
          <stop offset="100%" stopColor={MANGA_SPOT} stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={place(x, y, size * scale)}>
        {/* plume from the top of the helmet, falling behind */}
        <path d="M 300 150 Q 420 120 470 230 Q 500 320 470 430 Q 452 330 420 270 Q 380 200 300 178 Z" fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 330 160 Q 430 170 462 300 M 350 176 Q 420 200 446 330" fill="none" stroke={STEEL_DARK} strokeWidth={4} />
        {/* body: chest plate and gorget */}
        <path d="M 120 720 L 150 560 Q 300 520 450 560 L 480 720 Z" fill={STEEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 300 540 L 300 720" stroke={STEEL_DARK} strokeWidth={6} />
        <path d="M 210 470 Q 300 450 390 470 L 404 560 Q 300 590 196 560 Z" fill={STEEL_DARK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {/* pauldrons with spikes */}
        <path d="M 30 640 Q 30 500 190 488 L 214 600 Q 120 600 30 640 Z" fill={STEEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 570 640 Q 570 500 410 488 L 386 600 Q 480 600 570 640 Z" fill={STEEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 96 512 L 70 440 L 128 500 Z M 504 512 L 530 440 L 472 500 Z" fill={STEEL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* helmet with its spike */}
        <path d="M 286 160 L 300 64 L 314 160 Z" fill={STEEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 186 340 Q 176 168 300 156 Q 424 168 414 340 L 410 440 Q 300 486 190 440 Z" fill={STEEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 300 160 L 300 290" stroke={STEEL_DARK} strokeWidth={6} />
        {/* dark face plate, eye holes and mouth grille */}
        <path d="M 204 292 Q 300 276 396 292 L 392 372 Q 300 360 208 372 Z" fill={INK} />
        {[252, 348].map((cx) => (
          <g key={cx} opacity={c01(glow)}>
            <circle cx={cx} cy={330} r={30 * pulse} fill="url(#al-eye)" />
            <circle cx={cx} cy={330} r={9} fill="#ffffff" />
          </g>
        ))}
        <path d="M 236 372 L 300 470 L 364 372" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {[270, 285, 300, 315, 330].map((gx) => (
          <line key={gx} x1={gx} y1={390 + Math.abs(gx - 300) * 0.8} x2={gx} y2={436 - Math.abs(gx - 300) * 0.9} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        ))}
        {/* the blood seal */}
        {seal > 0.01 && (
          <g transform="translate(300 520)" opacity={c01(seal)}>
            <circle r={60 * pulse + 18} fill={MANGA_SPOT} opacity={0.25} />
            <circle r={48} fill="none" stroke={MANGA_SPOT} strokeWidth={7} />
            <path d="M 0 -40 L 0 40 M -24 -20 L 24 -20 M -30 26 L 30 26" stroke={MANGA_SPOT} strokeWidth={7} strokeLinecap="round" />
          </g>
        )}
      </g>
    </Svg>
  );
};

/** A transmutation circle lying flat-on at (x, y). `t` 0..1 draws it in; `glow` lights it; `red` turns it to a rebound; `crack` breaks it. */
export const TransmutationCircle: React.FC<{ x: number; y: number; r?: number; t?: number; glow?: number; red?: number; crack?: number }> = ({
  x, y, r = 380, t = 1, glow = 0, red = 0, crack = 0,
}) => {
  const frame = useCurrentFrame();
  const draw = c01(t);
  if (draw <= 0) return null;
  const col = red > 0.5 ? MANGA_SPOT : INK;
  const tri = (k: number, rot: number) =>
    Array.from({ length: 3 }, (_, i) => {
      const a = rot + (i / 3) * Math.PI * 2 - Math.PI / 2;
      return `${i ? 'L' : 'M'} ${x + Math.cos(a) * r * k} ${y + Math.sin(a) * r * k}`;
    }).join(' ') + ' Z';
  const len = 2 * Math.PI * r;
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2 + frame / 160;
    return `M ${x + Math.cos(a) * r * 0.86} ${y + Math.sin(a) * r * 0.86} L ${x + Math.cos(a) * r * 0.94} ${y + Math.sin(a) * r * 0.94}`;
  }).join(' ');
  const cracks = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    const m = r * (0.4 + 0.25 * Math.sin(i * 3));
    return `M ${x} ${y} L ${x + Math.cos(a + 0.2) * m} ${y + Math.sin(a + 0.2) * m} L ${x + Math.cos(a) * r * 1.05} ${y + Math.sin(a) * r * 1.05}`;
  }).join(' ');
  return (
    <Svg>
      {glow > 0.01 && <circle cx={x} cy={y} r={r * 1.08} fill={red > 0.5 ? MANGA_SPOT : PAPER} opacity={0.35 * c01(glow) * (0.8 + 0.2 * Math.sin(frame / 4))} />}
      <g fill="none" stroke={col} strokeLinejoin="round">
        <circle cx={x} cy={y} r={r} strokeWidth={12} strokeDasharray={`${len * draw} ${len}`} transform={`rotate(-90 ${x} ${y})`} />
        <circle cx={x} cy={y} r={r * 0.8} strokeWidth={6} opacity={c01(draw * 2 - 0.4)} />
        <path d={tri(0.8, 0)} strokeWidth={7} opacity={c01(draw * 2 - 0.6)} />
        <path d={tri(0.8, Math.PI)} strokeWidth={7} opacity={c01(draw * 2 - 0.8)} />
        <circle cx={x} cy={y} r={r * 0.3} strokeWidth={6} opacity={c01(draw * 2 - 1)} />
        <path d={ticks} strokeWidth={6} opacity={c01(draw * 2 - 1)} />
      </g>
      {crack > 0.01 && <path d={cracks} fill="none" stroke={MANGA_SPOT} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={c01(crack * 2)} strokeDasharray={`${3000 * c01(crack)} 3000`} />}
    </Svg>
  );
};

/**
 * A plain ink figure (300 x 600 box, (x, y) its centre) whose parts can be taken away.
 * Each value is 0..1: at 1 the part is gone, leaving a dashed red outline. `leg` is his left leg, `arm` his right arm
 * (the figure faces us, as Edward does), `body` takes everything.
 */
export const PartsFigure: React.FC<{ x: number; y: number; size?: number; leg?: number; arm?: number; body?: number; name?: string; fill?: string }> = ({
  x, y, size = 600, leg = 0, arm = 0, body = 0, name, fill = INK,
}) => {
  const s = size / 600;
  const part = (d: React.ReactNode, gone: number, key: string) => {
    const g = c01(Math.max(gone, body));
    return (
      <g key={key}>
        <g opacity={1 - g}>{React.cloneElement(d as React.ReactElement, { fill, stroke: PAPER, strokeWidth: 5 })}</g>
        <g opacity={g}>{React.cloneElement(d as React.ReactElement, { fill: 'none', stroke: MANGA_SPOT, strokeWidth: 7, strokeDasharray: '16 12' })}</g>
      </g>
    );
  };
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) scale(${s}) translate(-150 -300)`} strokeLinejoin="round">
        {part(<circle cx={150} cy={78} r={56} />, 0, 'head')}
        {part(<path d="M 104 148 L 196 148 L 212 334 L 88 334 Z" />, 0, 'torso')}
        {part(<path d="M 100 156 L 66 166 L 30 318 L 64 330 L 94 214 Z" />, arm, 'armR')}
        {part(<path d="M 200 156 L 234 166 L 270 318 L 236 330 L 206 214 Z" />, 0, 'armL')}
        {part(<path d="M 92 330 L 148 330 L 140 584 L 98 584 Z" />, 0, 'legR')}
        {part(<path d="M 152 330 L 208 330 L 202 584 L 160 584 Z" />, leg, 'legL')}
        {name && (
          <text x={150} y={650} textAnchor="middle" fontFamily={SFX_FONT} fontSize={56} letterSpacing={2} fill={INK}>
            {name}
          </text>
        )}
      </g>
    </Svg>
  );
};
