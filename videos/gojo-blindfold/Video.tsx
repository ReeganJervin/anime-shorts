import React from 'react';
import {
  ACCENT, AbsoluteFill, Background, Burst, Counter, Flash, Flickers, Glow, Gojo, Handle, Inflow, Meter, PopSymbol, SixEyesEye,
  Sfx, Sparkles, Stage, Tag, Threads, Title, defineVideo, easeOutCubic, interpolate, useCue, useCurrentFrame, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Each scene starts when its script line (0-based) is spoken.
// useCue() turns words of the narration into frame numbers inside the scene.

const Hook: React.FC = () => {
  const cue = useCue();
  const rise = useRamp(0, 14, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <Glow opacity={0.28} />
      <Stage transform={`translateY(${(1 - rise) * 300}px)`}>
        <Gojo blindfold={1} />
      </Stage>
      <PopSymbol x={790} y={760} delay={cue.word('eyes', 0) - 4}>?</PopSymbol>
      <Handle />
    </>
  );
};

const SixEyes: React.FC = () => {
  const cue = useCue();
  const six = cue.word('Six', 1);
  const lift = useRamp(4, 20, 1, 0);
  const glow = useRamp(14, 30);
  const zoom = useRamp(0, 50, 1.75, 1.95);
  return (
    <>
      <Background tint="#0f2e55" />
      <AbsoluteFill style={{ transform: useShake(six, 22) }}>
        <Burst at={six} />
        <Glow opacity={0.25 + glow * 0.3} y={1040} />
        <Stage y={735} scale={zoom}>
          <Gojo blindfold={lift} glow={glow} />
        </Stage>
      </AbsoluteFill>
      <Tag delay={six} top={1520}>SIX EYES</Tag>
      <Sfx at={0} src="whoosh" volume={0.5} />
      <Sfx at={six} src="boom" volume={0.55} />
    </>
  );
};

const CursedEnergy: React.FC = () => {
  const cue = useCue();
  const from = cue.word('every', 2);
  const count = Math.round(useRamp(from, cue.lineEnd(2), 0, 9999, (x) => x * x));
  return (
    <>
      <Background tint="#1d1440" />
      <Glow color="#8a5cff" opacity={0.3} />
      <Inflow from={from - 10} />
      <SixEyesEye />
      <Counter label="CURSED ENERGY SEEN" value={count >= 9999 ? '9,999+' : count.toLocaleString('en-US')} color="#b98cff" delay={from} top={1460} />
      <Sfx at={0} src="whoosh" volume={0.4} />
    </>
  );
};

const Overload: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const flicker = cue.word('flicker', 3);
  const thread = cue.word('thread', 3);
  const once = cue.word('All', 3);
  const input = interpolate(frame, [0, flicker, thread, once, once + 10], [0.1, 0.3, 0.55, 0.8, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <>
      <Background tint="#102a4a" />
      <AbsoluteFill style={{ transform: useShake(once, 34, 18) }}>
        <Threads progress={useRamp(thread - 6, thread + 14)} bright={frame > once} />
        <Flickers density={frame < flicker - 4 ? 0 : frame > once ? 0.8 : 0.4} />
        <SixEyesEye size={430} />
      </AbsoluteFill>
      <Meter label={input >= 1 ? 'INFO INPUT · OVERLOAD' : 'INFO INPUT'} value={input} top={1500} />
      <Flash at={once} />
      <Sfx at={once} src="boom" volume={0.6} />
    </>
  );
};

const Strain: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const strongest = cue.word('strongest', 4);
  const load = useRamp(0, strongest, 0.55, 1);
  return (
    <>
      <Background tint="#3a1220" />
      <Glow color="#ff4d5e" opacity={0.16 + load * 0.16} />
      <Stage transform={`translateX(${Math.sin(frame / 2.2) * 3 * load}px)`}>
        <Gojo blindfold={0} glow={0.8} mouth="strain" sweat={useRamp(10, 24)} blink={frame % 46 > 42 ? 1 : 0} />
      </Stage>
      <Meter label="BRAIN LOAD" value={load} delay={2} top={640} />
      <Tag delay={strongest} top={1560}>THE STRONGEST</Tag>
    </>
  );
};

const Blindfold: React.FC = () => {
  const cue = useCue();
  const on = cue.word('blindfold', 5);
  const dims = cue.word('dims', 5);
  const band = useRamp(on - 2, on + 10, 0, 1, easeOutCubic);
  const dim = useRamp(dims - 2, dims + 12, 0, 0.45);
  return (
    <>
      <Background dim={dim} />
      <Glow opacity={0.3 - dim * 0.4} />
      <Stage>
        <Gojo blindfold={band} glow={(1 - band) * 0.8} mouth={band > 0.8 ? 'calm' : 'strain'} sweat={1 - band} />
      </Stage>
      <Meter label="BRAIN LOAD" value={useRamp(on + 4, dims + 16, 1, 0.12)} top={640} />
      <Sfx at={on - 3} src="whoosh" volume={0.7} />
    </>
  );
};

const SeesThrough: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const sees = cue.word('sees', 6);
  const through = useRamp(sees - 4, sees + 10) * (0.75 + Math.sin(frame / 4) * 0.25);
  return (
    <>
      <Background tint="#102c52" />
      <Glow opacity={0.2 + through * 0.25} />
      <Stage>
        <Gojo blindfold={1} seeThrough={through} mouth={frame > sees ? 'smirk' : 'calm'} />
      </Stage>
      <Sparkles at={sees} />
      <Tag delay={sees + 6} color={ACCENT} top={1560}>STILL SEES EVERYTHING</Tag>
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <Glow opacity={0.28} />
    <Stage>
      <Gojo blindfold={1} mouth="smirk" />
    </Stage>
    <Title top={330} delay={2}>
      JJK, <span style={{ color: ACCENT }}>explained</span>
    </Title>
    <Tag delay={6} top={1560}>FOLLOW {config.handle.toUpperCase()}</Tag>
    <Sfx at={0} src="boom" volume={0.5} />
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: SixEyes },
    { line: 2, component: CursedEnergy },
    { line: 3, component: Overload },
    { line: 4, component: Strain },
    { line: 5, component: Blindfold },
    { line: 6, component: SeesThrough },
    { outro: 2.6, component: Outro },
  ],
  musicHits: [
    { word: 'Six', line: 1 },
    { word: 'once', line: 3, boost: 1.6 },
    { word: 'strongest', line: 4 },
    { word: 'through', line: 6 },
  ],
});
