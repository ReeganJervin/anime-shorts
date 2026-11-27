import React, { useId } from 'react';
import { random, useCurrentFrame } from 'remotion';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';
import { useViewBox } from '../widgets/size';

// Susanoo props: the warrior in stages, Perfect Susanoo's legs + sword, a mountain that splits,
// Itachi's Totsuka Blade and Yata Mirror, the storm-god card, and a body in pain.

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const useSafeId = () => useId().replace(/[^a-zA-Z0-9]/g, '');

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

/** A bone: thick ink stroke with a coloured core. */
const Bone: React.FC<{ d: string; color: string; w?: number }> = ({ d, color, w = 36 }) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={w * 0.56} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

/** Mirror a list of right-side points into one closed outline (top centre -> right side -> bottom centre -> left side). */
const mirrored = (pts: [number, number][]) => {
  const right = pts.map(([px, py]) => `${px} ${py}`);
  const left = [...pts].reverse().map(([px, py]) => `${-px} ${py}`);
  return `M ${right.join(' L ')} L ${left.join(' L ')} Z`;
};

const BODY = mirrored([
  [0, -930], [70, -935], [300, -965], [430, -905], [505, -640], [470, -390], [415, -310], [330, -380], [380, -640], [345, -790], [335, -320], [300, 0], [0, 0],
]);

/**
 * Susanoo forming around its user, centred on x with its waist at y.
 * `stage` 0..4: 0-1 ribs, 1-2 skeleton (skull + arms), 2-3 chakra body, 3-4 armour.
 * `perfect` adds armoured legs below the waist; `sword` (degrees, 0 = straight up) adds a blade in its right hand.
 */
