import React from 'react';

// ============================================================================
// Shared paint for the Anime Pawn Shop (drawn in code, no 3D, no AI art).
// Everything is SVG in the shot's 1080 x 1920 frame. Characters are cel-shaded: a base colour, one hard
// shadow shape clipped to it, an ink line of varying weight, and a rim light on the side facing the door.
// ============================================================================

export const W = 1080;
export const H = 1920;

export const INK = '#170f14';
export const INK_SOFT = '#2a1d24';

/** the lamp (warm key light) and the door / glass case (cold rim light) */
export const LAMP = '#ffb45e';
export const LAMP_HOT = '#ffe2a8';
export const RIM = '#7fd7ff';

export const GOLD = '#e8c27a';
export const JADE = '#7fc08f';
export const BLOOD = '#b3161c';

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export type Viseme = 'closed' | 'mbp' | 'fv' | 'o' | 'ae' | 'wide';
export type MouthPose = { open: number; viseme: Viseme };
export type CharacterArtMode = 'code' | 'sheet';

export const CharacterArtCtx = React.createContext<CharacterArtMode>('code');
export const useCharacterArt = () => React.useContext(CharacterArtCtx);

/** an id that is unique per drawing instance (SVG ids are global in the page) */
export const useUid = (name: string) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return `${name}${id}`;
};

/** smooth 0..1..0 bump between a and b */
export const bump = (t: number, a: number, b: number) => {
  if (t <= a || t >= b) return 0;
  const k = (t - a) / (b - a);
  return Math.sin(k * Math.PI);
};

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);

/** 0..1 between frames a and b, eased */
export const ramp = (frame: number, a: number, b: number, ease: (k: number) => number = easeInOut) => {
  if (b <= a) return frame >= b ? 1 : 0;
  return ease(Math.min(1, Math.max(0, (frame - a) / (b - a))));
};

/** cheap deterministic noise in -1..1 */
export const wobble = (t: number, seed = 0) => Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed * 2.3) * 0.3 + Math.sin(t * 7.3 + seed * 0.7) * 0.1;

/** a soft round glow (radial gradient), for lamps, bokeh and light pools */
export const Glow: React.FC<{ cx: number; cy: number; r: number; color: string; opacity?: number; ry?: number }> = ({ cx, cy, r, color, opacity = 1, ry }) => {
  const id = useUid('glow');
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={color} stopOpacity={opacity} />
          <stop offset="35%" stopColor={color} stopOpacity={opacity * 0.45} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={r} ry={ry ?? r} fill={`url(#${id})`} />
    </>
  );
};

/** a shape with a hard cel shadow clipped inside it, and an ink outline on top */
export const Cel: React.FC<{
  d: string;
  fill: string;
  shade?: string;
  shadeD?: string;
  light?: string;
  lightD?: string;
  stroke?: string;
  sw?: number;
  children?: React.ReactNode;
}> = ({ d, fill, shade, shadeD, light, lightD, stroke = INK, sw = 5, children }) => {
  const id = useUid('cel');
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={fill} />
      <g clipPath={`url(#${id})`}>
        {shade && shadeD && <path d={shadeD} fill={shade} />}
        {light && lightD && <path d={lightD} fill={light} />}
        {children}
      </g>
      {sw > 0 && <path d={d} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />}
    </g>
  );
};

/** ink line (no fill) */
export const Line: React.FC<{ d: string; w?: number; color?: string; opacity?: number }> = ({ d, w = 4, color = INK, opacity = 1 }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />
);

/** a tapered brush stroke: a filled sliver from (x1,y1) to (x2,y2) bulging by `w` towards the control point */
export const Stroke: React.FC<{ from: [number, number]; via: [number, number]; to: [number, number]; w: number; color?: string; opacity?: number }> = ({ from, via, to, w, color = INK, opacity = 1 }) => {
  const [x1, y1] = from;
  const [cx, cy] = via;
  const [x2, y2] = to;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * w;
  const ny = (dx / len) * w;
  const d = `M ${x1} ${y1} Q ${cx + nx} ${cy + ny} ${x2} ${y2} Q ${cx - nx} ${cy - ny} ${x1} ${y1} Z`;
  return <path d={d} fill={color} opacity={opacity} />;
};
