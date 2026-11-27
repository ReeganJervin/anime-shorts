import React from 'react';
import {
  ACCENT, AbsoluteFill, Background, BlackFlames, BloodTear, Bust, ChakraDrain, Counter, CrackedHead, CrescentMoon, HandSign, IllusionWarp, Itachi, Jiraiya,
  Kakashi, KamuiDimension, Stage, KamuiVortex, Kunai, MANGA_SPOT, MangekyoEye, Meter, Sasuke, SealScroll, SfxText, SharinganEye, SunSymbol, TargetLock, TargetPost,
  Tag, ThoughtBubble, ThrownCloak, Title, Twist, UchihaCrest, Wave, WinStamp, easeOutCubic, useCue, useCurrentFrame, useRamp,
} from '../../src/kit';
import { SFX_FONT } from '../../src/widgets/theme';
import { At, CrowsAt } from './scenes-a';

// Long video 2, wide (1920 x 1080). Chapters 3-6: Amaterasu, Tsukuyomi, Kotoamatsukami, Kamui.

/** Tsukuyomi's world: a dark field under a red moon. */
const RedSky: React.FC<{ x?: number; y?: number; r?: number }> = ({ x = 960, y = 300, r = 200 }) => (
  <>
    <AbsoluteFill style={{ background: '#0c0c12' }} />
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
      <circle cx={x} cy={y} r={r} fill={MANGA_SPOT} stroke="#000" strokeWidth={10} />
      <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.2} fill="#000" opacity={0.18} />
      <circle cx={x + r * 0.35} cy={y + r * 0.3} r={r * 0.14} fill="#000" opacity={0.18} />
    </svg>
  </>
);

/** Big text inside a thought bubble. */
const Thought: React.FC<{ children: React.ReactNode; color?: string; strike?: boolean }> = ({ children, color = '#16141f', strike }) => (
  <div style={{ fontFamily: SFX_FONT, fontSize: 70, color, textDecoration: strike ? 'line-through' : undefined, textDecorationThickness: 8, letterSpacing: 2 }}>{children}</div>
);

// ---------------- chapter 3: Amaterasu ----------------

export const C3a: React.FC = () => {
  const cue = useCue();
  const an = cue.word('anything', 38);
  return (
    <>
      <Background />
      <BlackFlames x={960} y={800} w={1100} h={600} t={useRamp(0, 20)} />
      <SfxText x={960} y={140} delay={4} size={130} rotate={-4}>AMATERASU</SfxText>
      <Tag top={240} delay={an}>BURNS ALMOST ANYTHING</Tag>
    </>
  );
};

export const C3b: React.FC = () => {
  const cue = useCue();
  const su = cue.word('sun', 39);
  return (
    <>
      <Background />
      <MangekyoEye x={560} y={400} size={520} />
      <SunSymbol x={1380} y={380} r={200} t={useRamp(su - 6, su + 10)} />
      <Tag top={660} delay={su} x={1380}>THE SUN GODDESS</Tag>
    </>
  );
};

export const C3c: React.FC = () => {
  const cue = useCue();
  const fo = cue.word('focuses', 40);
  const ig = cue.word('ignite', 40);
  return (
    <>
      <Background />
      <Stage x={560} y={170} width={560}><Itachi eyes="sharingan" /></Stage>
      <TargetLock x={1420} y={460} t={useRamp(fo - 4, fo + 10)} r={130} />
      <BlackFlames x={1420} y={640} w={460} h={380} t={useRamp(ig - 2, ig + 14)} />
      <Tag top={120} delay={fo} x={1420}>WHERE HE LOOKS...</Tag>
    </>
  );
};

export const C3d: React.FC = () => {
  const cue = useCue();
  const si = cue.word('sign', 41);
  const wa = cue.word('warning', 41);
  return (
    <>
      <Background />
      <HandSign sign="tiger" x={560} y={400} size={320} />
      <WinStamp text="NO HAND SIGNS" x={560} y={420} delay={si} rotate={-10} />
      <SfxText x={1380} y={420} delay={wa} size={130} rotate={4} color={MANGA_SPOT}>NO WARNING</SfxText>
    </>
  );
};

export const C3e: React.FC = () => {
  const cue = useCue();
  const ho = cue.word('hot', 42);
  const su = cue.word('sun', 42);
  return (
    <>
      <Background />
      <BlackFlames x={560} y={760} w={620} h={520} t={1} />
      <SunSymbol x={1380} y={330} r={170} t={useRamp(su - 6, su + 8)} />
      <Meter label="HEAT" value={useRamp(ho - 4, su + 8, 0.2, 1)} delay={ho - 6} top={600} x={1380} width={640} />
    </>
  );
};

