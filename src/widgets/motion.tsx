import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useStyle } from '../engine/context';
import { Panel, Paper, fullPanel } from './manga';
import { useSize } from './size';
import { clamp } from './theme';

/** Spring 0 -> 1 that starts `delay` frames into the current scene. */
export const usePop = (delay = 0, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness: 140 } });
};

/** Camera-shake transform for `length` frames after frame `at`. */
export const useShake = (at: number, strength = 18, length = 12) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > length) return 'translate(0px,0px)';
  const k = 1 - t / length;
  return `translate(${(random(`sx${frame}`) - 0.5) * strength * k}px, ${(random(`sy${frame}`) - 0.5) * strength * k}px)`;
};

/** Value that ramps from `from` to `to` between two frames. */
export const useRamp = (f0: number, f1: number, from = 0, to = 1, easing?: (x: number) => number) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [f0, f1], [from, to], { ...clamp, easing });
};

/**
 * Wraps every scene. anime: fade + slow zoom. manga: a hard cut with a quick panel "slam",
 * and (unless the scene draws its own panels) one full-page panel border around the scene.
 */
export const SceneFrame: React.FC<{ children: React.ReactNode; duration: number; panel?: boolean }> = ({ children, duration, panel = true }) => {
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  const { W, H } = useSize();
  if (manga) {
    const slam = interpolate(frame, [0, 5], [1.05, 1], clamp);
    const inP = interpolate(frame, [0, 3], [0, 1], clamp);
    return (
      <AbsoluteFill style={{ opacity: inP }}>
        <Paper />
        <AbsoluteFill style={{ transform: `scale(${slam})` }}>{panel ? <Panel points={fullPanel(W, H)} enter="none">{children}</Panel> : children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  const inP = interpolate(frame, [0, 8], [0, 1], clamp);
  const outP = interpolate(frame, [duration - 5, duration], [1, 0], clamp);
  const zoom = interpolate(frame, [0, duration], [1.04, 1], clamp);
  return <AbsoluteFill style={{ opacity: Math.min(inP, outP), transform: `scale(${zoom})` }}>{children}</AbsoluteFill>;
};

/** Sound effect at a frame of the current scene. Files live in public/sfx/. */
export const Sfx: React.FC<{ at: number; src: 'boom' | 'whoosh' | (string & {}); volume?: number }> = ({ at, src, volume = 0.6 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={60} layout="none">
    <Audio src={staticFile(src.includes('.') ? src : `sfx/${src}.wav`)} volume={volume} />
  </Sequence>
);

/** White flash that peaks at frame `at`. */
export const Flash: React.FC<{ at: number; strength?: number; color?: string }> = ({ at, strength = 0.85, color = '#fff' }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 3, at + 14], [0, strength, 0], clamp);
  return <AbsoluteFill style={{ background: color, opacity: o, zIndex: 5 }} />;
};
