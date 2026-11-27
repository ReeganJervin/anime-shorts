import React from 'react';
import {
  ACCENT, Background, Burst, Counter, Glow, Gojo, Handle, PopSymbol, Sfx, Sparkles, Stage, Tag, Title,
  defineVideo, easeOutCubic, useCue, useRamp,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Starter video: one scene per script line + an outro.
// Swap <Gojo> for any character in src/characters, and use useCue() to time things to words.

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
      <PopSymbol x={790} y={760} delay={cue.word('hook', 0)}>?</PopSymbol>
      <Handle />
    </>
  );
};

const Fact: React.FC = () => {
  const cue = useCue();
  const from = cue.word('counter', 1);
  const n = Math.round(useRamp(from, from + 25, 0, 100));
  return (
    <>
      <Background tint="#1d1440" />
      <Burst at={cue.word('fact', 1)} />
      <Counter label="SOMETHING" value={`${n} / 100`} delay={from - 6} top={900} />
      <Sfx at={cue.word('fact', 1)} src="boom" volume={0.5} />
    </>
  );
};

const Payoff: React.FC = () => {
  const cue = useCue();
  const hit = cue.word('payoff', 2);
  return (
    <>
      <Background tint="#102c52" />
      <Glow opacity={0.35} />
      <Stage>
        <Gojo blindfold={0} glow={1} mouth="smirk" />
      </Stage>
      <Sparkles at={hit} />
      <Tag delay={hit} color={ACCENT} top={1560}>THE PAYOFF</Tag>
      <Sfx at={0} src="whoosh" volume={0.5} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <Title top={700}>Follow for more</Title>
    <Tag delay={6} top={900}>{config.handle.toUpperCase()}</Tag>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: Fact },
    { line: 2, component: Payoff },
    { outro: 2.4, component: Outro },
  ],
});
