import React from 'react';
import { useCurrentFrame } from 'remotion';
import { useStyle } from '../engine/context';

/** A big stylised "Six Eyes" eye (prop for Gojo videos). Centered at (x, y) on the canvas. */
export const SixEyesEye: React.FC<{ glow?: number; size?: number; x?: number; y?: number }> = ({ glow = 1, size = 640, x = 540, y = 1060 }) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 6) * 0.03;
  const manga = useStyle() === 'manga';
  return (
    <svg viewBox="-160 -100 320 200" width={size} height={size * 0.625} style={{ position: 'absolute', left: x - size / 2, top: y - size * 0.3125, overflow: 'visible', filter: manga ? 'grayscale(1) contrast(1.35)' : undefined }}>
      <defs>
        <radialGradient id="big-iris" cx="45%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#e6faff" />
          <stop offset="40%" stopColor="#47c3ff" />
          <stop offset="100%" stopColor="#135d9e" />
        </radialGradient>
        <filter id="big-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <clipPath id="big-clip">
          <path d="M -150 0 Q 0 -110 150 0 Q 0 110 -150 0 Z" />
        </clipPath>
      </defs>
      <circle r={90} fill="#47c3ff" opacity={0.45 * glow} filter="url(#big-glow)" />
      <path d="M -150 0 Q 0 -110 150 0 Q 0 110 -150 0 Z" fill="#f7fbff" stroke="#16141f" strokeWidth={7} />
      <g clipPath="url(#big-clip)">
        <circle r={58 * pulse} fill="url(#big-iris)" />
        {new Array(12).fill(0).map((_, i) => {
          const a = (i / 12) * Math.PI * 2 + frame / 40;
          return <line key={i} x1={Math.cos(a) * 24} y1={Math.sin(a) * 24} x2={Math.cos(a) * 54} y2={Math.sin(a) * 54} stroke="#bff0ff" strokeWidth={2} opacity={0.6} />;
        })}
        <circle r={20} fill="#06325c" />
        <circle cx={-18} cy={-20} r={11} fill="#fff" />
      </g>
      <path d="M -158 -2 Q 0 -122 158 -2" fill="none" stroke="#f4f6fb" strokeWidth={12} strokeLinecap="round" />
      <path d="M 110 -52 L 128 -76 M 70 -70 L 80 -96 M 28 -78 L 30 -106" stroke="#f4f6fb" strokeWidth={9} strokeLinecap="round" />
    </svg>
  );
};
