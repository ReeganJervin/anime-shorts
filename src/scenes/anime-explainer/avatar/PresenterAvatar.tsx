import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { Timing } from '../../../engine/timeline';
import { Eyes } from './avatarParts/Eyes';
import { Face, type AvatarExpression } from './avatarParts/Face';
import { HairBack, HairFront } from './avatarParts/Hair';
import { Mouth, type MouthShape } from './avatarParts/Mouth';
import './PresenterAvatar.css';

export type { AvatarExpression, MouthShape };

export type PresenterAvatarProps = {
  expression?: AvatarExpression;
  /** Explicit mouth shape; if omitted, uses `speaking` or stays closed */
  mouthShape?: MouthShape;
  /** Simple automatic talking toggle when not passing word-synced mouthShape */
  speaking?: boolean;
  /** Visual styling to blend naturally in anime (glowing) or manga (ink/paper) videos */
  theme?: 'anime' | 'manga';
  /** 0..1 blink override; if omitted, blinks automatically every few seconds */
  blink?: number;
  /** Subtle eye look horizontal (-1..1) */
  lookX?: number;
  /** Enable CSS keyframes for standalone React previews */
  cssAnimated?: boolean;
  showBadge?: boolean;
  badgeText?: string;
  className?: string;
  style?: React.CSSProperties;
};

/** Maps Remotion narration timing.json to simple 4-shape anime lip sync */
export const getPresenterSpeechState = (
  timing: Timing,
  frame: number,
  fps: number,
  offset = 0.4,
): { mouthShape: MouthShape; speaking: boolean; activeLine: number } => {
  const t = frame / fps - offset;
  let activeLine = -1;
  for (let i = 0; i < timing.lines.length; i++) {
    const ws = timing.words.filter((w) => w.line === i);
    if (!ws.length) continue;
    if (t >= ws[0].start - 0.1 && t <= ws[ws.length - 1].end + 0.18) {
      activeLine = i;
      break;
    }
  }

  const word = timing.words.find((w) => t >= w.start - 0.02 && t <= w.end + 0.02);
  if (!word) {
    return { mouthShape: 'closed', speaking: false, activeLine };
  }

  const dur = Math.max(0.06, word.end - word.start);
  const progress = (t - word.start) / dur;
  const clean = word.text.toLowerCase().replace(/[^a-z]/g, '');

  // Pick vowel-inspired simple mouth shape that switches naturally mid-word
  let mouthShape: MouthShape = 'half';
  if (progress < 0.14 || progress > 0.88) {
    mouthShape = 'half';
  } else if (/[ouqw]/.test(clean) && progress > 0.28 && progress < 0.74) {
    mouthShape = 'o';
  } else if (clean.length >= 4 || /[aei]/.test(clean)) {
    mouthShape = Math.floor(progress * 4) % 2 === 0 ? 'open' : 'half';
  }

  return { mouthShape, speaking: true, activeLine: word.line };
};

const INK = '#181523';
const HOODIE = '#293556';
const HOODIE_SHADE = '#1c243d';
const HOODIE_COLLAR = '#364670';
const ACCENT = '#52b7ff';

