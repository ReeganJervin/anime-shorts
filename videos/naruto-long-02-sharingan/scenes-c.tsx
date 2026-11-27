import React from 'react';
import {
  ACCENT, ActionLines, Background, BirdFlock, BlackFlames, BloodTear, Bust, ByakuganEye, ChakraDrain, ChakraNetwork, ChidoriSpark, Counter, CrescentMoon,
  EyeArm, IllusionWarp, Itachi, Kakashi, KamuiVortex, Kunai, LightningBolt, LoopArrows, MANGA_SPOT, MangekyoEye, Meter, PredictGhosts, Rasenshuriken,
  RinneganEye, Sasuke, Scoreboard, SfxText, SharinganEye, SpeedLines, SplitMountain, Stage, StormCloud, SunSymbol, SusanooWarrior, TargetPost, Tag, Title,
  TotsukaBlade, TunnelVision, UchihaCrest, VisionCircle, WinStamp, XrayWall, YataMirror, Balance, easeOutCubic, useCue, useCurrentFrame, useRamp,
} from '../../src/kit';
import { At, Op } from './scenes-a';

// Long video 2, wide (1920 x 1080). Chapters 7-11: Susanoo, Izanagi and Izanami, Chidori, Sharingan vs Byakugan, the price of power.

/** a dashed line splitting the panel, with a label on each side */
const Split: React.FC<{ left: string; right: string; delay?: number }> = ({ left, right, delay = 0 }) => (
  <>
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
      <path d="M 960 80 L 960 820" stroke="#16141f" strokeWidth={6} strokeDasharray="22 16" />
    </svg>
    <SfxText x={500} y={130} delay={delay} size={90} rotate={-3}>{left}</SfxText>
    <SfxText x={1420} y={130} delay={delay + 4} size={90} rotate={3}>{right}</SfxText>
  </>
);

// ---------------- chapter 7: Susanoo ----------------

export const C7a: React.FC = () => {
  const cue = useCue();
  const pr = cue.word('protects', 77);
  return (
    <>
      <Background />
      <SusanooWarrior x={960} y={860} size={620} stage={useRamp(0, pr + 6, 0.2, 4)} />
      <Stage x={960} y={540} width={220}><Itachi eyes="sharingan" /></Stage>
      <SfxText x={380} y={170} delay={4} size={120} rotate={-5}>SUSANOO</SfxText>
      <Tag top={300} delay={pr} x={1560}>A WARRIOR OF CHAKRA</Tag>
    </>
  );
};

export const C7b: React.FC = () => {
  const cue = useCue();
  const am = cue.word('Amaterasu', 78);
  const ts = cue.word('Tsukuyomi', 78);
  const br = cue.word('brother', 78);
  const st = cue.word('storm', 78);
  return (
    <>
      <Background />
      <SunSymbol x={400} y={380} r={150} t={useRamp(am - 4, am + 8)} />
      <At at={ts - 4}><CrescentMoon x={960} y={380} r={150} /></At>
      <At at={br - 4}><StormCloud x={1520} y={380} size={320} /></At>
      <Tag top={600} delay={am} x={400}>SUN: AMATERASU</Tag>
      <Tag top={600} delay={ts} x={960}>MOON: TSUKUYOMI</Tag>
      <Tag top={600} delay={st} x={1520} color={ACCENT}>STORM: SUSANOO</Tag>
    </>
  );
};

export const C7c: React.FC = () => {
  const cue = useCue();
  const bo = cue.word('both', 79);
  return (
    <>
      <Background />
      <MangekyoEye x={560} y={380} size={460} />
      <Op x={960} y={380} delay={bo - 4} size={70} />
      <MangekyoEye x={1360} y={380} size={460} scale={useRamp(bo - 4, bo + 8, 0, 1, easeOutCubic)} />
      <Tag top={660} delay={bo}>MANGEKYŌ IN BOTH EYES</Tag>
    </>
  );
};

