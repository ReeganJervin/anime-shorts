import React from 'react';
import {
  ACCENT, AbsoluteFill, Background, EnergyOrb, Gauge, ImpactStar, Kakashi, Meter, Naruto, NinjaFeet, Panel, Sakura, Sfx, SfxText,
  SpeedLines, Stage, Tag, Title, TreeTrunk, WaterSurface, defineVideo, easeOutCubic, interpolate, panelRect, useCue, useCurrentFrame, useRamp,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Naruto Basics #4: chakra control (tree climbing + water walking). Each scene starts when its script line (0-based) is spoken.

const Hook: React.FC = () => {
  const cue = useCue();
  const hands = cue.word('hands', 0);
  const rise = useRamp(0, 14, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <SpeedLines cx={440} cy={1060} inner={300} />
      <TreeTrunk x={300} top={380} />
      <NinjaFeet x={440} y={1060 + (1 - rise) * 200} size={460} rotate={90} />
      <SfxText x={700} y={640} delay={hands} size={110} rotate={8}>NO HANDS?!</SfxText>
      <Tag top={1660} delay={8}>NARUTO BASICS #4</Tag>
    </>
  );
};

const Control: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const ctrl = cue.word('control', 1);
  return (
    <>
      <Background />
      <Title top={520} delay={ctrl - 4}>CHAKRA CONTROL</Title>
      <Gauge value={interpolate(frame, [0, ctrl, ctrl + 10], [0.1, 0.85, 0.5], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} top={820} delay={2} />
      <EnergyOrb x={540} y={1380} r={150} kind="chakra" />
    </>
  );
};

const Stick: React.FC = () => {
  const cue = useCue();
  const feet = cue.word('feet', 2);
  const stick = cue.word('stick', 2);
  return (
    <>
      <Background />
      <SpeedLines cx={440} cy={1000} inner={320} opacity={0.6} />
      <TreeTrunk x={300} top={380} />
      <NinjaFeet x={440} y={1000} size={600} rotate={90} glow={useRamp(feet - 4, feet + 8)} />
      <SfxText x={750} y={660} delay={stick} size={130} rotate={8}>STICK!</SfxText>
      <Tag top={1660} delay={feet}>CHAKRA IN THE FEET</Tag>
      <Sfx at={stick} src="boom" volume={0.4} />
    </>
  );
};

const Exact: React.FC = () => {
  const cue = useCue();
  const exact = cue.word('exact', 3);
  return (
    <>
      <Background />
      <Gauge value={useRamp(exact - 10, exact + 2, 0.15, 0.5, easeOutCubic)} top={500} label="CHAKRA IN THE FEET" />
      <TreeTrunk x={300} top={900} />
      <NinjaFeet x={440} y={1300} size={420} rotate={90} glow={1} />
      <SfxText x={780} y={1000} delay={exact} size={130} rotate={-6}>EXACT!</SfxText>
    </>
  );
};

const TooLittleTooMuch: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const slip = cue.word('slip', 4);
  const pushed = cue.word('pushed', 4);
  const slide = useRamp(slip - 2, slip + 16, 0, 200, (x) => x * x);
  const fly = useRamp(pushed, pushed + 14, 0, 1, easeOutCubic);
  return (
    <>
      <Panel points={panelRect(36, 380, 1008, 680)} enter="left">
        <Background tone={0.3} />
        <TreeTrunk x={260} top={380} bottom={1060} />
        <NinjaFeet x={400} y={800 + slide} size={330} rotate={90} glow={0.25} />
        <Gauge value={0.14} top={420} label="TOO LITTLE CHAKRA" />
        <SfxText x={780} y={860} delay={slip} size={130} rotate={-8}>SLIP!</SfxText>
      </Panel>
      <Panel points={panelRect(36, 1090, 1008, 690)} enter="right" delay={pushed - 8}>
        <Background tone={0.3} />
        <TreeTrunk x={260} top={1090} bottom={1780} crack={fly} crackY={1560} />
        <ImpactStar x={400} y={1560} at={pushed} size={300} />
        <AbsoluteFill style={{ transform: `translate(${fly * 420}px, ${-fly * 80}px) rotate(${fly * 40}deg)`, transformOrigin: '400px 1560px' }}>
          <NinjaFeet x={400} y={1560} size={330} rotate={90} glow={1} />
        </AbsoluteFill>
        <Gauge value={0.9} top={1130} label="TOO MUCH CHAKRA" />
        {frame >= pushed && <SfxText x={760} y={1440} delay={pushed} size={130} rotate={8}>PUSHED!</SfxText>}
      </Panel>
      <Sfx at={slip} src="whoosh" volume={0.5} />
      <Sfx at={pushed} src="boom" volume={0.6} />
    </>
  );
};

