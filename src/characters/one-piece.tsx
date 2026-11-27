import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';

// One Piece: Monkey D. Luffy, Dracule Mihawk, his sword Yoru, a Devil Fruit, an Armament Haki fist,
// Logia bodies (smoke, sand, fire), the Observation eye and Conqueror's lightning.
// Drawn straight onto the frame (no <Stage>), so the red spot colour survives in manga style.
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
const STRAW = '#efd893';
const STRAW_LINE = '#b99a4a';

/** Monkey D. Luffy: big straw hat with a red band, thick messy black hair, round black eyes, the stitched scar under
 *  his left eye, a huge toothy grin, an open red shirt and the X scar on his chest.
 *  `stretch` 0..1 shoots his right arm out to the left like rubber.
 *  `nika` turns him into Gear Fifth: white flame-like hair and clothes, ringed eyes and a scarf of clouds. */
export const Luffy: React.FC<{ x: number; y: number; size?: number; stretch?: number; grin?: boolean; scale?: number; flip?: boolean; nika?: boolean }> = ({
  x, y, size = 700, stretch = 0, grin = true, scale = 1, flip = false, nika = false,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;
  const reach = stretch * 900;
  const wob = Math.sin(frame / 2) * 10 * stretch;
  const SCAR = '#a8584a';
  const strawLines = Array.from({ length: 22 }, (_, i) => {
    const a = Math.PI + (i / 21) * Math.PI;
    return `M ${300 + Math.cos(a) * 190} ${246 + Math.sin(a) * 26} L ${300 + Math.cos(a) * 268} ${246 + Math.sin(a) * 44}`;
  }).join(' ');
  return (
    <Svg>
      <g transform={place(x, y, size * scale, 700, 600, flip)}>
        {stretch > 0.01 && (
          <g>
            <path d={`M 150 610 Q ${150 - reach / 2} ${590 + wob} ${150 - reach} 600`} fill="none" stroke={INK} strokeWidth={62} strokeLinecap="round" />
            <path d={`M 150 610 Q ${150 - reach / 2} ${590 + wob} ${150 - reach} 600`} fill="none" stroke={SKIN} strokeWidth={50} strokeLinecap="round" />
            <circle cx={150 - reach - 20} cy={600} r={58} fill={SKIN} stroke={INK} strokeWidth={7} />
            <path d={`M ${150 - reach - 54} 584 L ${150 - reach - 30} 584 M ${150 - reach - 56} 604 L ${150 - reach - 30} 604 M ${150 - reach - 54} 624 L ${150 - reach - 30} 624`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </g>
        )}
        {/* open red shirt with a collar, bare chest and the X scar */}
        <path d="M 30 720 Q 50 580 200 548 L 400 548 Q 550 580 570 720 Z" fill={nika ? PAPER : MANGA_SPOT} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 222 548 L 258 720 L 342 720 L 378 548 Z" fill={SKIN} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 200 548 L 258 640 L 236 548 Z M 400 548 L 342 640 L 364 548 Z" fill={nika ? '#d9d9de' : '#b51e26'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 270 618 L 330 690 M 330 618 L 270 690" stroke={SCAR} strokeWidth={9} strokeLinecap="round" />
        <rect x={278} y={470} width={44} height={86} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
        {/* ears */}
        <path d="M 178 360 Q 150 352 152 388 Q 156 420 184 414 Z M 422 360 Q 450 352 448 388 Q 444 420 416 414 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* round face */}
        <path d="M 176 318 Q 176 250 300 246 Q 424 250 424 318 Q 430 432 360 480 Q 300 508 240 480 Q 170 432 176 318 Z" fill={SKIN} stroke={INK} strokeWidth={6} />
        {/* Gear Fifth: a scarf of clouds round his neck and white hair rising like flames */}
        {nika && (
          <g>
            {[[170, 560, 46], [222, 536, 40], [300, 548, 44], [378, 536, 40], [430, 560, 46], [120, 600, 38], [480, 600, 38]].map(([cx, cy, r]) => (
              <circle key={cx} cx={cx} cy={cy} r={r} fill={PAPER} stroke={INK} strokeWidth={5} />
            ))}
            {/* hair flames: tongues out of both sides of the head and a crest rising over the hat */}
            <path d="M 186 250 Q 96 226 74 300 Q 108 290 118 318 Q 52 336 62 424 Q 104 384 134 402 Q 110 452 156 486 L 196 330 Z" fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 414 250 Q 504 226 526 300 Q 492 290 482 318 Q 548 336 538 424 Q 496 384 466 402 Q 490 452 444 486 L 404 330 Z" fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 196 140 Q 196 60 242 30 Q 246 74 270 70 Q 276 10 316 -6 Q 316 52 340 60 Q 366 20 400 26 Q 384 70 404 140 Z" fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          </g>
        )}
        {/* thick messy hair: tufts out past the ears, jagged bangs over the forehead */}
        <path d="M 150 250 L 132 330 L 166 312 L 150 380 L 186 336 L 196 300 L 214 330 L 226 290 L 250 326 L 266 286 L 288 330 L 304 288 L 326 328 L 340 286 L 362 326 L 376 290 L 388 332 L 404 300 L 414 336 L 450 380 L 434 312 L 468 330 L 450 250 Z" fill={nika ? PAPER : INK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* straw hat: tall crown, thick red band, wide brim with straw lines */}
        <g transform="rotate(-3 300 240)">
          <path d="M 176 236 Q 168 94 300 84 Q 432 94 424 236 Z" fill={STRAW} stroke={INK} strokeWidth={6} />
          <path d="M 220 120 Q 300 106 380 120 M 200 160 Q 300 146 400 160" fill="none" stroke={STRAW_LINE} strokeWidth={4} />
          <path d="M 178 186 Q 300 172 422 186 L 424 236 L 176 236 Z" fill={MANGA_SPOT} stroke={INK} strokeWidth={5} />
          <ellipse cx={300} cy={246} rx={286} ry={52} fill={STRAW} stroke={INK} strokeWidth={6} />
          <path d={strawLines} stroke={STRAW_LINE} strokeWidth={3} />
          <path d="M 176 238 Q 300 252 424 238" fill="none" stroke={INK} strokeWidth={4} />
        </g>
        {/* thin brows and big round black eyes */}
        {grin ? (
          <path d="M 226 330 Q 250 322 274 330 M 326 330 Q 350 322 374 330" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        ) : (
          <path d="M 222 318 L 278 340 M 378 318 L 322 340" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        )}
        {[252, 348].map((cx) =>
          nika ? (
            <g key={cx}>
              <ellipse cx={cx} cy={372} rx={22} ry={26} fill="#ffffff" stroke={INK} strokeWidth={5} />
              <circle cx={cx} cy={372} r={13} fill="none" stroke={MANGA_SPOT} strokeWidth={5} />
              <circle cx={cx} cy={372} r={5} fill={INK} />
            </g>
          ) : (
            <g key={cx}>
              <ellipse cx={cx} cy={372} rx={17} ry={24} fill={INK} />
              <ellipse cx={cx - 5} cy={362} rx={6} ry={8} fill="#ffffff" />
              <circle cx={cx + 6} cy={384} r={3} fill="#ffffff" />
            </g>
          ),
        )}
        {/* stitched scar under his left eye */}
        <path d="M 326 410 Q 350 420 378 408" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <path d="M 334 404 L 336 420 M 348 408 L 349 424 M 362 406 L 362 421 M 374 402 L 373 416" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        <path d="M 300 398 L 296 414" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" />
        {grin ? (
          <g>
            <path d="M 222 430 Q 300 448 378 430 Q 366 504 300 506 Q 234 504 222 430 Z" fill="#6e1a20" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 228 434 Q 300 452 372 434 L 366 458 Q 300 472 234 458 Z" fill="#ffffff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <path d="M 264 486 Q 300 470 336 486 Q 320 500 300 500 Q 280 500 264 486 Z" fill="#c8474f" />
            <path d="M 214 426 Q 222 424 228 432 M 386 426 Q 378 424 372 432" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d="M 254 446 L 346 446 L 340 478 L 260 478 Z" fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 257 462 L 343 462 M 278 446 L 280 478 M 300 446 L 300 478 M 322 446 L 320 478" stroke={INK} strokeWidth={3} />
          </g>
        )}
      </g>
    </Svg>
  );
};

/** Dracule Mihawk: wide black hat with a white plume, sharp yellow hawk eyes, curled moustache and beard, black coat. */
export const Mihawk: React.FC<{ x: number; y: number; size?: number; scale?: number; glare?: number }> = ({ x, y, size = 700, scale = 1, glare = 0 }) => {
  if (scale <= 0.01) return null;
  return (
    <Svg>
      <g transform={place(x, y, size * scale)}>
        {/* black coat with a high collar, open shirt and the cross pendant */}
        <path d="M 30 720 Q 50 570 200 540 L 400 540 Q 550 570 570 720 Z" fill={INK} stroke={INK} strokeWidth={7} />
        <path d="M 170 520 L 230 720 M 430 520 L 370 720" stroke="#3a3a44" strokeWidth={10} />
        <path d="M 240 552 L 300 720 L 360 552 Z" fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d="M 300 600 L 300 690 M 278 622 L 322 622" stroke={STRAW_LINE} strokeWidth={9} strokeLinecap="round" />
        <rect x={268} y={470} width={64} height={90} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
        {/* head, narrow face */}
        <path d="M 196 330 Q 192 226 300 220 Q 408 226 404 330 Q 404 440 340 490 Q 300 510 260 490 Q 196 440 196 330 Z" fill={SKIN} stroke={INK} strokeWidth={6} />
        {/* black hair and sideburns */}
        <path d="M 192 260 Q 186 360 212 430 L 222 330 Z M 408 260 Q 414 360 388 430 L 378 330 Z" fill={INK} />
        {/* hat */}
        <path d="M 214 238 Q 214 120 300 110 Q 386 120 386 238 Z" fill={INK} stroke={INK} strokeWidth={6} />
        <ellipse cx={300} cy={240} rx={270} ry={46} fill={INK} stroke="#3a3a44" strokeWidth={6} />
        <path d="M 360 150 Q 470 60 560 120 Q 480 110 420 170 Q 470 150 520 170 Q 440 180 380 210 Z" fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* hawk eyes */}
        {[252, 348].map((cx, i) => (
          <g key={cx} transform={`translate(${cx} 372) scale(${i ? -1 : 1} 1)`}>
            <path d="M -38 4 Q -6 -20 38 -8 Q 14 14 -38 4 Z" fill="#fff6c9" stroke={INK} strokeWidth={5} />
            <circle cx={2} cy={-1} r={12} fill="#e3b33a" stroke={INK} strokeWidth={3} />
            <circle cx={2} cy={-1} r={4 + glare * 2} fill={INK} />
            <path d="M -42 -2 L 44 -22" stroke={INK} strokeWidth={8} strokeLinecap="round" />
            {[-26, -10, 6, 22].map((k) => (
              <circle key={k} cx={k} cy={-1} r={14} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.3} />
            ))}
          </g>
        ))}
        <path d="M 300 400 L 294 420 L 304 422" fill="none" stroke={SKIN_SHADE} strokeWidth={4} strokeLinecap="round" />
        {/* curled moustache and pointed beard */}
        <path d="M 300 440 Q 268 432 248 452 Q 262 440 272 450 Q 288 444 300 450 Q 312 444 328 450 Q 338 440 352 452 Q 332 432 300 440 Z" fill={INK} />
        <path d="M 286 470 Q 300 466 314 470 L 300 506 Z" fill={INK} />
      </g>
    </Svg>
  );
};

/** Yoru, Mihawk's Supreme Grade black blade, shaped like a cross. Drawn upright, hilt at top; (x, y) is its centre. */
export const Yoru: React.FC<{ x: number; y: number; size?: number; angle?: number; shine?: number }> = ({ x, y, size = 1100, angle = 0, shine = 0 }) => {
  const s = size / 1100;
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s}) translate(-100 -550)`}>
        {/* grip and pommel */}
        <rect x={84} y={0} width={32} height={170} rx={10} fill={INK} stroke={PAPER} strokeWidth={4} />
        {[30, 70, 110, 150].map((k) => <path key={k} d={`M 84 ${k} L 116 ${k + 20} M 116 ${k} L 84 ${k + 20}`} stroke={STRAW_LINE} strokeWidth={4} />)}
        <circle cx={100} cy={0} r={18} fill={STRAW} stroke={INK} strokeWidth={5} />
        {/* cross-shaped guard */}
        <path d="M 0 200 Q 100 160 200 200 L 200 228 Q 100 196 0 228 Z" fill={INK} stroke={PAPER} strokeWidth={4} />
        <path d="M 100 170 L 70 260 L 100 300 L 130 260 Z" fill={INK} stroke={PAPER} strokeWidth={4} />
        <circle cx={100} cy={232} r={12} fill={STRAW} stroke={INK} strokeWidth={4} />
        <circle cx={22} cy={212} r={9} fill={STRAW} />
        <circle cx={178} cy={212} r={9} fill={STRAW} />
        {/* long black blade */}
        <path d="M 74 290 L 126 290 L 120 1040 L 100 1100 L 80 1040 Z" fill={INK} stroke={PAPER} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 112 300 L 108 1040" stroke="#5a5a66" strokeWidth={5} />
        {shine > 0.01 && <path d={`M 104 ${300 + 760 * c01(shine) - 120} L 104 ${300 + 760 * c01(shine)}`} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={1 - Math.abs(shine - 0.5)} />}
      </g>
    </Svg>
  );
};

/** A plain katana outline for icons and rows of blades. (x, y) is the centre; `size` its length; `gold` marks it as Supreme Grade. */
export const Katana: React.FC<{ x: number; y: number; size?: number; angle?: number; gold?: boolean; opacity?: number }> = ({ x, y, size = 300, angle = -60, gold, opacity = 1 }) => {
  const s = size / 300;
  return (
    <Svg opacity={opacity}>
      <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
        <rect x={-150} y={-7} width={70} height={14} rx={5} fill={INK} />
        <rect x={-82} y={-20} width={10} height={40} rx={3} fill={gold ? MANGA_SPOT : INK} />
        <path d="M -72 -7 L 130 -9 Q 150 -6 152 2 L -72 7 Z" fill={PAPER} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
    </Svg>
  );
};

/** A Devil Fruit: a round fruit covered in swirls with a curly stem. `glow` 0..1 lights it red. */
export const DevilFruit: React.FC<{ x: number; y: number; size?: number; glow?: number; bite?: number; scale?: number }> = ({ x, y, size = 360, glow = 0, bite = 0, scale = 1 }) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;
  const r = (size / 2) * scale;
  const swirl = (cx: number, cy: number, k: number) => `M ${cx} ${cy} m ${-k} 0 a ${k} ${k} 0 1 1 ${k * 1.6} ${k * 0.4} a ${k * 0.6} ${k * 0.6} 0 1 1 ${-k * 0.9} ${-k * 0.4}`;
  const spots: [number, number, number][] = [[-0.45, -0.2, 0.22], [0.1, -0.35, 0.2], [0.45, 0.05, 0.22], [-0.2, 0.3, 0.24], [0.25, 0.45, 0.16], [-0.55, 0.3, 0.14]];
  return (
    <Svg>
      <defs>
        <clipPath id={`df-bite-${Math.round(x)}`}>
          <path d={`M ${x - r * 2} ${y - r * 2} H ${x + r * 2} V ${y + r * 2} H ${x - r * 2} Z M ${x + r * 1.05} ${y - r * 0.2} m ${-r * 0.5 * bite} 0 a ${r * 0.5 * bite} ${r * 0.5 * bite} 0 1 0 ${r * bite} 0 a ${r * 0.5 * bite} ${r * 0.5 * bite} 0 1 0 ${-r * bite} 0`} clipRule="evenodd" />
        </clipPath>
      </defs>
      {glow > 0.01 && <circle cx={x} cy={y} r={r * 1.5} fill={MANGA_SPOT} opacity={0.3 * c01(glow) * (0.8 + 0.2 * Math.sin(frame / 4))} />}
      <g clipPath={bite > 0.01 ? `url(#df-bite-${Math.round(x)})` : undefined}>
        <circle cx={x} cy={y} r={r} fill={PAPER} stroke={INK} strokeWidth={Math.max(5, r * 0.05)} />
        {spots.map(([dx, dy, k], i) => (
          <path key={i} d={swirl(x + dx * r, y + dy * r, k * r)} fill="none" stroke={INK} strokeWidth={Math.max(4, r * 0.035)} strokeLinecap="round" />
        ))}
      </g>
      <path d={`M ${x} ${y - r * 0.95} Q ${x - r * 0.1} ${y - r * 1.3} ${x + r * 0.2} ${y - r * 1.35} Q ${x + r * 0.42} ${y - r * 1.32} ${x + r * 0.32} ${y - r * 1.16}`} fill="none" stroke={INK} strokeWidth={Math.max(6, r * 0.07)} strokeLinecap="round" />
      <path d={`M ${x + r * 0.02} ${y - r * 1.1} Q ${x - r * 0.4} ${y - r * 1.4} ${x - r * 0.55} ${y - r * 1.08} Q ${x - r * 0.3} ${y - r * 1.02} ${x + r * 0.02} ${y - r * 1.1} Z`} fill={INK} />
    </Svg>
  );
};

