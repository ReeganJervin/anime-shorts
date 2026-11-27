import React from 'react';
import {
  ACCENT, AbsoluteFill, Background, ByakuganEye, ChakraHelix, ComboBadge, ElementIcon, FamilyTree, Flash, IceMirrors, LavaBlob, Naruto, Panel,
  SharinganEye, Sfx, SfxText, SpeedLines, Stage, Tag, Title, WinStamp, WoodRoots, defineVideo, easeOutCubic, panelRect, useCue, useCurrentFrame,
  useRamp, type Combo, type Element,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Naruto Basics #8 (final): Kekkei Genkai. Each scene starts when its script line (0-based) is spoken.

/** "A + B = COMBO" row near the top of a scene. */
const Equation: React.FC<{ a: Element; b: Element; combo: Combo; at: number }> = ({ a, b, combo, at }) => {
  const inA = useRamp(0, 8, 0, 1, easeOutCubic);
  const inB = useRamp(4, 12, 0, 1, easeOutCubic);
  const inC = useRamp(at - 2, at + 8, 0, 1, easeOutCubic);
  return (
    <>
      <ElementIcon kind={a} x={170} y={530} size={180} scale={inA} />
      <SfxText x={310} y={530} delay={4} size={110} rotate={0}>+</SfxText>
      <ElementIcon kind={b} x={450} y={530} size={180} scale={inB} />
      <SfxText x={600} y={530} delay={at - 4} size={110} rotate={0}>=</SfxText>
      <ComboBadge kind={combo} x={820} y={510} size={230} scale={inC} />
    </>
  );
};

const Hook: React.FC = () => {
  const cue = useCue();
  const inh = cue.word('inherited', 0);
  return (
    <>
      <Background />
      <FamilyTree top={560} t={useRamp(0, 24)} glow={useRamp(inh - 2, inh + 6)} />
      <SfxText x={540} y={1490} delay={inh} size={110} rotate={-4}>BORN WITH IT</SfxText>
      <Tag top={1640} delay={8}>NARUTO BASICS #8: FINAL</Tag>
    </>
  );
};

const Bloodline: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <ChakraHelix x={540} y={1080} h={760} t={useRamp(0, 26)} />
      <Title top={430} delay={cue.word('Kekkei', 1) - 2}>KEKKEI GENKAI</Title>
      <Tag top={1600} delay={cue.word('bloodlines', 1)} color={ACCENT}>PASSED DOWN THROUGH BLOODLINES</Tag>
    </>
  );
};

const TwoToOne: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const two = cue.word('two', 2);
  const nw = cue.word('new', 2);
  const slide = useRamp(two, nw, 0, 1, easeOutCubic);
  const merged = frame >= nw;
  return (
    <>
      <Background />
      <SpeedLines cy={1050} inner={320} opacity={0.5} />
      {!merged ? (
        <>
          <ElementIcon kind="earth" x={300 + slide * 200} y={1050} size={250} />
          <ElementIcon kind="water" x={780 - slide * 200} y={1050} size={250} />
        </>
      ) : (
        <ComboBadge kind="wood" x={540} y={1050} size={320} label={false} />
      )}
      <SfxText x={540} y={1430} delay={nw} size={130} rotate={-4}>NEW NATURE!</SfxText>
      <Flash at={nw} strength={0.45} />
      <Sfx at={nw} src="boom" volume={0.45} />
    </>
  );
};

const Wood: React.FC = () => {
  const cue = useCue();
  const wood = cue.word('Wood', 3);
  const hashi = cue.word('Hashirama', 3);
  return (
    <>
      <Background />
      <Equation a="earth" b="water" combo="wood" at={wood} />
      <WoodRoots x={540} ground={1620} t={useRamp(wood - 2, hashi + 10)} height={800} />
      <Tag top={1670} delay={hashi}>1ST HOKAGE: HASHIRAMA SENJU</Tag>
      <Sfx at={wood} src="boom" volume={0.5} />
    </>
  );
};

const Ice: React.FC = () => {
  const cue = useCue();
  const ice = cue.word('Ice', 4);
  const haku = cue.word('Haku', 4);
  return (
    <>
      <Background />
      <Equation a="wind" b="water" combo="ice" at={ice} />
      <IceMirrors cx={540} cy={1400} t={useRamp(ice - 2, haku + 12)} r={380} />
      <Tag top={1670} delay={haku}>HAKU'S ICE MIRRORS</Tag>
    </>
  );
};

