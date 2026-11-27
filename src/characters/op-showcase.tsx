import React from 'react';
import { random, useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';

// ============================================================================
// ONE PIECE: MASTER HIGH-FIDELITY SHOWCASE LIBRARY
// Professional 2D Manga/Anime Art Style - Faithful to Canon References
// ============================================================================

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

const GOLD = '#ffd700';
const GOLD_LIGHT = '#fff59d';
const GOLD_DARK = '#b78103';
const FIRE_CORE = '#ffffff';
const FIRE_YELLOW = '#fed330';
const FIRE_ORANGE = '#fa8231';
const FIRE_RED = '#eb3b5a';
const LIGHTNING_CYAN = '#00d2d3';
const LIGHTNING_BLUE = '#54a0ff';
const SAND_LIGHT = '#f7d794';
const SAND_MID = '#e5b869';
const SAND_DARK = '#8c6828';
const QUAKE_NEON = '#6fe7ff';
const QUAKE_GLOW = '#38b6ff';

// ============================================================================
// 1. MASTER 3D DEVIL FRUITS (CANONICAL TO OFFICIAL REFERENCES)
// ============================================================================

export interface Fruit3DProps {
  x: number;
  y: number;
  size?: number;
  glow?: number;
  rotate?: number;
  levitate?: boolean;
  scale?: number;
  inline?: boolean;
}

/** The Gomu Gomu no Mi / Hito Hito no Mi, Model: Nika (ref_scene1.png) */
export const GomuGomuFruit3D: React.FC<Fruit3DProps> = ({
  x,
  y,
  size = 520,
  glow = 1,
  rotate = 0,
  levitate = true,
  scale = 1,
  inline = false,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;

  const floatY = levitate ? Math.sin(frame / 7) * 10 : 0;
  const pulse = Math.sin(frame / 4) * 0.12 + 0.88;
  const s = (size / 500) * scale;

  const scales = [
    { cx: -85, cy: -85, r: 40, rot: -22, sun: 0.9 },
    { cx: -15, cy: -110, r: 44, rot: 0, sun: 1.0 },
    { cx: 65, cy: -95, r: 42, rot: 25, sun: 0.85 },
    { cx: -125, cy: -30, r: 42, rot: -38, sun: 0.6 },
    { cx: -60, cy: -45, r: 48, rot: -12, sun: 0.8 },
    { cx: 18, cy: -55, r: 50, rot: 15, sun: 0.85 },
    { cx: 100, cy: -35, r: 44, rot: 35, sun: 0.65 },
    { cx: -140, cy: 35, r: 44, rot: -45, sun: 0.3 },
    { cx: -72, cy: 20, r: 52, rot: -15, sun: 0.45 },
    { cx: 0, cy: 12, r: 54, rot: 5, sun: 0.5 },
    { cx: 78, cy: 24, r: 50, rot: 20, sun: 0.4 },
    { cx: 135, cy: 40, r: 42, rot: 45, sun: 0.3 },
    { cx: -115, cy: 95, r: 42, rot: -35, sun: 0.15 },
    { cx: -48, cy: 85, r: 48, rot: -10, sun: 0.25 },
    { cx: 30, cy: 80, r: 50, rot: 15, sun: 0.25 },
    { cx: 100, cy: 100, r: 42, rot: 35, sun: 0.15 },
    { cx: -65, cy: 145, r: 38, rot: -20, sun: 0.05 },
    { cx: 0, cy: 150, r: 42, rot: 0, sun: 0.05 },
    { cx: 62, cy: 145, r: 38, rot: 20, sun: 0.05 },
  ];

  const content = (
    <g transform={`translate(${x} ${y + floatY}) rotate(${rotate}) scale(${s})`}>
      {glow > 0.01 && (
        <g opacity={glow}>
          <circle cx={0} cy={15} r={260 * pulse} fill="none" stroke={GOLD} strokeWidth={9} strokeDasharray="24 16" opacity={0.7} />
          <circle cx={0} cy={15} r={300 * (1.1 - pulse * 0.12)} fill="none" stroke={GOLD_LIGHT} strokeWidth={5} strokeDasharray="32 20" opacity={0.45} />
          <circle cx={0} cy={15} r={220} fill={GOLD} opacity={0.18 * pulse} />
          <circle cx={0} cy={15} r={150} fill="#ffffff" opacity={0.15 * pulse} />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * 30 + frame * 0.8) * (Math.PI / 180);
            return (
              <line
                key={i}
                x1={Math.cos(a) * 220}
                y1={Math.sin(a) * 220 + 15}
                x2={Math.cos(a) * 290}
                y2={Math.sin(a) * 290 + 15}
                stroke={GOLD}
                strokeWidth={4}
                opacity={0.5}
              />
            );
          })}
        </g>
      )}

      {/* Melon Silhouette Base */}
      <circle cx={0} cy={18} r={190} fill="#18072b" stroke={INK} strokeWidth={11} />
      <circle cx={0} cy={15} r={185} fill="#58248a" />

      {/* Volumetric Under-Shading */}
      <path
        d="M -160 50 C -120 160 30 200 120 160 C 180 120 185 40 185 15 C 185 110 120 195 0 200 C -120 195 -185 110 -185 15 C -185 25 -175 40 -160 50 Z"
        fill="#260942"
        opacity={0.9}
      />
      <ellipse cx={-15} cy={-60} rx={140} ry={95} fill="#8e44ad" opacity={0.5} />
      <ellipse cx={-10} cy={-85} rx={95} ry={55} fill="#ffd700" opacity={0.25} />

      {/* 3D Interlocking Scales with Karakusa Swirls */}
      {scales.map((sc, i) => {
        const baseColor = sc.sun > 0.7 ? '#8e44ad' : sc.sun > 0.3 ? '#6e2b96' : '#4e1970';
        const highlightColor = sc.sun > 0.7 ? '#fffae0' : sc.sun > 0.3 ? '#dcbaff' : '#aa7ce0';
        return (
          <g key={i} transform={`translate(${sc.cx} ${sc.cy}) rotate(${sc.rot})`}>
            <circle cx={2} cy={3} r={sc.r} fill="#1e0735" stroke="#120320" strokeWidth={5} />
            <circle cx={0} cy={0} r={sc.r - 2} fill={baseColor} />
            <path
              d={`M ${-sc.r * 0.75} ${-sc.r * 0.2} A ${sc.r - 3} ${sc.r - 3} 0 0 1 ${sc.r * 0.6} ${-sc.r * 0.45} A ${sc.r * 0.8} ${sc.r * 0.8} 0 0 0 ${-sc.r * 0.75} ${-sc.r * 0.2} Z`}
              fill={highlightColor}
              opacity={0.5 + sc.sun * 0.45}
            />
            <path
              d={`M 0 0 m ${-sc.r * 0.55} 0 a ${sc.r * 0.55} ${sc.r * 0.55} 0 1 1 ${sc.r * 0.9} ${sc.r * 0.22} a ${sc.r * 0.35} ${sc.r * 0.35} 0 1 1 ${-sc.r * 0.52} ${-sc.r * 0.22}`}
              fill="none"
              stroke="#1b052d"
              strokeWidth={5}
              strokeLinecap="round"
            />
            <path
              d={`M 0 0 m ${-sc.r * 0.55} 0 a ${sc.r * 0.55} ${sc.r * 0.55} 0 1 1 ${sc.r * 0.9} ${sc.r * 0.22}`}
              fill="none"
              stroke={highlightColor}
              strokeWidth={2.2}
              strokeLinecap="round"
              opacity={0.8}
            />
          </g>
        );
      })}

      {/* Woody Golden Stem with Calyx (ref_scene1.png) */}
      <g id="calyx-stem" transform="translate(0 -165)">
        <path d="M -30 20 L 0 -5 L 30 20 L 15 28 L -15 28 Z" fill="#4d531a" stroke={INK} strokeWidth={6} />
        <path d="M -45 18 Q 0 0 45 18 L 30 30 Q 0 10 -30 30 Z" fill="#757d25" stroke={INK} strokeWidth={5} />
        <path
          d="M 0 5
             C -10 -40 -45 -80 -10 -125
             C 25 -165 75 -135 70 -95
             C 65 -65 30 -75 35 -95
             C 40 -115 55 -115 45 -100"
          fill="none"
          stroke={INK}
          strokeWidth={26}
          strokeLinecap="round"
        />
        <path
          d="M 0 5
             C -10 -40 -45 -80 -10 -125
             C 25 -165 75 -135 70 -95
             C 65 -65 30 -75 35 -95
             C 40 -115 55 -115 45 -100"
          fill="none"
          stroke="#b89e38"
          strokeWidth={18}
          strokeLinecap="round"
        />
        <path
          d="M 0 5
             C -10 -40 -45 -80 -10 -125
             C 25 -165 75 -135 70 -95"
          fill="none"
          stroke="#fff176"
          strokeWidth={6}
          strokeLinecap="round"
        />
      </g>
    </g>
  );

  return inline ? content : <Svg>{content}</Svg>;
};

