import React from 'react';
import {
  ACCENT, AbsoluteFill, Background, ElementCycle, ElementIcon, EnergyOrb, Fireball, ImpactStar, LightningBolt, Meter, Naruto, Panel, RockWall, Sasuke,
  Sfx, SfxText, SmokePuff, SpeedLines, Stage, Tag, Title, Wave, WindSlash, WinStamp, defineVideo, easeOutCubic, interpolate, panelRect, useCue,
  useCurrentFrame, useRamp, useShake, type Element,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Naruto Basics #6: the elemental advantage cycle. Each scene starts when its script line (0-based) is spoken.

/** Header for every match-up: winner icon, "BEATS", loser icon. */
const MatchHeader: React.FC<{ winner: Element; loser: Element; delay?: number }> = ({ winner, loser, delay = 0 }) => {
  const pop = useRamp(delay, delay + 8, 0, 1, easeOutCubic);
  return (
    <>
      <ElementIcon kind={winner} x={250} y={560} size={200} scale={pop} highlight />
      <SfxText x={540} y={560} delay={delay + 2} size={90} rotate={-4}>BEATS</SfxText>
      <ElementIcon kind={loser} x={830} y={560} size={200} scale={pop} />
    </>
  );
};

const Hook: React.FC = () => {
  const cue = useCue();
  const beats = cue.word('beats', 0);
  const loses = cue.word('loses', 0);
  return (
    <>
      <Background />
      <SpeedLines cy={1000} inner={300} />
      <ElementIcon kind="fire" x={290} y={1000} size={300} scale={useRamp(2, 12, 0, 1, easeOutCubic)} />
      <ElementIcon kind="water" x={790} y={1000} size={300} scale={useRamp(6, 16, 0, 1, easeOutCubic)} />
      <SfxText x={540} y={1000} delay={8} size={170} rotate={-6}>VS</SfxText>
      <Tag top={1300} delay={beats}>BEATS ONE</Tag>
      <Tag top={1420} delay={loses} color={ACCENT}>LOSES TO ONE</Tag>
      <Tag top={1640} delay={12}>NARUTO BASICS #6</Tag>
    </>
  );
};

const Circle: React.FC = () => {
  const cue = useCue();
  const five = cue.word('five', 1);
  return (
    <>
      <Background />
      <ElementCycle cy={1080} icons={useRamp(0, 12)} arrows={useRamp(6, five + 14)} />
      <Title top={1560} delay={five}>CIRCLE OF 5</Title>
    </>
  );
};

const FireWind: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const feeds = cue.word('feeds', 2);
  const grow = useRamp(feeds - 2, feeds + 12, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <MatchHeader winner="fire" loser="wind" />
      <WindSlash x1={140} y1={1150} x2={620} y2={1150} t={useRamp(4, feeds, 0, 1)} />
      <Fireball x={740} y={1150} r={interpolate(grow, [0, 1], [180, 320])} t={1} />
      {frame >= feeds && <SfxText x={760} y={860} delay={feeds} size={130} rotate={8}>FWOOM!</SfxText>}
      <WinStamp text="FIRE WINS" y={1580} delay={feeds + 10} />
      <Sfx at={feeds} src="whoosh" volume={0.6} />
    </>
  );
};

const WindLightning: React.FC = () => {
  const cue = useCue();
  const light = cue.word('lightning', 3);
  const cut = light + 4;
  return (
    <>
      <Background />
      <MatchHeader winner="wind" loser="lightning" />
      <LightningBolt x1={980} y1={820} x2={560} y2={1300} t={useRamp(0, 6)} broken={useRamp(cut, cut + 6)} />
      <WindSlash x1={100} y1={1060} x2={900} y2={1060} t={useRamp(light - 6, cut + 8)} count={2} />
      <SfxText x={540} y={1350} delay={cut} size={130} rotate={-6}>SHING!</SfxText>
      <WinStamp text="WIND WINS" y={1600} delay={cut + 4} />
      <Sfx at={cut} src="whoosh" volume={0.6} />
    </>
  );
};

const LightningEarth: React.FC = () => {
  const cue = useCue();
  const pierce = cue.word('pierce', 4);
  return (
    <>
      <Background />
      <MatchHeader winner="lightning" loser="earth" />
      <AbsoluteFill style={{ transform: useShake(pierce, 30, 16) }}>
        <RockWall x={780} y={1140} w={280} h={520} crack={useRamp(pierce, pierce + 22)} />
        <LightningBolt x1={120} y1={960} x2={760} y2={1140} t={useRamp(cue.word('earth', 4), pierce + 2, 0, 1)} />
        <ImpactStar x={720} y={1140} at={pierce} size={360} />
      </AbsoluteFill>
      <SfxText x={360} y={1350} delay={pierce} size={130} rotate={-8}>CRACK!</SfxText>
      <WinStamp text="LIGHTNING WINS" y={1600} delay={pierce + 10} />
      <Sfx at={pierce} src="boom" volume={0.6} />
    </>
  );
};