export const SusanooWarrior: React.FC<{ x: number; y: number; size?: number; stage: number; color?: string; perfect?: boolean; sword?: number; opacity?: number }> = ({
  x, y, size = 900, stage, color = MANGA_SPOT, perfect = false, sword, opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const id = useSafeId();
  if (stage <= 0) return null;
  const rib = c01(stage);
  const skel = c01(stage - 1);
  const body = c01(stage - 2);
  const armour = c01(stage - 3);
  const glow = 0.88 + Math.sin(frame / 6) * 0.08;
  const s = size / 1040;
  const tone = `url(#tone${id})`;
  const hand: [number, number] = [-415, -330];
  return (
    <svg
      viewBox="-520 -1230 1040 1230"
      width={size}
      height={1230 * s}
      style={{ position: 'absolute', left: x - size / 2, top: y - 1230 * s, overflow: 'visible', opacity: Math.min(1, stage * 1.4) * glow * opacity }}
    >
      <defs>
        <pattern id={`tone${id}`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="6" cy="6" r="2.6" fill={INK} opacity={0.35} />
        </pattern>
      </defs>

      {/* legs (Perfect Susanoo) */}
      {perfect && (
        <g opacity={Math.max(body, armour)}>
          {[-1, 1].map((sd) => (
            <path
              key={sd}
              d={`M ${sd * 40} -10 L ${sd * 300} -10 L ${sd * 320} 360 L ${sd * 300} 700 L ${sd * 120} 700 L ${sd * 110} 360 Z`}
              fill={color}
              stroke={INK}
              strokeWidth={12}
              strokeLinejoin="round"
            />
          ))}
          {[-1, 1].map((sd) => (
            <path key={`t${sd}`} d={`M ${sd * 40} -10 L ${sd * 300} -10 L ${sd * 320} 360 L ${sd * 300} 700 L ${sd * 120} 700 L ${sd * 110} 360 Z`} fill={tone} />
          ))}
          {[-1, 1].map((sd) => (
            <g key={`k${sd}`} stroke={INK} strokeWidth={8} fill="none">
              <path d={`M ${sd * 112} 360 L ${sd * 320} 360`} />
              <ellipse cx={sd * 215} cy={360} rx={70} ry={46} fill={color} />
            </g>
          ))}
        </g>
      )}

      {/* chakra body: a translucent coloured giant around the bones */}
      {body > 0 && (
        <g opacity={body}>
          <ellipse cx={0} cy={-1060} rx={128} ry={138} fill={color} fillOpacity={0.3} stroke={INK} strokeWidth={10} />
          <path d={BODY} fill={color} fillOpacity={0.3} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <path d={BODY} fill={tone} />
        </g>
      )}

      {/* spine */}
      {Array.from({ length: 9 }, (_, i) => {
        const vy = -60 - i * 105;
        if (-vy > 980 * rib) return null;
        return <rect key={`v${i}`} x={-30} y={vy - 40} width={60} height={80} rx={18} fill={color} stroke={INK} strokeWidth={8} />;
      })}

      {/* ribs */}
      {Array.from({ length: 6 }, (_, i) => {
        const ry = -880 + i * 130;
        const shown = c01(rib * 7 - (5 - i));
        if (shown <= 0) return null;
        const w = (250 + i * 24) * shown;
        return [-1, 1].map((sd) => (
          <Bone
            key={`${i}${sd}`}
            color={color}
            d={`M ${sd * 26} ${ry} C ${sd * w * 0.55} ${ry - 50} ${sd * w * 1.02} ${ry + 30} ${sd * w * 0.9} ${ry + 150} C ${sd * w * 0.84} ${ry + 190} ${sd * w * 0.7} ${ry + 200} ${sd * w * 0.6} ${ry + 190}`}
          />
        ));
      })}

      {/* skeleton: collarbones, arms, hands, skull */}
      {skel > 0 && (
        <g opacity={skel}>
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <Bone color={color} d={`M ${sd * 30} -935 L ${sd * 350} -915`} w={32} />
              <Bone color={color} d={`M ${sd * 350} -915 L ${sd * 440} -630`} w={40} />
              <Bone color={color} d={`M ${sd * 440} -630 L ${sd * 415} -360`} w={34} />
              <circle cx={sd * 350} cy={-915} r={34} fill={color} stroke={INK} strokeWidth={8} />
              <circle cx={sd * 440} cy={-630} r={28} fill={color} stroke={INK} strokeWidth={8} />
              {[-30, -10, 10, 30].map((f) => (
                <Bone key={f} color={color} d={`M ${sd * 415} -350 L ${sd * (415 + f)} -290`} w={16} />
              ))}
            </g>
          ))}
          <path d="M -105 -1080 Q -110 -1180 0 -1185 Q 110 -1180 105 -1080 Q 102 -1030 72 -1010 L 60 -965 L -60 -965 L -72 -1010 Q -102 -1030 -105 -1080 Z" fill={color} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <ellipse cx={-42} cy={-1070} rx={26} ry={22} fill={INK} />
          <ellipse cx={42} cy={-1070} rx={26} ry={22} fill={INK} />
          <path d="M -40 -985 L 40 -985 M -20 -1000 L -20 -968 M 0 -1000 L 0 -968 M 20 -1000 L 20 -968" stroke={INK} strokeWidth={6} />
        </g>
      )}

      {/* armour: helmet with horns, glowing eyes, shoulder plates, chest plate, skirt plates */}
      {armour > 0 && (
        <g opacity={armour}>
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <path d={`M ${sd * 110} -1130 Q ${sd * 190} -1170 ${sd * 210} -1250 Q ${sd * 230} -1160 ${sd * 140} -1090 Z`} fill={color} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
              <path d={`M ${sd * 250} -980 Q ${sd * 400} -1030 ${sd * 480} -900 L ${sd * 470} -820 Q ${sd * 380} -900 ${sd * 260} -880 Z`} fill={color} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
              <path d={`M ${sd * 270} -880 Q ${sd * 390} -890 ${sd * 470} -820 L ${sd * 460} -750 Q ${sd * 380} -810 ${sd * 285} -800 Z`} fill={color} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
              <path d={`M ${sd * 270} -880 Q ${sd * 390} -890 ${sd * 470} -820 L ${sd * 460} -750 Q ${sd * 380} -810 ${sd * 285} -800 Z`} fill={tone} />
            </g>
          ))}
          <path d="M -140 -1050 Q -150 -1205 0 -1210 Q 150 -1205 140 -1050 L 120 -980 L 40 -1020 L 0 -960 L -40 -1020 L -120 -980 Z" fill={color} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <path d="M -140 -1050 Q -150 -1205 0 -1210 Q 150 -1205 140 -1050 L 120 -980 L 40 -1020 L 0 -960 L -40 -1020 L -120 -980 Z" fill={tone} />
          <path d="M 0 -1205 L 0 -1100" stroke={INK} strokeWidth={8} />
          <path d="M -90 -1075 L -30 -1060 L -40 -1048 L -92 -1058 Z M 90 -1075 L 30 -1060 L 40 -1048 L 92 -1058 Z" fill={PAPER} stroke={INK} strokeWidth={5} />
          <path d="M -270 -900 Q 0 -960 270 -900 L 250 -420 Q 0 -370 -250 -420 Z" fill={color} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          {[-780, -660, -540].map((ly) => (
            <path key={ly} d={`M ${-255} ${ly} Q 0 ${ly - 40} 255 ${ly}`} fill="none" stroke={INK} strokeWidth={7} />
          ))}
          <path d="M 0 -930 L 0 -400" stroke={INK} strokeWidth={7} />
          <path d="M -270 -900 Q 0 -960 270 -900 L 250 -420 Q 0 -370 -250 -420 Z" fill={tone} opacity={0.6} />
          {[-1, 1].map((sd) =>
            [0, 1].map((k) => (
              <path
                key={`${sd}${k}`}
                d={`M ${sd * (20 + k * 140)} -410 L ${sd * (150 + k * 140)} -405 L ${sd * (160 + k * 150)} -60 L ${sd * (30 + k * 140)} -70 Z`}
                fill={color}
                stroke={INK}
                strokeWidth={9}
                strokeLinejoin="round"
              />
            )),
          )}
        </g>
      )}
      {/* sword, held in front */}
      {sword !== undefined && (
        <g transform={`rotate(${sword} ${hand[0]} ${hand[1]})`} opacity={Math.max(skel, 0.6)}>
          <path d={`M ${hand[0] - 30} ${hand[1]} L ${hand[0] - 44} ${hand[1] - 1050} L ${hand[0]} ${hand[1] - 1180} L ${hand[0] + 44} ${hand[1] - 1050} L ${hand[0] + 30} ${hand[1]} Z`} fill={color} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
          <path d={`M ${hand[0]} ${hand[1] - 40} L ${hand[0]} ${hand[1] - 1120}`} stroke={PAPER} strokeWidth={8} opacity={0.8} />
          <rect x={hand[0] - 80} y={hand[1] - 30} width={160} height={34} rx={10} fill={INK} />
        </g>
      )}

    </svg>
  );
};

