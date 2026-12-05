import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import type { VideoDefinition } from '../../../engine/defineVideo';
import type { Timing } from '../../../engine/timeline';
import {
  PresenterAvatar,
  getPresenterSpeechState,
  type AvatarExpression,
} from './PresenterAvatar';

export type PresenterAvatarOptions = {
  config: { style?: string; format?: string; voiceDelay?: number };
  timing: Timing;
  /** Optional explicit per-line expression overrides (0-based script line index) */
  expressions?: Record<number, AvatarExpression>;
  badgeText?: string;
};

const SURPRISE_RE =
  /\?|weakness|rubber|counter|shocked|price|pain|blind|death|die|kill|stone|harm|drain|dangerous|trap|sealed|burns|hurt|limit|impossible|never finished/i;
const EXCITED_RE =
  /!|lightning|volts|fastest|strongest|perfect|slice|devastating|meteors|magma|hundreds|thousand|rasenshuriken|chidori|eight gates|flying thunder|next:/i;

/** Infer natural anime host reaction from the script line when no explicit override is set */
export const inferPresenterExpression = (
  lineText: string | undefined,
  lineIndex: number,
  totalLines: number,
): AvatarExpression => {
  if (!lineText || lineIndex < 0) return 'normal';
  if (SURPRISE_RE.test(lineText)) return 'surprised';
  if (lineIndex === 0 || lineIndex === totalLines - 1 || EXCITED_RE.test(lineText)) {
    return 'excited';
  }
  return 'normal';
};

/**
 * Wraps any VideoDefinition with our top-left PresenterAvatar overlay:
 * - Places the avatar cleanly in the top-left corner (inside the manga panel frame for manga style)
 * - Shifts vertical top captions beside the avatar so neither overlaps
 * - Hides the avatar & caption overrides automatically on cover/thumbnail renders
 */
export const withPresenterAvatar = (
  baseVideo: VideoDefinition,
  { config, timing, expressions, badgeText = 'HOST' }: PresenterAvatarOptions,
): VideoDefinition => {
  const isManga = (config.style ?? 'anime') === 'manga';
  const isWide = config.format === 'wide';
  const voiceDelay = config.voiceDelay ?? 0.4;

  const Wrapped: React.FC<{ slug: string; cover?: string }> = (props) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const Base = baseVideo.component;

    const speech = getPresenterSpeechState(timing, frame, fps, voiceDelay);
    const activeLine = speech.activeLine;
    const expression =
      expressions?.[activeLine] ??
      inferPresenterExpression(
        activeLine >= 0 ? timing.lines[activeLine] : undefined,
        activeLine,
        timing.lines.length,
      );

    // Placement:
    // - Wide 16:9: top-left corner (captions already sit at bottom)
    // - Vertical manga: tucked neatly inside top-left panel border, caption box shifted right
    // - Vertical anime: top-left corner, floating captions shifted right
    const pos = isWide
      ? { left: 36, top: 32, width: 204, height: 235 }
      : isManga
        ? { left: 34, top: 42, width: 204, height: 235 }
        : { left: 20, top: 28, width: 216, height: 248 };

    return (
      <AbsoluteFill data-presenter-stage>
        {!props.cover && !isWide && (
          <style>{
            isManga
              ? `
                [data-presenter-stage] div[style*="top: 100px"] {
                  top: 56px !important;
                  left: 254px !important;
                  right: 40px !important;
                  justify-content: flex-start !important;
                }
                [data-presenter-stage] div[style*="top: 100px"] > div {
                  max-width: 780px !important;
                  width: 100% !important;
                  font-size: 42px !important;
                  padding: 14px 22px 12px !important;
                  transform: rotate(-0.8deg) !important;
                }
              `
              : `
                [data-presenter-stage] div[style*="top: 155px"] {
                  top: 56px !important;
                  left: 256px !important;
                  right: 40px !important;
                  font-size: 54px !important;
                  justify-content: flex-start !important;
                }
              `
          }</style>
        )}

        <Base {...props} />

        {!props.cover && (
          <div
            style={{
              position: 'absolute',
              left: pos.left,
              top: pos.top,
              width: pos.width,
              height: pos.height,
              zIndex: 25,
            }}
          >
            <PresenterAvatar
              expression={expression}
              mouthShape={speech.mouthShape}
              speaking={speech.speaking}
              theme={isManga ? 'manga' : 'anime'}
              lookX={0.28}
              showBadge
              badgeText={badgeText}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        )}
      </AbsoluteFill>
    );
  };

  return {
    ...baseVideo,
    component: Wrapped,
  };
};