const EarthWater: React.FC = () => {
  const cue = useCue();
  const flood = cue.word('flood', 5);
  const rise = useRamp(cue.word('water', 5) - 4, flood, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <MatchHeader winner="earth" loser="water" />
      {/* wave rushes in from the right (mirrored), stops at the wall */}
      <AbsoluteFill style={{ transform: 'scaleX(-1)' }}>
        <Wave x={290} y={1420} w={520} h={460} t={rise} />
      </AbsoluteFill>
      <RockWall x={330} y={1150} w={260} h={560} />
      <SfxText x={640} y={880} delay={flood} size={130} rotate={6}>SPLASH!</SfxText>
      <WinStamp text="EARTH WINS" y={1600} delay={flood + 6} />
      <Sfx at={flood - 2} src="whoosh" volume={0.6} />
    </>
  );
};

const WaterFire: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const out = cue.word('flames', 6);
  const rise = useRamp(cue.word('water', 6) - 2, out, 0, 1, easeOutCubic);
  const douse = useRamp(out - 2, out + 8);
  return (
    <>
      <Background />
      <MatchHeader winner="water" loser="fire" />
      <Fireball x={760} y={1150} r={230} t={1 - douse} />
      <Wave x={380} y={1420} w={560} h={480} t={rise} />
      <SmokePuff x={760} y={1120} r={220} t={(frame - out) / 30} />
      <SfxText x={760} y={850} delay={out} size={130} rotate={8}>FSSSH!</SfxText>
      <WinStamp text="WATER WINS" y={1600} delay={out + 8} />
      <Sfx at={out - 2} src="whoosh" volume={0.6} />
    </>
  );
};

const NotGuaranteed: React.FC = () => {
  const cue = useCue();
  const chakra = cue.word('chakra', 7);
  const skill = cue.word('skill', 7);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ opacity: 0.45 }}>
        <ElementCycle cy={900} r={240} size={140} />
      </AbsoluteFill>
      <Title top={460} delay={cue.word('basic', 7)} size={62}>ADVANTAGE, NOT VICTORY</Title>
      <Meter label="STRONGER CHAKRA" value={useRamp(chakra - 2, chakra + 14, 0, 0.95)} delay={chakra - 4} top={1330} />
      <Meter label="BETTER SKILL" value={useRamp(skill - 2, skill + 14, 0, 0.9)} delay={skill - 4} top={1500} />
    </>
  );
};

const Teamwork: React.FC = () => {
  const cue = useCue();
  const combine = cue.word('combine', 8);
  const grow = useRamp(combine + 6, combine + 20, 0, 1, easeOutCubic);
  return (
    <>
      <Panel points={panelRect(36, 420, 1008, 640, 0, 40)} enter="left">
        <Background />
        <Stage x={290} y={450} width={460}>
          <Naruto mouth="grin" fierce={0.6} />
        </Stage>
        <Stage x={790} y={450} width={460}>
          <Sasuke mouth="smirk" />
        </Stage>
        <ElementIcon kind="wind" x={290} y={960} size={120} />
        <ElementIcon kind="fire" x={790} y={960} size={120} />
        <SfxText x={540} y={760} delay={4} size={150} rotate={0}>+</SfxText>
      </Panel>
      <Panel points={[[36, 1090], [1044, 1050], [1044, 1780], [36, 1780]]} enter="up" delay={combine - 4}>
        <Background />
        <SpeedLines cx={700} cy={1420} inner={260} count={70} />
        <WindSlash x1={110} y1={1420} x2={560} y2={1420} t={useRamp(combine, combine + 14)} count={2} />
        <Fireball x={720} y={1420} r={interpolate(grow, [0, 1], [150, 270])} t={useRamp(combine + 2, combine + 10)} />
        <SfxText x={540} y={1180} delay={combine + 8} size={130} rotate={-6}>COMBO!</SfxText>
        <Tag top={1680} delay={cue.word('options', 8)} color={ACCENT}>MORE OPTIONS</Tag>
      </Panel>
      <Sfx at={combine + 6} src="boom" volume={0.5} />
    </>
  );
};

const Next: React.FC = () => {
  const cue = useCue();
  const ras = cue.word('Rasengan', 9);
  return (
    <>
      <Background />
      <SpeedLines cy={1150} inner={440} opacity={0.6} />
      <Stage x={360} y={760} width={600}>
        <Naruto mouth="grin" eyes="happy" />
      </Stage>
      <EnergyOrb x={820} y={1260} r={150} kind="chakra" scale={useRamp(ras - 4, ras + 6, 0, 1, easeOutCubic)} />
      <Title top={430} delay={2}>NEXT EPISODE</Title>
      <Tag top={600} delay={6}>NARUTO BASICS #7</Tag>
      <SfxText x={540} y={1690} delay={ras} size={100} rotate={-4}>SHAPE VS NATURE</SfxText>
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
    { line: 1, component: Circle },
    { line: 2, component: FireWind },
    { line: 3, component: WindLightning },
    { line: 4, component: LightningEarth },
    { line: 5, component: EarthWater },
    { line: 6, component: WaterFire },
    { line: 7, component: NotGuaranteed },
    { line: 8, component: Teamwork, panel: false },
    { line: 9, component: Next },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'five', line: 1 },
    { word: 'feeds', line: 2 },
    { word: 'pierce', line: 4, boost: 1.6 },
    { word: 'flames', line: 6 },
  ],
});
