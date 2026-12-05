import React from 'react';
import { AbsoluteFill, Composition, useCurrentFrame } from 'remotion';
import { Owner } from './Owner';
import { Jack, JackBack, GlovedGrip } from './Jack';
import { H, W } from './paint';
import { ItemArt } from './Items';
import { animateCharacter } from './animEngine';

// A test bench for the drawings: renders one piece on a neutral backdrop.
//   npx remotion still src/index.ts pawn-anime-lab out.png --props="{\"view\":\"owner\"}"
const Views: Record<string, React.FC<{ frame: number }>> = {
  owner: () => (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <g transform="translate(40 300)">
        <Owner rig={animateCharacter({ character: 'owner', action: 'point', frame: 25, duration: 50 })} />
      </g>
    </svg>
  ),
  jack: () => (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <g transform="translate(-20 60) scale(0.62)">
        <Jack rig={animateCharacter({ character: 'jack', action: 'negotiate', frame: 25, duration: 60 })} />
      </g>
      <g transform="translate(520 60) scale(0.62)">
        <Jack mouth={0.8} glint={1.5} tilt={-6} reveal={0.6} rig={animateCharacter({ character: 'jack', action: 'point', frame: 25, duration: 50 })} />
      </g>
      <g transform="translate(200 1700) scale(1.1)"><JackBack walk={0.25} moving /></g>
      <g transform="translate(600 1700) scale(1.1)"><JackBack turn={1} /></g>
      <g transform="translate(680 980)"><GlovedGrip /></g>
    </svg>
  ),
  item: () => {
    const img = { kind: 'image' as const, src: 'art/escanor-walk/boot.png', aspect: 0.75 };
    const kat = { kind: 'katana' as const, saya: '#1b1b22', wrap: '#6e1f2a', tsubaShape: 'round' as const, cord: '#b3161c' };
    return (
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <g transform="translate(300 400)"><ItemArt item={img} length={400} gleam={0.5} /></g>
        <g transform="translate(780 400)"><ItemArt item={img} length={400} silhouette /></g>
        <g transform="translate(540 1000)"><ItemArt item={kat} length={900} drawn={1} gleam={0.4} /></g>
        <g transform="translate(540 1300)"><ItemArt item={kat} length={900} silhouette /></g>
      </svg>
    );
  },
  'owner-faces': () => (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      {[
        { look: [-0.6, 0.9] as [number, number], narrow: 0.6 },
        { look: [-0.8, -0.2] as [number, number], brow: 0.6, shock: 0.8, mouth: 0.7 },
        { look: [-0.5, 0] as [number, number], brow: -0.8, narrow: 0.4, mouth: 0.3 },
        { look: [-0.4, 0] as [number, number], reflect: 1, sweat: 1 },
      ].map((p, i) => (
        <g key={i} transform={`translate(${(i % 2) * 540 - 60} ${Math.floor(i / 2) * 900 + 40}) scale(0.62)`}>
          <Owner {...p} />
        </g>
      ))}
    </svg>
  ),
};

const Lab: React.FC<{ view: string }> = ({ view }) => {
  const frame = useCurrentFrame();
  const V = Views[view] ?? Views.owner;
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #3a3040, #18121c)' }}>
      <V frame={frame} />
    </AbsoluteFill>
  );
};

export const PawnAnimeLab: React.FC = () => (
  <Composition id="pawn-anime-lab" component={Lab} durationInFrames={300} fps={30} width={W} height={H} defaultProps={{ view: 'owner' }} />
);
