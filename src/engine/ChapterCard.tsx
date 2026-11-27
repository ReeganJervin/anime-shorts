import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Panel, Paper, Screentone, SpeedLines, fullPanel } from '../widgets/manga';
import { useSize } from '../widgets/size';
import { FONT, INK, MANGA_SPOT, PAPER, SFX_FONT, clamp } from '../widgets/theme';
import { useVideo } from './context';

/**
 * The title card between chapters of a long video (shown in the pause voice.mjs leaves before a chapter's first line):
 * "CHAPTER 3" and the chapter's title slam in over focus lines, then the card wipes away.
 */
export const ChapterCard: React.FC<{ n: number; title: string; duration: number }> = ({ n, title, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { W, H, wide } = useSize();
  const manga = useVideo().config.style === 'manga';
  const slam = spring({ frame: frame - 3, fps, config: { damping: 11, stiffness: 220 } });
  const label = spring({ frame, fps, config: { damping: 14, stiffness: 200 } });
  const out = interpolate(frame, [duration - 7, duration], [0, 1], clamp);
  const size = wide ? 150 : 128;
  const card = (
    <>
      <SpeedLines cx={W / 2} cy={H / 2} inner={wide ? 420 : 360} opacity={manga ? 0.55 : 0.25} color={manga ? INK : '#ffffff'} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', transform: `translateX(${-out * W * 1.1}px)` }}>
        <div
          style={{
            fontFamily: SFX_FONT,
            fontSize: wide ? 58 : 54,
            letterSpacing: 10,
            color: manga ? PAPER : '#0b0d18',
            background: manga ? MANGA_SPOT : '#5cc8ff',
            padding: '6px 26px 2px',
            transform: `translateY(${(1 - label) * -60}px) rotate(-2deg)`,
            opacity: label,
            marginBottom: 18,
          }}
        >
          CHAPTER {n}
        </div>
        <div
          style={{
            fontFamily: SFX_FONT,
            fontSize: size,
            lineHeight: 0.95,
            letterSpacing: 4,
            textAlign: 'center',
            textTransform: 'uppercase',
            maxWidth: wide ? 1500 : 940,
            color: manga ? INK : '#ffffff',
            WebkitTextStroke: manga ? `14px ${PAPER}` : '8px #000',
            paintOrder: 'stroke fill',
            filter: manga ? `drop-shadow(9px 9px 0 ${INK})` : 'drop-shadow(0 10px 30px rgba(0,0,0,0.8))',
            transform: `scale(${1.6 - 0.6 * slam}) rotate(-2deg)`,
            opacity: Math.min(1, slam * 1.5),
          }}
        >
          {title}
        </div>
      </AbsoluteFill>
    </>
  );
  if (!manga) {
    return (
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, #1b2a55 0%, #080a14 70%)', opacity: 1 - out * 0.2 }}>
        <div style={{ position: 'absolute', inset: 0, fontFamily: FONT }}>{card}</div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Paper />
      <Panel points={fullPanel(W, H)} enter="none">
        <Paper />
        <Screentone mask="edges" dot={0.5} opacity={0.6} />
        {card}
      </Panel>
    </AbsoluteFill>
  );
};
