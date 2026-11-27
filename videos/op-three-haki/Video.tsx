import React from 'react';
import {
  AbsoluteFill, Background, ConquerorBolts, Counter, Crowd, EnemySilhouette, Flash, HakiFist, INK, Katakuri, Luffy, MANGA_SPOT,
  ObservationEye, PredictGhosts, Sfx, SfxText, Tag, Title, defineVideo, easeOutCubic, useCue, useCurrentFrame, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// One Piece: The Three Kinds of Haki. Each scene starts when its script line (0-based) is spoken.

const Hook: React.FC = () => {
  const cue = useCue();
  const mil = cue.word('millions', 0);
  return (
    <>
      <Background tint="#101018" dim={0.2} />
      <Crowd y={760} rows={9} cols={11} size={80} chosen={useCurrentFrame() >= mil ? 49 : -1} opacity={useRamp(0, 8)} />
      <SfxText x={540} y={560} delay={mil} size={120} rotate={-4} color={MANGA_SPOT} outline={INK}>1 IN MILLIONS</SfxText>
      <Flash at={mil} strength={0.35} color={MANGA_SPOT} />
      <Sfx at={mil} src="boom" volume={0.55} />
    </>
  );
};

const Kinds: React.FC = () => {
  const cue = useCue();
  const haki = cue.word('Haki', 1);
  const three = cue.word('three', 1);
  const pop = (d: number) => useRamp(three + d, three + d + 8, 0, 1, easeOutCubic);
  return (
    <>
      <Background tint="#141018" dim={0.15} />
      <Title top={560} delay={haki - 2} size={150}>
        <span style={{ color: MANGA_SPOT }}>HAKI</span>
      </Title>
      <ObservationEye x={200} y={1150} size={200} t={pop(0)} />
      <HakiFist x={540} y={1150} size={210} scale={pop(5)} />
      <ConquerorBolts x={880} y={1150} size={320} t={pop(10)} />
      <Tag top={1370} x={200} size={32} delay={three}>OBSERVATION</Tag>
      <Tag top={1370} x={540} size={32} delay={three + 5}>ARMAMENT</Tag>
      <Tag top={1370} x={880} size={32} delay={three + 10} color={MANGA_SPOT}>CONQUEROR'S</Tag>
      <Sfx at={haki} src="boom" volume={0.5} />
      <Sfx at={three} src="whoosh" volume={0.45} />
    </>
  );
};

const Observation: React.FC = () => {
  const cue = useCue();
  const obs = cue.word('Observation', 2);
  const attack = cue.word('attack', 2);
  return (
    <>
      <Background tint="#121620" dim={0.15} />
      <ObservationEye x={540} y={740} size={340} t={useRamp(obs - 4, obs + 6)} />
      <EnemySilhouette x={430} y={1380} size={520} />
      <PredictGhosts x1={430} y1={1380} x2={760} y2={1340} t={useRamp(attack - 10, attack + 4)}>
        {(x, y) => <EnemySilhouette x={x} y={y} size={520} />}
      </PredictGhosts>
      <Tag top={1700} delay={attack} color={MANGA_SPOT}>READS THE NEXT ATTACK</Tag>
      <Sfx at={obs} src="whoosh" volume={0.5} />
      <Sfx at={attack} src="boom" volume={0.4} />
    </>
  );
};

const Future: React.FC = () => {
  const cue = useCue();
  const kata = cue.word('Katakuri', 3);
  const fut = cue.word('future', 3);
  return (
    <>
      <Background tint="#1a0f16" dim={0.2} />
      <ObservationEye x={540} y={880} size={760} t={useRamp(fut - 10, fut) * 0.6} />
      <Katakuri x={540} y={880} size={820} scale={useRamp(0, 10, 0, 1, easeOutCubic)} sight={useRamp(fut - 4, fut + 4)} />
      <Tag top={1380} delay={kata}>CHARLOTTE KATAKURI</Tag>
      <SfxText x={540} y={1600} delay={fut} size={124} rotate={-4} color={MANGA_SPOT} outline={INK}>FUTURE SIGHT!</SfxText>
      <Flash at={fut} strength={0.4} />
      <Sfx at={fut} src="boom" volume={0.55} />
    </>
  );
};

const Armament: React.FC = () => {
  const cue = useCue();
  const armor = cue.word('armor', 4);
  const harden = cue.word('Harden', 4);
  const black = cue.word('black', 4);
  return (
    <>
      <Background tint="#121212" dim={0.15} />
      <AbsoluteFill style={{ transform: useShake(black, 18, 10) }}>
        <HakiFist x={540} y={960} size={480} hard={useRamp(harden, black + 2)} scale={useRamp(0, 8, 0, 1, easeOutCubic)} />
      </AbsoluteFill>
      <Tag top={1400} delay={armor}>INVISIBLE ARMOR</Tag>
      <SfxText x={540} y={560} delay={black} size={130} rotate={-4} color={MANGA_SPOT} outline={INK}>HARDENED!</SfxText>
      <Sfx at={harden} src="whoosh" volume={0.5} />
      <Sfx at={black} src="boom" volume={0.55} />
    </>
  );
};

const Conqueror: React.FC = () => {
  const cue = useCue();
  const con = cue.word("Conqueror's", 5);
  const wills = cue.word('wills', 5);
  return (
    <>
      <Background tint="#1a0d10" dim={0.25} />
      <AbsoluteFill style={{ transform: useShake(con, 30, 16) }}>
        <ConquerorBolts x={540} y={960} size={820} t={useRamp(con - 2, con + 10, 0, 1, easeOutCubic)} />
      </AbsoluteFill>
      <Tag top={1500} delay={con} color={MANGA_SPOT}>CONQUEROR'S HAKI</Tag>
      <SfxText x={540} y={560} delay={wills} size={120} rotate={-4} color={MANGA_SPOT} outline={INK}>OVERPOWERED!</SfxText>
      <Flash at={con} strength={0.5} color={MANGA_SPOT} />
      <Sfx at={con} src="boom" volume={0.65} />
      <Sfx at={wills} src="boom" volume={0.45} />
    </>
  );
};

const KnockOut: React.FC = () => {
  const cue = useCue();
  const luffy = cue.word('Luffy', 6);
  const fifty = cue.word('fifty', 6);
  const once = cue.word('once', 6, 1);
  const enemies = cue.word('enemies', 6);
  const n = Math.round(useRamp(fifty, enemies, 0, 50000) / 1000) * 1000;
  return (
    <>
      <Background tint="#141018" dim={0.2} />
      <ConquerorBolts x={540} y={740} size={900} t={useRamp(luffy, fifty)} />
      <Luffy x={540} y={740} size={620} grin={false} scale={useRamp(0, 10, 0, 1, easeOutCubic)} />
      <Crowd y={1190} rows={5} cols={12} size={72} ko={useRamp(fifty, enemies)} />
      <Counter label="KNOCKED OUT" value={n.toLocaleString('en-US')} delay={fifty - 4} top={1660} width={600} />
      <Flash at={fifty} strength={0.4} color={MANGA_SPOT} />
      <Sfx at={fifty} src="boom" volume={0.6} />
      <Sfx at={once} src="boom" volume={0.5} />
    </>
  );
};

const Choose: React.FC = () => {
  const cue = useCue();
  const awaken = cue.word('awaken', 7);
  const choose = cue.word('choose', 7);
  const pop = (d: number) => useRamp(awaken + d, awaken + d + 8, 0, 1, easeOutCubic);
  return (
    <>
      <Background tint="#101422" dim={0.15} />
      <ObservationEye x={200} y={900} size={200} t={pop(0)} />
      <HakiFist x={540} y={900} size={210} scale={pop(4)} />
      <ConquerorBolts x={880} y={900} size={320} t={pop(8)} />
      <Tag top={1120} x={200} size={32} delay={awaken}>OBSERVATION</Tag>
      <Tag top={1120} x={540} size={32} delay={awaken + 4}>ARMAMENT</Tag>
      <Tag top={1120} x={880} size={32} delay={awaken + 8} color={MANGA_SPOT}>CONQUEROR'S</Tag>
      <Luffy x={540} y={1540} size={560} />
      <SfxText x={540} y={560} delay={choose} size={120} rotate={-4} color={MANGA_SPOT} outline={INK}>CHOOSE ONE!</SfxText>
      <Sfx at={choose} src="boom" volume={0.5} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#141018" />
    <ConquerorBolts x={540} y={1100} size={900} />
    <Luffy x={540} y={1100} size={720} />
    <Title top={420} delay={2}>ONE PIECE, EXPLAINED</Title>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: Kinds },
    { line: 2, component: Observation },
    { line: 3, component: Future },
    { line: 4, component: Armament },
    { line: 5, component: Conqueror },
    { line: 6, component: KnockOut },
    { line: 7, component: Choose },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'millions', line: 0, boost: 1.4 },
    { word: 'Haki', line: 1 },
    { word: 'future', line: 3, boost: 1.4 },
    { word: "Conqueror's", line: 5, boost: 1.6 },
    { word: 'fifty', line: 6, boost: 1.5 },
  ],
});
