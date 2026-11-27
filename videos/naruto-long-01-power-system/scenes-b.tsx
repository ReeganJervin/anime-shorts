import React from 'react';
import {
  ACCENT, AnimalBadge, Aura, Background, BloodPrints, ChakraPaper, ChidoriSpark, ELEMENTS, ElementIcon, Fireball, GateAura, Gauge, HandSign, Jiraiya, Kakashi,
  MANGA_SPOT, Meter, Naruto, NinjaFeet, Sakura, Sasuke, SealScroll, Sfx, SfxText, SmokePuff, SpeedLines, Stage, SummonToad, Tadpole, Tag, Title, TreeTrunk,
  WaterSurface, Wave, WinStamp, easeOutCubic, useCue, useCurrentFrame, useRamp, type SignName,
} from '../../src/kit';
import { At } from './scenes-a';

// Long video 1, wide (1920 x 1080). Chapters 4-6: summoning, chakra control, the five chakra natures.

// ---------------- chapter 4: summoning ----------------

export const C4a: React.FC = () => {
  const cue = useCue();
  const co = cue.word('contract', 42);
  return (
    <>
      <Background />
      <SealScroll x={960} y={420} w={1300} open={useRamp(co - 14, co + 6, 0, 1, easeOutCubic)} />
      <Title top={100} delay={2} size={80}>SUMMONING</Title>
      <Tag top={700} delay={co}>IT NEEDS A CONTRACT</Tag>
    </>
  );
};

export const C4b: React.FC = () => {
  const cue = useCue();
  const bl = cue.word('blood', 43);
  return (
    <>
      <Background />
      <SealScroll x={960} y={420} w={1300} open={1} />
      <BloodPrints x={960} y={430} spread={760} t={useRamp(bl - 10, bl + 20)} />
      <WinStamp text="SIGNED IN BLOOD" y={720} delay={bl + 4} rotate={-5} />
    </>
  );
};

export const C4c: React.FC = () => {
  const cue = useCue();
  const seq: SignName[] = ['boar', 'dog', 'bird', 'monkey', 'ram'];
  const words = ['Boar', 'Dog', 'Bird', 'Monkey', 'Ram'];
  const si = cue.word('side', 44);
  return (
    <>
      <Background />
      {seq.map((s, i) => (
        <At key={s} at={cue.word(words[i], 44) - 2}>
          <HandSign sign={s} x={300 + i * 330} y={330} size={260} />
          <SfxText x={300 + i * 330} y={520} size={56} rotate={0}>{words[i].toUpperCase()}</SfxText>
        </At>
      ))}
      <SmokePuff x={960} y={700} r={260} t={useRamp(si - 2, si + 16)} />
      <SfxText x={960} y={720} delay={si + 2} size={120} rotate={-5}>POOF!</SfxText>
      <Sfx at={si} src="whoosh" volume={0.5} />
    </>
  );
};

export const C4d: React.FC = () => {
  const cue = useCue();
  const to = cue.word('toad', 45);
  return (
    <>
      <Background />
      <Stage x={420} y={190} width={480}><Jiraiya mouth="grin" /></Stage>
      <Stage x={1500} y={240} width={440}><Naruto mouth="grin" /></Stage>
      <AnimalBadge kind="toad" x={960} y={400} size={300} label="TOAD CONTRACT" scale={useRamp(to - 4, to + 8, 0, 1, easeOutCubic)} />
    </>
  );
};

export const C4e: React.FC = () => {
  const cue = useCue();
  const pop = (w: string) => useRamp(cue.word(w, 46) - 4, cue.word(w, 46) + 8, 0, 1, easeOutCubic);
  const slug = pop('slugs');
  const snake = pop('snakes');
  const dogs = pop('dogs');
  return (
    <>
      <Background />
      <AnimalBadge kind="slug" x={420} y={400} size={320} label="TSUNADE" scale={slug} />
      <AnimalBadge kind="snake" x={960} y={400} size={320} label="OROCHIMARU" scale={snake} />
      <AnimalBadge kind="dog" x={1500} y={400} size={320} label="KAKASHI" scale={dogs} />
    </>
  );
};