export const C3f: React.FC = () => {
  const cue = useCue();
  const wa = cue.word('water', 43);
  const as = cue.word('ash', 43);
  return (
    <>
      <Background />
      <BlackFlames x={1200} y={800} w={720} h={460} t={1} />
      <Wave x={500} y={560} w={620} h={380} t={useRamp(wa - 4, wa + 20)} />
      <WinStamp text="STILL BURNING" x={1300} y={230} delay={wa + 18} rotate={-6} />
      <Tag top={130} delay={as} x={500} color={ACCENT}>UNTIL ONLY ASH</Tag>
    </>
  );
};

export const C3g: React.FC = () => {
  const cue = useCue();
  const ab = cue.word('abandoning', 44);
  const cl = cue.word('cloak', 44);
  const ar = cue.word('armour', 44);
  const t = useRamp(cl - 6, cl + 24);
  return (
    <>
      <Background />
      <ThrownCloak x={820} y={520} t={t} />
      <BlackFlames x={820 + t * 260} y={700 - t * 120} w={300} h={260} t={useRamp(ab - 6, ab + 10)} />
      <Tag top={130} delay={ab} x={520}>THROW AWAY WHAT'S BURNING</Tag>
      <Tag top={220} delay={ar} x={520} color={ACCENT}>EVEN ARMOUR</Tag>
    </>
  );
};

export const C3h: React.FC = () => {
  const cue = useCue();
  const se = cue.word('sealed', 45);
  const sc = cue.word('scroll', 45);
  const open = useRamp(se - 4, se + 12);
  return (
    <>
      <Background />
      <Stage x={420} y={200} width={520}><Jiraiya mouth="serious" /></Stage>
      <SealScroll x={1300} y={420} w={760} open={open} />
      <BlackFlames x={1300} y={420} w={300} h={260} t={useRamp(sc - 4, sc + 10, 1, 0)} />
      <WinStamp text="SEALED" x={1300} y={700} delay={sc} rotate={-6} />
    </>
  );
};

export const C3i: React.FC = () => {
  const cue = useCue();
  const co = cue.word('control', 46);
  const ex = cue.word('extinguish', 46);
  return (
    <>
      <Background />
      <Stage x={520} y={180} width={560}><Sasuke mouth="determined" eyes="sharingan" fierce={1} /></Stage>
      <BlackFlames x={1360} y={760} w={620} h={520} t={useRamp(ex, ex + 20, 1, 0)} />
      <Tag top={160} delay={co} x={1360}>CONTROL</Tag>
      <Tag top={240} delay={ex} x={1360} color={ACCENT}>OR PUT OUT</Tag>
    </>
  );
};

export const C3j: React.FC = () => {
  const cue = useCue();
  const sh = cue.word('shape', 47);
  const we = cue.word('weapons', 47);
  return (
    <>
      <Background />
      <Stage x={480} y={180} width={540}><Sasuke mouth="smirk" eyes="sharingan" fierce={0.8} /></Stage>
      {[0, 1, 2, 3].map((i) => (
        <BlackFlames key={i} x={1080 + i * 200} y={720} w={150} h={560 - i * 40} t={useRamp(sh - 4 + i * 4, sh + 10 + i * 4)} />
      ))}
      <SfxText x={1380} y={130} delay={we} size={110} rotate={-4}>FLAME WEAPONS</SfxText>
    </>
  );
};

export const C3k: React.FC = () => {
  const cue = useCue();
  const co = cue.word('cost', 48);
  const bl = cue.word('bleed', 48);
  return (
    <>
      <Background />
      <MangekyoEye x={620} y={360} size={620} />
      <BloodTear x={680} y={470} len={200} t={useRamp(bl - 4, bl + 16)} />
      <SfxText x={1420} y={260} delay={co} size={110} rotate={-4}>THE COST?</SfxText>
      <Meter label="EYE STRAIN" value={useRamp(co, bl + 8, 0.2, 1)} delay={co} top={460} x={1420} width={620} />
    </>
  );
};

// ---------------- chapter 4: Tsukuyomi ----------------

