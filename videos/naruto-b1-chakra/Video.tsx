import React from 'react';
import {
  ACCENT, AbsoluteFill, Aura, Background, ChakraBody, Counter, EnergyOrb, Flash, Meter, Naruto, PopSymbol, Sfx, SfxText, SpeedLines,
  Stage, Tag, Title, defineVideo, easeOutCubic, interpolate, useCue, useCurrentFrame, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Naruto Basics #1: how chakra works. Each scene starts when its script line (0-based) is spoken.

const Hook: React.FC = () => {
  const cue = useCue();
  const chakra = cue.word('chakra', 0);
  const rise = useRamp(0, 12, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <SpeedLines cy={1150} inner={420} />
      <Aura x={540} y={1120} rx={360} ry={430} power={useRamp(chakra - 4, chakra + 12, 0, 1, easeOutCubic)} />
      <Stage transform={`translateY(${(1 - rise) * 260}px)`}>
        <Naruto mouth="grin" fierce={0.3} />
      </Stage>
      <SfxText x={830} y={640} delay={chakra} size={130} rotate={10}>FWOOSH!</SfxText>
      <Tag top={1580} delay={8}>NARUTO BASICS #1</Tag>
      <Sfx at={chakra} src="whoosh" volume={0.6} />
    </>
  );
};

const Question: React.FC = () => {
  const cue = useCue();
  const is = cue.word('is', 1);
  return (
    <>
      <Background />
      <Stage>
        <Naruto mouth="curious" />
      </Stage>
      <PopSymbol x={790} y={640} delay={is - 2}>?</PopSymbol>
      <Title top={1560} delay={is}>CHAKRA = ?</Title>
    </>
  );
};

const TwoEnergies: React.FC = () => {
  const cue = useCue();
  const comb = cue.word('combined', 2);
  const inL = useRamp(2, 16, 0, 1, easeOutCubic);
  const inR = useRamp(8, 22, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <EnergyOrb x={290} y={1020} r={190} kind="physical" scale={inL} label="BODY" />
      <EnergyOrb x={790} y={1020} r={190} kind="spiritual" scale={inR} label="MIND" />
      <SfxText x={540} y={1020} delay={comb - 4} size={200} rotate={0}>+</SfxText>
      <Tag top={1560} delay={comb}>TWO ENERGIES</Tag>
    </>
  );
};

const Physical: React.FC = () => {
  const cue = useCue();
  const body = cue.word('body', 3);
  return (
    <>
      <Background />
      <ChakraBody x={540} y={1080} height={980} glow="body" glowAmount={useRamp(cue.word('Physical', 3), body, 0, 1)} />
      <EnergyOrb x={880} y={560} r={90} kind="physical" />
      <SfxText x={250} y={760} delay={cue.word('cell', 3)} size={90} rotate={-8}>EVERY CELL</SfxText>
      <Tag top={1620} delay={cue.word('Physical', 3)}>PHYSICAL ENERGY</Tag>
    </>
  );
};

const Spiritual: React.FC = () => {
  const cue = useCue();
  const mind = cue.word('mind', 4);
  return (
    <>
      <Background />
      <ChakraBody x={540} y={1080} height={980} glow="mind" glowAmount={useRamp(mind - 6, mind + 6, 0, 1)} />
      <EnergyOrb x={200} y={560} r={90} kind="spiritual" />
      <SfxText x={250} y={1000} delay={cue.word('training', 4)} size={74} rotate={-8}>+ TRAINING</SfxText>
      <SfxText x={840} y={1120} delay={cue.word('experience', 4)} size={74} rotate={6}>+ EXPERIENCE</SfxText>
      <Tag top={1620} delay={cue.word('Spiritual', 4)}>SPIRITUAL ENERGY</Tag>
    </>
  );
};

const Combine: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const comb = cue.word('combines', 5);
  const chan = cue.word('channels', 5);
  const net = cue.word('network', 5);
  const m = useRamp(0, comb + 6, 0, 1, easeOutCubic); // orbs fly together
  const merged = frame >= comb + 6;
  const toBody = useRamp(chan - 4, chan + 14, 0, 1, easeOutCubic);
  const pop = useRamp(comb + 6, comb + 14);
  const network = useRamp(chan, net + 8);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ opacity: toBody }}>
        <ChakraBody x={540} y={1100} height={940} network={network} />
      </AbsoluteFill>
      {!merged && (
        <>
          <EnergyOrb x={interpolate(m, [0, 1], [240, 520])} y={900} r={130} kind="physical" />
          <EnergyOrb x={interpolate(m, [0, 1], [840, 560])} y={900} r={130} kind="spiritual" />
        </>
      )}
      <EnergyOrb x={540} y={interpolate(toBody, [0, 1], [900, 870])} r={170} kind="chakra" scale={merged ? pop * (1 - toBody * 0.75) : 0} label={toBody < 0.3 ? 'CHAKRA' : undefined} />
      <Flash at={comb + 6} strength={0.5} />
      <Tag top={1640} delay={net} color={ACCENT}>CHAKRA NETWORK</Tag>
      <Sfx at={comb + 4} src="boom" volume={0.45} />
    </>
  );
};