export const C4f: React.FC = () => {
  const cue = useCue();
  const ch = cue.word('chakra', 47);
  const al = cue.word('all', 47);
  return (
    <>
      <Background />
      <SummonToad x={1380} y={860} size={700} t={0.9} />
      <Meter label="CHAKRA NEEDED" value={useRamp(ch - 4, al + 6, 0.2, 0.95)} delay={ch - 6} top={250} x={560} width={760} />
      <Tag top={520} delay={al} x={560} color={ACCENT}>ENOUGH TO SUMMON IT?</Tag>
    </>
  );
};

export const C4g: React.FC = () => {
  const cue = useCue();
  const ta = cue.word('tadpole', 48);
  return (
    <>
      <Background />
      <Stage x={520} y={190} width={500}><Naruto mouth="curious" eyes="dazed" /></Stage>
      <SmokePuff x={1340} y={560} r={220} t={useRamp(ta - 10, ta + 8)} />
      <At at={ta - 2}><Tadpole x={1340} y={620} size={130} /></At>
      <SfxText x={1340} y={380} delay={ta} size={110} rotate={-6}>...A TADPOLE?</SfxText>
    </>
  );
};

export const C4h: React.FC = () => {
  const cue = useCue();
  const nt = cue.word('Nine-Tails', 49);
  const gb = cue.word('Gamabunta', 49);
  const grow = useRamp(gb - 6, gb + 16, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <SpeedLines cx={1300} cy={500} inner={420} opacity={useRamp(gb - 4, gb + 4, 0, 0.6)} />
      <GateAura x={400} y={560} w={420} level={useRamp(nt - 6, nt + 10, 0, 8)} red />
      <Stage x={400} y={300} width={400}><Naruto mouth="determined" fierce={1} /></Stage>
      <SmokePuff x={1300} y={640} r={420} t={useRamp(gb - 8, gb + 14)} />
      <SummonToad x={1300} y={880} size={760} t={grow} />
      <SfxText x={1300} y={150} delay={gb + 4} size={120} rotate={-5} color={MANGA_SPOT}>GAMABUNTA!</SfxText>
      <Sfx at={gb} src="boom" volume={0.6} />
    </>
  );
};

// ---------------- chapter 5: chakra control ----------------

/** a tree trunk with feet walking up it; `climb` 0..1 */
const TreeClimb: React.FC<{ climb: number; glow?: number; x?: number }> = ({ climb, glow = 0, x = 960 }) => (
  <>
    <TreeTrunk x={x} width={300} top={40} bottom={980} />
    <NinjaFeet x={x - 150} y={760 - climb * 520} size={200} rotate={90} glow={glow} />
    <NinjaFeet x={x - 150} y={640 - climb * 520} size={200} rotate={90} glow={glow} />
  </>
);

export const C5a: React.FC = () => {
  const cue = useCue();
  const tr = cue.word('tree', 50);
  const ha = cue.word('hands', 50);
  return (
    <>
      <Background />
      <TreeClimb climb={useRamp(tr - 6, ha + 20, 0, 0.6)} x={700} />
      <PopSymbol2 x={1400} y={320} at={ha}>NO HANDS?</PopSymbol2>
    </>
  );
};

/** a big question/statement in SFX lettering */
const PopSymbol2: React.FC<{ x: number; y: number; at: number; children: string }> = ({ x, y, at, children }) => (
  <SfxText x={x} y={y} delay={at} size={120} rotate={-6}>{children}</SfxText>
);

export const C5b: React.FC = () => {
  const cue = useCue();
  const co = cue.word('control', 51);
  return (
    <>
      <Background />
      <TreeClimb climb={0.6} glow={useRamp(co - 6, co + 6)} x={700} />
      <SfxText x={1340} y={430} delay={co - 4} size={120} rotate={-4}>CHAKRA CONTROL</SfxText>
    </>
  );
};