export const C4a: React.FC = () => {
  const cue = useCue();
  const da = cue.word('days', 49);
  const se = cue.word('second', 49);
  return (
    <>
      <RedSky x={960} y={380} r={250} />
      <Counter label="INSIDE" value="DAYS" delay={da} top={200} width={420} />
      <SfxText x={960} y={760} delay={se} size={110} rotate={-4} color="#f4f1ea" outline="#000">IN ONE SECOND</SfxText>
    </>
  );
};

export const C4b: React.FC = () => {
  const cue = useCue();
  const mo = cue.word('moon', 50);
  return (
    <>
      <Background />
      <MangekyoEye x={560} y={400} size={520} />
      <At at={mo - 6}><CrescentMoon x={1380} y={380} r={180} /></At>
      <Tag top={660} delay={mo} x={1380}>THE MOON GOD</Tag>
    </>
  );
};

export const C4c: React.FC = () => {
  const cue = useCue();
  const gl = cue.word('glance', 51);
  const il = cue.word('illusion', 51);
  const dark = useRamp(il - 6, il + 14, 0, 1);
  return (
    <>
      <Background />
      <div style={{ opacity: dark }}><RedSky x={1500} y={260} r={150} /></div>
      <IllusionWarp power={useRamp(gl, il + 10, 0, 0.8)} cx={960} cy={420} />
      <Stage x={760} y={160} width={580}><Itachi eyes="sharingan" /></Stage>
      <Tag top={130} delay={il} x={1500}>PULLED INTO AN ILLUSION</Tag>
    </>
  );
};

export const C4d: React.FC = () => {
  const cue = useCue();
  const ti = cue.word('time', 52);
  const sp = cue.word('space', 52);
  const ma = cue.word('mass', 52);
  return (
    <>
      <RedSky x={1500} y={240} r={150} />
      <Stage x={520} y={180} width={560}><Itachi eyes="sharingan" /></Stage>
      <Tag top={460} delay={ti} x={1380}>TIME</Tag>
      <Tag top={550} delay={sp} x={1380}>SPACE</Tag>
      <Tag top={640} delay={ma} x={1380} color={ACCENT}>EVEN MASS</Tag>
    </>
  );
};

export const C4e: React.FC = () => {
  const cue = useCue();
  const se = cue.word('seventytwo', 53);
  return (
    <>
      <RedSky x={1480} y={560} r={220} />
      <Stage x={520} y={180} width={560}><Kakashi eye="serious" /></Stage>
      <Counter label="TRAPPED FOR" value="72 HOURS" delay={se - 2} top={150} width={560} />
    </>
  );
};

export const C4f: React.FC = () => {
  const cue = useCue();
  const mo = cue.word('moment', 54);
  return (
    <>
      <Background />
      <Counter label="INSIDE" value="72 HOURS" delay={2} top={250} width={520} />
      <SfxText x={960} y={560} delay={mo - 8} size={90} rotate={0}>VS</SfxText>
      <WinStamp text="OUTSIDE: ONE MOMENT" y={720} delay={mo} rotate={-4} />
    </>
  );
};

export const C4g: React.FC = () => {
  const cue = useCue();
  const co = cue.word('collapsed', 55);
  const fi = cue.word('fight', 55);
  const fall = useRamp(co - 4, co + 10, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <Stage x={760} y={170 + fall * 120} width={580} transform={`rotate(${-fall * 14}deg)`}>
        <Kakashi eye="lazy" />
      </Stage>
      <SfxText x={1460} y={360} delay={co} size={120} rotate={-6}>COLLAPSED</SfxText>
      <Tag top={560} delay={fi} x={1460} color={ACCENT}>UNABLE TO FIGHT</Tag>
    </>
  );
};

export const C4h: React.FC = () => {
  const cue = useCue();
  const sa = cue.word('Sasuke', 56);
  const me = cue.word('memory', 56);
  return (
    <>
      <RedSky x={960} y={240} r={170} />
      <Stage x={480} y={200} width={540}><Itachi eyes="sharingan" /></Stage>
      <At at={sa - 6}><Stage x={1440} y={200} width={540}><Sasuke mouth="determined" eyes="normal" /></Stage></At>
      <Tag top={460} delay={me}>HIS WORST MEMORY</Tag>
    </>
  );
};

