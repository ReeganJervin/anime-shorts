import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ACCENT, FONT, GOLD, INK, LETTER_FONT, MANGA_SPOT, PAPER, PURPLE, RED, clamp } from '../widgets/theme';
import { useVideo } from './context';

/**
 * Word-by-word captions synced to the narration.
 * anime: floating white text near the top. manga: a lettered narration box (ink border, comic lettering).
 */
export const Captions: React.FC<{ top?: number; fontSize?: number }> = ({ top, fontSize }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { timeline, offset, config, captionsEnd } = useVideo();
  const manga = config.style === 'manga';
  // a wide video (long YouTube video): the caption sits at the bottom, like subtitles, in a wider box
  const wide = width > height;
  const t = frame / fps - offset;
  if (captionsEnd !== undefined && frame / fps >= captionsEnd) return null;

  let current = -1;
  for (let l = 0; l < timeline.lineCount; l++) if (timeline.lineStart(l) - 0.05 <= t) current = l;
  if (current < 0 || t > timeline.lineEnd(current) + 0.9) return null;

  const words = timeline.timing.words.filter((w) => w.line === current);
  // dialogue: a name tag above the words, in the speaker's colour
  const speaker = timeline.speaker(current);
  const speakerColor = speaker ? config.speakerColors?.[speaker] ?? SPEAKER_COLORS[timeline.speakers.indexOf(speaker) % SPEAKER_COLORS.length] : null;
  const size = fontSize ?? (wide ? (manga ? 46 : 58) : manga ? 54 : 74);
  const boxIn = interpolate(t, [timeline.lineStart(current) - 0.05, timeline.lineStart(current) + 0.08], [0, 1], clamp);

  const spans = words.map((w, i) => {
    const appear = interpolate(t, [w.start - 0.04, w.start + 0.1], [0, 1], clamp);
    const speaking = t >= w.start && t < w.end + 0.05;
    const color = manga ? (w.key && speaking ? MANGA_SPOT : INK) : w.key ? (speaking ? ACCENT : '#ffffff') : 'rgba(255,255,255,0.86)';
    return (
      <span
        key={i}
        style={{
          opacity: appear,
          transform: `translateY(${(1 - appear) * (manga ? 10 : 22)}px) scale(${w.key && speaking ? 1.08 : 1})`,
          color,
          fontWeight: manga ? 700 : w.key ? 900 : 600,
          textDecoration: manga && w.key ? 'underline' : undefined,
          textDecorationThickness: 4,
          textUnderlineOffset: 6,
          display: 'inline-block',
        }}
      >
        {manga ? w.text.toUpperCase() : w.text}
      </span>
    );
  });

  if (manga) {
    return (
      <div style={{ position: 'absolute', ...(wide && top === undefined ? { bottom: 46 } : { top: top ?? 100 }), left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 10 }}>
        <div
          style={{
            maxWidth: wide ? 1500 : 900,
            background: PAPER,
            border: `6px solid ${INK}`,
            boxShadow: `9px 9px 0 ${INK}`,
            padding: '18px 30px 16px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '2px 22px', // room for a spoken keyword's 1.08 scale, so long words don't touch their neighbour
            fontFamily: LETTER_FONT,
            fontSize: size,
            lineHeight: 1.15,
            letterSpacing: 1,
            transform: `rotate(-1.2deg) scale(${0.92 + 0.08 * boxIn})`,
            opacity: boxIn,
          }}
        >
          {speaker && (
            <div style={{ flexBasis: '100%', display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
              <span style={{ background: INK, color: PAPER, padding: '2px 16px', fontSize: size * 0.6, letterSpacing: 3 }}>{speaker.toUpperCase()}</span>
            </div>
          )}
          {spans}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        ...(wide && top === undefined ? { bottom: 70 } : { top: top ?? 155 }),
        left: wide ? 220 : 76,
        right: wide ? 220 : 76,
        padding: '16px 26px 20px',
        borderRadius: 24,
        background: 'radial-gradient(ellipse at center, rgba(6,6,12,0.68) 0%, rgba(6,6,12,0.34) 62%, rgba(6,6,12,0) 100%)',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '6px 20px',
        fontFamily: FONT,
        fontSize: size,
        lineHeight: 1.12,
        textShadow: '0 4px 18px rgba(0,0,0,0.9)',
        zIndex: 10,
      }}
    >
      {speaker && speakerColor && (
        <div style={{ flexBasis: '100%', display: 'flex', justifyContent: 'center', marginBottom: 4, opacity: boxIn * 0.9 }}>
          <span
            style={{
              fontSize: size * 0.34,
              fontWeight: 800,
              letterSpacing: 4,
              color: '#0b0b10',
              background: speakerColor,
              padding: '2px 14px 2px',
              borderRadius: 5,
              textShadow: 'none',
              boxShadow: `0 0 14px ${speakerColor}44`,
              transform: `translateY(${(1 - boxIn) * 8}px)`,
            }}
          >
            {speaker.toUpperCase()}
          </span>
        </div>
      )}
      {spans}
    </div>
  );
};

/** default caption name-tag colours for the speakers of a dialogue video, in order of their first line */
const SPEAKER_COLORS = [GOLD, ACCENT, RED, PURPLE];