export const C7d: React.FC = () => {
  const cue = useCue();
  const ri = cue.word('ribs', 80);
  const sk = cue.word('skeleton', 80);
  const wa = cue.word('warrior', 80);
  return (
    <>
      <Background />
      <SusanooWarrior x={400} y={760} size={440} stage={useRamp(ri - 4, ri + 10, 0, 1)} />
      <SusanooWarrior x={960} y={760} size={440} stage={useRamp(sk - 4, sk + 10, 0, 2)} />
      <SusanooWarrior x={1520} y={760} size={440} stage={useRamp(wa - 4, wa + 14, 0, 4)} />
      <Tag top={130} delay={ri} x={400}>1. RIBS</Tag>
      <Tag top={130} delay={sk} x={960}>2. SKELETON</Tag>
      <Tag top={130} delay={wa} x={1520} color={ACCENT}>3. ARMOURED WARRIOR</Tag>
    </>
  );
};

export const C7e: React.FC = () => {
  const cue = useCue();
  const pe = cue.word('Perfect', 81);
  const mo = cue.word('mountains', 81);
  return (
    <>
      <Background />
      <SusanooWarrior x={560} y={860} size={560} stage={4} perfect sword={useRamp(mo - 10, mo, -30, 60)} />
      <SplitMountain x={1420} y={820} w={660} cut={useRamp(mo - 2, mo + 14)} />
      <SfxText x={560} y={130} delay={pe} size={100} rotate={-4}>PERFECT SUSANOO</SfxText>
    </>
  );
};

export const C7f: React.FC = () => {
  const cue = useCue();
  const ap = cue.word('appearance', 82);
  const we = cue.word('weapons', 82);
  const st = cue.word('style', 82);
  return (
    <>
      <Background />
      <SusanooWarrior x={400} y={800} size={460} stage={4} />
      <SusanooWarrior x={960} y={800} size={460} stage={4} color="#7b7b86" sword={20} />
      <SusanooWarrior x={1520} y={800} size={460} stage={4} color="#3a3a46" perfect />
      <Tag top={130} delay={ap} x={400}>LOOKS</Tag>
      <Tag top={130} delay={we} x={960}>WEAPONS</Tag>
      <Tag top={130} delay={st} x={1520}>FIGHTING STYLE</Tag>
    </>
  );
};

export const C7g: React.FC = () => {
  const cue = useCue();
  const to = cue.word('Totsuka', 83);
  const se = cue.word('seals', 83);
  const ya = cue.word('Yata', 83);
  const sh = cue.word('shield', 83);
  return (
    <>
      <Background />
      <TotsukaBlade x={560} y={820} size={640} t={useRamp(to - 4, to + 14)} />
      <YataMirror x={1380} y={400} r={210} t={useRamp(ya - 4, ya + 10)} />
      <Tag top={130} delay={se} x={560}>TOTSUKA: SEALS WHAT IT PIERCES</Tag>
      <Tag top={700} delay={sh} x={1380} color={ACCENT}>YATA MIRROR: A SHIELD</Tag>
    </>
  );
};

export const C7h: React.FC = () => {
  const cue = useCue();
  const ha = cue.word('hardest', 84);
  const frame = useCurrentFrame();
  const k = ((frame % 36) / 36);
  return (
    <>
      <Background />
      <SusanooWarrior x={720} y={880} size={680} stage={4} />
      <YataMirror x={1180} y={440} r={190} t={1} hit={k < 0.3 ? 1 - k / 0.3 : 0} />
      <Kunai x={1800 - Math.min(1, k * 1.6) * 460} y={440} size={200} angle={180} opacity={k < 0.7 ? 1 : 0} />
      <WinStamp text="HARDEST TO BREAK" x={1300} y={740} delay={ha} rotate={-5} />
    </>
  );
};

export const C7i: React.FC = () => {
  const cue = useCue();
  const pr = cue.word('price', 85);
  return (
    <>
      <Background />
      <SusanooWarrior x={960} y={860} size={680} stage={4} opacity={0.5} />
      <WinStamp text="A HEAVY PRICE" y={440} delay={pr} rotate={-6} />
    </>
  );
};

export const C7j: React.FC = () => {
  const cue = useCue();
  const ch = cue.word('chakra', 86);
  const us = cue.word('user', 86);
  return (
    <>
      <Background />
      <SusanooWarrior x={520} y={880} size={620} stage={4} opacity={0.55} />
      <Stage x={520} y={460} width={300}><Sasuke mouth="determined" eyes="sharingan" fierce={1} /></Stage>
      <ChakraDrain x={520} y={600} spread={360} t={useRamp(ch - 6, ch + 6)} />
      <Meter label="CHAKRA" value={useRamp(ch - 2, ch + 24, 1, 0.3)} delay={ch - 4} top={300} x={1380} width={640} />
      <Meter label="STRAIN ON THE USER" value={useRamp(us - 2, us + 16, 0.2, 0.9)} delay={us - 4} top={420} x={1380} width={640} />
    </>
  );
};

