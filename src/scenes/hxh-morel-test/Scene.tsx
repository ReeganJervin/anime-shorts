import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { AudioTrack } from './AudioTrack';
import { AuraSystem, InterventionVfx } from './AuraSystem';
import { KilluaRealizationShot } from './KilluaRealizationShot';
import { WristGrabCloseUp } from './WristGrabCloseUp';
import {
  DURATION_FRAMES,
  FPS,
  H,
  T,
  W,
  clamp01,
  easeInOutCubic,
  easeInQuad,
  easeOutCubic,
  hash,
  lerp,
  prog,
} from './timeline';

export { DURATION_FRAMES, FPS, H, W };

/** Subtle drifting twilight dust & wind-whipped embers over painted plates. */
const AtmosphericDust: React.FC<{ pressure: number; time: number; warm?: number }> = ({
  pressure,
  time,
  warm = 0,
}) => (
  <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
    {Array.from({ length: 28 }, (_, i) => {
      const speed = 18 + pressure * 190;
      const baseX = hash(i * 17.3) * W;
      const baseY = 300 + hash(i * 23.1) * 1450;
      const x = ((baseX + time * speed * (0.5 + hash(i * 4.2))) % (W + 140)) - 70;
      const y = baseY + Math.sin(time * (1.8 + pressure * 5) + i * 2) * (14 + pressure * 32) - time * pressure * 24;
      const r = 1.6 + hash(i * 6.7) * 2.8 + warm * 1.5;
      const color = warm > 0.3 && i % 2 === 0 ? '#ffd76b' : '#cad6ed';
      return (
        <circle
          key={i}
          cx={x}
          cy={((y % H) + H) % H}
          r={r}
          fill={color}
          opacity={0.14 + warm * 0.42}
        />
      );
    })}
  </svg>
);

/** Drifting volumetric white smoke rising smoothly from Morel's pipe bowl. */
const PipeSmokeOverlay: React.FC<{
  origin: [number, number];
  opacity: number;
  wind?: number;
  time: number;
}> = ({ origin: [ox, oy], opacity, wind = 0, time }) => {
  if (opacity < 0.02) return null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
      {Array.from({ length: 14 }, (_, i) => {
        const phase = (time * 0.22 + hash(i * 5.7)) % 1;
        const x = ox + Math.sin(phase * Math.PI * 2 + i * 1.3) * (18 + phase * 38) + wind * phase * 260;
        const y = oy - phase * (360 - wind * 130);
        const r = 12 + phase * 46;
        const alpha = Math.sin(phase * Math.PI) * (0.24 - wind * 0.08) * opacity;
        return <circle key={i} cx={x} cy={y} r={r} fill="#d6e0f2" opacity={Math.max(0, alpha)} />;
      })}
    </svg>
  );
};

/** Silhouetted foreground grass tufts swaying softly at the very bottom corners for 2.5D depth. */
const ForegroundGrass: React.FC<{ pressure: number; time: number }> = ({ pressure, time }) => (
  <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
    {Array.from({ length: 24 }, (_, i) => {
      const side = i < 12 ? 0 : 1;
      const gx = side === 0 ? hash(i * 3.9) * 320 : W - hash(i * 3.9) * 320;
      const gy = 1925;
      const h = 110 + hash(i * 7.1) * 140;
      const sway = Math.sin(time * (1.8 + pressure * 6) + i * 0.7) * (10 + pressure * 24) + (side === 0 ? -1 : 1) * pressure * 42;
      return (
        <path
          key={i}
          d={`M ${gx - 8} ${gy} Q ${gx + sway * 0.5} ${gy - h * 0.5} ${gx + sway} ${gy - h} Q ${gx + sway * 0.5 + 8} ${gy - h * 0.5} ${gx + 8} ${gy} Z`}
          fill="#06080e"
          opacity={0.85}
        />
      );
    })}
  </svg>
);

