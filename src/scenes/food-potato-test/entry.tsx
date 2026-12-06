// Stand-alone entry so the test shot renders without loading every video in the registry
// (and without copying the whole 2.4 GB public/ folder on every render).
//
// One-time setup on a new machine (bash):
//   python scripts/food-test-sfx.py            # only if public/sfx/food-test/ is missing
//   P=cache/food-test-public/sfx; mkdir -p $P/food-test $P/repair-shop $P/op-pika-pika
//   cp public/sfx/food-test/*.wav $P/food-test/; cp public/sfx/repair-shop/room.wav $P/repair-shop/
//   cp public/sfx/op-pika-pika/flash-sparkle.wav $P/op-pika-pika/
//
// Still frame / full render:
//   npx remotion still src/scenes/food-potato-test/entry.tsx food-potato-test out/lab/fp-150.png --frame=150 --timeout=180000 --public-dir=cache/food-test-public
//   npx remotion render src/scenes/food-potato-test/entry.tsx food-potato-test out/lab/food-potato-test.mp4 --public-dir=cache/food-test-public --timeout=180000 --concurrency=3 --crf=16
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { DURATION_FRAMES, FPS, FoodPotatoTest, H, W } from './Scene';

const Root: React.FC = () => (
  <Composition id="food-potato-test" component={FoodPotatoTest} durationInFrames={DURATION_FRAMES} fps={FPS} width={W} height={H} />
);
registerRoot(Root);
