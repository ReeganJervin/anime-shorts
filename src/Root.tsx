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
import * as FoodPotato from './scenes/food-potato-test/Scene';
import {
  GURA_TEST_FPS,
  GURA_TEST_FRAMES,
  GURA_TEST_HEIGHT,
  GURA_TEST_WIDTH,
  GuraGuraPresenterTest,
} from './scenes/anime-explainer/GuraGuraPresenterTest';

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
    <Composition
      id="food-potato-test"
      component={FoodPotato.FoodPotatoTest}
      durationInFrames={FoodPotato.DURATION_FRAMES}
      fps={FoodPotato.FPS}
      width={FoodPotato.W}
      height={FoodPotato.H}
    />
    <Composition
      id="op-gura-gura-presenter-test"
      component={GuraGuraPresenterTest}
      durationInFrames={GURA_TEST_FRAMES}
      fps={GURA_TEST_FPS}
      width={GURA_TEST_WIDTH}
      height={GURA_TEST_HEIGHT}
    />
  </>
);
