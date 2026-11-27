import React from 'react';
import { useCurrentFrame } from 'remotion';
import { useViewBox } from '../widgets/size';
import { INK, MANGA_SPOT, PAPER } from '../widgets/theme';

// ============================================================================
// ONE PIECE: DEVIL FRUIT SERIES MASTER VISUAL LIBRARY
// Reusable template & hero assets for "Devil Fruits Explained"
// ============================================================================

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

const GOLD = '#f5c538';
const GOLD_LIGHT = '#ffea85';
const QUAKE_NEON = '#6fe7ff';
const QUAKE_GLOW = '#38b6ff';
const QUAKE_DEEP = '#10528a';

export interface GuraGuraFruitProps {
  x: number;
  y: number;
  size?: number;
  glow?: number;
  rotate?: number;
  levitate?: boolean;
  scale?: number;
  inline?: boolean;
}

/** The Gura Gura no Mi (Tremor-Tremor Fruit) - Master Hero Asset:
 *  - Official One Piece Magazine Vol. 20 design
 *  - Bulbous pear/calabash shape with tectonic stone texture
 *  - Muted earthy turquoise and slate grey-blue body with volumetric lighting
 *  - Intricately etched Karakusa spiral grooves with glowing seismic fissures
 *  - Gnarled moss-green stem with curly T-crown
 *  - Concentric vibrating seismic shockwave halos and levitation particles
 */
