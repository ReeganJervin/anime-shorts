import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import ctaClips from '../engine/cta.json';
import { useStyle, useVideo } from '../engine/context';
import { Background } from './Background';
import { SpeedLines } from './manga';
import { useSize } from './size';
import { FONT, INK, MANGA_SPOT, PAPER, SFX_FONT } from './theme';

/**
 * The last 20 seconds of a long video: room for YouTube's end-screen elements. Two 16:9 frames for "Video" elements
 * and a circle for the "Subscribe" element, under a big "WATCH NEXT". In YouTube Studio > Editor > End screen, put the
 * elements over these shapes. Use it as the outro: { outro: 20, component: EndScreen }.
 */
export const EndScreen: React.FC<{ title?: string }> = ({ title = 'WATCH NEXT' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { W, H, wide } = useSize();
  const manga = useStyle() === 'manga';
  const { handle, cta } = useVideo().config;
  const pop = (d: number) => spring({ frame: frame - d, fps, config: { damping: 13, stiffness: 180 } });
  // YouTube's end-screen video element is about a third of the picture wide
  const bw = wide ? 640 : 820, bh = (bw * 9) / 16, gap = wide ? 90 : 70;
  const boxes = wide
    ? [{ x: W / 2 - gap / 2 - bw, y: 260 }, { x: W / 2 + gap / 2, y: 260 }]
    : [{ x: (W - bw) / 2, y: 520 }, { x: (W - bw) / 2, y: 520 + bh + gap }];
  // (the subscribe circle and the handle stay inside the page border)
  const sub = wide ? { x: W / 2, y: 260 + bh + 145, r: 100 } : { x: W / 2, y: 520 + bh * 2 + gap + 190, r: 110 };
  const ink = manga ? INK : '#ffffff';
  return (
    <AbsoluteFill>
      <Background dim={manga ? 0 : 0.2} />
      <SpeedLines cx={W / 2} cy={H / 2} inner={wide ? 760 : 520} opacity={manga ? 0.35 : 0.15} color={ink} />
      <div style={{ position: 'absolute', top: wide ? 70 : 220, width: '100%', textAlign: 'center', fontFamily: SFX_FONT, fontSize: wide ? 120 : 130, letterSpacing: 6, color: ink, WebkitTextStroke: manga ? `12px ${PAPER}` : '6px #000', paintOrder: 'stroke fill', filter: manga ? `drop-shadow(8px 8px 0 ${INK})` : undefined, transform: `scale(${0.6 + 0.4 * pop(0)}) rotate(-2deg)`, opacity: pop(0) }}>
        {title}
      </div>
      {boxes.map((b, i) => (
        <div key={i} style={{ position: 'absolute', left: b.x, top: b.y, width: bw, height: bh, border: `8px solid ${ink}`, background: manga ? PAPER : 'rgba(10,12,22,0.7)', boxShadow: manga ? `12px 12px 0 ${INK}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(6 + i * 4)})` }}>
          <div style={{ width: 0, height: 0, borderTop: '46px solid transparent', borderBottom: '46px solid transparent', borderLeft: `78px solid ${manga ? MANGA_SPOT : '#5cc8ff'}`, opacity: 0.85 }} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: sub.x - sub.r, top: sub.y - sub.r, width: sub.r * 2, height: sub.r * 2, borderRadius: '50%', border: `8px solid ${ink}`, background: manga ? MANGA_SPOT : '#ff4d5e', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(14)})` }}>
        <span style={{ fontFamily: SFX_FONT, fontSize: 40, color: PAPER, letterSpacing: 2 }}>SUBSCRIBE</span>
      </div>
      {wide && cta !== false && (
        <>
          <div style={{ position: 'absolute', left: 110, width: 620, top: sub.y - 92, textAlign: 'center', fontFamily: SFX_FONT, fontSize: 84, lineHeight: 1.04, letterSpacing: 2, color: ink, transform: `scale(${pop(fps * 0.2)}) rotate(-2deg)` }}>
            FOLLOW FOR<br />MORE VIDEOS
          </div>
          <div style={{ position: 'absolute', right: 110, width: 620, top: sub.y - 110, textAlign: 'center', fontFamily: SFX_FONT, fontSize: 62, lineHeight: 1.08, letterSpacing: 2, color: ink, transform: `scale(${pop(fps * (0.2 + ctaClips.long.phrases[1][0]))}) rotate(2deg)` }}>
            COMMENT ANY ANIME<br />YOU WANT
            <div style={{ color: manga ? MANGA_SPOT : '#ff4d5e', fontSize: 74 }}>WE'LL MAKE IT!</div>
          </div>
        </>
      )}
      <div style={{ position: 'absolute', top: sub.y + sub.r + 24, width: '100%', textAlign: 'center', fontFamily: manga ? SFX_FONT : FONT, fontSize: 44, letterSpacing: 2, color: ink, opacity: pop(18) }}>{handle}</div>
    </AbsoluteFill>
  );
};
