import React, { createContext, useContext } from 'react';
import type { MusicConfig } from './music';
import type { Timeline } from './timeline';

export type VideoStyle = 'anime' | 'manga';

export type VideoConfig = {
  title: string;
  /** "anime" = dark glowing motion graphics, "manga" = black-and-white panels, screentone, SFX lettering */
  style?: VideoStyle;
  /** "vertical" = 1080 x 1920 Shorts/Reels (the default), "wide" = 1920 x 1080 long YouTube videos */
  format?: 'vertical' | 'wide';
  handle: string;
  voice:
    | { provider: 'kokoro'; voice?: string; lang?: string; speed?: number; linePause?: number; phrasePause?: number }
    | { provider: 'windows'; rate?: number; voiceName?: string }
    | { provider: 'elevenlabs'; voiceId: string; modelId?: string };
  /** background track: a path inside public/ or { track, volume, duck, start }; null for no music (see src/engine/music.ts).
   *  A list of tracks (long videos) changes track at each chapter, round and round. */
  music: string | MusicConfig | MusicConfig[] | null;
  /** @deprecated use music.volume */
  musicVolume?: number;
  /** seconds of silence before the narration starts */
  voiceDelay?: number;
  /** false = no spoken "follow for more, comment any anime" ending (see scripts/cta.mjs) */
  cta?: boolean;
  /** dialogue videos: each speaker's voice (copied in from the story's "cast:" block) */
  cast?: Record<string, { provider: string; [k: string]: unknown }>;
  /** dialogue videos: caption name-tag colour per speaker (default: gold, sky blue, red, purple in order of appearance) */
  speakerColors?: Record<string, string>;
  /** dialogue videos: seconds of silence between two speakers */
  dialoguePause?: number;
};

type VideoCtxValue = { timeline: Timeline; config: VideoConfig; offset: number; fps: number; slug: string; /** seconds on the video clock when captions must be gone */ captionsEnd?: number };
export const VideoCtx = createContext<VideoCtxValue | null>(null);
export const SceneCtx = createContext<{ startSec: number; durationInFrames: number }>({ startSec: 0, durationInFrames: 1 });

/** Current visual style; widgets use this to switch their look. Defaults to "anime" outside a video. */
export const useStyle = (): VideoStyle => useContext(VideoCtx)?.config.style ?? 'anime';

export const useVideo = () => {
  const v = useContext(VideoCtx);
  if (!v) throw new Error('useVideo() must be used inside a video made with defineVideo()');
  return v;
};

/**
 * Frame numbers (relative to the current scene) for moments in the narration.
 *   const cue = useCue();
 *   const hit = cue.word('Six', 1);   // frame when "Six" in line 1 is spoken
 */
export const useCue = () => {
  const { timeline, offset, fps } = useVideo();
  const { startSec, durationInFrames } = useContext(SceneCtx);
  const toFrame = (voiceSec: number) => Math.round((offset + voiceSec - startSec) * fps);
  return {
    word: (text: string, line: number, nth = 0) => toFrame(timeline.word(text, line, nth)),
    line: (line: number) => toFrame(timeline.lineStart(line)),
    lineEnd: (line: number) => toFrame(timeline.lineEnd(line)),
    /** length of this scene in frames */
    duration: durationInFrames,
  };
};

export const SceneProvider: React.FC<{ startSec: number; durationInFrames: number; children: React.ReactNode }> = ({ startSec, durationInFrames, children }) => (
  <SceneCtx.Provider value={{ startSec, durationInFrames }}>{children}</SceneCtx.Provider>
);
