import React from 'react';
import {
  AbsoluteFill, AlphonseArmor, Background, Balance, Bust, Edward, EmptySilhouette, Flash, ImpactStar, INK, MANGA_SPOT,
  PartsFigure, Sfx, SfxText, Tag, Title, TransmutationCircle, defineVideo, easeOutCubic, interpolate, useCue, useCurrentFrame,
  useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Fullmetal Alchemist: Equivalent Exchange. Each scene starts when its script line (0-based) is spoken.

const Hook: React.FC = () => {
  const cue = useCue();
  const leg = cue.word('leg', 0);
  const arm = cue.word('arm', 0);
  const body = cue.word('body', 0);
  return (
    <>
      <Background dim={0.3} />
      <AbsoluteFill style={{ transform: useShake(body, 20, 12) }}>
        <PartsFigure x={540} y={1150} size={900} leg={useRamp(leg, leg + 8)} arm={useRamp(arm, arm + 8)} body={useRamp(body, body + 10)} />
      </AbsoluteFill>
      <SfxText x={780} y={1540} delay={leg} size={96} rotate={6} color={MANGA_SPOT} outline={INK}>A LEG</SfxText>
      <SfxText x={290} y={1000} delay={arm} size={96} rotate={-6} color={MANGA_SPOT} outline={INK}>AN ARM</SfxText>
      <SfxText x={540} y={520} delay={body} size={136} rotate={-4} color={MANGA_SPOT} outline={INK}>A BODY!</SfxText>
      <Sfx at={leg} src="boom" volume={0.4} />
      <Sfx at={arm} src="boom" volume={0.45} />
      <Sfx at={body} src="boom" volume={0.6} />
    </>
  );
};

const Rule: React.FC = () => {
  const cue = useCue();
  const ex = cue.word('Exchange', 1);
  return (
    <>
      <Background tint="#101018" dim={0.2} />
      <TransmutationCircle x={540} y={1180} r={420} t={useRamp(0, ex)} glow={useRamp(ex - 4, ex + 6)} />
      <Title top={380} delay={ex - 6} size={88}>
        EQUIVALENT <span style={{ color: MANGA_SPOT }}>EXCHANGE</span>
      </Title>
      <Flash at={ex} strength={0.5} />
      <Sfx at={0} src="whoosh" volume={0.5} />
      <Sfx at={ex} src="boom" volume={0.55} />
    </>
  );
};

const Price: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const gain = cue.word('gain', 2);
  const give = cue.word('give', 2);
  const equal = cue.word('equal', 2);
  const tilt = interpolate(frame, [gain - 4, gain + 10, give, equal + 6], [0, -1, -1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOutCubic });
  return (
    <>
      <Background />
      <Balance x={540} y={820} tilt={tilt} left="GAIN" right="PRICE" />
      <Tag top={1560} delay={equal} color={MANGA_SPOT}>EQUAL VALUE</Tag>
      <Sfx at={gain} src="whoosh" volume={0.45} />
      <Sfx at={equal} src="boom" volume={0.45} />
    </>
  );
};

const Taboo: React.FC = () => {
  const cue = useCue();
  const taboo = cue.word('taboo', 3);
  const alch = cue.word('alchemy', 3);
  const back = cue.word('back', 3);
  return (
    <>
      <Background tint="#140f18" dim={0.2} />
      <Edward x={340} y={620} size={560} mouth="determined" fierce={0.6} scale={useRamp(0, 10, 0, 1, easeOutCubic)} />
      <Bust x={790} y={680} size={400} name="ALPHONSE" scale={useRamp(6, 16, 0, 1, easeOutCubic)} />
      <SfxText x={540} y={1010} delay={taboo} size={132} rotate={-4} color={MANGA_SPOT} outline={INK}>TABOO!</SfxText>
      <TransmutationCircle x={540} y={1460} r={320} t={useRamp(alch - 10, back)} glow={useRamp(back - 6, back + 8)} />
      <EmptySilhouette x={540} y={1380} size={440} fade={useRamp(back - 8, back + 6)} />
      <Sfx at={taboo} src="boom" volume={0.5} />
      <Sfx at={alch} src="whoosh" volume={0.5} />
    </>
  );
};

