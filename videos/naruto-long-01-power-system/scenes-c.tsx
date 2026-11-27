import React from 'react';
import {
  AbsoluteFill, ACCENT, Background, ByakuganEye, ComboBadge, DustCube, ELEMENTS, ElementCycle, ElementIcon, EnergyOrb, FamilyTree, Fireball, IceMirrors, Inflow,
  Jiraiya, Kakashi, LavaBlob, MANGA_SPOT, Meter, Minato, Naruto, PopSymbol, PowerStack, Rasengan, Rasenshuriken, RockWall, RubberBall, Sasuke, SensorRings,
  Sfx, SfxText, SharinganEye, Slots, Splash, SpeedLines, Stage, StoneToad, Tag, Title, WaterBalloon, Wave, WindSlash, LightningBolt, WinStamp, WoodRoots,
  easeOutCubic, useCue, useCurrentFrame, useRamp, type Element,
} from '../../src/kit';
import { At, Op, STACK } from './scenes-a';

// Long video 1, wide (1920 x 1080). Chapters 7-11: which element beats which, shape vs nature and the Rasengan,
// Kekkei Genkai, natural energy, and the whole system.

// ---------------- chapter 7: which element beats which ----------------

export const C7a: React.FC = () => {
  const cue = useCue();
  const be = cue.word('beats', 74);
  return (
    <>
      <Background />
      <ElementCycle cx={960} cy={450} r={300} size={170} icons={useRamp(0, 14)} arrows={useRamp(be - 4, be + 30)} />
      <Tag top={60} delay={be} x={420}>ONE IT BEATS</Tag>
      <Tag top={60} delay={cue.word('loses', 74)} x={1500} color={ACCENT}>ONE IT LOSES TO</Tag>
    </>
  );
};

export const C7b: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={450} inner={420} opacity={0.3} />
      <ElementCycle cx={960} cy={450} r={300} size={170} />
      <SfxText x={960} y={460} delay={cue.word('five', 75)} size={110} rotate={-4}>A CIRCLE OF 5</SfxText>
    </>
  );
};

/** winner (left, big) beats loser (right, small): the ring in the corner lights the winner */
const Beats: React.FC<{ win: Element; lose: Element; line: number; why?: string; children?: React.ReactNode }> = ({ win, lose, line, why, children }) => {
  const cue = useCue();
  const winW = win === 'wind' ? 'Wind' : win === 'lightning' ? 'Lightning' : win === 'earth' ? 'Earth' : win === 'water' ? 'water' : 'Fire';
  const at = cue.word(winW, line);
  const k = useRamp(at - 2, at + 10, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <ElementIcon kind={win} x={460} y={400} size={320} scale={0.6 + 0.4 * k} highlight label />
      <SfxText x={900} y={400} delay={at + 4} size={110} rotate={-4} color={MANGA_SPOT}>BEATS</SfxText>
      <ElementIcon kind={lose} x={1320} y={400} size={220} scale={1 - 0.2 * k} label />
      {children}
      <ElementCycle cx={1700} cy={760} r={110} size={60} highlight={win} />
      {why && <Tag top={720} delay={at + 10} x={700}>{why}</Tag>}
    </>
  );
};

export const C7c: React.FC = () => <Beats win="fire" lose="wind" line={76} why="WIND FEEDS THE FLAMES" />;
export const C7d: React.FC = () => <Beats win="wind" lose="lightning" line={77} />;
export const C7e: React.FC = () => {
  const cue = useCue();
  const pi = cue.word('pierce', 78);
  return (
    <Beats win="lightning" lose="earth" line={78} why="PIERCES EARTH DEFENCES">
      <RockWall x={1320} y={640} w={300} h={180} crack={useRamp(pi - 2, pi + 10)} />
      <LightningBolt x1={1600} y1={110} x2={1320} y2={590} t={useRamp(pi - 6, pi)} />
    </Beats>
  );
};
export const C7f: React.FC = () => <Beats win="earth" lose="water" line={79} why="A WALL HOLDS BACK A FLOOD" />;
export const C7g: React.FC = () => <Beats win="water" lose="fire" line={80} why="WATER PUTS OUT FLAMES" />;