export const GuraGuraFruit: React.FC<GuraGuraFruitProps> = ({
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

  const floatY = levitate ? Math.sin(frame / 8) * 9 : 0;
  const pulse = Math.sin(frame / 5) * 0.12 + 0.88;
  const s = (size / 450) * scale;

  const content = (
    <g transform={`translate(${x} ${y + floatY}) rotate(${rotate}) scale(${s})`}>
        {/* === LAYER 1: VIBRATING SEISMIC ENERGY HALOS === */}
        {glow > 0.01 && (
          <g id="quake-halos" opacity={glow}>
            {/* Outer Seismic Ring 1 */}
            <circle
              cx={0}
              cy={25}
              r={230 * pulse}
              fill="none"
              stroke={QUAKE_NEON}
              strokeWidth={8}
              strokeDasharray="20 14"
              opacity={0.7}
            />
            {/* Outer Seismic Ring 2 */}
            <circle
              cx={0}
              cy={25}
              r={270 * (1.12 - pulse * 0.15)}
              fill="none"
              stroke={QUAKE_GLOW}
              strokeWidth={5}
              strokeDasharray="28 18"
              opacity={0.45}
            />
            {/* Soft Ambient Core Glow */}
            <circle cx={0} cy={25} r={200} fill={QUAKE_NEON} opacity={0.18 * pulse} />
            <circle cx={0} cy={25} r={140} fill="#ffffff" opacity={0.12 * pulse} />

            {/* Orbiting Seismic Spark Particles */}
            {[
              { angle: frame * 2, dist: 220, r: 6 },
              { angle: frame * 2 + 120, dist: 240, r: 8 },
              { angle: frame * 2 + 240, dist: 210, r: 5 },
              { angle: -frame * 1.5 + 45, dist: 260, r: 7 },
              { angle: -frame * 1.5 + 180, dist: 230, r: 6 },
            ].map((p, i) => {
              const rad = (p.angle * Math.PI) / 180;
              const px = Math.cos(rad) * p.dist;
              const py = Math.sin(rad) * p.dist + 25;
              return (
                <circle
                  key={i}
                  cx={px}
                  cy={py}
                  r={p.r}
                  fill={QUAKE_NEON}
                  stroke="#ffffff"
                  strokeWidth={2}
                  opacity={0.8}
                />
              );
            })}
          </g>
        )}

        {/* === LAYER 2: DEVIL FRUIT BODY (TECTONIC CALABASH) === */}
        <g id="gura-body">
          {/* Deep Drop Shadow Outline */}
          <path
            d="M 0 -130
               C 105 -130 185 -55 190 35
               C 195 125 155 210 0 215
               C -155 210 -195 125 -190 35
               C -185 -55 -105 -130 0 -130 Z"
            fill="#233842"
            stroke={INK}
            strokeWidth={11}
            strokeLinejoin="round"
          />

          {/* Main Fruit Body - Muted Stony Turquoise */}
          <path
            d="M 0 -125
               C 100 -125 175 -50 180 35
               C 185 120 150 200 0 205
               C -150 200 -185 120 -180 35
               C -175 -50 -100 -125 0 -125 Z"
            fill="#4e7482"
            stroke={INK}
            strokeWidth={8}
            strokeLinejoin="round"
          />

          {/* Volumetric Under-Shading (Lower Right / Bottom Depth) */}
          <path
            d="M 50 -100
               C 150 -30 180 50 170 120
               C 160 175 110 200 0 205
               C 90 195 145 130 135 60
               C 125 -10 90 -70 50 -100 Z"
            fill="#34505c"
            opacity={0.8}
          />

          {/* Volumetric Upper-Left Light Rim */}
          <path
            d="M -40 -120
               C 40 -120 125 -65 135 15
               C 145 80 115 150 -10 185
               C 55 155 90 95 80 35
               C 70 -25 25 -80 -40 -120 Z"
            fill="#75a1b0"
            opacity={0.7}
          />

          {/* Specular Highlight Sheen along Upper Left Dome */}
          <path
            d="M -70 -75
               C -40 -115 10 -115 50 -105
               C 10 -95 -30 -90 -60 -65 Z"
            fill="#bde0eb"
            opacity={0.8}
          />

          {/* === LAYER 3: CANONICAL DEVIL FRUIT SWIRLS (SEISMIC FRACTURES) === */}
          {[
            // Top tier
            { cx: -60, cy: -50, r: 35, rot: 20 },
            { cx: 65, cy: -40, r: 36, rot: -40 },
            // Middle upper tier
            { cx: -85, cy: 30, r: 40, rot: 70 },
            { cx: 80, cy: 35, r: 38, rot: -75 },
            { cx: -5, cy: 15, r: 42, rot: 5 },
            // Middle lower tier
            { cx: -60, cy: 110, r: 36, rot: 45 },
            { cx: 55, cy: 115, r: 35, rot: -35 },
            // Bottom tier
            { cx: 0, cy: 155, r: 32, rot: 0 },
            { cx: -100, cy: 95, r: 24, rot: 80 },
            { cx: 105, cy: 100, r: 24, rot: -80 },
          ].map((swirl, idx) => (
            <g key={idx} transform={`translate(${swirl.cx} ${swirl.cy}) rotate(${swirl.rot})`}>
              {/* Outer Karakusa spiral channel */}
              <path
                d={`M 0 0
                    m ${-swirl.r} 0
                    a ${swirl.r} ${swirl.r} 0 1 1 ${swirl.r * 1.8} ${swirl.r * 0.45}
                    a ${swirl.r * 0.65} ${swirl.r * 0.65} 0 1 1 ${-swirl.r * 1.15} ${-swirl.r * 0.45}`}
                fill="none"
                stroke={INK}
                strokeWidth={7}
                strokeLinecap="round"
              />
              {/* Internal shadow groove */}
              <path
                d={`M ${-swirl.r * 0.85} 0
                    a ${swirl.r * 0.85} ${swirl.r * 0.85} 0 1 1 ${swirl.r * 1.5} ${swirl.r * 0.35}`}
                fill="none"
                stroke="#2a424d"
                strokeWidth={4}
                strokeLinecap="round"
              />
              {/* Radiating Neon Cyan Quake Fissure from swirl epicenter */}
              <path
                d={`M ${swirl.r * 0.85} ${swirl.r * 0.3} L ${swirl.r * 1.35} ${swirl.r * 0.75} L ${swirl.r * 1.7} ${swirl.r * 0.45}`}
                fill="none"
                stroke={QUAKE_NEON}
                strokeWidth={6}
                strokeLinecap="round"
              />
              <path
                d={`M ${swirl.r * 0.85} ${swirl.r * 0.3} L ${swirl.r * 1.35} ${swirl.r * 0.75} L ${swirl.r * 1.7} ${swirl.r * 0.45}`}
                fill="none"
                stroke="#ffffff"
                strokeWidth={3}
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>

        {/* === LAYER 4: GNARLED DEVIL FRUIT STEM (CURLY T-CROWN) === */}
        <g id="gura-stem">
          {/* Stem Shadow */}
          <path
            d="M 0 -120
               C -18 -160 -12 -195 20 -210
               C 36 -218 54 -208 48 -190
               C 42 -176 22 -176 18 -156
               C 15 -138 22 -128 7 -118"
            fill="#1c2d19"
            stroke={INK}
            strokeWidth={9}
            strokeLinejoin="round"
          />
          {/* Main Moss-Green Trunk */}
          <path
            d="M 0 -120
               C -16 -155 -10 -190 20 -205
               C 34 -212 50 -204 45 -188
               C 39 -175 22 -175 18 -158
               C 15 -140 20 -130 6 -120"
            fill="#34522f"
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          {/* Wood Bark Ridges */}
          <path d="M 3 -135 Q -3 -160 5 -185" stroke="#4d7545" strokeWidth={3} fill="none" />

          {/* Canonical T-Crown Crossbar curling at top */}
          <path
            d="M -30 -195 C 10 -220 45 -202 70 -220"
            fill="none"
            stroke="#263d22"
            strokeWidth={14}
            strokeLinecap="round"
          />
          <path
            d="M -30 -195 C 10 -220 45 -202 70 -220"
            fill="none"
            stroke="#4d7545"
            strokeWidth={10}
            strokeLinecap="round"
          />
          <path
            d="M -30 -195 C 10 -220 45 -202 70 -220"
            fill="none"
            stroke={INK}
            strokeWidth={5}
            strokeLinecap="round"
          />
          {/* T-Crown Spirals on ends */}
          <circle cx={-30} cy={-195} r={7} fill="#4d7545" stroke={INK} strokeWidth={4} />
          <circle cx={70} cy={-220} r={7} fill="#4d7545" stroke={INK} strokeWidth={4} />
        </g>
      </g>
  );

  return inline ? content : <Svg>{content}</Svg>;
};

// ============================================================================
// DEVIL FRUIT HUD / DATA CARD (SERIES BRANDING)
// Reusable info template for all future Devil Fruits Explained episodes
// ============================================================================

export interface DevilFruitCardProps {
  top?: number;
  episode?: string;
  jpName?: string;
  enName?: string;
  type?: string;
  ability?: string;
  user?: string;
  wielderTitle?: string;
  threat?: string;
  glowColor?: string;
  opacity?: number;
}

/** Official Series Data Display Card:
 *  Hero presentation UI showing Japanese Name, English Name, Type, and Power
 */
export const DevilFruitCard: React.FC<DevilFruitCardProps> = ({
  top = 1380,
  episode = 'DEVIL FRUIT SERIES • EPISODE 01',
  jpName = 'グラグラの実',
  enName = 'TREMOR-TREMOR FRUIT',
  type = 'PARAMECIA TYPE (超人系)',
  ability = 'SEISMIC VIBRATIONS & SHOCKWAVES',
  user = 'EDWARD NEWGATE (WHITEBEARD)',
  wielderTitle = 'PREVIOUS WIELDER',
  threat = 'WORLD-DESTROYING POWER',
  glowColor = QUAKE_NEON,
  opacity = 1,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 54,
        width: 972,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity,
        zIndex: 50,
      }}
    >
      {/* Series Header Badge */}
      <div
        style={{
          background: 'linear-gradient(90deg, #181924 0%, #282c3f 50%, #181924 100%)',
          border: `3px solid ${GOLD}`,
          borderRadius: 30,
          padding: '10px 32px',
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: 3,
          color: GOLD_LIGHT,
          textTransform: 'uppercase',
          boxShadow: `0 0 20px rgba(245, 197, 56, 0.4)`,
          marginBottom: 16,
        }}
      >
        {episode}
      </div>

      {/* Main Glassmorphic Data Plaque */}
      <div
        style={{
          width: '100%',
          background: 'rgba(14, 18, 28, 0.92)',
          border: `4px solid ${glowColor}`,
          borderRadius: 24,
          padding: '24px 32px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          boxShadow: `0 10px 40px rgba(0, 0, 0, 0.8), 0 0 35px ${glowColor}44`,
          backdropFilter: 'blur(10px)',
        }}
      >
        {/* Japanese Kanji + English Title Banner */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 12 }}>
          <span
            style={{
              fontSize: 48,
              fontWeight: 900,
              color: '#ffffff',
              letterSpacing: 4,
              textShadow: `0 0 16px ${glowColor}`,
              fontFamily: 'sans-serif',
            }}
          >
            {jpName}
          </span>
          <span style={{ fontSize: 28, color: GOLD, fontWeight: 900 }}>•</span>
          <span
            style={{
              fontSize: 34,
              fontWeight: 900,
              color: glowColor,
              letterSpacing: 2,
              textTransform: 'uppercase',
            }}
          >
            {enName}
          </span>
        </div>

        {/* Classification & Ability Badges */}
        <div style={{ display: 'flex', gap: 16, width: '100%', justifyContent: 'center', marginTop: 8 }}>
          <div
            style={{
              background: 'rgba(245, 197, 56, 0.15)',
              border: `2px solid ${GOLD}`,
              borderRadius: 14,
              padding: '8px 20px',
              fontSize: 22,
              fontWeight: 800,
              color: GOLD_LIGHT,
              letterSpacing: 1,
            }}
          >
            🏷️ {type}
          </div>
          <div
            style={{
              background: 'rgba(111, 231, 255, 0.15)',
              border: `2px solid ${glowColor}`,
              borderRadius: 14,
              padding: '8px 20px',
              fontSize: 22,
              fontWeight: 800,
              color: '#ffffff',
              letterSpacing: 1,
            }}
          >
            ⚡ {ability}
          </div>
        </div>

        {/* User / Threat Footer Info */}
        <div
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTop: '2px solid rgba(255, 255, 255, 0.15)',
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ fontSize: 20, color: '#a0aab8', fontWeight: 700 }}>
            <span style={{ color: GOLD }}>{wielderTitle}:</span> {user}
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 900,
              color: MANGA_SPOT,
              letterSpacing: 1,
              textShadow: '0 0 10px rgba(217, 43, 52, 0.6)',
            }}
          >
            ⚠️ {threat}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// FLOATING PEDESTAL & ELEMENTAL MATRIX
