import React from 'react';
import { H, W, clamp01, hash, lerp } from './timeline';

export type EnvironmentProps = {
  /** 0..1: Gon's Nen pressure pushing outward on grass, leaves, stones, and sky mood */
  pressure: number;
  /** 0..1: Morel pipe smoke visibility */
  smokeOpacity: number;
  /** 0..1: wind speed pushing Morel's smoke sideways */
  smokeWind: number;
  /** X coordinate of smoke origin (canvas coordinates) */
  smokeOrigin?: [number, number];
  /** X/Y focus of radial pressure (Gon's position in canvas coords) */
  epicenter?: [number, number];
  /** camera time in seconds */
  time: number;
  /** true for wide shots with ground/sky; false for tight close-ups */
  showGround?: boolean;
};

/** Multi-layer parallax dusk-to-night East Gorteau clearing + reacting foliage, rocks, and Morel's pipe smoke. */
export const Environment: React.FC<EnvironmentProps> = ({
  pressure,
  smokeOpacity,
  smokeWind,
  smokeOrigin = [790, 915],
  epicenter = [380, 1400],
  time,
  showGround = true,
}) => {
  const p = clamp01(pressure);
  const [ex, ey] = epicenter;

  // Sky darkens as tension escalates, while an ominous amber glow blooms near Gon
  const skyTop = `rgb(${Math.round(lerp(12, 5, p))}, ${Math.round(lerp(18, 6, p))}, ${Math.round(lerp(36, 12, p))})`;
  const skyMid = `rgb(${Math.round(lerp(24, 18, p))}, ${Math.round(lerp(30, 14, p))}, ${Math.round(lerp(56, 22, p))})`;

  // Grass blades along the ground line (y = 1365..1540)
  const grassCount = 54;
  const blades = Array.from({ length: grassCount }, (_, i) => {
    const gx = (i / (grassCount - 1)) * (W + 80) - 40;
    const gy = 1385 + (hash(i * 3.1) - 0.5) * 44;
    const height = 42 + hash(i * 7.3) * 68;
    const dir = gx >= ex ? 1 : -1;
    const distNorm = Math.max(0.15, 1 - Math.abs(gx - ex) / 900);
    const ambientSway = Math.sin(time * 1.9 + i * 0.45) * 9;
    const nenPush = dir * p * distNorm * (42 + Math.sin(time * 24 + i) * 14);
    const tipX = gx + ambientSway + nenPush;
    const tipY = gy - height * (1 - p * distNorm * 0.25);
    return (
      <path
        key={i}
        d={`M ${gx - 4} ${gy} Q ${(gx + tipX) * 0.5} ${(gy + tipY) * 0.5} ${tipX} ${tipY} Q ${(gx + tipX) * 0.5 + 3} ${(gy + tipY) * 0.5} ${gx + 4} ${gy} Z`}
        fill={i % 3 === 0 ? '#111a1e' : '#0b1216'}
      />
    );
  });

  // Small stones / pebbles near Gon that vibrate and subtly levitate when pressure > 0.3
  const pebbles = Array.from({ length: 18 }, (_, i) => {
    const px = ex + (hash(i * 11.7) - 0.5) * 520;
    const py = 1480 + hash(i * 5.9) * 140;
    const r = 4 + hash(i * 2.3) * 10;
    const lev = Math.max(0, p - 0.28) / 0.72;
    const vibX = Math.sin(time * 48 + i * 3) * lev * 5;
    const liftY = lev * (14 + hash(i * 9.1) * 75) + Math.sin(time * 3.5 + i) * lev * 8;
    return (
      <g key={i} transform={`translate(${px + vibX} ${py - liftY}) rotate(${lev * (i * 28 + time * 40)})`}>
        <polygon
          points={`${-r},0 ${-r * 0.4},${-r * 0.7} ${r * 0.7},${-r * 0.5} ${r},${r * 0.3} 0,${r * 0.7}`}
          fill="#262936"
          stroke="#0b0c12"
          strokeWidth={2}
        />
      </g>
    );
  });

  // Wind-blown leaves drifting gently in SC01, then whipping away from Gon in SC04
  const leaves = Array.from({ length: 14 }, (_, i) => {
    const speed = 28 + p * 260;
    const baseX = hash(i * 17.3) * W;
    const baseY = 650 + hash(i * 23.1) * 900;
    const x = ((baseX + time * speed * (0.6 + hash(i * 4.2))) % (W + 160)) - 80;
    const y = baseY + Math.sin(time * (2.2 + p * 6) + i * 2) * (18 + p * 40);
    const rot = time * (45 + p * 320) + i * 40;
    return (
      <ellipse
        key={i}
        cx={0}
        cy={0}
        rx={9}
        ry={4}
        fill={p > 0.4 ? '#3c4a38' : '#25332b'}
        opacity={0.65}
        transform={`translate(${x} ${y}) rotate(${rot})`}
      />
    );
  });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <defs>
        <linearGradient id="envSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="52%" stopColor={skyMid} />
          <stop offset="100%" stopColor="#090a12" />
        </linearGradient>
        <radialGradient id="moonHalo" cx="76%" cy="22%" r="36%">
          <stop offset="0%" stopColor="#b8c9ee" stopOpacity={0.22 * (1 - p * 0.5)} />
          <stop offset="100%" stopColor="#162038" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#121520" />
          <stop offset="28%" stopColor="#0b0d14" />
          <stop offset="100%" stopColor="#040508" />
        </linearGradient>
        <radialGradient id="gonGroundLight" cx={`${(ex / W) * 100}%`} cy="80%" r="48%">
          <stop offset="0%" stopColor="#ffbe3b" stopOpacity={p * 0.34} />
          <stop offset="60%" stopColor="#ff8811" stopOpacity={p * 0.1} />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sky */}
      <rect width={W} height={H} fill="url(#envSky)" />
      <rect width={W} height={H} fill="url(#moonHalo)" />

      {/* Pale Moon & Drifting High Clouds */}
      <circle cx={825} cy={380} r={54} fill="#dbe5fa" opacity={0.18 * (1 - p * 0.45)} />
      <ellipse cx={(280 + time * 8) % (W + 300) - 150} cy={460} rx={280} ry={34} fill="#1b233d" opacity={0.35} />
      <ellipse cx={(720 + time * 5) % (W + 300) - 150} cy={320} rx={240} ry={28} fill="#182036" opacity={0.3} />

      {showGround && (
        <>
          {/* Far Background Ridge & Broken Stone Ruins Silhouettes */}
          <path
            d="M 0 1240 L 140 1130 L 310 1185 L 490 1080 L 680 1165 L 870 1095 L 1080 1180 L 1080 1380 L 0 1380 Z"
            fill="#0b0e18"
          />
          {/* Ruined Stone Pillars in Midground */}
          <path d="M 85 880 L 138 892 L 132 1380 L 78 1380 Z" fill="#0d101c" opacity={0.85} />
          <path d="M 920 800 L 986 782 L 995 1380 L 926 1380 Z" fill="#0d101c" opacity={0.85} />
          <path d="M 190 1040 L 232 1055 L 228 1380 L 185 1380 Z" fill="#101423" opacity={0.7} />

          {/* Horizon Atmospheric Mist */}
          <rect x={0} y={1180} width={W} height={240} fill="#182238" opacity={0.24 * (1 - p * 0.3)} />

          {/* Ground Plane */}
          <rect x={0} y={1365} width={W} height={H - 1365} fill="url(#groundGrad)" />
          <line x1={0} y1={1365} x2={W} y2={1365} stroke="#23293c" strokeWidth={2.5} opacity={0.75} />

          {/* Warm golden Nen spill across the ground */}
          {p > 0.05 && <rect x={0} y={1280} width={W} height={640} fill="url(#gonGroundLight)" />}

          {/* Ground Cracks under Gon's feet when charging */}
          {p > 0.25 && (
            <g opacity={clamp01((p - 0.25) / 0.5) * 0.8} stroke="#040508" strokeLinecap="round" fill="none">
              <path d={`M ${ex} 1545 L ${ex - 70} 1595 L ${ex - 135} 1620`} strokeWidth={5} />
              <path d={`M ${ex} 1545 L ${ex + 82} 1588 L ${ex + 165} 1635`} strokeWidth={5} />
              <path d={`M ${ex - 15} 1550 L ${ex - 38} 1635 L ${ex - 60} 1690`} strokeWidth={4} />
              <path d={`M ${ex + 22} 1550 L ${ex + 44} 1628 L ${ex + 90} 1665`} strokeWidth={3.5} />
            </g>
          )}

          {/* Swaying grass & trembling pebbles */}
          {blades}
          {pebbles}
        </>
      )}

      {/* Drifting/whipping leaves */}
      {leaves}

      {/* Volumetric Morel Pipe Smoke */}
      {smokeOpacity > 0.02 && (
        <g opacity={smokeOpacity}>
          {Array.from({ length: 12 }, (_, i) => {
            const phase = ((time * 0.24 + hash(i * 5.1)) % 1);
            const [sx0, sy0] = smokeOrigin;
            const driftX = sx0 + Math.sin(phase * Math.PI * 2 + i) * (24 + phase * 45) + smokeWind * phase * 240;
            const driftY = sy0 - phase * (340 - smokeWind * 120);
            const r = 14 + phase * 48;
            const alpha = Math.sin(phase * Math.PI) * (0.28 - smokeWind * 0.12);
            return <circle key={i} cx={driftX} cy={driftY} r={r} fill="#c4cde0" opacity={Math.max(0, alpha)} />;
          })}
        </g>
      )}
    </svg>
  );
};
