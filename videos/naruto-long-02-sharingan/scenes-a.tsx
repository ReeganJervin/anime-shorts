import React from 'react';
import { spring, useVideoConfig } from 'remotion';
import {
  ACCENT, Background, BloodTear, BlackFlames, Bust, ByakuganEye, ChakraDrain, Counter, CrescentMoon, Crows, EmptySilhouette, Fireball, HandSign, IllusionWarp,
  Itachi, Kakashi, KamuiVortex, Kunai, MANGA_SPOT, MangekyoEye, Meter, Naruto, Panel, PopSymbol, PredictGhosts, RinneganEye, Sakura, Sasuke, SfxText,
  SharinganEye, SpeedLines, Stage, SusanooWarrior, Tag, Title, TrainingClock, UchihaCrest, WinStamp, easeOutCubic, panelRect, useCue, useCurrentFrame, useRamp,
} from '../../src/kit';
import { INK } from '../../src/widgets/theme';

// Long video 2, wide (1920 x 1080). Intro and chapters 1-2 (the Sharingan, the Mangekyō).
// Content stays above y ~ 830: the captions sit at the bottom. Characters are 600 x 700 drawings, so a Stage of
// width w is about 1.17 w tall; their eyes sit at (250 | 350, 372) in the drawing.

/** shows its children from frame `at` */
export const At: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => (useCurrentFrame() >= at ? <>{children}</> : null);

/** a drawn "+" or "=" (the SFX font's own signs are tiny) */
export const Op: React.FC<{ x: number; y: number; size?: number; delay?: number; kind?: '+' | '=' }> = ({ x, y, size = 80, delay = 0, kind = '+' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = frame < delay ? 0 : spring({ frame: frame - delay, fps, config: { damping: 11, stiffness: 240 } });
  if (p <= 0) return null;
  const h = size / 2;
  const t = size * 0.24;
  const bars = kind === '+' ? [[-h, -t / 2, size, t], [-t / 2, -h, t, size]] : [[-h, -t * 1.35, size, t], [-h, t * 0.35, size, t]];
  const pad = 14;
  return (
    <svg
      viewBox={`${-h - pad} ${-h - pad} ${size + pad * 2} ${size + pad * 2}`}
      style={{ position: 'absolute', left: x - h - pad, top: y - h - pad, width: size + pad * 2, height: size + pad * 2, transform: `scale(${p})`, overflow: 'visible' }}
    >
      {bars.map(([bx, by, bw, bh], i) => <rect key={`s${i}`} x={bx + 6} y={by + 6} width={bw} height={bh} rx={t * 0.3} fill="#9a9a9a" />)}
      {bars.map(([bx, by, bw, bh], i) => <rect key={i} x={bx} y={by} width={bw} height={bh} rx={t * 0.3} fill={INK} />)}
    </svg>
  );
};

/** Crows are drawn around x = 540 (vertical videos); this slides them to `x`. */
export const CrowsAt: React.FC<{ t: number; x?: number }> = ({ t, x = 960 }) => (
  <div style={{ position: 'absolute', inset: 0, transform: `translateX(${x - 540}px)` }}>
    <Crows t={t} />
  </div>
);

// ---------------- intro ----------------

export const I0: React.FC = () => {
  const cue = useCue();
  const once = cue.word('once', 0);
  const copy = useRamp(once - 4, once + 10, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <Stage x={430} y={200} width={520}><Kakashi eye="serious" sharingan /></Stage>
      <HandSign sign="tiger" x={1100} y={380} size={240} />
      <div style={{ opacity: copy }}>
        <HandSign sign="tiger" x={1520} y={380} size={240} />
      </div>
      <Op x={1310} y={380} delay={once - 4} size={70} kind="=" />
      <SfxText x={1310} y={680} delay={once} size={120} rotate={-5} color={MANGA_SPOT}>COPIED!</SfxText>
    </>
  );
};

export const I1: React.FC = () => {
  const cue = useCue();
  const gl = cue.word('glance', 1);
  return (
    <>
      <Background />
      <IllusionWarp power={useRamp(gl - 6, gl + 14, 0, 0.9)} cx={960} cy={420} />
      <SharinganEye x={960} y={420} size={720} spin={useRamp(0, gl + 6, 0.5, 3)} />
      <SfxText x={960} y={760} delay={gl} size={110} rotate={-3}>ONE GLANCE</SfxText>
    </>
  );
};

export const I2: React.FC = () => {
  const cue = useCue();
  const fl = cue.word('flames', 2);
  const ti = cue.word('time', 2);
  const wa = cue.word('warrior', 2);
  return (
    <>
      <Panel points={panelRect(36, 60, 600, 790, 0, 30)} enter="left" delay={fl - 8}>
        <Background />
        <BlackFlames x={336} y={700} w={520} h={460} t={useRamp(fl - 4, fl + 16)} />
        <SfxText x={336} y={170} delay={fl} size={80} rotate={-4}>BLACK FLAMES</SfxText>
      </Panel>
      <Panel points={panelRect(660, 70, 600, 770, 20, 0)} enter="up" delay={ti - 8}>
        <Background />
        <TrainingClock x={960} y={440} r={190} speed={6} />
        <SfxText x={960} y={720} delay={ti} size={80} rotate={3}>TIME</SfxText>
      </Panel>
      <Panel points={panelRect(1284, 60, 600, 790, 30, 0)} enter="right" delay={wa - 8}>
        <Background />
        <SusanooWarrior x={1584} y={820} size={640} stage={useRamp(wa - 6, wa + 18, 0, 4)} />
        <SfxText x={1584} y={170} delay={wa} size={80} rotate={-3}>SUSANOO</SfxText>
      </Panel>
    </>
  );
};

export const I3: React.FC = () => {
  const cue = useCue();
  const sh = cue.word('Sharingan', 3);
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={380} inner={330} opacity={useRamp(sh - 4, sh + 6, 0, 0.5)} />
      <SharinganEye x={960} y={380} size={620} />
      <Title top={660} delay={sh} size={110}>THE SHARINGAN</Title>
    </>
  );
};

