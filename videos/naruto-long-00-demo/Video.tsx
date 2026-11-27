import React from 'react';
import {
  Background, ChakraBody, Counter, ELEMENTS, ElementIcon, EndScreen, EnergyOrb, HandSign, Naruto, SfxText, SpeedLines, Stage, Tag,
  defineVideo, easeOutCubic, useCue, useCurrentFrame, useRamp,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Long-video engine demo (wide 1920 x 1080): an intro, three chapters with title cards, and the end screen.
// Wide layouts keep their content above y = 880: the captions sit at the bottom of a wide video.

const Intro: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SpeedLines cx={560} cy={480} inner={300} opacity={0.35} />
      <Stage x={560} y={160} width={560}>
        <Naruto mouth="grin" fierce={0.6} />
      </Stage>
      <SfxText x={1340} y={360} delay={cue.word('system', 0)} size={130} rotate={-5}>THE SYSTEM</SfxText>
      <Tag top={560} delay={cue.word('system', 0) + 6}>EVERY JUTSU RUNS ON IT</Tag>
    </>
  );
};

const Build: React.FC = () => {
  const cue = useCue();
  const ch = cue.word('chakra', 1);
  return (
    <>
      <Background />
      <Stage x={520} y={170} width={520}>
        <Naruto mouth="grin" />
      </Stage>
      <ChakraBody x={1360} y={450} height={680} network={useRamp(ch - 6, ch + 14)} glow="body" glowAmount={useRamp(ch, ch + 16)} />
      <SfxText x={1360} y={830} delay={ch} size={90} rotate={-3}>CHAKRA</SfxText>
    </>
  );
};

const TwoEnergies: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const ph = cue.word('Physical', 3);
  const sp = cue.word('spiritual', 3);
  const a = useRamp(ph - 4, ph + 6, 0.3, 1, easeOutCubic);
  const b = useRamp(sp - 4, sp + 6, 0.3, 1, easeOutCubic);
  return (
    <>
      <Background />
      {frame >= ph - 4 && <EnergyOrb x={560} y={430} r={170} kind="physical" label="PHYSICAL" scale={a} />}
      <SfxText x={960} y={430} delay={sp - 2} size={150} rotate={0}>+</SfxText>
      {frame >= sp - 4 && <EnergyOrb x={1360} y={430} r={170} kind="spiritual" label="SPIRITUAL" scale={b} />}
      <Tag top={720} delay={cue.word('combined', 2)}>= CHAKRA</Tag>
    </>
  );
};

const Signs: React.FC = () => {
  const cue = useCue();
  const code = cue.word('code', 4);
  return (
    <>
      <Background />
      <HandSign sign="snake" x={520} y={430} size={360} />
      <HandSign sign="ram" x={960} y={430} size={360} ghost={useRamp(code - 20, code - 8, 1, 0)} />
      <HandSign sign="monkey" x={1400} y={430} size={360} ghost={useRamp(code - 8, code + 4, 1, 0)} />
      <Tag top={720} delay={code}>A SECRET CODE</Tag>
    </>
  );
};

const Twelve: React.FC = () => {
  const cue = useCue();
  const n = Math.round(useRamp(0, cue.word('twelve', 5) + 6, 1, 12, easeOutCubic));
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={420} inner={360} opacity={0.3} />
      <Counter label="BASIC HAND SIGNS" value={String(n)} delay={2} top={260} width={640} />
      <Tag top={600} delay={cue.word('animal', 5)}>ONE FOR EACH ZODIAC ANIMAL</Tag>
    </>
  );
};

const Natures: React.FC = () => {
  const cue = useCue();
  const words = ['fire', 'wind', 'lightning', 'earth', 'water'];
  return (
    <>
      <Background />
      {ELEMENTS.map((e, i) => {
        const at = cue.word(words[i], 6);
        return (
          <React.Fragment key={e.id}>
            <Pop at={at - 2}>
              <ElementIcon kind={e.id} x={360 + i * 300} y={420} size={220} label />
            </Pop>
          </React.Fragment>
        );
      })}
      <Tag top={720} delay={cue.word('water', 6) + 4}>FIVE CHAKRA NATURES</Tag>
    </>
  );
};

/** shows its children from frame `at` (so each element appears on its word) */
const Pop: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => (useCurrentFrame() >= at ? <>{children}</> : null);

const Wind: React.FC = () => {
  const cue = useCue();
  const w = cue.word('wind', 7);
  return (
    <>
      <Background />
      <Stage x={560} y={170} width={540}>
        <Naruto mouth="grin" fierce={1} />
      </Stage>
      <ElementIcon kind="wind" x={1360} y={400} size={340} />
      <SfxText x={1360} y={700} delay={w} size={120} rotate={-4}>WIND!</SfxText>
    </>
  );
};

const Outro: React.FC = () => <EndScreen />;

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Intro },
    { line: 1, component: Build },
    { line: 2, component: TwoEnergies },
    { line: 4, component: Signs },
    { line: 5, component: Twelve },
    { line: 6, component: Natures },
    { line: 7, component: Wind },
    { outro: 8, component: Outro },
  ],
});
