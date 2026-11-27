import React from 'react';
import {
  AbsoluteFill, ActionLines, Background, DevilFruit, Flash, GearBadge, GearFourthForm, GearSteam, HakiFist, INK, ImpactStar, Luffy,
  MANGA_SPOT, PAPER, PopSymbol, Sfx, SfxText, SpeedLines, Tag, Title, defineVideo, easeOutCubic, useCue, useCurrentFrame, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// One Piece: Luffy's Gears, an overview of Gear Second to Gear Fifth. Each scene starts when its script line (0-based) is spoken.

/** 0: What happens when a rubber man pushes his powers beyond their limits? */
const Hook: React.FC = () => {
  const cue = useCue();
  const rubber = cue.word('rubber', 0);
  const limits = cue.word('limits', 0);
  return (
    <>
      <Background tint="#141018" dim={0.2} />
      <ActionLines angle={0} opacity={useRamp(limits - 4, limits + 4) * 0.5} />
      <AbsoluteFill style={{ transform: useShake(limits, 22, 12) }}>
        <Luffy x={720} y={1080} size={760} stretch={useRamp(rubber, limits + 4, 0, 0.75, easeOutCubic)} grin={false} />
      </AbsoluteFill>
      <SfxText x={540} y={680} delay={limits} size={140} rotate={-4} color={MANGA_SPOT} outline={INK}>BEYOND LIMITS?</SfxText>
      <Flash at={limits} strength={0.35} color={MANGA_SPOT} />
      <Sfx at={rubber} src="whoosh" volume={0.5} />
      <Sfx at={limits} src="boom" volume={0.6} />
    </>
  );
};

/** 1: In One Piece, Monkey D. Luffy created four incredible transformations called Gears. */
const FourGears: React.FC = () => {
  const cue = useCue();
  const luffy = cue.word('Luffy', 1);
  const four = cue.word('four', 1);
  const gears = cue.word('Gears', 1);
  const pop = (d: number) => useRamp(four + d, four + d + 8, 0, 1, easeOutCubic);
  return (
    <>
      <Background tint="#121620" dim={0.15} />
      <Luffy x={540} y={980} size={640} scale={useRamp(0, 10, 0, 1, easeOutCubic)} />
      <Tag top={1360} delay={luffy}>MONKEY D. LUFFY</Tag>
      {[2, 3, 4, 5].map((n, i) => (
        <GearBadge key={n} n={n} x={180 + i * 240} y={1580} size={190} t={pop(i * 5)} lit={n === 5} />
      ))}
      <SfxText x={540} y={660} delay={gears} size={150} rotate={-4} color={MANGA_SPOT} outline={INK}>GEARS!</SfxText>
      <Sfx at={four} src="whoosh" volume={0.45} />
      <Sfx at={gears} src="boom" volume={0.55} />
    </>
  );
};

/** 2: Gear Second speeds up his blood flow, giving him incredible speed and strength. */
const Second: React.FC = () => {
  const cue = useCue();
  const second = cue.word('Second', 2);
  const blood = cue.word('blood', 2);
  const speed = cue.word('speed', 2);
  const strength = cue.word('strength', 2);
  return (
    <>
      <Background tint="#1a0f10" dim={0.2} />
      <SpeedLines cx={540} cy={1020} inner={380} opacity={useRamp(speed - 4, speed + 4)} />
      <GearSteam x={540} y={1000} w={560} h={760} t={useRamp(second - 2, blood + 6)} />
      <AbsoluteFill style={{ transform: useShake(strength, 18, 10) }}>
        <Luffy x={540} y={1040} size={720} grin={false} />
      </AbsoluteFill>
      <GearBadge n={2} x={170} y={620} size={170} t={useRamp(second - 4, second + 6)} lit />
      <SfxText x={600} y={660} delay={second} size={130} rotate={-4} color={MANGA_SPOT} outline={INK}>GEAR SECOND!</SfxText>
      <Tag top={1460} delay={blood}>BLOOD PUMPS FASTER</Tag>
      <Tag top={1560} delay={speed} x={330} color={MANGA_SPOT}>SPEED</Tag>
      <Tag top={1560} delay={strength} x={750} color={MANGA_SPOT}>STRENGTH</Tag>
      <Sfx at={second} src="whoosh" volume={0.55} />
      <Sfx at={speed} src="whoosh" volume={0.45} />
      <Sfx at={strength} src="boom" volume={0.5} />
    </>
  );
};

/** 3: Gear Third inflates his bones, creating gigantic fists capable of devastating attacks. */
const Third: React.FC = () => {
  const cue = useCue();
  const third = cue.word('Third', 3);
  const bones = cue.word('bones', 3);
  const fists = cue.word('fists', 3);
  const attacks = cue.word('attacks', 3);
  return (
    <>
      <Background tint="#141018" dim={0.2} />
      <ImpactStar x={600} y={1000} at={attacks} size={1000} color={MANGA_SPOT} />
      <Luffy x={230} y={1300} size={460} grin={false} />
      <AbsoluteFill style={{ transform: useShake(attacks, 30, 14) }}>
        <HakiFist x={640} y={1000} size={useRamp(bones - 2, fists + 6, 180, 760, easeOutCubic)} hard={0} />
      </AbsoluteFill>
      <GearBadge n={3} x={170} y={620} size={170} t={useRamp(third - 4, third + 6)} lit />
      <SfxText x={600} y={660} delay={third} size={130} rotate={-4} color={MANGA_SPOT} outline={INK}>GEAR THIRD!</SfxText>
      <Tag top={1600} delay={bones}>BONES INFLATED</Tag>
      <Tag top={1700} delay={fists} color={MANGA_SPOT}>GIGANTIC FISTS</Tag>
      <Flash at={attacks} strength={0.45} color={MANGA_SPOT} />
      <Sfx at={bones} src="whoosh" volume={0.5} />
      <Sfx at={attacks} src="boom" volume={0.7} />
    </>
  );
};

/** 4: Gear Fourth combines muscle inflation with Haki, unlocking three forms: Boundman, Tankman, and Snakeman. */
const Fourth: React.FC = () => {
  const cue = useCue();
  const fourth = cue.word('Fourth', 4);
  const haki = cue.word('Haki', 4);
  const bound = cue.word('Boundman', 4);
  const tank = cue.word('Tankman', 4);
  const snake = cue.word('Snakeman', 4);
  return (
    <>
      <Background tint="#121212" dim={0.25} />
      <HakiFist x={540} y={1000} size={420} hard={useRamp(haki - 4, haki + 4)} scale={1 - useRamp(bound - 6, bound, 0, 1)} />
      <GearFourthForm kind="boundman" x={200} y={1140} size={340} t={useRamp(bound - 2, bound + 8, 0, 1, easeOutCubic)} />
      <GearFourthForm kind="tankman" x={540} y={1140} size={340} t={useRamp(tank - 2, tank + 8, 0, 1, easeOutCubic)} />
      <GearFourthForm kind="snakeman" x={880} y={1140} size={340} t={useRamp(snake - 2, snake + 8, 0, 1, easeOutCubic)} />
      <GearBadge n={4} x={170} y={620} size={170} t={useRamp(fourth - 4, fourth + 6)} lit />
      <SfxText x={600} y={660} delay={fourth} size={130} rotate={-4} color={MANGA_SPOT} outline={INK}>GEAR FOURTH!</SfxText>
      <Tag top={1560} delay={haki}>MUSCLE + HAKI</Tag>
      <Tag top={1660} delay={bound} color={MANGA_SPOT}>THREE FORMS</Tag>
      <Sfx at={haki} src="boom" volume={0.5} />
      <Sfx at={bound} src="boom" volume={0.45} />
      <Sfx at={tank} src="boom" volume={0.45} />
      <Sfx at={snake} src="boom" volume={0.45} />
    </>
  );
};

/** 5: But his greatest transformation is Gear Fifth. */
const Fifth: React.FC = () => {
  const cue = useCue();
  const greatest = cue.word('greatest', 5);
  const change = cue.word('transformation', 5); // he turns into Gear Fifth here, so the reveal stays on screen
  const fifth = cue.word('Fifth', 5);
  const frame = useCurrentFrame();
  return (
    <>
      <Background tint="#101014" dim={0.35} />
      <SpeedLines cx={540} cy={1000} inner={300} opacity={useRamp(greatest, change)} />
      <ImpactStar x={540} y={1000} at={change} size={1100} color={PAPER} />
      <AbsoluteFill style={{ transform: `${useShake(change, 30, 16)} ${useShake(fifth, 18, 10)}` }}>
        <Luffy x={540} y={1040} size={820} nika={frame >= change} grin scale={useRamp(0, 10, 0, 1, easeOutCubic)} />
      </AbsoluteFill>
      <GearBadge n={5} x={170} y={620} size={170} t={useRamp(fifth - 4, fifth + 6)} lit />
      <SfxText x={600} y={660} delay={fifth} size={150} rotate={-5} color={MANGA_SPOT} outline={INK}>GEAR FIFTH!</SfxText>
      <Flash at={change} strength={0.8} />
      <Sfx at={greatest} src="whoosh" volume={0.5} />
      <Sfx at={change} src="boom" volume={0.75} />
      <Sfx at={fifth} src="boom" volume={0.5} />
    </>
  );
};

/** 6: His Devil Fruit awakens, revealing its true identity: the Hito Hito no Mi, Model: Nika, the Human-Human Fruit. */
const Nika: React.FC = () => {
  const cue = useCue();
  const awakens = cue.word('awakens', 6);
  const hito = cue.word('Hito', 6);
  const nika = cue.word('Nika', 6);
  const fruit = cue.word('Fruit', 6, 1); // the second "Fruit" ("the Human-Human Fruit"), not "Devil Fruit"
  return (
    <>
      <Background tint="#121620" dim={0.2} />
      <DevilFruit x={540} y={960} size={460} glow={useRamp(awakens - 4, awakens + 8)} scale={1 - useRamp(nika - 4, nika + 2)} />
      <Luffy x={540} y={1000} size={760} nika scale={useRamp(nika - 2, nika + 8, 0, 1, easeOutCubic)} />
      <SfxText x={540} y={660} delay={awakens} size={130} rotate={-4} color={MANGA_SPOT} outline={INK}>AWAKENED!</SfxText>
      <Tag top={1400} delay={hito}>HITO HITO NO MI</Tag>
      <Tag top={1500} delay={nika} color={MANGA_SPOT} size={56}>MODEL: NIKA</Tag>
      <Tag top={1620} delay={fruit}>THE HUMAN-HUMAN FRUIT</Tag>
      <Flash at={nika} strength={0.6} />
      <Sfx at={awakens} src="whoosh" volume={0.55} />
      <Sfx at={nika} src="boom" volume={0.65} />
    </>
  );
};

/** 7: Now, Monkey D. Luffy can fight with incredible freedom, turning battles into something straight out of a cartoon. */
const Cartoon: React.FC = () => {
  const cue = useCue();
  const freedom = cue.word('freedom', 7);
  const cartoon = cue.word('cartoon', 7);
  const frame = useCurrentFrame();
  const bounce = frame >= cartoon ? Math.abs(Math.sin((frame - cartoon) / 4)) * 60 : 0;
  return (
    <>
      <Background tint="#141018" dim={0.15} />
      <ActionLines angle={-20} opacity={useRamp(freedom - 4, freedom + 6) * 0.45} />
      <AbsoluteFill style={{ transform: `translateY(${-bounce}px)` }}>
        <Luffy x={700} y={1040} size={760} nika stretch={useRamp(freedom - 6, cartoon, 0, 0.7, easeOutCubic)} />
      </AbsoluteFill>
      <Tag top={1460} delay={freedom} color={MANGA_SPOT}>TOTAL FREEDOM</Tag>
      <SfxText x={540} y={680} delay={cartoon} size={160} rotate={-6} color={MANGA_SPOT} outline={INK}>BOING!</SfxText>
      <Sfx at={freedom} src="whoosh" volume={0.5} />
      <Sfx at={cartoon} src="boom" volume={0.55} />
    </>
  );
};

/** 8: Four Gears. Four different ways to fight. */
const FourWays: React.FC = () => {
  const cue = useCue();
  const gears = cue.word('Gears', 8);
  const fight = cue.word('fight', 8);
  const pop = (d: number) => useRamp(gears - 6 + d, gears + 2 + d, 0, 1, easeOutCubic);
  return (
    <>
      <Background tint="#101422" dim={0.15} />
      {[2, 3, 4, 5].map((n, i) => (
        <GearBadge key={n} n={n} x={i % 2 ? 760 : 320} y={i < 2 ? 950 : 1330} size={300} t={pop(i * 4)} lit={n === 5} />
      ))}
      <SfxText x={540} y={1660} delay={fight} size={120} rotate={-4} color={MANGA_SPOT} outline={INK}>4 WAYS TO FIGHT</SfxText>
      <Sfx at={gears} src="whoosh" volume={0.5} />
      <Sfx at={fight} src="boom" volume={0.55} />
    </>
  );
};

/** 9: But which Gear is the strongest? */
const Strongest: React.FC = () => {
  const cue = useCue();
  const which = cue.word('which', 9);
  const strongest = cue.word('strongest', 9);
  return (
    <>
      <Background tint="#141018" dim={0.2} />
      <Luffy x={540} y={1100} size={700} nika />
      {[[200, 820], [880, 820], [200, 1420], [880, 1420]].map(([x, y], i) => (
        <GearBadge key={i} n={i + 2} x={x} y={y} size={190} t={useRamp(which + i * 3, which + i * 3 + 8)} lit={i === 3} />
      ))}
      <PopSymbol x={540} y={780} delay={strongest} color={MANGA_SPOT}>?</PopSymbol>
      <SfxText x={540} y={660} delay={strongest} size={130} rotate={-4} color={MANGA_SPOT} outline={INK}>THE STRONGEST?</SfxText>
      <Sfx at={strongest} src="boom" volume={0.55} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#141018" />
    <Luffy x={540} y={1100} size={720} nika />
    <Title top={420} delay={2}>ONE PIECE, EXPLAINED</Title>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: FourGears },
    { line: 2, component: Second },
    { line: 3, component: Third },
    { line: 4, component: Fourth },
    { line: 5, component: Fifth },
    { line: 6, component: Nika },
    { line: 7, component: Cartoon },
    { line: 8, component: FourWays },
    { line: 9, component: Strongest },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'Second', line: 2, boost: 1.3 },
    { word: 'attacks', line: 3, boost: 1.4 },
    { word: 'transformation', line: 5, boost: 1.7 },
    { word: 'Nika', line: 6, boost: 1.4 },
    { word: 'cartoon', line: 7, boost: 1.3 },
  ],
});
