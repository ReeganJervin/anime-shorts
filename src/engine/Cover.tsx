import React from 'react';
import { FONT, INK, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';
import { useVideo } from './context';
import { useSize } from '../widgets/size';

/** Big title for the cover / thumbnail still (rendered by `npm run story`). Words in *asterisks* get the accent colour. */
export const CoverTitle: React.FC<{ text: string }> = ({ text }) => {
  const { config } = useVideo();
  const manga = config.style === 'manga';
  // a wide video's thumbnail: the title on the left, big, leaving the right side for the picture
  const { wide } = useSize();
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <div style={{ position: 'absolute', top: wide ? 90 : 150, left: wide ? 70 : 50, right: wide ? 760 : 50, display: 'flex', justifyContent: wide ? 'flex-start' : 'center', zIndex: 20 }}>
      <div
        style={{
          fontFamily: manga ? SFX_FONT : FONT,
          fontWeight: manga ? 400 : 900,
          fontSize: wide ? 170 : 150,
          lineHeight: 0.95,
          letterSpacing: manga ? 4 : 0,
          textAlign: wide ? 'left' : 'center',
          textTransform: 'uppercase',
          color: manga ? INK : '#ffffff',
          WebkitTextStroke: manga ? `16px ${PAPER}` : '10px #000',
          paintOrder: 'stroke fill',
          transform: 'rotate(-3deg)',
          filter: manga ? `drop-shadow(10px 10px 0 ${INK})` : 'drop-shadow(0 10px 30px rgba(0,0,0,0.8))',
        }}
      >
        {parts.map((p, i) =>
          p.startsWith('*') ? (
            <span key={i} style={{ color: manga ? MANGA_SPOT : '#5cc8ff' }}>
              {p.slice(1, -1)}
            </span>
          ) : (
            <span key={i}>{p}</span>
          ),
        )}
      </div>
    </div>
  );
};
