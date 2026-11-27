import React from 'react';
import { useStyle } from '../engine/context';
import { usePop } from './motion';
import { FONT, INK, LETTER_FONT, MANGA_SPOT, PAPER, SFX_FONT } from './theme';
import { useSize } from './size';

/** Gauge with a narrow "just right" zone in the middle. `value` 0..1 = needle position. Centred; set `top`. */
export const Gauge: React.FC<{ value: number; top: number; label?: string; delay?: number; zone?: [number, number]; x?: number; width?: number }> = ({ value, top, label = 'CHAKRA', delay = 0, zone = [0.44, 0.56], x, width = 860 }) => {
  const p = usePop(delay);
  const manga = useStyle() === 'manga';
  const W = width;
  const { CX } = useSize();
  const inZone = value >= zone[0] && value <= zone[1];
  return (
    <div style={{ position: 'absolute', top, left: (x ?? CX) - W / 2, width: W, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, zIndex: 4 }}>
      <div style={{ fontFamily: manga ? LETTER_FONT : FONT, fontWeight: 800, fontSize: 32, color: manga ? INK : '#cfd5e4', textAlign: 'center', marginBottom: 10, letterSpacing: 2 }}>{label}</div>
      <div style={{ position: 'relative', height: 70, border: `6px solid ${INK}`, background: manga ? PAPER : 'rgba(10,12,22,0.8)', boxShadow: manga ? `8px 8px 0 ${INK}` : undefined }}>
        <div style={{ position: 'absolute', left: `${zone[0] * 100}%`, width: `${(zone[1] - zone[0]) * 100}%`, top: 0, bottom: 0, background: manga ? MANGA_SPOT : '#4ee59a' }} />
        <div style={{ position: 'absolute', left: `calc(${value * 100}% - 8px)`, top: -24, width: 16, height: 118, background: INK, border: `3px solid ${PAPER}` }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontFamily: manga ? SFX_FONT : FONT, fontSize: 38, letterSpacing: 1, color: manga ? INK : '#cfd5e4' }}>
        <span>TOO LITTLE</span>
        <span style={{ color: inZone ? (manga ? MANGA_SPOT : '#4ee59a') : undefined }}>EXACT</span>
        <span>TOO MUCH</span>
      </div>
    </div>
  );
};