export const C7h: React.FC = () => {
  const cue = useCue();
  const sk = cue.word('skill', 81);
  return (
    <>
      <Background />
      <Fireball x={560} y={420} r={240} t={1} />
      <WindSlash x1={1500} y1={300} x2={1100} y2={460} t={0.6} count={3} />
      <Meter label="CHAKRA + SKILL" value={useRamp(sk - 10, sk + 6, 0.5, 0.95)} delay={4} top={650} x={560} width={720} />
      <WinStamp text="STRONGER WINS" x={1380} y={680} delay={sk} rotate={-6} />
    </>
  );
};

export const C7i: React.FC = () => {
  const cue = useCue();
  const lo = cue.word('lose', 82);
  return (
    <>
      <Background />
      <Fireball x={760} y={430} r={280} t={1} />
      <Wave x={1420} y={620} w={360} h={220} t={useRamp(0, lo, 1, 0.5)} />
      <Tag top={760} delay={lo} x={960}>SKILL BEATS THE RULES</Tag>
    </>
  );
};

export const C7j: React.FC = () => {
  const cue = useCue();
  const co = cue.word('combine', 83);
  return (
    <>
      <Background />
      {ELEMENTS.map((e, i) => (
        <ElementIcon key={e.id} kind={e.id} x={300 + i * 330} y={380} size={220} scale={useRamp(co - 8 + i * 3, co + i * 3, 0.4, 1, easeOutCubic)} />
      ))}
      <Tag top={640} delay={cue.word('options', 83)}>MORE OPTIONS IN BATTLE</Tag>
    </>
  );
};

export const C7k: React.FC = () => {
  const cue = useCue();
  const st = cue.word('stronger', 84);
  const big = useRamp(st - 4, st + 10, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <Stage x={300} y={220} width={420}><Naruto mouth="determined" fierce={1} /></Stage>
      <Stage x={1620} y={220} width={420}><Sasuke mouth="blow" eyes="sharingan" fierce={1} /></Stage>
      <WindSlash x1={520} y1={420} x2={900} y2={430} t={1} count={3} />
      <Fireball x={1060} y={430} r={150 + 110 * big} t={1} />
      <WinStamp text="TEAMWORK" x={960} y={760} delay={cue.word('team', 84)} rotate={-6} />
    </>
  );
};

// ---------------- chapter 8: shape vs nature, the Rasengan ----------------

const TwoWays: React.FC<{ litNature?: boolean; litShape?: boolean; delayA?: number; delayB?: number }> = ({ litNature, litShape, delayA = 2, delayB = 6 }) => (
  <>
    <Background />
    <SfxText x={500} y={160} delay={delayA} size={100} rotate={-3} color={litNature ? MANGA_SPOT : undefined}>NATURE</SfxText>
    <SfxText x={1420} y={160} delay={delayB} size={100} rotate={3} color={litShape ? MANGA_SPOT : undefined}>SHAPE</SfxText>
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
      <line x1={960} y1={90} x2={960} y2={860} stroke="#111" strokeWidth={8} strokeDasharray="30 20" />
    </svg>
  </>
);

export const C8a: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <TwoWays delayA={cue.word('second', 85) + 4} delayB={cue.word('second', 85) + 10} />
      <EnergyOrb x={500} y={460} r={160} kind="chakra" />
      <PopSymbol x={1420} y={460} delay={cue.word('second', 85)} size={220}>?</PopSymbol>
    </>
  );
};

export const C8b: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <TwoWays delayA={-10} delayB={-10} />
      <EnergyOrb x={500} y={460} r={160} kind="chakra" />
      <EnergyOrb x={1420} y={460} r={160} kind="chakra" />
      <SfxText x={960} y={760} delay={cue.word('two', 86)} size={110} rotate={-4}>2 WAYS</SfxText>
    </>
  );
};

