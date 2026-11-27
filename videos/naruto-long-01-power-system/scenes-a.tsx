import React from 'react';
import {
  ACCENT, Background, ChakraBody, ChakraNetwork, Counter, EmptySilhouette, EnergyOrb, Fireball, Gauge, GateAura, Hand, HandSign, IllusionWarp, Kakashi,
  KickLeg, MANGA_SPOT, Meter, MightGuy, Naruto, Panel, PopSymbol, PowerStack, Rasengan, RockLee, Sasuke, SensorRings, Sfx, SfxText, Shatter, SharinganEye,
  ByakuganEye, Slots, SmokePuff, SpeedLines, Stage, Tag, Title, Wave, WinStamp, easeOutCubic, panelRect, useCue, useCurrentFrame, useRamp, type SignName,
} from '../../src/kit';
import { spring, useVideoConfig } from 'remotion';
import { INK } from '../../src/widgets/theme';

// Long video 1, wide (1920 x 1080). Intro and chapters 1-3. Content stays above y = 880 (captions sit at the bottom).
// Each scene starts when its script line (0-based) is spoken; see Video.tsx for the list.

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

export const STACK = ['CHAKRA', 'HAND SIGNS', 'JUTSU TYPES', 'CONTROL', 'NATURES', 'BLOODLINES'];

// ---------------- intro ----------------

export const I0: React.FC = () => {
  const cue = useCue();
  const fb = cue.word('fireball', 0);
  const cl = cue.word('clone', 0);
  const rg = cue.word('Rasengan', 0);
  const sys = cue.word('system', 0);
  const fire = useRamp(fb - 2, fb + 14, 0, 1, easeOutCubic);
  const smoke = useRamp(cl - 2, cl + 16);
  return (
    <>
      <Panel points={panelRect(36, 60, 600, 820, 0, 30)} enter="left" delay={fb - 6}>
        <Background />
        <Fireball x={336} y={460} r={190} t={fire} />
      </Panel>
      <Panel points={panelRect(660, 60, 600, 820, 30, 0)} enter="up" delay={cl - 6}>
        <Background />
        <At at={cl + 2}>
          <Stage x={820} y={300} width={260}><Naruto mouth="grin" /></Stage>
          <Stage x={1100} y={300} width={260}><Naruto mouth="grin" /></Stage>
        </At>
        <Stage x={960} y={250} width={320}><Naruto mouth="grin" fierce={0.5} /></Stage>
        <SmokePuff x={820} y={460} r={170} t={smoke} />
        <SmokePuff x={1100} y={460} r={170} t={smoke} />
      </Panel>
      <Panel points={panelRect(1284, 60, 600, 820, 0, 30)} enter="right" delay={rg - 6}>
        <Background />
        <Rasengan x={1584} y={450} r={170} scale={useRamp(rg - 4, rg + 8, 0.2, 1, easeOutCubic)} />
      </Panel>
      <SfxText x={960} y={760} delay={sys} size={130} rotate={-4}>ONE SYSTEM</SfxText>
      <Sfx at={sys} src="boom" volume={0.5} />
    </>
  );
};

export const I1: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={440} inner={300} opacity={0.4} />
      <Stage x={520} y={180} width={560}><Naruto mouth="determined" fierce={1} /></Stage>
      <Stage x={1400} y={180} width={560}><Sasuke mouth="determined" eyes="sharingan" fierce={1} /></Stage>
      <SfxText x={960} y={420} delay={4} size={150} rotate={-6} color={MANGA_SPOT}>VS</SfxText>
      <Tag top={780} delay={cue.word('sense', 1)}>EVERY FIGHT MAKES SENSE</Tag>
    </>
  );
};

