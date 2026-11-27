import React from 'react';
import { useCurrentFrame } from 'remotion';
import { useStyle, useVideo } from '../engine/context';
import { usePop } from './motion';
import { ACCENT, FONT, GOLD, INK, LETTER_FONT, MANGA_SPOT, PAPER, RED, SFX_FONT } from './theme';
import { useSize } from './size';

// Every card has an anime look (dark, glowing) and a manga look (ink on paper), picked by config.style.

/** Bold pill label, e.g. "SIX EYES". Centered horizontally; set `top`. */
/** A label banner, centred on the canvas (or on `x`, for wide layouts with a left and a right half). */
export const Tag: React.FC<{ children: React.ReactNode; color?: string; delay?: number; top: number; size?: number; x?: number }> = ({ children, color = GOLD, delay = 0, top, size = 44, x }) => {
  const p = usePop(delay, 10);
  const manga = useStyle() === 'manga';
  const look: React.CSSProperties = manga
    ? {
        background: color === ACCENT ? PAPER : INK,
        color: color === ACCENT ? INK : '#fff',
        border: `6px solid ${INK}`,
        fontFamily: SFX_FONT,
        fontWeight: 400,
        fontSize: size * 1.25,
        letterSpacing: 4,
        borderRadius: 0,
        boxShadow: `8px 8px 0 ${INK}`,
        padding: '6px 30px 2px',
      }
    : { background: color, color: '#111', fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: 3, borderRadius: 12, boxShadow: '0 10px 30px rgba(0,0,0,0.45)', padding: '12px 30px' };
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: x ?? '50%',
        transform: `translateX(-50%) scale(${p}) rotate(${(1 - p) * -8 + (manga ? -2 : 0)}deg)`,
        whiteSpace: 'nowrap',
        zIndex: 4,
        ...look,
      }}
    >
      {children}
    </div>
  );
};

/** Card with a small label and a big value, like "INSIDE YUJI  ? / 20". Centered; set `top`. */
export const Counter: React.FC<{ label: string; value: React.ReactNode; color?: string; delay?: number; top: number; width?: number }> = ({
  label,
  value,
  color = GOLD,
  delay = 0,
  top,
  width = 560,
}) => {
  const p = usePop(delay);
  const manga = useStyle() === 'manga';
  const { CX } = useSize();
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: CX - width / 2,
        width,
        transform: `translateY(${(1 - p) * 40}px) rotate(${manga ? 1.5 : 0}deg)`,
        opacity: p,
        background: manga ? PAPER : 'rgba(10,12,22,0.88)',
        border: manga ? `7px solid ${INK}` : `3px solid ${color}`,
        borderRadius: manga ? 0 : 22,
        padding: '18px 20px 14px',
        boxSizing: 'border-box',
        textAlign: 'center',
        boxShadow: manga ? `10px 10px 0 ${INK}` : `0 0 40px ${color}33`,
        zIndex: 4,
      }}
    >
      <div style={{ color: manga ? INK : '#9aa3b8', fontFamily: manga ? LETTER_FONT : FONT, fontSize: manga ? 32 : 26, fontWeight: 800, letterSpacing: manga ? 2 : 5 }}>{label}</div>
      <div style={{ color: manga ? INK : color, fontFamily: manga ? SFX_FONT : FONT, fontSize: manga ? 120 : 96, fontWeight: manga ? 400 : 900, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
    </div>
  );
};

/** Horizontal meter; anime colour goes green -> gold -> red with the value (0..1); manga uses an ink bar. */
/** A labelled bar, 800 wide, centred on the canvas (or on `x`). */
export const Meter: React.FC<{ label: string; value: number; delay?: number; top: number; x?: number; width?: number }> = ({ label, value, delay = 0, top, x, width = 800 }) => {
  const p = usePop(delay);
  const manga = useStyle() === 'manga';
  const { CX } = useSize();
  const color = manga ? (value > 0.75 ? MANGA_SPOT : INK) : value > 0.75 ? RED : value > 0.4 ? GOLD : '#4ee59a';
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: (x ?? CX) - width / 2,
        width,
        boxSizing: 'border-box',
        opacity: p,
        transform: `translateY(${(1 - p) * 30}px)`,
        background: manga ? PAPER : 'rgba(10,12,22,0.88)',
        border: manga ? `6px solid ${INK}` : '3px solid rgba(255,255,255,0.18)',
        borderRadius: manga ? 0 : 18,
        boxShadow: manga ? `8px 8px 0 ${INK}` : undefined,
        padding: '18px 26px',
        fontFamily: manga ? LETTER_FONT : FONT,
        zIndex: 4,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', color: manga ? INK : '#cfd5e4', fontSize: manga ? 34 : 30, fontWeight: 800, letterSpacing: manga ? 2 : 4 }}>
        <span>{label}</span>
        <span style={{ color, fontVariantNumeric: 'tabular-nums' }}>{Math.round(value * 100)}%</span>
      </div>
      <div style={{ marginTop: 12, height: 24, borderRadius: manga ? 0 : 11, background: manga ? 'transparent' : 'rgba(255,255,255,0.1)', border: manga ? `4px solid ${INK}` : undefined, overflow: 'hidden' }}>
        <div
          style={{
            width: `${value * 100}%`,
            height: '100%',
            background: manga ? `repeating-linear-gradient(-45deg, ${color} 0 10px, ${color}cc 10px 14px)` : color,
            borderRadius: manga ? 0 : 11,
            boxShadow: manga ? undefined : `0 0 18px ${color}`,
          }}
        />
      </div>
    </div>
  );
};

