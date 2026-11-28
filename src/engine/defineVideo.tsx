import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { CtaCard } from '../widgets/CtaCard';
import { SceneFrame } from '../widgets/motion';
import { PAPER } from '../widgets/theme';
import { Captions } from './Captions';
import { ChapterCard } from './ChapterCard';
import { CoverTitle } from './Cover';
import ctaClips from './cta.json';
import { SceneProvider, VideoCtx, type VideoConfig } from './context';
import { buildMusicEnvelope, musicTracks, type MusicHit } from './music';
import { makeTimeline, type Timing } from './timeline';

type SceneOptions = {
  component: React.FC;
  /** manga style: false when the scene lays out its own <Panel>s (otherwise it gets one full-page panel) */
  panel?: boolean;
};

export type SceneDef =
  /** starts just before script line `line` is spoken (line 0 starts the video) */
  | ({ line: number } & SceneOptions)
  /** runs after the narration ends, for `seconds`; `gap` = seconds after the last word before it starts (default 0.35) */
  | ({ outro: number; gap?: number } & SceneOptions);

export const FPS = 30;
const LEAD = 0.4; // scenes cut in slightly before their line is spoken
const CROSSFADE = 1.2; // seconds two music tracks overlap when a long video changes track at a chapter
const CTA_LEAD = 0.2; // seconds of the ending card before its voice starts
const CTA_TAIL = 0.3; // seconds it stays after the voice ends

export type VideoDefinition = {
  /** `cover` = render a cover still: no captions/audio, big title text instead */
  component: React.FC<{ slug: string; cover?: string }>;
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
};

/** When each chapter's title card shows (seconds on the video clock): from just after the previous line, to just before its own. */
export const chapterWindows = (timing: Timing, offset: number) => {
  const tl = makeTimeline(timing);
  return tl.chapters
    .filter((c) => c.line > 0)
    .map((c, i) => ({ ...c, n: i + 1, start: offset + tl.lineEnd(c.line - 1) + 0.35, end: offset + tl.lineStart(c.line) - 0.15 }));
};