export const C8c: React.FC = () => {
  const cue = useCue();
  const pr = cue.word('properties', 87);
  return (
    <>
      <TwoWays litNature delayA={-10} delayB={-10} />
      <At at={pr - 2}>
        <ElementIcon kind="fire" x={380} y={460} size={200} />
        <ElementIcon kind="wind" x={620} y={460} size={200} />
      </At>
      <Tag top={700} delay={pr} x={500}>CHANGES WHAT IT IS</Tag>
      <EnergyOrb x={1420} y={460} r={140} kind="chakra" scale={0.8} />
    </>
  );
};

export const C8d: React.FC = () => {
  const cue = useCue();
  const fo = cue.word('form', 88);
  return (
    <>
      <TwoWays litShape delayA={-10} delayB={-10} />
      <ElementIcon kind="fire" x={380} y={460} size={180} />
      <ElementIcon kind="wind" x={620} y={460} size={180} />
      <Rasengan x={1420} y={460} r={170} compress={useRamp(fo - 6, fo + 20, 0, 1)} />
      <Tag top={700} delay={fo} x={1420}>CHANGES ITS FORM</Tag>
    </>
  );
};

export const C8e: React.FC = () => {
  const cue = useCue();
  const sp = cue.word('spinning', 89);
  const co = cue.word('compressed', 89);
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={440} inner={320} opacity={0.35} />
      <Rasengan x={960} y={440} r={230} compress={useRamp(co - 6, co + 16, 0.2, 1)} />
      <Tag top={120} delay={sp} x={500}>SPINNING</Tag>
      <Tag top={120} delay={co} x={1420} color={ACCENT}>COMPRESSED</Tag>
    </>
  );
};

export const C8f: React.FC = () => {
  const cue = useCue();
  const ha = cue.word('hand', 90);
  const co = cue.word('control', 90);
  return (
    <>
      <Background />
      <Stage x={560} y={200} width={540}><Naruto mouth="determined" fierce={1} /></Stage>
      <Rasengan x={1300} y={460} r={190} />
      <WinStamp text="NO HAND SIGNS" x={1300} y={160} delay={ha} rotate={-6} />
      <Tag top={690} delay={co} x={1300} color={ACCENT}>PRECISE CHAKRA CONTROL</Tag>
    </>
  );
};

export const C8g: React.FC = () => {
  const cue = useCue();
  const ye = cue.word('years', 91);
  return (
    <>
      <Background />
      <Stage x={560} y={190} width={540}><Minato mouth="focused" eyes="serious" /></Stage>
      <Rasengan x={1300} y={320} r={150} />
      <Tag top={540} delay={cue.word('Minato', 91)} x={1300}>THE FOURTH HOKAGE</Tag>
      <WinStamp text="YEARS TO PERFECT" x={1300} y={730} delay={ye} rotate={-5} />
    </>
  );
};

export const C8h: React.FC = () => {
  const cue = useCue();
  const th = cue.word('three', 92);
  return (
    <>
      <Background />
      <Stage x={400} y={190} width={500}><Jiraiya mouth="grin" /></Stage>
      <Stage x={1520} y={210} width={460}><Naruto mouth="determined" /></Stage>
      <Slots count={3} filled={0} labels={['ROTATION', 'POWER', 'CONTROL']} top={360} width={720} delay={th} />
      <SfxText x={960} y={200} delay={th} size={110} rotate={-4}>3 STEPS</SfxText>
    </>
  );
};

export const C8i: React.FC = () => {
  const cue = useCue();
  const ro = cue.word('rotation', 93);
  const bu = cue.word('chakra', 93) - 4;
  const burst = useRamp(bu + 4, bu + 22);
  return (
    <>
      <Background />
      <Title top={80} delay={ro - 4} size={70}>STEP 1: ROTATION</Title>
      <WaterBalloon x={960} y={500} r={190} spin={useRamp(ro - 4, bu + 4)} burst={burst > 0 ? 1 : 0} />
      <Splash x={960} y={500} r={320} t={burst} />
      <SfxText x={1500} y={460} delay={bu + 4} size={120} rotate={8}>SPLASH!</SfxText>
    </>
  );
};