export const C7k: React.FC = () => {
  const cue = useCue();
  const de = cue.word('defence', 87);
  const ex = cue.word('exhausting', 87);
  return (
    <>
      <Background />
      <Split left="STRONGEST DEFENCE" right="MOST EXHAUSTING" delay={de} />
      <SusanooWarrior x={500} y={820} size={480} stage={4} />
      <Meter label="STAMINA" value={useRamp(ex - 4, ex + 16, 0.6, 0.05)} delay={ex - 4} top={420} x={1420} width={620} />
    </>
  );
};

// ---------------- chapter 8: Izanagi and Izanami ----------------

export const C8a: React.FC = () => {
  const cue = useCue();
  const fo = cue.word('forbidden', 88);
  const ig = cue.word('Izanagi', 88);
  const im = cue.word('Izanami', 88);
  return (
    <>
      <Background />
      <UchihaCrest x={960} y={330} size={340} />
      <WinStamp text="FORBIDDEN" y={330} delay={fo} rotate={-10} />
      <SfxText x={520} y={660} delay={ig} size={110} rotate={-4}>IZANAGI</SfxText>
      <SfxText x={1400} y={660} delay={im} size={110} rotate={4} color={MANGA_SPOT}>IZANAMI</SfxText>
    </>
  );
};

export const C8b: React.FC = () => {
  const cue = useCue();
  const bl = cue.word('blurs', 89);
  return (
    <>
      <Background />
      <IllusionWarp power={useRamp(bl - 4, bl + 20, 0, 0.7)} cx={1420} cy={460} />
      <Split left="REALITY" right="ILLUSION" delay={2} />
      <Bust x={500} y={500} size={420} />
      <Bust x={1420} y={500} size={420} opacity={0.45} />
      <Tag top={720} delay={bl}>THE LINE BLURS</Tag>
    </>
  );
};

export const C8c: React.FC = () => {
  const cue = useCue();
  const re = cue.word('reality', 90);
  const un = cue.word('undoing', 90);
  // a kunai flies in, then runs backwards out again as the injury is undone
  const k = useRamp(re - 10, re + 4) - useRamp(un - 4, un + 14);
  return (
    <>
      <Background />
      <Bust x={760} y={480} size={480} />
      <Kunai x={1700 - k * 840} y={420} size={220} angle={180} />
      <SfxText x={1380} y={700} delay={un} size={110} rotate={-4} color={MANGA_SPOT}>UNDONE!</SfxText>
      <Tag top={130} delay={re}>REALITY TURNED INTO ILLUSION</Tag>
    </>
  );
};

export const C8d: React.FC = () => {
  const cue = useCue();
  const it = cue.word('itself', 91);
  const bl = cue.word('blind', 91);
  return (
    <>
      <Background />
      <SharinganEye x={960} y={380} size={620} open={useRamp(bl - 10, bl + 4, 1, 0.06)} />
      <Tag top={130} delay={it}>THE PRICE: THE EYE ITSELF</Tag>
      <WinStamp text="BLIND FOREVER" y={680} delay={bl} rotate={-6} />
    </>
  );
};

export const C8e: React.FC = () => {
  const cue = useCue();
  const te = cue.word('ten', 92);
  const ag = cue.word('again', 92);
  const ag2 = cue.word('again', 92, 1);
  const closed = Math.floor(useRamp(ag - 6, ag2 + 20, 0, 6));
  return (
    <>
      <Background />
      <Bust x={260} y={480} size={380} name="DANZŌ" eyes="one" />
      <EyeArm x={460} y={420} length={1220} closed={closed} scale={useRamp(te - 8, te + 4, 0, 1, easeOutCubic)} />
      <Counter label="SHARINGAN IN HIS ARM" value="10" delay={te} top={70} width={520} />
      <SfxText x={1300} y={680} delay={ag} size={100} rotate={-4}>AGAIN... AND AGAIN</SfxText>
    </>
  );
};