/** A mountain (base centre x, y) that a slash cuts in two. `cut` 0..1: 0-0.3 the slash streak, 0.3-1 the top slides off. */
export const SplitMountain: React.FC<{ x: number; y: number; w?: number; cut: number }> = ({ x, y, w = 760, cut }) => {
  const id = useSafeId();
  const h = w * 0.78;
  const peak: [number, number] = [x + w * 0.04, y - h];
  // slash line from upper-left to lower-right across the mountain
  const ax = x - w * 0.7;
  const ay = y - h * 0.72;
  const bx = x + w * 0.7;
  const by = y - h * 0.3;
  const streak = c01(cut / 0.3);
  const slide = c01((cut - 0.3) / 0.7);
  const dx = slide * 130;
  const dy = slide * 60;
  const rock = `M ${x - w / 2} ${y} L ${x - w * 0.3} ${y - h * 0.45} L ${x - w * 0.2} ${y - h * 0.5} L ${x - w * 0.08} ${y - h * 0.82} L ${peak[0]} ${peak[1]} L ${x + w * 0.14} ${y - h * 0.78} L ${x + w * 0.24} ${y - h * 0.56} L ${x + w * 0.34} ${y - h * 0.4} L ${x + w / 2} ${y} Z`;
  const snow = `M ${x - w * 0.08} ${y - h * 0.82} L ${peak[0]} ${peak[1]} L ${x + w * 0.14} ${y - h * 0.78} L ${x + w * 0.09} ${y - h * 0.74} L ${x + w * 0.04} ${y - h * 0.79} L ${x - w * 0.01} ${y - h * 0.72} L ${x - w * 0.05} ${y - h * 0.78} Z`;
  const Rock = (
    <>
      <path d={rock} fill={PAPER} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      <path d={`M ${peak[0]} ${peak[1]} L ${x + w * 0.14} ${y - h * 0.78} L ${x + w * 0.24} ${y - h * 0.56} L ${x + w * 0.34} ${y - h * 0.4} L ${x + w / 2} ${y} L ${x + w * 0.05} ${y} Z`} fill={`url(#mt${id})`} />
      <path d={snow} fill={PAPER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    </>
  );
  return (
    <Svg>
      <defs>
        <pattern id={`mt${id}`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="6" cy="6" r="3" fill={INK} opacity={0.5} />
        </pattern>
        <clipPath id={`top${id}`}>
          <polygon points={`${ax} ${ay} ${bx} ${by} ${bx} ${y - h - 400} ${ax} ${y - h - 400}`} />
        </clipPath>
        <clipPath id={`bot${id}`}>
          <polygon points={`${ax} ${ay} ${bx} ${by} ${bx} ${y + 400} ${ax} ${y + 400}`} />
        </clipPath>
      </defs>
      <g clipPath={`url(#bot${id})`}>{Rock}</g>
      <g clipPath={`url(#top${id})`} transform={`translate(${dx} ${dy}) rotate(${slide * 6} ${x} ${y - h * 0.5})`}>
        {Rock}
      </g>
      {streak > 0 && slide < 1 && (
        <g opacity={1 - slide}>
          <line x1={ax} y1={ay} x2={ax + (bx - ax) * streak} y2={ay + (by - ay) * streak} stroke={INK} strokeWidth={34} strokeLinecap="round" />
          <line x1={ax} y1={ay} x2={ax + (bx - ax) * streak} y2={ay + (by - ay) * streak} stroke={PAPER} strokeWidth={16} strokeLinecap="round" />
        </g>
      )}
      {/* rubble falling from the cut */}
      {slide > 0 &&
        Array.from({ length: 9 }, (_, i) => {
          const px = ax + (bx - ax) * (0.25 + random(`rb${i}`) * 0.5);
          const py = ay + (by - ay) * ((px - ax) / (bx - ax)) + slide * (80 + random(`rc${i}`) * 220);
          const r = 10 + random(`rd${i}`) * 16;
          return <rect key={i} x={px - r} y={py - r} width={r * 2} height={r * 1.6} fill={INK} transform={`rotate(${random(`re${i}`) * 90} ${px} ${py})`} />;
        })}
    </Svg>
  );
};

/** The Totsuka Blade: a gourd with a flickering, flame-like blade rising from it. Gourd centred on (x, y). `t` 0..1 grows the blade. */
export const TotsukaBlade: React.FC<{ x: number; y: number; size?: number; t: number }> = ({ x, y, size = 900, t }) => {
  const frame = useCurrentFrame();
  if (t <= 0) return null;
  const len = size * 0.82 * t;
  const top = y - size * 0.16;
  const N = 18;
  const edge = (sd: number) =>
    Array.from({ length: N + 1 }, (_, i) => {
      const f = i / N;
      const wdt = size * 0.1 * Math.sin(Math.PI * (0.15 + f * 0.85)) * (1 - f * 0.6) + size * 0.012;
      const wav = Math.sin(f * 9 + frame / 3 + sd) * size * 0.018 * f;
      return `${x + sd * wdt + wav} ${top - f * len}`;
    });
  const blade = `M ${edge(-1).join(' L ')} L ${edge(1).reverse().join(' L ')} Z`;
  const core = Array.from({ length: N }, (_, i) => {
    const f = i / N;
    return `${x + Math.sin(f * 9 + frame / 3) * size * 0.012 * f} ${top - f * len * 0.92}`;
  }).join(' L ');
  return (
    <Svg>
      <path d={blade} fill={MANGA_SPOT} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d={`M ${core}`} fill="none" stroke={PAPER} strokeWidth={10} strokeLinecap="round" opacity={0.85} />
      {/* gourd */}
      <ellipse cx={x} cy={y + size * 0.1} rx={size * 0.13} ry={size * 0.12} fill={PAPER} stroke={INK} strokeWidth={10} />
      <ellipse cx={x} cy={y - size * 0.06} rx={size * 0.085} ry={size * 0.085} fill={PAPER} stroke={INK} strokeWidth={10} />
      <rect x={x - size * 0.06} y={y + size * 0.005} width={size * 0.12} height={size * 0.03} fill={MANGA_SPOT} stroke={INK} strokeWidth={6} />
      <rect x={x - size * 0.035} y={top - size * 0.01} width={size * 0.07} height={size * 0.04} rx={6} fill={INK} />
      <path d={`M ${x - size * 0.09} ${y + size * 0.12} Q ${x} ${y + size * 0.2} ${x + size * 0.09} ${y + size * 0.12}`} fill="none" stroke={INK} strokeWidth={5} opacity={0.5} />
    </Svg>
  );
};

/** The Yata Mirror: a round shield. Centred on (x, y). `t` 0..1 pops it in; `hit` 0..1 flashes a ripple across it. */
export const YataMirror: React.FC<{ x: number; y: number; r?: number; t: number; hit?: number }> = ({ x, y, r = 260, t, hit = 0 }) => {
  if (t <= 0) return null;
  const R = r * (0.6 + 0.4 * t);
  return (
    <Svg opacity={c01(t * 2)}>
      <circle cx={x} cy={y} r={R} fill={PAPER} stroke={INK} strokeWidth={14} />
      <circle cx={x} cy={y} r={R * 0.86} fill="none" stroke={MANGA_SPOT} strokeWidth={R * 0.12} />
      <circle cx={x} cy={y} r={R * 0.86} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="4 10" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <circle key={i} cx={x + Math.cos(a) * R * 0.86} cy={y + Math.sin(a) * R * 0.86} r={R * 0.07} fill={PAPER} stroke={INK} strokeWidth={5} />;
      })}
      <circle cx={x} cy={y} r={R * 0.7} fill="none" stroke={INK} strokeWidth={6} />
      <circle cx={x} cy={y} r={R * 0.18} fill={MANGA_SPOT} stroke={INK} strokeWidth={8} />
      {/* shine */}
      <path d={`M ${x - R * 0.45} ${y - R * 0.1} L ${x - R * 0.1} ${y - R * 0.45}`} stroke={INK} strokeWidth={6} opacity={0.35} strokeLinecap="round" />
      <path d={`M ${x - R * 0.35} ${y + R * 0.08} L ${x + R * 0.08} ${y - R * 0.35}`} stroke={INK} strokeWidth={4} opacity={0.25} strokeLinecap="round" />
      {hit > 0 && hit < 1 && <circle cx={x} cy={y} r={R * (0.2 + hit * 0.9)} fill="none" stroke={INK} strokeWidth={10 * (1 - hit)} />}
    </Svg>
  );
};