export const C8j: React.FC = () => {
  const cue = useCue();
  const po = cue.word('power', 94);
  const ba = cue.word('ball', 94);
  const burst = useRamp(ba, ba + 18);
  return (
    <>
      <Background />
      <Title top={80} delay={po - 4} size={70}>STEP 2: POWER</Title>
      <RubberBall x={960} y={500} r={170} squash={useRamp(po - 4, ba)} burst={burst} />
      <Splash x={960} y={500} r={300} t={burst} pieces />
      <SfxText x={1500} y={460} delay={ba} size={120} rotate={8} color={MANGA_SPOT}>BANG!</SfxText>
    </>
  );
};

export const C8k: React.FC = () => {
  const cue = useCue();
  const co = cue.word('control', 95);
  return (
    <>
      <Background />
      <Title top={80} delay={co - 4} size={70}>STEP 3: CONTROL</Title>
      <WaterBalloon x={960} y={500} r={210} />
      <Rasengan x={960} y={500} r={130} />
      <Tag top={780} delay={cue.word('popping', 95)}>ALL THAT POWER, HELD IN</Tag>
    </>
  );
};

export const C8l: React.FC = () => {
  const cue = useCue();
  const cp = cue.word('completed', 96);
  return (
    <>
      <Background />
      <Stage x={460} y={200} width={500}><Minato mouth="focused" eyes="serious" /></Stage>
      <Rasengan x={1060} y={430} r={150} />
      <Op x={1300} y={430} delay={6} size={79} />
      <PopSymbol x={1540} y={430} delay={cp} size={200}>?</PopSymbol>
      <Tag top={720} delay={cp} x={1300}>NEVER COMPLETED</Tag>
    </>
  );
};

export const C8m: React.FC = () => {
  const cue = useCue();
  const rs = cue.word('Rasenshuriken', 97);
  return (
    <>
      <Background />
      <SpeedLines cx={1300} cy={440} inner={340} opacity={0.4} />
      <Stage x={440} y={200} width={500}><Naruto mouth="grin" fierce={1} /></Stage>
      <Rasenshuriken x={1300} y={440} r={260} blades={useRamp(rs - 8, rs + 8, 0, 1, easeOutCubic)} />
      <SfxText x={1300} y={800} delay={rs} size={100} rotate={-4}>RASENSHURIKEN</SfxText>
      <Sfx at={rs} src="boom" volume={0.55} />
    </>
  );
};

export const C8n: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SfxText x={480} y={300} delay={2} size={110} rotate={-3}>SHAPE</SfxText>
      <Op x={960} y={300} delay={8} size={79} />
      <SfxText x={1440} y={300} delay={12} size={110} rotate={3}>NATURE</SfxText>
      <WinStamp text="THE HARDEST SKILL" y={600} delay={cue.word('hardest', 98)} rotate={-5} />
    </>
  );
};

// ---------------- chapter 9: Kekkei Genkai ----------------

export const C9a: React.FC = () => {
  const cue = useCue();
  const inh = cue.word('inherited', 99);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ transform: 'scale(0.72)', transformOrigin: '960px 60px' }}>
        <FamilyTree cx={960} top={180} t={useRamp(inh - 6, inh + 30)} />
      </AbsoluteFill>
      <WinStamp text="BORN WITH IT" x={1560} y={300} delay={cue.word('training', 99)} rotate={-8} />
    </>
  );
};

export const C9b: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={430} inner={360} opacity={0.4} />
      <Title top={330} delay={cue.word('Kekkei', 100) - 4} size={120}>KEKKEI GENKAI</Title>
      <Tag top={620} delay={cue.word('bloodlines', 100)}>PASSED DOWN THROUGH BLOODLINES</Tag>
    </>
  );
};