export const C8f: React.FC = () => {
  const cue = useCue();
  const iz = cue.word('Izanami', 93);
  const mi = cue.word('misused', 93);
  return (
    <>
      <Background />
      <LoopArrows x={960} y={400} r={230} t={useRamp(iz - 4, iz + 14)} color={MANGA_SPOT} />
      <SfxText x={960} y={400} delay={iz} size={100} rotate={0}>IZANAMI</SfxText>
      <Tag top={700} delay={mi}>MADE TO STOP IZANAGI'S MISUSE</Tag>
    </>
  );
};

export const C8g: React.FC = () => {
  const cue = useCue();
  const lo = cue.word('loop', 94);
  const ov = cue.word('over', 94, 1);
  return (
    <>
      <Background />
      <LoopArrows x={760} y={420} r={260} t={useRamp(lo - 6, lo + 10)} />
      <Bust x={760} y={460} size={300} />
      <SfxText x={1460} y={360} delay={lo} size={100} rotate={-4}>THE SAME MOMENT</SfxText>
      <SfxText x={1460} y={520} delay={ov} size={100} rotate={4} color={MANGA_SPOT}>OVER AND OVER</SfxText>
    </>
  );
};

export const C8h: React.FC = () => {
  const cue = useCue();
  const fa = cue.word('fate', 95);
  const out = useRamp(fa, fa + 20, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <LoopArrows x={760} y={420} r={260} t={1 - out} />
      <Bust x={760 + out * 700} y={460} size={300} />
      <WinStamp text="ACCEPT YOUR FATE" x={960} y={720} delay={fa} rotate={-5} />
      <Tag top={130} delay={cue.word('way', 95)}>THE ONLY WAY OUT</Tag>
    </>
  );
};

export const C8i: React.FC = () => {
  const cue = useCue();
  const ka = cue.word('Kabuto', 96);
  const fa = cue.word('face', 96);
  return (
    <>
      <Background />
      <Stage x={460} y={180} width={540}><Itachi eyes="sharingan" /></Stage>
      <LoopArrows x={1360} y={420} r={230} t={useRamp(ka, ka + 14)} color={MANGA_SPOT} />
      <Bust x={1360} y={470} size={360} name="KABUTO" scale={useRamp(ka - 6, ka + 4, 0, 1, easeOutCubic)} />
      <Tag top={130} delay={fa} x={1360}>FACE YOURSELF</Tag>
    </>
  );
};

export const C8j: React.FC = () => {
  const cue = useCue();
  const ey = cue.word('eye', 97);
  return (
    <>
      <Background />
      <SharinganEye x={960} y={380} size={620} open={useRamp(ey - 6, ey + 10, 1, 0.06)} />
      <WinStamp text="AN EYE, FOREVER" y={680} delay={cue.word('forever', 97)} rotate={-5} />
    </>
  );
};

// ---------------- chapter 9: Chidori ----------------

export const C9a: React.FC = () => {
  const cue = useCue();
  const be = cue.word('better', 98);
  return (
    <>
      <Background />
      <ChidoriSpark x={560} y={400} r={200} power={1} />
      <Op x={960} y={400} delay={be - 6} size={70} />
      <SharinganEye x={1360} y={400} size={440} />
      <Tag top={660} delay={be}>WORKS BETTER WITH IT</Tag>
    </>
  );
};

export const C9b: React.FC = () => {
  const cue = useCue();
  const ow = cue.word('own', 99);
  const da = cue.word('dangerous', 99);
  return (
    <>
      <Background />
      <Stage x={560} y={180} width={560}><Kakashi eye="serious" sharingan /></Stage>
      <ChidoriSpark x={1300} y={420} r={220} power={useRamp(0, ow, 0.4, 1)} />
      <Tag top={130} delay={ow} x={1300}>KAKASHI'S OWN JUTSU</Tag>
      <WinStamp text="DANGEROUS" x={1300} y={700} delay={da} rotate={-6} />
    </>
  );
};

export const C9c: React.FC = () => {
  const cue = useCue();
  const li = cue.word('Lightning', 100);
  const ha = cue.word('hand', 100);
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={420} inner={300} opacity={useRamp(ha - 4, ha + 6, 0, 0.45)} />
      <ChidoriSpark x={960} y={420} r={useRamp(li - 6, ha + 10, 90, 260)} power={useRamp(li - 6, ha + 10, 0.2, 1)} />
      <Tag top={700} delay={li}>LIGHTNING RELEASE IN ONE HAND</Tag>
    </>
  );
};