export const C4i: React.FC = () => {
  const cue = useCue();
  const re = cue.word('real', 57);
  const il = cue.word('illusion', 57);
  return (
    <>
      <Background />
      <CrackedHead x={600} y={440} size={520} t={useRamp(re - 4, re + 14)} />
      <SfxText x={1380} y={320} delay={re} size={120} rotate={-5} color={MANGA_SPOT}>FEELS REAL</SfxText>
      <Tag top={520} delay={il} x={1380}>...BUT IT'S AN ILLUSION</Tag>
    </>
  );
};

export const C4j: React.FC = () => {
  const cue = useCue();
  const di = cue.word('difficult', 58);
  const po = cue.word('power', 58);
  return (
    <>
      <RedSky x={960} y={380} r={260} />
      <WinStamp text="HARD TO ESCAPE" y={380} delay={di} rotate={-6} />
      <Tag top={700} delay={po}>UNLESS YOUR SHARINGAN IS EXTRAORDINARY</Tag>
    </>
  );
};

export const C4k: React.FC = () => {
  const cue = useCue();
  const fr = cue.word('free', 59);
  const ch = cue.word('chakra', 59);
  const ey = cue.word('eyes', 59);
  return (
    <>
      <Background />
      <Stage x={520} y={180} width={560}><Itachi eyes="sharingan" mouth="neutral" /></Stage>
      <ChakraDrain x={520} y={420} spread={260} t={useRamp(ch - 6, ch + 6)} />
      <SfxText x={1380} y={200} delay={fr} size={100} rotate={-4}>NOT FREE</SfxText>
      <Meter label="CHAKRA" value={useRamp(ch - 2, ch + 20, 1, 0.45)} delay={ch - 4} top={340} x={1380} width={640} />
      <Meter label="EYE STRAIN" value={useRamp(ey - 2, ey + 16, 0.2, 0.8)} delay={ey - 4} top={460} x={1380} width={640} />
    </>
  );
};

// ---------------- chapter 5: Kotoamatsukami ----------------

export const C5a: React.FC = () => {
  const cue = useCue();
  const sa = cue.word('say', 60);
  const sh = cue.word('Shisui', 60);
  return (
    <>
      <Background />
      <Bust x={700} y={450} size={500} name="SHISUI" eyes="mangekyo" scale={useRamp(sh - 6, sh + 4, 0, 1, easeOutCubic)} />
      <Tag top={320} delay={sa} x={1400}>THE MOST DANGEROUS GENJUTSU?</Tag>
      <Tag top={400} delay={sh - 6} x={1400} color={ACCENT}>ITACHI'S BEST FRIEND</Tag>
    </>
  );
};

export const C5b: React.FC = () => {
  const cue = useCue();
  const ko = cue.word('Kotoamatsukami', 61);
  return (
    <>
      <Background />
      <CrowsAt t={useRamp(0, ko + 30)} x={960} />
      <Title top={360} delay={ko - 2} size={130}>KOTOAMATSUKAMI</Title>
    </>
  );
};

export const C5c: React.FC = () => {
  const cue = useCue();
  const il = cue.word('illusion', 62);
  const th = cue.word('thoughts', 62);
  const swap = useCurrentFrame() >= th;
  return (
    <>
      <Background />
      <Bust x={560} y={520} size={440} />
      <ThoughtBubble x={1260} y={330} w={620} h={320} tx={720} ty={360} t={useRamp(0, 10)}>
        {swap ? <Thought color={MANGA_SPOT}>NEW THOUGHT</Thought> : <Thought>MY THOUGHT</Thought>}
      </ThoughtBubble>
      <Tag top={600} delay={il} x={1260}>NO ILLUSION</Tag>
      <Tag top={680} delay={th} x={1260} color={ACCENT}>IT REWRITES YOUR MIND</Tag>
    </>
  );
};

export const C5d: React.FC = () => {
  const cue = useCue();
  const ow = cue.word('own', 63);
  const co = cue.word('controlled', 63);
  return (
    <>
      <Background />
      <Bust x={560} y={520} size={440} />
      <ThoughtBubble x={1260} y={330} w={620} h={320} tx={720} ty={360} t={useRamp(ow - 10, ow)}>
        <Thought>MY OWN CHOICE</Thought>
      </ThoughtBubble>
      <WinStamp text="CONTROLLED" x={1260} y={660} delay={co} rotate={-6} />
    </>
  );
};

