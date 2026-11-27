import React from 'react';
import {
  AbsoluteFill, ActionLines, Background, EnergyOrb, Fireball, Flash, HandSign, Naruto, Panel, PopSymbol, Sasuke, Sfx, SfxText, Slots, SpeedLines,
  Stage, Tag, Title, defineVideo, easeOutCubic, interpolate, panelRect, useCue, useCurrentFrame, useRamp, useShake, type SignName,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Naruto Basics #2: how chakra becomes a jutsu (hand signs). Each scene starts when its script line (0-based) is spoken.

const ZODIAC: SignName[] = ['rat', 'ox', 'tiger', 'hare', 'dragon', 'snake', 'horse', 'ram', 'monkey', 'bird', 'dog', 'boar'];
const FIREBALL: { sign: SignName; word: string }[] = [
  { sign: 'snake', word: 'Snake' },
  { sign: 'ram', word: 'Ram' },
  { sign: 'monkey', word: 'Monkey' },
  { sign: 'boar', word: 'Boar' },
  { sign: 'horse', word: 'Horse' },
  { sign: 'tiger', word: 'Tiger' },
];

const Hook: React.FC = () => {
  const cue = useCue();
  const snap = cue.word('signs', 0);
  const pop = useRamp(snap - 3, snap + 3, 0.85, 1);
  return (
    <>
      <Background />
      <SpeedLines cy={1060} inner={380} />
      <AbsoluteFill style={{ transform: useShake(snap, 16, 10) }}>
        <AbsoluteFill style={{ transform: `scale(${pop})`, transformOrigin: '540px 1060px' }}>
          <HandSign sign="tiger" x={540} y={1080} size={560} />
        </AbsoluteFill>
      </AbsoluteFill>
      <SfxText x={820} y={640} delay={snap} size={140} rotate={10}>SNAP!</SfxText>
      <Tag top={1640} delay={8}>NARUTO BASICS #2</Tag>
      <Sfx at={snap - 2} src="whoosh" volume={0.5} />
    </>
  );
};

const Shapeless: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const mould = cue.word('moulded', 1);
  const ctrl = cue.word('controlled', 1);
  const calm = useRamp(ctrl, ctrl + 14);
  const jitter = (1 - calm) * 18;
  return (
    <>
      <Background />
      <AbsoluteFill style={{ transform: `translate(${Math.sin(frame * 1.7) * jitter}px, ${Math.cos(frame * 2.3) * jitter}px) scale(${1 + Math.sin(frame / 3) * 0.06 * (1 - calm)})` }}>
        <EnergyOrb x={540} y={1040} r={230} kind="chakra" />
      </AbsoluteFill>
      <PopSymbol x={760} y={650} delay={2}>?!</PopSymbol>
      <SfxText x={280} y={720} delay={mould} size={110} rotate={-8}>MOULD</SfxText>
      <SfxText x={720} y={1420} delay={ctrl} size={110} rotate={6}>CONTROL</SfxText>
    </>
  );
};

const Moulding: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const phys = cue.word('physical', 2);
  const spir = cue.word('spiritual', 2);
  const mergeAt = spir + 16;
  const m = useRamp(spir + 4, mergeAt, 0, 1, easeOutCubic);
  const merged = frame >= mergeAt;
  const pop = useRamp(mergeAt, mergeAt + 8);
  const physIn = useRamp(phys - 3, phys + 5);
  const spirIn = useRamp(spir - 3, spir + 5);
  return (
    <>
      <Background />
      {!merged && (
        <>
          <EnergyOrb x={interpolate(m, [0, 1], [270, 520])} y={1000} r={150} kind="physical" scale={physIn} label={m < 0.4 ? 'BODY' : undefined} />
          <EnergyOrb x={interpolate(m, [0, 1], [810, 560])} y={1000} r={150} kind="spiritual" scale={spirIn} label={m < 0.4 ? 'MIND' : undefined} />
        </>
      )}
      <EnergyOrb x={540} y={1000} r={210} kind="chakra" scale={merged ? pop : 0} label="CHAKRA" />
      <Flash at={mergeAt} strength={0.45} />
      <Tag top={1640} delay={cue.word('moulds', 2)}>STEP 1: MOULD</Tag>
      <Sfx at={mergeAt - 2} src="boom" volume={0.4} />
    </>
  );
};

const Twelve: React.FC = () => {
  const cue = useCue();
  const start = cue.word('twelve', 3) - 6;
  const cols = 3;
  const W = (1008 - 2 * 16) / cols;
  const H = (1360 - 3 * 16) / 4;
  return (
    <>
      {ZODIAC.map((sign, i) => {
        const cx = 36 + (i % cols) * (W + 16);
        const cy = 400 + Math.floor(i / cols) * (H + 16);
        const at = start + i * 2;
        return (
          <Panel key={sign} points={panelRect(cx, cy, W, H)} enter="pop" delay={at} border={7}>
            <Background tone={0.3} />
            <HandSign sign={sign} x={cx + W / 2} y={cy + H * 0.45} size={190} />
            <SfxText x={cx + W / 2} y={cy + H - 44} delay={at + 2} size={54} rotate={-3}>{sign.toUpperCase()}</SfxText>
          </Panel>
        );
      })}
      <Sfx at={start} src="whoosh" volume={0.5} />
    </>
  );
};

