// Stand-in for 'remotion' while the exporter draws characters in Node (no browser, no composition).
// Everything comes from the real package except the hooks that need a running video.
// @ts-ignore - resolved by esbuild from the real package file
export * from '../../node_modules/remotion/dist/esm/index.mjs';

/** the exporter draws frame 0 */
export const useCurrentFrame = () => 0;

/** a 600 x 700 "frame", so a character drawn at (300, 350) with size 700 fills the export page exactly */
export const useVideoConfig = () => ({
  width: 600,
  height: 700,
  fps: 30,
  durationInFrames: 1,
  id: 'character-export',
  defaultProps: {},
  props: {},
  defaultCodec: null,
});

export const delayRender = () => 0;
export const continueRender = () => undefined;