export const C5e: React.FC = () => {
  const cue = useCue();
  const re = cue.word('rebellion', 64);
  const fi = cue.word('fight', 64);
  return (
    <>
      <Background />
      <UchihaCrest x={560} y={400} size={420} />
      <Bust x={1300} y={470} size={420} name="SHISUI" eyes="mangekyo" />
      <Tag top={720} delay={re} x={560}>STOP THE REBELLION</Tag>
      <Tag top={130} delay={fi} x={1300} color={ACCENT}>WITHOUT A SINGLE FIGHT</Tag>
    </>
  );
};

export const C5f: React.FC = () => {
  const cue = useCue();
  const da = cue.word('Danzō', 65);
  const st = cue.word('stole', 65);
  return (
    <>
      <Background />
      <Bust x={560} y={460} size={460} name="DANZŌ" eyes="one" scale={useRamp(da - 6, da + 4, 0, 1, easeOutCubic)} />
      <Bust x={1360} y={460} size={460} name="SHISUI" eyes="mangekyo" />
      <WinStamp text="STOLEN" x={960} y={300} delay={st} rotate={-8} />
    </>
  );
};

export const C5g: React.FC = () => {
  const cue = useCue();
  const tr = cue.word('trusted', 66);
  const it = cue.word('Itachi', 66);
  return (
    <>
      <Background />
      <CrowsAt t={useRamp(tr - 10, it + 30)} x={960} />
      <Bust x={480} y={460} size={440} name="SHISUI" eyes="mangekyo" opacity={useRamp(tr, it + 10, 1, 0.5)} />
      <At at={it - 6}><Stage x={1420} y={180} width={540}><Itachi eyes="sharingan" mouth="soft" /></Stage></At>
      <Tag top={130} delay={tr}>HIS LAST EYE: TRUSTED TO ITACHI</Tag>
    </>
  );
};

export const C5h: React.FC = () => {
  const cue = useCue();
  const de = cue.word('destruction', 67);
  const co = cue.word('control', 67);
  return (
    <>
      <Background />
      <BlackFlames x={500} y={700} w={560} h={440} t={useRamp(de - 6, de + 10)} />
      <SfxText x={500} y={160} delay={de} size={100} rotate={-4}>DESTRUCTION</SfxText>
      <ThoughtBubble x={1400} y={420} w={520} h={300} tx={1400} ty={700} t={useRamp(co - 6, co + 6)}>
        <Thought color={MANGA_SPOT}>OBEY</Thought>
      </ThoughtBubble>
      <SfxText x={1400} y={160} delay={co} size={100} rotate={4} color={MANGA_SPOT}>CONTROL</SfxText>
    </>
  );
};

// ---------------- chapter 6: Kamui ----------------

export const C6a: React.FC = () => {
  const cue = useCue();
  const ka = cue.word('Kamui', 68);
  const di = cue.word('dimension', 68);
  return (
    <>
      <Background />
      <div style={{ opacity: useRamp(di - 6, di + 12) }}><KamuiDimension /></div>
      <Stage x={500} y={190} width={540}><Kakashi eye="serious" sharingan /></Stage>
      <KamuiVortex x={1360} y={400} r={250} t={useRamp(ka - 6, ka + 12)} />
      <Tag top={720} delay={di} x={1360}>A DOOR TO ANOTHER DIMENSION</Tag>
    </>
  );
};

export const C6b: React.FC = () => {
  const cue = useCue();
  const fo = cue.word('focuses', 69);
  const aw = cue.word('away', 69);
  const pull = useRamp(aw - 2, aw + 24, 0, 1);
  return (
    <>
      <Background />
      <Stage x={420} y={200} width={520}><Kakashi eye="serious" sharingan /></Stage>
      <Twist x={1400} y={460} pull={pull}>
        <TargetPost x={1400} y={760} size={480} />
      </Twist>
      <KamuiVortex x={1400} y={460} r={200} t={useRamp(fo, aw + 4)} />
      <Tag top={130} delay={fo} x={1400}>AT A DISTANCE</Tag>
    </>
  );
};

export const C6c: React.FC = () => {
  const cue = useCue();
  const tw = cue.word('twists', 70);
  const va = cue.word('vanishes', 70);
  return (
    <>
      <Background />
      <Twist x={960} y={460} pull={useRamp(tw - 4, va + 4)}>
        <TargetPost x={960} y={780} size={520} />
      </Twist>
      <KamuiVortex x={960} y={460} r={240} t={useRamp(tw - 8, tw + 4)} spin={1.6} />
      <SfxText x={500} y={300} delay={tw} size={110} rotate={-6}>TWIST...</SfxText>
      <SfxText x={1440} y={300} delay={va} size={130} rotate={5} color={MANGA_SPOT}>GONE!</SfxText>
    </>
  );
};

