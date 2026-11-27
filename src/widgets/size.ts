import { useVideoConfig } from 'remotion';

// The picture's size, so shared widgets work in both formats: vertical Shorts (1080 x 1920) and wide videos
// (1920 x 1080). Coordinates stay canvas pixels; W and H are the canvas, CX/CY its centre.
export const useSize = () => {
  const { width: W, height: H } = useVideoConfig();
  return { W, H, CX: W / 2, CY: H / 2, wide: W > H };
};

/** viewBox for a full-canvas <svg>: "0 0 1080 1920" in a Short, "0 0 1920 1080" in a wide video. */
export const useViewBox = () => {
  const { width, height } = useVideoConfig();
  return `0 0 ${width} ${height}`;
};