const Points: React.FC = () => {
  const cue = useCue();
  const net = cue.word('network', 6);
  const n361 = cue.word('361', 6);
  const count = Math.round(useRamp(net, n361 + 6, 0, 361, (x) => x * (2 - x)));
  return (
    <>
      <Background />
      <ChakraBody x={540} y={1000} height={900} network={1} points={useRamp(net, n361 + 6)} />
      <Counter label="CHAKRA POINTS" value={count} delay={net - 4} top={1500} />
      <Sfx at={n361} src="boom" volume={0.5} />
    </>
  );
};

const Danger: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const col = cue.word('collapse', 7);
  const die = cue.word('die', 7);
  const chakraLeft = interpolate(frame, [0, col, col + 8, die, die + 10], [0.85, 0.35, 0.3, 0.05, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const drop = useRamp(col, col + 10, 0, 60, easeOutCubic);
  return (
    <>
      <Background dim={useRamp(die, die + 12, 0, 0.45)} />
      <AbsoluteFill style={{ transform: useShake(col, 26, 14) }}>
        <Stage y={640} transform={`translateY(${drop}px)`}>
          <Naruto mouth="tired" eyes={frame >= die ? 'tired' : 'open'} sweat={useRamp(4, 18)} blink={frame >= die + 6 ? 1 : 0} />
        </Stage>
      </AbsoluteFill>
      <Meter label="CHAKRA" value={chakraLeft} top={460} />
      <SfxText x={230} y={900} delay={col} size={170} rotate={-8}>!!</SfxText>
      <Tag top={1640} delay={die} color={ACCENT}>CHAKRA 0% = DEATH</Tag>
      <Sfx at={col} src="boom" volume={0.5} />
    </>
  );
};

const Next: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SpeedLines cy={1150} inner={440} opacity={0.6} />
      <Stage y={760} width={660}>
        <Naruto mouth="grin" eyes="happy" />
      </Stage>
      <Title top={430} delay={2}>NEXT EPISODE</Title>
      <Tag top={600} delay={6}>NARUTO BASICS #2</Tag>
      <SfxText x={540} y={1690} delay={cue.word('jutsu', 8)} size={110} rotate={-4}>CHAKRA TO JUTSU</SfxText>
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <SpeedLines cy={1150} inner={440} opacity={0.6} />
    <Stage>
      <Naruto mouth="smile" />
    </Stage>
    <Title top={420} delay={2}>NARUTO BASICS</Title>
    <Tag delay={6} top={1620}>FOLLOW {config.handle.toUpperCase()}</Tag>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: Question },
    { line: 2, component: TwoEnergies },
    { line: 3, component: Physical },
    { line: 4, component: Spiritual },
    { line: 5, component: Combine },
    { line: 6, component: Points },
    { line: 7, component: Danger },
    { line: 8, component: Next },
    { outro: 2.4, component: Outro },
  ],
  musicHits: [
    { word: 'chakra', line: 0 },
    { word: 'combines', line: 5 },
    { word: '361', line: 6 },
    { word: 'die', line: 7, boost: 1.6 },
  ],
});