// ============================================================================

export interface FruitPedestalProps {
  x: number;
  y: number;
  radius?: number;
  glowColor?: string;
}

/** Floating energy platform that suspends the Devil Fruit in air */
export const FruitPedestal: React.FC<FruitPedestalProps> = ({
  x,
  y,
  radius = 280,
  glowColor = QUAKE_NEON,
}) => {
  const frame = useCurrentFrame();
  const spin = (frame * 0.8) % 360;

  return (
    <Svg>
      <g transform={`translate(${x} ${y})`}>
        {/* Perspective Ellipse Disc */}
        <ellipse cx={0} cy={0} rx={radius} ry={radius * 0.28} fill="none" stroke={glowColor} strokeWidth={6} opacity={0.65} />
        <ellipse cx={0} cy={0} rx={radius * 0.75} ry={radius * 0.21} fill="none" stroke={GOLD} strokeWidth={4} strokeDasharray="16 12" />
        <ellipse cx={0} cy={0} rx={radius * 0.45} ry={radius * 0.12} fill={glowColor} opacity={0.2} />

        {/* Upward Energy Pillars */}
        {[-radius * 0.8, -radius * 0.4, 0, radius * 0.4, radius * 0.8].map((px, i) => (
          <line
            key={i}
            x1={px}
            y1={0}
            x2={px}
            y2={-80 - Math.sin((frame + i * 20) / 4) * 20}
            stroke={glowColor}
            strokeWidth={3}
            opacity={0.4}
            strokeDasharray="8 6"
          />
        ))}
      </g>
    </Svg>
  );
};

// ============================================================================
// CANONICAL DEVIL FRUIT SUITE (GOMU GOMU, MERA MERA, OPE OPE)
// ============================================================================

export interface GomuGomuFruitProps {
  x: number;
  y: number;
  size?: number;
  glow?: number;
  rotate?: number;
  levitate?: boolean;
  scale?: number;
  inline?: boolean;
}

