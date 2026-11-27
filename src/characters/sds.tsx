import React from 'react';
import { useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';

// The Seven Deadly Sins: Escanor (Lion's Sin of Pride) and Divine Axe Rhitta.
// Night form (timid, bespectacled bar master) -> Day form (colossal, muscular, proud powerhouse).
// Characters are drawn in a 600 x 700 viewBox; (x, y) is centre, `size` is height.

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

const place = (x: number, y: number, size: number, box = 700, w = 600) => {
  const s = size / box;
  return `translate(${x} ${y}) scale(${s}) translate(${-w / 2} ${-box / 2})`;
};

// Character Palettes
const SKIN = '#f8e4d3';
const SKIN_SHADE = '#ddb594';
const SKIN_DEEP = '#bd8e6b';
const HAIR_BASE = '#9c4d16';
const HAIR_MID = '#c96f24';
const HAIR_HI = '#f5aa46';
const HAIR_LIGHT = '#fed576';
const VEST_GREEN = '#16362a';
const VEST_DARK = '#0d2019';
const GOLD = '#f0bc2e';
const GOLD_HI = '#fff08a';
const CAPE_RED = '#b51828';
const CAPE_DARK = '#7c0c18';
const WHITE = '#ffffff';

/** Escanor: Transforms from timid night bar master to colossal, majestic Lion Sin of Pride */
export const Escanor: React.FC<{
  x: number;
  y: number;
  size?: number;
  day?: number;
  scale?: number;
  sweat?: boolean;
}> = ({ x, y, size = 700, day = 0, scale = 1, sweat = false }) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;
  const d = c01(day);

  // ----------------------------------------------------
  // NIGHT FORM: Thin, timid, bespectacled bar master
  // ----------------------------------------------------
  const night = (
    <g opacity={1 - d}>
      {/* Hunched, narrow shoulders and bar shirt */}
      <path
        d="M 130 720 Q 150 610 234 582 L 366 582 Q 450 610 470 720 Z"
        fill="#eae6dc"
        stroke={INK}
        strokeWidth={5.5}
        strokeLinejoin="round"
      />
      {/* Waistcoat over shirt */}
      <path
        d="M 190 720 L 228 584 L 260 584 L 250 720 Z
           M 410 720 L 372 584 L 340 584 L 350 720 Z"
        fill="#324f3f"
        stroke={INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      {/* Bowtie */}
      <path
        d="M 284 570 L 266 558 L 266 582 Z M 316 570 L 334 558 L 334 582 Z"
        fill={CAPE_RED}
        stroke={INK}
        strokeWidth={4}
      />
      <circle cx={300} cy={570} r={5} fill={INK} />

      {/* Skinny neck */}
      <rect x={282} y={476} width={36} height={96} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />

      {/* Narrow, fragile face */}
      <path
        d="M 224 330
           Q 220 236 300 230
           Q 380 236 376 330
           Q 376 438 330 484
           Q 300 500 270 484
           Q 224 438 224 330 Z"
        fill={SKIN}
        stroke={INK}
        strokeWidth={5.5}
      />

      {/* Messy, drooping ginger hair */}
      <path
        d="M 216 326
           Q 202 220 300 210
           Q 398 220 384 326
           L 368 296 L 354 338 L 338 294
           L 318 336 L 300 292 L 282 336
           L 262 296 L 246 338 L 230 298 Z"
        fill={HAIR_BASE}
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path d="M 240 280 Q 300 240 360 280" stroke={HAIR_HI} strokeWidth={3.5} fill="none" />

      {/* Round wire spectacles */}
      <circle cx={264} cy={372} r={22} fill="rgba(255,255,255,0.7)" stroke={INK} strokeWidth={3.5} />
      <circle cx={336} cy={372} r={22} fill="rgba(255,255,255,0.7)" stroke={INK} strokeWidth={3.5} />
      <path d="M 286 372 L 314 372" stroke={INK} strokeWidth={3.5} />
      <path d="M 242 372 L 226 364 M 358 372 L 374 364" stroke={INK} strokeWidth={3} />

      {/* Worried, timid eyes behind glasses */}
      <ellipse cx={264} cy={372} rx={9} ry={11} fill={WHITE} stroke={INK} strokeWidth={3} />
      <circle cx={265} cy={373} r={4.5} fill={INK} />
      <circle cx={263} cy={370} r={1.5} fill={WHITE} />
      <ellipse cx={336} cy={372} rx={9} ry={11} fill={WHITE} stroke={INK} strokeWidth={3} />
      <circle cx={335} cy={373} r={4.5} fill={INK} />
      <circle cx={333} cy={370} r={1.5} fill={WHITE} />

      {/* Anxious arched brows */}
      <path d="M 244 346 Q 264 334 282 344" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      <path d="M 356 346 Q 336 334 318 344" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />

      {/* Long thin nose */}
      <path d="M 300 372 L 296 414 L 304 416" fill="none" stroke={SKIN_SHADE} strokeWidth={3.5} strokeLinecap="round" />

      {/* Drooping, thin mustache */}
      <path
        d="M 300 426
           Q 276 422 258 440
           Q 274 446 298 434
           Q 322 446 338 440
           Q 320 422 300 426 Z"
        fill={HAIR_BASE}
        stroke={INK}
        strokeWidth={3.5}
      />

      {/* Small nervous trembling mouth */}
      <path d="M 286 456 Q 293 452 300 456 Q 307 460 314 456" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />

      {/* Animated nervous sweat drop */}
      {sweat && (
        <path
          d={`M 390 ${310 + (frame % 28)} q 10 20 0 28 q -10 -8 0 -28 Z`}
          fill="#bfe9ff"
          stroke={INK}
          strokeWidth={2.8}
        />
      )}
    </g>
  );

  // ----------------------------------------------------
  // DAY FORM: The Colossal, Regal, Invincible Lion Sin of Pride
  // ----------------------------------------------------
  const dayForm = (
    <g opacity={d}>
      <defs>
        {/* Gold sheen gradient for clasps and buttons */}
        <linearGradient id="escanorGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GOLD_HI} />
          <stop offset="60%" stopColor={GOLD} />
          <stop offset="100%" stopColor="#b38210" />
        </linearGradient>
        {/* Hair radiant gradient */}
        <linearGradient id="escanorHair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={HAIR_LIGHT} />
          <stop offset="35%" stopColor={HAIR_MID} />
          <stop offset="100%" stopColor={HAIR_BASE} />
        </linearGradient>
      </defs>

      {/* 1. ROYAL VELVET CAPE BILLOWING BEHIND COLOSSAL SHOULDERS */}
      <g>
        {/* Outer cape silhouette */}
        <path
          d="M -50 720
             Q -30 460 110 440
             L 490 440
             Q 630 460 650 720
             Z"
          fill={CAPE_RED}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        {/* Inner velvet folds and shadow */}
        <path
          d="M -20 720 Q 0 500 130 470 L 470 470 Q 600 500 620 720 Z"
          fill={CAPE_DARK}
          opacity={0.85}
        />
        <path d="M 60 500 L 30 720 M 540 500 L 570 720" stroke={INK} strokeWidth={5} opacity={0.6} />
      </g>

      {/* 2. MASSIVE POWERHOUSE TRAPEZIUS MUSCLES */}
      <path
        d="M 110 550
           Q 180 470 216 410
           L 384 410
           Q 420 470 490 550
           Z"
        fill={SKIN_SHADE}
        stroke={INK}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      {/* Trapezius striation lines */}
      <path d="M 170 510 Q 200 460 224 420" stroke={SKIN_DEEP} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M 430 510 Q 400 460 376 420" stroke={SKIN_DEEP} strokeWidth={5} fill="none" strokeLinecap="round" />

      {/* 3. COLOSSAL DELTOIDS & MUSCULAR CHEST */}
      <g>
        {/* Bare muscular torso base */}
        <path
          d="M 20 720
             Q 40 540 160 500
             L 440 500
             Q 560 540 580 720
             Z"
          fill={SKIN}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />

        {/* Bulging Deltoid muscle curves */}
        <path d="M 140 510 Q 86 560 76 660" stroke={SKIN_SHADE} strokeWidth={6} fill="none" />
        <path d="M 460 510 Q 514 560 524 660" stroke={SKIN_SHADE} strokeWidth={6} fill="none" />

        {/* Collarbones (Clavicles) */}
        <path
          d="M 186 522 Q 244 536 290 542 M 414 522 Q 356 536 310 542"
          stroke={SKIN_SHADE}
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
        />
        {/* Pectoral muscles definition */}
        <path
          d="M 150 550
             Q 220 636 296 606
             L 300 720
             L 304 606
             Q 380 636 450 550"
          stroke={SKIN_DEEP}
          strokeWidth={6.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {/* Pectoral lower cut lines */}
        <path d="M 166 606 Q 232 646 294 618" stroke={SKIN_SHADE} strokeWidth={5.5} fill="none" />
        <path d="M 434 606 Q 368 646 306 618" stroke={SKIN_SHADE} strokeWidth={5.5} fill="none" />
        {/* Upper abdominal lines */}
        <path d="M 264 666 Q 300 678 336 666" stroke={SKIN_SHADE} strokeWidth={4.5} fill="none" />

        {/* Open Emerald-Green Waistcoat (Vest) over shoulders */}
        <path
          d="M 20 720
             Q 40 540 160 500
             L 214 500
             L 218 720
             Z"
          fill={VEST_GREEN}
          stroke={INK}
          strokeWidth={6.5}
          strokeLinejoin="round"
        />
        <path
          d="M 580 720
             Q 560 540 440 500
             L 386 500
             L 382 720
             Z"
          fill={VEST_GREEN}
          stroke={INK}
          strokeWidth={6.5}
          strokeLinejoin="round"
        />
        {/* Vest inner shadow folds */}
        <path d="M 214 500 L 218 720" stroke={VEST_DARK} strokeWidth={6} />
        <path d="M 386 500 L 382 720" stroke={VEST_DARK} strokeWidth={6} />
        {/* Vest gold embroidered trim borders */}
        <path d="M 160 500 L 214 500 L 218 720" stroke="url(#escanorGold)" strokeWidth={4} fill="none" />
        <path d="M 440 500 L 386 500 L 382 720" stroke="url(#escanorGold)" strokeWidth={4} fill="none" />

        {/* Twin Golden Sun Medallions / Cape Clasps on shoulders */}
        <circle cx={146} cy={514} r={17} fill="url(#escanorGold)" stroke={INK} strokeWidth={4} />
        <circle cx={146} cy={514} r={8.5} fill={CAPE_RED} />
        <circle cx={454} cy={514} r={17} fill="url(#escanorGold)" stroke={INK} strokeWidth={4} />
        <circle cx={454} cy={514} r={8.5} fill={CAPE_RED} />
      </g>

      {/* 4. COLOSSAL MUSCULAR NECK (Smooth muscular contour) */}
      <g>
        <path
          d="M 226 400
             L 236 524
             Q 300 538 364 524
             L 374 400
             Z"
          fill={SKIN}
        />
        {/* Neck shadow under jaw */}
        <path
          d="M 226 446
             Q 300 492 374 446
             L 368 518
             Q 300 538 232 518
             Z"
          fill={SKIN_SHADE}
        />
        {/* Sternocleidomastoid muscle lines */}
        <path d="M 252 450 L 282 534" stroke={SKIN_DEEP} strokeWidth={5} strokeLinecap="round" />
        <path d="M 348 450 L 318 534" stroke={SKIN_DEEP} strokeWidth={5} strokeLinecap="round" />
        {/* Adam's apple */}
        <path d="M 294 482 L 300 490 L 306 482" stroke={SKIN_DEEP} strokeWidth={3.5} fill="none" />
      </g>

      {/* 5. CHISELED SQUARE JAW & EARS */}
      <g>
        {/* Muscular ears */}
        <ellipse cx={174} cy={372} rx={18} ry={28} fill={SKIN} stroke={INK} strokeWidth={5.5} />
        <path d="M 174 360 Q 182 372 174 386" stroke={SKIN_SHADE} strokeWidth={4} fill="none" />
        <ellipse cx={426} cy={372} rx={18} ry={28} fill={SKIN} stroke={INK} strokeWidth={5.5} />
        <path d="M 426 360 Q 418 372 426 386" stroke={SKIN_SHADE} strokeWidth={4} fill="none" />

        {/* Chiseled aristocratic jaw with strong chin cleft and masculine proportions */}
        <path
          d="M 184 316
             Q 180 200 300 196
             Q 420 200 416 316
             Q 416 414 364 458
             Q 300 496 236 458
             Q 184 414 184 316 Z"
          fill={SKIN}
          stroke={INK}
          strokeWidth={6.5}
          strokeLinejoin="round"
        />
        {/* Masculine chin cleft */}
        <path d="M 296 478 L 300 486 L 304 478" stroke={SKIN_SHADE} strokeWidth={3.5} fill="none" />
        {/* Cheekbone definition */}
        <path d="M 200 374 Q 216 394 234 402" stroke={SKIN_SHADE} strokeWidth={3.5} fill="none" opacity={0.65} />
        <path d="M 400 374 Q 384 394 366 402" stroke={SKIN_SHADE} strokeWidth={3.5} fill="none" opacity={0.65} />
      </g>

      {/* 6. SWEPT-BACK REGAL GINGER/GOLDEN HAIR (Framing forehead cleanly with lion volume) */}
      <g>
        {/* Main swept-back silhouette - full volume with natural widow's peak and temple coverage */}
        <path
          d="M 176 310
             L 172 260
             Q 158 160 216 110
             L 212 156
             Q 246 86 292 70
             L 300 120
             L 308 70
             Q 354 86 388 110
             L 384 156
             Q 442 160 428 260
             L 424 310
             Q 408 274 376 268
             Q 340 274 300 292
             Q 260 274 224 268
             Q 192 274 176 310 Z"
          fill="url(#escanorHair)"
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        {/* Dynamic crest strands and golden highlights */}
        <path
          d="M 210 236 Q 242 162 282 140
             M 248 226 Q 282 150 314 136
             M 352 226 Q 318 150 286 136
             M 390 236 Q 358 162 318 140"
          stroke={HAIR_LIGHT}
          strokeWidth={4.5}
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 190 266 Q 220 194 260 182
             M 410 266 Q 380 194 340 182"
          stroke={HAIR_HI}
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* 7. EYES & BROWS: ARISTOCRATIC PRIDE & SUPREME CONFIDENCE */}
      <g>
        {/* Heavy, angled masculine eyebrows with intense pride */}
        <path
          d="M 216 332 L 286 348 M 384 332 L 314 348"
          stroke={INK}
          strokeWidth={9.5}
          strokeLinecap="round"
        />
        {/* Brow furrow of supreme pride */}
        <path d="M 292 344 L 297 334 M 308 344 L 303 334" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />

        {/* Piercing half-lidded eyes looking DOWN with supreme pity */}
        {[252, 348].map((cx, i) => (
          <g key={cx} transform={`translate(${cx} 366) scale(${i ? -1 : 1} 1)`}>
            {/* Sclera */}
            <path
              d="M -32 -2 L 32 -7 Q 16 14 -28 10 Z"
              fill={WHITE}
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            {/* Glowing Golden Iris of Sunshine */}
            <circle cx={4} cy={3} r={10} fill={GOLD} stroke={INK} strokeWidth={2} />
            <circle cx={4} cy={3} r={5.5} fill="#bf7a08" />
            <circle cx={4} cy={3} r={3} fill={INK} />
            {/* White Glint */}
            <circle cx={1} cy={0} r={2} fill={WHITE} />
            {/* Heavy razor-sharp upper lid */}
            <path d="M -36 -3 L 36 -8" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            {/* Lower lid subtle crease */}
            <path d="M -18 12 Q 4 14 22 8" stroke={INK} strokeWidth={2.4} fill="none" opacity={0.6} />
          </g>
        ))}

        {/* Regal, high-bridged nose */}
        <path
          d="M 300 348 L 294 408 L 308 412"
          fill="none"
          stroke={SKIN_SHADE}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={298} cy={410} r={1.8} fill={INK} opacity={0.6} />
      </g>

      {/* 8. THE MAGNIFICENT WALRUS/HANDLEBAR MUSTACHE & PROUD SMIRK */}
      <g>
        {/* Perfectly groomed, thick, curved mustache with sharp upturned tips */}
        <path
          d="M 300 420
             Q 260 410 230 426
             Q 204 442 186 420
             Q 198 466 240 456
             Q 274 448 300 436
             Q 326 448 360 456
             Q 402 466 414 420
             Q 396 442 370 426
             Q 340 410 300 420 Z"
          fill="#54280e"
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        {/* Mustache hair sheens */}
        <path
          d="M 234 432 Q 262 422 290 426
             M 366 432 Q 338 422 310 426"
          stroke={HAIR_HI}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />

        {/* Calm, prideful smirk ("Who decided that?") */}
        <path
          d="M 268 464 Q 300 474 338 460"
          fill="none"
          stroke={INK}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
        <path d="M 338 460 L 344 456" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        {/* Lower lip shadow */}
        <path d="M 292 476 Q 302 479 314 475" stroke={SKIN_SHADE} strokeWidth={3.5} fill="none" />
      </g>
    </g>
  );

  return (
    <Svg>
      <g transform={place(x, y, size * scale * (0.8 + 0.2 * d))}>
        {night}
        {dayForm}
      </g>
    </Svg>
  );
};

/** The Divine Axe Rhitta: Sacred Treasure with majestic golden crescent blade, sun maiden relief, and blazing solar energy.
 *  (x, y) is the middle of the haft, `size` its length; `glow` 0..1 heats the blade with radiant solar corona. */
export const RhittaAxe: React.FC<{
  x: number;
  y: number;
  size?: number;
  angle?: number;
  glow?: number;
}> = ({ x, y, size = 900, angle = -20, glow = 0 }) => {
  const frame = useCurrentFrame();
  const s = size / 900;
  const g = c01(glow);

  return (
    <Svg>
      <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
        <defs>
          <linearGradient id="rhittaGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff6aa" />
            <stop offset="35%" stopColor="#f5ca38" />
            <stop offset="70%" stopColor="#d49b17" />
            <stop offset="100%" stopColor="#8c5e06" />
          </linearGradient>
          <linearGradient id="rhittaBladeSteel" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#e8edf5" />
            <stop offset="100%" stopColor="#b6c2d4" />
          </linearGradient>
        </defs>

        {/* 1. SOLAR CORONA RAYS & ENERGY BURST BEHIND BLADE */}
        {g > 0.01 && (
          <g opacity={g} transform={`translate(160 -330) rotate(${frame * 2.5})`}>
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i / 16) * Math.PI * 2;
              const len = i % 2 === 0 ? 340 : 250;
              return (
                <line
                  key={i}
                  x1={Math.cos(a) * 160}
                  y1={Math.sin(a) * 160}
                  x2={Math.cos(a) * len}
                  y2={Math.sin(a) * len}
                  stroke={MANGA_SPOT}
                  strokeWidth={i % 2 === 0 ? 14 : 7}
                  strokeLinecap="round"
                  opacity={0.8}
                />
              );
            })}
          </g>
        )}

        {/* 2. AXE HAFT / HANDLE (Black grip with gold-banded collars and sunburst pommel) */}
        {/* Main dark shaft */}
        <rect
          x={-16}
          y={-460}
          width={32}
          height={920}
          rx={12}
          fill={INK}
          stroke={PAPER}
          strokeWidth={4}
        />
        {/* Gold collars along the haft */}
        {[-340, -220, 260, 360].map((k) => (
          <g key={k}>
            <rect
              x={-24}
              y={k}
              width={48}
              height={22}
              rx={6}
              fill="url(#rhittaGold)"
              stroke={INK}
              strokeWidth={3.5}
            />
            <line x1={-20} y1={k + 11} x2={20} y2={k + 11} stroke={INK} strokeWidth={2} />
          </g>
        ))}

        {/* Weighted Sunburst Pommel at base */}
        <circle cx={0} cy={460} r={24} fill="url(#rhittaGold)" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={460} r={12} fill={MANGA_SPOT} stroke={INK} strokeWidth={2.5} />

        {/* 3. REAR COUNTER-SPIKE & SUN MAIDEN SCULPTED RELIEF */}
        {/* Rear decorative spike */}
        <path
          d="M -16 -400
             L -130 -335
             L -16 -270
             Z"
          fill="url(#rhittaGold)"
          stroke={INK}
          strokeWidth={6.5}
          strokeLinejoin="round"
        />
        <path d="M -16 -335 L -115 -335" stroke={INK} strokeWidth={3.5} />

        {/* Maiden silhouette holding the crescent blade (Iconic Rhitta detail) */}
        <path
          d="M -14 -370
             Q 30 -360 40 -335
             Q 30 -310 -14 -300
             Z"
          fill="url(#rhittaGold)"
          stroke={INK}
          strokeWidth={4}
        />

        {/* 4. SWEEPING CRESCENT BLADE */}
        {/* Main crescent blade body */}
        <path
          d="M 16 -480
             Q 280 -540 360 -330
             Q 280 -120 16 -180
             Q 110 -330 16 -480
             Z"
          fill="url(#rhittaBladeSteel)"
          stroke={INK}
          strokeWidth={8}
          strokeLinejoin="round"
        />

        {/* Radiant Heat Overlay during glow */}
        {g > 0.01 && (
          <path
            d="M 16 -480
               Q 280 -540 360 -330
               Q 280 -120 16 -180
               Q 110 -330 16 -480
               Z"
            fill={MANGA_SPOT}
            opacity={g * (0.55 + 0.3 * Math.sin(frame / 3.5))}
          />
        )}

        {/* Golden Sun Emblem engraved on the blade */}
        <circle
          cx={180}
          cy={-330}
          r={50}
          fill="url(#rhittaGold)"
          stroke={INK}
          strokeWidth={5.5}
        />
        <circle cx={180} cy={-330} r={28} fill={g > 0.2 ? MANGA_SPOT : '#fef2b8'} stroke={INK} strokeWidth={3.5} />
        {/* Sun rays */}
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={180 + Math.cos(a) * 60}
              y1={-330 + Math.sin(a) * 60}
              x2={180 + Math.cos(a) * 82}
              y2={-330 + Math.sin(a) * 82}
              stroke={INK}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
          );
        })}

        {/* Beveled cutting edge highlight along crescent perimeter */}
        <path
          d="M 32 -455
             Q 256 -505 330 -330
             Q 256 -155 32 -205"
          fill="none"
          stroke={WHITE}
          strokeWidth={7}
          strokeLinecap="round"
          opacity={0.85}
        />
      </g>
    </Svg>
  );
};
