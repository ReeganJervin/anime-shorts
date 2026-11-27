import { ThreeCanvas } from '@remotion/three';
import React from 'react';
import { AbsoluteFill, Audio, Sequence, getInputProps, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Hud } from './Hud';
import { Scene } from './Scene';
import { CLASH, EV, FIRE_HITS, FIRE_LAUNCH, FPS, H, REAL_SECONDS, W, unwarp, warp } from './timeline';

export const MAGNA_VS_DANTE = { id: 'magna-vs-dante-3d', fps: FPS, width: W, height: H, durationInFrames: REAL_SECONDS * FPS };

const at = (sceneT: number) => Math.round(unwarp(sceneT) * FPS);
const Sfx: React.FC<{ t: number; src: 'boom' | 'whoosh'; volume?: number }> = ({ t, src, volume = 1 }) => (
  <Sequence from={Math.max(0, at(t))} durationInFrames={FPS * 2} layout="none">
    <Audio src={staticFile(`sfx/${src}.wav`)} volume={volume} />
  </Sequence>
);

export const MagnaVsDante: React.FC = () => {
  const frame = useCurrentFrame();
  const t = warp(frame / FPS);
  const total = REAL_SECONDS * FPS;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }} camera={{ fov: 50, near: 0.05, far: 600, position: [0, 3, 12] }}>
        <Scene t={t} post={!getInputProps().nopost} />
      </ThreeCanvas>
      <Hud t={t} />

      <Audio
        src={staticFile('music/action/battle-drums-action.mp3')}
        volume={(f) => interpolate(f, [0, 15, at(EV.impact) - 4, at(EV.impact), at(EV.impact) + 40, total - 30, total], [0, 0.55, 0.55, 0.1, 0.5, 0.5, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
      />
      <Sfx t={0.4} src="whoosh" />
      <Sfx t={0.75} src="boom" volume={0.6} />
      <Sfx t={EV.crush} src="boom" />
      <Sfx t={EV.breakFree} src="boom" />
      {FIRE_LAUNCH.map((l) => <Sfx key={l} t={l} src="whoosh" volume={0.7} />)}
      {FIRE_HITS.map((f) => <Sfx key={f} t={f} src="boom" volume={0.7} />)}
      <Sfx t={EV.slam} src="boom" />
      <Sfx t={EV.equalize} src="boom" volume={0.8} />
      <Sfx t={EV.dash} src="whoosh" />
      {CLASH.map((c) => <Sfx key={c.t} t={c.t} src="boom" volume={0.55} />)}
      <Sfx t={EV.lunge} src="whoosh" />
      <Sfx t={EV.impact} src="boom" />
      <Sfx t={EV.impact + 0.05} src="boom" volume={0.8} />
    </AbsoluteFill>
  );
};
