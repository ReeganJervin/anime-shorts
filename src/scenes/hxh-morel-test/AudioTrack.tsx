import React from 'react';
import { Audio, Sequence, interpolate, staticFile } from 'remotion';
import { DURATION_FRAMES, FPS, T, clamp01, f } from './timeline';

/**
 * Synchronized multi-stem audio bed for HxH Morel vs Gon (V2 Upgrade):
 * - Night wind ambience across full 44.5s
 * - Morel pipe exhale during SC02 challenge (5.4s)
 * - Gon fist clench thump on Pose 2 (12.35s)
 * - Rising 16s Nen charge hum + crackle synchronized across SC03-SC04 (10.0s -> 26.0s)
 * - Music swell (`keep-climbing.mp3`) building under Gon's 6-pose escalation, dropping cleanly
 *   at Killua's realization (26.0s), hitting hard on the wrist-grab (31.06s), and resolving
 * - Tense muffled heartbeat during Killua's silent realization (26.0s-30.8s)
 * - Supersonic dash + physical wrist-grab crack & sub-bass drop (30.84s -> 31.06s)
 * - Gentle aura dissipation tail in SC07 aftermath (34.8s-40.8s)
 */
export const AudioTrack: React.FC = () => {
  const chargeFrom = f(T.sc03Start);
  const chargeDur = f(T.sc05Start - T.sc03Start) + 12;

  return (
    <>
      {/* 1. Ambient night wind bed */}
      <Sequence from={0} durationInFrames={DURATION_FRAMES} layout="none">
        <Audio
          src={staticFile('sfx/hxh-morel/wind-ambience.wav')}
          volume={(fr) => {
            const sec = fr / FPS;
            const drop = sec >= T.sc05Start && sec < T.impactAt ? 0.42 : 1;
            return 0.48 * drop;
          }}
        />
      </Sequence>

      {/* 2. Morel calm pipe exhale during SC02 challenge */}
      <Sequence from={f(T.sc02Start + 0.25)} durationInFrames={f(2.4)} layout="none">
        <Audio src={staticFile('sfx/hxh-morel/pipe-exhale.wav')} volume={0.42} />
      </Sequence>

      {/* 3. Gon clenches fist / drops stance (Pose 2 start) */}
      <Sequence from={f(T.pose1End + 0.15)} durationInFrames={f(1.0)} layout="none">
        <Audio src={staticFile('sfx/hxh-morel/fist-clench.wav')} volume={0.65} />
      </Sequence>

      {/* 4. Escalating Nen charge hum + electric crackle */}
      <Sequence from={chargeFrom} durationInFrames={chargeDur} layout="none">
        <Audio
          src={staticFile('sfx/hxh-morel/nen-charge.wav')}
          volume={(fr) => {
            const sec = T.sc03Start + fr / FPS;
            const cutOut = sec >= T.sc05Start ? clamp01(1 - (sec - T.sc05Start) / 0.3) : 1;
            return 0.74 * cutOut;
          }}
        />
      </Sequence>

      {/* 5. Cinematic suspense score sculpted tightly to emotional beats */}
      <Sequence from={f(4.8)} durationInFrames={DURATION_FRAMES - f(4.8)} layout="none">
        <Audio
          src={staticFile('music/suspense/keep-climbing.mp3')}
          startFrom={f(14)}
          volume={(fr) => {
            const absSec = 4.8 + fr / FPS;
            if (absSec < T.sc03Start) {
              return interpolate(absSec, [4.8, 8.0], [0, 0.14], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            }
            if (absSec < T.sc05Start) {
              return interpolate(
                absSec,
                [T.sc03Start, T.sc04Start, T.pose5End, T.sc05Start - 0.12, T.sc05Start],
                [0.14, 0.36, 0.56, 0.58, 0.03],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
              );
            }
            if (absSec < T.impactAt) {
              return 0.025;
            }
            return interpolate(
              absSec,
              [T.impactAt, T.impactAt + 0.15, T.sc07Start, 42.5, 44.5],
              [0.03, 0.45, 0.24, 0.14, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );
          }}
        />
      </Sequence>

      {/* 6. Tense heartbeat in Killua's realization silence */}
      <Sequence from={f(T.sc05Start + 0.15)} durationInFrames={f(4.65)} layout="none">
        <Audio
          src={staticFile('sfx/hxh-morel/heartbeat.wav')}
          volume={(fr) => {
            const sec = T.sc05Start + 0.15 + fr / FPS;
            return sec >= T.dashStart ? 0 : 0.82;
          }}
        />
      </Sequence>

      {/* 7. Supersonic dash (30.84s) + exact wrist-grab impact crack & sub-bass drop (31.06s) */}
      <Sequence from={f(T.dashStart + 0.02)} durationInFrames={f(4.0)} layout="none">
        <Audio src={staticFile('sfx/hxh-morel/dash-impact.wav')} volume={0.96} />
      </Sequence>

      {/* 8. Shimmering aura dissipation in aftermath */}
      <Sequence from={f(T.sc07Start - 0.3)} durationInFrames={f(6.0)} layout="none">
        <Audio src={staticFile('sfx/hxh-morel/aura-fade.wav')} volume={0.54} />
      </Sequence>
    </>
  );
};