/** The Gomu Gomu no Mi / Hito Hito no Mi, Model: Nika - Master Hero Asset:
 *  - Official sphere melon silhouette with violet/purple body
 *  - Intricately etched multi-layer Karakusa swirls
 *  - Golden-olive curled T-stem
 *  - Mythical sun god golden aura
 */
export const GomuGomuFruit: React.FC<GomuGomuFruitProps> = ({
  x,
  y,
  size = 500,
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
  const s = (size / 450) * scale;

  const swirl = (cx: number, cy: number, r: number) =>
    `M ${cx} ${cy} m ${-r} 0 a ${r} ${r} 0 1 1 ${r * 1.6} ${r * 0.4} a ${r * 0.6} ${r * 0.6} 0 1 1 ${-r * 0.9} ${-r * 0.4}`;

  const swirls = [
    { dx: -70, dy: -60, r: 36 },
    { dx: 30, dy: -80, r: 34 },
    { dx: -110, dy: 10, r: 32 },
    { dx: -20, dy: 0, r: 42 },
    { dx: 80, dy: -10, r: 36 },
    { dx: -70, dy: 75, r: 35 },
    { dx: 35, dy: 65, r: 38 },
    { dx: 110, dy: 60, r: 28 },
    { dx: -10, dy: 120, r: 30 },
  ];

  const content = (
    <g transform={`translate(${x} ${y + floatY}) rotate(${rotate}) scale(${s})`}>
        {/* Mythical Golden Sun Aura */}
        {glow > 0.01 && (
          <g id="sun-aura" opacity={glow}>
            <circle cx={0} cy={15} r={230 * pulse} fill="none" stroke={GOLD} strokeWidth={8} strokeDasharray="22 14" opacity={0.65} />
            <circle cx={0} cy={15} r={265 * (1.1 - pulse * 0.12)} fill="none" stroke={GOLD_LIGHT} strokeWidth={4} strokeDasharray="30 20" opacity={0.4} />
            <circle cx={0} cy={15} r={190} fill={GOLD} opacity={0.16 * pulse} />
            <circle cx={0} cy={15} r={130} fill="#ffffff" opacity={0.12 * pulse} />
          </g>
        )}

        {/* Fruit Body Shadow Outline */}
        <circle cx={0} cy={15} r={168} fill="#2a1645" stroke={INK} strokeWidth={11} />

        {/* Fruit Main Purple Spherical Body */}
        <circle cx={0} cy={15} r={165} fill="#69379e" />

        {/* Spherical Gradient Lighting Shading */}
        <path
          d="M 0 -150 C 90 -150 165 -75 165 15 C 165 105 90 180 0 180 C 130 150 145 -30 0 -150 Z"
          fill="#441f6e"
          opacity={0.65}
        />
        <circle cx={-40} cy={-25} r={120} fill="#884dc4" opacity={0.45} />
        <ellipse cx={-60} cy={-50} rx={55} ry={35} fill="#ad72ea" opacity={0.4} />

        {/* Karakusa Swirls */}
        <g id="gomu-swirls">
          {swirls.map((sw, i) => (
            <g key={i}>
              {/* Swirl Drop Shadow */}
              <path d={swirl(sw.dx + 2, sw.dy + 17, sw.r)} fill="none" stroke="#25103d" strokeWidth={9} strokeLinecap="round" />
              {/* Swirl Main Line */}
              <path d={swirl(sw.dx, sw.dy + 15, sw.r)} fill="none" stroke="#9d62d9" strokeWidth={6} strokeLinecap="round" />
              {/* Swirl Core Highlight */}
              <path d={swirl(sw.dx - 1, sw.dy + 14, sw.r * 0.85)} fill="none" stroke="#d5b0ff" strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
            </g>
          ))}
        </g>

        {/* Iconic Golden Olive Curled T-Stem */}
        <g id="gomu-stem">
          {/* Stem Shadow */}
          <path
            d="M 0 -140
               C -10 -185 -5 -215 15 -245
               C 35 -275 75 -290 105 -270
               C 135 -250 130 -210 100 -205
               C 75 -200 65 -225 55 -240"
            fill="none"
            stroke="#1d2209"
            strokeWidth={18}
            strokeLinecap="round"
          />
          {/* Main Olive/Golden Stem */}
          <path
            d="M 0 -140
               C -10 -185 -5 -215 15 -245
               C 35 -275 75 -290 105 -270
               C 135 -250 130 -210 100 -205
               C 75 -200 65 -225 55 -240"
            fill="none"
            stroke="#baa63c"
            strokeWidth={14}
            strokeLinecap="round"
          />
          {/* Stem Highlight */}
          <path
            d="M 0 -140
               C -10 -185 -5 -215 15 -245
               C 35 -275 75 -290 105 -270"
            fill="none"
            stroke="#e7d879"
            strokeWidth={5}
            strokeLinecap="round"
          />
          {/* Stem Base Calyx */}
          <ellipse cx={0} cy={-145} rx={22} ry={11} fill="#827220" stroke={INK} strokeWidth={4} />
        </g>
      </g>
  );

  return inline ? content : <Svg>{content}</Svg>;
};

export interface MeraMeraFruitProps {
  x: number;
  y: number;
  size?: number;
  glow?: number;
  rotate?: number;
  scale?: number;
  inline?: boolean;
}

/** The Mera Mera no Mi (Flame-Flame Fruit) - Ace's Fruit */
export const MeraMeraFruit: React.FC<MeraMeraFruitProps> = ({
  x,
  y,
  size = 480,
  glow = 1,
  rotate = 0,
  scale = 1,
  inline = false,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;

  const floatY = Math.sin(frame / 6) * 8;
  const flamePulse = Math.sin(frame / 3) * 0.1 + 0.9;
  const s = (size / 450) * scale;

  const content = (
    <g transform={`translate(${x} ${y + floatY}) rotate(${rotate}) scale(${s})`}>
      {/* Fire Halo */}
      {glow > 0.01 && (
        <g opacity={glow}>
          <circle cx={0} cy={15} r={220 * flamePulse} fill="none" stroke="#ff4757" strokeWidth={8} strokeDasharray="20 12" opacity={0.65} />
          <circle cx={0} cy={15} r={180} fill="#ff6b81" opacity={0.18} />
        </g>
      )}

      {/* Fruit Body */}
      <circle cx={0} cy={15} r={162} fill="#7a1405" stroke={INK} strokeWidth={10} />
      <circle cx={0} cy={15} r={158} fill="#e84118" />

      {/* Flame-tip Karakusa Swirls */}
      {[-90, -30, 30, 90].map((dx, i) => (
        <g key={i}>
          <path
            d={`M ${dx} ${30 + (i % 2) * 40}
               C ${dx - 30} ${-10 + (i % 2) * 30} ${dx} ${-50 + (i % 2) * 30} ${dx + 25} ${-80 + (i % 2) * 30}
               C ${dx + 5} ${-40} ${dx + 35} ${-10} ${dx} ${30 + (i % 2) * 40} Z`}
            fill="#fbc531"
            stroke="#b33939"
            strokeWidth={4}
          />
        </g>
      ))}

      {/* Green Curly Stem */}
      <path
        d="M 0 -135 C -5 -180 15 -215 45 -235 C 75 -255 105 -235 90 -210 C 75 -190 55 -205 45 -215"
        fill="none"
        stroke="#27ae60"
        strokeWidth={13}
        strokeLinecap="round"
      />
    </g>
  );

  return inline ? content : <Svg>{content}</Svg>;
};

export interface OpeOpeFruitProps {
  x: number;
  y: number;
  size?: number;
  glow?: number;
  rotate?: number;
  scale?: number;
  inline?: boolean;
}

/** The Ope Ope no Mi (Op-Op Fruit) - Trafalgar Law's Heart-shaped Fruit:
 *  - Volumetric crimson-red heart body with cel-shading and rim highlight
 *  - Etched Karakusa spiral grooves across both lobes
 *  - Curled green stem and glowing cyan ROOM spatial halo rings
 */
export const OpeOpeFruit: React.FC<OpeOpeFruitProps> = ({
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

  const floatY = Math.sin(frame / 6.5) * 8;
  const pulse = Math.sin(frame / 5) * 0.08 + 0.92;
  const s = (size / 450) * scale;

  const content = (
    <g transform={`translate(${x} ${y + floatY}) rotate(${rotate}) scale(${s})`}>
      {glow > 0.01 && (
        <g opacity={glow}>
          <ellipse cx={0} cy={10} rx={220 * pulse} ry={200 * pulse} fill={QUAKE_NEON} opacity={0.18} />
          <circle cx={0} cy={10} r={215 * pulse} fill="none" stroke={QUAKE_NEON} strokeWidth={6} strokeDasharray="22 14" opacity={0.7} />
          <circle cx={0} cy={10} r={250 * (1.08 - pulse * 0.1)} fill="none" stroke={QUAKE_GLOW} strokeWidth={4} strokeDasharray="12 18" opacity={0.45} />
        </g>
      )}

      {/* Curled Green Stem */}
      <path
        d="M 0 -82 C 0 -142 32 -176 62 -166 C 88 -156 80 -132 58 -142 C 44 -148 54 -162 64 -154"
        fill="none"
        stroke={INK}
        strokeWidth={19}
        strokeLinecap="round"
      />
      <path
        d="M 0 -82 C 0 -142 32 -176 62 -166 C 88 -156 80 -132 58 -142 C 44 -148 54 -162 64 -154"
        fill="none"
        stroke="#2ecc71"
        strokeWidth={10}
        strokeLinecap="round"
      />

      {/* Heart-Shaped Body */}
      <path
        d="M 0 172
           C -194 52 -232 -72 -132 -142
           C -52 -192 0 -122 0 -80
           C 0 -122 52 -192 132 -142
           C 232 -72 194 52 0 172 Z"
        fill="#c92a2a"
        stroke={INK}
        strokeWidth={10}
        strokeLinejoin="round"
      />
      {/* Deep Cel-Shading on Right Side */}
      <path
        d="M 35 -148 C 72 -162 110 -154 132 -142 C 228 -74 192 48 0 170 C 102 68 134 -32 98 -108 C 82 -134 58 -144 35 -148 Z"
        fill="#8f1818"
        opacity={0.78}
      />
      {/* Rim Highlight on Left Lobe */}
      <path
        d="M -132 -118 C -174 -84 -178 -26 -142 28"
        fill="none"
        stroke="#ff8787"
        strokeWidth={8}
        strokeLinecap="round"
        opacity={0.75}
      />

      {/* Etched Karakusa Spiral Grooves */}
      {[
        { cx: -86, cy: -52, r: 44 },
        { cx: 86, cy: -52, r: 44 },
        { cx: 0, cy: 48, r: 50 },
      ].map((sw, idx) => (
        <g key={idx} transform={`translate(${sw.cx} ${sw.cy})`}>
          <path
            d={`M ${-sw.r * 0.45} ${-sw.r * 0.12} C ${-sw.r * 0.45} ${-sw.r * 0.55}, ${sw.r * 0.45} ${-sw.r * 0.55}, ${sw.r * 0.45} 0 C ${sw.r * 0.45} ${sw.r * 0.42}, ${-sw.r * 0.25} ${sw.r * 0.42}, ${-sw.r * 0.25} ${sw.r * 0.08}`}
            fill="none"
            stroke="#5e0d0d"
            strokeWidth={7}
            strokeLinecap="round"
          />
          <path
            d={`M ${-sw.r * 0.4} ${-sw.r * 0.12} C ${-sw.r * 0.4} ${-sw.r * 0.5}, ${sw.r * 0.4} ${-sw.r * 0.5}, ${sw.r * 0.4} 0`}
            fill="none"
            stroke="#ff6b6b"
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.75}
          />
        </g>
      ))}
    </g>
  );

  return inline ? content : <Svg>{content}</Svg>;
};

/** Devil Fruit Grand Collection (Scene 6 Wallpaper Montage) */
export const FruitCollection: React.FC<{ x: number; y: number; size?: number; scale?: number }> = ({
  x,
  y,
  size = 900,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  if (scale <= 0.01) return null;
  const s = (size / 900) * scale;

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* Background Radial Shine */}
      <circle cx={0} cy={0} r={460} fill={GOLD} opacity={0.08} />

      {/* Center Left: Gura Gura no Mi */}
      <g transform="translate(-230 -70) rotate(-12) scale(0.68)">
        <GuraGuraFruit x={0} y={0} size={500} glow={0.9} levitate={false} inline />
      </g>

      {/* Center Right: Mera Mera no Mi */}
      <g transform="translate(230 -60) rotate(14) scale(0.68)">
        <MeraMeraFruit x={0} y={0} size={500} glow={0.9} inline />
      </g>

      {/* Bottom Center: Ope Ope no Mi */}
      <g transform="translate(0 230) scale(0.64)">
        <OpeOpeFruit x={0} y={0} size={500} glow={0.8} inline />
      </g>

      {/* Center Stage HERO: Gomu Gomu no Mi */}
      <g transform="translate(0 -50) scale(0.85)">
        <GomuGomuFruit x={0} y={0} size={500} glow={1.2} inline />
      </g>
    </g>
  );
};

// ============================================================================
// SCENE VISUAL ENGINES: SEA CURSE, LAW ROOM, ZOAN, LOGIA TRIO
// ============================================================================

/** Scene 2: Sinking Sea Curse (The Ocean Rejection) */
export const SeaCurseVignette: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);

  return (
    <Svg opacity={p}>
      {/* Dark Abyssal Ocean Layers */}
      <rect x={0} y={0} width={1080} height={1920} fill="#051329" opacity={0.92} />

      {/* Light Rays filtering down from surface */}
      {[200, 420, 680, 880].map((rx, i) => (
        <polygon
          key={i}
          points={`${rx - 50},0 ${rx + 90},0 ${rx + 180},1920 ${rx - 120},1920`}
          fill="#1b4985"
          opacity={0.18 + Math.sin((frame + i * 15) / 10) * 0.08}
        />
      ))}

      {/* Bubbles Rising */}
      {Array.from({ length: 24 }).map((_, i) => {
        const bx = (i * 47) % 1080;
        const speed = 4 + (i % 5);
        const by = 1920 - ((frame * speed + i * 85) % 2100);
        const br = 6 + (i % 12);
        return (
          <circle
            key={i}
            cx={bx}
            cy={by}
            r={br}
            fill="none"
            stroke="#6fe7ff"
            strokeWidth={3}
            opacity={0.65}
          />
        );
      })}

      {/* Sinking Silhouette */}
      <g transform={`translate(540 ${780 + Math.sin(frame / 8) * 15}) scale(1.1)`}>
        {/* Head */}
        <circle cx={0} cy={-120} r={55} fill="#020814" stroke={INK} strokeWidth={6} />
        {/* Torso & Limbs Struggling */}
        <path
          d="M -30 -65 L 30 -65 L 45 80 L -45 80 Z
             M -30 -50 L -120 -130 M 30 -50 L 120 -110
             M -25 80 L -70 240 M 25 80 L 80 230"
          stroke="#020814"
          strokeWidth={32}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </Svg>
  );
};

