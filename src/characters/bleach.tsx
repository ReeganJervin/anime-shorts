import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';

// Bleach: Byakuya Kuchiki, Ichigo Kurosaki, Genryūsai Shigekuni Yamamoto, Sōsuke Aizen, a living Zanpakutō,
// Senbonzakura's blade petals, Tensa Zangetsu and the five senses that Kyōka Suigetsu takes over.
// Drawn straight onto the frame (no <Stage>), in ink, paper and greys with red as the only spot colour.
// Characters are drawn in a 600 x 700 box; (x, y) is the centre and `size` the height.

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

const SKIN = '#f3e2cf';
const SKIN_SHADE = '#cdb39a';
const GREY = '#8a8a94';
const SHIKAI_BLADE = 'M -220 -44 L 470 -60 L 500 -34 L 560 -66 L 600 -30 L 720 6 L 560 52 L -220 46 Z';
const LIGHT = '#d9d9de';

type CharProps = { x: number; y: number; size?: number; scale?: number; flip?: boolean };

/** Soul Reaper robes: black shihakusho with the white undershirt collar. `haori` adds a captain's white coat on top. */
const Robes: React.FC<{ haori?: boolean }> = ({ haori }) => (
  <g>
    <path d="M 30 720 Q 50 580 200 548 L 400 548 Q 550 580 570 720 Z" fill={haori ? PAPER : INK} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {haori && <path d="M 196 552 L 262 720 L 338 720 L 404 552 Z" fill={INK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
    {haori && <path d="M 150 600 L 170 720 M 450 600 L 430 720" stroke={LIGHT} strokeWidth={6} />}
    <path d="M 236 548 L 300 660 L 364 548 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 226 548 L 300 676 L 374 548" fill="none" stroke={PAPER} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 214 548 L 300 696 L 386 548" fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

/** Byakuya Kuchiki: long straight black hair with the white kenseikan clips, one strand between his eyes,
 *  calm narrow eyes, the pale Ginpaku Kazahana scarf and a captain's haori. */
export const Byakuya: React.FC<CharProps & { glare?: number }> = ({ x, y, size = 700, scale = 1, flip = false, glare = 0 }) => {
  if (scale <= 0.01) return null;
  return (
    <Svg>
      <g transform={place(x, y, size * scale, 700, 600, flip)}>
        {/* long hair behind the face */}
        <path d="M 178 300 Q 150 460 186 566 L 240 560 Q 214 440 222 330 Z M 422 300 Q 450 460 414 566 L 360 560 Q 386 440 378 330 Z" fill={INK} />
        <Robes haori />
        {/* the scarf around his neck, one end hanging over the shoulder */}
        <path d="M 186 512 Q 300 552 414 512 L 426 574 Q 300 616 174 574 Z" fill={LIGHT} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 396 560 Q 440 620 420 720 L 470 720 Q 476 620 430 556 Z" fill={LIGHT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={274} y={466} width={52} height={60} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
        {/* narrow face */}
        <path d="M 200 330 Q 196 228 300 222 Q 404 228 400 330 Q 400 438 340 488 Q 300 508 260 488 Q 200 438 200 330 Z" fill={SKIN} stroke={INK} strokeWidth={6} />
        {/* hair: smooth top, side locks, and the single strand that falls between his eyes */}
        <path d="M 186 336 Q 172 196 300 192 Q 428 196 414 336 L 398 290 Q 392 320 384 344 L 366 266 L 338 318 L 312 252 Q 306 320 300 372 Q 294 320 288 252 L 262 318 L 234 266 L 216 344 Q 208 320 202 290 Z" fill={INK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {/* kenseikan: white tube clips on the left side of his head */}
        {[[214, 252, -50], [236, 222, -38], [266, 204, -22]].map(([cx, cy, a]) => (
          <rect key={cx} x={cx - 26} y={cy - 10} width={52} height={20} rx={9} fill={PAPER} stroke={INK} strokeWidth={4} transform={`rotate(${a} ${cx} ${cy})`} />
        ))}
        {/* calm, narrow eyes */}
        {[252, 348].map((cx, i) => (
          <g key={cx} transform={`translate(${cx} 372) scale(${i ? -1 : 1} 1)`}>
            <path d="M -32 2 Q -4 -14 32 -4 Q 10 10 -32 2 Z" fill="#ffffff" stroke={INK} strokeWidth={4.5} />
            <circle cx={2} cy={-1} r={9} fill={GREY} stroke={INK} strokeWidth={2.5} />
            <circle cx={2} cy={-1} r={3.5 + glare * 1.5} fill={INK} />
            <path d="M -36 -22 Q 0 -30 36 -24" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}
        <path d="M 300 398 L 296 420 L 306 422" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" />
        <path d="M 278 454 L 322 454" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </g>
    </Svg>
  );
};

/** Ichigo Kurosaki: spiky light-orange hair, a deep scowl, black shihakusho. */
export const Ichigo: React.FC<CharProps & { shout?: boolean }> = ({ x, y, size = 700, scale = 1, flip = false, shout = false }) => {
  if (scale <= 0.01) return null;
  const HAIR = '#f1c79c';
  return (
    <Svg>
      <g transform={place(x, y, size * scale, 700, 600, flip)}>
        <Robes />
        <rect x={274} y={466} width={52} height={70} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
        <path d="M 178 360 Q 150 352 152 388 Q 156 420 184 414 Z M 422 360 Q 450 352 448 388 Q 444 420 416 414 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 180 318 Q 180 236 300 230 Q 420 236 420 318 Q 424 432 356 482 Q 300 506 244 482 Q 176 432 180 318 Z" fill={SKIN} stroke={INK} strokeWidth={6} />
        {/* wild spiky hair */}
        <path
          d="M 160 330 L 120 300 L 168 282 L 112 228 L 178 222 L 140 150 L 214 176 L 210 92 L 268 150 L 300 60 L 330 148 L 392 90 L 388 176 L 466 146 L 424 222 L 490 228 L 432 282 L 480 300 L 440 330 L 414 290 L 400 330 L 372 276 L 352 320 L 326 272 L 304 318 L 280 270 L 258 320 L 236 276 L 214 324 L 194 288 Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <path d="M 214 176 L 240 236 M 300 70 L 302 200 M 388 176 L 362 236 M 140 150 L 196 230 M 466 146 L 408 230" stroke="#cf9f70" strokeWidth={5} strokeLinecap="round" />
        {/* the scowl: brows pulled down to the centre, a crease between them */}
        <path d="M 214 334 L 284 354 M 386 334 L 316 354" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <path d="M 292 336 L 296 352 M 308 336 L 304 352" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        {[252, 348].map((cx, i) => (
          <g key={cx} transform={`translate(${cx} 378) scale(${i ? -1 : 1} 1)`}>
            <path d="M -30 -2 L 30 -8 Q 14 12 -26 8 Z" fill="#ffffff" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
            <circle cx={4} cy={0} r={8} fill="#6b4a34" stroke={INK} strokeWidth={2.5} />
            <circle cx={4} cy={0} r={3} fill={INK} />
          </g>
        ))}
        <path d="M 300 402 L 294 424 L 306 426" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" />
        {shout ? (
          <path d="M 258 448 Q 300 436 342 448 Q 336 486 300 488 Q 264 486 258 448 Z" fill="#6e1a20" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        ) : (
          <path d="M 270 462 Q 300 454 330 462" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        )}
      </g>
    </Svg>
  );
};

/** Genryūsai Shigekuni Yamamoto: bald, the X scar on his head, huge white brows, eyes shut, a very long white beard. */
export const Yamamoto: React.FC<CharProps & { open?: boolean }> = ({ x, y, size = 700, scale = 1, flip = false, open = false }) => {
  if (scale <= 0.01) return null;
  return (
    <Svg>
      <g transform={place(x, y, size * scale, 700, 600, flip)}>
        <Robes haori />
        <path d="M 184 360 Q 156 354 158 390 Q 162 420 188 414 Z M 416 360 Q 444 354 442 390 Q 438 420 412 414 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* bald dome with forehead wrinkles and the cross-shaped scar */}
        <path d="M 184 330 Q 178 168 300 162 Q 422 168 416 330 Q 416 430 350 474 Q 300 494 250 474 Q 184 430 184 330 Z" fill={SKIN} stroke={INK} strokeWidth={6} />
        <path d="M 236 270 Q 300 258 364 270 M 244 292 Q 300 282 356 292" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" />
        <path d="M 246 192 L 300 240 M 300 192 L 248 238" stroke={SKIN_SHADE} strokeWidth={7} strokeLinecap="round" />
        {/* bushy white brows drooping over the eyes */}
        <path d="M 196 330 Q 232 300 286 322 Q 262 334 240 360 Q 222 340 196 352 Z M 404 330 Q 368 300 314 322 Q 338 334 360 360 Q 378 340 404 352 Z" fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {open ? (
          [252, 348].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy={368} rx={14} ry={9} fill="#ffffff" stroke={INK} strokeWidth={4} />
              <circle cx={cx} cy={368} r={5} fill={INK} />
            </g>
          ))
        ) : (
          <path d="M 236 370 Q 252 376 270 370 M 330 370 Q 348 376 364 370" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        )}
        <path d="M 300 380 L 292 414 L 308 416" fill="none" stroke={SKIN_SHADE} strokeWidth={5} strokeLinecap="round" />
        {/* moustache and the long beard, tied near the bottom */}
        <path d="M 300 426 Q 252 420 222 450 Q 196 560 236 650 Q 260 700 300 716 Q 340 700 364 650 Q 404 560 378 450 Q 348 420 300 426 Z" fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 262 470 Q 268 560 284 660 M 300 460 L 300 690 M 338 470 Q 332 560 316 660" fill="none" stroke={LIGHT} strokeWidth={5} strokeLinecap="round" />
        <rect x={262} y={610} width={76} height={22} rx={8} fill={INK} />
        <path d="M 300 432 Q 262 428 244 452 Q 272 446 300 452 Q 328 446 356 452 Q 338 428 300 432 Z" fill={LIGHT} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
    </Svg>
  );
};

/** Sōsuke Aizen: brown hair slicked back with one loose strand, a calm half-smile, the high-collared white coat. */
export const Aizen: React.FC<CharProps & { smile?: number }> = ({ x, y, size = 700, scale = 1, flip = false, smile = 1 }) => {
  if (scale <= 0.01) return null;
  const HAIR = '#5c4a3e';
  return (
    <Svg>
      <g transform={place(x, y, size * scale, 700, 600, flip)}>
        {/* white coat with a tall collar */}
        <path d="M 30 720 Q 50 580 200 548 L 400 548 Q 550 580 570 720 Z" fill={PAPER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 196 470 L 214 600 L 300 640 L 386 600 L 404 470 L 360 520 L 300 540 L 240 520 Z" fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 252 540 L 300 600 L 348 540 Z" fill={INK} />
        <path d="M 300 640 L 300 720" stroke={INK} strokeWidth={5} />
        <rect x={274} y={466} width={52} height={60} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
        <path d="M 182 360 Q 156 354 158 388 Q 162 418 186 412 Z M 418 360 Q 444 354 442 388 Q 438 418 414 412 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 184 320 Q 182 232 300 226 Q 418 232 416 320 Q 416 434 350 482 Q 300 504 250 482 Q 184 434 184 320 Z" fill={SKIN} stroke={INK} strokeWidth={6} />
        {/* slicked-back hair, swept up and over */}
        <path d="M 180 316 Q 168 188 300 176 Q 432 188 420 316 Q 404 250 360 236 Q 300 224 240 236 Q 196 250 180 316 Z" fill={HAIR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 220 248 Q 260 200 330 198 M 250 240 Q 300 210 380 222 M 330 232 Q 380 230 404 270" fill="none" stroke="#3b2f27" strokeWidth={4} strokeLinecap="round" />
        {/* the single loose strand over his forehead */}
        <path d="M 318 236 Q 342 270 326 304 Q 318 320 330 340" fill="none" stroke={HAIR} strokeWidth={9} strokeLinecap="round" />
        <path d="M 318 236 Q 342 270 326 304 Q 318 320 330 340" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
        {/* calm, knowing eyes */}
        {[252, 348].map((cx, i) => (
          <g key={cx} transform={`translate(${cx} 370) scale(${i ? -1 : 1} 1)`}>
            <path d="M -32 0 Q -4 -16 32 -6 Q 10 12 -32 0 Z" fill="#ffffff" stroke={INK} strokeWidth={4.5} />
            <circle cx={2} cy={-2} r={9} fill="#7a5a3e" stroke={INK} strokeWidth={2.5} />
            <circle cx={2} cy={-2} r={3.5} fill={INK} />
            <path d="M -34 -6 Q 0 -20 34 -14" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <path d="M -36 -24 Q 0 -36 36 -28" fill="none" stroke={HAIR} strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}
        <path d="M 300 396 L 294 420 L 306 422" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" />
        <path d={`M 268 454 Q 300 ${454 + 10 * smile} 336 ${448 - 6 * smile}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </g>
    </Svg>
  );
};

/** A Zanpakutō: katana with a square guard and wrapped grip. (x, y) is its centre, `size` its length.
 *  `alive` 0..1 makes spiritual pressure pulse around it; `release` 0..1 flashes the blade red (a release);
 *  `form` 0..1 morphs the plain katana into its Shikai shape: a broad, jagged blade with a notched back. */
export const Zanpakuto: React.FC<{ x: number; y: number; size?: number; angle?: number; alive?: number; release?: number; black?: boolean; form?: number }> = ({
  x, y, size = 900, angle = -90, alive = 0, release = 0, black = false, form = 0,
}) => {
  const frame = useCurrentFrame();
  const s = size / 900;
  const pulse = 0.55 + 0.45 * Math.sin(frame / 5);
  const blade = 'M -220 -22 L 590 -26 Q 640 -18 660 6 Q 620 20 590 22 L -220 22 Z';
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
        {alive > 0.01 && (
          <g opacity={alive}>
            <path d={blade} fill="none" stroke={MANGA_SPOT} strokeWidth={30 + 22 * pulse} strokeLinejoin="round" opacity={0.35} />
            {Array.from({ length: 16 }, (_, i) => {
              const along = -200 + i * 54;
              const side = i % 2 ? 1 : -1;
              const len = 50 + 60 * random(`zr${i}${Math.floor(frame / 4)}`);
              return <path key={i} d={`M ${along} ${side * 40} L ${along + 18} ${side * (40 + len)}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
            })}
          </g>
        )}
        {/* grip with crossed wrapping and a pommel */}
        <rect x={-450} y={-24} width={210} height={48} rx={10} fill={INK} />
        {[-430, -390, -350, -310, -270].map((k) => (
          <path key={k} d={`M ${k} -24 L ${k + 30} 24 M ${k + 30} -24 L ${k} 24`} stroke={PAPER} strokeWidth={5} />
        ))}
        <rect x={-470} y={-30} width={26} height={60} rx={8} fill={GREY} stroke={INK} strokeWidth={4} />
        {/* square guard */}
        <rect x={-246} y={-72} width={30} height={144} rx={6} fill={INK} stroke={PAPER} strokeWidth={4} />
        <rect x={-252} y={-56} width={42} height={112} rx={6} fill="none" stroke={GREY} strokeWidth={4} />
        {/* blade */}
        <g opacity={1 - c01(form)}>
          <path d={blade} fill={black ? INK : PAPER} stroke={black ? PAPER : INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -210 8 L 600 8" stroke={black ? '#3a3a44' : LIGHT} strokeWidth={5} />
          {release > 0.01 && <path d={blade} fill={MANGA_SPOT} opacity={c01(release) * (0.6 + 0.4 * pulse)} />}
        </g>
        {form > 0.01 && (
          <g opacity={c01(form)} transform={`scale(${0.7 + 0.3 * c01(form)} ${0.4 + 0.6 * c01(form)})`}>
            <path d={SHIKAI_BLADE} fill={INK} stroke={PAPER} strokeWidth={6} strokeLinejoin="round" />
            <path d="M -200 46 L 540 40 L 720 6" fill="none" stroke={MANGA_SPOT} strokeWidth={14} strokeLinejoin="round" />
            <path d="M -190 -10 L 520 -20" stroke="#4a4a56" strokeWidth={6} />
            {release > 0.01 && <path d={SHIKAI_BLADE} fill={MANGA_SPOT} opacity={c01(release) * (0.35 + 0.25 * pulse)} />}
          </g>
        )}
      </g>
    </Svg>
  );
};

/** Byakuya's Bankai, Senbonzakura Kageyoshi: two rows of giant blades rising from the ground in perspective.
 *  `rise` 0..1 lifts them up; `scatter` 0..1 fades them out as they break into petals. `ground` is where they stand. */
export const GiantBlades: React.FC<{ rise: number; scatter?: number; ground?: number; per?: number }> = ({ rise, scatter = 0, ground = 1560, per = 6 }) => {
  if (rise <= 0.01 || scatter >= 0.99) return null;
  const blades = [];
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i < per; i++) {
      const k = i / (per - 1); // 0 = front (big, near the edge), 1 = back (small, near the centre)
      const x = side ? 1010 - k * 330 : 70 + k * 330;
      const h = (1100 - k * 620) * c01(rise * 1.4 - k * 0.4);
      const w = 70 - k * 36;
      const base = ground - k * 260;
      if (h < 4) continue;
      blades.push(
        <g key={`${side}-${i}`}>
          <path d={`M ${x - w / 2} ${base} L ${x - w / 2} ${base - h + w} L ${x} ${base - h} L ${x + w / 2} ${base - h + w} L ${x + w / 2} ${base} Z`} fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M ${x + w * 0.15} ${base} L ${x + w * 0.15} ${base - h + w}`} stroke={LIGHT} strokeWidth={4} />
        </g>,
      );
    }
  }
  return <Svg opacity={1 - c01(scatter)}>{blades}</Svg>;
};

/** Tensa Zangetsu: Ichigo's slim black Bankai blade with a four-pronged guard and a broken chain on the grip. */
export const TensaZangetsu: React.FC<{ x: number; y: number; size?: number; angle?: number }> = ({ x, y, size = 900, angle = -90 }) => {
  const frame = useCurrentFrame();
  const s = size / 900;
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
        <path d="M -460 -4 Q -540 30 -600 0 Q -640 -20 -680 10" fill="none" stroke={INK} strokeWidth={8} strokeDasharray="22 10" transform={`rotate(${Math.sin(frame / 6) * 4} -460 0)`} />
        <rect x={-460} y={-20} width={220} height={40} rx={8} fill={INK} stroke={PAPER} strokeWidth={3} />
        {[-60, 30, 120, 210].map((a) => (
          <path key={a} d="M 0 0 L 70 -16 L 60 16 Z" fill={INK} stroke={PAPER} strokeWidth={3} transform={`translate(-232 0) rotate(${a})`} />
        ))}
        <path d="M -220 -18 L 600 -22 Q 650 -14 672 6 Q 630 18 600 18 L -220 18 Z" fill={INK} stroke={PAPER} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -210 6 L 610 6" stroke="#4a4a56" strokeWidth={4} />
      </g>
    </Svg>
  );
};

/** Senbonzakura: thousands of tiny blades like cherry petals, spiralling out from a line (the blade).
 *  `t` 0..1 = how far the storm has spread. */
export const PetalStorm: React.FC<{ t: number; cx?: number; cy?: number; count?: number; spread?: number }> = ({ t, cx = 540, cy = 960, count = 220, spread = 760 }) => {
  const frame = useCurrentFrame();
  if (t <= 0.01) return null;
  return (
    <Svg>
      {Array.from({ length: count }, (_, i) => {
        const r0 = random(`ps-r${i}`);
        const a0 = random(`ps-a${i}`) * Math.PI * 2;
        const along = (random(`ps-l${i}`) - 0.5) * 900;
        const swirl = a0 + frame * (0.02 + r0 * 0.03) + t * 2;
        const rad = spread * t * (0.15 + r0 * 0.85);
        const px = cx + Math.cos(swirl) * rad;
        const py = cy + along * (1 - t) * 0.9 + Math.sin(swirl) * rad * 0.9;
        const rot = (frame * (3 + r0 * 6) + i * 37) % 360;
        const k = 10 + r0 * 16;
        const red = i % 3 !== 0;
        return (
          <path
            key={i}
            d={`M 0 ${-k} Q ${k * 0.7} 0 0 ${k} Q ${-k * 0.7} 0 0 ${-k} Z`}
            transform={`translate(${px} ${py}) rotate(${rot})`}
            fill={red ? MANGA_SPOT : PAPER}
            stroke={INK}
            strokeWidth={2}
            opacity={c01(t * 3) * (0.7 + 0.3 * r0)}
          />
        );
      })}
    </Svg>
  );
};

const SENSES = ['SIGHT', 'HEARING', 'SMELL', 'TASTE', 'TOUCH'] as const;

/** The five senses as round icons in a row. `t` 0..1 pops them in one by one;
 *  `taken` 0..1 swirls each one with a red hypnosis spiral. (cx, y) is the centre of the row. */
export const FiveSenses: React.FC<{ y: number; cx?: number; gap?: number; t?: number; taken?: number }> = ({ y, cx = 540, gap = 190, t = 1, taken = 0 }) => {
  const frame = useCurrentFrame();
  const icon = (k: number) => {
    switch (k) {
      case 0: return <g><path d="M -40 0 Q 0 -32 40 0 Q 0 32 -40 0 Z" fill={PAPER} stroke={INK} strokeWidth={5} /><circle r={13} fill={INK} /></g>;
      case 1: return <path d="M -10 -38 Q 30 -40 30 -6 Q 30 14 10 22 Q 0 26 2 38 Q -4 46 -16 40 M -4 -18 Q 14 -18 12 0 Q 10 8 2 10" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
      case 2: return <path d="M 0 -40 Q -6 0 -24 16 Q -28 30 -12 30 Q -4 24 0 30 Q 4 24 12 30 Q 28 30 24 16 Q 6 0 0 -40" fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
      case 3: return <g><path d="M -40 -6 Q 0 -20 40 -6 Q 30 30 0 32 Q -30 30 -40 -6 Z" fill={PAPER} stroke={INK} strokeWidth={5} /><path d="M -14 4 Q 0 40 14 4 Z" fill={MANGA_SPOT} stroke={INK} strokeWidth={3} /></g>;
      default: return <path d="M -22 40 L -22 -6 Q -22 -14 -14 -14 Q -8 -14 -8 -6 L -8 -36 Q -8 -44 0 -44 Q 8 -44 8 -36 L 8 -10 Q 8 -18 16 -18 Q 24 -18 24 -10 L 24 20 Q 24 40 10 40 Z" fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
    }
  };
  return (
    <Svg>
      {SENSES.map((_, k) => {
        const p = c01(t * 5 - k);
        if (p <= 0) return null;
        const px = cx + (k - 2) * gap;
        const sp = c01(taken * 5 - k);
        return (
          <g key={k} transform={`translate(${px} ${y}) scale(${0.6 + 0.4 * p})`} opacity={p}>
            <circle r={78} fill={PAPER} stroke={INK} strokeWidth={6} />
            {icon(k)}
            {sp > 0 && (
              <g transform={`rotate(${frame * 9})`} opacity={sp}>
                <path d="M 0 0 m 0 -6 a 6 6 0 1 1 -6 6 a 14 14 0 1 1 14 -14 a 24 24 0 1 1 -24 24 a 36 36 0 1 1 36 -36 a 50 50 0 1 1 -50 50" fill="none" stroke={MANGA_SPOT} strokeWidth={6} strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}
    </Svg>
  );
};