/** a + b = combo, with the combo's own picture on the right */
const Mix: React.FC<{ a: Element; b: Element; combo: 'wood' | 'ice' | 'lava'; line: number; word: string; who?: string; children?: React.ReactNode }> = ({ a, b, combo, line, word, who, children }) => {
  const cue = useCue();
  const at = cue.word(word, line);
  return (
    <>
      <Background />
      <ElementIcon kind={a} x={200} y={360} size={200} />
      <Op x={360} y={360} delay={0} size={65} />
      <ElementIcon kind={b} x={520} y={360} size={200} />
      <Op x={680} y={360} delay={at - 6} size={65} kind="=" />
      <ComboBadge kind={combo} x={860} y={360} size={220} scale={useRamp(at - 4, at + 8, 0, 1, easeOutCubic)} label />
      {children}
      {who && <Tag top={740} delay={at + 8} x={600}>{who}</Tag>}
    </>
  );
};

export const C9c: React.FC = () => {
  const cue = useCue();
  const ne = cue.word('new', 101);
  return (
    <>
      <Background />
      <ElementIcon kind="earth" x={560} y={400} size={240} />
      <Op x={760} y={400} delay={2} size={79} />
      <ElementIcon kind="water" x={960} y={400} size={240} />
      <Op x={1160} y={400} delay={ne - 6} size={79} kind="=" />
      <PopSymbol x={1380} y={400} delay={ne} size={220}>NEW</PopSymbol>
    </>
  );
};

export const C9d: React.FC = () => {
  const cue = useCue();
  const wo = cue.word('Wood', 102);
  return (
    <Mix a="earth" b="water" combo="wood" line={102} word="Wood" who="HASHIRAMA SENJU">
      <WoodRoots x={1500} ground={860} t={useRamp(wo, wo + 24)} height={720} />
    </Mix>
  );
};
export const C9e: React.FC = () => {
  const cue = useCue();
  const ic = cue.word('Ice', 103);
  return (
    <Mix a="wind" b="water" combo="ice" line={103} word="Ice" who="HAKU">
      <IceMirrors cx={1480} cy={460} t={useRamp(ic, ic + 20)} count={8} r={300} />
    </Mix>
  );
};
export const C9f: React.FC = () => {
  const cue = useCue();
  const la = cue.word('Lava', 104);
  return (
    <Mix a="fire" b="earth" combo="lava" line={104} word="Lava">
      <LavaBlob x={1480} y={460} r={240} t={useRamp(la, la + 20)} />
    </Mix>
  );
};

export const C9g: React.FC = () => {
  const cue = useCue();
  const th = cue.word('three', 105);
  const du = cue.word('Dust', 106);
  const to = cue.word('Tōta', 107);
  return (
    <>
      <Background />
      <ElementIcon kind="earth" x={240} y={330} size={180} scale={useRamp(th - 4, th + 4, 0, 1)} />
      <ElementIcon kind="wind" x={460} y={330} size={180} scale={useRamp(th, th + 8, 0, 1)} />
      <ElementIcon kind="fire" x={680} y={330} size={180} scale={useRamp(th + 4, th + 12, 0, 1)} />
      <DustCube x={1360} y={420} size={420} t={useRamp(du - 6, du + 12)} />
      <SfxText x={1360} y={130} delay={du} size={100} rotate={-4}>DUST RELEASE</SfxText>
      <WinStamp text="KEKKEI TŌTA" x={460} y={640} delay={to} rotate={-6} />
    </>
  );
};

export const C9h: React.FC = () => {
  const cue = useCue();
  const ey = cue.word('eyes', 108);
  return (
    <>
      <Background />
      <SharinganEye x={580} y={420} size={460} open={useRamp(ey - 6, ey + 6, 0.1, 1)} />
      <ByakuganEye x={1340} y={420} size={420} />
      <Tag top={720} delay={cue.word('unique', 108)}>UNIQUE ABILITIES</Tag>
    </>
  );
};

export const C9i: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SharinganEye x={580} y={400} size={420} />
      <ByakuganEye x={1340} y={400} size={400} />
      <SfxText x={580} y={720} delay={cue.word('Sharingan', 109)} size={80} rotate={-3}>SHARINGAN</SfxText>
      <SfxText x={1340} y={720} delay={cue.word('Byakugan', 109)} size={80} rotate={3}>BYAKUGAN</SfxText>
    </>
  );
};

