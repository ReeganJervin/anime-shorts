import React from 'react';
import {
  AbsoluteFill, Aura, Background, CrescentMoon, Crowd, EnemySilhouette, Escanor, Fireball, Flash, INK, ImpactStar, MANGA_SPOT, Meter, PAPER,
  RhittaAxe, Sfx, SfxText, SpeedLines, SunSymbol, Tag, Title, defineVideo, easeOutCubic, useCue, useCurrentFrame, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// The Seven Deadly Sins: Escanor, a character introduction. "At noon, even the gods should fear the Lion Sin of Pride."
// Quiet night opening -> the sun rises -> power climbs with the sun -> Rhitta, Cruel Sun -> high noon -> The One.
// Each scene starts when its script line (0-based) is spoken.

/** 0: At night, he's a weak and timid man. */
const Night: React.FC = () => {
  const cue = useCue();
  const weak = cue.word('weak', 0);
  const timid = cue.word('timid', 0);
  return (
    <>
      <Background tint="#0c0c14" dim={0.55} />
      <CrescentMoon x={820} y={640} r={90} />
      <Escanor x={540} y={1150} size={900} day={0} sweat scale={useRamp(0, 14, 0, 1, easeOutCubic)} />
      <Tag top={1560} delay={weak}>WEAK</Tag>
      <Tag top={1660} delay={timid}>TIMID</Tag>
    </>
  );
};

/** 1: But when the sun rises, a monster awakens. */
const Sunrise: React.FC = () => {
  const cue = useCue();
  const sun = cue.word('sun', 1);
  const awakens = cue.word('awakens', 1);
  const rise = useRamp(sun - 4, awakens, 0, 1, easeOutCubic);
  return (
    <>
      <Background tint="#1a120c" dim={0.55 - 0.45 * rise} />
      <SunSymbol x={540} y={1700 - 1000 * rise} r={150} t={useRamp(sun - 6, sun + 4)} />
      <AbsoluteFill style={{ transform: useShake(awakens, 26, 16) }}>
        <Escanor x={540} y={1160} size={720} day={useRamp(awakens - 6, awakens + 6)} />
      </AbsoluteFill>
      <SfxText x={540} y={1640} delay={awakens} size={100} rotate={-4} color={MANGA_SPOT} outline={INK}>A MONSTER AWAKENS</SfxText>
      <Flash at={awakens} strength={0.5} />
      <Sfx at={sun} src="whoosh" volume={0.5} />
      <Sfx at={awakens} src="boom" volume={0.7} />
    </>
  );
};

/** 2: This is Escanor, the Lion Sin of Pride from The Seven Deadly Sins. */
const Intro: React.FC = () => {
  const cue = useCue();
  const esc = cue.word('Escanor', 2);
  const pride = cue.word('Pride', 2);
  return (
    <>
      <Background tint="#1a120c" dim={0.1} />
      <SunSymbol x={540} y={880} r={260} />
      <Escanor x={540} y={1110} size={860} day={1} scale={useRamp(esc - 6, esc + 4, 0.6, 1, easeOutCubic)} />
      <Title top={600} delay={esc - 2} size={150}>
        <span style={{ color: MANGA_SPOT }}>ESCANOR</span>
      </Title>
      <Tag top={1600} delay={pride} color={MANGA_SPOT}>THE LION SIN OF PRIDE</Tag>
      <Sfx at={esc} src="boom" volume={0.55} />
    </>
  );
};

/** 3: His power is called Sunshine. The higher the sun climbs, the stronger he becomes. */
const Sunshine: React.FC = () => {
  const cue = useCue();
  const sunshine = cue.word('Sunshine', 3);
  const climbs = cue.word('climbs', 3);
  const becomes = cue.word('becomes', 3);
  const climb = useRamp(climbs - 8, becomes + 6, 0, 1, easeOutCubic);
  return (
    <>
      <Background tint="#1a120c" dim={0.3 - 0.25 * climb} />
      <SunSymbol x={540} y={1300 - 620 * climb} r={110 + 60 * climb} />
      <Escanor x={540} y={1240} size={560 + 240 * climb} day={1} />
      <SfxText x={540} y={680} delay={sunshine} size={140} rotate={-4} color={MANGA_SPOT} outline={INK}>SUNSHINE</SfxText>
      <Meter label="POWER" value={0.25 + 0.75 * climb} delay={climbs - 4} top={1560} width={760} />
      <Sfx at={sunshine} src="whoosh" volume={0.5} />
      <Sfx at={becomes} src="boom" volume={0.5} />
    </>
  );
};

/** 4: His body grows, his confidence explodes, and even the strongest begin to fear him. */
const Fear: React.FC = () => {
  const cue = useCue();
  const grows = cue.word('grows', 4);
  const explodes = cue.word('explodes', 4);
  const fear = cue.word('fear', 4);
  const frame = useCurrentFrame();
  const tremble = frame >= fear ? Math.sin(frame * 2.2) * 5 : 0;
  return (
    <>
      <Background tint="#1a120c" dim={0.15} />
      <ImpactStar x={540} y={960} at={explodes} size={1000} color={PAPER} />
      <AbsoluteFill style={{ transform: useShake(explodes, 24, 14) }}>
        <Escanor x={540} y={1000} size={useRamp(grows - 4, explodes + 6, 720, 980, easeOutCubic)} day={1} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${tremble}px)` }}>
        <Crowd y={1600} rows={2} cols={10} size={74} opacity={useRamp(fear - 10, fear - 2)} />
      </AbsoluteFill>
      <SfxText x={540} y={680} delay={fear} size={150} rotate={-5} color={MANGA_SPOT} outline={INK}>FEAR!</SfxText>
      <Sfx at={grows} src="whoosh" volume={0.5} />
      <Sfx at={explodes} src="boom" volume={0.6} />
    </>
  );
};

/** 5: With his Divine Axe, Rhitta, he unleashes devastating solar heat. */
const Rhitta: React.FC = () => {
  const cue = useCue();
  const axe = cue.word('Axe', 5);
  const rhitta = cue.word('Rhitta', 5);
  const heat = cue.word('heat', 5);
  return (
    <>
      <Background tint="#1a0f0d" dim={0.25} />
      <Fireball x={590} y={950} r={300} t={useRamp(heat - 8, heat + 6) * 0.9} />
      <AbsoluteFill style={{ transform: useShake(heat, 22, 12) }}>
        <RhittaAxe x={560} y={1360} size={1000} angle={-24} glow={useRamp(rhitta, heat + 4)} />
      </AbsoluteFill>
      <Tag top={1560} delay={axe}>DIVINE AXE</Tag>
      <Tag top={1660} delay={rhitta} color={MANGA_SPOT} size={60}>RHITTA</Tag>
      <Flash at={heat} strength={0.45} color={MANGA_SPOT} />
      <Sfx at={rhitta} src="whoosh" volume={0.5} />
      <Sfx at={heat} src="boom" volume={0.6} />
    </>
  );
};

/** 6: And his signature attack? Cruel Sun. A miniature sun that burns his enemies to ashes. */
const CruelSun: React.FC = () => {
  const cue = useCue();
  const cruel = cue.word('Cruel', 6);
  const miniature = cue.word('miniature', 6);
  const ashes = cue.word('ashes', 6);
  const grow = useRamp(cruel - 4, miniature + 6, 0, 1, easeOutCubic);
  return (
    <>
      <Background tint="#1a0f0d" dim={0.2} />
      <ImpactStar x={540} y={1450} at={ashes} size={1100} color={MANGA_SPOT} />
      <AbsoluteFill style={{ transform: useShake(ashes, 32, 18) }}>
        <Escanor x={300} y={1240} size={700} day={1} />
        <Fireball x={680} y={860} r={170} t={grow} />
        <SunSymbol x={680} y={860} r={110} t={grow} />
        <Crowd x={720} y={1620} w={600} rows={2} cols={7} size={66} ko={useRamp(ashes - 2, ashes + 10)} />
      </AbsoluteFill>
      <SfxText x={540} y={640} delay={cruel} size={150} rotate={-5} color={MANGA_SPOT} outline={INK}>CRUEL SUN!</SfxText>
      <Flash at={ashes} strength={0.6} color={MANGA_SPOT} />
      <Sfx at={cruel} src="whoosh" volume={0.55} />
      <Sfx at={ashes} src="boom" volume={0.75} />
    </>
  );
};

/** 7: But at high noon, he reaches a whole new level. */
const Noon: React.FC = () => {
  const cue = useCue();
  const noon = cue.word('noon', 7);
  const level = cue.word('level', 7);
  return (
    <>
      <Background tint="#1a120c" dim={0.05} />
      <SpeedLines cx={540} cy={640} inner={260} opacity={useRamp(noon - 4, noon + 6)} />
      <SunSymbol x={540} y={640} r={useRamp(noon - 6, level, 150, 260, easeOutCubic)} />
      <Escanor x={540} y={1330} size={720} day={1} />
      <SfxText x={540} y={1000} delay={noon} size={150} rotate={-4} color={MANGA_SPOT} outline={INK}>HIGH NOON</SfxText>
      <Sfx at={noon} src="whoosh" volume={0.55} />
    </>
  );
};

/** 8: For one minute, he becomes The One, the incarnation of overwhelming power. */
const TheOne: React.FC = () => {
  const cue = useCue();
  const minute = cue.word('minute', 8);
  const one = cue.word('One', 8, 1); // "The One", not "one minute"
  const power = cue.word('power', 8);
  return (
    <>
      <Background tint="#1a120c" dim={0.05} />
      <SunSymbol x={540} y={900} r={useRamp(one - 2, one + 10, 200, 380, easeOutCubic)} />
      <ImpactStar x={540} y={1000} at={one} size={1200} color={PAPER} />
      <AbsoluteFill style={{ transform: useShake(one, 36, 20) }}>
        <Aura x={540} y={1060} rx={420} ry={560} power={useRamp(one - 2, one + 8)} color={MANGA_SPOT} />
        <Escanor x={540} y={1120} size={useRamp(one - 2, power, 820, 1000, easeOutCubic)} day={1} />
      </AbsoluteFill>
      <Tag top={600} delay={minute}>ONE MINUTE</Tag>
      <SfxText x={540} y={1640} delay={one} size={190} rotate={-5} color={MANGA_SPOT} outline={INK}>THE ONE</SfxText>
      <Flash at={one} strength={0.9} />
      <Sfx at={one} src="boom" volume={0.8} />
      <Sfx at={power} src="boom" volume={0.5} />
    </>
  );
};

/** 9: Even Meliodas in Assault Mode couldn't stand against him. */
const Meliodas: React.FC = () => {
  const cue = useCue();
  const meliodas = cue.word('Meliodas', 9);
  const stand = cue.word('stand', 9);
  const him = cue.word('him', 9);
  return (
    <>
      <Background tint="#140f12" dim={0.25} />
      <EnemySilhouette x={330} y={1180} size={700} hit={useRamp(stand, him + 10)} />
      <Escanor x={760} y={1160} size={820} day={1} />
      <Tag top={600} delay={meliodas}>MELIODAS</Tag>
      <Tag top={700} delay={meliodas + 6} color={MANGA_SPOT} size={40}>ASSAULT MODE</Tag>
      <SfxText x={540} y={1660} delay={him} size={130} rotate={-4} color={MANGA_SPOT} outline={INK}>OVERPOWERED!</SfxText>
      <Flash at={stand} strength={0.4} />
      <Sfx at={meliodas} src="whoosh" volume={0.5} />
      <Sfx at={stand} src="boom" volume={0.6} />
    </>
  );
};

/** 10: He isn't called the Lion Sin of Pride for nothing. */
const Pride: React.FC = () => {
  const cue = useCue();
  const pride = cue.word('Pride', 10);
  return (
    <>
      <Background tint="#1a120c" dim={0.1} />
      <SunSymbol x={540} y={860} r={300} />
      <Escanor x={540} y={1140} size={900} day={1} />
      <SfxText x={540} y={680} delay={pride} size={170} rotate={-5} color={MANGA_SPOT} outline={INK}>PRIDE</SfxText>
      <Sfx at={pride} src="boom" volume={0.55} />
    </>
  );
};

/** 11: Who decided that? */
const WhoDecided: React.FC = () => {
  const cue = useCue();
  const who = cue.word('Who', 11);
  const that = cue.word('that', 11);
  return (
    <>
      <Background tint="#1a120c" dim={0.05} />
      <SunSymbol x={540} y={760} r={340} />
      <AbsoluteFill style={{ transform: useShake(that, 30, 16) }}>
        <Escanor x={540} y={1260} size={useRamp(who - 4, that, 1000, 1180, easeOutCubic)} day={1} />
      </AbsoluteFill>
      <SfxText x={540} y={680} delay={that} size={130} rotate={-4} color={MANGA_SPOT} outline={INK}>WHO DECIDED THAT?</SfxText>
      <Flash at={that} strength={0.5} />
      <Sfx at={that} src="boom" volume={0.7} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#1a120c" />
    <SunSymbol x={540} y={900} r={300} />
    <Escanor x={540} y={1140} size={900} day={1} />
    <Title top={420} delay={2}>THE SEVEN DEADLY SINS</Title>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Night },
    { line: 1, component: Sunrise },
    { line: 2, component: Intro },
    { line: 3, component: Sunshine },
    { line: 4, component: Fear },
    { line: 5, component: Rhitta },
    { line: 6, component: CruelSun },
    { line: 7, component: Noon },
    { line: 8, component: TheOne },
    { line: 9, component: Meliodas },
    { line: 10, component: Pride },
    { line: 11, component: WhoDecided },
    { outro: 2.2, component: Outro },
  ],
  // the music drops out just before each of these words and swells back on it; The One gets the biggest hit
  musicHits: [
    { word: 'awakens', line: 1, boost: 1.4 },
    { word: 'Cruel', line: 6, boost: 1.4 },
    { word: 'One', line: 8, nth: 1, boost: 1.8 },
    { word: 'stand', line: 9, boost: 1.3 },
    { word: 'that', line: 11, boost: 1.5 },
  ],
});