export const C9d: React.FC = () => {
  const cue = useCue();
  const bi = cue.word('birds', 101);
  const me = cue.word('means', 101);
  return (
    <>
      <Background />
      <ChidoriSpark x={560} y={420} r={200} power={1} />
      <BirdFlock x={1300} y={420} t={useRamp(bi - 8, bi + 30)} count={18} spread={520} />
      <SfxText x={1300} y={160} delay={bi} size={90} rotate={-4}>CHIRP CHIRP CHIRP</SfxText>
      <Title top={660} delay={me} size={90}>CHIDORI = 1000 BIRDS</Title>
    </>
  );
};

export const C9e: React.FC = () => {
  const cue = useCue();
  const sp = cue.word('speed', 102);
  const ta = cue.word('target', 102);
  const run = useRamp(sp - 6, ta, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <ActionLines angle={0} count={30} opacity={useRamp(sp - 6, sp + 4, 0, 0.6)} />
      <ChidoriSpark x={260 + run * 1100} y={480} r={170} power={1} />
      <TargetPost x={1560} y={800} size={520} hit={useRamp(ta, ta + 8)} />
      <SfxText x={760} y={160} delay={sp} size={110} rotate={-4}>FULL SPEED</SfxText>
    </>
  );
};

export const C9f: React.FC = () => {
  const cue = useCue();
  const tu = cue.word('tunnel', 103);
  return (
    <>
      <Background />
      <ChidoriSpark x={960} y={460} r={160} power={1} />
      <TunnelVision cx={960} cy={460} open={useRamp(tu - 8, tu + 6, 1, 0.3)} />
      <SfxText x={960} y={130} delay={tu} size={120} rotate={-3} color="#f4f1ea" outline="#000">TUNNEL VISION</SfxText>
    </>
  );
};

export const C9g: React.FC = () => {
  const cue = useCue();
  const co = cue.word('counterattack', 104);
  const k = useRamp(co - 6, co + 16);
  return (
    <>
      <Background />
      <ChidoriSpark x={960} y={460} r={160} power={1} />
      <Kunai x={1820 - k * 600} y={300 + k * 120} size={220} angle={165} />
      <TunnelVision cx={960} cy={460} open={0.3} />
      <SfxText x={960} y={760} delay={co} size={100} rotate={-3} color="#f4f1ea" outline="#000">DIDN'T SEE IT COMING</SfxText>
    </>
  );
};

export const C9h: React.FC = () => {
  const cue = useCue();
  const tr = cue.word('tracks', 105);
  const ch = cue.word('charge', 105);
  return (
    <>
      <Background />
      <SharinganEye x={460} y={380} size={480} />
      <PredictGhosts x1={1820} y1={260} x2={1120} y2={500} t={useRamp(tr - 4, ch + 10)}>
        {(x, y) => <Kunai x={x} y={y} size={220} angle={160} />}
      </PredictGhosts>
      <Tag top={680} delay={ch} x={1300}>SEEN, EVEN MID-CHARGE</Tag>
    </>
  );
};

export const C9i: React.FC = () => {
  const cue = useCue();
  const sa = cue.word('Sasuke', 106);
  return (
    <>
      <Background />
      <Stage x={460} y={180} width={540}><Kakashi eye="happy" sharingan /></Stage>
      <ChidoriSpark x={960} y={460} r={150} power={1} />
      <At at={sa - 6}><Stage x={1460} y={180} width={540}><Sasuke mouth="determined" eyes="sharingan" fierce={0.8} /></Stage></At>
      <Tag top={130} delay={sa}>TEACHER TO STUDENT</Tag>
    </>
  );
};

export const C9j: React.FC = () => {
  const cue = useCue();
  const va = cue.word('variations', 107);
  const bo = cue.word('body', 107);
  const p = useRamp(bo - 6, bo + 8);
  return (
    <>
      <Background />
      <Stage x={760} y={170} width={580}><Sasuke mouth="determined" eyes="sharingan" fierce={1} /></Stage>
      {[[520, 300], [1000, 300], [460, 620], [1060, 620], [760, 160]].map(([x, y], i) => (
        <ChidoriSpark key={i} x={x} y={y} r={110} power={p} />
      ))}
      <Tag top={300} delay={va} x={1540}>HIS OWN VARIATIONS</Tag>
      <Tag top={380} delay={bo} x={1540} color={ACCENT}>THROUGH HIS WHOLE BODY</Tag>
    </>
  );
};

