import React from 'react';
import {
  ACCENT, AbsoluteFill, ActionLines, Aura, AuraBlade, AuraBlast, Background, Flash, Gon, Handle, Hand, ImpactStar, Meter, NenChart, Panel, PopSymbol,
  Screentone, Sfx, SfxText, SpeedLines, Stage, Tag, Title, WaterGlass, defineVideo, easeOutCubic, panelRect, useCue, useCurrentFrame, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Manga-panel explainer: how Gon's Nen works.
// Scenes with `panel: false` draw their own <Panel> layout; the rest get one full-page panel.

const Hook: React.FC = () => {
  const cue = useCue();
  const rise = useRamp(0, 12, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <SpeedLines cy={1150} inner={420} />
      <Stage transform={`translateY(${(1 - rise) * 260}px)`}>
        <Gon mouth="grin" />
      </Stage>
      <PopSymbol x={800} y={640} delay={cue.word('power', 0)}>?</PopSymbol>
      <Handle />
    </>
  );
};

const Nen: React.FC = () => {
  const cue = useCue();
  const nen = cue.word('Nen', 1);
  const life = cue.word('life', 1);
  const power = useRamp(nen - 4, nen + 12, 0, 1, easeOutCubic);
  return (
    <>
      <Panel points={panelRect(36, 380, 1008, 760, 0, 60)} enter="left">
        <Background />
        <Aura x={540} y={880} rx={330} ry={400} power={power} />
        <Stage y={440}>
          <Gon mouth="determined" fierce={power} />
        </Stage>
        <SfxText x={880} y={560} delay={nen} size={120} rotate={10}>GOGOGO</SfxText>
      </Panel>
      <Panel points={[[36, 1170], [1044, 1110], [1044, 1780], [36, 1780]]} enter="up" delay={life - 4}>
        <Screentone dot={0.3} opacity={0.35} />
        <Title top={1300} delay={life}>LIFE ENERGY</Title>
        <Tag top={1500} delay={cue.word('every', 1)}>IN EVERY LIVING THING</Tag>
      </Panel>
      <Sfx at={nen} src="boom" volume={0.45} />
    </>
  );
};

const Water: React.FC = () => {
  const cue = useCue();
  const water = cue.word('water', 2);
  const over = cue.word('overflows', 2);
  const level = useRamp(water, over, 0.55, 1) + useRamp(over, over + 18, 0, 0.4);
  const shake = useShake(over, 14, 14);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ transform: shake }}>
        <WaterGlass x={540} y={1120} level={level} size={560} />
      </AbsoluteFill>
      <SfxText x={810} y={700} delay={over} size={170} rotate={-12}>ZAAA!</SfxText>
      <Tag top={1600} delay={10}>WATER DIVINATION</Tag>
      <Sfx at={over} src="whoosh" volume={0.7} />
    </>
  );
};

const Enhancer: React.FC = () => {
  const cue = useCue();
  const enh = cue.word('Enhancer', 3);
  return (
    <>
      <Panel points={panelRect(36, 380, 1008, 900)} enter="pop">
        <Background tone={0.25} />
        <NenChart x={540} y={850} size={860} highlight="ENHANCEMENT" at={enh} reveal={useRamp(0, 20)} />
      </Panel>
      <Panel points={panelRect(36, 1310, 1008, 470)} enter="up" delay={enh + 4}>
        <Background />
        <SpeedLines cx={330} cy={1560} inner={230} count={70} />
        <Stage x={330} y={1290} width={520}>
          <Gon mouth="grin" />
        </Stage>
        <SfxText x={790} y={1480} delay={enh + 8} size={110} rotate={-6}>ENHANCER</SfxText>
        <SfxText x={790} y={1610} delay={cue.word('stronger', 3)} size={70} rotate={-6}>BODY POWER UP</SfxText>
      </Panel>
    </>
  );
};

const HANDS: { pose: 'rock' | 'paper' | 'scissors'; word: string; sfx: string; pts: [number, number][]; x: number }[] = [
  { pose: 'rock', word: 'Rock', sfx: 'GU!', x: 190, pts: [[36, 980], [372, 980], [330, 1780], [36, 1780]] },
  { pose: 'paper', word: 'paper', sfx: 'PA!', x: 530, pts: [[402, 980], [700, 980], [658, 1780], [360, 1780]] },
  { pose: 'scissors', word: 'scissors', sfx: 'CHI!', x: 870, pts: [[730, 980], [1044, 980], [1044, 1780], [688, 1780]] },
];

const Jajanken: React.FC = () => {
  const cue = useCue();
  const jj = cue.word('Jajanken', 4);
  return (
    <>
      <Panel points={panelRect(36, 380, 1008, 560)} enter="none">
        <Background />
        <SpeedLines cx={300} cy={760} inner={260} count={80} />
        <Stage x={300} y={420} width={560}>
          <Gon mouth={useCurrentFrame() >= jj ? 'shout' : 'determined'} fierce={1} />
        </Stage>
        <SfxText x={770} y={650} delay={jj} size={130} rotate={-10}>JAJANKEN!</SfxText>
      </Panel>
      {HANDS.map((h) => {
        const at = cue.word(h.word, 4);
        return (
          <Panel key={h.pose} points={h.pts} enter="pop" delay={at - 3}>
            <Background tone={0.35} />
            <Hand pose={h.pose} x={h.x} y={1340} size={280} />
            <SfxText x={h.x} y={1660} delay={at} size={100} rotate={-6}>{h.sfx}</SfxText>
          </Panel>
        );
      })}
      <Sfx at={jj} src="boom" volume={0.5} />
    </>
  );
};