export const C5c: React.FC = () => {
  const cue = useCue();
  const fe = cue.word('feet', 52);
  const st = cue.word('stick', 52);
  return (
    <>
      <Background />
      <TreeClimb climb={useRamp(fe - 6, st + 14, 0.2, 0.7)} glow={useRamp(fe - 4, fe + 6)} x={700} />
      <Tag top={320} delay={fe} x={1400}>CHAKRA TO THE FEET</Tag>
      <WinStamp text="STICK!" x={1400} y={540} delay={st} rotate={-6} />
    </>
  );
};

export const C5d: React.FC = () => {
  const cue = useCue();
  const ex = cue.word('exact', 53);
  return (
    <>
      <Background />
      <Gauge value={0.5} top={320} label="CHAKRA TO THE FEET" delay={2} width={1100} />
      <WinStamp text="EXACT" y={640} delay={ex} rotate={-5} />
    </>
  );
};

export const C5e: React.FC = () => {
  const cue = useCue();
  const sl = cue.word('slip', 54);
  const pu = cue.word('pushed', 54);
  const v = useRamp(sl - 10, sl, 0.5, 0.12) + useRamp(pu - 10, pu, 0, 0.76);
  return (
    <>
      <Background />
      <Gauge value={v} top={320} label="CHAKRA TO THE FEET" delay={-20} width={1100} />
      <SfxText x={500} y={640} delay={sl} size={120} rotate={-8}>SLIP!</SfxText>
      <SfxText x={1420} y={640} delay={pu} size={120} rotate={8} color={MANGA_SPOT}>PUSHED AWAY!</SfxText>
    </>
  );
};

export const C5f: React.FC = () => {
  const cue = useCue();
  const fi = cue.word('first', 55);
  return (
    <>
      <Background />
      <Stage x={400} y={200} width={460}><Kakashi eye="lazy" /></Stage>
      <Stage x={1300} y={180} width={520}><Sakura mouth="grin" eyes="happy" /></Stage>
      <Tag top={130} delay={cue.word('Seven', 55)} x={400}>TEAM SEVEN</Tag>
      <WinStamp text="FIRST!" x={1300} y={760} delay={fi} rotate={-8} />
    </>
  );
};

export const C5g: React.FC = () => {
  const cue = useCue();
  const ha = cue.word('harder', 56);
  return (
    <>
      <Background />
      <Stage x={460} y={220} width={460}><Naruto mouth="tired" eyes="tired" sweat={1} /></Stage>
      <Stage x={1460} y={220} width={460}><Sasuke mouth="determined" fierce={1} /></Stage>
      <Meter label="CHAKRA" value={0.95} delay={4} top={150} width={560} />
      <Meter label="CONTROL" value={useRamp(ha - 10, ha + 6, 0.6, 0.25)} delay={8} top={320} width={560} />
      <Tag top={560} delay={ha} color={ACCENT}>MUCH HARDER FOR THEM</Tag>
    </>
  );
};

export const C5h: React.FC = () => {
  const cue = useCue();
  const wa = cue.word('water', 57);
  const mo = cue.word('moving', 57);
  return (
    <>
      <Background />
      <WaterSurface x={960} y={700} wobble={useRamp(wa - 4, mo + 10, 0.2, 1)} />
      <NinjaFeet x={880} y={640} size={200} />
      <NinjaFeet x={1040} y={640} size={200} />
      <Tag top={180} delay={wa}>WALKING ON WATER</Tag>
      <SfxText x={960} y={420} delay={mo} size={110} rotate={-4}>IT KEEPS MOVING</SfxText>
    </>
  );
};