export const I2: React.FC = () => {
  const cue = useCue();
  const hs = cue.word('signs', 2);
  const fi = cue.word('fire', 2);
  const wa = cue.word('water', 2);
  return (
    <>
      <Background />
      <HandSign sign="tiger" x={420} y={420} size={420} />
      <PopSymbol x={600} y={200} delay={hs}>?</PopSymbol>
      <At at={fi - 4}><Fireball x={1180} y={400} r={150} t={1} /></At>
      <At at={wa - 4}><Wave x={1560} y={560} w={420} h={300} t={1} /></At>
      <PopSymbol x={1380} y={180} delay={wa}>?</PopSymbol>
    </>
  );
};

export const I3: React.FC = () => {
  const cue = useCue();
  const tr = cue.word('train', 3);
  return (
    <>
      <Background />
      <SharinganEye x={560} y={400} size={460} />
      <ByakuganEye x={1360} y={400} size={440} />
      <WinStamp text="CAN'T BE LEARNED" y={720} delay={tr} rotate={-5} />
    </>
  );
};

export const I4: React.FC = () => {
  const cue = useCue();
  const up = cue.word('up', 4);
  const built = useRamp(up - 10, up + 50, 0, 6);
  return (
    <>
      <Background />
      <PowerStack labels={STACK} x={960} bottom={860} built={built} />
      <Tag top={120} delay={up} x={420}>FROM THE GROUND UP</Tag>
    </>
  );
};

export const I5: React.FC = () => {
  const cue = useCue();
  const ch = cue.word('chakra', 5);
  const bl = cue.word('bloodlines', 5);
  const frame = useCurrentFrame();
  return (
    <>
      <Background />
      <PowerStack labels={STACK} x={960} bottom={860} built={6} lit={frame >= bl ? 5 : frame >= ch ? 0 : -1} />
      <Tag top={120} delay={ch} x={400}>START: CHAKRA</Tag>
      <Tag top={120} delay={bl} x={1520} color={ACCENT}>END: BLOODLINES</Tag>
    </>
  );
};

// ---------------- chapter 1: what is chakra ----------------

export const C1a: React.FC = () => {
  const cue = useCue();
  const ch = cue.word('chakra', 6);
  return (
    <>
      <Background />
      <Stage x={520} y={180} width={540}><Naruto mouth="grin" /></Stage>
      <ChakraBody x={1380} y={470} height={760} network={useRamp(ch - 6, ch + 16)} glow="body" glowAmount={useRamp(ch, ch + 16)} />
      <Tag top={790} delay={ch} x={520}>EVERY JUTSU RUNS ON CHAKRA</Tag>
    </>
  );
};

export const C1b: React.FC = () => {
  const cue = useCue();
  const co = cue.word('combined', 7);
  const ph = cue.word('Physical', 8);
  const tr = cue.word('training', 8);
  const a = useRamp(co - 6, co + 6, 0.3, 1, easeOutCubic);
  return (
    <>
      <Background />
      <EnergyOrb x={620} y={340} r={200} kind="physical" label="PHYSICAL" scale={a} />
      <Op x={960} y={340} delay={co} size={100} />
      <EnergyOrb x={1300} y={340} r={200} kind="spiritual" label="SPIRITUAL" scale={a} />
      <Tag top={705} delay={ph} x={620}>FROM THE BODY</Tag>
      <Tag top={772} delay={tr} x={620} color={ACCENT}>GROWS WITH TRAINING</Tag>
    </>
  );
};

export const C1c: React.FC = () => {
  const cue = useCue();
  const mi = cue.word('mind', 9);
  const ex = cue.word('experience', 9);
  return (
    <>
      <Background />
      <EnergyOrb x={620} y={340} r={170} kind="physical" label="PHYSICAL" scale={0.85} />
      <EnergyOrb x={1300} y={340} r={220} kind="spiritual" label="SPIRITUAL" scale={1} />
      <Tag top={725} delay={mi} x={1300}>FROM THE MIND</Tag>
      <Tag top={792} delay={ex} x={1300} color={ACCENT}>GROWS WITH EXPERIENCE</Tag>
    </>
  );
};