/** "Follow @handle" line near the bottom, using the handle from config.json. */
export const Handle: React.FC<{ bottom?: number }> = ({ bottom = 150 }) => {
  const { config } = useVideo();
  const manga = config.style === 'manga';
  return (
    <div
      style={{
        position: 'absolute',
        bottom,
        width: '100%',
        textAlign: 'center',
        fontFamily: manga ? LETTER_FONT : FONT,
        fontWeight: 700,
        fontSize: manga ? 36 : 32,
        color: manga ? INK : 'rgba(255,255,255,0.75)',
        zIndex: 4,
      }}
    >
      <span style={manga ? { background: PAPER, border: `4px solid ${INK}`, padding: '4px 18px' } : undefined}>Follow {config.handle}</span>
    </div>
  );
};

/** Big wobbling symbol, e.g. "?" or "!". */
export const PopSymbol: React.FC<{ children: React.ReactNode; x: number; y: number; delay?: number; color?: string; size?: number }> = ({
  children,
  x,
  y,
  delay = 0,
  color = GOLD,
  size = 230,
}) => {
  const p = usePop(delay, 8);
  const frame = useCurrentFrame();
  const manga = useStyle() === 'manga';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        fontFamily: manga ? SFX_FONT : FONT,
        fontWeight: manga ? 400 : 900,
        fontSize: manga ? size * 1.15 : size,
        lineHeight: 1,
        color: manga ? INK : color,
        WebkitTextStroke: manga ? `12px ${PAPER}` : undefined,
        paintOrder: 'stroke fill',
        transform: `scale(${p}) rotate(${12 + Math.sin(frame / 5) * 4}deg)`,
        textShadow: manga ? undefined : '0 10px 30px rgba(0,0,0,0.6)',
        zIndex: 4,
      }}
    >
      {children}
    </div>
  );
};

/** Large title text (for outros / chapter cards). */
export const Title: React.FC<{ children: React.ReactNode; top: number; delay?: number; size?: number }> = ({ children, top, delay = 0, size = 72 }) => {
  const p = usePop(delay, 11);
  const manga = useStyle() === 'manga';
  return (
    <div
      style={{
        position: 'absolute',
        top,
        width: '100%',
        textAlign: 'center',
        fontFamily: manga ? SFX_FONT : FONT,
        color: manga ? INK : '#fff',
        fontSize: manga ? size * 1.3 : size,
        fontWeight: manga ? 400 : 900,
        letterSpacing: manga ? 3 : 0,
        WebkitTextStroke: manga ? `10px ${PAPER}` : undefined,
        paintOrder: 'stroke fill',
        opacity: p,
        transform: `translateY(${(1 - p) * 30}px)`,
        textShadow: manga ? undefined : '0 4px 18px rgba(0,0,0,0.85)'
,
        zIndex: 4,
      }}
    >
      {children}
    </div>
  );
};

/** Row of slots that fill one by one (e.g. hand signs entered like a code). `filled` = how many are filled. */
export const Slots: React.FC<{ count: number; filled: number; labels?: string[]; top: number; width?: number; delay?: number }> = ({ count, filled, labels, top, width = 900, delay = 0 }) => {
  const p = usePop(delay);
  const manga = useStyle() === 'manga';
  const gap = 14;
  const w = (width - gap * (count - 1)) / count;
  const { CX } = useSize();
  return (
    <div style={{ position: 'absolute', top, left: CX - width / 2, width, display: 'flex', gap, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, zIndex: 4 }}>
      {Array.from({ length: count }, (_, i) => {
        const on = i < filled;
        return (
          <div key={i} style={{ width: w, textAlign: 'center' }}>
            <div
              style={{
                height: w * 0.75,
                border: `6px solid ${manga ? INK : '#cfd5e4'}`,
                background: on ? (manga ? INK : GOLD) : manga ? PAPER : 'rgba(10,12,22,0.7)',
                boxShadow: manga ? `5px 5px 0 ${INK}` : undefined,
                transform: on ? 'scale(1)' : 'scale(0.92)',
              }}
            />
            {labels?.[i] && (
              <div style={{ marginTop: 8, fontFamily: manga ? SFX_FONT : FONT, fontWeight: manga ? 400 : 800, fontSize: Math.min(40, w * 0.28), color: on ? (manga ? MANGA_SPOT : GOLD) : manga ? INK : '#9aa3b8', letterSpacing: 1 }}>
                {labels[i]}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