const Rock: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const punch = cue.word('punch', 5);
  const charge = useRamp(cue.word('aura', 5) - 6, punch, 0.3, 1);
  const thrust = useRamp(punch - 3, punch + 3, 0.85, 1.12) - useRamp(punch + 3, punch + 12, 0, 0.12);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ transform: useShake(punch, 40, 18) }}>
        <SpeedLines cy={1150} inner={frame >= punch ? 420 : 330} />
        <ImpactStar x={540} y={1150} at={punch} size={980} />
        <Aura x={540} y={1150} rx={240} ry={290} power={charge} />
        <Hand pose="rock" x={540} y={1180} size={440} scale={thrust} />
      </AbsoluteFill>
      <SfxText x={540} y={640} delay={punch} size={230} rotate={-6}>DOOM!</SfxText>
      <Tag top={1630} delay={cue.word('Rock', 5)}>ROCK = ENHANCEMENT</Tag>
      <Flash at={punch} strength={0.7} />
      <Sfx at={punch} src="boom" volume={0.7} />
    </>
  );
};

const PaperScissors: React.FC = () => {
  const cue = useCue();
  const blast = cue.word('blast', 6);
  const sc = cue.word('Scissors', 6);
  const blade = cue.word('blade', 6);
  return (
    <>
      <Panel points={panelRect(36, 380, 1008, 680, 0, 70)} enter="right">
        <Background tone={0.3} />
        <ActionLines opacity={0.35} />
        <Hand pose="paper" x={210} y={740} size={290} rotate={90} />
        <AuraBlast fromX={360} fromY={735} toX={1180} toY={690} t={useRamp(blast - 10, blast + 16, 0, 1)} r={110} />
        <SfxText x={760} y={520} delay={blast} size={130} rotate={-8}>BWOOM!</SfxText>
        <Tag top={930} delay={cue.word('Paper', 6)} size={36}>PAPER = EMISSION</Tag>
      </Panel>
      <Panel points={[[36, 1110], [1044, 1040], [1044, 1780], [36, 1780]]} enter="up" delay={sc - 4}>
        <Background />
        <Hand pose="scissors" x={260} y={1430} size={320} rotate={50} />
        <AuraBlade x={380} y={1310} angle={-40} length={560} t={useRamp(cue.word('turns', 6), blade + 4, 0, 1, easeOutCubic)} />
        <SfxText x={800} y={1500} delay={blade} size={140} rotate={-14}>SHING!</SfxText>
        <Tag top={1640} delay={sc + 4} size={36}>SCISSORS = TRANSMUTATION</Tag>
      </Panel>
      <Sfx at={blast - 4} src="whoosh" volume={0.6} />
      <Sfx at={blade - 3} src="whoosh" volume={0.6} />
    </>
  );
};

const Catch: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const charge = cue.word('charge', 7);
  const def = cue.word('defenseless', 7);
  const power = useRamp(charge - 12, def, 0.15, 1);
  return (
    <>
      <Background dim={useRamp(def, def + 10, 0, 0.35)} />
      <Stage y={700} width={640}>
        <Gon mouth={frame >= def ? 'shout' : 'determined'} fierce={1} blink={frame % 50 > 47 ? 1 : 0} />
      </Stage>
      <Aura x={840} y={1440} rx={150} ry={175} power={power} />
      <Hand pose="rock" x={840} y={1460} size={260} />
      {frame < def && <SfxText x={540} y={500} delay={4} size={74} rotate={-4}>FIRST COMES ROCK...</SfxText>}
      <Meter label="CHARGING" value={power} delay={charge - 8} top={1650} />
      <Tag top={570} delay={def} color={ACCENT}>BODY DEFENSE: 0%</Tag>
      <SfxText x={240} y={820} delay={def} size={180} rotate={8}>!!</SfxText>
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <SpeedLines cy={1150} inner={440} opacity={0.6} />
    <Stage>
      <Gon mouth="grin" />
    </Stage>
    <Title top={400} delay={2} size={58}>
      HUNTER x HUNTER
      <br />
      EXPLAINED
    </Title>
    <Tag delay={6} top={1620}>FOLLOW {config.handle.toUpperCase()}</Tag>
    <Sfx at={0} src="boom" volume={0.45} />
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: Nen, panel: false },
    { line: 2, component: Water },
    { line: 3, component: Enhancer, panel: false },
    { line: 4, component: Jajanken, panel: false },
    { line: 5, component: Rock },
    { line: 6, component: PaperScissors, panel: false },
    { line: 7, component: Catch },
    { outro: 2.8, component: Outro },
  ],
  musicHits: [
    { word: 'overflows', line: 2 },
    { word: 'Jajanken', line: 4 },
    { word: 'punch', line: 5, boost: 1.6 },
    { word: 'blade', line: 6 },
    { word: 'defenseless', line: 7 },
  ],
});