export const C9k: React.FC = () => {
  const cue = useCue();
  const li = cue.word('lightning', 108);
  const ra = cue.word('Raikiri', 108);
  return (
    <>
      <Background />
      <LightningBolt x1={1100} y1={70} x2={760} y2={760} t={useRamp(li - 10, li)} broken={useRamp(li, li + 8)} />
      <ChidoriSpark x={900} y={420} r={150} power={1} />
      <SfxText x={1400} y={360} delay={ra} size={140} rotate={-5} color={MANGA_SPOT}>RAIKIRI</SfxText>
      <Tag top={520} delay={ra + 10} x={1400}>THE LIGHTNING BLADE</Tag>
    </>
  );
};

// ---------------- chapter 10: Sharingan vs Byakugan ----------------

export const C10a: React.FC = () => {
  const cue = useCue();
  const by = cue.word('Byakugan', 109);
  return (
    <>
      <Background />
      <SharinganEye x={500} y={400} size={520} />
      <ByakuganEye x={1420} y={400} size={520} veins={useRamp(by - 4, by + 10)} />
      <SfxText x={960} y={400} delay={by} size={130} rotate={-4} color={MANGA_SPOT}>VS</SfxText>
    </>
  );
};

export const C10b: React.FC = () => {
  const cue = useCue();
  const hy = cue.word('Hyuga', 110);
  const ve = cue.word('veins', 110);
  return (
    <>
      <Background />
      <ByakuganEye x={760} y={400} size={640} veins={useRamp(ve - 4, ve + 12)} />
      <Tag top={300} delay={hy} x={1480}>THE HYUGA CLAN</Tag>
      <Tag top={380} delay={ve} x={1480} color={ACCENT}>VEINS BULGE</Tag>
    </>
  );
};

export const C10c: React.FC = () => {
  const cue = useCue();
  const di = cue.word('direction', 111);
  const bl = cue.word('blind', 111);
  return (
    <>
      <Background />
      <VisionCircle x={760} y={430} r={330} sweep={useRamp(di - 10, di + 14)} blind={useRamp(bl - 4, bl + 8)} />
      <Tag top={300} delay={di} x={1480}>ALMOST 360°</Tag>
      <Tag top={380} delay={bl} x={1480} color={ACCENT}>ONE TINY BLIND SPOT</Tag>
    </>
  );
};

export const C10d: React.FC = () => {
  const cue = useCue();
  const ob = cue.word('obstacles', 112);
  const aw = cue.word('away', 112);
  return (
    <>
      <Background />
      <XrayWall x={760} y={450} w={820} h={640} lens={useRamp(ob - 6, aw + 10)} />
      <Tag top={300} delay={ob} x={1500}>THROUGH WALLS</Tag>
      <Tag top={380} delay={aw} x={1500} color={ACCENT}>FROM FAR AWAY</Tag>
    </>
  );
};

export const C10e: React.FC = () => {
  const cue = useCue();
  const ne = cue.word('network', 113);
  const pt = cue.word('points', 113);
  return (
    <>
      <Background />
      <ChakraNetwork x={720} y={440} size={760} net={useRamp(ne - 6, ne + 14)} points={useRamp(pt - 10, pt + 10)} />
      <Counter label="CHAKRA POINTS" value="361" delay={pt - 4} top={300} width={480} />
    </>
  );
};

export const C10f: React.FC = () => {
  const cue = useCue();
  const ge = cue.word('Gentle', 114);
  const fl = cue.word('flow', 114);
  return (
    <>
      <Background />
      <ChakraNetwork x={720} y={440} size={760} net={1} points={1} blocked={useRamp(ge, fl + 10)} />
      <Tag top={300} delay={ge} x={1480}>GENTLE FIST</Tag>
      <Tag top={380} delay={fl} x={1480} color={ACCENT}>CHAKRA FLOW: BLOCKED</Tag>
    </>
  );
};

export const C10g: React.FC = () => {
  const cue = useCue();
  const si = cue.word('sixtyfour', 115);
  return (
    <>
      <Background />
      <Bust x={620} y={460} size={500} name="NEJI" eyes="byakugan" />
      <Counter label="POINTS IN ONE ATTACK" value="64" delay={si - 2} top={260} width={520} />
    </>
  );
};

