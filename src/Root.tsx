import React from 'react';
import { Composition } from 'remotion';
import { BrandStills } from './brand/Brand';
import { CharacterCompositions } from './characters/edits/Gallery';
import { VIDEOS } from './videos.generated';
import { MAGNA_VS_DANTE, MagnaVsDante } from './three/magna-vs-dante';
import { DURATION_FRAMES, FPS, H, HxHMorelScene, W } from './scenes/hxh-morel-test/Scene';
import * as EscanorWalk from './scenes/escanor-walk-test/Scene';
import { EscanorWalkTemplates } from './scenes/escanor-walk-test/Templates';
import { PawnAnimeLab } from './scenes/pawn-anime/Lab';

// One composition per folder in videos/ that has a timing.json (see scripts/registry.mjs).
export const RemotionRoot: React.FC = () => (
  <>
    {VIDEOS.map(({ slug, video }) => (
      <Composition
        key={slug}
        id={slug}
        component={video.component}
        defaultProps={{ slug }}
        durationInFrames={video.durationInFrames}
        fps={video.fps}
        width={video.width}
        height={video.height}
      />
    ))}
    <BrandStills />
    <CharacterCompositions />
    <Composition {...MAGNA_VS_DANTE} component={MagnaVsDante} />
    <Composition
      id="hxh-morel-test"
      component={HxHMorelScene}
      durationInFrames={DURATION_FRAMES}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="escanor-walk-test"
      component={EscanorWalk.EscanorWalkScene}
      durationInFrames={EscanorWalk.DURATION_FRAMES}
      fps={EscanorWalk.FPS}
      width={EscanorWalk.W}
      height={EscanorWalk.H}
    />
    <EscanorWalkTemplates />
    <PawnAnimeLab />
  </>
);
