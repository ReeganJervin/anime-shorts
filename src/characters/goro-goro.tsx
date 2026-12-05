import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, PAPER } from '../widgets/theme';

// ============================================================================
// ONE PIECE: GORO GORO NO MI (RUMBLE-RUMBLE FRUIT) & ENEL VISUAL LIBRARY
// Lightning Logia transformations, El Thor, Heart Restart, Skypiea Mantra
// radar, Amaru Thunder-God form, and Enel's iconic shocked reaction.
// ============================================================================

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

const place = (x: number, y: number, size: number, box = 700, w = 600, flip = false) => {
  const s = size / box;
  return `translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(${-w / 2} ${-box / 2})`;
};

const BOLT_CYAN = '#5ce6ff';
const BOLT_BLUE = '#1e90ff';
const BOLT_GOLD = '#ffe45e';
const SKIN = '#edd0b8';
const SKIN_SHADE = '#c79e82';
const GOLD = '#f4c430';
const GOLD_DARK = '#b68214';

/** Dynamic branching anime lightning arcs around a point */
export const ElectricBolts: React.FC<{
  x: number;
  y: number;
  radius?: number;
  count?: number;
  color?: string;
  opacity?: number;
}> = ({ x, y, radius = 280, count = 8, color = BOLT_CYAN, opacity = 1 }) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.01) return null;
  const tick = Math.floor(frame / 2);

  return (
    <Svg opacity={opacity}>
      {Array.from({ length: count }, (_, i) => {
        const baseA = (i / count) * Math.PI * 2 + random(`eb-a-${tick}-${i}`) * 0.45;
        const r0 = radius * (0.25 + random(`eb-r0-${tick}-${i}`) * 0.25);
        const r1 = radius * (0.55 + random(`eb-r1-${tick}-${i}`) * 0.2);
        const r2 = radius * (0.85 + random(`eb-r2-${tick}-${i}`) * 0.3);
        const j1 = (random(`eb-j1-${tick}-${i}`) - 0.5) * 0.45;
        const j2 = (random(`eb-j2-${tick}-${i}`) - 0.5) * 0.55;

        const p0 = `${x + Math.cos(baseA) * r0} ${y + Math.sin(baseA) * r0}`;
        const p1 = `${x + Math.cos(baseA + j1) * r1} ${y + Math.sin(baseA + j1) * r1}`;
        const p2 = `${x + Math.cos(baseA - j2) * r2} ${y + Math.sin(baseA - j2) * r2}`;
        const d = `M ${p0} L ${p1} L ${p2}`;

        return (
          <g key={i}>
            <path d={d} fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" opacity={0.35} />
            <path d={d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            <path d={d} fill="none" stroke="#ffffff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
    </Svg>
  );
};

/** Brooding storm clouds at top of screen for thunder/Raigo/El Thor scenes */
export const StormClouds: React.FC<{ top?: number; opacity?: number; pulse?: number }> = ({
  top = 0,
  opacity = 1,
  pulse = 0.5,
}) => (
  <Svg opacity={opacity}>
    <g transform={`translate(0 ${top})`}>
      {[
        [130, 110, 190],
        [340, 85, 220],
        [570, 95, 240],
        [810, 80, 210],
        [980, 120, 180],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#0e1424" stroke="#1d2c4a" strokeWidth={5} />
      ))}
      <ellipse cx={540} cy={140} rx={440} ry={60} fill={BOLT_CYAN} opacity={0.14 + pulse * 0.14} />
    </g>
  </Svg>
);

/** Goro Gura no Mi (Rumble-Rumble Fruit): electric sky-blue Logia fruit with lightning Karakusa swirls */
export const GoroGoroFruit: React.FC<{
  x: number;
  y: number;
  size?: number;
  glow?: number;
  rotate?: number;
  levitate?: boolean;
  scale?: number;
}> = ({ x, y, size = 480, glow = 1, rotate = 0, levitate = true, scale = 1 }) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const floatY = levitate ? Math.sin(frame / 8) * 10 : 0;
  const pulse = Math.sin(frame / 5) * 0.12 + 0.88;
  const s = (size / 440) * scale;

  return (
    <Svg>
      <defs>
        <radialGradient id={`gf-${uid}`} cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#a3f3ff" />
          <stop offset="45%" stopColor="#2eb8ff" />
          <stop offset="100%" stopColor="#0e4f96" />
        </radialGradient>
      </defs>
      <g transform={`translate(${x} ${y + floatY}) rotate(${rotate}) scale(${s})`}>
        {glow > 0.01 && (
          <g opacity={glow}>
            <circle cx={0} cy={20} r={220 * pulse} fill="none" stroke={BOLT_CYAN} strokeWidth={7} strokeDasharray="18 14" opacity={0.7} />
            <circle cx={0} cy={20} r={260 * (1.12 - pulse * 0.14)} fill="none" stroke={BOLT_GOLD} strokeWidth={4} strokeDasharray="24 18" opacity={0.5} />
            <circle cx={0} cy={20} r={190} fill={BOLT_CYAN} opacity={0.2 * pulse} />
          </g>
        )}

        {/* Stem with lightning curl */}
        <path
          d="M -14 -145 C -12 -192 8 -225 46 -226 C 64 -226 70 -204 54 -198 C 36 -192 22 -184 18 -144 Z"
          fill="#2d9d92"
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />

        {/* Pear/melon Devil Fruit body */}
        <path
          d="M -22 -148 C -108 -142 -166 -74 -162 28 C -158 134 -88 188 0 188 C 88 188 158 134 162 28 C 166 -74 108 -142 22 -148 Z"
          fill={`url(#gf-${uid})`}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />

        {/* Specular highlight */}
        <ellipse cx={-62} cy={-48} rx={34} ry={58} transform="rotate(-24 -62 -48)" fill="#ffffff" opacity={0.35} />

        {/* Karakusa Devil Fruit spiral grooves */}
        {[
          'M -92 -42 C -114 -68 -74 -102 -46 -78 C -22 -58 -42 -22 -72 -30',
          'M 56 -82 C 92 -102 122 -64 96 -36 C 72 -12 36 -30 46 -60',
          'M -104 48 C -122 92 -76 132 -38 108 C -8 88 -26 42 -64 52',
          'M 42 54 C 78 36 122 72 98 112 C 74 146 28 122 36 86',
          'M -18 -2 C 16 -26 44 12 18 40 C -6 62 -38 34 -18 -2',
        ].map((d, idx) => (
          <g key={idx}>
            <path d={d} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
            <path d={d} fill="none" stroke="#b9f8ff" strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
          </g>
        ))}

        {/* Crackling surface lightning */}
        <path d="M -98 -12 L -56 -28 L -74 18 L -28 8" fill="none" stroke={BOLT_GOLD} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 38 -36 L 78 -14 L 54 24 L 106 38" fill="none" stroke="#ffffff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Svg>
  );
};

/** God Enel (Skypiea): white bandana, elongated golden-ring earlobes, Tomoe drum halo, sash & Nonosama Bo */
export const Enel: React.FC<{
  x: number;
  y: number;
  size?: number;
  mood?: 'smirk' | 'fierce' | 'shocked';
  pose?: 'stand' | 'strike' | 'amaru';
  logiaShift?: number;
  scale?: number;
  flip?: boolean;
  opacity?: number;
}> = ({
  x,
  y,
  size = 740,
  mood = 'smirk',
  pose = 'stand',
  logiaShift = 0,
  scale = 1,
  flip = false,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const isAmaru = pose === 'amaru';
  const isStrike = pose === 'strike';
  const pulse = Math.sin(frame / 3) * 0.5 + 0.5;

  const skinFill = isAmaru ? '#a8f6ff' : SKIN;
  const skinShade = isAmaru ? '#44c8ff' : SKIN_SHADE;
  const bodyInk = isAmaru ? '#09385e' : INK;

  return (
    <Svg opacity={opacity}>
      <defs>
        <radialGradient id={`amaru-${uid}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0.95} />
          <stop offset="45%" stopColor={BOLT_CYAN} stopOpacity={0.75} />
          <stop offset="100%" stopColor={BOLT_BLUE} stopOpacity={0} />
        </radialGradient>
      </defs>

      <g transform={place(x, y, size * scale, 700, 600, flip)}>
        {/* Amaru lightning god aura */}
        {isAmaru && (
          <g>
            <circle cx={300} cy={340} r={310 + pulse * 26} fill={`url(#amaru-${uid})`} />
            <circle cx={300} cy={330} r={260} fill="none" stroke={BOLT_GOLD} strokeWidth={7} strokeDasharray="24 14" opacity={0.85} />
          </g>
        )}

        {/* Signature Taiko drum ring behind shoulders */}
        <g>
          <path
            d="M 134 380 C 110 190 196 92 300 92 C 404 92 490 190 466 380"
            fill="none"
            stroke={isAmaru ? BOLT_GOLD : INK}
            strokeWidth={14}
            strokeLinecap="round"
          />
          <path
            d="M 134 380 C 110 190 196 92 300 92 C 404 92 490 190 466 380"
            fill="none"
            stroke={isAmaru ? '#ffffff' : '#65738c'}
            strokeWidth={5}
            strokeLinecap="round"
          />
          {[
            [138, 224],
            [208, 124],
            [392, 124],
            [462, 224],
          ].map(([dx, dy], idx) => (
            <g key={idx} transform={`translate(${dx} ${dy})`}>
              <circle r={42} fill={isAmaru ? '#fff1a8' : '#e6cf9c'} stroke={bodyInk} strokeWidth={6} />
              <circle r={32} fill="none" stroke={isAmaru ? BOLT_BLUE : '#9b6e32'} strokeWidth={3} />
              {/* Three-comma Tomoe motif */}
              {[0, 120, 240].map((a) => (
                <g key={a} transform={`rotate(${a}) translate(0 -13)`}>
                  <circle r={5.5} fill={bodyInk} />
                  <path d="M 3 0 Q 10 8 2 13" fill="none" stroke={bodyInk} strokeWidth={3.2} strokeLinecap="round" />
                </g>
              ))}
            </g>
          ))}
        </g>

        {/* Golden Nonosama Bo staff held diagonally */}
        <line x1={96} y1={650} x2={514} y2={245} stroke={INK} strokeWidth={20} strokeLinecap="round" />
        <line x1={96} y1={650} x2={514} y2={245} stroke={GOLD} strokeWidth={11} strokeLinecap="round" />

        {/* Baggy orange/gold trousers & dark blue waist sash */}
        <path d="M 184 532 L 416 532 L 456 700 L 144 700 Z" fill={isAmaru ? '#38b6ff' : '#d67c24'} stroke={bodyInk} strokeWidth={6} />
        <path d="M 192 504 L 408 504 L 420 554 L 180 554 Z" fill="#1b3a70" stroke={bodyInk} strokeWidth={6} />
        <path d="M 272 528 L 328 528 L 318 625 L 282 625 Z" fill="#234d94" stroke={bodyInk} strokeWidth={4} />

        {/* Muscular bare torso (dissolves partly if logiaShift > 0) */}
        <g opacity={1 - c01(logiaShift) * 0.45}>
          <path
            d="M 176 344 C 224 316 376 316 424 344 L 404 510 L 196 510 Z"
            fill={skinFill}
            stroke={bodyInk}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          {/* Pectoral & abs lines */}
          <path d="M 212 396 Q 256 420 294 398 M 306 398 Q 344 420 388 396" fill="none" stroke={skinShade} strokeWidth={4.5} strokeLinecap="round" />
          <path d="M 274 434 L 326 434 M 278 466 L 322 466" fill="none" stroke={skinShade} strokeWidth={4} strokeLinecap="round" />
        </g>

        {/* Logia lightning body dissolution */}
        {logiaShift > 0.05 && (
          <g opacity={c01(logiaShift)}>
            <path
              d="M 164 348 L 122 395 L 172 428 L 118 492 L 220 492 L 238 408 Z"
              fill={BOLT_CYAN}
              stroke="#ffffff"
              strokeWidth={4}
            />
            <path
              d="M 436 348 L 482 390 L 428 430 L 478 495 L 382 495 L 368 410 Z"
              fill={BOLT_GOLD}
              stroke="#ffffff"
              strokeWidth={4}
            />
          </g>
        )}

        {/* Arms (raised in strike/Amaru, relaxed on stand) */}
        {isStrike || isAmaru ? (
          <g>
            <path d="M 184 348 L 106 270 L 138 242 L 210 318 Z" fill={skinFill} stroke={bodyInk} strokeWidth={6} strokeLinejoin="round" />
            <circle cx={116} cy={250} r={34} fill={BOLT_CYAN} opacity={0.8} />
            <circle cx={116} cy={250} r={18} fill="#ffffff" />
            <path d="M 416 348 L 494 270 L 462 242 L 390 318 Z" fill={skinFill} stroke={bodyInk} strokeWidth={6} strokeLinejoin="round" />
            <circle cx={484} cy={250} r={34} fill={BOLT_GOLD} opacity={0.85} />
            <circle cx={484} cy={250} r={18} fill="#ffffff" />
          </g>
        ) : (
          <g>
            <path d="M 182 350 L 146 472 L 184 484 L 210 374 Z" fill={skinFill} stroke={bodyInk} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 418 350 L 454 472 L 416 484 L 390 374 Z" fill={skinFill} stroke={bodyInk} strokeWidth={6} strokeLinejoin="round" />
          </g>
        )}

        {/* Neck */}
        <rect x={274} y={286} width={52} height={60} fill={skinShade} stroke={bodyInk} strokeWidth={5} />

        {/* Signature elongated earlobes + golden hoop earrings */}
        <g>
          <path d="M 218 222 C 194 226 190 278 198 338 C 202 354 220 352 222 336 C 224 294 228 258 228 232 Z" fill={skinFill} stroke={bodyInk} strokeWidth={5} />
          <circle cx={208} cy={352} r={20} fill="none" stroke={GOLD_DARK} strokeWidth={9} />
          <circle cx={208} cy={352} r={20} fill="none" stroke={GOLD} strokeWidth={5} />

          <path d="M 382 222 C 406 226 410 278 402 338 C 398 354 380 352 378 336 C 376 294 372 258 372 232 Z" fill={skinFill} stroke={bodyInk} strokeWidth={5} />
          <circle cx={392} cy={352} r={20} fill="none" stroke={GOLD_DARK} strokeWidth={9} />
          <circle cx={392} cy={352} r={20} fill="none" stroke={GOLD} strokeWidth={5} />
        </g>

        {/* Head */}
        <path
          d="M 224 186 C 226 130 374 130 376 186 C 380 256 348 304 300 314 C 252 304 220 256 224 186 Z"
          fill={skinFill}
          stroke={bodyInk}
          strokeWidth={6}
        />

        {/* White skullcap bandana (or spiked electric Amaru hair) */}
        {isAmaru ? (
          <path
            d="M 220 202 L 192 146 L 244 152 L 260 92 L 300 132 L 340 92 L 356 152 L 408 146 L 380 202 C 350 178 250 178 220 202 Z"
            fill={BOLT_GOLD}
            stroke={bodyInk}
            strokeWidth={5}
            strokeLinejoin="round"
          />
        ) : (
          <g>
            {/* Golden hair strands peeking under bandana */}
            <path d="M 222 192 L 210 220 L 230 206 Z M 378 192 L 390 220 L 370 206 Z" fill={GOLD} stroke={bodyInk} strokeWidth={3.5} />
            {/* White bandana */}
            <path
              d="M 220 192 C 220 124 380 124 380 192 C 344 176 256 176 220 192 Z"
              fill={PAPER}
              stroke={bodyInk}
              strokeWidth={6}
              strokeLinejoin="round"
            />
            <path d="M 238 170 Q 300 156 362 170" fill="none" stroke="#c6cdd9" strokeWidth={4} strokeLinecap="round" />
          </g>
        )}

        {/* Facial Expressions */}
        {mood === 'shocked' ? (
          /* Classic Enel jaw-drop shocked reaction */
          <g>
            {/* Shocked bulging eyes */}
            <ellipse cx={264} cy={220} rx={24} ry={28} fill="#ffffff" stroke={bodyInk} strokeWidth={5} />
            <circle cx={266} cy={222} r={5.5} fill={bodyInk} />
            <ellipse cx={336} cy={220} rx={24} ry={28} fill="#ffffff" stroke={bodyInk} strokeWidth={5} />
            <circle cx={334} cy={222} r={5.5} fill={bodyInk} />
            {/* High curved shocked brows */}
            <path d="M 240 184 Q 264 170 284 186 M 316 186 Q 336 170 360 184" fill="none" stroke={bodyInk} strokeWidth={5} strokeLinecap="round" />
            {/* Huge dropped jaw + tongue */}
            <path d="M 262 256 C 280 248 320 248 338 256 C 344 318 328 364 300 368 C 272 364 256 318 262 256 Z" fill="#4f141e" stroke={bodyInk} strokeWidth={5.5} />
            <path d="M 270 256 L 330 256 L 324 270 L 276 270 Z" fill="#ffffff" />
            <ellipse cx={300} cy={326} rx={20} ry={26} fill="#e06773" />
          </g>
        ) : (
          /* Confident / fierce Enel face */
          <g>
            {/* Fierce angled brows */}
            <path d="M 240 202 L 284 214 M 360 202 L 316 214" fill="none" stroke={bodyInk} strokeWidth={5.5} strokeLinecap="round" />
            {/* Eyes */}
            <path d="M 244 216 Q 266 208 282 220 Q 264 228 244 216 Z" fill={mood === 'fierce' ? BOLT_CYAN : '#ffffff'} stroke={bodyInk} strokeWidth={3.5} />
            <circle cx={265} cy={218} r={5} fill={mood === 'fierce' ? '#ffffff' : bodyInk} />
            <path d="M 356 216 Q 334 208 318 220 Q 336 228 356 216 Z" fill={mood === 'fierce' ? BOLT_CYAN : '#ffffff'} stroke={bodyInk} strokeWidth={3.5} />
            <circle cx={335} cy={218} r={5} fill={mood === 'fierce' ? '#ffffff' : bodyInk} />
            {/* Nose */}
            <path d="M 296 226 L 304 246 L 294 250" fill="none" stroke={skinShade} strokeWidth={4} strokeLinecap="round" />
            {/* Smirk or fierce shout */}
            {mood === 'fierce' ? (
              <path d="M 274 270 Q 300 262 326 270 Q 318 292 282 292 Z" fill="#4f141e" stroke={bodyInk} strokeWidth={4} />
            ) : (
              <path d="M 274 274 Q 304 286 332 266" fill="none" stroke={bodyInk} strokeWidth={5} strokeLinecap="round" />
            )}
          </g>
        )}
      </g>
    </Svg>
  );
};

/** El Thor: massive sky-piercing vertical pillar of cyan & gold lightning */
export const ElThorBeam: React.FC<{ cx?: number; progress?: number; width?: number }> = ({
  cx = 540,
  progress = 1,
  width = 210,
}) => {
  const frame = useCurrentFrame();
  if (progress <= 0.01) return null;
  const h = 1520 * c01(progress);
  const flicker = 0.88 + Math.sin(frame * 1.4) * 0.12;
  const w = width * flicker;

  return (
    <Svg>
      {/* Outer electric glow */}
      <rect x={cx - w * 0.85} y={140} width={w * 1.7} height={h} rx={w * 0.6} fill={BOLT_BLUE} opacity={0.35} />
      <rect x={cx - w * 0.52} y={140} width={w * 1.04} height={h} rx={w * 0.4} fill={BOLT_CYAN} opacity={0.85} />
      <rect x={cx - w * 0.25} y={140} width={w * 0.5} height={h} rx={w * 0.2} fill="#ffffff" />

      {/* Impact shockwave base */}
      {progress > 0.7 && (
        <g transform={`translate(${cx} ${140 + h})`}>
          <ellipse rx={w * 1.5} ry={46} fill={BOLT_CYAN} opacity={0.55} />
          <ellipse rx={w * 0.9} ry={26} fill="#ffffff" opacity={0.85} />
        </g>
      )}
    </Svg>
  );
};

/** Stylized heart-restart monitor showing electricity reviving Enel's heartbeat */
export const HeartRestartMonitor: React.FC<{
  x: number;
  y: number;
  width?: number;
  restart?: number;
}> = ({ x, y, width = 760, restart = 0.5 }) => {
  const frame = useCurrentFrame();
  const h = 230;
  const x0 = x - width / 2;
  const y0 = y - h / 2;
  const pulse = Math.sin(frame / 3) * 0.5 + 0.5;
  const sparked = restart > 0.35;

  return (
    <Svg>
      <rect x={x0} y={y0} width={width} height={h} rx={24} fill="#08111e" stroke={sparked ? BOLT_CYAN : '#ff4d5e'} strokeWidth={5} />
      {/* Subtle grid */}
      {[1, 2, 3].map((row) => (
        <line key={row} x1={x0 + 24} y1={y0 + (h / 4) * row} x2={x0 + width - 24} y2={y0 + (h / 4) * row} stroke="rgba(92, 230, 255, 0.12)" strokeWidth={2} />
      ))}

      {/* Flatline -> Electric spike -> Healthy beat */}
      <path
        d={
          sparked
            ? `M ${x0 + 36} ${y} L ${x0 + 210} ${y} L ${x0 + 250} ${y - 84} L ${x0 + 290} ${y + 72} L ${x0 + 335} ${y - 54} L ${x0 + 375} ${y} L ${x0 + 500} ${y} L ${x0 + 530} ${y - 68} L ${x0 + 565} ${y + 44} L ${x0 + 600} ${y} L ${x0 + width - 36} ${y}`
            : `M ${x0 + 36} ${y} L ${x0 + width - 36} ${y}`
        }
        fill="none"
        stroke={sparked ? BOLT_CYAN : '#ff4d5e'}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Electric defibrillation badge */}
      <g transform={`translate(${x0 + 96} ${y0 + 56})`}>
        <circle r={24} fill={sparked ? BOLT_GOLD : '#2b1320'} opacity={0.25 + pulse * 0.25} />
        <path d="M 4 -16 L -10 2 L 2 2 L -4 16 L 12 -2 L 0 -2 Z" fill={sparked ? BOLT_GOLD : '#ff4d5e'} />
      </g>
      <text
        x={x0 + 136}
        y={y0 + 64}
        fill={sparked ? '#b9f8ff' : '#ff8a96'}
        fontSize={26}
        fontWeight={900}
        fontFamily="system-ui, sans-serif"
      >
        {sparked ? 'SELF-DEFIBRILLATION • HEART RESTARTED!' : 'CARDIAC ARREST...'}
      </text>
    </Svg>
  );
};

/** Stylized Skypiea cloud-island map with expanding Observation Haki (Mantra) radar rings */
export const SkypieaRadar: React.FC<{ x: number; y: number; size?: number; progress?: number }> = ({
  x,
  y,
  size = 760,
  progress = 1,
}) => {
  const frame = useCurrentFrame();
  const rMax = size * 0.48;
  const ring1 = ((frame * 7) % rMax);
  const ring2 = ((frame * 7 + rMax * 0.5) % rMax);

  const blips = [
    [-190, -80],
    [160, -110],
    [-120, 110],
    [210, 60],
    [40, -165],
    [-225, 25],
    [110, 145],
  ];

  return (
    <Svg>
      <g transform={`translate(${x} ${y})`}>
        {/* Skypiea cloud island silhouette */}
        <path
          d="M -290 40 C -330 -40 -250 -140 -150 -120 C -110 -190 20 -200 75 -135 C 165 -170 290 -110 285 -10 C 335 45 280 140 185 130 C 125 180 -65 185 -135 135 C -235 160 -320 110 -290 40 Z"
          fill="#0f1b33"
          stroke={BOLT_CYAN}
          strokeWidth={5}
          opacity={0.92}
        />
        {/* Giant Jack beanstalk / Upper Yard landmark */}
        <path d="M -22 90 C -35 0 -18 -95 16 -140 C 32 -95 26 0 18 90 Z" fill="#1a3d5c" stroke={BOLT_CYAN} strokeWidth={3} />

        {/* Concentric electric Observation Haki radar pulses */}
        <circle r={rMax} fill="none" stroke="rgba(92, 230, 255, 0.25)" strokeWidth={3} />
        <circle r={rMax * 0.65} fill="none" stroke="rgba(92, 230, 255, 0.25)" strokeWidth={2.5} strokeDasharray="10 10" />
        <circle r={ring1} fill="none" stroke={BOLT_CYAN} strokeWidth={5} opacity={1 - ring1 / rMax} />
        <circle r={ring2} fill="none" stroke={BOLT_GOLD} strokeWidth={4} opacity={1 - ring2 / rMax} />

        {/* Radar sweep line */}
        <line
          x1={0}
          y1={0}
          x2={Math.cos(frame * 0.09) * rMax}
          y2={Math.sin(frame * 0.09) * rMax}
          stroke={BOLT_GOLD}
          strokeWidth={4}
          opacity={0.65}
        />

        {/* Island-wide voice/presence blips */}
        {blips.map(([bx, by], i) => {
          const appear = c01(progress * blips.length - i * 0.7);
          const ping = 0.7 + Math.sin(frame / 4 + i) * 0.3;
          return (
            <g key={i} transform={`translate(${bx} ${by})`} opacity={appear}>
              <circle r={18 * ping} fill={BOLT_GOLD} opacity={0.35} />
              <circle r={7} fill={BOLT_GOLD} stroke="#ffffff" strokeWidth={2} />
            </g>
          );
        })}
      </g>
    </Svg>
  );
};