const Team7: React.FC = () => {
  const cue = useCue();
  const first = cue.word('first', 5);
  return (
    <>
      <Panel points={panelRect(36, 420, 1008, 640, 0, 40)} enter="left">
        <Background />
        <Stage x={540} y={440} width={600}>
          <Kakashi eye="happy" />
        </Stage>
        <Tag top={960} delay={cue.word('Seven', 5)}>TEAM 7 TRAINING</Tag>
      </Panel>
      <Panel points={[[36, 1090], [1044, 1050], [1044, 1780], [36, 1780]]} enter="up" delay={first - 6}>
        <Background />
        <SpeedLines cx={360} cy={1420} inner={240} count={70} />
        <Stage x={360} y={1120} width={540}>
          <Sakura mouth="grin" eyes="happy" />
        </Stage>
        <SfxText x={830} y={1290} delay={first} size={200} rotate={8}>1ST!</SfxText>
        <Tag top={1660} delay={cue.word('control', 5)} color={ACCENT}>PRECISE CONTROL</Tag>
      </Panel>
      <Sfx at={first} src="boom" volume={0.45} />
    </>
  );
};

const Water: React.FC = () => {
  const cue = useCue();
  const water = cue.word('water', 6);
  return (
    <>
      <Background />
      <WaterSurface x={540} y={1240} wobble={useRamp(water, water + 20, 0.2, 1)} />
      <NinjaFeet x={540} y={1250} size={480} glow={0.8} />
      <Tag top={520} delay={cue.word('harder', 6)}>EVEN HARDER</Tag>
      <SfxText x={540} y={780} delay={cue.word('moving', 6)} size={92} rotate={-6}>IT KEEPS MOVING!</SfxText>
    </>
  );
};

const Steady: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const adjust = cue.word('adjust', 7);
  const wob = frame >= adjust ? Math.sin(frame / 2.5) * 0.06 : Math.sin(frame / 6) * 0.02;
  return (
    <>
      <Background />
      <Gauge value={0.5 + wob} top={470} label="STEADY FLOW" />
      <WaterSurface x={540} y={1260} wobble={1} />
      <NinjaFeet x={540 + Math.sin(frame / 5) * 10} y={1270} size={440} glow={0.8} />
      <SfxText x={540} y={800} delay={adjust} size={100} rotate={-4}>ADJUST! ADJUST!</SfxText>
    </>
  );
};

const Efficient: React.FC = () => {
  const cue = useCue();
  const less = cue.word('less', 8);
  const eff = cue.word('efficiently', 8);
  return (
    <>
      <Background />
      <SpeedLines cy={1150} inner={440} opacity={0.5} />
      <Meter label="CHAKRA WASTED" value={useRamp(less - 4, eff, 0.85, 0.12)} top={470} />
      <Stage y={800} width={680}>
        <Naruto mouth="grin" fierce={0.4} />
      </Stage>
      <Tag top={1660} delay={eff} color={ACCENT}>MORE EFFICIENT</Tag>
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
      <Tag top={600} delay={6}>NARUTO BASICS #5</Tag>
      <SfxText x={540} y={1690} delay={cue.word('nature', 9)} size={110} rotate={-4}>CHAKRA NATURES</SfxText>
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
    { line: 1, component: Control },
    { line: 2, component: Stick },
    { line: 3, component: Exact },
    { line: 4, component: TooLittleTooMuch, panel: false },
    { line: 5, component: Team7, panel: false },
    { line: 6, component: Water },
    { line: 7, component: Steady },
    { line: 8, component: Efficient },
    { line: 9, component: Next },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'stick', line: 2 },
    { word: 'pushed', line: 4, boost: 1.6 },
    { word: 'first', line: 5 },
    { word: 'efficiently', line: 8 },
  ],
});