export const PresenterAvatar: React.FC<PresenterAvatarProps> = ({
  expression = 'normal',
  mouthShape,
  speaking = false,
  theme = 'anime',
  blink,
  lookX = 0.2,
  cssAnimated = false,
  showBadge = false,
  badgeText = 'HOST',
  className = '',
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);

  // Subtle breathing + lively speech energy
  const speechBounce = speaking ? Math.sin(t * 14) * 1.1 : 0;
  const breathY = Math.sin(t * 2.2) * 2.6 - (speaking ? 1 : 0);

  // Slight head up/down and side-to-side movement synced with speech emphasis
  const headY =
    Math.sin(t * 2.2 - 0.4) * 2.2 +
    speechBounce +
    (expression === 'excited' ? Math.sin(t * 6) * 1.4 : 0) +
    (expression === 'surprised' ? -3.2 : 0);
  const headRot =
    Math.sin(t * 1.4) * 1.6 +
    (speaking ? Math.sin(t * 5.2) * 0.9 : 0) +
    (expression === 'excited' ? Math.sin(t * 3.5) * 1.1 : 0);

  // Automatic blink every ~3.2 seconds
  const blinkPhase = (t + 0.6) % 3.2;
  const autoBlink =
    blinkPhase < 0.07
      ? blinkPhase / 0.07
      : blinkPhase < 0.16
        ? 1 - (blinkPhase - 0.07) / 0.09
        : 0;
  const blinkVal = blink ?? autoBlink;

  const talkCycle: MouthShape[] = ['half', 'open', 'o', 'open'];
  const activeMouth: MouthShape =
    mouthShape ??
    (speaking ? talkCycle[Math.floor(t * 7) % talkCycle.length] : 'closed');

  const cordColor = theme === 'manga' ? '#f4f0e8' : ACCENT;

  return (
    <div
      className={`presenter-avatar ${theme === 'manga' ? 'presenter-avatar--manga' : ''} ${cssAnimated ? 'presenter-avatar--css' : ''} ${className}`.trim()}
      style={style}
    >
      <svg
        viewBox="0 0 400 460"
        className="presenter-avatar__svg"
        preserveAspectRatio="xMidYMax meet"
      >
        {/* Small rounded hoodie body & shoulders */}
        <g className="presenter-avatar__body" transform={`translate(0 ${breathY})`}>
          {/* Back hood collar */}
          <path
            d="M 118 320 C 134 288 164 278 200 278 C 236 278 266 288 282 320 Z"
            fill={HOODIE_SHADE}
            stroke={INK}
            strokeWidth={4.2}
            strokeLinejoin="round"
          />

          {/* Rounded shoulders & torso */}
          <path
            d="M 76 460 C 80 374 108 320 162 308 L 238 308 C 292 320 320 374 324 460 Z"
            fill={HOODIE}
            stroke={INK}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />

          {/* Hoodie shoulder shading & subtle highlight */}
          <path
            d="M 76 460 C 80 374 108 320 162 308 L 176 310 C 132 332 114 386 112 460 Z"
            fill={HOODIE_SHADE}
            opacity={0.75}
          />
          <path
            d="M 238 308 C 292 320 320 374 324 460 L 290 460 C 288 386 270 334 226 310 Z"
            fill={HOODIE_SHADE}
            opacity={0.75}
          />

          {/* Hoodie collar fold & center zipper line */}
          <path
            d="M 150 310 C 166 336 184 344 200 344 C 216 344 234 336 250 310 L 238 298 C 220 316 180 316 162 298 Z"
            fill={HOODIE_COLLAR}
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <line x1={200} y1={344} x2={200} y2={460} stroke={INK} strokeWidth={3.5} />

          {/* Simple hoodie drawstrings */}
          <path
            d="M 182 342 L 180 396 M 218 342 L 220 396"
            fill="none"
            stroke={cordColor}
            strokeWidth={4}
            strokeLinecap="round"
          />
          <circle cx={180} cy={398} r={4} fill={cordColor} stroke={INK} strokeWidth={2} />
          <circle cx={220} cy={398} r={4} fill={cordColor} stroke={INK} strokeWidth={2} />
        </g>

        {/* Neck & Head group */}
        <g
          className="presenter-avatar__head"
          transform={`translate(0 ${headY}) rotate(${headRot} 200 285)`}
        >
          {/* Short neck */}
          <path
            d="M 178 264 L 176 322 C 190 330 210 330 224 322 L 222 264 Z"
            fill="#f8d5bd"
            stroke={INK}
            strokeWidth={4.2}
          />
          <path
            d="M 178 268 C 190 284 210 284 222 268 L 222 288 C 208 296 192 296 178 288 Z"
            fill="#e4ad92"
          />

          {/* Back hair */}
          <HairBack />

          {/* Face, Eyes, Mouth */}
          <Face expression={expression}>
            <Eyes blink={blinkVal} expression={expression} lookX={lookX} />
            <Mouth shape={activeMouth} expression={expression} />
          </Face>

          {/* Front bangs */}
          <HairFront />
        </g>
      </svg>

      {showBadge && (
        <div className="presenter-avatar__badge">
          <span
            className={`presenter-avatar__dot ${speaking ? 'presenter-avatar__dot--live' : ''}`}
            style={speaking ? { transform: `scale(${1 + Math.abs(speechBounce) * 0.25})` } : undefined}
          />
          <span>{badgeText}</span>
        </div>
      )}
    </div>
  );
};