/** Scene 3: Trafalgar Law's Spatial ROOM Dome */
export const LawRoom: React.FC<{ progress?: number }> = ({ progress = 1 }) => {
  const frame = useCurrentFrame();
  const p = c01(progress);
  const r = 460 * p;

  return (
    <Svg opacity={p}>
      <g transform="translate(540 1020)">
        {/* Outer Glowing Boundary */}
        <circle cx={0} cy={0} r={r} fill={QUAKE_NEON} opacity={0.14} />
        <circle cx={0} cy={0} r={r * 0.72} fill={QUAKE_GLOW} opacity={0.07} />
        <g transform={`rotate(${frame * 1.2})`}>
          <circle cx={0} cy={0} r={r} fill="none" stroke={QUAKE_NEON} strokeWidth={8} strokeDasharray="30 18" />
        </g>
        <circle cx={0} cy={0} r={r * 0.98} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.75} />

        {/* Spatial Coordinate Grids */}
        <ellipse cx={0} cy={0} rx={r * 0.9} ry={r * 0.28} fill="none" stroke={QUAKE_NEON} strokeWidth={4} opacity={0.5} />
        <ellipse cx={0} cy={0} rx={r * 0.28} ry={r * 0.9} fill="none" stroke={QUAKE_NEON} strokeWidth={4} opacity={0.5} />
        <line x1={-r} y1={0} x2={r} y2={0} stroke={QUAKE_NEON} strokeWidth={3} strokeDasharray="14 10" opacity={0.5} />
        <line x1={0} y1={-r} x2={0} y2={r} stroke={QUAKE_NEON} strokeWidth={3} strokeDasharray="14 10" opacity={0.5} />
      </g>
    </Svg>
  );
};