/** A fist that hardens to shining black Armament Haki as `hard` goes 0 -> 1. */
export const HakiFist: React.FC<{ x: number; y: number; size?: number; hard?: number; scale?: number }> = ({ x, y, size = 360, hard = 1, scale = 1 }) => {
  if (scale <= 0.01) return null;
  const s = (size / 360) * scale;
  const h = c01(hard);
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x={-90} y={60} width={180} height={140} rx={20} fill={SKIN} stroke={INK} strokeWidth={7} />
        <rect x={-150} y={-120} width={300} height={200} rx={60} fill={SKIN} stroke={INK} strokeWidth={8} />
        <rect x={-90} y={60} width={180} height={140} rx={20} fill={INK} opacity={h} />
        <rect x={-150} y={-120} width={300} height={200} rx={60} fill={INK} opacity={h} />
        {[-75, 0, 75].map((k) => <path key={k} d={`M ${k} -118 L ${k} -30`} stroke={h > 0.5 ? '#5a5a66' : SKIN_SHADE} strokeWidth={6} strokeLinecap="round" />)}
        <path d="M -150 0 Q -60 30 30 0" fill="none" stroke={h > 0.5 ? '#5a5a66' : SKIN_SHADE} strokeWidth={6} />
        {h > 0.5 && <path d="M -110 -96 Q -40 -110 20 -100" stroke="#ffffff" strokeWidth={10} strokeLinecap="round" opacity={h - 0.3} />}
      </g>
    </Svg>
  );
};