/** Trembling pebbles & ground cracks reacting beneath Gon's boots during Pose 4-5. */
const GroundReaction: React.FC<{ intensity: number; center: [number, number]; time: number }> = ({
  intensity,
  center: [cx, cy],
  time,
}) => {
  const p = clamp01(intensity);
  if (p < 0.05) return null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
      <g opacity={p * 0.85} stroke="#07080d" strokeLinecap="round" fill="none">
        <path d={`M ${cx} ${cy} L ${cx - 88} ${cy + 46} L ${cx - 175} ${cy + 72}`} strokeWidth={6} />
        <path d={`M ${cx} ${cy} L ${cx + 96} ${cy + 38} L ${cx + 190} ${cy + 85}`} strokeWidth={6} />
        <path d={`M ${cx - 20} ${cy + 8} L ${cx - 52} ${cy + 95} L ${cx - 90} ${cy + 148}`} strokeWidth={4.5} />
      </g>
      {Array.from({ length: 16 }, (_, i) => {
        const px = cx + (hash(i * 11.7) - 0.5) * 680;
        const py = cy + (hash(i * 5.9) - 0.3) * 140;
        const r = 5 + hash(i * 2.3) * 11;
        const lev = Math.max(0, p - 0.2) / 0.8;
        const vibX = Math.sin(time * 52 + i * 3) * lev * 5;
        const liftY = lev * (18 + hash(i * 9.1) * 95) + Math.sin(time * 3.8 + i) * lev * 9;
        return (
          <polygon
            key={i}
            points={`${-r},0 ${-r * 0.4},${-r * 0.7} ${r * 0.7},${-r * 0.5} ${r},${r * 0.3} 0,${r * 0.7}`}
            fill="#222633"
            stroke="#07080e"
            strokeWidth={2.5}
            transform={`translate(${px + vibX} ${py - liftY}) rotate(${lev * (i * 34 + time * 45)})`}
          />
        );
      })}
    </svg>
  );
};

/** Subtle anime dialogue subtitle for Morel's calm challenge (SC02 only). */
const SubtitleLine: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < T.morelLineAt || sec > T.morelLineAt + T.morelLineDur) return null;
  const kIn = easeOutCubic(prog(sec, T.morelLineAt, T.morelLineAt + 0.25));
  const kOut = 1 - easeInOutCubic(prog(sec, T.morelLineAt + T.morelLineDur - 0.35, T.morelLineAt + T.morelLineDur));
  const opacity = Math.min(kIn, kOut);
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 225,
        left: 68,
        right: 68,
        textAlign: 'center',
        opacity,
        transform: `translateY(${(1 - kIn) * 14}px)`,
        zIndex: 35,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontFamily: '"Segoe UI", "Inter", Arial, sans-serif',
          fontWeight: 700,
          fontSize: 40,
          letterSpacing: 0.4,
          color: '#f5f7fc',
          lineHeight: 1.35,
          textShadow: '0 4px 18px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.9)',
        }}
      >
        “Don’t hold back. Show me what you’ve got.”
      </div>
    </div>
  );
};

