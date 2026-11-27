import React from 'react';
import {
  ACCENT, AbsoluteFill, ActionLines, Background, Counter, ELEMENTS, ElementIcon, EnergyOrb, Flash, Meter, Minato, Naruto, Panel, PopSymbol, Rasengan,
  Rasenshuriken, Sasuke, Sfx, SfxText, SmokePuff, SpeedLines, Stage, Tag, Title, WinStamp, defineVideo, easeOutCubic, interpolate, panelRect, useCue,
  useCurrentFrame, useRamp,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Naruto Basics #7: shape vs nature transformation. Each scene starts when its script line (0-based) is spoken.

const Hook: React.FC = () => {
  const cue = useCue();
  const el = cue.word('element', 0);
  return (
    <>
      <Background />
      <SpeedLines cx={800} cy={1250} inner={260} />
      <Stage x={360} y={680} width={620}>
        <Naruto mouth="grin" fierce={0.6} />
      </Stage>
      <Rasengan x={800} y={1260} r={170} scale={useRamp(0, 10, 0, 1, easeOutCubic)} />
      <WinStamp text="NO ELEMENT?" x={600} y={1520} delay={el} rotate={-8} />
      <Tag top={1690} delay={el + 8}>NARUTO BASICS #7</Tag>
      <Sfx at={el} src="boom" volume={0.45} />
    </>
  );
};

const TwoWays: React.FC = () => {
  const cue = useCue();
  const two = cue.word('two', 1);
  return (
    <>
      <Background />
      <EnergyOrb x={540} y={1000} r={190} kind="chakra" />
      <SfxText x={250} y={760} delay={two} size={170} rotate={-10}>1</SfxText>
      <SfxText x={830} y={760} delay={two + 3} size={170} rotate={10}>2</SfxText>
      <SfxText x={270} y={1360} delay={two + 4} size={96} rotate={-6}>NATURE</SfxText>
      <SfxText x={810} y={1360} delay={two + 7} size={96} rotate={6}>SHAPE</SfxText>
    </>
  );
};

const NatureT: React.FC = () => {
  const cue = useCue();
  const prop = cue.word('properties', 2);
  const out = useRamp(prop - 4, prop + 12, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <EnergyOrb x={540} y={1000} r={180} kind="chakra" scale={1 - out * 0.6} />
      {ELEMENTS.map((e, i) => {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        return <ElementIcon key={e.id} kind={e.id} x={interpolate(out, [0, 1], [540, 540 + Math.cos(a) * 330])} y={interpolate(out, [0, 1], [1000, 1000 + Math.sin(a) * 330])} size={190} scale={out} />;
      })}
      <Title top={1530} delay={cue.word('Nature', 2)} size={58}>NATURE = WHAT IT IS</Title>
    </>
  );
};

const ShapeT: React.FC = () => {
  const cue = useCue();
  const form = cue.word('form', 3);
  const conc = cue.word('concentration', 3);
  return (
    <>
      <Background />
      <SpeedLines cy={1040} inner={320} opacity={0.6} />
      <Rasengan x={540} y={1040} r={220} compress={useRamp(form - 4, conc + 6, 0, 1, easeOutCubic)} />
      <Title top={1530} delay={cue.word('Shape', 3)} size={52}>SHAPE = FORM + MOVEMENT</Title>
      <Sfx at={conc} src="whoosh" volume={0.5} />
    </>
  );
};

const PureShape: React.FC = () => {
  const cue = useCue();
  const spin = cue.word('spinning', 4);
  const comp = cue.word('compressed', 4);
  const tight = useRamp(comp - 2, comp + 10, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <ActionLines opacity={0.25} />
      <Rasengan x={540} y={1040} r={interpolate(tight, [0, 1], [290, 240])} compress={0.6 + tight * 0.4} />
      <SfxText x={250} y={680} delay={spin} size={120} rotate={-8}>SPIN!</SfxText>
      <SfxText x={730} y={1430} delay={comp} size={104} rotate={6}>COMPRESS!</SfxText>
      <Tag top={1640} delay={2}>PURE SHAPE TRANSFORMATION</Tag>
      <Flash at={comp} strength={0.35} />
    </>
  );
};

const MinatoScene: React.FC = () => {
  const cue = useCue();
  const minato = cue.word('Minato', 5);
  const hand = cue.word('hand', 5);
  return (
    <>
      <Background />
      <SpeedLines cy={1000} inner={420} opacity={0.4} />
      <Stage y={600} width={700}>
        <Minato mouth="smile" />
      </Stage>
      <Rasengan x={880} y={1260} r={110} />
      <Tag top={1380} delay={minato}>4TH HOKAGE: MINATO</Tag>
      <Counter label="HAND SIGNS" value="0" delay={hand} top={1500} width={420} />
    </>
  );
};

const Unfinished: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const done = cue.word('completed', 6);
  const tries = interpolate(frame, [0, done - 6, done], [0, 0.45, 0.45], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <>
      <Background />
      <Stage x={300} y={540} width={520}>
        <Minato mouth="focused" eyes="serious" />
      </Stage>
      <Rasengan x={320} y={1290} r={150} />
      <SfxText x={545} y={1290} delay={4} size={130} rotate={0}>+</SfxText>
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <circle cx={790} cy={1290} r={140} fill="none" stroke="#16141f" strokeWidth={8} strokeDasharray="26 18" />
      </svg>
      <PopSymbol x={735} y={1180} delay={6}>?</PopSymbol>
      <Meter label="ADDING A NATURE" value={tries} delay={4} top={1560} />
      <WinStamp text="UNFINISHED" x={690} y={900} delay={done} rotate={8} />
    </>
  );
};