/** A crescent moon. */
export const CrescentMoon: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 110 }) => (
  <Svg>
    <path d={`M ${x} ${y - r} A ${r} ${r} 0 1 0 ${x} ${y + r} A ${r * 0.75} ${r * 0.9} 0 1 1 ${x} ${y - r} Z`} fill={PAPER} stroke={INK} strokeWidth={10} strokeLinejoin="round" transform={`rotate(-20 ${x} ${y})`} />
  </Svg>
);

/** Storm: an ink cloud with rain and a flickering lightning bolt. */
export const StormCloud: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 260 }) => {
  const frame = useCurrentFrame();
  const s = size / 260;
  const on = Math.floor(frame / 5) % 3 !== 2;
  const puffs: [number, number, number][] = [[-80, 10, 62], [-20, -30, 78], [60, -10, 70], [100, 25, 52], [10, 30, 60]];
  return (
    <Svg>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {Array.from({ length: 7 }, (_, i) => {
          const rx = -100 + i * 32;
          const off = ((frame * 6 + i * 40) % 140);
          return <line key={i} x1={rx - off * 0.3} y1={70 + off} x2={rx - 10 - off * 0.3} y2={100 + off} stroke={INK} strokeWidth={5} opacity={0.5} />;
        })}
        {on && <polyline points="10,60 -30,150 15,150 -25,250" fill="none" stroke={INK} strokeWidth={26} strokeLinejoin="round" strokeLinecap="round" />}
        {on && <polyline points="10,60 -30,150 15,150 -25,250" fill="none" stroke={MANGA_SPOT} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />}
        {puffs.map(([px, py, pr], i) => (
          <circle key={i} cx={px} cy={py} r={pr} fill={INK} stroke={INK} strokeWidth={10} />
        ))}
        {puffs.map(([px, py, pr], i) => (
          <circle key={`p${i}`} cx={px} cy={py - 6} r={pr - 12} fill="#3a3a44" />
        ))}
      </g>
    </Svg>
  );
};