export const C9j: React.FC = () => {
  const cue = useCue();
  const co = cue.word('copy', 110);
  return (
    <>
      <Background />
      <Stage x={460} y={200} width={500}><Kakashi eye="serious" sharingan /></Stage>
      <ComboBadge kind="wood" x={1300} y={400} size={260} label />
      <WinStamp text="CAN'T COPY IT" x={1300} y={720} delay={cue.word('Kekkei', 110)} rotate={-8} />
      <Tag top={130} delay={co} x={1300}>COPIES MANY JUTSU</Tag>
    </>
  );
};

export const C9k: React.FC = () => {
  const cue = useCue();
  const ne = cue.word('next', 111);
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={420} inner={300} opacity={0.4} />
      <SharinganEye x={960} y={420} size={560} />
      <PopSymbol x={1500} y={300} delay={cue.word('is', 111)} size={220}>?</PopSymbol>
      <Tag top={760} delay={ne}>THE NEXT VIDEO</Tag>
    </>
  );
};

// ---------------- chapter 10: natural energy ----------------

export const C10a: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <Inflow x={960} y={470} count={60} colors={['#111111', '#d6262f', '#111111']} from={0} />
      <Stage x={960} y={230} width={440}><Naruto mouth="determined" eyes="happy" /></Stage>
      <Tag top={120} delay={cue.word('all', 112)}>NOT FROM INSIDE YOU</Tag>
    </>
  );
};

export const C10b: React.FC = () => {
  const cue = useCue();
  const na = cue.word('natural', 113);
  return (
    <>
      <Background />
      <Inflow x={960} y={470} count={80} colors={['#111111', '#d6262f', '#111111']} from={-30} />
      <Stage x={960} y={230} width={440}><Naruto mouth="determined" eyes="happy" /></Stage>
      <Title top={120} delay={na} size={90}>NATURAL ENERGY</Title>
    </>
  );
};

export const C10c: React.FC = () => {
  const cue = useCue();
  const sa = cue.word('Sage', 114);
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={430} inner={360} opacity={useRamp(sa - 4, sa + 6, 0, 0.6)} />
      <Stage x={960} y={180} width={560}><Naruto mouth="determined" eyes={useCurrentFrame() >= sa ? 'sage' : 'happy'} fierce={1} /></Stage>
      <SfxText x={960} y={800} delay={sa} size={130} rotate={-4}>SAGE MODE</SfxText>
      <Sfx at={sa} src="boom" volume={0.5} />
    </>
  );
};

export const C10d: React.FC = () => {
  const cue = useCue();
  const se = cue.word('sensory', 115);
  return (
    <>
      <Background />
      <SensorRings x={600} y={460} r={640} t={useRamp(se - 6, se + 16)} dots={[[1300, 260], [1600, 600], [1200, 700]]} />
      <Stage x={600} y={200} width={520}><Naruto mouth="determined" eyes="sage" fierce={1} /></Stage>
      <Tag top={130} delay={cue.word('stronger', 115)} x={1400}>STRONGER · FASTER</Tag>
      <Tag top={250} delay={se} x={1400} color={ACCENT}>SENSES EVERYTHING</Tag>
    </>
  );
};

export const C10e: React.FC = () => {
  const cue = useCue();
  const da = cue.word('dangerous', 116);
  return (
    <>
      <Background dim={0.2} />
      <Stage x={960} y={200} width={500}><Naruto mouth="determined" eyes="sage" /></Stage>
      <WinStamp text="DANGEROUS" y={760} delay={da} rotate={-6} />
    </>
  );
};

export const C10f: React.FC = () => {
  const cue = useCue();
  const st = cue.word('still', 117);
  return (
    <>
      <Background />
      <Inflow x={960} y={480} count={50} colors={['#111111', '#d6262f', '#111111']} from={-20} />
      <Stage x={960} y={250} width={440}><Naruto mouth="determined" eyes="happy" /></Stage>
      <WinStamp text="STAY STILL" x={1520} y={380} delay={st} rotate={-8} />
    </>
  );
};