const NarutoDid: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const did = cue.word('did', 7);
  const wind = cue.word('wind', 7);
  const rs = cue.word('Rasenshuriken', 7);
  return (
    <>
      <Panel points={panelRect(36, 420, 1008, 640, 0, 40)} enter="left">
        <Background />
        <Stage x={540} y={470} width={440}>
          <Naruto mouth="determined" fierce={1} />
        </Stage>
        {[220, 860].map((x, i) => (
          <React.Fragment key={x}>
            {frame >= did + i * 4 + 4 && (
              <Stage x={x} y={540} width={320}>
                <Naruto mouth="grin" eyes="happy" />
              </Stage>
            )}
            <SmokePuff x={x} y={760} r={140} t={(frame - (did + i * 4)) / 18} />
          </React.Fragment>
        ))}
        <SfxText x={275} y={990} delay={wind - 6} size={58} rotate={-6}>CLONE: SHAPE</SfxText>
        <SfxText x={815} y={990} delay={wind} size={58} rotate={6}>CLONE: WIND</SfxText>
      </Panel>
      <Panel points={[[36, 1090], [1044, 1050], [1044, 1780], [36, 1780]]} enter="up" delay={rs - 8}>
        <Background />
        <SpeedLines cy={1440} inner={300} count={80} />
        <Rasenshuriken x={540} y={1450} r={250} blades={useRamp(rs - 4, rs + 10, 0, 1, easeOutCubic)} />
        <SfxText x={540} y={1160} delay={rs} size={110} rotate={-5}>RASENSHURIKEN!</SfxText>
      </Panel>
      <Flash at={rs} strength={0.5} />
      <Sfx at={rs} src="boom" volume={0.65} />
    </>
  );
};

const Hardest: React.FC = () => {
  const cue = useCue();
  const hard = cue.word('hardest', 8);
  const merge = useRamp(4, hard - 2, 0, 1, easeOutCubic);
  const merged = merge >= 1;
  return (
    <>
      <Background />
      <Title top={430} delay={2} size={64}>SHAPE + NATURE</Title>
      {!merged && (
        <>
          <Rasengan x={interpolate(merge, [0, 1], [260, 520])} y={1000} r={130} />
          <ElementIcon kind="wind" x={interpolate(merge, [0, 1], [820, 560])} y={1000} size={220} />
        </>
      )}
      {merged && <Rasenshuriken x={540} y={1000} r={230} />}
      <Meter label="DIFFICULTY" value={useRamp(6, hard + 6, 0.2, 1)} top={1440} />
      <Tag top={1640} delay={hard} color={ACCENT}>ONE OF THE HARDEST SKILLS</Tag>
      <Sfx at={hard - 2} src="boom" volume={0.5} />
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
        <Sasuke mouth="smirk" eyes="sharingan" />
      </Stage>
      <Title top={430} delay={2}>NEXT EPISODE</Title>
      <Tag top={600} delay={6}>NARUTO BASICS #8</Tag>
      <SfxText x={540} y={1690} delay={cue.word('bloodlines', 9)} size={84} rotate={-4}>BLOODLINE POWERS</SfxText>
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
    { line: 1, component: TwoWays },
    { line: 2, component: NatureT },
    { line: 3, component: ShapeT },
    { line: 4, component: PureShape },
    { line: 5, component: MinatoScene },
    { line: 6, component: Unfinished },
    { line: 7, component: NarutoDid, panel: false },
    { line: 8, component: Hardest },
    { line: 9, component: Next },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'element', line: 0 },
    { word: 'compressed', line: 4 },
    { word: 'Rasenshuriken', line: 7, boost: 1.6 },
    { word: 'hardest', line: 8 },
  ],
});
