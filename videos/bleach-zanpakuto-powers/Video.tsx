import React from 'react';
import {
  AbsoluteFill, Aizen, Aura, Background, Byakuya, Counter, EmptySilhouette, FiveSenses, Fireball, Flash, GiantBlades, INK, Ichigo, IllusionWarp,
  ImpactStar, MANGA_SPOT, PetalStorm, PopSymbol, Sfx, SfxText, SpeedLines, Tag, TensaZangetsu, Title, TrainingClock, Yamamoto, Zanpakuto,
  defineVideo, easeOutCubic, useCue, useCurrentFrame, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Bleach: Zanpakutō Powers. Shikai = the first release (the sword changes shape), Bankai = the second and final one.
// Each scene starts when its script line (0-based) is spoken.

/** 0: In Bleach, every Soul Reaper's sword is alive. */
const Hook: React.FC = () => {
  const cue = useCue();
  const alive = cue.word('alive', 0);
  return (
    <>
      <Background tint="#101018" dim={0.2} />
      <AbsoluteFill style={{ transform: useShake(alive, 14, 10) }}>
        <Zanpakuto x={540} y={1020} size={1100} angle={-90} alive={useRamp(alive - 6, alive + 4)} />
      </AbsoluteFill>
      <Title top={560} delay={cue.word('Bleach', 0) - 2} size={140}>
        <span style={{ color: MANGA_SPOT }}>BLEACH</span>
      </Title>
      <SfxText x={540} y={1620} delay={alive} size={130} rotate={-4} color={MANGA_SPOT} outline={INK}>IT'S ALIVE!</SfxText>
      <Flash at={alive} strength={0.35} color={MANGA_SPOT} />
      <Sfx at={alive} src="boom" volume={0.55} />
    </>
  );
};

/** 1: It's called a Zanpakutō, and it reflects its owner's soul. */
const Soul: React.FC = () => {
  const cue = useCue();
  const zan = cue.word('Zanpakutō', 1);
  const soul = cue.word('soul', 1);
  return (
    <>
      <Background tint="#121620" dim={0.15} />
      <EmptySilhouette x={330} y={1060} size={760} fade={useRamp(0, 10)} />
      <Aura x={330} y={950} rx={48} ry={48} power={useRamp(soul - 4, soul + 6)} color={MANGA_SPOT} />
      <Zanpakuto x={760} y={1060} size={900} angle={-80} alive={useRamp(soul - 2, soul + 8) * 0.8} />
      <Tag top={600} delay={zan} color={MANGA_SPOT} size={64}>ZANPAKUTŌ</Tag>
      <Tag top={1640} delay={soul}>IT REFLECTS YOUR SOUL</Tag>
      <Sfx at={zan} src="whoosh" volume={0.5} />
      <Sfx at={soul} src="boom" volume={0.4} />
    </>
  );
};

/** 2: Call out its spirit's true name, and the sword changes shape. That's Shikai, the first release. */
const Shikai: React.FC = () => {
  const cue = useCue();
  const name = cue.word('name', 2);
  const shape = cue.word('shape', 2);
  const shikai = cue.word('Shikai', 2);
  const release = cue.word('release', 2);
  return (
    <>
      <Background tint="#141018" dim={0.2} />
      <EmptySilhouette x={540} y={900} size={900} fade={useRamp(0, 12) * 0.4} />
      <PopSymbol x={780} y={760} delay={name}>!</PopSymbol>
      <AbsoluteFill style={{ transform: useShake(shape, 18, 10) }}>
        <Zanpakuto
          x={470} y={1180} size={820} angle={-14}
          alive={useRamp(name - 4, name + 6)}
          form={useRamp(shape - 4, shape + 6, 0, 1, easeOutCubic)}
          release={useRamp(shikai, shikai + 6) * 0.6}
        />
      </AbsoluteFill>
      <Tag top={1460} delay={name}>CALL OUT ITS NAME</Tag>
      <Tag top={1560} delay={release} color={MANGA_SPOT}>1ST RELEASE</Tag>
      <SfxText x={540} y={650} delay={shikai} size={150} rotate={-5} color={MANGA_SPOT} outline={INK}>SHIKAI!</SfxText>
      <Flash at={shape} strength={0.4} />
      <Sfx at={name} src="whoosh" volume={0.45} />
      <Sfx at={shape} src="boom" volume={0.6} />
    </>
  );
};

/** 3: Scatter, Senbonzakura! Byakuya Kuchiki's blade breaks into thousands of tiny blades, like cherry blossoms. */
const Senbonzakura: React.FC = () => {
  const cue = useCue();
  const scatter = cue.word('Scatter', 3);
  const senbon = cue.word('Senbonzakura', 3);
  const byakuya = cue.word('Byakuya', 3);
  const blades = cue.word('blades', 3);
  return (
    <>
      <Background tint="#1a0f16" dim={0.2} />
      <Byakuya x={540} y={980} size={820} scale={useRamp(0, 10, 0, 1, easeOutCubic)} />
      <Zanpakuto x={540} y={1360} size={760} angle={-8} release={useRamp(senbon - 2, senbon + 4)} />
      <PetalStorm t={useRamp(senbon, blades + 20, 0, 1, easeOutCubic)} cx={540} cy={1100} />
      <SfxText x={540} y={660} delay={scatter} size={140} rotate={-4} color={MANGA_SPOT} outline={INK}>SCATTER!</SfxText>
      <Tag top={1560} delay={byakuya}>BYAKUYA KUCHIKI</Tag>
      <Tag top={1660} delay={senbon} color={MANGA_SPOT} size={40}>SHIKAI: SENBONZAKURA</Tag>
      <Flash at={senbon} strength={0.35} color={MANGA_SPOT} />
      <Sfx at={scatter} src="whoosh" volume={0.5} />
      <Sfx at={senbon} src="boom" volume={0.55} />
    </>
  );
};

/** 4: But Shikai is only the first level. */
const FirstLevel: React.FC = () => {
  const cue = useCue();
  const shikai = cue.word('Shikai', 4);
  const level = cue.word('level', 4);
  return (
    <>
      <Background tint="#101014" dim={0.35} />
      <SpeedLines cx={540} cy={1000} inner={320} opacity={useRamp(level - 6, level + 6)} />
      <Zanpakuto x={540} y={1000} size={780} angle={-90} form={1} alive={useRamp(level - 4, level + 6)} />
      <Tag top={640} delay={level} size={44}>LEVEL 2: ???</Tag>
      <Tag top={1470} delay={shikai} color={MANGA_SPOT} size={44}>LEVEL 1: SHIKAI</Tag>
      <SfxText x={540} y={1640} delay={level} size={110} rotate={-3} color={MANGA_SPOT} outline={INK}>ONLY LEVEL ONE</SfxText>
      <Sfx at={level} src="whoosh" volume={0.5} />
    </>
  );
};

/** 5: Bankai is the second and final release. The sword transforms again, and its power can grow five to ten times. */
const Bankai: React.FC = () => {
  const cue = useCue();
  const bankai = cue.word('Bankai', 5);
  const second = cue.word('second', 5);
  const again = cue.word('again', 5);
  const five = cue.word('five', 5);
  const times = cue.word('times', 5);
  const mult = Math.round(useRamp(five, times + 4, 5, 10));
  return (
    <>
      <Background tint="#1a0d10" dim={0.25} />
      <ImpactStar x={540} y={960} at={bankai} size={980} color={MANGA_SPOT} />
      <AbsoluteFill style={{ transform: `${useShake(bankai, 30, 16)} ${useShake(again, 22, 12)}` }}>
        <Aura x={540} y={960} rx={240} ry={480} power={useRamp(bankai - 2, bankai + 8)} color={INK} />
        <Zanpakuto x={540} y={960} size={useRamp(again - 2, again + 8, 820, 1080, easeOutCubic)} angle={-90} form={1} alive={1} release={useRamp(again, again + 6)} />
      </AbsoluteFill>
      <SfxText x={540} y={680} delay={bankai} size={190} rotate={-5} color={MANGA_SPOT} outline={INK}>BANKAI!</SfxText>
      <Tag top={1440} delay={second} color={MANGA_SPOT}>2ND & FINAL RELEASE</Tag>
      <Counter label="POWER" value={`×${mult}`} delay={five - 4} top={1540} width={520} />
      <Flash at={bankai} strength={0.55} color={MANGA_SPOT} />
      <Flash at={again} strength={0.35} />
      <Sfx at={bankai} src="boom" volume={0.7} />
      <Sfx at={again} src="boom" volume={0.5} />
      <Sfx at={five} src="whoosh" volume={0.4} />
    </>
  );
};

/** 6: Byakuya Kuchiki's Bankai, Senbonzakura Kageyoshi, raises two rows of giant blades, then scatters them into countless petals. */
const Kageyoshi: React.FC = () => {
  const cue = useCue();
  const kage = cue.word('Kageyoshi', 6);
  const rows = cue.word('rows', 6);
  const giant = cue.word('blades', 6);
  const scatters = cue.word('scatters', 6);
  const petals = cue.word('petals', 6);
  return (
    <>
      <Background tint="#1a0f16" dim={0.3} />
      <GiantBlades rise={useRamp(rows - 4, giant + 6, 0, 1, easeOutCubic)} scatter={useRamp(scatters, petals + 4)} ground={1560} />
      <Byakuya x={540} y={1020} size={640} scale={useRamp(0, 10, 0, 1, easeOutCubic)} glare={1} />
      <PetalStorm t={useRamp(scatters, petals + 24, 0, 1, easeOutCubic)} cx={540} cy={1060} count={340} spread={900} />
      <Tag top={600} delay={cue.word('Bankai', 6)} size={40}>BYAKUYA KUCHIKI'S BANKAI</Tag>
      <Tag top={1600} delay={kage} color={MANGA_SPOT} size={40}>SENBONZAKURA KAGEYOSHI</Tag>
      <SfxText x={540} y={760} delay={scatters} size={120} rotate={-4} color={MANGA_SPOT} outline={INK}>COUNTLESS BLADES!</SfxText>
      <Flash at={giant} strength={0.3} />
      <Sfx at={rows} src="whoosh" volume={0.5} />
      <Sfx at={giant} src="boom" volume={0.55} />
      <Sfx at={scatters} src="whoosh" volume={0.55} />
    </>
  );
};

/** 7: Bankai usually takes over ten years to master. Ichigo Kurosaki did it in three days, with training that could have killed him. */
const ThreeDays: React.FC = () => {
  const cue = useCue();
  const years = cue.word('years', 7);
  const ichigo = cue.word('Ichigo', 7);
  const days = cue.word('days', 7);
  const killed = cue.word('killed', 7);
  const frame = useCurrentFrame();
  return (
    <>
      <Background tint="#121212" dim={0.2} />
      <TrainingClock x={170} y={1260} r={110} speed={frame >= days ? 12 : 2} />
      <TensaZangetsu x={900} y={1080} size={820} angle={-100} />
      <AbsoluteFill style={{ transform: useShake(killed, 20, 12) }}>
        <Ichigo x={560} y={1000} size={800} scale={useRamp(ichigo - 8, ichigo + 2, 0, 1, easeOutCubic)} shout={frame >= killed} />
      </AbsoluteFill>
      <Tag top={1440} delay={ichigo}>ICHIGO KUROSAKI</Tag>
      <Counter label="BANKAI IN" value={frame >= days ? '3 DAYS' : '10+ YEARS'} delay={years - 4} top={1540} width={520} />
      <SfxText x={540} y={650} delay={killed} size={92} rotate={-4} color={MANGA_SPOT} outline={INK}>IT COULD KILL HIM!</SfxText>
      <Flash at={killed} strength={0.45} color={MANGA_SPOT} />
      <Sfx at={years} src="whoosh" volume={0.4} />
      <Sfx at={days} src="boom" volume={0.55} />
      <Sfx at={killed} src="boom" volume={0.6} />
    </>
  );
};

/** 8: Genryūsai Shigekuni Yamamoto's Bankai, Zanka no Tachi, wraps him in fifteen million degrees of heat. */
const Yama: React.FC = () => {
  const cue = useCue();
  const gen = cue.word('Genryūsai', 8);
  const zanka = cue.word('Zanka', 8);
  const fifteen = cue.word('fifteen', 8);
  const heat = cue.word('heat', 8);
  const deg = Math.round(useRamp(fifteen, heat, 1, 15));
  return (
    <>
      <Background tint="#1a0f0d" dim={0.25} />
      <AbsoluteFill style={{ transform: useShake(fifteen, 26, 20) }}>
        <Fireball x={540} y={980} r={500} t={useRamp(zanka - 6, fifteen + 6, 0, 1, easeOutCubic)} />
        <Yamamoto x={540} y={980} size={820} scale={useRamp(0, 10, 0, 1, easeOutCubic)} open={useRamp(fifteen, fifteen + 1) >= 1} />
      </AbsoluteFill>
      <Tag top={600} delay={gen} size={40}>GENRYŪSAI SHIGEKUNI YAMAMOTO</Tag>
      <Tag top={1500} delay={zanka} color={MANGA_SPOT}>BANKAI: ZANKA NO TACHI</Tag>
      <Counter label="HEAT" value={`${deg} MILLION °`} delay={fifteen - 4} top={1600} width={640} />
      <Flash at={fifteen} strength={0.5} color={MANGA_SPOT} />
      <Sfx at={zanka} src="whoosh" volume={0.5} />
      <Sfx at={fifteen} src="boom" volume={0.7} />
    </>
  );
};

/** 9: And Sōsuke Aizen's Shikai alone is terrifying. Kyōka Suigetsu controls all five senses of anyone who sees its release. */
const Kyoka: React.FC = () => {
  const cue = useCue();
  const aizen = cue.word("Aizen's", 9);
  const shikai = cue.word('Shikai', 9);
  const kyoka = cue.word('Kyōka', 9);
  const five = cue.word('five', 9);
  const release = cue.word('release', 9);
  return (
    <>
      <Background tint="#140f1a" dim={0.3} />
      <IllusionWarp power={useRamp(kyoka, kyoka + 12) * 0.8} cx={540} cy={960} />
      <Aizen x={540} y={990} size={720} scale={useRamp(0, 10, 0, 1, easeOutCubic)} smile={useRamp(release - 6, release + 4, 0.4, 1)} />
      <Tag top={600} delay={aizen}>SŌSUKE AIZEN</Tag>
      <Tag top={700} delay={shikai} color={MANGA_SPOT} size={36}>JUST HIS SHIKAI</Tag>
      <Tag top={1390} delay={kyoka} color={MANGA_SPOT}>KYŌKA SUIGETSU</Tag>
      <FiveSenses y={1560} t={useRamp(five, five + 14)} taken={useRamp(release - 2, release + 14)} />
      <SfxText x={540} y={1735} delay={release} size={100} rotate={-4} color={MANGA_SPOT} outline={INK}>TOTAL HYPNOSIS</SfxText>
      <Sfx at={kyoka} src="whoosh" volume={0.5} />
      <Sfx at={release} src="boom" volume={0.55} />
    </>
  );
};

/** 10: If your soul became a sword, what would its Bankai be? */
const YourSword: React.FC = () => {
  const cue = useCue();
  const sword = cue.word('sword', 10);
  const bankai = cue.word('Bankai', 10);
  const be = cue.word('be', 10);
  return (
    <>
      <Background tint="#101422" dim={0.15} />
      <EmptySilhouette x={360} y={1060} size={780} />
      <Zanpakuto x={720} y={1060} size={860} angle={-75} alive={useRamp(sword - 4, sword + 6)} form={useRamp(bankai - 2, bankai + 8)} />
      <PopSymbol x={360} y={720} delay={be} color={MANGA_SPOT}>?</PopSymbol>
      <SfxText x={540} y={650} delay={be} size={130} rotate={-4} color={MANGA_SPOT} outline={INK}>WHAT'S YOURS?</SfxText>
      <Sfx at={sword} src="whoosh" volume={0.45} />
      <Sfx at={be} src="boom" volume={0.5} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#141018" />
    <Ichigo x={540} y={1100} size={760} />
    <Title top={420} delay={2}>BLEACH, EXPLAINED</Title>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: Soul },
    { line: 2, component: Shikai },
    { line: 3, component: Senbonzakura },
    { line: 4, component: FirstLevel },
    { line: 5, component: Bankai },
    { line: 6, component: Kageyoshi },
    { line: 7, component: ThreeDays },
    { line: 8, component: Yama },
    { line: 9, component: Kyoka },
    { line: 10, component: YourSword },
    { outro: 2.2, component: Outro },
  ],
  // the music dips and swells on these words (Senbonzakura dramatic, Bankai biggest, a sudden drop before Kyōka Suigetsu)
  musicHits: [
    { word: 'Senbonzakura', line: 3, boost: 1.4 },
    { word: 'Bankai', line: 5, boost: 1.7 },
    { word: 'blades', line: 6, boost: 1.4 },
    { word: 'fifteen', line: 8, boost: 1.5 },
    { word: 'Kyōka', line: 9, boost: 1.3 },
  ],
});