export const I4: React.FC = () => {
  const cue = useCue();
  const pr = cue.word('price', 4);
  return (
    <>
      <Background />
      <MangekyoEye x={960} y={360} size={640} />
      <BloodTear x={1010} y={470} len={170} t={useRamp(pr - 4, pr + 14)} />
      <WinStamp text="THE PRICE" x={960} y={720} delay={pr} rotate={-6} />
    </>
  );
};

export const I5: React.FC = () => {
  const cue = useCue();
  const to = cue.word('tomoe', 5);
  const mg = cue.word('Mangekyō', 5);
  const be = cue.word('beyond', 5);
  return (
    <>
      <Background />
      <At at={to - 4}><SharinganEye x={340} y={400} size={380} tomoe={1} /></At>
      <Op x={620} y={400} delay={mg - 8} size={60} />
      <At at={mg - 4}><MangekyoEye x={960} y={400} size={420} /></At>
      <Op x={1300} y={400} delay={be - 8} size={60} />
      <PopSymbol x={1580} y={400} delay={be} size={260}>?</PopSymbol>
      <Tag top={680} delay={to} x={340}>FIRST TOMOE</Tag>
      <Tag top={680} delay={mg} x={960} color={ACCENT}>MANGEKYŌ</Tag>
      <Tag top={680} delay={be} x={1580}>AND BEYOND</Tag>
    </>
  );
};

export const I6: React.FC = () => {
  const cue = useCue();
  const co = cue.word('common', 6);
  return (
    <>
      <Background />
      <UchihaCrest x={960} y={380} size={420} />
      <PopSymbol x={1340} y={300} delay={co - 10} size={240}>?</PopSymbol>
      <Tag top={680} delay={co}>ONE THING IN COMMON</Tag>
    </>
  );
};

