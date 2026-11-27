import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { H, W, clamp01, lerp } from './timeline';

export type KilluaRealizationShotProps = {
  /** -1..1: iris horizontal gaze shift toward Gon's charging fist */
  gazeX: number;
  /** 0..1: pupil constriction to cat-like assassin slits + tension */
  realize: number;
  /** 0..1: crossfade from calm closed-mouth mask to parted-lip gasp mask */
  gasp: number;
  /** 0..1: golden Nen flare reflected inside irises and across face edge */
  auraReflect: number;
  /** 0..1: cold sweat drop visibility & slide */
  sweat: number;
  /** 0..1: sudden downward flinch/launch at end of shot */
  launchDrop: number;
  /** time in seconds */
  time: number;
};

/**
 * Hybrid painted + live-animated Killua extreme close-up:
 * Uses `killua-closeup-calm-mask.png` & `killua-closeup-gasp-mask.png` (carved almond eye sockets)
 * layered cleanly OVER live 30 FPS sapphire-blue irises, contracting cat-slit pupils,
 * golden Nen reflections, eyelid tension, and a cold sweat bead.
 */
export const KilluaRealizationShot: React.FC<KilluaRealizationShotProps> = ({
  gazeX,
  realize,
  gasp,
  auraReflect,
  sweat,
  launchDrop,
  time,
}) => {
  const r = clamp01(realize);
  const g = clamp01(gasp);

  // Exact eye-socket centers from OpenCV mask calibration (eye-coords.json)
  const leftEye = { cx: 270, cy: 1042 };
  const rightEye = { cx: 788, cy: 1042 };

  // Iris & pupil acting parameters
  const irisX = gazeX * 26 + Math.sin(time * 24) * r * 1.4; // subtle adrenaline tremor on realization
  const irisY = r * 4;
  const pupilRx = lerp(24, 9.5, r); // round -> sharp cat slit
  const pupilRy = lerp(28, 36, r);
  const lidDrop = lerp(0, 18, r); // upper eyelid tightens in dread

  const renderLiveEye = (cx: number, cy: number, key: string) => (
    <g key={key} transform={`translate(${cx} ${cy})`}>
      {/* Cool twilight sclera matching exact painted corner tone so carved rim blends seamlessly */}
      <ellipse cx={0} cy={0} rx={152} ry={90} fill="#9aaac0" />
      <ellipse cx={0} cy={-18} rx={148} ry={48} fill="#7e8fa8" opacity={0.65} />

      {/* Moving sapphire-blue anime iris */}
      <g transform={`translate(${irisX} ${irisY})`}>
        <circle cx={0} cy={0} r={54} fill="#142952" />
        <circle cx={0} cy={1} r={46} fill="#2b59a3" />
        <ellipse cx={0} cy={18} rx={34} ry={18} fill="#6ea7f0" opacity={0.62} />

        {/* Golden reflection of Gon's Jajanken Nen on cornea */}
        {auraReflect > 0.02 && (
          <ellipse
            cx={19}
            cy={7}
            rx={14 + auraReflect * 5}
            ry={20 + auraReflect * 4}
            fill="#ffcf48"
            opacity={auraReflect * 0.72}
          />
        )}

        {/* Sharp contracting pupil */}
        <ellipse cx={0} cy={0} rx={pupilRx} ry={pupilRy} fill="#070d1c" />

        {/* Crisp anime specular catchlight */}
        <circle cx={-18} cy={-18} r={10} fill="#ffffff" opacity={0.92} />
        <circle cx={16} cy={15} r={4.5} fill="#ffffff" opacity={0.65} />
      </g>

      {/* Tense upper eyelid shadow tightening as Killua realizes danger */}
      <rect x={-152} y={-92} width={304} height={26 + lidDrop} fill="#4d5c73" opacity={0.78 + r * 0.2} />
      <line x1={-144} y1={-66 + lidDrop} x2={144} y2={-66 + lidDrop} stroke="#0e111a" strokeWidth={5 + r * 3} />
    </g>
  );

  const breathY = Math.sin(time * 2.1) * 3 + launchDrop * 48;

  return (
    <AbsoluteFill style={{ background: '#04060d', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translateY(${breathY}px)` }}>
        {/* Layer 1: Live 30 FPS animated eyes sitting behind carved eye sockets */}
        <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {renderLiveEye(leftEye.cx, leftEye.cy, 'L')}
          {renderLiveEye(rightEye.cx, rightEye.cy, 'R')}
        </svg>

        {/* Layer 2: Painted Madhouse Killua face mask (calm -> parted-lip gasp crossfade) */}
        <Img
          src={staticFile('assets/hxh-morel/killua-closeup-calm-mask.png')}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {g > 0.01 && (
          <Img
            src={staticFile('assets/hxh-morel/killua-closeup-gasp-mask.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: g,
            }}
          />
        )}

        {/* Layer 3: Dynamic golden Nen glare washing across right cheek & brow + cold sweat bead */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 96% 48%, rgba(255, 200, 72, ${0.14 + auraReflect * 0.36}) 0%, transparent 55%)`,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />
        {sweat > 0.03 && (
          <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            <g transform={`translate(876 ${1150 + sweat * 54})`} opacity={clamp01(sweat) * 0.92}>
              <path d="M 0 0 Q 14 26 0 46 Q -14 26 0 0 Z" fill="#a8d4f5" stroke="#141824" strokeWidth={3} />
              <ellipse cx={-3} cy={24} rx={2.5} ry={7} fill="#ffffff" opacity={0.85} />
            </g>
          </svg>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
