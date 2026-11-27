import React from 'react';
import {
  ACCENT, AbsoluteFill, Background, ChakraPaper, ChidoriSpark, ELEMENTS, ElementIcon, EnergyOrb, Fireball, Flash, Naruto, Panel, PopSymbol, Sasuke, Sfx,
  SfxText, SpeedLines, Stage, Tag, Title, Wave, defineVideo, easeOutCubic, interpolate, panelRect, useCue, useCurrentFrame, useRamp, useShake,
  type Element,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Naruto Basics #5: the five chakra natures. Each scene starts when its script line (0-based) is spoken.

const Hook: React.FC = () => {
  const cue = useCue();
  const fire = cue.word('fire', 0);
  const water = cue.word('water', 0);
  const light = cue.word('lightning', 0);
  return (
    <>
      <Panel points={panelRect(36, 380, 1008, 410)} enter="left" delay={fire - 4}>
        <Background tone={0.3} />
        <Fireball x={330} y={585} r={150} t={useRamp(fire, fire + 10, 0, 1, easeOutCubic)} />
        <SfxText x={760} y={585} delay={fire} size={120} rotate={-4}>FIRE</SfxText>
      </Panel>
      <Panel points={panelRect(36, 810, 1008, 410)} enter="right" delay={water - 4}>
        <Background tone={0.3} />
        <Wave x={330} y={1200} w={420} h={360} t={useRamp(water, water + 12, 0, 1, easeOutCubic)} />
        <SfxText x={760} y={1015} delay={water} size={120} rotate={-4}>WATER</SfxText>
      </Panel>
      <Panel points={panelRect(36, 1240, 1008, 410)} enter="left" delay={light - 4}>
        <Background tone={0.3} />
        <ChidoriSpark x={330} y={1445} r={190} power={useRamp(light, light + 8)} />
        <SfxText x={760} y={1445} delay={light} size={110} rotate={-4}>LIGHTNING</SfxText>
      </Panel>
      <Tag top={1690} delay={light + 6}>NARUTO BASICS #5</Tag>
      <Sfx at={light} src="boom" volume={0.45} />
    </>
  );
};

const Nature: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SpeedLines cy={1100} inner={380} opacity={0.5} />
      <EnergyOrb x={540} y={1100} r={220} kind="chakra" />
      <Title top={560} delay={cue.word('nature', 1) - 2}>CHAKRA NATURE</Title>
    </>
  );
};

const RING = (i: number, r: number, cx = 540, cy = 1080): [number, number] => {
  const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
};

const Split: React.FC = () => {
  const cue = useCue();
  const el = cue.word('elements', 2);
  const out = useRamp(el - 6, el + 10, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <EnergyOrb x={540} y={1080} r={200} kind="chakra" scale={1 - out * 0.6} />
      {ELEMENTS.map((e, i) => {
        const [tx, ty] = RING(i, 360);
        return <ElementIcon key={e.id} kind={e.id} x={interpolate(out, [0, 1], [540, tx])} y={interpolate(out, [0, 1], [1080, ty])} size={210} scale={out} />;
      })}
      <Tag top={1640} delay={el}>5 BASIC ELEMENTS</Tag>
      <Flash at={el - 4} strength={0.4} />
      <Sfx at={el - 4} src="boom" volume={0.45} />
    </>
  );
};

const POS: Record<Element, [number, number]> = { fire: [210, 720], wind: [540, 720], lightning: [870, 720], earth: [370, 1240], water: [710, 1240] };

const Five: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const words: Record<Element, string> = { fire: 'Fire', wind: 'wind', lightning: 'lightning', earth: 'earth', water: 'water' };
  return (
    <>
      <Background />
      {ELEMENTS.map((e) => {
        const at = cue.word(words[e.id], 3);
        const pop = interpolate(frame, [at - 3, at + 5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOutCubic });
        return <ElementIcon key={e.id} kind={e.id} x={POS[e.id][0]} y={POS[e.id][1]} size={240} scale={pop} label />;
      })}
    </>
  );
};

const Affinity: React.FC = () => {
  const cue = useCue();
  const aff = cue.word('affinity', 4);
  const train = cue.word('training', 4);
  return (
    <>
      <Background />
      <Stage y={700} width={700}>
        <Naruto mouth="curious" />
      </Stage>
      <PopSymbol x={790} y={600} delay={aff - 2}>?</PopSymbol>
      <Tag top={1440} delay={aff}>NATURAL AFFINITY</Tag>
      {ELEMENTS.map((e, i) => (
        <ElementIcon key={e.id} kind={e.id} x={180 + i * 180} y={1720} size={150} scale={useRamp(train + i * 2, train + i * 2 + 6)} />
      ))}
      <SfxText x={540} y={1610} delay={train} size={66} rotate={-3}>+ MORE WITH TRAINING</SfxText>
    </>
  );
};

const Paper: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SpeedLines cy={1050} inner={360} opacity={0.5} />
      <ChakraPaper x={540} y={1060} w={300} />
      <SfxText x={540} y={600} delay={cue.word('paper', 5)} size={130} rotate={-5}>CHAKRA PAPER</SfxText>
      <Tag top={1600} delay={cue.word('reacts', 5)}>REACTS TO YOUR CHAKRA</Tag>
    </>
  );
};