// ---------------- chapter 1: the Sharingan ----------------

export const C1a: React.FC = () => {
  const cue = useCue();
  const co = cue.word('copies', 7);
  return (
    <>
      <Background />
      <SharinganEye x={960} y={380} size={640} />
      <Tag top={680} delay={co}>NOT JUST A COPY MACHINE</Tag>
    </>
  );
};

export const C1b: React.FC = () => {
  const cue = useCue();
  const kg = cue.word('Genkai', 8);
  const em = cue.word('emotion', 8);
  return (
    <>
      <Background />
      <UchihaCrest x={540} y={400} size={420} />
      <Tag top={700} delay={kg} x={540}>THE UCHIHA'S KEKKEI GENKAI</Tag>
      <SharinganEye x={1360} y={400} size={520} open={useRamp(em - 8, em + 6, 0.08, 1)} />
      <SfxText x={1360} y={700} delay={em} size={100} rotate={-4} color={MANGA_SPOT}>EMOTION</SfxText>
    </>
  );
};

export const C1c: React.FC = () => {
  const cue = useCue();
  const ch = cue.word('child', 9);
  const de = cue.word('destroyed', 9);
  const frame = useCurrentFrame();
  return (
    <>
      <Background />
      <Stage x={620} y={170} width={560}><Sasuke mouth="determined" eyes={frame >= ch ? 'sharingan' : 'normal'} tomoe={1} fierce={0.6} /></Stage>
      <Tag top={240} delay={ch} x={1400}>AS A CHILD</Tag>
      <Tag top={320} delay={de} x={1400} color={ACCENT}>THE NIGHT HIS CLAN FELL</Tag>
      <SharinganEye x={1400} y={560} size={320} tomoe={1} />
    </>
  );
};

export const C1d: React.FC = () => {
  const cue = useCue();
  const te = cue.word('team', 10);
  return (
    <>
      <Background />
      <Stage x={360} y={300} width={380}><Naruto mouth="determined" fierce={0.6} /></Stage>
      <Stage x={960} y={150} width={520}><Sasuke mouth="determined" eyes="sharingan" tomoe={2} fierce={1} /></Stage>
      <Stage x={1560} y={300} width={380}><Sakura mouth="determined" eyes="fierce" /></Stage>
      <Tag top={130} delay={te - 4}>PROTECTING HIS TEAM</Tag>
    </>
  );
};

export const C1e: React.FC = () => {
  const cue = useCue();
  const ins = cue.word('insight', 11);
  const mv = cue.word('movements', 11);
  return (
    <>
      <Background />
      <SharinganEye x={480} y={400} size={520} />
      <PredictGhosts x1={900} y1={560} x2={1700} y2={300} t={useRamp(mv - 20, mv + 14)}>
        {(x, y) => <Kunai x={x} y={y} size={200} angle={-18} />}
      </PredictGhosts>
      <WinStamp text="INSIGHT" x={480} y={720} delay={ins} rotate={-5} />
    </>
  );
};

export const C1f: React.FC = () => {
  const cue = useCue();
  const pr = cue.word('predict', 12);
  const at = cue.word('attack', 12);
  return (
    <>
      <Background />
      <Stage x={460} y={180} width={540}><Sasuke mouth="smirk" eyes="sharingan" tomoe={3} /></Stage>
      <PredictGhosts x1={1700} y1={300} x2={1100} y2={520} t={useRamp(pr - 6, at + 6)}>
        {(x, y) => <Kunai x={x} y={y} size={220} angle={160} />}
      </PredictGhosts>
      <SfxText x={1400} y={700} delay={at} size={110} rotate={-4}>NEXT MOVE: SEEN</SfxText>
    </>
  );
};