const PERSON =
  'M 150 22 C 186 22 204 50 204 80 C 204 112 186 136 150 136 C 114 136 96 112 96 80 C 96 50 114 22 150 22 Z M 128 140 L 172 140 L 176 158 Q 232 164 244 196 L 284 352 Q 290 372 272 376 Q 258 378 254 362 L 222 252 L 214 330 L 226 584 L 186 600 L 156 400 L 144 400 L 114 600 L 74 584 L 86 330 L 78 252 L 46 362 Q 42 378 28 376 Q 10 372 16 352 L 56 196 Q 68 164 124 158 Z';

/** A body with red pain cracks spreading through it and pain spikes around it. Centred on (x, y). `t` 0..1. */
export const PainBody: React.FC<{ x: number; y: number; size?: number; t: number }> = ({ x, y, size = 900, t }) => {
  const frame = useCurrentFrame();
  const id = useSafeId();
  const cracks = Array.from({ length: 10 }, (_, i) => {
    let px = 150 + (random(`pb${i}`) - 0.5) * 40;
    let py = 230 + (random(`pc${i}`) - 0.5) * 60;
    const pts = [`${px},${py}`];
    const ang = (i / 10) * Math.PI * 2;
    for (let k = 0; k < 7; k++) {
      px += Math.cos(ang) * 30 + (random(`px${i}${k}`) - 0.5) * 36;
      py += Math.sin(ang) * 42 + (random(`py${i}${k}`) - 0.5) * 36;
      pts.push(`${px},${py}`);
    }
    return pts.join(' ');
  });
  const jit = (Math.floor(frame / 3) % 2) * 3;
  return (
    <svg viewBox="0 0 300 600" width={size * 0.5} height={size} style={{ position: 'absolute', left: x - size * 0.25, top: y - size / 2, overflow: 'visible' }}>
      <defs>
        <clipPath id={`pb${id}`}>
          <path d={PERSON} />
        </clipPath>
      </defs>
      {/* pain spikes */}
      {t > 0.2 &&
        Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 + 0.2;
          const r1 = 170 + jit;
          const r2 = 210 + jit;
          const cx = 150;
          const cy = 300;
          return (
            <polyline
              key={i}
              points={`${cx + Math.cos(a) * r1},${cy + Math.sin(a) * r1 * 1.6} ${cx + Math.cos(a + 0.05) * (r1 + r2) / 2 + 8},${cy + Math.sin(a + 0.05) * ((r1 + r2) / 2) * 1.6} ${cx + Math.cos(a) * r2},${cy + Math.sin(a) * r2 * 1.6}`}
              fill="none"
              stroke={INK}
              strokeWidth={5}
              strokeLinecap="round"
              opacity={c01((t - 0.2) * 3)}
            />
          );
        })}
      <path d={PERSON} fill={PAPER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <g clipPath={`url(#pb${id})`}>
        {cracks.map((p, i) => (
          <polyline key={i} points={p} fill="none" stroke={MANGA_SPOT} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={500} strokeDashoffset={500 * (1 - c01(t * 1.3 - i * 0.04))} />
        ))}
      </g>
    </svg>
  );
};