const REACT: { id: Element; word: string; label: string; pts: [number, number][]; cx: number; cy: number }[] = [
  { id: 'fire', word: 'burn', label: 'BURNS', pts: panelRect(36, 490, 325, 610), cx: 198, cy: 820 },
  { id: 'wind', word: 'splits', label: 'SPLITS', pts: panelRect(377, 490, 326, 610), cx: 540, cy: 820 },
  { id: 'lightning', word: 'wrinkle', label: 'WRINKLES', pts: panelRect(719, 490, 325, 610), cx: 881, cy: 820 },
  { id: 'earth', word: 'crumble', label: 'CRUMBLES', pts: panelRect(36, 1116, 496, 664), cx: 284, cy: 1430 },
  { id: 'water', word: 'damp', label: 'GETS DAMP', pts: panelRect(548, 1116, 496, 664), cx: 796, cy: 1430 },
];

const Reactions: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  return (
    <>
      {REACT.map((r) => {
        const at = cue.word(r.word, 6);
        const raw = interpolate(frame, [at - 2, at + 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        // stop part-way so the result stays visible: a still-burning slip, a pile of crumbs
        const t = r.id === 'fire' ? raw * 0.6 : r.id === 'earth' ? raw * 0.75 : raw;
        const top = r.pts[0][1];
        const bottom = r.pts[2][1];
        return (
          <Panel key={r.id} points={r.pts} enter="pop" delay={at - 8} border={7}>
            <Background tone={0.25} />
            <ElementIcon kind={r.id} x={r.pts[0][0] + 70} y={top + 70} size={100} />
            <ChakraPaper x={r.cx} y={r.cy} w={140} reaction={r.id} t={t} />
            <SfxText x={r.cx} y={bottom - 60} delay={at} size={64} rotate={-4}>{r.label}</SfxText>
          </Panel>
        );
      })}
    </>
  );
};

const NarutoWind: React.FC = () => {
  const cue = useCue();
  const split = cue.word('split', 7);
  const wind = cue.word('wind', 7);
  return (
    <>
      <Background />
      <Stage x={300} y={640} width={560}>
        <Naruto mouth="grin" fierce={0.5} />
      </Stage>
      <ChakraPaper x={810} y={900} w={210} reaction="wind" t={useRamp(split - 2, split + 14, 0, 1, easeOutCubic)} />
      <SfxText x={820} y={640} delay={split} size={120} rotate={8}>SNIP!</SfxText>
      <ElementIcon kind="wind" x={540} y={1430} size={320} scale={useRamp(wind - 4, wind + 6, 0, 1, easeOutCubic)} highlight />
      <Tag top={1660} delay={wind} color={ACCENT}>WIND NATURE</Tag>
      <Sfx at={wind - 2} src="whoosh" volume={0.6} />
    </>
  );
};

const SasukeTwo: React.FC = () => {
  const cue = useCue();
  const light = cue.word('Lightning', 8);
  const fb = cue.word('Fireball', 8);
  const chid = cue.word('Chidori', 8);
  return (
    <>
      <Panel points={panelRect(36, 400, 1008, 660, 0, 40)} enter="left">
        <Background />
        <Stage x={290} y={440} width={500}>
          <Sasuke mouth="blow" eyes="sharingan" fierce={1} />
        </Stage>
        <Fireball x={770} y={760} r={220} t={useRamp(fb - 2, fb + 12, 0, 1, easeOutCubic)} />
        <Tag top={960} delay={cue.word('Fire', 8)}>FIRE RELEASE</Tag>
      </Panel>
      <Panel points={[[36, 1080], [1044, 1040], [1044, 1780], [36, 1780]]} enter="up" delay={light - 6}>
        <Background />
        <Stage x={720} y={1110} width={480}>
          <Sasuke mouth="determined" eyes="sharingan" fierce={1} />
        </Stage>
        <ChidoriSpark x={290} y={1430} r={240} power={useRamp(chid - 4, chid + 6)} />
        <SfxText x={300} y={1180} delay={chid} size={96} rotate={-6}>CHI-CHI-CHI!</SfxText>
        <Tag top={1680} delay={light}>LIGHTNING RELEASE</Tag>
      </Panel>
      <Sfx at={fb - 2} src="boom" volume={0.5} />
      <Sfx at={chid - 2} src="boom" volume={0.6} />
    </>
  );
};

const Next: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const spin = frame / 40;
  return (
    <>
      <Background />
      <SpeedLines cy={1150} inner={440} opacity={0.5} />
      {ELEMENTS.map((e, i) => {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2 + spin;
        return <ElementIcon key={e.id} kind={e.id} x={540 + Math.cos(a) * 320} y={1150 + Math.sin(a) * 320} size={170} />;
      })}
      <PopSymbol x={480} y={1040} delay={cue.word('beats', 9) - 2}>?</PopSymbol>
      <Title top={430} delay={2}>NEXT EPISODE</Title>
      <Tag top={600} delay={6}>NARUTO BASICS #6</Tag>
      <SfxText x={540} y={1650} delay={cue.word('beats', 9)} size={82} rotate={-4}>WHICH ELEMENT WINS?</SfxText>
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
    { line: 0, component: Hook, panel: false },
    { line: 1, component: Nature },
    { line: 2, component: Split },
    { line: 3, component: Five },
    { line: 4, component: Affinity },
    { line: 5, component: Paper },
    { line: 6, component: Reactions, panel: false },
    { line: 7, component: NarutoWind },
    { line: 8, component: SasukeTwo, panel: false },
    { line: 9, component: Next },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'elements', line: 2 },
    { word: 'wind', line: 7, boost: 1.5 },
    { word: 'Chidori', line: 8, boost: 1.6 },
  ],
});