export const C6d: React.FC = () => {
  const cue = useCue();
  const ob = cue.word('Obito', 71);
  const op = cue.word('opposite', 71);
  return (
    <>
      <Background />
      <MangekyoEye x={420} y={360} size={400} pattern="kakashi" />
      <Bust x={1420} y={450} size={460} name="OBITO" eyes="mangekyo" scale={useRamp(ob - 6, ob + 4, 0, 1, easeOutCubic)} />
      <Tag top={600} delay={ob} x={420}>THE MATCHING EYE</Tag>
      <SfxText x={960} y={130} delay={op} size={110} rotate={-4}>THE OPPOSITE WAY</SfxText>
    </>
  );
};

export const C6e: React.FC = () => {
  const cue = useCue();
  const bo = cue.word('body', 72);
  const th = cue.word('through', 72);
  const k = useRamp(th - 10, th + 14);
  const ghost = useRamp(bo - 4, bo + 10, 1, 0.35);
  return (
    <>
      <Background />
      <Bust x={960} y={460} size={500} name="OBITO" eyes="mangekyo" opacity={ghost} />
      <KamuiVortex x={960} y={380} r={90} t={useRamp(bo - 4, bo + 6)} spin={1.4} />
      <Kunai x={300 + k * 1320} y={400} size={240} />
      <SfxText x={960} y={110} delay={th} size={100} rotate={-3}>STRAIGHT THROUGH</SfxText>
    </>
  );
};

export const C6f: React.FC = () => {
  const cue = useCue();
  const un = cue.word('untouchable', 73);
  const frame = useCurrentFrame();
  return (
    <>
      <Background />
      <Bust x={960} y={460} size={500} name="OBITO" eyes="mangekyo" opacity={0.4} />
      {[0, 1, 2].map((i) => {
        const k = ((frame + i * 14) % 42) / 42;
        return <Kunai key={i} x={240 + k * 1440} y={300 + i * 110} size={200} angle={i === 1 ? 0 : i === 0 ? 6 : -6} />;
      })}
      <WinStamp text="UNTOUCHABLE" y={720} delay={un} rotate={-6} />
    </>
  );
};

export const C6g: React.FC = () => {
  const cue = useCue();
  const ey = cue.word('eyes', 74);
  const di = cue.word('dimension', 74);
  const st = cue.word('styles', 74);
  return (
    <>
      <Background />
      <MangekyoEye x={300} y={360} size={360} pattern="kakashi" />
      <MangekyoEye x={1620} y={360} size={360} pattern="kakashi" />
      <KamuiVortex x={960} y={380} r={200} t={useRamp(di - 6, di + 6)} />
      <Tag top={580} delay={st - 10} x={300}>SEND IT AWAY</Tag>
      <Tag top={580} delay={st - 4} x={1620} color={ACCENT}>PHASE THROUGH</Tag>
      <Tag top={130} delay={ey}>TWO EYES, ONE DIMENSION</Tag>
    </>
  );
};

export const C6h: React.FC = () => {
  const cue = useCue();
  const li = cue.word('limits', 75);
  const mi = cue.word('minutes', 75);
  const he = cue.word('heavily', 75);
  return (
    <>
      <Background />
      <SfxText x={960} y={130} delay={li} size={100} rotate={-3}>KAMUI HAS LIMITS</SfxText>
      <div style={{ position: 'absolute', left: -480, top: 0, width: 1920 }}>
        <Counter label="OBITO: INTANGIBLE FOR" value="~5 MIN" delay={mi - 6} top={280} width={560} />
      </div>
      <Meter label="KAKASHI'S CHAKRA" value={useRamp(he - 10, he + 16, 0.9, 0.25)} delay={he - 12} top={360} x={1400} width={680} />
    </>
  );
};

export const C6i: React.FC = () => {
  const cue = useCue();
  const st = cue.word('stand', 76);
  const sway = useRamp(st - 10, st + 10, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <Stage x={620} y={170 + sway * 80} width={580} transform={`rotate(${-sway * 9}deg)`}>
        <Kakashi eye="lazy" sharingan />
      </Stage>
      <Meter label="CHAKRA" value={0.12} delay={2} top={340} x={1380} width={640} />
      <Tag top={480} delay={st} x={1380} color={ACCENT}>BARELY STANDING</Tag>
    </>
  );
};