export const C1d: React.FC = () => {
  const cue = useCue();
  const ch = cue.word('chakra', 10);
  const m = useRamp(0, ch, 0, 1, easeOutCubic);
  const frame = useCurrentFrame();
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={440} inner={320} opacity={useRamp(ch - 4, ch + 4, 0, 0.5)} />
      {frame < ch && <EnergyOrb x={620 + 340 * m} y={440} r={170} kind="physical" scale={1 - 0.4 * m} />}
      {frame < ch && <EnergyOrb x={1300 - 340 * m} y={440} r={170} kind="spiritual" scale={1 - 0.4 * m} />}
      <At at={ch}><EnergyOrb x={960} y={440} r={240} kind="chakra" label="CHAKRA" scale={useRamp(ch, ch + 8, 0.4, 1, easeOutCubic)} /></At>
      <Sfx at={ch} src="boom" volume={0.45} />
    </>
  );
};

export const C1e: React.FC = () => {
  const cue = useCue();
  const nw = cue.word('network', 11);
  const ve = cue.word('vessels', 11);
  return (
    <>
      <Background />
      <ChakraNetwork x={700} y={470} size={820} net={useRamp(nw - 6, nw + 20)} />
      <Tag top={300} delay={nw} x={1400}>THE CHAKRA NETWORK</Tag>
      <Tag top={420} delay={ve} x={1400} color={ACCENT}>LIKE BLOOD VESSELS</Tag>
    </>
  );
};

export const C1f: React.FC = () => {
  const cue = useCue();
  const n = cue.word('361', 12);
  const pts = useRamp(n - 10, n + 8);
  return (
    <>
      <Background />
      <ChakraNetwork x={700} y={470} size={820} net={1} points={pts} />
      <Counter label="CHAKRA POINTS" value={String(Math.round(361 * pts))} delay={n - 10} top={260} width={560} />
      <WinStamp text="REMEMBER IT" x={1400} y={600} delay={cue.word('Remember', 12)} rotate={-6} />
    </>
  );
};

export const C1g: React.FC = () => {
  const cue = useCue();
  const en = cue.word('enormous', 13);
  const ins = cue.word('inside', 13);
  return (
    <>
      <Background />
      <GateAura x={600} y={500} w={600} level={useRamp(ins - 6, ins + 10, 0, 8)} red />
      <Stage x={600} y={190} width={560}><Naruto mouth="determined" fierce={1} /></Stage>
      <Meter label="NARUTO'S CHAKRA" value={useRamp(en - 10, en + 6, 0.3, 1)} delay={en - 10} top={320} x={1400} width={760} />
      <Tag top={520} delay={ins} x={1400} color={ACCENT}>THE NINE-TAILS INSIDE</Tag>
    </>
  );
};

export const C1h: React.FC = () => {
  const cue = useCue();
  const se = cue.word('sensors', 14);
  return (
    <>
      <Background />
      <SensorRings x={700} y={480} r={620} t={useRamp(se - 4, se + 20)} dots={[[1240, 300], [1500, 620], [260, 300], [1650, 360]]} />
      <Stage x={700} y={230} width={440}><Naruto mouth="determined" eyes="sage" /></Stage>
      <Tag top={790} delay={se} x={1400}>SENSORS FEEL CHAKRA</Tag>
    </>
  );
};

export const C1i: React.FC = () => {
  const cue = useCue();
  const en = cue.word('endless', 15);
  const col = cue.word('collapse', 16);
  const die = cue.word('die', 16);
  const frame = useCurrentFrame();
  const drop = useRamp(col, col + 10, 0, 1, easeOutCubic);
  return (
    <>
      <Background dim={useRamp(col, die + 10, 0, 0.3)} />
      <Stage x={600} y={190} width={540} transform={`translateY(${drop * 90}px) rotate(${drop * 7}deg)`}>
        <Naruto mouth={frame >= col ? 'tired' : 'determined'} eyes={frame >= col ? 'tired' : 'open'} sweat={drop} />
      </Stage>
      <Meter label="CHAKRA" value={useRamp(en - 4, die + 6, 0.8, 0.02)} delay={en - 6} top={300} x={1400} width={760} />
      <WinStamp text="NOT ENDLESS" x={1400} y={560} delay={en} rotate={-6} />
      <At at={die}><WinStamp text="DANGER" x={1400} y={720} delay={die} rotate={6} /></At>
    </>
  );
};