/** The Mera Mera no Mi (Flame-Flame Fruit) - Layered Flame Scales */
export const MeraMeraFruit3D: React.FC<Fruit3DProps> = ({
  x,
  y,
  size = 520,
  glow = 1,
  rotate = 0,
  scale = 1,
  inline = false,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;

  const floatY = Math.sin(frame / 6) * 9;
  const pulse = Math.sin(frame / 3.5) * 0.15 + 0.85;
  const s = (size / 500) * scale;

  const flamePetals = [
    { x: -90, y: -90, r: 42, rot: -40, c: FIRE_RED },
    { x: 0, y: -115, r: 46, rot: 0, c: FIRE_ORANGE },
    { x: 90, y: -90, r: 42, rot: 40, c: FIRE_RED },
    { x: -125, y: -30, r: 44, rot: -60, c: FIRE_RED },
    { x: -55, y: -45, r: 50, rot: -20, c: FIRE_ORANGE },
    { x: 55, y: -45, r: 50, rot: 20, c: FIRE_ORANGE },
    { x: 125, y: -30, r: 44, rot: 60, c: FIRE_RED },
    { x: -130, y: 40, r: 45, rot: -75, c: FIRE_RED },
    { x: -65, y: 30, r: 52, rot: -25, c: FIRE_ORANGE },
    { x: 0, y: 15, r: 54, rot: 0, c: FIRE_YELLOW },
    { x: 65, y: 30, r: 52, rot: 25, c: FIRE_ORANGE },
    { x: 130, y: 40, r: 45, rot: 75, c: FIRE_RED },
    { x: -95, y: 105, r: 44, rot: -45, c: FIRE_RED },
    { x: -35, y: 95, r: 48, rot: -15, c: FIRE_ORANGE },
    { x: 35, y: 95, r: 48, rot: 15, c: FIRE_ORANGE },
    { x: 95, y: 105, r: 44, rot: 45, c: FIRE_RED },
    { x: 0, y: 155, r: 42, rot: 0, c: FIRE_RED },
  ];

  const content = (
    <g transform={`translate(${x} ${y + floatY}) rotate(${rotate}) scale(${s})`}>
      {glow > 0.01 && (
        <g opacity={glow}>
          <circle cx={0} cy={15} r={270 * pulse} fill="none" stroke={FIRE_ORANGE} strokeWidth={8} strokeDasharray="20 16" opacity={0.65} />
          <circle cx={0} cy={15} r={230} fill={FIRE_RED} opacity={0.22 * pulse} />
          <circle cx={0} cy={15} r={160} fill={FIRE_YELLOW} opacity={0.25 * pulse} />
        </g>
      )}

      {/* Fiery Sphere Core */}
      <circle cx={0} cy={18} r={190} fill="#38070b" stroke={INK} strokeWidth={11} />
      <circle cx={0} cy={15} r={185} fill="#b71520" />
      <ellipse cx={0} cy={-20} rx={145} ry={110} fill="#fa8231" opacity={0.8} />
      <ellipse cx={0} cy={-45} rx={95} ry={65} fill="#fed330" opacity={0.9} />

      {/* Layered Flame Scales */}
      {flamePetals.map((fp, i) => (
        <g key={i} transform={`translate(${fp.x} ${fp.y}) rotate(${fp.rot})`}>
          <path
            d="M -30 20 C -40 -15 -20 -45 0 -65 C 20 -45 40 -15 30 20 C 15 35 -15 35 -30 20 Z"
            fill="#2d0508"
            stroke={INK}
            strokeWidth={5}
          />
          <path
            d="M -26 18 C -35 -12 -18 -38 0 -58 C 18 -38 35 -12 26 18 C 12 30 -12 30 -26 18 Z"
            fill={fp.c}
          />
          <path
            d="M -16 10 C -22 -10 -10 -25 0 -40 C 10 -25 22 -10 16 10 Z"
            fill={FIRE_YELLOW}
            opacity={0.85}
          />
          <path
            d="M 0 -10 m -12 0 a 12 12 0 1 1 20 4 a 6 6 0 1 1 -10 -4"
            fill="none"
            stroke="#ffffff"
            strokeWidth={2.8}
            strokeLinecap="round"
          />
        </g>
      ))}

      {/* Curled Green T-Stem */}
      <g id="mera-stem" transform="translate(0 -170)">
        <path d="M -35 25 Q 0 5 35 25 L 20 35 Q 0 15 -20 35 Z" fill="#2d6a4f" stroke={INK} strokeWidth={6} />
        <path
          d="M 0 10
             C -5 -35 -20 -60 0 -95
             C 15 -125 50 -125 65 -95
             C 75 -70 45 -65 50 -85"
          fill="none"
          stroke={INK}
          strokeWidth={24}
          strokeLinecap="round"
        />
        <path
          d="M 0 10
             C -5 -35 -20 -60 0 -95
             C 15 -125 50 -125 65 -95
             C 75 -70 45 -65 50 -85"
          fill="none"
          stroke="#52b788"
          strokeWidth={16}
          strokeLinecap="round"
        />
        <path
          d="M 0 10 C -5 -35 -20 -60 0 -95"
          fill="none"
          stroke="#b7e4c7"
          strokeWidth={5}
          strokeLinecap="round"
        />
      </g>
    </g>
  );

  return inline ? content : <Svg>{content}</Svg>;
};

/** The Gura Gura no Mi (Tremor-Tremor Fruit) - Seismic Slate Pear */
export const GuraGuraFruit3D: React.FC<Fruit3DProps> = ({
  x,
  y,
  size = 520,
  glow = 1,
  rotate = 0,
  scale = 1,
  inline = false,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;

  const floatY = Math.sin(frame / 6.5) * 8;
  const pulse = Math.sin(frame / 3) * 0.18 + 0.82;
  const s = (size / 500) * scale;

  const content = (
    <g transform={`translate(${x} ${y + floatY}) rotate(${rotate}) scale(${s})`}>
      {glow > 0.01 && (
        <g opacity={glow}>
          <circle cx={0} cy={15} r={280 * pulse} fill="none" stroke={QUAKE_NEON} strokeWidth={8} strokeDasharray="24 16" opacity={0.8} />
          <circle cx={0} cy={15} r={230} fill={QUAKE_GLOW} opacity={0.25 * pulse} />
        </g>
      )}

      {/* Pear/Calabash Base Contour */}
      <path
        d="M -90 -120
           C -150 -60 -185 20 -170 95
           C -150 180 -70 215 0 215
           C 70 215 150 180 170 95
           C 185 20 150 -60 90 -120
           C 50 -160 -50 -160 -90 -120 Z"
        fill="#0a1726"
        stroke={INK}
        strokeWidth={11}
      />
      <path
        d="M -85 -115
           C -145 -55 -178 22 -164 92
           C -145 172 -68 206 0 206
           C 68 206 145 172 164 92
           C 178 22 145 -55 85 -115
           C 46 -154 -46 -154 -85 -115 Z"
        fill="#1e3a5f"
      />
      <ellipse cx={-15} cy={-50} rx={110} ry={85} fill="#2f5d8a" opacity={0.8} />
      <ellipse cx={-20} cy={-85} rx={75} ry={50} fill="#4b86b4" opacity={0.9} />

      {/* Glowing Seismic Fault-line Fissures */}
      {[
        'M -120 40 L -70 20 L -30 65 L 15 35 L 75 75 L 135 45',
        'M -80 -45 L -35 -20 L 25 -55 L 85 -30 L 120 -60',
        'M -40 120 L 0 95 L 55 130 L 95 110',
        'M -20 -115 L 20 -95 L 0 -60',
      ].map((pathData, idx) => (
        <g key={idx}>
          <path d={pathData} fill="none" stroke="#06121e" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
          <path d={pathData} fill="none" stroke={QUAKE_GLOW} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <path d={pathData} fill="none" stroke={QUAKE_NEON} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <path d={pathData} fill="none" stroke="#ffffff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}

      {/* Pale Woody Stem */}
      <g id="gura-stem" transform="translate(0 -160)">
        <path
          d="M 0 5
             C -15 -35 -35 -70 -15 -110
             C 10 -140 45 -120 40 -90
             C 35 -65 15 -70 20 -85"
          fill="none"
          stroke={INK}
          strokeWidth={22}
          strokeLinecap="round"
        />
        <path
          d="M 0 5
             C -15 -35 -35 -70 -15 -110
             C 10 -140 45 -120 40 -90
             C 35 -65 15 -70 20 -85"
          fill="none"
          stroke="#90a4ae"
          strokeWidth={15}
          strokeLinecap="round"
        />
      </g>
    </g>
  );

  return inline ? content : <Svg>{content}</Svg>;
};

/** The Ope Ope no Mi (Op-Op Fruit) - Heart Shape with Swirls */
export const OpeOpeFruit3D: React.FC<Fruit3DProps> = ({
  x,
  y,
  size = 460,
  glow = 1,
  rotate = 0,
  scale = 1,
  inline = false,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;

  const floatY = Math.sin(frame / 5.5) * 8;
  const s = (size / 500) * scale;

  const content = (
    <g transform={`translate(${x} ${y + floatY}) rotate(${rotate}) scale(${s})`}>
      {glow > 0.01 && (
        <circle cx={0} cy={10} r={230} fill="#e84118" opacity={0.25} />
      )}

      {/* Heart Contour */}
      <path
        d="M 0 -70
           C -45 -150 -170 -130 -170 -20
           C -170 70 -45 145 0 210
           C 45 145 170 70 170 -20
           C 170 -130 45 -150 0 -70 Z"
        fill="#2b0507"
        stroke={INK}
        strokeWidth={11}
      />
      <path
        d="M 0 -65
           C -42 -142 -162 -122 -162 -20
           C -162 65 -42 138 0 200
           C 42 138 162 65 162 -20
           C 162 -122 42 -142 0 -65 Z"
        fill="#c23616"
      />
      <path
        d="M 0 -60 C -35 -130 -140 -110 -140 -20 C -140 45 -45 110 0 160 Z"
        fill="#e84118"
        opacity={0.8}
      />
      <ellipse cx={-50} cy={-50} rx={45} ry={30} fill="#ff7979" opacity={0.6} />

      {/* Swirls */}
      {[-80, -35, 35, 80, 0].map((cx, i) => (
        <path
          key={i}
          d={`M ${cx} ${-10 + (i % 2) * 60} m -18 0 a 18 18 0 1 1 30 6 a 9 9 0 1 1 -15 -6`}
          fill="none"
          stroke="#ffd32a"
          strokeWidth={4.5}
          strokeLinecap="round"
        />
      ))}

      {/* Green T-Stem */}
      <g id="ope-stem" transform="translate(0 -115)">
        <path d="M 0 10 L 0 -65 M -35 -65 L 35 -65" stroke={INK} strokeWidth={18} strokeLinecap="round" />
        <path d="M 0 10 L 0 -65 M -35 -65 L 35 -65" stroke="#4cd137" strokeWidth={11} strokeLinecap="round" />
      </g>
    </g>
  );

  return inline ? content : <Svg>{content}</Svg>;
};

/** The Goro Goro no Mi (Rumble-Rumble Fruit) - Golden Melon with Lightning Spikes */
export const GoroGoroFruit3D: React.FC<Fruit3DProps> = ({
  x,
  y,
  size = 460,
  glow = 1,
  rotate = 0,
  scale = 1,
  inline = false,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;

  const floatY = Math.sin(frame / 5) * 8;
  const s = (size / 500) * scale;

  const content = (
    <g transform={`translate(${x} ${y + floatY}) rotate(${rotate}) scale(${s})`}>
      {/* 8 Radiating Lightning Prongs */}
      {Array.from({ length: 8 }).map((_, i) => {
        const deg = i * 45;
        return (
          <g key={i} transform={`rotate(${deg})`}>
            <polygon points="-16,-160 0,-240 16,-160" fill="#fbc531" stroke={INK} strokeWidth={6} />
            <polygon points="-8,-160 0,-230 8,-160" fill="#fff200" />
          </g>
        );
      })}

      {/* Golden Base */}
      <circle cx={0} cy={0} r={165} fill="#443405" stroke={INK} strokeWidth={10} />
      <circle cx={0} cy={0} r={160} fill="#e1b12c" />
      <circle cx={-20} cy={-25} r={130} fill="#fbc531" />
      <ellipse cx={-40} cy={-50} rx={75} ry={45} fill="#fff200" opacity={0.7} />

      {/* Lightning Karakusa Swirls */}
      {[-70, 0, 70].map((cx, i) => (
        <g key={i} transform={`translate(${cx} ${-30 + (i % 2) * 50})`}>
          <circle cx={0} cy={0} r={28} fill="none" stroke="#715800" strokeWidth={5} />
          <path d="M -12 -12 L 0 0 L 12 -12 M 0 0 L 0 16" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />
        </g>
      ))}

      {/* Stem */}
      <path d="M 0 -160 L 0 -210" stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <path d="M 0 -160 L 0 -210" stroke="#4cd137" strokeWidth={11} strokeLinecap="round" />
    </g>
  );

  return inline ? content : <Svg>{content}</Svg>;
};

// ============================================================================
// 2. GRAND RECAP WALLPAPER (ALL DEVIL FRUITS MASTER MONTAGE)
// ============================================================================

export const FruitWallpaperGrand: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => {
  const frame = useCurrentFrame();

  return (
    <Svg>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {/* Radiating Sunburst Speedlines */}
        {Array.from({ length: 36 }).map((_, i) => {
          const a = (i * 10) * (Math.PI / 180);
          return (
            <line
              key={i}
              x1={Math.cos(a) * 160}
              y1={Math.sin(a) * 160}
              x2={Math.cos(a) * 620}
              y2={Math.sin(a) * 620}
              stroke="#ffd32a"
              strokeWidth={i % 2 === 0 ? 5 : 2}
              opacity={0.35}
            />
          );
        })}

        {/* Outer Ring Devil Fruits */}
        {/* Top-Left: Gura Gura no Mi (Tremor) */}
        <g transform="translate(-230 -210)">
          <GuraGuraFruit3D x={0} y={0} size={300} glow={0.6} levitate={false} inline={true} />
        </g>

        {/* Top-Right: Mera Mera no Mi (Flame) */}
        <g transform="translate(230 -210)">
          <MeraMeraFruit3D x={0} y={0} size={300} glow={0.6} levitate={false} inline={true} />
        </g>

        {/* Bottom-Left: Ope Ope no Mi (Op-Op) */}
        <g transform="translate(-220 220)">
          <OpeOpeFruit3D x={0} y={0} size={280} glow={0.6} levitate={false} inline={true} />
        </g>

        {/* Bottom-Right: Goro Goro no Mi (Rumble) */}
        <g transform="translate(220 220)">
          <GoroGoroFruit3D x={0} y={0} size={270} glow={0.6} levitate={false} inline={true} />
        </g>

        {/* Center Hero: Gomu Gomu no Mi / Nika */}
        <GomuGomuFruit3D x={0} y={0} size={460} glow={1.3} levitate={false} inline={true} />
      </g>
    </Svg>
  );
};

// ============================================================================
// 3. SCENE 2: KID LUFFY EATING (ref_scene2.png)
// ============================================================================

export const KidLuffyEating: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 840 }) => {
  const frame = useCurrentFrame();
  const chew = Math.sin(frame / 2.5) * 7;
  const s = size / 750;

  return (
    <Svg>
      <g transform={`translate(${x} ${y}) scale(${s}) translate(-360 -360)`}>
        {/* Wooden Pirate Treasure Chest */}
        <g id="treasure-chest" transform="translate(120 400)">
          <rect x={0} y={50} width={480} height={230} rx={16} fill="#4e342e" stroke={INK} strokeWidth={9} />
          <line x1={0} y1={125} x2={480} y2={125} stroke="#3e2723" strokeWidth={6} />
          <line x1={0} y1={195} x2={480} y2={195} stroke="#3e2723" strokeWidth={6} />
          <rect x={60} y={50} width={42} height={230} fill="#fbc02d" stroke={INK} strokeWidth={6} />
          {[80, 140, 200, 250].map((ry, i) => (
            <circle key={i} cx={81} cy={ry} r={4.5} fill="#827717" />
          ))}
          <rect x={378} y={50} width={42} height={230} fill="#fbc02d" stroke={INK} strokeWidth={6} />
          {[80, 140, 200, 250].map((ry, i) => (
            <circle key={i} cx={399} cy={ry} r={4.5} fill="#827717" />
          ))}
          {/* Lid thrown open backwards */}
          <path d="M -30 50 L 30 -60 L 510 -60 L 450 50 Z" fill="#3e2723" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <ellipse cx={240} cy={110} rx={26} ry={32} fill="#fbc02d" stroke={INK} strokeWidth={6} />
          <circle cx={240} cy={100} r={9} fill={INK} />
          <polygon points="235,100 245,100 248,126 232,126" fill={INK} />
        </g>

        {/* Kid Luffy (ref_scene2.png) */}
        <g id="kid-luffy" transform="translate(360 250)">
          {/* Straw Hat hanging behind his back */}
          <g transform="translate(110 90) rotate(25) scale(0.65)">
            <ellipse cx={0} cy={0} rx={120} ry={35} fill="#efd893" stroke={INK} strokeWidth={7} />
            <path d="M -60 -5 Q 0 -45 60 -5" fill="#c0392b" stroke={INK} strokeWidth={6} />
            <path d="M -60 -5 C -60 -60 60 -60 60 -5 Z" fill="#efd893" stroke={INK} strokeWidth={6} />
            {/* Cord */}
            <path d="M -80 0 Q -100 70 -60 110" fill="none" stroke="#2c3e50" strokeWidth={5} />
          </g>

          {/* Right Arm holding Bitten Fruit */}
          <path d="M 60 140 L 160 115 L 205 30" stroke="#f5d6ba" strokeWidth={44} strokeLinecap="round" />
          <circle cx={205} cy={30} r={34} fill="#f5d6ba" stroke={INK} strokeWidth={7} />

          {/* Bitten Gomu Gomu Fruit with Exposed Melon Interior */}
          <g transform="translate(245 -30) scale(0.62)">
            <circle cx={0} cy={0} r={165} fill="#562587" stroke={INK} strokeWidth={11} />
            {/* Large Bite Mark revealing Yellow Spiral Pulp */}
            <path d="M 50 -150 A 120 120 0 0 0 155 -10 A 165 165 0 0 0 50 -150 Z" fill="#fff9c4" stroke={INK} strokeWidth={9} />
            <path d="M 50 -150 A 120 120 0 0 0 155 -10 C 130 -60 95 -120 50 -150 Z" fill="#fbc02d" opacity={0.7} />
            {/* Seeds & spiral fibers */}
            {[-80, -20, -50, 10].map((cx, i) => (
              <path key={i} d={`M ${cx} ${-40 + i * 45} m -25 0 a 25 25 0 1 1 42 10`} fill="none" stroke="#2a0c45" strokeWidth={7} strokeLinecap="round" />
            ))}
            <circle cx={100} cy={-60} r={6} fill="#795548" />
            <circle cx={120} cy={-85} r={5} fill="#795548" />
            {/* Curled Stem */}
            <path d="M -20 -155 C -45 -200 -5 -235 25 -215" fill="none" stroke="#c8a834" strokeWidth={18} strokeLinecap="round" />
          </g>

          {/* White T-shirt with Navy Trim */}
          <path d="M -90 190 L -130 80 L 130 80 L 90 190 Z" fill="#ffffff" stroke={INK} strokeWidth={8} />
          <path d="M -50 80 Q 0 115 50 80 Z" fill="#1565c0" stroke={INK} strokeWidth={7} />
          <rect x={-24} y={35} width={48} height={55} fill="#e0b894" stroke={INK} strokeWidth={7} />

          {/* Head & GIANT Left Puffed Chewing Cheek (ref_scene2.png) */}
          <path
            d={`M -50 -60
               C -110 -50 -125 15 -105 55
               C -85 95 -30 90 0 85
               C 30 90 85 95 105 55
               C 125 15 110 -50 50 -60
               C 35 -100 -35 -100 -50 -60 Z`}
            fill="#f5d6ba"
            stroke={INK}
            strokeWidth={8}
            strokeLinejoin="round"
          />
          {/* Animated Chewing Bulge */}
          <ellipse cx={-65 + chew} cy={20} rx={48} ry={42} fill="#f5d6ba" stroke={INK} strokeWidth={6} />
          {/* Cheerful Red Blush Lines */}
          <line x1={-90 + chew} y1={12} x2={-75 + chew} y2={28} stroke="#e74c3c" strokeWidth={3.5} strokeLinecap="round" />
          <line x1={-80 + chew} y1={10} x2={-65 + chew} y2={26} stroke="#e74c3c" strokeWidth={3.5} strokeLinecap="round" />
          <line x1={-70 + chew} y1={8} x2={-55 + chew} y2={24} stroke="#e74c3c" strokeWidth={3.5} strokeLinecap="round" />

          {/* Bandage on Right Cheek (ref_scene2.png) */}
          <rect x={35} y={-8} width={42} height={20} rx={4} transform="rotate(12 56 2)" fill="#fff9c4" stroke="#d4ac0d" strokeWidth={3.5} />
          <line x1={45} y1={-5} x2={65} y2={12} stroke="#b7950b" strokeWidth={2.5} />
          <line x1={65} y1={-5} x2={45} y2={12} stroke="#b7950b" strokeWidth={2.5} />

          {/* Big Expressive Anime Eyes looking shocked at the taste */}
          <ellipse cx={-36} cy={-28} rx={20} ry={27} fill={INK} />
          <circle cx={-42} cy={-36} r={8} fill="#ffffff" />
          <circle cx={-30} cy={-20} r={4} fill="#ffffff" />
          <ellipse cx={36} cy={-28} rx={20} ry={27} fill={INK} />
          <circle cx={30} cy={-36} r={8} fill="#ffffff" />
          <circle cx={42} cy={-20} r={4} fill="#ffffff" />

          {/* Chewing mouth puckered sideways */}
          <path d="M -35 45 Q -5 70 30 40" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          {/* Food crumbs */}
          <circle cx={-15} cy={60} r={3} fill="#fbc02d" />
          <circle cx={15} cy={55} r={3} fill="#fbc02d" />

          {/* Spiky Messy Black Anime Hair */}
          <path
            d="M -95 -45
               C -130 -85 -110 -140 -70 -150
               C -65 -180 -25 -195 0 -195
               C 30 -195 70 -175 80 -150
               C 120 -135 130 -80 95 -45
               C 115 -5 95 45 80 35
               C 70 -10 60 -75 30 -95
               C -30 -95 -45 -10 -80 35
               C -95 45 -115 -5 -95 -45 Z"
            fill="#121216"
            stroke={INK}
            strokeWidth={8}
            strokeLinejoin="round"
          />
          {/* Hair Shine Tufts */}
          <path d="M -45 -150 Q 0 -175 45 -150" fill="none" stroke="#2c3e50" strokeWidth={5} strokeLinecap="round" />

          <text x={-165} y={-85} fontFamily={SFX_FONT} fontSize={56} fill={GOLD} stroke={INK} strokeWidth={4.5}>
            MUNCH!
          </text>
        </g>
      </g>
    </Svg>
  );
};

/** Deep Ocean Abyss (Scene 2) */
export const OceanicCurseVignette: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);

  return (
    <Svg opacity={p}>
      <defs>
        <linearGradient id="abyss-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0d2b45" />
          <stop offset="35%" stopColor="#08182b" />
          <stop offset="100%" stopColor="#02060d" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#abyss-grad)" />

      {[160, 380, 620, 860].map((rx, i) => (
        <polygon
          key={i}
          points={`${rx - 70},0 ${rx + 110},0 ${rx + 240},1920 ${rx - 160},1920`}
          fill="#38ada9"
          opacity={0.16 + Math.sin((frame + i * 20) / 8) * 0.08}
        />
      ))}

      {Array.from({ length: 32 }).map((_, i) => {
        const bx = (i * 37) % 1080;
        const speed = 3.5 + (i % 6);
        const by = 1920 - ((frame * speed + i * 70) % 2100);
        const br = 5 + (i % 14);
        return (
          <g key={i}>
            <circle cx={bx} cy={by} r={br} fill="none" stroke="#7efff5" strokeWidth={3} opacity={0.7} />
            <circle cx={bx - br * 0.3} cy={by - br * 0.3} r={br * 0.3} fill="#ffffff" opacity={0.8} />
          </g>
        );
      })}

      <g transform={`translate(540 ${840 + Math.sin(frame / 7) * 18}) scale(1.15)`}>
        <circle cx={0} cy={0} r={280} fill="none" stroke="#17c0eb" strokeWidth={3} strokeDasharray="30 20" opacity={0.25} />
        <path
          d="M -45 -120 C -90 -160 -130 -210 -150 -260 M 45 -120 C 90 -160 130 -210 150 -260 M -35 80 L -70 260 M 35 80 L 70 260"
          stroke="#050e1c"
          strokeWidth={42}
          strokeLinecap="round"
        />
        <path d="M -50 -120 L 50 -120 L 65 90 L -65 90 Z" fill="#050e1c" stroke="#000000" strokeWidth={8} />
        <circle cx={0} cy={-170} r={55} fill="#050e1c" stroke="#000000" strokeWidth={8} />
        <path d="M -45 -180 C -80 -220 -100 -270 -90 -310" stroke="#050e1c" strokeWidth={18} strokeLinecap="round" />
        <path d="M -30 -185 C -55 -230 -60 -280 -45 -315" stroke="#050e1c" strokeWidth={14} strokeLinecap="round" />
        {[{ dy: -240, r: 12 }, { dy: -290, r: 16 }, { dy: -350, r: 22 }, { dy: -420, r: 28 }].map((b, i) => (
          <circle key={i} cx={Math.sin((frame + i * 15) / 5) * 20} cy={b.dy} r={b.r} fill="none" stroke="#7efff5" strokeWidth={3.5} opacity={0.8} />
        ))}
      </g>
    </Svg>
  );
};

// ============================================================================
// 4. SCENE 4: AUTHENTIC 3-TIER ZOAN MASTERS (CHOPPER, LUCCI, KAIDO)
// ============================================================================

/** Detailed Zoan Masters 3-Tier Manga Panels (Scene 4) */
export const ZoanMastersShowcase: React.FC<{ t?: number }> = ({ t = 1 }) => {
  const frame = useCurrentFrame();

  return (
    <Svg opacity={c01(t)}>
      <g transform="translate(540 1040)">
        {/* ====================================================================
            TIER 1 (TOP): TONY TONY CHOPPER (ref_scene4.png)
            ==================================================================== */}
        <g transform="translate(0 -350)">
          <rect x={-470} y={-150} width={940} height={300} rx={22} fill="#2c1420" stroke={INK} strokeWidth={7} />
          <rect x={-464} y={-144} width={928} height={288} rx={18} fill="#4a152d" />
          <line x1={-464} y1={80} x2={464} y2={80} stroke="#f48fb1" strokeWidth={3} opacity={0.4} />

          {/* Sakura Petals */}
          {Array.from({ length: 8 }).map((_, i) => {
            const px = -420 + ((i * 110 + frame * 2) % 880);
            const py = -110 + Math.sin((frame + i * 20) / 8) * 35 + (i % 3) * 50;
            return <ellipse key={i} cx={px} cy={py} rx={8} ry={5} fill="#f48fb1" transform={`rotate(${i * 35 + frame} ${px} ${py})`} opacity={0.7} />;
          })}

          {/* LEFT: Authentic Anime Chopper Portrait */}
          <g transform="translate(-290 5) scale(0.85)">
            {/* Reindeer Antlers (Realistic Branched Tines) */}
            <path
              d="M -20 -80
                 C -55 -135 -115 -165 -135 -225
                 C -105 -215 -75 -185 -55 -145
                 C -40 -195 -60 -255 -35 -285
                 C -18 -250 -8 -200 -2 -165
                 C 15 -195 40 -225 65 -235
                 C 48 -180 15 -150 0 -80 Z"
              fill="#5d4037"
              stroke={INK}
              strokeWidth={7}
              strokeLinejoin="round"
            />
            {/* Right Antler */}
            <path
              d="M 20 -80
                 C 55 -135 115 -165 135 -225
                 C 105 -215 75 -185 55 -145
                 C 40 -195 60 -255 35 -285
                 C 18 -250 8 -200 2 -165
                 C -15 -195 -40 -225 -65 -235
                 C -48 -180 -15 -150 0 -80 Z"
              fill="#5d4037"
              stroke={INK}
              strokeWidth={7}
              strokeLinejoin="round"
            />

            {/* Doctor Hat (Pink with White Cross) */}
            <path d="M -65 -45 L -55 -130 Q 0 -150 55 -130 L 65 -45 Z" fill="#d81b60" stroke={INK} strokeWidth={8} />
            <ellipse cx={0} cy={-45} rx={108} ry={34} fill="#ad1457" stroke={INK} strokeWidth={8} />
            <rect x={-50} y={-60} width={100} height={16} fill="#0288d1" stroke={INK} strokeWidth={4} />
            {/* White Cross */}
            <path d="M -22 -100 L 22 -100 M 0 -122 L 0 -78" stroke="#ffffff" strokeWidth={15} strokeLinecap="round" />

            {/* Fluffy Reindeer Ears */}
            <ellipse cx={-85} cy={-30} rx={24} ry={14} fill="#8d6e63" stroke={INK} strokeWidth={5} transform="rotate(-25 -85 -30)" />
            <ellipse cx={85} cy={-30} rx={24} ry={14} fill="#8d6e63" stroke={INK} strokeWidth={5} transform="rotate(25 85 -30)" />

            {/* Deer Face & Cheeks */}
            <path
              d="M -50 -10
                 C -85 0 -85 50 -60 75
                 C -35 100 35 100 60 75
                 C 85 50 85 0 50 -10 Z"
              fill="#8d6e63"
              stroke={INK}
              strokeWidth={7}
            />
            {/* Lighter Tan Muzzle */}
            <ellipse cx={0} cy={45} rx={36} ry={26} fill="#d7ccc8" stroke={INK} strokeWidth={4} />

            {/* Shiny Cobalt Blue Button Nose */}
            <ellipse cx={0} cy={30} rx={20} ry={14} fill="#00a8ff" stroke={INK} strokeWidth={5} />
            <ellipse cx={-5} cy={26} rx={5} ry={3} fill="#ffffff" />

            {/* Sparkly Anime Eyes */}
            <ellipse cx={-32} cy={10} rx={16} ry={22} fill={INK} />
            <circle cx={-36} cy={4} r={6} fill="#ffffff" />
            <circle cx={-28} cy={18} r={3} fill="#ffffff" />
            <ellipse cx={32} cy={10} rx={16} ry={22} fill={INK} />
            <circle cx={28} cy={4} r={6} fill="#ffffff" />
            <circle cx={36} cy={18} r={3} fill="#ffffff" />

            {/* Smiling Mouth with Tongue */}
            <path d="M -16 55 Q 0 75 16 55 Z" fill="#ff7675" stroke={INK} strokeWidth={4} strokeLinejoin="round" />

            {/* Striped Tank Top */}
            <path d="M -45 85 L 45 85 L 55 145 L -55 145 Z" fill="#ffd54f" stroke={INK} strokeWidth={7} />
            <line x1={-15} y1={85} x2={-15} y2={145} stroke="#ffffff" strokeWidth={9} />
            <line x1={15} y1={85} x2={15} y2={145} stroke="#ffffff" strokeWidth={9} />
          </g>

          {/* RIGHT: Typography Badges & Info */}
          <g transform="translate(-130 -10)">
            <rect x={0} y={-110} width={420} height={34} rx={8} fill="#ad1457" />
            <text x={15} y={-87} fill="#fce4ec" fontSize={20} fontWeight={900} letterSpacing={2}>
              STRAW HAT DOCTOR • REINDEER HYBRID
            </text>
            <text x={0} y={-30} fontFamily={SFX_FONT} fontSize={50} fill={GOLD} stroke={INK} strokeWidth={3}>
              TONY TONY CHOPPER
            </text>
            <text x={0} y={6} fill="#f48fb1" fontSize={25} fontWeight={900}>
              ヒトヒトの実 (HITO HITO NO MI)
            </text>
            <text x={0} y={42} fill={PAPER} fontSize={22} fontWeight={700}>
              • TYPE: ZOAN (HUMAN-HUMAN FRUIT)
            </text>
            <text x={0} y={74} fill="#ffd54f" fontSize={20} fontWeight={700}>
              • 7 RUMBLE BALL POINT TRANSFORMATIONS
            </text>
          </g>
        </g>

        {/* ====================================================================
            TIER 2 (MIDDLE): ROB LUCCI (LEOPARD HYBRID)
            ==================================================================== */}
        <g transform="translate(0 0)">
          <rect x={-470} y={-150} width={940} height={300} rx={22} fill="#18181b" stroke={INK} strokeWidth={7} />
          <rect x={-464} y={-144} width={928} height={288} rx={18} fill="#271c19" />
          <line x1={-464} y1={80} x2={464} y2={80} stroke="#ea580c" strokeWidth={3} opacity={0.4} />

          {/* LEFT: Menacing Leopard Hybrid Illustration */}
          <g transform="translate(-290 5) scale(0.85)">
            {/* Leopard Ears */}
            <polygon points="-65,-75 -35,-35 -80,-25" fill="#d97706" stroke={INK} strokeWidth={6} />
            <polygon points="65,-75 35,-35 80,-25" fill="#d97706" stroke={INK} strokeWidth={6} />

            {/* CP9 Fedora */}
            <ellipse cx={0} cy={-50} rx={105} ry={30} fill="#18181b" stroke={INK} strokeWidth={7} />
            <path d="M -52 -50 L -42 -120 L 42 -120 L 52 -50 Z" fill="#18181b" stroke={INK} strokeWidth={7} />
            <rect x={-48} y={-64} width={96} height={16} fill="#ffffff" />

            {/* Leopard Face & Muzzle */}
            <path
              d="M -48 -20
                 C -80 -10 -85 40 -60 75
                 C -38 105 38 105 60 75
                 C 85 40 80 -10 48 -20 Z"
              fill="#f59e0b"
              stroke={INK}
              strokeWidth={7}
            />
            {/* Cream Muzzle */}
            <ellipse cx={0} cy={55} rx={34} ry={24} fill="#fef3c7" stroke={INK} strokeWidth={4} />
            <polygon points="-10,40 10,40 0,50" fill={INK} />

            {/* Snarling Fangs */}
            <polygon points="-18,52 -10,70 -4,52" fill="#ffffff" stroke={INK} strokeWidth={2} />
            <polygon points="18,52 10,70 4,52" fill="#ffffff" stroke={INK} strokeWidth={2} />

            {/* Predatory Amber Slit Eyes */}
            <g transform="translate(-32 15)">
              <polygon points="-16,-6 14,0 -16,6" fill="#facc15" stroke={INK} strokeWidth={2} />
              <line x1={-3} y1={-5} x2={-3} y2={5} stroke={INK} strokeWidth={3.5} />
            </g>
            <g transform="translate(32 15)">
              <polygon points="16,-6 -14,0 16,6" fill="#facc15" stroke={INK} strokeWidth={2} />
              <line x1={3} y1={-5} x2={3} y2={5} stroke={INK} strokeWidth={3.5} />
            </g>

            {/* Rosette Spots */}
            {[-45, 45, -30, 30].map((dx, i) => (
              <circle key={i} cx={dx} cy={10 + i * 18} r={9} fill="none" stroke="#78350f" strokeWidth={5} strokeDasharray="14 8" />
            ))}

            {/* Slashing Razor Claws with Air Blade Lines */}
            <g transform="translate(0 75)">
              <path d="M -90 -10 L -60 65 M -55 0 L -25 75 M -20 5 L 10 80" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" />
              <path d="M 90 -10 L 60 65 M 55 0 L 25 75 M 20 5 L -10 80" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" />
            </g>
          </g>

          {/* RIGHT: Typography Badges & Info */}
          <g transform="translate(-130 -10)">
            <rect x={0} y={-110} width={420} height={34} rx={8} fill="#991b1b" />
            <text x={15} y={-87} fill="#fee2e2" fontSize={20} fontWeight={900} letterSpacing={2}>
              CP0 CHIEF AGENT • MASSACRE WEAPON
            </text>
            <text x={0} y={-30} fontFamily={SFX_FONT} fontSize={50} fill="#ef4444" stroke={INK} strokeWidth={3}>
              ROB LUCCI
            </text>
            <text x={0} y={6} fill="#f59e0b" fontSize={25} fontWeight={900}>
              ネコネコの実 モデル「豹」 (LEOPARD)
            </text>
            <text x={0} y={42} fill={PAPER} fontSize={22} fontWeight={700}>
              • TYPE: CARNIVOROUS ZOAN (CAT-CAT FRUIT)
            </text>
            <text x={0} y={74} fill="#fbbf24" fontSize={20} fontWeight={700}>
              • EXTREME PREDATORY SPEED & LETHALITY
            </text>
          </g>
        </g>

        {/* ====================================================================
            TIER 3 (BOTTOM): KAIDO (AZURE DRAGON HYBRID)
            ==================================================================== */}
        <g transform="translate(0 350)">
          <rect x={-470} y={-150} width={940} height={300} rx={22} fill="#091b29" stroke={INK} strokeWidth={7} />
          <rect x={-464} y={-144} width={928} height={288} rx={18} fill="#0d283e" />
          <line x1={-464} y1={80} x2={464} y2={80} stroke="#38bdf8" strokeWidth={3} opacity={0.4} />

          {/* LEFT: Azure Dragon Kaido Illustration */}
          <g transform="translate(-290 5) scale(0.85)">
            {/* Curved Notched Dragon Horns */}
            <path
              d="M -15 -60
                 C -65 -120 -115 -180 -105 -260
                 C -75 -205 -35 -145 0 -95 Z"
              fill="#e2e8f0"
              stroke={INK}
              strokeWidth={7}
            />
            <path
              d="M 15 -60
                 C 65 -120 115 -180 105 -260
                 C 75 -205 35 -145 0 -95 Z"
              fill="#e2e8f0"
              stroke={INK}
              strokeWidth={7}
            />
            {/* Horn striations */}
            {[-120, -160, -200].map((hy, i) => (
              <line key={i} x1={-55 - i * 15} y1={hy} x2={-35 - i * 15} y2={hy + 10} stroke="#78909c" strokeWidth={4} />
            ))}

            {/* Dragon Mane */}
            <path d="M -90 -40 C -130 5 -105 85 -75 130 L 75 130 C 105 85 130 5 90 -40 Z" fill="#0f172a" stroke={INK} strokeWidth={7} />

            {/* Azure Dragon Head & Scales */}
            <path
              d="M -45 -10
                 C -75 10 -70 65 -50 95
                 C -30 120 30 120 50 95
                 C 70 65 75 10 45 -10 Z"
              fill="#0284c7"
              stroke={INK}
              strokeWidth={8}
            />

            {/* Imperial Dragon Whiskers */}
            <path d="M -25 75 C -75 85 -120 120 -140 170" fill="none" stroke="#f97316" strokeWidth={7} strokeLinecap="round" />
            <path d="M 25 75 C 75 85 120 120 140 170" fill="none" stroke="#f97316" strokeWidth={7} strokeLinecap="round" />

            {/* Shimmering Dragon Scales */}
            {[-35, 0, 35].map((dx, i) => (
              <polygon key={i} points={`${dx},35 ${dx + 15},55 ${dx - 15},55`} fill="#38bdf8" stroke={INK} strokeWidth={3} />
            ))}

            {/* Glowing Fierce Red Eyes with Slits */}
            <g transform="translate(-26 15)">
              <circle cx={0} cy={0} r={12} fill="#ef4444" stroke={INK} strokeWidth={3.5} />
              <line x1={0} y1={-8} x2={0} y2={8} stroke="#ffffff" strokeWidth={3} />
            </g>
            <g transform="translate(26 15)">
              <circle cx={0} cy={0} r={12} fill="#ef4444" stroke={INK} strokeWidth={3.5} />
              <line x1={0} y1={-8} x2={0} y2={8} stroke="#ffffff" strokeWidth={3} />
            </g>

            {/* Homuragumo Flaming Clouds */}
            <path
              d="M -100 70 Q 0 125 100 70 Q 130 35 90 25 Q 0 65 -90 25 Z"
              fill="#f97316"
              stroke="#ea580c"
              strokeWidth={5}
              opacity={0.9}
            />
          </g>

          {/* RIGHT: Typography Badges & Info */}
          <g transform="translate(-130 -10)">
            <rect x={0} y={-110} width={420} height={34} rx={8} fill="#0369a1" />
            <text x={15} y={-87} fill="#e0f2fe" fontSize={20} fontWeight={900} letterSpacing={2}>
              EMPEROR OF THE SEA • STRONGEST CREATURE
            </text>
            <text x={0} y={-30} fontFamily={SFX_FONT} fontSize={50} fill="#38bdf8" stroke={INK} strokeWidth={3}>
              KAIDO OF THE BEASTS
            </text>
            <text x={0} y={6} fill="#f97316" fontSize={25} fontWeight={900}>
              ウオウオの実 モデル「青龍」 (AZURE DRAGON)
            </text>
            <text x={0} y={42} fill={PAPER} fontSize={22} fontWeight={700}>
              • TYPE: MYTHICAL ZOAN (FISH-FISH FRUIT)
            </text>
            <text x={0} y={74} fill="#38bdf8" fontSize={20} fontWeight={700}>
              • INVULNERABLE SCALES • FLAME BREATH
            </text>
          </g>
        </g>
      </g>
    </Svg>
  );
};

// ============================================================================
// 5. SCENE 5: AUTHENTIC 3-TIER LOGIA MASTERS (ACE, ENEL, CROCODILE)
// ============================================================================

/** Detailed Logia Masters 3-Tier Manga Panels (Scene 5 - ref_image.png) */
export const LogiaMastersShowcase: React.FC<{ t?: number }> = ({ t = 1 }) => {
  const frame = useCurrentFrame();

  return (
    <Svg opacity={c01(t)}>
      <g transform="translate(540 1040)">
        {/* ====================================================================
            TIER 1 (TOP): PORTGAS D. ACE (ref_image.png)
            ==================================================================== */}
        <g transform="translate(0 -350)">
          <rect x={-470} y={-150} width={940} height={300} rx={22} fill="#2d0d08" stroke={INK} strokeWidth={7} />
          <rect x={-464} y={-144} width={928} height={288} rx={18} fill="#54160d" />
          <line x1={-464} y1={80} x2={464} y2={80} stroke="#f97316" strokeWidth={3} opacity={0.4} />

          {/* LEFT: Authentic Anime Ace Portrait */}
          <g transform="translate(-290 5) scale(0.85)">
            {/* Swirling Fire Columns in Background */}
            {Array.from({ length: 6 }).map((_, i) => {
              const h = 220 + Math.sin((frame + i * 8) / 3) * 45;
              return (
                <path
                  key={i}
                  d={`M ${-60 + i * 24} 120
                     Q ${-40 + i * 24} ${120 - h * 0.6} ${-50 + i * 24} ${120 - h}
                     Q ${-20 + i * 24} ${120 - h * 0.4} ${-30 + i * 24} 120 Z`}
                  fill={i % 3 === 0 ? '#ff4757' : i % 3 === 1 ? '#ffa502' : '#ffffff'}
                  opacity={0.85}
                />
              );
            })}

            {/* Cowboy Hat with Badges */}
            <ellipse cx={0} cy={-95} rx={100} ry={36} fill="#d35400" stroke={INK} strokeWidth={7} />
            <path d="M -50 -95 L -42 -160 L 42 -160 L 50 -95 Z" fill="#d35400" stroke={INK} strokeWidth={7} />
            <rect x={-48} y={-107} width={96} height={14} fill="#2980b9" />
            {/* The 2 Iconic Badges */}
            <circle cx={-24} cy={-127} r={13} fill="#ff4757" stroke={INK} strokeWidth={3} />
            <circle cx={24} cy={-127} r={13} fill="#2ed573" stroke={INK} strokeWidth={3} />

            {/* Chiseled Anime Head */}
            <path
              d="M -38 -75
                 C -55 -35 -50 5 -35 35
                 L 0 55
                 L 35 35
                 C 50 5 55 -35 38 -75 Z"
              fill="#edd1ba"
              stroke={INK}
              strokeWidth={6}
            />
            {/* Wavy Raven Black Hair Tufts */}
            <path d="M -48 -80 L -35 -35 L -25 -65 M 48 -80 L 35 -35 L 25 -65" stroke={INK} strokeWidth={6} strokeLinecap="round" />

            {/* Almond Anime Eyes with Intense Focus */}
            <g transform="translate(-24 -15)">
              <ellipse cx={0} cy={0} rx={12} ry={9} fill="#ffffff" stroke={INK} strokeWidth={3.5} />
              <circle cx={1} cy={0} r={6} fill="#3e2723" />
              <circle cx={2} cy={-2} r={2} fill="#ffffff" />
              <path d="M -14 -8 L 12 -4" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            </g>
            <g transform="translate(24 -15)">
              <ellipse cx={0} cy={0} rx={12} ry={9} fill="#ffffff" stroke={INK} strokeWidth={3.5} />
              <circle cx={-1} cy={0} r={6} fill="#3e2723" />
              <circle cx={-2} cy={-2} r={2} fill="#ffffff" />
              <path d="M 14 -8 L -12 -4" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            </g>

            {/* Signature Freckles across nose bridge */}
            <circle cx={-18} cy={-2} r={2.5} fill="#8d6e63" />
            <circle cx={-10} cy={1} r={2.5} fill="#8d6e63" />
            <circle cx={10} cy={1} r={2.5} fill="#8d6e63" />
            <circle cx={18} cy={-2} r={2.5} fill="#8d6e63" />

            {/* Pirate Smirk */}
            <path d="M -14 26 Q 0 38 18 26" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />

            {/* Red Bead Necklace on Muscular Collarbone */}
            {[-30, -15, 0, 15, 30].map((bx, i) => (
              <circle key={i} cx={bx} cy={65 + Math.abs(bx) * 0.25} r={9} fill="#c0392b" stroke={INK} strokeWidth={3} />
            ))}
          </g>

          {/* RIGHT: Typography Badges & Info */}
          <g transform="translate(-130 -10)">
            <rect x={0} y={-110} width={420} height={34} rx={8} fill="#c2410c" />
            <text x={15} y={-87} fill="#ffedd5" fontSize={20} fontWeight={900} letterSpacing={2}>
              2ND DIVISION COMMANDER • FIRE FIST
            </text>
            <text x={0} y={-30} fontFamily={SFX_FONT} fontSize={50} fill="#ffa502" stroke={INK} strokeWidth={3}>
              PORTGAS D. ACE
            </text>
            <text x={0} y={6} fill="#f97316" fontSize={25} fontWeight={900}>
              メラメラの実 (MERA MERA NO MI)
            </text>
            <text x={0} y={42} fill={PAPER} fontSize={22} fontWeight={700}>
              • TYPE: LOGIA (FLAME-FLAME FRUIT)
            </text>
            <text x={0} y={74} fill="#fde047" fontSize={20} fontWeight={700}>
              • COMPLETE INTANGIBILITY • CREATES LIVING FIRE
            </text>
          </g>
        </g>

        {/* ====================================================================
            TIER 2 (MIDDLE): GOD ENEL (ref_image.png)
            ==================================================================== */}
        <g transform="translate(0 0)">
          <rect x={-470} y={-150} width={940} height={300} rx={22} fill="#0b172a" stroke={INK} strokeWidth={7} />
          <rect x={-464} y={-144} width={928} height={288} rx={18} fill="#112240" />
          <line x1={-464} y1={80} x2={464} y2={80} stroke="#00d2d3" strokeWidth={3} opacity={0.4} />

          {/* LEFT: God Enel with Tomoe Drums Illustration */}
          <g transform="translate(-290 5) scale(0.85)">
            {/* Drum Ring Wheel with 4 Tomoe Drums */}
            <circle cx={0} cy={-75} r={140} fill="none" stroke="#334155" strokeWidth={14} />
            {[-110, -45, 45, 110].map((dx, i) => (
              <g key={i} transform={`translate(${dx} ${-75 + (Math.abs(dx) > 80 ? 45 : -35)})`}>
                <circle cx={0} cy={0} r={24} fill="#facc15" stroke={INK} strokeWidth={5} />
                <circle cx={-3} cy={-3} r={6} fill={INK} />
                <path d="M -3 -3 Q 7 5 3 11" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
              </g>
            ))}

            {/* Crackling Lightning Bolts */}
            <path d="M 0 -75 L 75 -25 L 35 30 L 110 80" fill="none" stroke={LIGHTNING_CYAN} strokeWidth={9} strokeLinecap="round" />
            <path d="M 0 -75 L 75 -25 L 35 30 L 110 80" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />

            {/* White Du-rag & Face */}
            <ellipse cx={0} cy={-70} rx={50} ry={60} fill="#fef08a" stroke={INK} strokeWidth={6} />
            <ellipse cx={0} cy={-98} rx={52} ry={28} fill="#ffffff" stroke={INK} strokeWidth={6} />

            {/* Sharp God-like Anime Eyes */}
            <g transform="translate(-20 -60)">
              <line x1={-12} y1={-4} x2={12} y2={0} stroke={INK} strokeWidth={4} strokeLinecap="round" />
              <ellipse cx={0} cy={4} rx={7} ry={5} fill="#1e293b" />
            </g>
            <g transform="translate(20 -60)">
              <line x1={12} y1={-4} x2={-12} y2={0} stroke={INK} strokeWidth={4} strokeLinecap="round" />
              <ellipse cx={0} cy={4} rx={7} ry={5} fill="#1e293b" />
            </g>

            {/* Super Long Earlobes with Gold Weights */}
            <line x1={-42} y1={-50} x2={-42} y2={55} stroke="#fef08a" strokeWidth={15} strokeLinecap="round" />
            <circle cx={-42} cy={65} r={14} fill={GOLD} stroke={INK} strokeWidth={4.5} />
            <line x1={42} y1={-50} x2={42} y2={55} stroke="#fef08a" strokeWidth={15} strokeLinecap="round" />
            <circle cx={42} cy={65} r={14} fill={GOLD} stroke={INK} strokeWidth={4.5} />

            {/* Arrogant Smirk */}
            <path d="M -16 -40 Q 0 -28 16 -40" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </g>

          {/* RIGHT: Typography Badges & Info */}
          <g transform="translate(-130 -10)">
            <rect x={0} y={-110} width={420} height={34} rx={8} fill="#0891b2" />
            <text x={15} y={-87} fill="#cffafe" fontSize={20} fontWeight={900} letterSpacing={2}>
              GOD OF SKYPIEA • 200,000,000 VOLTS
            </text>
            <text x={0} y={-30} fontFamily={SFX_FONT} fontSize={50} fill={LIGHTNING_CYAN} stroke={INK} strokeWidth={3}>
              GOD ENEL
            </text>
            <text x={0} y={6} fill="#fde047" fontSize={25} fontWeight={900}>
              ゴロゴロの実 (GORO GORO NO MI)
            </text>
            <text x={0} y={42} fill={PAPER} fontSize={22} fontWeight={700}>
              • TYPE: LOGIA (RUMBLE-RUMBLE FRUIT)
            </text>
            <text x={0} y={74} fill="#67e8f9" fontSize={20} fontWeight={700}>
              • LIGHTNING SPEED TRAVEL • OMNISCIENT MANTRA
            </text>
          </g>
        </g>

        {/* ====================================================================
            TIER 3 (BOTTOM): SIR CROCODILE (ref_image.png)
            ==================================================================== */}
        <g transform="translate(0 350)">
          <rect x={-470} y={-150} width={940} height={300} rx={22} fill="#1f1508" stroke={INK} strokeWidth={7} />
          <rect x={-464} y={-144} width={928} height={288} rx={18} fill="#3b2b16" />
          <line x1={-464} y1={80} x2={464} y2={80} stroke="#f7d794" strokeWidth={3} opacity={0.4} />

          {/* LEFT: Sir Crocodile Illustration */}
          <g transform="translate(-290 5) scale(0.85)">
            {/* Fur Coat Collar */}
            <path d="M -65 -30 C -110 20 -100 95 -70 125 L 70 125 C 100 95 110 20 65 -30 Z" fill="#1e293b" stroke={INK} strokeWidth={8} />

            {/* Slicked Back Head */}
            <path
              d="M -35 -75
                 C -50 -40 -45 0 -30 25
                 L 0 45
                 L 30 25
                 C 45 0 50 -40 35 -75 Z"
              fill="#edd1ba"
              stroke={INK}
              strokeWidth={6}
            />
            <path d="M -42 -90 C -42 -135 42 -135 42 -90 Z" fill="#0f172a" stroke={INK} strokeWidth={6} />

            {/* Cold Narrowed Eyes under Heavy Brow */}
            <g transform="translate(-18 -42)">
              <line x1={-14} y1={-5} x2={12} y2={0} stroke={INK} strokeWidth={5} strokeLinecap="round" />
              <ellipse cx={0} cy={3} rx={6} ry={4} fill="#2c3e50" />
            </g>
            <g transform="translate(18 -42)">
              <line x1={14} y1={-5} x2={-12} y2={0} stroke={INK} strokeWidth={5} strokeLinecap="round" />
              <ellipse cx={0} cy={3} rx={6} ry={4} fill="#2c3e50" />
            </g>

            {/* Horizontal Stitched Scar across face */}
            <line x1={-42} y1={-20} x2={42} y2={-20} stroke="#991b1b" strokeWidth={6} strokeLinecap="round" />
            {[-28, -12, 0, 12, 28].map((sx, i) => (
              <line key={i} x1={sx} y1={-27} x2={sx} y2={-13} stroke="#450a0a" strokeWidth={3} strokeLinecap="round" />
            ))}

            {/* Smoking Cigar */}
            <line x1={8} y1={12} x2={38} y2={20} stroke="#d97706" strokeWidth={8} strokeLinecap="round" />
            <circle cx={40} cy={21} r={3.5} fill="#ef4444" />
            {/* Smoke wisp */}
            <path d="M 42 18 Q 55 5 45 -15 Q 60 -30 50 -45" fill="none" stroke="#94a3b8" strokeWidth={3.5} strokeLinecap="round" opacity={0.65} />

            {/* Polished Golden Hook */}
            <g transform="translate(50 15)">
              <path d="M 0 0 C 60 0 60 -75 10 -75 C -15 -75 -15 -45 10 -45" fill="none" stroke={GOLD} strokeWidth={15} strokeLinecap="round" />
              <path d="M 0 0 C 60 0 60 -75 10 -75" fill="none" stroke={GOLD_LIGHT} strokeWidth={5} strokeLinecap="round" />
            </g>
          </g>

          {/* RIGHT: Typography Badges & Info */}
          <g transform="translate(-130 -10)">
            <rect x={0} y={-110} width={420} height={34} rx={8} fill="#b45309" />
            <text x={15} y={-87} fill="#fef3c7" fontSize={20} fontWeight={900} letterSpacing={2}>
              WARLORD OF THE SEA • BAROQUE WORKS
            </text>
            <text x={0} y={-30} fontFamily={SFX_FONT} fontSize={50} fill={SAND_LIGHT} stroke={INK} strokeWidth={3}>
              SIR CROCODILE
            </text>
            <text x={0} y={6} fill="#f59e0b" fontSize={25} fontWeight={900}>
              スナスナの実 (SUNA SUNA NO MI)
            </text>
            <text x={0} y={42} fill={PAPER} fontSize={22} fontWeight={700}>
              • TYPE: LOGIA (SAND-SAND FRUIT)
            </text>
            <text x={0} y={74} fill="#fde68a" fontSize={20} fontWeight={700}>
              • DESERT INTANGIBILITY • MOISTURE ABSORPTION
            </text>
          </g>
        </g>
      </g>
    </Svg>
  );
};