export const C1g: React.FC = () => {
  const cue = useCue();
  const co = cue.word('copy', 13);
  const bl = cue.word('bloodline', 13);
  return (
    <>
      <Background />
      <Fireball x={540} y={380} r={180} t={useRamp(co - 4, co + 12, 0, 1, easeOutCubic)} />
      <Tag top={660} delay={co} x={540}>COPY: YES</Tag>
      <ByakuganEye x={1380} y={380} size={460} />
      <WinStamp text="CAN'T COPY" x={1380} y={660} delay={bl} rotate={-6} />
    </>
  );
};

export const C1h: React.FC = () => {
  const cue = useCue();
  const th = cue.word('thousand', 14);
  const cn = cue.word('Copy', 14);
  return (
    <>
      <Background />
      <Stage x={560} y={180} width={560}><Kakashi eye="happy" sharingan /></Stage>
      <div style={{ position: 'absolute', left: 420, top: 0, width: 1920 }}><Counter label="JUTSU COPIED" value="1000+" delay={th - 4} top={170} width={520} /></div>
      <WinStamp text="COPY NINJA" x={1380} y={580} delay={cn} rotate={-6} />
    </>
  );
};

export const C1i: React.FC = () => {
  const cue = useCue();
  const hy = cue.word('hypnosis', 15);
  const gj = cue.word('genjutsu', 15);
  return (
    <>
      <Background />
      <IllusionWarp power={useRamp(gj - 6, gj + 14, 0, 0.8)} cx={960} cy={420} />
      <SharinganEye x={960} y={400} size={600} spin={useRamp(hy, gj, 1, 3)} />
      <SfxText x={960} y={110} delay={hy} size={100} rotate={-3}>HYPNOSIS</SfxText>
      <Tag top={720} delay={gj}>EYE CONTACT = GENJUTSU</Tag>
    </>
  );
};

export const C1j: React.FC = () => {
  const cue = useCue();
  const ey = cue.word('eyes', 16);
  return (
    <>
      <Background />
      <Stage x={620} y={170} width={560}><Itachi eyes="sharingan" /></Stage>
      <WinStamp text="DON'T LOOK" x={1360} y={420} delay={ey - 4} rotate={-8} />
    </>
  );
};

export const C1k: React.FC = () => {
  const cue = useCue();
  const one = cue.word('one', 17);
  const two = cue.word('two', 17);
  const three = cue.word('three', 17);
  return (
    <>
      <Background />
      <At at={one - 4}><SharinganEye x={420} y={400} size={420} tomoe={1} /></At>
      <At at={two - 4}><SharinganEye x={960} y={400} size={420} tomoe={2} /></At>
      <At at={three - 4}><SharinganEye x={1500} y={400} size={420} tomoe={3} /></At>
      <Tag top={640} delay={one} x={420}>1 TOMOE</Tag>
      <Tag top={640} delay={two} x={960}>2 TOMOE</Tag>
      <Tag top={640} delay={three} x={1500} color={ACCENT}>3 TOMOE</Tag>
    </>
  );
};

export const C1l: React.FC = () => {
  const cue = useCue();
  const to = cue.word('tomoe', 18);
  const dv = cue.word('developed', 18);
  return (
    <>
      <Background />
      <SharinganEye x={560} y={400} size={560} tomoe={3} />
      <Meter label="VISUAL POWER" value={useRamp(to - 4, dv + 8, 0.33, 1)} delay={to - 6} top={340} x={1360} width={720} />
      <Tag top={520} delay={dv} x={1360}>EACH TOMOE ADDS MORE</Tag>
    </>
  );
};

export const C1m: React.FC = () => {
  const cue = useCue();
  const gi = cue.word('gift', 19);
  const ob = cue.word('Obito', 19);
  return (
    <>
      <Background />
      <Stage x={560} y={180} width={560}><Kakashi eye="serious" sharingan /></Stage>
      <Bust x={1380} y={480} size={440} name="OBITO" eyes="sharingan" scale={useRamp(ob - 6, ob + 4, 0, 1, easeOutCubic)} />
      <Tag top={130} delay={gi} x={1380}>A GIFT FROM HIS TEAMMATE</Tag>
    </>
  );
};