export const C1j: React.FC = () => {
  const cue = useCue();
  const we = cue.word('well', 17);
  return (
    <>
      <Background />
      <Stage x={560} y={180} width={540}><Kakashi eye="lazy" /></Stage>
      <Gauge value={0.5} top={330} label="CHAKRA USED" delay={8} x={1380} width={760} />
      <Tag top={620} delay={we} x={1400} color={ACCENT}>USE IT WELL</Tag>
    </>
  );
};

export const C1k: React.FC = () => {
  const cue = useCue();
  const ju = cue.word('jutsu', 18);
  return (
    <>
      <Background />
      <EnergyOrb x={520} y={430} r={180} kind="chakra" label="RAW CHAKRA" />
      <SfxText x={960} y={430} delay={6} size={130} rotate={0}>→</SfxText>
      <PopSymbol x={1400} y={430} delay={ju} size={260}>?</PopSymbol>
    </>
  );
};

// ---------------- chapter 2: hand signs ----------------

const ALL: SignName[] = ['rat', 'ox', 'tiger', 'hare', 'dragon', 'snake', 'horse', 'ram', 'monkey', 'bird', 'dog', 'boar'];

export const C2a: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const fl = cue.word('flash', 19);
  const i = Math.floor(Math.max(0, frame - fl + 10) / 4) % 12;
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={440} inner={340} opacity={0.4} />
      <HandSign sign={ALL[i]} x={960} y={430} size={480} />
      <SfxText x={1500} y={300} delay={fl} size={110} rotate={-8}>FLASH!</SfxText>
    </>
  );
};

export const C2b: React.FC = () => {
  const cue = useCue();
  const mo = cue.word('moulded', 20);
  const co = cue.word('controlled', 20);
  return (
    <>
      <Background />
      <EnergyOrb x={600} y={430} r={200} kind="chakra" scale={useRamp(mo - 4, co + 10, 1, 0.75)} />
      <HandSign sign="ram" x={1340} y={430} size={420} />
      <Tag top={760} delay={mo} x={600}>MOULD IT</Tag>
      <Tag top={760} delay={co} x={1340} color={ACCENT}>CONTROL IT</Tag>
    </>
  );
};

export const C2c: React.FC = () => {
  const cue = useCue();
  const tw = cue.word('twelve', 21);
  const names = ['Rat', 'Ox', 'Tiger', 'Hare', 'Dragon', 'Snake', 'Horse', 'Ram', 'Monkey', 'Bird', 'Dog', 'Boar'];
  return (
    <>
      <Background />
      <Counter label="BASIC HAND SIGNS" value="12" delay={tw - 4} top={72} width={480} />
      {ALL.map((s, i) => {
        // the signs appear one by one as line 22 names them
        let at = 99999;
        try { at = cue.word(names[i], 22) - 2; } catch { /* the line isn't reached in this scene */ }
        return (
          <At key={s} at={at}>
            <HandSign sign={s} x={260 + (i % 6) * 280} y={i < 6 ? 445 : 712} size={190} />
          </At>
        );
      })}
    </>
  );
};

export const C2d: React.FC = () => {
  const cue = useCue();
  const code = cue.word('code', 23);
  const filled = Math.round(useRamp(0, code + 6, 0, 6));
  return (
    <>
      <Background />
      <Slots count={6} filled={filled} labels={['SNAKE', 'RAM', 'MONKEY', 'BOAR', 'HORSE', 'TIGER']} top={300} width={1400} />
      <Tag top={600} delay={code}>A SECRET CODE</Tag>
    </>
  );
};