export const C10h: React.FC = () => {
  const cue = useCue();
  const mo = cue.word('movement', 116);
  const co = cue.word('copying', 116);
  return (
    <>
      <Background />
      <SharinganEye x={500} y={380} size={480} />
      <PredictGhosts x1={1820} y1={260} x2={1180} y2={460} t={useRamp(mo - 6, mo + 16)}>
        {(x, y) => <Kunai x={x} y={y} size={200} angle={160} />}
      </PredictGhosts>
      <Tag top={640} delay={mo} x={1400}>READS MOVEMENT</Tag>
      <Tag top={720} delay={co} x={1400} color={ACCENT}>COPIES JUTSU</Tag>
    </>
  );
};

/** the scoreboard, kept to the middle of the wide frame */
const Board: React.FC<{ rows: { label: string; winner: 'left' | 'right'; at: number }[] }> = ({ rows }) => (
  <div style={{ position: 'absolute', left: 360, width: 1200, top: 0, bottom: 0 }}>
    <Scoreboard rows={rows} top={150} />
  </div>
);

export const C10i: React.FC = () => {
  const cue = useCue();
  const fu = cue.word('further', 117);
  const wi = cue.word('wider', 117);
  return (
    <>
      <Background />
      <Board rows={[{ label: 'SEES FURTHER', winner: 'left', at: fu }, { label: 'SEES WIDER', winner: 'left', at: wi }]} />
    </>
  );
};

export const C10j: React.FC = () => {
  const cue = useCue();
  const co = cue.word('coming', 118);
  const la = cue.word('land', 118);
  return (
    <>
      <Background />
      <Board rows={[{ label: 'SEES FURTHER', winner: 'left', at: -30 }, { label: 'SEES WIDER', winner: 'left', at: -30 }, { label: "READS WHAT'S COMING", winner: 'right', at: co }, { label: 'PREDICTS THE HIT', winner: 'right', at: la }]} />
    </>
  );
};

export const C10k: React.FC = () => {
  const cue = useCue();
  const wa = cue.word('way', 119);
  return (
    <>
      <Background />
      <ByakuganEye x={500} y={380} size={480} />
      <SharinganEye x={1420} y={380} size={480} />
      <WinStamp text="EACH WINS ITS OWN WAY" y={680} delay={wa - 6} rotate={-4} />
    </>
  );
};

// ---------------- chapter 11: the price of power ----------------

export const C11a: React.FC = () => {
  const cue = useCue();
  const pa = cue.word('pattern', 120);
  const at = (i: number) => i * 5;
  return (
    <>
      <Background />
      <At at={at(0)}><SharinganEye x={240} y={360} size={260} /></At>
      <At at={at(1)}><MangekyoEye x={540} y={360} size={260} /></At>
      <BlackFlames x={840} y={470} w={220} h={220} t={useRamp(at(2), at(2) + 10)} />
      <At at={at(3)}><CrescentMoon x={1110} y={360} r={90} /></At>
      <KamuiVortex x={1380} y={360} r={100} t={useRamp(at(4), at(4) + 10)} />
      <SusanooWarrior x={1680} y={480} size={240} stage={useRamp(at(5), at(5) + 12, 0, 4)} />
      <WinStamp text="THE SAME PATTERN" y={660} delay={pa} rotate={-5} />
    </>
  );
};

export const C11b: React.FC = () => {
  const cue = useCue();
  const ch = cue.word('chakra', 121);
  const si = cue.word('sight', 121);
  return (
    <>
      <Background />
      <SharinganEye x={460} y={300} size={380} />
      <Meter label="CHAKRA" value={useRamp(ch - 2, ch + 20, 1, 0.3)} delay={ch - 4} top={260} x={1300} width={760} />
      <MangekyoEye x={460} y={620} size={380} blur={useRamp(si - 4, si + 16, 0, 0.6)} />
      <Meter label="SIGHT" value={useRamp(si - 2, si + 20, 1, 0.3)} delay={si - 4} top={580} x={1300} width={760} />
    </>
  );
};

