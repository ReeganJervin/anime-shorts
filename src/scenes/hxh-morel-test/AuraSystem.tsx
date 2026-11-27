import React, { useEffect, useRef } from 'react';
import { H, W, clamp01, hash } from './timeline';

export type AuraSystemProps = {
  /** 0..1: overall Nen intensity */
  power: number;
  /** Body center [x, y] in canvas coordinates */
  bodyCenter: [number, number];
  /** Fist center [x, y] in canvas coordinates */
  fistCenter: [number, number];
  /** Current time in seconds */
  time: number;
  /** Current frame number for deterministic particles */
  frame: number;
  /** 0..1: flash shockwave ring triggered at Killua's interruption */
  shockwave?: number;
  /** Render the bright Jajanken fist orb (false on close-up face shots where fist is off-screen) */
  showFistOrb?: boolean;
  /** Render only particle sparks (for close-up face overlays without obscuring facial features) */
  particlesOnly?: boolean;
};

/**
 * 5-Layer Hunter x Hunter Nen System:
 *   Layer 1: Soft inner glow hugging Gon's silhouette
 *   Layer 2: Flowing flame-like golden/amber aura tongues & Jajanken fist core
 *   Layer 3: Deterministic HTML5 Canvas spark/ember/dust particle system + shockwave
 *   Layer 4: SVG feTurbulence heat-wave distortion behind Gon
 *   Layer 5: Energy arcs wrapping his forearm & fist
 */