export const C2e: React.FC = () => {
  const cue = useCue();
  const seq: SignName[] = ['snake', 'ram', 'monkey', 'boar', 'horse', 'tiger'];
  const words = ['Snake', 'Ram', 'Monkey', 'Boar', 'Horse', 'Tiger'];
  const fb = cue.word('Fireball', 24);
  return (
    <>
      <Background />
      <Stage x={360} y={250} width={460}><Sasuke mouth="blow" eyes="sharingan" fierce={1} /></Stage>
      {seq.map((s, i) => (
        <At key={s} at={cue.word(words[i], 24) - 2}>
          <HandSign sign={s} x={760 + i * 190} y={260} size={190} />
        </At>
      ))}
      <Fireball x={1260} y={620} r={190} t={useRamp(fb - 2, fb + 14, 0, 1, easeOutCubic)} />
      <Sfx at={fb} src="boom" volume={0.5} />
    </>
  );
};

export const C2f: React.FC = () => {
  const cue = useCue();
  const lo = cue.word('longer', 25);
  return (
    <>
      <Background />
      <Slots count={12} filled={Math.round(useRamp(0, lo + 10, 0, 12))} top={330} width={1600} />
      <Tag top={560} delay={lo}>LONGER SEQUENCES</Tag>
    </>
  );
};

export const C2g: React.FC = () => {
  const cue = useCue();
  const sh = cue.word('Shadow', 26);
  const si = cue.word('sign', 26);
  const smoke = useRamp(si, si + 16);
  return (
    <>
      <Background />
      <At at={si + 2}>
        <Stage x={400} y={260} width={380}><Naruto mouth="grin" /></Stage>
        <Stage x={1520} y={260} width={380}><Naruto mouth="grin" /></Stage>
      </At>
      <Stage x={960} y={200} width={480}><Naruto mouth="grin" fierce={0.6} /></Stage>
      <SmokePuff x={400} y={460} r={220} t={smoke} />
      <SmokePuff x={1520} y={460} r={220} t={smoke} />
      <Tag top={780} delay={sh}>SHADOW CLONE: ONE SPECIAL SIGN</Tag>
    </>
  );
};

export const C2h: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const fa = cue.word('fast', 27);
  const i = Math.floor(frame / 2) % 12;
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={430} inner={300} opacity={0.5} />
      <HandSign sign={ALL[i]} x={940} y={430} size={460} ghost={0.3} />
      <HandSign sign={ALL[(i + 1) % 12]} x={980} y={430} size={460} ghost={0.65} />
      <SfxText x={960} y={790} delay={fa} size={110} rotate={-4}>TOO FAST TO SEE</SfxText>
    </>
  );
};

export const C2i: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <Hand pose="paper" x={760} y={470} size={460} />
      <WinStamp text="ONE HAND" x={1340} y={420} delay={cue.word('one', 28)} rotate={-6} />
      <Tag top={700} delay={cue.word('Haku', 28)} x={1340}>HAKU</Tag>
    </>
  );
};

export const C2j: React.FC = () => {
  const cue = useCue();
  const cl = cue.word('Clone', 29);
  return (
    <>
      <Background />
      <Stage x={520} y={190} width={520}><Naruto mouth="tired" eyes="tired" sweat={1} /></Stage>
      <EmptySilhouette x={1120} y={500} size={520} fade={useRamp(cl - 6, cl + 6, 0, 0.8)} />
      <WinStamp text="FAILED" x={1500} y={460} delay={cl + 2} rotate={-10} />
      <Tag top={790} delay={cl} x={1260}>A FLOPPY CLONE</Tag>
    </>
  );
};