const BODY =
  'M 150 22 C 186 22 204 50 204 80 C 204 112 186 136 150 136 C 114 136 96 112 96 80 C 96 50 114 22 150 22 Z M 128 140 L 172 140 L 176 158 Q 232 164 244 196 L 284 352 Q 290 372 272 376 Q 258 378 254 362 L 222 252 L 214 330 L 226 584 L 186 600 L 156 400 L 144 400 L 114 600 L 74 584 L 86 330 L 78 252 L 46 362 Q 42 378 28 376 Q 10 372 16 352 L 56 196 Q 68 164 124 158 Z';

/** A Logia body made of smoke, sand or fire. (x, y) is its centre, `size` its height; `t` 0..1 forms it; `hit` 0..1 dents it with Haki. */
export const LogiaBody: React.FC<{ kind: 'smoke' | 'sand' | 'fire'; x: number; y: number; size?: number; t?: number; label?: string }> = ({ kind, x, y, size = 520, t = 1, label }) => {
  const frame = useCurrentFrame();
  const k = c01(t);
  if (k <= 0) return null;
  const s = size / 600;
  const fill = kind === 'smoke' ? '#a4a9b2' : kind === 'sand' ? '#dcc690' : MANGA_SPOT;
  const id = `logia-${kind}-${Math.round(x)}`;
  return (
    <Svg opacity={k}>
      <defs>
        <clipPath id={id}>
          <path d={BODY} />
        </clipPath>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${s}) translate(-150 -300)`}>
        {/* what the body is made of, leaking out at the edges */}
        {kind === 'smoke' &&
          Array.from({ length: 16 }, (_, i) => {
            const a = random(`sm${i}`) * Math.PI * 2;
            const d = 150 + 60 * random(`sd${i}`);
            const drift = (frame / 2 + i * 9) % 60;
            return <circle key={i} cx={150 + Math.cos(a) * d * 0.7} cy={300 + Math.sin(a) * d * 1.6 - drift} r={26 + 14 * random(`sr${i}`)} fill={fill} opacity={0.55 - drift / 120} />;
          })}
        {kind === 'fire' &&
          Array.from({ length: 9 }, (_, i) => {
            const cx = 30 + i * 30;
            const hgt = 90 + 50 * Math.abs(Math.sin(frame / 4 + i));
            const top = (i === 4 ? 0 : i === 3 || i === 5 ? 60 : 160) - hgt * 0.4;
            return <path key={i} d={`M ${cx - 24} ${top + hgt} Q ${cx - 14} ${top + hgt * 0.4} ${cx} ${top} Q ${cx + 14} ${top + hgt * 0.4} ${cx + 24} ${top + hgt} Z`} fill={MANGA_SPOT} stroke={INK} strokeWidth={4} />;
          })}
        <path d={BODY} fill={fill} stroke={INK} strokeWidth={6} />
        <g clipPath={`url(#${id})`}>
          {kind === 'sand' &&
            Array.from({ length: 140 }, (_, i) => (
              <circle key={i} cx={random(`sx${i}`) * 300} cy={random(`sy${i}`) * 600} r={3 + random(`sz${i}`) * 3} fill={INK} opacity={0.35} />
            ))}
          {kind === 'smoke' &&
            Array.from({ length: 8 }, (_, i) => (
              <path key={i} d={`M -20 ${60 + i * 75 + Math.sin(frame / 8 + i) * 12} Q 80 ${30 + i * 75} 150 ${60 + i * 75} T 320 ${60 + i * 75}`} fill="none" stroke={PAPER} strokeWidth={6} opacity={0.6} />
            ))}
          {kind === 'fire' &&
            Array.from({ length: 6 }, (_, i) => (
              <path key={i} d={`M ${20 + i * 52} 600 Q ${10 + i * 52} ${420 - (i % 2) * 60} ${46 + i * 52} ${300 - Math.abs(Math.sin(frame / 5 + i)) * 60} Q ${60 + i * 52} ${440} ${70 + i * 52} 600 Z`} fill="#f7b267" opacity={0.75} />
            ))}
        </g>
        {label && (
          <text x={150} y={680} textAnchor="middle" fontFamily={SFX_FONT} fontSize={70} letterSpacing={2} fill={INK}>
            {label}
          </text>
        )}
      </g>
    </Svg>
  );
};