/** Scene 4: Triple Zoan Transformation Showcase (Chopper, Lucci, Kaido) */
export const ZoanDisplay: React.FC<{ t?: number }> = ({ t = 1 }) => {
  const frame = useCurrentFrame();
  const pulse = Math.sin(frame / 5) * 6;

  return (
    <Svg opacity={c01(t)}>
      {/* 3 Elemental Columns */}
      <g transform="translate(540 1040)">
        {/* === LEFT: TONY TONY CHOPPER (Human-Human Fruit) === */}
        <g transform="translate(-320 0)">
          {/* Antler Silhouette */}
          <path
            d="M 0 -130
               C -40 -190 -110 -220 -130 -290
               C -90 -280 -60 -240 -40 -200
               C -20 -250 -40 -310 -20 -350
               C 0 -310 10 -250 15 -210
               C 35 -240 60 -270 90 -280
               C 70 -220 30 -190 0 -130 Z"
            fill="#8c5028"
            stroke={INK}
            strokeWidth={7}
          />
          {/* Pink Hat & Head */}
          <ellipse cx={0} cy={-70} rx={95} ry={50} fill="#e84393" stroke={INK} strokeWidth={7} />
          <rect x={-55} y={-140} width={110} height={80} rx={25} fill="#e84393" stroke={INK} strokeWidth={7} />
          <path d="M -20 -100 L 20 -100 M 0 -120 L 0 -80" stroke="#ffffff" strokeWidth={10} strokeLinecap="round" />
          <circle cx={0} cy={-20} r={65} fill="#b57342" stroke={INK} strokeWidth={7} />
          {/* Blue Nose */}
          <ellipse cx={0} cy={-10} rx={18} ry={14} fill="#0984e3" stroke={INK} strokeWidth={4} />
          {/* Label */}
          <text x={0} y={150} textAnchor="middle" fill="#f5c538" fontSize={38} fontWeight={900}>
            CHOPPER
          </text>
          <text x={0} y={195} textAnchor="middle" fill={PAPER} fontSize={26} fontWeight={700}>
            HUMAN-HUMAN
          </text>
        </g>

        {/* === CENTER: ROB LUCCI (Cat-Cat Fruit: Model Leopard) === */}
        <g transform="translate(0 -30)">
          {/* Predator Stance Silhouette */}
          <circle cx={0} cy={-110} r={80} fill="#c68b31" stroke={INK} strokeWidth={8} />
          {/* Leopard Ears */}
          <polygon points="-65,-185 -30,-140 -80,-120" fill="#c68b31" stroke={INK} strokeWidth={6} />
          <polygon points="65,-185 30,-140 80,-120" fill="#c68b31" stroke={INK} strokeWidth={6} />
          {/* Leopard Spots */}
          {[-35, 0, 35].map((sx, i) => (
            <circle key={i} cx={sx} cy={-120 + (i % 2) * 25} r={14} fill="#54370a" />
          ))}
          {/* Razor Claws */}
          <path
            d="M -110 50 L -90 130 M -80 60 L -60 140 M -50 65 L -30 145
               M 110 50 L 90 130 M 80 60 L 60 140 M 50 65 L 30 145"
            stroke="#ffffff"
            strokeWidth={10}
            strokeLinecap="round"
          />
          {/* Label */}
          <text x={0} y={180} textAnchor="middle" fill="#ff4757" fontSize={42} fontWeight={900}>
            ROB LUCCI
          </text>
          <text x={0} y={225} textAnchor="middle" fill={PAPER} fontSize={26} fontWeight={700}>
            CARNIVOROUS LEOPARD
          </text>
        </g>

        {/* === RIGHT: KAIDO (Fish-Fish: Model Azure Dragon) === */}
        <g transform="translate(320 0)">
          {/* Dragon Horns */}
          <path
            d="M -20 -110 C -80 -180 -130 -240 -120 -320 C -90 -260 -50 -200 0 -150 Z"
            fill="#dcdde1"
            stroke={INK}
            strokeWidth={7}
          />
          <path
            d="M 20 -110 C 80 -180 130 -240 120 -320 C 90 -260 50 -200 0 -150 Z"
            fill="#dcdde1"
            stroke={INK}
            strokeWidth={7}
          />
          {/* Dragon Head */}
          <circle cx={0} cy={-60} r={85} fill="#0984e3" stroke={INK} strokeWidth={8} />
          {/* Azure Dragon Scales */}
          {[-40, 0, 40].map((dx, i) => (
            <polygon key={i} points={`${dx},-50 ${dx + 16},-20 ${dx - 16},-20`} fill="#74b9ff" stroke={INK} strokeWidth={3} />
          ))}
          {/* Fiery Cloud Ribbons */}
          <path
            d="M -90 40 Q 0 80 90 40 Q 140 10 90 -10 Q 0 20 -90 -10 Z"
            fill="#e17055"
            opacity={0.8}
          />
          {/* Label */}
          <text x={0} y={150} textAnchor="middle" fill="#74b9ff" fontSize={38} fontWeight={900}>
            KAIDO
          </text>
          <text x={0} y={195} textAnchor="middle" fill={PAPER} fontSize={26} fontWeight={700}>
            MYTHICAL AZURE DRAGON
          </text>
        </g>
      </g>
    </Svg>
  );
};