export const C2k: React.FC = () => {
  const cue = useCue();
  const al = cue.word('all', 30);
  const rg = cue.word('Rasengan', 30);
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={420} inner={300} opacity={0.35} />
      <Rasengan x={960} y={420} r={200} />
      <SfxText x={960} y={720} delay={al} size={120} rotate={-4}>NO SIGNS AT ALL?</SfxText>
      <Tag top={130} delay={rg}>LATER IN THIS VIDEO</Tag>
    </>
  );
};

// ---------------- chapter 3: the three kinds of jutsu ----------------

/** three panels side by side: Ninjutsu, Genjutsu, Taijutsu */
const Three: React.FC<{ at: [number, number, number]; children?: [React.ReactNode, React.ReactNode, React.ReactNode]; lit?: number }> = ({ at, children, lit = -1 }) => {
  const X = [36, 660, 1284];
  const names = ['NINJUTSU', 'GENJUTSU', 'TAIJUTSU'];
  return (
    <>
      {X.map((x, i) => (
        <Panel key={i} points={panelRect(x, 60, 600, 820)} enter={i === 0 ? 'left' : i === 1 ? 'up' : 'right'} delay={at[i]} background={lit === i ? '#efe6d6' : undefined}>
          <Background />
          {children?.[i]}
          <SfxText x={x + 300} y={760} size={90} rotate={-3} color={lit === i ? MANGA_SPOT : undefined}>{names[i]}</SfxText>
        </Panel>
      ))}
    </>
  );
};

export const C3a: React.FC = () => {
  const cue = useCue();
  const th = cue.word('three', 31);
  return <Three at={[th - 6, th, th + 6]} children={[<Fireball key="f" x={336} y={380} r={150} t={1} />, <SharinganEye key="s" x={960} y={380} size={360} />, <Stage key="l" x={1584} y={140} width={420}><RockLee mouth="shout" fierce={1} /></Stage>]} />;
};

export const C3b: React.FC = () => {
  const cue = useCue();
  const fi = cue.word('fire', 32);
  const wa = cue.word('water', 32);
  const sh = cue.word('Shadow', 32);
  return (
    <>
      <Background />
      <Title top={90} delay={2} size={80}>NINJUTSU</Title>
      <At at={fi - 3}><Fireball x={420} y={500} r={170} t={1} /></At>
      <At at={wa - 3}><Wave x={960} y={640} w={420} h={320} t={1} /></At>
      <At at={sh - 3}>
        <Stage x={1500} y={280} width={380}><Naruto mouth="grin" /></Stage>
      </At>
      <SmokePuff x={1500} y={480} r={200} t={useRamp(sh - 3, sh + 14)} />
    </>
  );
};

export const C3c: React.FC = () => {
  const cue = useCue();
  const fb = cue.word('Fireball', 33);
  return (
    <>
      <Background />
      <Stage x={460} y={220} width={500}><Sasuke mouth="blow" eyes="sharingan" fierce={1} /></Stage>
      <HandSign sign="tiger" x={980} y={300} size={300} />
      <Fireball x={1440} y={460} r={210} t={useRamp(fb - 2, fb + 14, 0, 1, easeOutCubic)} />
      <Tag top={790} delay={cue.word('signs', 33)} x={980}>HAND SIGNS</Tag>
    </>
  );
};

export const C3d: React.FC = () => {
  const cue = useCue();
  const ge = cue.word('Genjutsu', 34);
  const pe = cue.word('perceive', 34);
  return (
    <>
      <Background />
      <Title top={90} delay={2} size={80}>GENJUTSU</Title>
      <IllusionWarp power={useRamp(pe - 10, pe + 10, 0.2, 1)} cx={960} cy={480} />
      <SharinganEye x={960} y={480} size={420} />
      <Tag top={790} delay={pe}>CHANGES WHAT YOU PERCEIVE</Tag>
      <Sfx at={ge} src="whoosh" volume={0.4} />
    </>
  );
};