export const HxHMorelScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;

  // Overall aura intensity curve across Gon's 6-pose escalation & post-arrest decay
  const aura =
    sec < T.pose1End + 0.8
      ? 0
      : sec < T.pose2End
        ? prog(sec, T.pose1End + 0.8, T.pose2End) * 0.16
        : sec < T.sc03End
          ? lerp(0.16, 0.42, easeInOutCubic(prog(sec, T.pose2End, T.sc03End)))
          : sec < T.sc04End
            ? lerp(0.42, 1.0, easeInOutCubic(prog(sec, T.sc04Start, T.sc04End)))
            : sec < T.impactAt
              ? 1.0
              : lerp(0.9, 0, easeOutCubic(prog(sec, T.impactAt + 0.1, T.sc07Start + 1.4)));

  // Controlled tremor ONLY at peak dangerous charge & wrist-grab impact
  let shakeAmp = 0;
  if (sec >= T.pose5End && sec < T.sc05Start) {
    shakeAmp = prog(sec, T.pose5End, T.sc04End) * 8;
  } else if (sec >= T.sc06Start && sec < T.impactAt) {
    shakeAmp = 10;
  } else if (sec >= T.impactAt && sec < T.impactAt + 0.65) {
    shakeAmp = (1 - prog(sec, T.impactAt, T.impactAt + 0.65)) * 24;
  }
  const shakeX = shakeAmp > 0 ? (hash(frame * 3.1) - 0.5) * 2 * shakeAmp : 0;
  const shakeY = shakeAmp > 0 ? (hash(frame * 7.7) - 0.5) * 2 * shakeAmp : 0;

  const dashProgress = sec >= T.dashStart && sec < T.impactAt ? prog(sec, T.dashStart, T.impactAt) : 0;
  const impactFrame =
    frame >= Math.round(T.impactAt * FPS) && frame < Math.round(T.impactAt * FPS) + 2
      ? 1.0
      : frame >= Math.round(T.impactAt * FPS) + 2 && frame < Math.round(T.impactAt * FPS) + 4
        ? 0.35
        : 0;

  const renderShot = () => {
    // ── SC01 (0.0–5.2s): Wide Establishing Shot in Moonlit Ruined Clearing ──
    if (sec < T.sc02Start) {
      const k = easeInOutCubic(prog(sec, T.sc01Start, T.sc01End));
      const scale = lerp(1.0, 1.055, k);
      return (
        <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: '50% 60%' }}>
          <Img
            src={staticFile('assets/hxh-morel/wide-establish.png')}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <PipeSmokeOverlay origin={[805, 735]} opacity={0.85} time={sec} />
          <AtmosphericDust pressure={0.05} time={sec} />
          <ForegroundGrass pressure={0.05} time={sec} />
        </AbsoluteFill>
      );
    }

    // ── SC02 (5.2–10.0s): Morel's Calm Challenge (2.5D parallax medium shot) ──
    if (sec < T.sc03Start) {
      const k = easeInOutCubic(prog(sec, T.sc02Start, T.sc02End));
      const bgScale = lerp(1.02, 1.06, k);
      const fgScale = lerp(1.0, 1.09, k);
      const breathY = Math.sin(sec * 1.8) * 4;
      return (
        <AbsoluteFill>
          <Img
            src={staticFile('assets/hxh-morel/bg-clearing.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${bgScale}) translateY(${-k * 12}px)`,
              filter: 'brightness(0.86)',
            }}
          />
          <AbsoluteFill style={{ transform: `scale(${fgScale}) translateY(${breathY}px)`, transformOrigin: '50% 38%' }}>
            <Img
              src={staticFile('assets/hxh-morel/morel-cutout.png')}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <PipeSmokeOverlay origin={[845, 225]} opacity={0.95} wind={0.04} time={sec} />
          </AbsoluteFill>
          <AtmosphericDust pressure={0.06} time={sec} />
        </AbsoluteFill>
      );
    }

    // ── SC03a (10.0–12.2s): Gon Pose 1 — Stands Focused ──
    if (sec < T.pose1End) {
      const k = easeInOutCubic(prog(sec, T.sc03Start, T.pose1End));
      const scale = lerp(1.0, 1.09, k);
      return (
        <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: '54% 44%' }}>
          <Img
            src={staticFile('assets/hxh-morel/gon-pose1.png')}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <ForegroundGrass pressure={0.08} time={sec} />
          <AtmosphericDust pressure={0.08} time={sec} />
        </AbsoluteFill>
      );
    }

    // ── SC03b (12.2–14.6s): Gon Pose 2 — Lowers Body & Tightens Fist ──
    if (sec < T.pose2End) {
      const k = easeOutCubic(prog(sec, T.pose1End, T.pose2End));
      const scale = lerp(1.0, 1.09, k);
      const tremor = k > 0.35 ? Math.sin(sec * 38) * (k - 0.35) * 4 : 0;
      return (
        <AbsoluteFill style={{ transform: `scale(${scale}) translate(${tremor}px, ${tremor * 0.5}px)`, transformOrigin: '44% 66%' }}>
          <Img
            src={staticFile('assets/hxh-morel/gon-pose2.png')}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <AuraSystem
            power={prog(sec, T.pose1End + 0.7, T.pose2End) * 0.22}
            bodyCenter={[490, 1080]}
            fistCenter={[440, 1345]}
            particlesOnly
            time={sec}
            frame={frame}
          />
          <AtmosphericDust pressure={0.14} time={sec} warm={k * 0.3} />
        </AbsoluteFill>
      );
    }

    // ── SC03c (14.6–17.5s): Gon Pose 3 — Shoulders & Arm Visibly Tense ──
    if (sec < T.sc03End) {
      const k = easeInOutCubic(prog(sec, T.pose2End, T.sc03End));
      const scale = lerp(1.02, 1.13, k);
      return (
        <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: '42% 48%' }}>
          <Img
            src={staticFile('assets/hxh-morel/gon-pose3.png')}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <AuraSystem
            power={lerp(0.18, 0.44, k)}
            bodyCenter={[475, 1040]}
            fistCenter={[325, 920]}
            particlesOnly
            time={sec}
            frame={frame}
          />
          <AtmosphericDust pressure={0.28} time={sec} warm={0.45} />
        </AbsoluteFill>
      );
    }

    // ── SC04a (17.5–20.5s): Gon Pose 4 — Aggressive Expression & Rising Pressure ──
    if (sec < T.pose4End) {
      const k = easeInOutCubic(prog(sec, T.sc04Start, T.pose4End));
      const bgScale = lerp(1.02, 1.1, k);
      const fgScale = lerp(1.0, 1.14, k);
      return (
        <AbsoluteFill>
          <Img
            src={staticFile('assets/hxh-morel/bg-clearing.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${bgScale})`,
              filter: `brightness(${lerp(0.85, 0.6, k)}) contrast(1.15)`,
            }}
          />
          <AbsoluteFill style={{ transform: `scale(${fgScale})`, transformOrigin: '48% 52%' }}>
            <AuraSystem
              power={lerp(0.42, 0.72, k)}
              bodyCenter={[530, 1080]}
              fistCenter={[275, 910]}
              time={sec}
              frame={frame}
            />
            <Img
              src={staticFile('assets/hxh-morel/gon-pose4-cutout.png')}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <GroundReaction intensity={lerp(0.3, 0.75, k)} center={[520, 1650]} time={sec} />
          </AbsoluteFill>
          <AtmosphericDust pressure={lerp(0.35, 0.72, k)} time={sec} warm={0.75} />
        </AbsoluteFill>
      );
    }

    // ── SC04b (20.5–22.5s): Morel Contrast Reaction Amidst Golden Gale ──
    if (sec < T.morelReactEnd) {
      const k = prog(sec, T.pose4End, T.morelReactEnd);
      const scale = lerp(1.02, 1.1, easeOutCubic(k));
      const glintShift = lerp(-40, 60, k);
      return (
        <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: '54% 38%' }}>
          <Img
            src={staticFile('assets/hxh-morel/morel-reaction.png')}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
          {/* Dynamic golden reflection glinting cleanly inside Morel's sunglasses lenses */}
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', mixBlendMode: 'screen' }}>
            <defs>
              <clipPath id="morelLensesClip">
                <ellipse cx={516} cy={508} rx={32} ry={16} transform="rotate(-6 516 508)" />
                <ellipse cx={616} cy={502} rx={38} ry={17} transform="rotate(-8 616 502)" />
              </clipPath>
            </defs>
            <g clipPath="url(#morelLensesClip)">
              <g transform={`translate(${516 + glintShift * 0.65} 508) skewX(-24)`}>
                <rect x={-11} y={-28} width={22} height={56} fill="#ffe587" opacity={0.55} />
              </g>
              <g transform={`translate(${616 + glintShift * 0.65} 502) skewX(-24)`}>
                <rect x={-12} y={-28} width={24} height={56} fill="#ffe587" opacity={0.55} />
              </g>
            </g>
          </svg>
          <PipeSmokeOverlay origin={[970, 175]} opacity={0.85} wind={0.95} time={sec} />
          <AtmosphericDust pressure={0.92} time={sec} warm={0.9} />
        </AbsoluteFill>
      );
    }

    // ── SC04c (22.5–24.5s): Gon Pose 5 — Fully Committed Deep Stance ──
    if (sec < T.pose5End) {
      const k = easeInOutCubic(prog(sec, T.morelReactEnd, T.pose5End));
      const scale = lerp(1.12, 1.25, k);
      return (
        <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px) scale(${scale})`, transformOrigin: '45% 50%' }}>
          <Img
            src={staticFile('assets/hxh-morel/bg-clearing.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'brightness(0.45) contrast(1.25)',
            }}
          />
          <AuraSystem
            power={lerp(0.76, 0.96, k)}
            bodyCenter={[520, 1080]}
            fistCenter={[275, 910]}
            time={sec}
            frame={frame}
          />
          <Img
            src={staticFile('assets/hxh-morel/gon-pose4-cutout.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'contrast(1.18) saturate(1.12)',
            }}
          />
          <GroundReaction intensity={lerp(0.75, 1.0, k)} center={[520, 1650]} time={sec} />
          <AtmosphericDust pressure={0.95} time={sec} warm={1.0} />
        </AbsoluteFill>
      );
    }

    // ── SC04d (24.5–26.0s): Gon Pose 6 — Brink of Release (Tight Intense Shadowed Shot) ──
    if (sec < T.sc05Start) {
      const k = easeInQuad(prog(sec, T.pose5End, T.sc04End));
      const scale = lerp(1.88, 2.08, k);
      return (
        <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px) scale(${scale})`, transformOrigin: '44% 46%' }}>
          <Img
            src={staticFile('assets/hxh-morel/gon-pose4.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'contrast(1.24) brightness(0.92)',
            }}
          />
          {/* Deep menacing shadow descending across Gon's brow */}
          <AbsoluteFill
            style={{
              background: 'linear-gradient(to bottom, rgba(4,4,8,0.88) 0%, rgba(4,4,8,0.68) 43%, transparent 56%)',
              pointerEvents: 'none',
            }}
          />
          <AuraSystem
            power={1.0}
            bodyCenter={[480, 1040]}
            fistCenter={[275, 910]}
            particlesOnly
            time={sec}
            frame={frame}
          />
          <AtmosphericDust pressure={1.0} time={sec} warm={1.0} />
        </AbsoluteFill>
      );
    }

    // ── SC05 (26.0–30.5s): Killua Realizes the Danger (Live Animated Eyes!) ──
    if (sec < T.sc06Start) {
      const gazeShift = easeInOutCubic(prog(sec, T.killuaShiftAt, T.killuaShiftAt + 0.65));
      const realize = easeOutCubic(prog(sec, T.killuaRealizeAt, T.killuaRealizeAt + 0.85));
      const gasp = easeOutCubic(prog(sec, T.killuaRealizeAt + 0.3, T.killuaRealizeAt + 1.1));
      const sweat = prog(sec, T.killuaRealizeAt + 0.7, T.killuaPauseAt + 0.4);
      const launchDrop = easeInQuad(prog(sec, T.sc05End - 0.18, T.sc05End));
      const camScale = lerp(1.0, 1.14, prog(sec, T.sc05Start, T.sc05End));

      return (
        <AbsoluteFill style={{ transform: `scale(${camScale})`, transformOrigin: '50% 52%' }}>
          <KilluaRealizationShot
            gazeX={gazeShift * 0.9}
            realize={realize}
            gasp={gasp}
            auraReflect={lerp(0.15, 0.95, realize)}
            sweat={sweat}
            launchDrop={launchDrop}
            time={sec}
          />
        </AbsoluteFill>
      );
    }

    // ── SC06a (30.5–30.82s): Gon Begins Thrusting Jajanken Forward ──
    if (sec < T.dashStart) {
      const k = easeInQuad(prog(sec, T.sc06Start, T.gonLungeEnd));
      const scale = lerp(1.22, 1.36, k);
      return (
        <AbsoluteFill style={{ transform: `translate(${shakeX + k * 75}px, ${shakeY}px) scale(${scale})`, transformOrigin: '45% 50%' }}>
          <Img
            src={staticFile('assets/hxh-morel/bg-clearing.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'brightness(0.45) contrast(1.25)',
            }}
          />
          <AuraSystem power={1.0} bodyCenter={[520, 1080]} fistCenter={[275, 910]} time={sec} frame={frame} />
          <Img
            src={staticFile('assets/hxh-morel/gon-pose4-cutout.png')}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </AbsoluteFill>
      );
    }

    // ── SC06b (30.82–31.06s): Killua Suddenly Enters Frame (Supersonic Dash) ──
    if (sec < T.impactAt) {
      const dashK = easeOutCubic(dashProgress);
      const killuaX = lerp(960, 120, dashK);
      return (
        <AbsoluteFill style={{ background: '#050812' }}>
          <Img
            src={staticFile('assets/hxh-morel/bg-clearing.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'blur(6px) brightness(0.5)',
            }}
          />
          {/* Gon on left mid-lunge */}
          <Img
            src={staticFile('assets/hxh-morel/gon-pose4-cutout.png')}
            style={{
              position: 'absolute',
              left: -140,
              top: 60,
              width: W,
              height: H,
              objectFit: 'cover',
              transform: 'scale(0.95)',
            }}
          />
          {/* Killua cyan afterimage + sprinting foreground cutout entering from right */}
          <Img
            src={staticFile('assets/hxh-morel/killua-observer-cutout.png')}
            style={{
              position: 'absolute',
              left: killuaX + 210,
              top: 390,
              width: 580,
              height: 1500,
              objectFit: 'contain',
              opacity: 0.35,
              transform: 'scaleX(-1) rotate(14deg)',
              filter: 'drop-shadow(0 0 24px #78e8ff)',
            }}
          />
          <Img
            src={staticFile('assets/hxh-morel/killua-observer-cutout.png')}
            style={{
              position: 'absolute',
              left: killuaX,
              top: 380,
              width: 580,
              height: 1500,
              objectFit: 'contain',
              transform: 'scaleX(-1) rotate(14deg)',
              filter: 'drop-shadow(0 0 18px #78e8ff)',
            }}
          />
          <InterventionVfx dashProgress={dashProgress} impactFrame={0} frame={frame} />
        </AbsoluteFill>
      );
    }

    // ── SC06c (31.06–32.3s): Clear Physical Wrist-Grab Contact + Impact Frame ──
    if (sec < T.wristGrabEnd) {
      const contactK = prog(sec, T.impactAt, T.wristGrabEnd);
      const impactFilter =
        impactFrame > 0.7
          ? 'invert(1) contrast(5) grayscale(1)'
          : impactFrame > 0.1
            ? 'contrast(6) grayscale(1) brightness(1.3)'
            : undefined;
      return (
        <AbsoluteFill
          style={{
            transform: `translate(${shakeX}px, ${shakeY}px) scale(${lerp(1.08, 1.0, easeOutCubic(contactK))})`,
            filter: impactFilter,
          }}
        >
          <WristGrabCloseUp contactProgress={contactK} aura={aura} frame={frame} time={sec} />
          <InterventionVfx dashProgress={0} impactFrame={impactFrame} frame={frame} />
        </AbsoluteFill>
      );
    }

    // ── SC06d (32.3–33.6s): Killua Reaction — Grave & Protective After Stop ──
    if (sec < T.killuaReactEnd) {
      const k = prog(sec, T.wristGrabEnd, T.killuaReactEnd);
      return (
        <AbsoluteFill style={{ transform: `scale(${lerp(1.12, 1.04, easeOutCubic(k))})`, transformOrigin: '50% 50%' }}>
          <KilluaRealizationShot
            gazeX={0.55}
            realize={0.85}
            gasp={1 - k * 0.6}
            auraReflect={lerp(0.65, 0.12, k)}
            sweat={0.8}
            launchDrop={0}
            time={sec}
          />
          <AtmosphericDust pressure={0.25} time={sec} warm={lerp(0.7, 0.15, k)} />
        </AbsoluteFill>
      );
    }

    // ── SC06e (33.6–35.0s): Gon Reaction — Frozen Mid-Stance, Aura Collapsing ──
    if (sec < T.sc07Start) {
      const k = prog(sec, T.killuaReactEnd, T.sc07Start);
      const breathY = Math.sin(sec * 7) * 5 * (1 - k * 0.4);
      return (
        <AbsoluteFill style={{ transform: `scale(${lerp(1.24, 1.12, easeOutCubic(k))}) translateY(${breathY}px)`, transformOrigin: '50% 42%' }}>
          <Img
            src={staticFile('assets/hxh-morel/bg-clearing.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: `brightness(${lerp(0.65, 0.9, k)})`,
            }}
          />
          <AuraSystem power={lerp(0.35, 0.06, k)} bodyCenter={[520, 1080]} fistCenter={[275, 910]} particlesOnly time={sec} frame={frame} />
          <Img
            src={staticFile('assets/hxh-morel/gon-pose4-cutout.png')}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <AtmosphericDust pressure={0.2} time={sec} warm={lerp(0.5, 0.1, k)} />
        </AbsoluteFill>
      );
    }

    // ── SC07a (35.0–37.8s): Aftermath — Gon Realizing Killua Stopped Him ──
    if (sec < T.afterGonEnd) {
      const k = easeInOutCubic(prog(sec, T.sc07Start, T.afterGonEnd));
      const breath = 1 + Math.sin(sec * 2.6) * 0.004;
      const scale = lerp(1.12, 1.02, k) * breath;
      return (
        <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: '52% 44%' }}>
          <Img
            src={staticFile('assets/hxh-morel/gon-pose1.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'brightness(0.84) contrast(1.06) saturate(0.88)',
            }}
          />
          <AtmosphericDust pressure={0.08} time={sec} warm={lerp(0.28, 0, k)} />
          <ForegroundGrass pressure={0.05} time={sec} />
        </AbsoluteFill>
      );
    }

    // ── SC07b (37.8–40.6s): Aftermath — Morel Observing Calmly ──
    if (sec < T.afterMorelEnd) {
      const k = easeInOutCubic(prog(sec, T.afterGonEnd, T.afterMorelEnd));
      const bgScale = lerp(1.04, 1.0, k);
      const fgScale = lerp(1.06, 1.01, k);
      return (
        <AbsoluteFill>
          <Img
            src={staticFile('assets/hxh-morel/bg-clearing.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${bgScale})`,
              filter: 'brightness(0.88)',
            }}
          />
          <AbsoluteFill style={{ transform: `scale(${fgScale})`, transformOrigin: '50% 40%' }}>
            <Img
              src={staticFile('assets/hxh-morel/morel-cutout.png')}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <PipeSmokeOverlay origin={[845, 225]} opacity={0.92} wind={0.02} time={sec} />
          </AbsoluteFill>
          <AtmosphericDust pressure={0.04} time={sec} />
        </AbsoluteFill>
      );
    }

    // ── SC07c (40.6–44.5s): Quiet Wide Tableau Settling Into Stillness ──
    const pullK = easeInOutCubic(prog(sec, T.afterMorelEnd, T.sc07End));
    const scale = lerp(1.08, 1.0, pullK);
    return (
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: '50% 58%' }}>
        <Img
          src={staticFile('assets/hxh-morel/wide-establish.png')}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <PipeSmokeOverlay origin={[805, 735]} opacity={0.9} time={sec} />
        <AtmosphericDust pressure={0.03} time={sec} />
        <ForegroundGrass pressure={0.03} time={sec} />
      </AbsoluteFill>
    );
  };

  // Smooth bookend fade-in / fade-out
  const bookendOpacity =
    sec < 0.55
      ? prog(sec, 0, 0.55)
      : sec > T.sc07End - 0.9
        ? 1 - prog(sec, T.sc07End - 0.9, T.sc07End)
        : 1;

  const vignetteDarkness = 0.44 + aura * 0.34;

  return (
    <AbsoluteFill style={{ background: '#030408', overflow: 'hidden' }}>
      <AbsoluteFill style={{ opacity: bookendOpacity }}>
        {renderShot()}

        {/* Atmospheric vignette */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at 50% 50%, transparent 48%, rgba(2,3,8,${vignetteDarkness}) 100%)`,
            pointerEvents: 'none',
            zIndex: 28,
          }}
        />

        {/* Subtle vertical top/bottom dark edges */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 90, background: 'linear-gradient(to bottom, rgba(2,3,8,0.82), transparent)', pointerEvents: 'none', zIndex: 29 }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 140, background: 'linear-gradient(to top, rgba(2,3,8,0.88), transparent)', pointerEvents: 'none', zIndex: 29 }} />

        <SubtitleLine sec={sec} />
      </AbsoluteFill>

      <AudioTrack />
    </AbsoluteFill>
  );
};