/** Observation Haki: an open eye with rings of sense spreading out. */
export const ObservationEye: React.FC<{ x: number; y: number; size?: number; t?: number }> = ({ x, y, size = 260, t = 1 }) => {
  const frame = useCurrentFrame();
  const s = size / 260;
  return (
    <Svg opacity={c01(t)}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {[0, 1, 2].map((i) => {
          const r = 110 + ((frame * 2 + i * 40) % 120);
          return <circle key={i} r={r} fill="none" stroke={INK} strokeWidth={4} opacity={0.5 * (1 - (r - 110) / 120)} />;
        })}
        <path d="M -120 0 Q 0 -90 120 0 Q 0 90 -120 0 Z" fill={PAPER} stroke={INK} strokeWidth={8} />
        <circle r={42} fill={INK} />
        <circle cx={-14} cy={-14} r={10} fill={PAPER} />
      </g>
    </Svg>
  );
};

/** Conqueror's Haki: black-and-red lightning bursting out of a centre. */
export const ConquerorBolts: React.FC<{ x: number; y: number; size?: number; t?: number }> = ({ x, y, size = 300, t = 1 }) => {
  const frame = useCurrentFrame();
  const k = c01(t);
  if (k <= 0) return null;
  const R = (size / 2) * k;
  const bolts = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 + frame / 30;
    let d = `M ${x} ${y}`;
    for (let j = 1; j <= 4; j++) {
      const rr = (R * j) / 4;
      const off = (j % 2 ? 1 : -1) * 0.22;
      d += ` L ${x + Math.cos(a + off) * rr} ${y + Math.sin(a + off) * rr}`;
    }
    return d;
  });
  return (
    <Svg>
      <circle cx={x} cy={y} r={R * 0.45} fill={INK} />
      {bolts.map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke={INK} strokeWidth={16} strokeLinejoin="round" />
          <path d={d} fill="none" stroke={MANGA_SPOT} strokeWidth={6} strokeLinejoin="round" />
        </g>
      ))}
    </Svg>
  );
};