export const C3e: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <IllusionWarp power={0.8} cx={960} cy={480} />
      <Tag top={250} delay={cue.word('sees', 35)} x={420}>SEES</Tag>
      <Tag top={250} delay={cue.word('hears', 35)}>HEARS</Tag>
      <Tag top={250} delay={cue.word('feels', 35)} x={1500}>FEELS</Tag>
      <WinStamp text="NOT REAL" y={560} delay={cue.word('real', 35)} rotate={-6} />
    </>
  );
};

export const C3f: React.FC = () => {
  const cue = useCue();
  const di = cue.word('disrupt', 36);
  const he = cue.word('help', 36);
  return (
    <>
      <Background />
      <IllusionWarp power={useRamp(0, di, 0.8, 0.2)} cx={960} cy={480} />
      <Shatter t={useRamp(di, di + 14)} cx={960} cy={480} />
      <SfxText x={960} y={430} delay={di} size={140} rotate={-6} color={MANGA_SPOT}>RELEASE!</SfxText>
      <Tag top={700} delay={di} x={560}>DISRUPT YOUR CHAKRA</Tag>
      <Tag top={700} delay={he} x={1380} color={ACCENT}>OR GET HELP</Tag>
    </>
  );
};

export const C3g: React.FC = () => {
  const cue = useCue();
  const sp = cue.word('speed', 37);
  return (
    <>
      <Background />
      <Title top={90} delay={2} size={80}>TAIJUTSU</Title>
      <Stage x={600} y={230} width={520}><RockLee mouth="shout" fierce={1} /></Stage>
      <KickLeg y={420} t={useRamp(sp - 4, sp + 8)} size={520} />
      <Tag top={330} delay={sp} x={1440}>SPEED</Tag>
      <Tag top={450} delay={cue.word('strength', 37)} x={1440}>STRENGTH</Tag>
      <Tag top={570} delay={cue.word('training', 37)} x={1440} color={ACCENT}>TRAINING</Tag>
    </>
  );
};

export const C3h: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <Stage x={600} y={230} width={520}><RockLee mouth="determined" fierce={1} /></Stage>
      <Tag top={300} delay={cue.word('skill', 38)} x={1380}>PHYSICAL SKILL</Tag>
      <WinStamp text="NO HAND SIGNS" x={1380} y={560} delay={cue.word('techniques', 38)} rotate={-6} />
    </>
  );
};

export const C3i: React.FC = () => {
  const cue = useCue();
  const ma = cue.word('master', 39);
  return (
    <>
      <Background />
      <Stage x={520} y={200} width={520}><RockLee mouth="grin" sparkle={useRamp(ma, ma + 10)} /></Stage>
      <Meter label="NINJUTSU" value={0.05} delay={6} top={170} x={1380} width={760} />
      <Meter label="GENJUTSU" value={0.05} delay={12} top={350} x={1380} width={760} />
      <Meter label="TAIJUTSU" value={useRamp(ma - 10, ma + 6, 0.3, 1)} delay={ma - 12} top={530} x={1380} width={760} />
    </>
  );
};

export const C3j: React.FC = () => {
  const cue = useCue();
  const top = cue.word('top', 40);
  return (
    <>
      <Background />
      <SpeedLines cx={960} cy={420} inner={360} opacity={0.4} />
      <Stage x={620} y={180} width={560}><MightGuy mouth="grin" sparkle={useRamp(top - 6, top + 6)} /></Stage>
      <Stage x={1300} y={300} width={440}><RockLee mouth="grin" sparkle={useRamp(top - 6, top + 6)} /></Stage>
      <WinStamp text="HARD WORK" x={960} y={720} delay={top} rotate={-6} />
    </>
  );
};

export const C3k: React.FC = () => {
  const cue = useCue();
  return <Three at={[-30, -30, -30]} lit={cue.word('favourite', 41) <= useCurrentFrame() ? 2 : -1} children={[<Fireball key="f" x={336} y={380} r={150} t={1} />, <SharinganEye key="s" x={960} y={380} size={360} />, <Stage key="l" x={1584} y={140} width={420}><RockLee mouth="grin" /></Stage>]} />;
};