export const C1n: React.FC = () => {
  const cue = useCue();
  const off = cue.word('off', 20);
  const dr = cue.word('drains', 20);
  return (
    <>
      <Background />
      <Stage x={560} y={180} width={560}><Kakashi eye="lazy" sharingan /></Stage>
      <ChakraDrain x={630} y={400} spread={260} t={useRamp(dr - 6, dr + 6)} />
      <Meter label="KAKASHI'S CHAKRA" value={useRamp(dr - 4, dr + 40, 1, 0.35)} delay={off - 6} top={300} x={1380} width={720} />
      <Tag top={480} delay={off} x={1380} color={ACCENT}>CAN'T TURN IT OFF</Tag>
    </>
  );
};

export const C1o: React.FC = () => {
  const cue = useCue();
  const ne = cue.word('needs', 21);
  const frame = useCurrentFrame();
  return (
    <>
      <Background />
      <Stage x={760} y={170} width={580}><Kakashi eye={frame >= ne ? 'serious' : 'lazy'} sharingan={frame >= ne} /></Stage>
      <Tag top={300} delay={cue.word('headband', 21)} x={1480}>COVERED</Tag>
      <SfxText x={1480} y={520} delay={ne} size={110} rotate={-5} color={MANGA_SPOT}>UNTIL NOW!</SfxText>
    </>
  );
};

export const C1p: React.FC = () => {
  const cue = useCue();
  const sa = cue.word('Sasuke', 22);
  const it = cue.word('Itachi', 22);
  const ob = cue.word('Obito', 22);
  const sh = cue.word('Shisui', 22);
  const ma = cue.word('Madara', 22);
  const pop = (at: number) => useRamp(at - 4, at + 6, 0, 1, easeOutCubic);
  const ps = [pop(sa), pop(it), pop(ob), pop(sh), pop(ma)];
  return (
    <>
      <Background />
      <UchihaCrest x={960} y={150} size={170} />
      <At at={sa - 4}><Stage x={260} y={300} width={300}><Sasuke mouth="neutral" eyes="sharingan" /></Stage></At>
      <At at={it - 4}><Stage x={610} y={300} width={300}><Itachi eyes="sharingan" /></Stage></At>
      <Bust x={960} y={500} size={360} name="OBITO" eyes="sharingan" scale={ps[2]} />
      <Bust x={1310} y={500} size={360} name="SHISUI" eyes="sharingan" scale={ps[3]} />
      <Bust x={1660} y={500} size={360} name="MADARA" eyes="sharingan" scale={ps[4]} />
      <Tag top={700} delay={sa} x={260}>SASUKE</Tag>
      <Tag top={700} delay={it} x={610}>ITACHI</Tag>
    </>
  );
};

export const C1q: React.FC = () => {
  const cue = useCue();
  const da = cue.word('Danzō', 23);
  const tr = cue.word('transplant', 23);
  return (
    <>
      <Background />
      <Stage x={460} y={180} width={540}><Kakashi eye="serious" sharingan /></Stage>
      <Bust x={1000} y={460} size={440} name="DANZŌ" eyes="one" scale={useRamp(da - 6, da + 4, 0, 1, easeOutCubic)} />
      <WinStamp text="TRANSPLANT" x={1560} y={300} delay={tr} rotate={-8} />
      <Tag top={700} delay={tr} x={1540}>NOT BORN WITH IT</Tag>
    </>
  );
};

// ---------------- chapter 2: the Mangekyō ----------------

export const C2a: React.FC = () => {
  const cue = useCue();
  const fe = cue.word('feared', 24);
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={400} inner={340} opacity={useRamp(fe - 4, fe + 6, 0, 0.5)} />
      <MangekyoEye x={960} y={400} size={680} />
      <SfxText x={960} y={740} delay={fe} size={110} rotate={-4}>FEARED</SfxText>
    </>
  );
};