export const AuraSystem: React.FC<AuraSystemProps> = ({
  power,
  bodyCenter,
  fistCenter,
  time,
  frame,
  shockwave = 0,
  showFistOrb = true,
  particlesOnly = false,
}) => {
  const p = clamp01(power);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [bx, by] = bodyCenter;
  const [fx, fy] = fistCenter;

  // Layer 3: Deterministic HTML5 Canvas particles (rising Nen embers + sparks + shockwave)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, W, H);
    if (p < 0.01 && shockwave < 0.01) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Rising aura embers around Gon's body
    const emberCount = Math.floor(p * 85);
    for (let i = 0; i < emberCount; i++) {
      const period = 42 + hash(i * 3.7) * 44;
      const phase = ((frame + hash(i * 9.3) * period) % period) / period;
      const spreadX = (hash(i * 5.1) - 0.5) * (240 + p * 180);
      const wobble = Math.sin(time * 7 + i * 1.9) * (12 + p * 22);
      const px = bx + spreadX + wobble;
      const py = by + 220 - phase * (560 + p * 340);
      const size = (2.5 + hash(i * 11.1) * 6.5) * (1 - phase * 0.65) * (0.5 + p * 0.7);
      const alpha = Math.sin(phase * Math.PI) * (0.45 + p * 0.5);

      ctx.fillStyle = i % 3 === 0 ? `rgba(255, 248, 200, ${alpha})` : `rgba(255, 195, 55, ${alpha})`;
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Converging Jajanken sparks snapping into Gon's fist
    if (showFistOrb) {
      const sparkCount = Math.floor(p * 32);
      for (let i = 0; i < sparkCount; i++) {
        const period = 18 + hash(i * 4.3) * 16;
        const phase = ((frame + hash(i * 6.7) * period) % period) / period;
        const angle = hash(i * 13.9) * Math.PI * 2 + time * 1.4;
        const dist = (1 - phase) * (140 + p * 210);
        const sx = fx + Math.cos(angle) * dist;
        const sy = fy + Math.sin(angle) * dist;
        const sx2 = fx + Math.cos(angle) * (dist + 26 + p * 28);
        const sy2 = fy + Math.sin(angle) * (dist + 26 + p * 28);

        ctx.strokeStyle = `rgba(255, 232, 130, ${phase * p * 0.9})`;
        ctx.lineWidth = 2 + p * 2.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx2, sy2);
        ctx.stroke();
      }
    }

    // Arrested momentum shockwave ring at Killua's interruption
    if (shockwave > 0.01 && shockwave < 1) {
      const r = 40 + shockwave * 780;
      const alpha = (1 - shockwave) * 0.9;
      ctx.strokeStyle = `rgba(255, 245, 210, ${alpha})`;
      ctx.lineWidth = (1 - shockwave) * 28 + 2;
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Scattered gold sparks bursting out from the blocked fist
      for (let i = 0; i < 36; i++) {
        const a = hash(i * 19.7) * Math.PI * 2;
        const speed = 220 + hash(i * 29.3) * 560;
        const px = fx + Math.cos(a) * shockwave * speed;
        const py = fy + Math.sin(a) * shockwave * speed;
        ctx.fillStyle = i % 2 === 0 ? `rgba(140, 230, 255, ${alpha})` : `rgba(255, 215, 95, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, (1 - shockwave) * 7 + 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }, [p, bx, by, fx, fy, time, frame, shockwave]);

  if (p < 0.01 && shockwave < 0.01) return null;

  // Layer 2: Procedural flame-like aura contour path around Gon's body
  const buildFlamePath = (rx: number, ry: number, tongues: number, seed: number, scale: number) => {
    const pts: string[] = [];
    const quant = Math.floor(frame / 2);
    for (let i = 0; i <= tongues * 2; i++) {
      const a = (i / (tongues * 2)) * Math.PI * 2 - Math.PI / 2;
      const outer = i % 2 === 0;
      const upward = Math.max(0, -Math.sin(a));
      const flicker = hash(seed + i * 7.1 + quant * 13.7);
      const rMul = outer ? 1 + (0.16 + upward * 0.62 + flicker * 0.25) * p * scale : 1 + 0.05 * p;
      const px = bx + Math.cos(a) * rx * rMul;
      const py = by + Math.sin(a) * ry * rMul - (outer ? upward * 55 * p * scale : 0);
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return `M ${pts.join(' L ')} Z`;
  };

  const outerAura = buildFlamePath(145, 290, 24, 100, 1.15);
  const innerAura = buildFlamePath(110, 245, 20, 300, 0.72);

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
        <defs>
          <radialGradient id="auraSoftGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff7cc" stopOpacity={p * 0.65} />
            <stop offset="50%" stopColor="#ffb82e" stopOpacity={p * 0.32} />
            <stop offset="100%" stopColor="#ff6600" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="auraFlameOuter" cx="50%" cy="56%" r="54%">
            <stop offset="0%" stopColor="#fff4b0" stopOpacity={0.78 * p} />
            <stop offset="55%" stopColor="#ffaa22" stopOpacity={0.55 * p} />
            <stop offset="100%" stopColor="#ff5500" stopOpacity={0.18 * p} />
          </radialGradient>
          <radialGradient id="jajankenFistCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={Math.min(1, p * 1.3)} />
            <stop offset="28%" stopColor="#ffe878" stopOpacity={p * 0.95} />
            <stop offset="65%" stopColor="#ff9114" stopOpacity={p * 0.5} />
            <stop offset="100%" stopColor="#ff4500" stopOpacity="0" />
          </radialGradient>
          {/* Layer 4: Subtle Heat-Wave Turbulence around Gon */}
          <filter id="nenHeat" x="-25%" y="-25%" width="150%" height="150%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02 0.06" numOctaves={2} seed={Math.floor(frame / 2)} result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={p * 26} />
          </filter>
        </defs>

        {/* Layer 1: Soft ambient body glow */}
        {!particlesOnly && <ellipse cx={bx} cy={by} rx={260 + p * 150} ry={400 + p * 180} fill="url(#auraSoftGlow)" />}

        {/* Layer 2 + Layer 4: Heat-warped flame aura ribbons */}
        {!particlesOnly && (
          <g filter={p > 0.25 ? 'url(#nenHeat)' : undefined}>
            <path d={outerAura} fill="url(#auraFlameOuter)" />
            <path d={innerAura} fill="#fff3b0" opacity={0.48 * p} />
          </g>
        )}

        {/* Layer 5: Concentrated Jajanken Rock Orb & jagged arcs around fist */}
        {showFistOrb && p > 0.04 && (
          <g>
            <circle cx={fx} cy={fy} r={55 + p * 145 + Math.sin(time * 28) * 10 * p} fill="url(#jajankenFistCore)" />
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2 + time * 2.4;
              const r0 = 28 + p * 25;
              const r1 = 68 + p * 125 + Math.sin(time * 22 + i * 1.7) * 24;
              const mx = fx + Math.cos(a + 0.16) * (r0 + r1) * 0.5;
              const my = fy + Math.sin(a + 0.16) * (r0 + r1) * 0.5;
              return (
                <path
                  key={i}
                  d={`M ${fx + Math.cos(a) * r0} ${fy + Math.sin(a) * r0} Q ${mx} ${my} ${fx + Math.cos(a) * r1} ${fy + Math.sin(a) * r1}`}
                  fill="none"
                  stroke={i % 2 === 0 ? '#fff6c4' : '#ffaa28'}
                  strokeWidth={2 + p * 4}
                  strokeLinecap="round"
                  opacity={0.45 + p * 0.5}
                />
              );
            })}
          </g>
        )}
      </svg>

      {/* Layer 3: Canvas Particle Overlay */}
      <canvas ref={canvasRef} width={W} height={H} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
    </div>
  );
};

// =========================================================================
// Scene 06: Supersonic Speed Lines & High-Contrast B&W Impact Frame
// =========================================================================
export const InterventionVfx: React.FC<{
  /** 0..1 progress of Killua's dash across screen */
  dashProgress: number;
  /** 0..1 intensity of high-contrast anime impact frame */
  impactFrame: number;
  /** frame for deterministic jitter */
  frame: number;
}> = ({ dashProgress, impactFrame, frame }) => {
  const showSpeed = dashProgress > 0 && dashProgress < 1;
  const showImpact = impactFrame > 0.05;
  if (!showSpeed && !showImpact) return null;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 25 }}>
      {/* Horizontal dash speed lines & soft cyan afterimage streak */}
      {showSpeed && (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id="dashStreakGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#78e1ff" stopOpacity="0" />
              <stop offset="50%" stopColor="#78e1ff" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#78e1ff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x={0} y={560} width={W} height={820} fill="url(#dashStreakGrad)" />
          {Array.from({ length: 44 }, (_, i) => {
            const y = 320 + hash(i * 4.7 + frame) * 1240;
            const len = 260 + hash(i * 9.2) * 760;
            const x = hash(i * 13.3 + frame * 0.5) * W - len * 0.4;
            return (
              <line
                key={i}
                x1={x}
                y1={y}
                x2={x + len}
                y2={y}
                stroke={i % 3 === 0 ? '#8ef0ff' : '#ffffff'}
                strokeWidth={2 + hash(i * 6.1) * 7}
                opacity={0.78}
              />
            );
          })}
        </svg>
      )}

      {/* Manga / Anime High-Contrast B&W Impact Frame (radial spikes leaving character silhouettes visible!) */}
      {showImpact && (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {/* Converging stark ink spikes centered on Killua gripping Gon's wrist */}
          {Array.from({ length: 44 }, (_, i) => {
            const a = (i / 44) * Math.PI * 2;
            const r0 = 330 + hash(i * 3.3 + frame) * 140;
            const r1 = 1400;
            const w = 0.018 + hash(i * 8.1) * 0.032;
            const cx = 610;
            const cy = 1040;
            return (
              <polygon
                key={i}
                points={`${cx + Math.cos(a) * r0},${cy + Math.sin(a) * r0} ${cx + Math.cos(a - w) * r1},${cy + Math.sin(a - w) * r1} ${cx + Math.cos(a + w) * r1},${cy + Math.sin(a + w) * r1}`}
                fill={impactFrame > 0.5 ? '#ffffff' : '#060608'}
                opacity={0.9}
              />
            );
          })}
          {/* Crisp spark flash right at wrist contact */}
          <circle cx={610} cy={1040} r={44} fill="#ffffff" opacity={0.92} />
        </svg>
      )}
    </div>
  );
};