const KATA_HAIR = '#5a1e2a';
const FUR = '#efe2cf';
const FUR_LINE = '#b8a688';

/** A ring of fur: a bumpy blob centred on (cx, cy). */
const furBlob = (cx: number, cy: number, rx: number, ry: number, bumps = 22, depth = 14) => {
  let d = '';
  for (let i = 0; i <= bumps * 4; i++) {
    const a = (i / (bumps * 4)) * Math.PI * 2;
    const r = 1 + (depth / Math.max(rx, ry)) * Math.abs(Math.sin((a * bumps) / 2));
    d += `${i ? 'L' : 'M'} ${cx + Math.cos(a) * rx * r} ${cy + Math.sin(a) * ry * r} `;
  }
  return d + 'Z';
};

/** Charlotte Katakuri: tall face with spiky maroon hair swept up, heavy brows over narrow eyes, and the thick fur scarf
 *  he keeps wrapped up to his nose to hide his mouth. Leather jacket over a tattooed chest.
 *  `sight` 0..1 makes his eyes glint red (seeing the future). */
export const Katakuri: React.FC<{ x: number; y: number; size?: number; sight?: number; scale?: number }> = ({ x, y, size = 700, sight = 0, scale = 1 }) => {
  if (scale <= 0.01) return null;
  return (
    <Svg>
      <g transform={place(x, y, size * scale)}>
        {/* leather jacket with spiked shoulders, tattooed chest */}
        <path d="M 10 720 Q 30 556 196 526 L 404 526 Q 570 556 590 720 Z" fill="#2b2b33" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 70 600 L 54 560 L 96 588 Z M 530 600 L 546 560 L 504 588 Z" fill={PAPER} stroke={INK} strokeWidth={4} />
        <path d="M 226 600 L 268 720 L 332 720 L 374 600 Z" fill={SKIN} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 252 640 Q 300 676 348 640 M 268 690 Q 300 708 332 690" fill="none" stroke={INK} strokeWidth={6} />
        {/* ears */}
        <ellipse cx={188} cy={330} rx={15} ry={26} fill={SKIN} stroke={INK} strokeWidth={5} />
        <ellipse cx={412} cy={330} rx={15} ry={26} fill={SKIN} stroke={INK} strokeWidth={5} />
        {/* long face (the scarf covers the jaw) */}
        <path d="M 194 300 Q 190 196 300 188 Q 410 196 406 300 L 404 460 L 196 460 Z" fill={SKIN} stroke={INK} strokeWidth={6} />
        {/* spiky hair swept up and back */}
        <path d="M 186 300 Q 176 240 198 210 L 170 150 L 226 180 L 220 100 L 268 160 L 290 70 L 316 156 L 352 80 L 360 168 L 414 118 L 400 200 L 432 196 Q 424 240 414 300 Q 402 232 300 222 Q 198 232 186 300 Z" fill={KATA_HAIR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 240 160 L 262 210 M 330 150 L 320 210 M 380 160 L 360 214" stroke="#7a3443" strokeWidth={5} strokeLinecap="round" />
        {/* heavy brows angled down, narrow eyes with creases */}
        <path d="M 212 292 L 282 316 L 280 304 L 214 280 Z M 388 292 L 318 316 L 320 304 L 386 280 Z" fill={INK} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        {[250, 350].map((cx, i) => (
          <g key={cx} transform={`translate(${cx} 336) scale(${i ? -1 : 1} 1)`}>
            <path d="M -32 2 L 30 -6 Q 22 10 -32 2 Z" fill="#ffffff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <circle cx={6} cy={-1} r={6} fill={sight > 0.5 ? MANGA_SPOT : INK} />
            <path d="M -26 16 Q 0 22 24 12 M -18 26 Q 0 30 16 24" fill="none" stroke={INK} strokeWidth={3} opacity={0.55} />
          </g>
        ))}
        {sight > 0.01 && [250, 350].map((cx) => <circle key={cx} cx={cx + 6} cy={335} r={24} fill={MANGA_SPOT} opacity={0.35 * c01(sight)} />)}
        {/* nose bridge just above the scarf */}
        <path d="M 300 330 L 300 384 L 288 396" fill="none" stroke={SKIN_SHADE} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        {/* the thick fur scarf, wrapped up to his nose */}
        <path d={furBlob(300, 500, 200, 104, 24, 16)} fill={FUR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={furBlob(300, 470, 150, 70, 18, 10)} fill="none" stroke={FUR_LINE} strokeWidth={4} />
        {Array.from({ length: 16 }, (_, i) => {
          const fx = 140 + (i % 8) * 46 + (i > 7 ? 22 : 0);
          const fy = 470 + (i > 7 ? 60 : 0);
          return <path key={i} d={`M ${fx} ${fy} q 6 -14 14 0 M ${fx + 8} ${fy + 18} q 6 -14 14 0`} fill="none" stroke={FUR_LINE} strokeWidth={3.5} strokeLinecap="round" />;
        })}
      </g>
    </Svg>
  );
};

/** A crowd of small ink figures in rows. `ko` 0..1 knocks them over (staggered); `chosen` lights one figure red. */
export const Crowd: React.FC<{ x?: number; y: number; w?: number; rows?: number; cols?: number; size?: number; ko?: number; chosen?: number; opacity?: number }> = ({
  x = 540, y, w = 980, rows = 4, cols = 12, size = 70, ko = 0, chosen = -1, opacity = 1,
}) => {
  const figs = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const fx = x - w / 2 + (c + 0.5 + (r % 2) * 0.5) * (w / (cols + 0.5));
      const fy = y + r * size * 1.05;
      const k = c01(ko * 1.6 - random(`ko${i}`) * 0.6);
      const red = i === chosen;
      const s = size * (0.8 + r * 0.08);
      figs.push(
        <g key={i} transform={`translate(${fx} ${fy}) rotate(${(random(`dir${i}`) > 0.5 ? 1 : -1) * 85 * k})`}>
          <rect x={-s * 0.26} y={-s * 0.75} width={s * 0.52} height={s * 0.75} rx={s * 0.2} fill={red ? MANGA_SPOT : '#2b2b33'} stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={-s * 0.95} r={s * 0.22} fill={red ? MANGA_SPOT : '#2b2b33'} stroke={INK} strokeWidth={3} />
        </g>,
      );
    }
  }
  return <Svg opacity={opacity}>{figs}</Svg>;
};