export const C10g: React.FC = () => {
  const cue = useCue();
  const to = cue.word('toad', 118);
  const sto = cue.word('stone', 118);
  return (
    <>
      <Background />
      <StoneToad x={960} y={860} size={560} stone={useRamp(to, sto + 6)} />
      <SfxText x={400} y={300} delay={to} size={100} rotate={-6}>TOAD...</SfxText>
      <SfxText x={1520} y={300} delay={sto} size={100} rotate={6} color={MANGA_SPOT}>...STONE!</SfxText>
    </>
  );
};

export const C10h: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <StoneToad x={960} y={860} size={300} stone={0} />
      <Stage x={460} y={200} width={480}><Jiraiya mouth="grin" /></Stage>
      <Stage x={1460} y={200} width={480}><Naruto mouth="grin" eyes="sage" /></Stage>
      <Tag top={110} delay={cue.word('Myōboku', 119)}>MOUNT MYŌBOKU</Tag>
    </>
  );
};

// ---------------- chapter 11: the whole system ----------------

const RECAP = ['CHAKRA', 'HAND SIGNS', 'CONTROL', 'NATURE + SHAPE', 'BLOODLINES', 'NATURAL ENERGY'];

/** the recap stack, lit block `lit` */
const Recap: React.FC<{ lit: number; tag?: string; tagAt?: number }> = ({ lit, tag, tagAt = 0 }) => (
  <>
    <Background />
    <PowerStack labels={RECAP} x={960} bottom={860} built={6} lit={lit} />
    {tag && <Tag top={120} delay={tagAt} x={400}>{tag}</Tag>}
  </>
);

export const C11a: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <PowerStack labels={RECAP} x={960} bottom={860} built={useRamp(0, cue.line(121), 0, 6)} />
    </>
  );
};
export const C11b: React.FC = () => <Recap lit={0} tag="PHYSICAL + SPIRITUAL" tagAt={10} />;
export const C11c: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  return <Recap lit={frame >= cue.word('well', 122) ? 2 : 1} tag="+ A CONTRACT FOR AN ALLY" tagAt={cue.word('ally', 122)} />;
};
export const C11d: React.FC = () => <Recap lit={3} tag="AN ELEMENT · A FORM" tagAt={10} />;
export const C11e: React.FC = () => <Recap lit={4} tag="NO ONE ELSE CAN LEARN" tagAt={10} />;
export const C11f: React.FC = () => <Recap lit={5} tag="FOR THE FEW WHO MASTER IT" tagAt={10} />;

export const C11g: React.FC = () => {
  const cue = useCue();
  const fo = cue.word('foundations', 126);
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={440} inner={340} opacity={0.4} />
      <Stage x={960} y={180} width={520}><Naruto mouth="grin" fierce={0.6} /></Stage>
      {ELEMENTS.map((e, i) => (
        <ElementIcon key={e.id} kind={e.id} x={[260, 520, 1400, 1660, 960][i]} y={[300, 640, 640, 300, 120][i]} size={160} />
      ))}
      <WinStamp text="THE FOUNDATIONS" y={800} delay={fo} rotate={-5} />
    </>
  );
};

export const C11h: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={420} inner={380} opacity={0.35} />
      <Title top={260} delay={cue.word('Hissatsu', 127) - 4} size={130}>HISSATSU ANIME</Title>
      <Tag top={520} delay={cue.word('like', 127)}>LIKE · SUBSCRIBE</Tag>
    </>
  );
};

export const C11i: React.FC = () => {
  const cue = useCue();
  const sh = cue.word('Sharingan', 128);
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={400} inner={320} opacity={0.4} />
      <SharinganEye x={960} y={380} size={520} open={useRamp(sh - 6, sh + 6, 0.1, 1)} />
      <SfxText x={960} y={740} delay={sh} size={110} rotate={-4}>NEXT: EVERY SHARINGAN POWER</SfxText>
      <Sfx at={sh} src="boom" volume={0.55} />
    </>
  );
};