const Lava: React.FC = () => {
  const cue = useCue();
  const lava = cue.word('Lava', 5);
  return (
    <>
      <Background />
      <Equation a="fire" b="earth" combo="lava" at={lava} />
      <LavaBlob x={540} y={1200} r={260} t={useRamp(lava - 2, lava + 14, 0, 1, easeOutCubic)} />
      <SfxText x={800} y={980} delay={lava + 6} size={120} rotate={8}>BLOOP!</SfxText>
      <Tag top={1640} delay={lava + 4}>LAVA RELEASE</Tag>
    </>
  );
};

const Unique: React.FC = () => {
  const cue = useCue();
  const uni = cue.word('unique', 6);
  const eyes = cue.word('eyes', 6);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ opacity: 1 - useRamp(uni, uni + 10, 0, 0.7) }}>
        <ChakraHelix x={540} y={1000} h={700} />
      </AbsoluteFill>
      <SfxText x={540} y={560} delay={2} size={90} rotate={-4}>NOT ALWAYS ELEMENTS</SfxText>
      <Tag top={1180} delay={uni}>UNIQUE ABILITIES</Tag>
      <AbsoluteFill style={{ opacity: useRamp(eyes - 2, eyes + 6) }}>
        <SharinganEye x={300} y={1450} size={380} />
        <ByakuganEye x={790} y={1450} size={330} />
      </AbsoluteFill>
    </>
  );
};

const Eyes: React.FC = () => {
  const cue = useCue();
  const shar = cue.word('Sharingan', 7);
  const bya = cue.word('Byakugan', 7);
  return (
    <>
      <Panel points={panelRect(36, 390, 1008, 680, 0, 40)} enter="left" delay={shar - 6}>
        <Background tone={0.3} />
        <SpeedLines cy={720} inner={260} count={80} />
        <SharinganEye x={540} y={720} size={760} open={useRamp(shar - 4, shar + 6, 0.1, 1, easeOutCubic)} />
        <Tag top={970} delay={shar + 4}>UCHIHA: SHARINGAN</Tag>
      </Panel>
      <Panel points={[[36, 1100], [1044, 1060], [1044, 1780], [36, 1780]]} enter="up" delay={bya - 6}>
        <Background tone={0.3} />
        <ByakuganEye x={540} y={1430} size={620} veins={useRamp(bya, bya + 12)} />
        <Tag top={1680} delay={bya + 4}>HYŪGA: BYAKUGAN</Tag>
      </Panel>
      <Sfx at={shar} src="boom" volume={0.55} />
    </>
  );
};

const NoCopy: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const copy = cue.word('copy', 8);
  const kg = cue.word('Kekkei', 8);
  const scan = (frame % 30) / 30;
  return (
    <>
      <Background />
      <SharinganEye x={300} y={950} size={420} />
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        {frame >= copy - 4 && <path d={`M 400 950 L 700 ${870 + scan * 160}`} stroke="#d6262f" strokeWidth={6} strokeDasharray="20 14" />}
      </svg>
      <ComboBadge kind="wood" x={810} y={950} size={260} label={false} />
      <SfxText x={540} y={640} delay={copy} size={110} rotate={-5}>COPY...?</SfxText>
      <WinStamp text="CAN'T COPY!" y={1400} delay={kg} rotate={-8} />
      <Sfx at={kg} src="boom" volume={0.55} />
    </>
  );
};

const Complete: React.FC = () => {
  const cue = useCue();
  const shar = cue.word('Sharingan', 9);
  return (
    <>
      <Background />
      <SpeedLines cy={1150} inner={420} opacity={0.6} />
      <WinStamp text="BASICS COMPLETE" y={620} delay={4} rotate={-6} />
      <SharinganEye x={540} y={1150} size={720} open={useRamp(shar - 4, shar + 8, 0.1, 1, easeOutCubic)} />
      <SfxText x={540} y={1650} delay={shar} size={96} rotate={-4}>NEXT: THE SHARINGAN</SfxText>
      <Sfx at={shar} src="boom" volume={0.5} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <SpeedLines cy={1150} inner={440} opacity={0.6} />
    <Stage>
      <Naruto mouth="grin" eyes="happy" />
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
    { line: 1, component: Bloodline },
    { line: 2, component: TwoToOne },
    { line: 3, component: Wood },
    { line: 4, component: Ice },
    { line: 5, component: Lava },
    { line: 6, component: Unique },
    { line: 7, component: Eyes, panel: false },
    { line: 8, component: NoCopy },
    { line: 9, component: Complete },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'bloodlines', line: 1 },
    { word: 'Wood', line: 3 },
    { word: 'Sharingan', line: 7, boost: 1.6 },
    { word: 'Kekkei', line: 8 },
  ],
});