/** Scene 5: Triple Logia Masters (Ace Fire, Enel Lightning, Crocodile Sand) */
export const LogiaTrioShowcase: React.FC<{ t?: number }> = ({ t = 1 }) => {
  const frame = useCurrentFrame();

  return (
    <Svg opacity={c01(t)}>
      <g transform="translate(540 1060)">
        {/* === LEFT: PORTGAS D. ACE (Flame-Flame Fruit) === */}
        <g transform="translate(-320 0)">
          {/* Flame Pillar Background */}
          {Array.from({ length: 6 }).map((_, i) => {
            const h = 260 + Math.sin((frame + i * 8) / 3) * 50;
            return (
              <path
                key={i}
                d={`M ${-70 + i * 28} 120 Q ${-50 + i * 28} ${120 - h * 0.6} ${-60 + i * 28} ${120 - h} Q ${-30 + i * 28} ${120 - h * 0.4} ${-40 + i * 28} 120 Z`}
                fill={i % 2 === 0 ? '#ff4757' : '#ffa502'}
                opacity={0.8}
              />
            );
          })}
          {/* Hat with Beads */}
          <ellipse cx={0} cy={-130} rx={95} ry={45} fill="#d35400" stroke={INK} strokeWidth={6} />
          <rect x={-50} y={-195} width={100} height={75} rx={18} fill="#d35400" stroke={INK} strokeWidth={6} />
          <circle cx={-25} cy={-155} r={12} fill="#ff4757" stroke={INK} strokeWidth={3} />
          <circle cx={25} cy={-155} r={12} fill="#2ed573" stroke={INK} strokeWidth={3} />
          {/* Label */}
          <text x={0} y={180} textAnchor="middle" fill="#ffa502" fontSize={42} fontWeight={900}>
            ACE
          </text>
          <text x={0} y={225} textAnchor="middle" fill={PAPER} fontSize={26} fontWeight={700}>
            FIRE LOGIA
          </text>
        </g>

        {/* === CENTER: ENEL (Rumble-Rumble Fruit / Lightning) === */}
        <g transform="translate(0 -20)">
          {/* Tomoe Drum Ring */}
          <circle cx={0} cy={-100} r={140} fill="none" stroke="#2f3542" strokeWidth={14} />
          {[-120, -50, 50, 120].map((dx, i) => (
            <circle key={i} cx={dx} cy={-100 + (Math.abs(dx) > 100 ? 50 : -40)} r={24} fill="#eccc68" stroke={INK} strokeWidth={5} />
          ))}
          {/* Lightning Bolts */}
          {Array.from({ length: 4 }).map((_, i) => {
            const rot = i * 90 + frame * 4;
            return (
              <path
                key={i}
                d={`M 0 -100 L ${Math.cos(rot) * 110} ${Math.sin(rot) * 110} L ${Math.cos(rot + 0.3) * 190} ${Math.sin(rot + 0.3) * 190}`}
                fill="none"
                stroke={i % 2 === 0 ? '#6fe7ff' : '#fed330'}
                strokeWidth={9}
                strokeLinecap="round"
              />
            );
          })}
          {/* Head & Long Lobes */}
          <ellipse cx={0} cy={-100} rx={65} ry={75} fill="#fed330" stroke={INK} strokeWidth={6} />
          <line x1={-55} y1={-80} x2={-55} y2={40} stroke="#fed330" strokeWidth={16} strokeLinecap="round" />
          <line x1={55} y1={-80} x2={55} y2={40} stroke="#fed330" strokeWidth={16} strokeLinecap="round" />
          {/* Label */}
          <text x={0} y={180} textAnchor="middle" fill="#6fe7ff" fontSize={42} fontWeight={900}>
            ENEL
          </text>
          <text x={0} y={225} textAnchor="middle" fill={PAPER} fontSize={26} fontWeight={700}>
            LIGHTNING LOGIA
          </text>
        </g>

        {/* === RIGHT: CROCODILE (Sand-Sand Fruit) === */}
        <g transform="translate(320 0)">
          {/* Desert Sandstorm Whirl */}
          {Array.from({ length: 18 }).map((_, i) => {
            const angle = (frame * 3 + i * 20) * (Math.PI / 180);
            const dist = 70 + (i % 6) * 22;
            return (
              <circle
                key={i}
                cx={Math.cos(angle) * dist}
                cy={100 - Math.sin(angle) * dist * 0.6}
                r={6 + (i % 8)}
                fill="#d2b48c"
                opacity={0.85}
              />
            );
          })}
          {/* Golden Hook & Fur Coat */}
          <path
            d="M 0 -130 L -50 0 L 50 0 Z"
            fill="#2c3e50"
            stroke={INK}
            strokeWidth={7}
          />
          {/* Golden Hook */}
          <path
            d="M 60 -10 C 130 -10 130 -90 70 -90 C 40 -90 40 -60 70 -60"
            fill="none"
            stroke={GOLD}
            strokeWidth={14}
            strokeLinecap="round"
          />
          {/* Facial Stitch Scar */}
          <line x1={-60} y1={-100} x2={60} y2={-100} stroke="#7f1d1d" strokeWidth={6} strokeDasharray="10 6" />
          {/* Label */}
          <text x={0} y={180} textAnchor="middle" fill="#f5cd79" fontSize={42} fontWeight={900}>
            CROCODILE
          </text>
          <text x={0} y={225} textAnchor="middle" fill={PAPER} fontSize={26} fontWeight={700}>
            SAND LOGIA
          </text>
        </g>
      </g>
    </Svg>
  );
};