export const C11c: React.FC = () => {
  const cue = useCue();
  const items: { word: string; nth?: number; label: string; x: number }[] = [
    { word: 'bleed', label: 'BLEEDING', x: 230 },
    { word: 'eyes', label: 'STRAIN', x: 595 },
    { word: 'standing', label: 'EXHAUSTION', x: 960 },
    { word: 'user', label: 'STRAIN', x: 1325 },
    { word: 'forever', label: 'AN EYE, FOREVER', x: 1690 },
  ];
  const ats = items.map((it) => cue.word(it.word, 122, it.nth ?? 0));
  const k = ats.map((a) => useRamp(a - 6, a + 6));
  return (
    <>
      <Background />
      <MangekyoEye x={230} y={320} size={300} scale={k[0]} />
      <BloodTear x={262} y={380} len={110} t={k[0]} />
      <At at={ats[1] - 6}><CrescentMoon x={595} y={320} r={100} /></At>
      <KamuiVortex x={960} y={320} r={110} t={k[2]} />
      <SusanooWarrior x={1325} y={430} size={250} stage={k[3] * 4} />
      <SharinganEye x={1690} y={320} size={300} open={1 - k[4] * 0.94} />
      {items.map((it, i) => (
        <Tag key={i} top={520} delay={ats[i]} x={it.x} color={i === 4 ? ACCENT : undefined} size={34}>{it.label}</Tag>
      ))}
    </>
  );
};

export const C11d: React.FC = () => {
  const cue = useCue();
  const po = cue.word('power', 123);
  const pr = cue.word('price', 123);
  const frame = useCurrentFrame();
  const tilt = frame < pr - 4 ? rampAt(frame, po - 6, po + 8, 0, -0.8) : -0.8 + Math.min(1, (frame - pr + 4) / 6) * 0.8;
  return (
    <>
      <Background />
      <Balance x={960} y={240} w={900} tilt={tilt} left="POWER" right="PRICE" />
    </>
  );
};
const rampAt = (f: number, a: number, b: number, from: number, to: number) => {
  const k = Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a)));
  return from + (to - from) * k;
};

export const C11e: React.FC = () => {
  const cue = useCue();
  const tr = cue.word('tragic', 124);
  return (
    <>
      <Background />
            <Stage x={330} y={320} width={300}><Itachi eyes="sharingan" mouth="soft" /></Stage>
      <Stage x={750} y={320} width={300}><Sasuke mouth="neutral" eyes="sharingan" /></Stage>
      <Bust x={1170} y={530} size={340} name="OBITO" eyes="sharingan" opacity={0.8} />
      <Bust x={1590} y={530} size={340} name="SHISUI" eyes="sharingan" opacity={0.8} />
      <SfxText x={960} y={150} delay={tr} size={140} rotate={-4} color={MANGA_SPOT}>TRAGIC</SfxText>
    </>
  );
};

export const C11f: React.FC = () => {
  const cue = useCue();
  const ri = cue.word('Rinnegan', 125);
  const vi = cue.word('video', 125);
  return (
    <>
      <Background />
      <MangekyoEye x={420} y={400} size={420} />
      <SpeedLines cx={1360} cy={400} inner={300} opacity={useRamp(ri - 4, ri + 6, 0, 0.45)} />
      <RinneganEye x={1360} y={400} size={560} scale={useRamp(ri - 4, ri + 10, 0, 1, easeOutCubic)} />
      <SfxText x={1360} y={720} delay={ri} size={110} rotate={-4}>THE RINNEGAN</SfxText>
      <Tag top={130} delay={vi} x={1360}>ANOTHER VIDEO</Tag>
    </>
  );
};

export const C11g: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={360} inner={300} opacity={0.4} />
      <Title top={240} delay={cue.word('Hissatsu', 126) - 4} size={140}>HISSATSU ANIME</Title>
      <Tag top={460} delay={cue.word('subscribe', 126)}>LIKE · SUBSCRIBE</Tag>
    </>
  );
};

export const C11h: React.FC = () => {
  const cue = useCue();
  const te = cue.word('techniques', 127);
  const co = cue.word('cost', 127);
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={380} inner={300} opacity={0.4} />
      <Rasenshuriken x={560} y={380} r={220} blades={useRamp(0, te, 0.2, 1)} />
      <SusanooWarrior x={1500} y={680} size={460} stage={useRamp(0, te + 6, 0.5, 4)} />
      <SfxText x={960} y={720} delay={te} size={100} rotate={-4}>NEXT: THE MOST POWERFUL TECHNIQUES</SfxText>
      <Tag top={110} delay={co} x={1000}>...AND WHAT THEY COST</Tag>
    </>
  );
};