export const C5i: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const ad = cue.word('adjust', 58);
  const v = 0.5 + Math.sin(frame / 7) * 0.12 * useRamp(0, ad + 10, 1, 0.3);
  return (
    <>
      <Background />
      <WaterSurface x={960} y={760} wobble={0.8} />
      <NinjaFeet x={880} y={700} size={190} glow={0.8} />
      <NinjaFeet x={1040} y={700} size={190} glow={0.8} />
      <Gauge value={v} top={150} label="STEADY FLOW" delay={2} width={1000} />
      <Tag top={480} delay={ad} color={ACCENT}>ADJUST IT CONSTANTLY</Tag>
    </>
  );
};

export const C5j: React.FC = () => (
  <>
    <Background />
    <WaterSurface x={960} y={760} wobble={0.6} />
    <Stage x={600} y={150} width={480}><Jiraiya mouth="grin" /></Stage>
    <Stage x={1320} y={170} width={460}><Naruto mouth="determined" fierce={1} /></Stage>
  </>
);

export const C5k: React.FC = () => {
  const cue = useCue();
  const ca = cue.word("can't", 60);
  return (
    <>
      <Background />
      <Meter label="CHAKRA USED WELL" value={0.55} delay={2} top={200} width={1100} />
      <Meter label="CHAKRA WASTED" value={useRamp(ca - 10, ca + 6, 0.1, 0.45)} delay={6} top={380} width={1100} />
      <WinStamp text="WASTED" y={660} delay={ca} rotate={-6} />
    </>
  );
};

export const C5l: React.FC = () => {
  const cue = useCue();
  const ef = cue.word('efficiently', 61);
  return (
    <>
      <Background />
      <Meter label="CHAKRA USED WELL" value={useRamp(0, ef, 0.55, 0.95)} delay={-10} top={200} width={1100} />
      <Meter label="CHAKRA WASTED" value={useRamp(0, ef, 0.45, 0.05)} delay={-10} top={380} width={1100} />
      <Tag top={640} delay={cue.word('less', 61)}>WASTE LESS</Tag>
      <Tag top={760} delay={ef} color={ACCENT}>MORE EFFICIENT</Tag>
    </>
  );
};

export const C5m: React.FC = () => {
  const cue = useCue();
  const me = cue.word('medical', 62);
  return (
    <>
      <Background />
      <Aura x={620} y={560} rx={330} ry={300} power={useRamp(me - 8, me + 8)} color="#7ee0a1" />
      <Stage x={620} y={180} width={540}><Sakura mouth="determined" eyes="fierce" /></Stage>
      <SfxText x={1360} y={440} delay={me} size={130} rotate={-4}>MEDICAL NINJA</SfxText>
    </>
  );
};

// ---------------- chapter 6: the five chakra natures ----------------

export const C6a: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <At at={cue.word('fire', 63) - 3}><Fireball x={400} y={420} r={170} t={1} /></At>
      <At at={cue.word('water', 63) - 3}><Wave x={960} y={600} w={440} h={320} t={1} /></At>
      <At at={cue.word('lightning', 63) - 3}><ChidoriSpark x={1520} y={420} r={200} /></At>
    </>
  );
};

export const C6b: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={440} inner={340} opacity={0.4} />
      <Title top={360} delay={cue.word('nature', 64) - 4} size={110}>CHAKRA NATURE</Title>
    </>
  );
};

export const C6c: React.FC = () => {
  const cue = useCue();
  const fi = cue.word('elements', 65);
  return (
    <>
      <Background />
      {ELEMENTS.map((e, i) => {
        let at = fi + i * 4;
        try { at = Math.min(at, cue.word(e.id, 66) - 2); } catch { /* not in line 66 */ }
        return (
          <At key={e.id} at={at}>
            <ElementIcon kind={e.id} x={300 + i * 330} y={400} size={240} label />
          </At>
        );
      })}
      <Tag top={120} delay={fi}>FIVE BASIC ELEMENTS</Tag>
    </>
  );
};

