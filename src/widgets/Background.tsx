import React from 'react';
import { AbsoluteFill, random, useCurrentFrame } from 'remotion';
import { useStyle } from '../engine/context';
import { Paper, Screentone } from './manga';
import { ACCENT } from './theme';
import { useSize, useViewBox } from './size';

/**
 * Scene backdrop. anime: dark radial gradient with drifting dust. manga: paper with screentone at the edges.
 * `dim` darkens everything (0..1); in manga it lays a darker tone over the panel.
 */
export const Background: React.FC<{ tint?: string; dim?: number; tone?: number }> = ({ tint = '#14213f', dim = 0, tone }) => {
  const frame = useCurrentFrame();
  const style = useStyle();
  const { W, H } = useSize();
  if (style === 'manga') {
    return (
      <AbsoluteFill>
        <Paper />
        <Screentone mask="edges" dot={tone ?? 0.45} opacity={0.55} />
        {dim > 0 && <Screentone dot={0.25 + dim * 1.2} spacing={9} opacity={Math.min(1, dim * 2)} />}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, ${tint} 0%, #080a14 62%, #04050a 100%)` }}>
      <svg viewBox={useViewBox()} style={{ position: 'absolute', inset: 0 }}>
        {new Array(46).fill(0).map((_, i) => {
          const x = random(`x${i}`) * W;
          const y = (random(`y${i}`) * H - frame * (0.4 + random(`s${i}`) * 0.8) + H * 4) % H;
          return <circle key={i} cx={x} cy={y} r={1 + random(`r${i}`) * 2.4} fill="#ffffff" opacity={0.08 + random(`o${i}`) * 0.22} />;
        })}
      </svg>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.65) 100%)' }} />
      <AbsoluteFill style={{ background: '#000', opacity: dim }} />
    </AbsoluteFill>
  );
};

/** Soft light behind a character (anime style only; manga backgrounds already carry their tone). */
export const Glow: React.FC<{ color?: string; opacity?: number; x?: number; y?: number; size?: number }> = ({ color = ACCENT, opacity = 0.35, x = 540, y = 1060, size = 900 }) => {
  const style = useStyle();
  if (style === 'manga') {
    return null;
  }
  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${color} 0%, transparent 65%)`,
        opacity,
      }}
    />
  );
};