export const C2b: React.FC = () => {
  const cue = useCue();
  const ad = cue.word('advanced', 25);
  const tr = cue.word('trauma', 25);
  const m = useRamp(ad - 4, ad + 12, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <SharinganEye x={620} y={400} size={460} />
      <Op x={960} y={400} delay={ad - 4} size={70} kind="=" />
      <MangekyoEye x={1320} y={400} size={520} scale={m} />
      <Tag top={680} delay={tr} color={ACCENT}>AWAKENED BY TRAUMA</Tag>
    </>
  );
};

export const C2c: React.FC = () => {
  const cue = useCue();
  const pr = cue.word('precious', 26);
  return (
    <>
      <Background />
      <EmptySilhouette x={960} y={420} size={620} fade={useRamp(0, pr + 10, 1, 0.45)} />
      <Tag top={720} delay={pr}>SOMEONE PRECIOUS</Tag>
    </>
  );
};

export const C2d: React.FC = () => {
  const cue = useCue();
  const de = cue.word('death', 27);
  const sh = cue.word('Shisui', 27);
  return (
    <>
      <Background />
      <CrowsAt t={useRamp(de - 6, sh + 30)} x={1380} />
      <Stage x={560} y={170} width={560}><Itachi eyes={useCurrentFrame() >= sh ? 'sharingan' : 'normal'} mouth="neutral" /></Stage>
      <Bust x={1380} y={430} size={460} name="SHISUI" eyes="sharingan" opacity={useRamp(de, sh + 20, 1, 0.3)} />
      <Tag top={130} delay={sh} x={1380}>HIS CLOSEST FRIEND</Tag>
    </>
  );
};

export const C2e: React.FC = () => {
  const cue = useCue();
  const pa = cue.word('pattern', 28);
  return (
    <>
      <Background />
      <MangekyoEye x={400} y={380} size={420} pattern="itachi" />
      <MangekyoEye x={960} y={380} size={420} pattern="kakashi" />
      <MangekyoEye x={1520} y={380} size={420} pattern="sasuke" />
      <Tag top={600} delay={pa - 6} x={400}>ITACHI</Tag>
      <Tag top={600} delay={pa - 3} x={960}>KAKASHI</Tag>
      <Tag top={600} delay={pa} x={1520}>SASUKE</Tag>
      <SfxText x={960} y={760} delay={pa + 4} size={90} rotate={-3}>EVERY ONE IS DIFFERENT</SfxText>
    </>
  );
};

export const C2f: React.FC = () => {
  const cue = useCue();
  const ab = cue.word('abilities', 29);
  const one = cue.word('one', 29);
  return (
    <>
      <Background />
      <MangekyoEye x={600} y={400} size={560} />
      <Tag top={300} delay={ab} x={1380}>SPECIAL ABILITIES</Tag>
      <div style={{ position: 'absolute', left: 420, top: 0, width: 1920 }}><Counter label="POWERS PER EYE" value={useCurrentFrame() >= one ? '1 OR 2' : '1'} delay={ab + 6} top={390} width={480} /></div>
    </>
  );
};

export const C2g: React.FC = () => {
  const cue = useCue();
  const ts = cue.word('Tsukuyomi', 30);
  const am = cue.word('Amaterasu', 30);
  return (
    <>
      <Background />
      <At at={ts - 4}><CrescentMoon x={400} y={360} r={150} /></At>
      <Stage x={960} y={150} width={560}><Itachi eyes="sharingan" /></Stage>
      <BlackFlames x={1520} y={560} w={420} h={360} t={useRamp(am - 4, am + 14)} />
      <Tag top={620} delay={ts} x={400}>TSUKUYOMI</Tag>
      <Tag top={620} delay={am} x={1520} color={ACCENT}>AMATERASU</Tag>
    </>
  );
};