export const defineVideo = ({
  config,
  timing,
  scenes: listed,
  musicHits = [],
}: {
  config: VideoConfig;
  timing: Timing;
  scenes: SceneDef[];
  /** narration words where the music drops out and swells (big impact moments) */
  musicHits?: MusicHit[];
}): VideoDefinition => {
  const timeline = makeTimeline(timing);
  const offset = config.voiceDelay ?? 0.4;
  const lastLine = timeline.lineCount - 1;
  const wide = config.format === 'wide';

  // the spoken ending: a Short swaps its outro for the follow/comment card; a long video says it over its end screen
  const cta = config.cta === false ? null : wide ? ctaClips.long : ctaClips.short;
  const scenes: SceneDef[] = cta && !wide ? [...listed.filter((s) => !('outro' in s)), { outro: CTA_LEAD + cta.seconds + CTA_TAIL, component: CtaCard }] : listed;

  const starts = scenes.map((s, i) => {
    if ('line' in s) return i === 0 ? 0 : offset + timeline.lineStart(s.line) - LEAD;
    return offset + timeline.lineEnd(lastLine) + (cta && !wide ? 0.15 : s.gap ?? 0.35);
  });
  const last = scenes.at(-1)!;
  const ctaAt = cta && 'outro' in last ? starts.at(-1)! + CTA_LEAD : null; // when the ending's voice starts
  const end = 'outro' in last ? starts.at(-1)! + last.outro : offset + timing.duration + 1.2;
  for (let i = 1; i < starts.length; i++) {
    if (starts[i] <= starts[i - 1]) throw new Error(`Scene ${i} starts before scene ${i - 1}; scenes must be listed in script order.`);
  }
  const durationInFrames = Math.ceil(end * FPS);
  const f = (sec: number) => Math.round(sec * FPS);

  // chapter title cards (long videos)
  const cards = chapterWindows(timing, offset);

  // music: one track for a Short; a long video with several tracks changes track at each chapter card, crossfading
  const tracks = musicTracks(config.music, config.musicVolume);
  const musicEnv = tracks.length ? buildMusicEnvelope({ timeline, offset, fps: FPS, durationInFrames, music: tracks[0], hits: musicHits, extraSpeech: cta && ctaAt !== null ? [[ctaAt, ctaAt + cta.seconds]] : [] }) : [];
  const cuts = tracks.length > 1 ? [0, ...cards.map((c) => c.start), end] : [0, end];
  const segments = cuts.slice(0, -1).map((a, i) => {
    const from = i === 0 ? 0 : f(a - CROSSFADE / 2);
    const to = i === cuts.length - 2 ? durationInFrames : f(cuts[i + 1] + CROSSFADE / 2);
    return { track: tracks[i % Math.max(1, tracks.length)], from, dur: to - from, fadeIn: i === 0 ? 0 : f(CROSSFADE), fadeOut: i === cuts.length - 2 ? 0 : f(CROSSFADE) };
  });

  const Component: React.FC<{ slug: string; cover?: string }> = ({ slug, cover }) => (
    <VideoCtx.Provider value={{ timeline, config, offset, fps: FPS, slug, captionsEnd: cta && !wide ? starts.at(-1)! : undefined }}>
      <AbsoluteFill style={{ background: config.style === 'manga' ? PAPER : '#05060c' }}>
        {scenes.map((s, i) => {
          const from = f(starts[i]);
          const dur = (i + 1 < scenes.length ? f(starts[i + 1]) : durationInFrames) - from;
          const Scene = s.component;
          return (
            <Sequence key={i} from={from} durationInFrames={dur} name={`scene ${i}`}>
              <SceneProvider startSec={from / FPS} durationInFrames={dur}>
                <SceneFrame duration={dur} panel={s.panel ?? true}>
                  <Scene />
                </SceneFrame>
              </SceneProvider>
            </Sequence>
          );
        })}
        {cover ? (
          <CoverTitle text={cover} />
        ) : (
          <>
            <Captions />
            {cards.map((c) => (
              <Sequence key={`ch${c.n}`} from={f(c.start)} durationInFrames={f(c.end) - f(c.start)} name={`chapter ${c.n}`}>
                <AbsoluteFill style={{ zIndex: 30 }}>
                  <ChapterCard n={c.n} title={c.title} duration={f(c.end) - f(c.start)} />
                </AbsoluteFill>
              </Sequence>
            ))}
            <Sequence from={f(offset)} durationInFrames={f(timing.duration) + 2} name="voice">
              <Audio src={staticFile(`videos/${slug}/voice.wav`)} />
            </Sequence>
            {cta && ctaAt !== null && (
              <Sequence from={f(ctaAt)} durationInFrames={Math.ceil(cta.seconds * FPS) + 2} name="ending voice">
                <Audio src={staticFile(cta.file)} />
              </Sequence>
            )}
            {tracks.length > 0 &&
              segments.map((sg, i) => (
                <Sequence key={`m${i}`} from={sg.from} durationInFrames={sg.dur} name={`music ${i + 1}`}>
                  <Audio
                    src={staticFile(sg.track.track)}
                    loop
                    startFrom={f(sg.track.start ?? 0)}
                    volume={(fr) => {
                      const fade = Math.min(1, sg.fadeIn ? fr / sg.fadeIn : 1, sg.fadeOut ? (sg.dur - fr) / sg.fadeOut : 1);
                      return (musicEnv[sg.from + fr] ?? 0) * Math.max(0, fade);
                    }}
                  />
                </Sequence>
              ))}
          </>
        )}
      </AbsoluteFill>
    </VideoCtx.Provider>
  );

  return { component: Component, durationInFrames, fps: FPS, width: wide ? 1920 : 1080, height: wide ? 1080 : 1920 };
};