export const C6d: React.FC = () => {
  const cue = useCue();
  const af = cue.word('affinity', 67);
  const tr = cue.word('training', 67);
  return (
    <>
      <Background />
      <Stage x={460} y={220} width={480}><Naruto mouth="grin" /></Stage>
      <ElementIcon kind="wind" x={1200} y={360} size={300} highlight />
      <Tag top={600} delay={af} x={1200}>A NATURAL AFFINITY</Tag>
      <Tag top={720} delay={tr} x={1200} color={ACCENT}>OTHERS CAN BE LEARNED</Tag>
    </>
  );
};

export const C6e: React.FC = () => {
  const cue = useCue();
  const pa = cue.word('paper', 68);
  return (
    <>
      <Background />
      <ChakraPaper x={960} y={420} w={380} t={useRamp(pa - 6, pa + 10, 0, 1)} reaction="none" />
      <Tag top={160} delay={pa}>CHAKRA PAPER</Tag>
    </>
  );
};

export const C6f: React.FC = () => {
  const cue = useCue();
  const react: [('fire' | 'wind' | 'lightning' | 'earth' | 'water'), string][] = [['fire', 'burn'], ['wind', 'splits'], ['lightning', 'wrinkle'], ['earth', 'crumble'], ['water', 'damp']];
  return (
    <>
      <Background />
      {react.map(([k, w], i) => {
        const at = cue.word(w, 69);
        return (
          <React.Fragment key={k}>
            <ChakraPaper x={240 + i * 360} y={380} w={250} reaction={k} t={useRamp(at - 4, at + 12)} />
            <SfxText x={240 + i * 360} y={680} delay={at} size={60} rotate={0}>{w.toUpperCase()}</SfxText>
          </React.Fragment>
        );
      })}
    </>
  );
};

export const C6g: React.FC = () => {
  const cue = useCue();
  const ha = cue.word('half', 70);
  const wi = cue.word('wind', 70);
  return (
    <>
      <Background />
      <Stage x={460} y={220} width={480}><Naruto mouth="grin" fierce={0.6} /></Stage>
      <ChakraPaper x={1260} y={360} w={340} reaction="wind" t={useRamp(ha - 8, ha + 8)} />
      <WinStamp text="WIND" x={1260} y={720} delay={wi} rotate={-6} />
    </>
  );
};

export const C6h: React.FC = () => {
  const cue = useCue();
  const fi = cue.word('Fire', 71);
  const li = cue.word('Lightning', 71);
  return (
    <>
      <Background />
      <Stage x={460} y={210} width={500}><Sasuke mouth="determined" eyes="sharingan" fierce={1} /></Stage>
      <ElementIcon kind="fire" x={1100} y={400} size={260} scale={useRamp(fi - 4, fi + 6, 0, 1, easeOutCubic)} label />
      <ElementIcon kind="lightning" x={1500} y={400} size={260} scale={useRamp(li - 4, li + 6, 0, 1, easeOutCubic)} label />
    </>
  );
};

export const C6i: React.FC = () => {
  const cue = useCue();
  const ch = cue.word('Chidori', 72);
  return (
    <>
      <Background />
      <Fireball x={560} y={420} r={200} t={1} />
      <ChidoriSpark x={1360} y={440} r={240} power={useRamp(ch - 6, ch + 6, 0.3, 1)} />
      <SfxText x={560} y={760} delay={2} size={80} rotate={-3}>FIREBALL</SfxText>
      <SfxText x={1360} y={760} delay={ch} size={80} rotate={3}>CHIDORI</SfxText>
    </>
  );
};

export const C6j: React.FC = () => {
  const cue = useCue();
  const li = cue.word('limit', 73);
  return (
    <>
      <Background />
      {ELEMENTS.map((e, i) => (
        <ElementIcon key={e.id} kind={e.id} x={300 + i * 330} y={360} size={220} highlight={i === 1} />
      ))}
      <WinStamp text="NOT A LIMIT" y={660} delay={li} rotate={-5} />
    </>
  );
};