const Failed: React.FC = () => {
  const cue = useCue();
  const f = cue.word('failed', 4);
  return (
    <>
      <Background tint="#2a1018" dim={0.25} />
      <AbsoluteFill style={{ transform: useShake(f, 34, 18) }}>
        <TransmutationCircle x={540} y={1180} r={420} t={1} glow={1} red={f} crack={useRamp(f, f + 12)} />
        <EmptySilhouette x={540} y={1100} size={560} fade={useRamp(f, f + 10, 1, 0)} />
        <ImpactStar x={540} y={1180} at={f} size={460} color={MANGA_SPOT} />
      </AbsoluteFill>
      <SfxText x={540} y={540} delay={f} size={150} rotate={-6} color={MANGA_SPOT} outline={INK}>FAILED!</SfxText>
      <Flash at={f} strength={0.6} color={MANGA_SPOT} />
      <Sfx at={f} src="boom" volume={0.65} />
    </>
  );
};

const Loss: React.FC = () => {
  const cue = useCue();
  const leg = cue.word('leg', 5);
  const body = cue.word('body', 5);
  return (
    <>
      <Background dim={0.25} />
      <PartsFigure x={300} y={1080} size={720} leg={useRamp(leg, leg + 10)} name="EDWARD" />
      <PartsFigure x={780} y={1080} size={720} body={useRamp(body, body + 12)} name="ALPHONSE" />
      <Tag top={520} x={300} size={40} delay={leg} color={MANGA_SPOT}>LOST A LEG</Tag>
      <Tag top={520} x={780} size={40} delay={body} color={MANGA_SPOT}>LOST HIS BODY</Tag>
      <Sfx at={leg} src="boom" volume={0.45} />
      <Sfx at={body} src="boom" volume={0.6} />
    </>
  );
};

const Armor: React.FC = () => {
  const cue = useCue();
  const arm = cue.word('arm', 6);
  const soul = cue.word('soul', 6);
  const armor = cue.word('armor', 6);
  const move = useRamp(soul - 10, armor, 0, 1, easeOutCubic);
  return (
    <>
      <Background tint="#140f18" dim={0.2} />
      <TransmutationCircle x={540} y={1480} r={430} t={useRamp(arm, soul)} glow={useRamp(soul - 6, armor)} />
      <AlphonseArmor x={640} y={1120} size={980} scale={useRamp(armor - 12, armor, 0, 1, easeOutCubic)} glow={useRamp(armor - 2, armor + 8)} seal={useRamp(armor, armor + 14)} />
      <Edward x={540 - move * 300} y={760 - move * 160} size={640 - move * 260} mouth="shout" fierce={0.9} />
      <Tag top={1700} delay={arm} color={MANGA_SPOT}>HIS RIGHT ARM</Tag>
      <SfxText x={760} y={570} delay={armor} size={100} rotate={-4} color={MANGA_SPOT} outline={INK}>SOUL BOUND!</SfxText>
      <Flash at={armor} strength={0.5} />
      <Sfx at={arm} src="boom" volume={0.5} />
      <Sfx at={armor} src="boom" volume={0.6} />
    </>
  );
};

const Question: React.FC = () => {
  const cue = useCue();
  const give = cue.word('give', 7);
  return (
    <>
      <Background tint="#101018" />
      <TransmutationCircle x={540} y={1300} r={460} t={1} glow={0.4} />
      <AlphonseArmor x={720} y={1080} size={860} />
      <Edward x={310} y={1020} size={560} mouth="determined" fierce={0.5} />
      <SfxText x={540} y={540} delay={give} size={84} rotate={-4} color={MANGA_SPOT} outline={INK}>WHAT WOULD YOU GIVE?</SfxText>
      <Sfx at={give} src="boom" volume={0.5} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#101018" />
    <TransmutationCircle x={540} y={1300} r={460} t={1} glow={0.5} />
    <AlphonseArmor x={720} y={1080} size={860} />
    <Edward x={310} y={1020} size={560} mouth="grin" fierce={0.3} />
    <Title top={420} delay={2}>FMA, EXPLAINED</Title>
    <Tag delay={6} top={1700}>FOLLOW {config.handle.toUpperCase()}</Tag>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: Rule },
    { line: 2, component: Price },
    { line: 3, component: Taboo },
    { line: 4, component: Failed },
    { line: 5, component: Loss },
    { line: 6, component: Armor },
    { line: 7, component: Question },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'body', line: 0, boost: 1.4 },
    { word: 'Exchange', line: 1, boost: 1.5 },
    { word: 'failed', line: 4, boost: 1.6 },
    { word: 'armor', line: 6, boost: 1.5 },
  ],
});
