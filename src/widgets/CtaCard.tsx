import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import clips from '../engine/cta.json';
import { useStyle, useVideo } from '../engine/context';
import { WinStamp } from '../characters/elements-battle';
import { Background } from './Background';
import { Burst } from './effects';
import { SfxText, SpeedLines } from './manga';
import { useSize } from './size';
import { INK, MANGA_SPOT, PAPER, SFX_FONT } from './theme';

/**
 * Common Short Ending ("Follow for more! Comment any anime, and we'll make it.")
 * Clear of YouTube Shorts / Instagram Reels bottom & right UI overlays.
 */
export const CtaCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { CX, CY } = useSize();
  const manga = useStyle() === 'manga';
  const { handle } = useVideo().config;
  const at = (sec: number) => Math.round((0.2 + sec) * fps);
  const [follow, comment] = clips.short.phrases;
  const boxAt = at(comment[0]) - 2;
  const stampAt = at(comment[0] + (comment[1] - comment[0]) * 0.56);
  const box = frame < boxAt ? 0 : spring({ frame: frame - boxAt, fps, config: { damping: 12, stiffness: 200 } });
  const handlePop = frame < stampAt + 3 ? 0 : spring({ frame: frame - (stampAt + 3), fps, config: { damping: 14, stiffness: 180 } });
  const ink = manga ? INK : '#ffffff';
  const accent = manga ? MANGA_SPOT : '#ff4d5e';

  return (
    <>
      <Background />
      <SpeedLines cx={CX} cy={CY - 120} inner={480} opacity={manga ? 0.42 : 0.18} color={ink} />
      <Burst at={at(follow[0])} x={CX} y={400} color={accent} />
      <SfxText x={CX} y={310} delay={at(follow[0])} size={200} rotate={-3}>FOLLOW</SfxText>
      <SfxText x={CX} y={495} delay={at(follow[0]) + 4} size={145} rotate={-3} color={accent}>FOR MORE!</SfxText>

      {box > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 110,
            width: 860,
            top: 660,
            transform: `scale(${box}) rotate(1.5deg)`,
            background: manga ? PAPER : '#10131f',
            border: `10px solid ${ink}`,
            boxShadow: manga ? `14px 14px 0 ${INK}` : `0 18px 50px rgba(0,0,0,0.45)`,
            padding: '32px 30px 36px',
            boxSizing: 'border-box',
            textAlign: 'center',
          }}
        >
          <div style={{ fontFamily: SFX_FONT, fontSize: 108, lineHeight: 1.06, letterSpacing: 3, color: ink }}>
            COMMENT<br />ANY ANIME
          </div>
          <svg viewBox="0 0 120 80" width={120} height={80} style={{ position: 'absolute', left: 120, bottom: -78, overflow: 'visible' }}>
            <path d="M 0 0 L 30 76 L 96 0" fill={manga ? PAPER : '#10131f'} stroke={ink} strokeWidth={10} strokeLinejoin="round" />
            <rect x={7} y={-9} width={82} height={14} fill={manga ? PAPER : '#10131f'} />
          </svg>
        </div>
      )}

      <Burst at={stampAt} x={CX} y={1185} color={accent} />
      <WinStamp text="WE'LL MAKE IT!" y={1185} delay={stampAt} rotate={-4} />

      {handlePop > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 1325,
            left: '50%',
            transform: `translateX(-50%) scale(${handlePop})`,
            padding: '12px 36px',
            borderRadius: 999,
            background: manga ? INK : 'rgba(255,255,255,0.12)',
            border: `5px solid ${manga ? INK : 'rgba(255,255,255,0.35)'}`,
            fontFamily: SFX_FONT,
            fontSize: 54,
            letterSpacing: 3,
            color: PAPER,
            whiteSpace: 'nowrap',
          }}
        >
          {handle}
        </div>
      )}
    </>
  );
};