const Code: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const shape = cue.word('shape', 4);
  const code = cue.word('code', 4);
  const filled = Math.floor(useRamp(shape - 4, code + 4, 0, 3.99));
  const sign: SignName = (['snake', 'ram', 'monkey'] as SignName[])[Math.min(2, filled)];
  return (
    <>
      <Background />
      <SpeedLines cy={1100} inner={420} opacity={0.4} />
      <HandSign sign={sign} x={540} y={1100} size={500} />
      <Slots count={6} filled={frame < shape - 4 ? 0 : filled} top={460} />
      <Tag top={1640} delay={code}>SECRET CODE</Tag>
    </>
  );
};

const SignSequence: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const times = FIREBALL.map((s) => cue.word(s.word, 5));
  const fire = cue.word('Fireball', 5);
  const idx = times.filter((t) => frame >= t - 2).length - 1;
  const boom = fire - 2;
  const fireT = useRamp(boom, boom + 14, 0, 1, easeOutCubic);
  const shake = useShake(boom, 34, 18);
  return (
    <>
      <Background />
      {frame < boom ? (
        <>
          <SpeedLines cy={1100} inner={420} opacity={0.5} />
          {idx >= 0 && <HandSign sign={FIREBALL[idx].sign} x={540} y={1120} size={520} />}
          {idx >= 0 && (
            <SfxText key={idx} x={540} y={1650} delay={times[idx] - 2} size={130} rotate={-4}>
              {FIREBALL[idx].word.toUpperCase()}
            </SfxText>
          )}
          <Slots count={6} filled={idx + 1} labels={FIREBALL.map((s) => s.word.toUpperCase())} top={430} />
        </>
      ) : (
        <AbsoluteFill style={{ transform: shake }}>
          <SpeedLines cx={300} cy={1000} inner={240} />
          <Fireball x={760} y={1060} r={360} t={fireT} />
          <Stage x={290} y={700} width={620}>
            <Sasuke mouth="blow" eyes="sharingan" fierce={1} />
          </Stage>
          <SfxText x={680} y={560} delay={boom + 2} size={170} rotate={-8}>FWOOOM!</SfxText>
          <Tag top={1660} delay={boom + 6}>FIRE STYLE: FIREBALL JUTSU</Tag>
        </AbsoluteFill>
      )}
      <Flash at={boom} strength={0.7} />
      <Sfx at={boom} src="boom" volume={0.7} />
    </>
  );
};

const NotAlways: React.FC = () => {
  const cue = useCue();
  const complex = cue.word('complex', 6);
  const not = cue.word('not', 6);
  return (
    <>
      <Panel points={panelRect(36, 400, 1008, 560, 0, 50)} enter="left" delay={0}>
        <Background tone={0.3} />
        <Title top={470} delay={complex} size={60}>COMPLEX JUTSU</Title>
        <Slots count={10} filled={Math.round(useRamp(complex, complex + 30, 0, 10))} top={640} width={920} />
        <SfxText x={540} y={850} delay={complex + 20} size={84} rotate={-3}>MORE SIGNS</SfxText>
      </Panel>
      <Panel points={[[36, 1000], [1044, 940], [1044, 1780], [36, 1780]]} enter="up" delay={not - 4}>
        <Background />
        <SpeedLines cx={760} cy={1380} inner={200} count={70} />
        <Stage x={300} y={1060} width={560}>
          <Naruto mouth="grin" fierce={0.5} />
        </Stage>
        <EnergyOrb x={780} y={1340} r={150} kind="chakra" />
        <SfxText x={690} y={1640} delay={not} size={68} rotate={-4}>RASENGAN: 0 SIGNS</SfxText>
      </Panel>
    </>
  );
};

const Fast: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const fast = cue.word('fast', 7);
  const sign = ZODIAC[Math.floor(frame / 3) % ZODIAC.length];
  return (
    <>
      <Background />
      <ActionLines opacity={0.5} />
      <HandSign sign={sign} x={540} y={1100} size={520} ghost={useRamp(fast - 6, fast + 4)} />
      <SfxText x={540} y={640} delay={fast} size={160} rotate={-6}>SO FAST!</SfxText>
      <Sfx at={fast - 4} src="whoosh" volume={0.6} />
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
      <Tag top={600} delay={6}>NARUTO BASICS #3</Tag>
      <SfxText x={540} y={1690} delay={cue.word('three', 8)} size={110} rotate={-4}>3 KINDS OF JUTSU</SfxText>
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
    { line: 1, component: Shapeless },
    { line: 2, component: Moulding },
    { line: 3, component: Twelve, panel: false },
    { line: 4, component: Code },
    { line: 5, component: SignSequence },
    { line: 6, component: NotAlways, panel: false },
    { line: 7, component: Fast },
    { line: 8, component: Next },
    { outro: 2.4, component: Outro },
  ],
  musicHits: [
    { word: 'signs', line: 0 },
    { word: 'twelve', line: 3 },
    { word: 'Fireball', line: 5, boost: 1.6 },
    { word: 'fast', line: 7 },
  ],
});