export const C2h: React.FC = () => {
  const cue = useCue();
  const ob = cue.word('Obito', 31);
  const ri = cue.word('Rin', 31);
  return (
    <>
      <Background />
      <Stage x={360} y={200} width={460}><Kakashi eye="serious" sharingan /></Stage>
      <Bust x={960} y={440} size={440} name="OBITO" eyes="mangekyo" scale={useRamp(ob - 6, ob + 4, 0, 1, easeOutCubic)} />
      <Bust x={1540} y={440} size={400} name="RIN" opacity={useRamp(ri, ri + 20, 0.9, 0.3)} scale={useRamp(ri - 6, ri + 2, 0, 1)} />
    </>
  );
};

export const C2i: React.FC = () => {
  const cue = useCue();
  const ka = cue.word('Kamui', 32);
  return (
    <>
      <Background />
      <MangekyoEye x={560} y={400} size={520} pattern="kakashi" />
      <KamuiVortex x={1380} y={400} r={230} t={useRamp(ka - 8, ka + 10)} />
      <SfxText x={1380} y={720} delay={ka} size={120} rotate={-4}>KAMUI</SfxText>
    </>
  );
};

export const C2j: React.FC = () => {
  const cue = useCue();
  const pr = cue.word('price', 33);
  return (
    <>
      <Background />
      <MangekyoEye x={960} y={380} size={620} />
      <WinStamp text="THE PRICE" x={960} y={700} delay={pr} rotate={-6} />
    </>
  );
};

export const C2k: React.FC = () => {
  const cue = useCue();
  const vi = cue.word('vision', 34);
  const fa = cue.word('fade', 34);
  const blur = useRamp(vi, fa + 20, 0, 0.6);
  return (
    <>
      <Background />
      <MangekyoEye x={620} y={400} size={560} blur={blur} />
      <Meter label="VISION" value={useRamp(vi, fa + 20, 1, 0.4)} delay={vi - 6} top={340} x={1380} width={680} />
      <Tag top={520} delay={fa} x={1380}>FADING WITH EVERY USE</Tag>
    </>
  );
};

export const C2l: React.FC = () => {
  const cue = useCue();
  const bl = cue.word('blind', 35);
  const dark = useRamp(bl - 10, bl + 6, 0, 0.75);
  return (
    <>
      <Background />
      <MangekyoEye x={960} y={400} size={600} blur={1} />
      <div style={{ position: 'absolute', inset: 0, background: `rgba(10,10,14,${dark})` }} />
      <SfxText x={960} y={700} delay={bl} size={140} rotate={-4} color="#f4f1ea" outline="#000">BLIND</SfxText>
    </>
  );
};

export const C2m: React.FC = () => {
  const cue = useCue();
  const si = cue.word('sibling', 36);
  const et = cue.word('Eternal', 36);
  return (
    <>
      <Background />
      <MangekyoEye x={300} y={380} size={340} pattern="itachi" />
      <Op x={560} y={380} delay={si - 6} size={60} />
      <MangekyoEye x={820} y={380} size={340} pattern="sasuke" />
      <Op x={1100} y={380} delay={et - 6} size={60} kind="=" />
      <MangekyoEye x={1480} y={380} size={480} pattern="eternal" scale={useRamp(et - 4, et + 10, 0, 1, easeOutCubic)} />
      <Tag top={600} delay={si} x={560}>A SIBLING'S EYES</Tag>
      <WinStamp text="ETERNAL" x={1480} y={660} delay={et + 6} rotate={-6} />
    </>
  );
};

export const C2n: React.FC = () => {
  const cue = useCue();
  const re = cue.word('restored', 37);
  return (
    <>
      <Background />
      <Stage x={520} y={180} width={540}><Sasuke mouth="determined" eyes="sharingan" fierce={0.8} /></Stage>
      <MangekyoEye x={1380} y={230} size={340} pattern="eternal" />
      <Meter label="VISION" value={useRamp(re - 30, re + 6, 0.3, 1)} delay={4} top={400} x={1380} width={680} />
      <WinStamp text="SIGHT RESTORED" x={1380} y={700} delay={re} rotate={-5} />
    </>
  );
};
