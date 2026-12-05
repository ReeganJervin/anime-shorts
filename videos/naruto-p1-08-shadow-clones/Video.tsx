import React from 'react';
import {
  ACCENT, AbsoluteFill, MANGA_SPOT, Background, ChakraSplit, Counter, EmptySilhouette, Flash, Hand, ImpactStar, Kakashi, Meter, MemoryStream, Minato, Naruto,
  SealScroll, Sfx, SfxText, SmokePuff, SpeedLines, Stage, Tag, ThunderKunai, Title, TrainingClock, WinStamp, defineVideo, easeOutCubic, useCue,
  useCurrentFrame, useRamp, useShake, type Timing,
} from '../../src/kit';
import { withPresenterAvatar } from '../../src/scenes/anime-explainer/avatar/withPresenterAvatar';
import config from './config.json';
import timing from './timing.json';

// Naruto Phase 1, Episode 8: Shadow Clones. Each scene starts when its script line (0-based) is spoken.

/** A Shadow Clone that appears with a puff of smoke at `at`. */
const Clone: React.FC<{ x: number; y: number; w: number; at: number; eyes?: 'open' | 'happy' | 'tired' | 'dazed' }> = ({ x, y, w, at, eyes = 'open' }) => {
  const frame = useCurrentFrame();
  const puff = useRamp(at - 2, at + 14);
  return (
    <>
      {frame >= at + 2 && (
        <Stage x={x} y={y} width={w}>
          <Naruto mouth="grin" eyes={eyes} fierce={0.5} />
        </Stage>
      )}
      <SmokePuff x={x} y={y + w * 0.5} r={w * 0.55} t={puff} />
    </>
  );
};

const Hook: React.FC = () => {
  const cue = useCue();
  const af = cue.word('afternoon', 0);
  return (
    <>
      <Background />
      <SpeedLines cy={1000} inner={440} opacity={0.35} />
      <Clone x={190} y={620} w={300} at={4} />
      <Clone x={890} y={620} w={300} at={10} />
      <Stage x={540} y={760} width={520}>
        <Naruto mouth="grin" fierce={0.5} />
      </Stage>
      <TrainingClock x={540} y={1520} r={140} speed={2} />
      <Tag top={1700} delay={af}>ONE AFTERNOON</Tag>
      <Sfx at={4} src="whoosh" volume={0.45} />
    </>
  );
};

const Solid: React.FC = () => {
  const cue = useCue();
  const bc = cue.word('basic', 1);
  const so = cue.word('solid', 1);
  return (
    <>
      <Background />
      <EmptySilhouette x={290} y={1000} size={620} fade={useRamp(bc - 4, bc + 6)} />
      <SfxText x={290} y={1380} delay={bc} size={52} rotate={0}>BASIC CLONE</SfxText>
      <SfxText x={290} y={1470} delay={bc + 4} size={70} rotate={-4}>ILLUSION</SfxText>
      <Clone x={790} y={720} w={420} at={so - 6} />
      <SfxText x={790} y={1380} delay={so - 4} size={52} rotate={0}>SHADOW CLONE</SfxText>
      <SfxText x={790} y={1470} delay={so} size={70} rotate={4} color={MANGA_SPOT}>SOLID!</SfxText>
      <Tag top={1600} delay={cue.word('think', 1)}>THINKS · FIGHTS · USES JUTSU</Tag>
    </>
  );
};

const Split: React.FC = () => {
  const cue = useCue();
  const ch = cue.word('chakra', 2);
  const ev = cue.word('every', 2);
  const n = Math.round(useRamp(ch, ev + 6, 1, 8));
  return (
    <>
      <Background />
      {Array.from({ length: n }, (_, k) => {
        const w = n > 4 ? 124 : 220;
        const x = 540 + (k - (n - 1) / 2) * (w + 6);
        return (
          <Stage key={k} x={x} y={n > 4 ? 900 : 760} width={w}>
            <Naruto mouth="grin" />
          </Stage>
        );
      })}
      <ChakraSplit n={n} top={1220} label="CHAKRA · DIVIDED" />
      <Tag top={1560} delay={ev}>SHARED BY EVERY COPY</Tag>
      <Sfx at={ch} src="whoosh" volume={0.4} />
    </>
  );
};

const Forbidden: React.FC = () => {
  const cue = useCue();
  const fb = cue.word('forbidden', 3);
  const fa = cue.word('fast', 3);
  const cr = cue.word('Creating', 3);
  return (
    <>
      <Background />
      <Title top={590} delay={2} size={60}>MULTIPLE SHADOW CLONE</Title>
      <SealScroll x={540} y={930} w={820} open={useRamp(0, 14, 0, 1, easeOutCubic)} />
      <WinStamp text="FORBIDDEN" y={930} delay={fb} rotate={-8} />
      <Meter label="CHAKRA" value={useRamp(cr, fa + 6, 0.95, 0.08)} delay={cr - 4} top={1280} />
      <Tag top={1460} delay={fa} color={ACCENT}>DRAINS DANGEROUSLY FAST</Tag>
      <Sfx at={fb} src="boom" volume={0.5} />
    </>
  );
};

const GRID: [number, number][] = Array.from({ length: 24 }, (_, i) => [115 + (i % 6) * 170, 560 + Math.floor(i / 6) * 175]);

const Hundreds: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const en = cue.word('enormous', 4);
  const hu = cue.word('hundreds', 4);
  const count = Math.round(useRamp(en, hu, 1, 240, (x) => x * x));
  return (
    <>
      <Background />
      {GRID.map(([x, y], i) => (
        <Clone key={i} x={x} y={y} w={150} at={en - 6 + Math.round((i * (hu - en + 6)) / GRID.length)} />
      ))}
      <Counter label="CLONES" value={frame >= hu ? 'HUNDREDS' : String(count)} delay={en - 4} top={1300} width={520} />
      <Tag top={1520} delay={en}>ENORMOUS CHAKRA</Tag>
    </>
  );
};

const Damage: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const dm = cue.word('damage', 5);
  const va = cue.word('vanishing', 5);
  const sm = cue.word('smoke', 5);
  const fx = useRamp(dm - 10, dm, -120, 300, easeOutCubic);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ transform: useShake(dm, 18, 12) }}>
        {frame < va && (
          <Stage x={600} y={680} width={520}>
            <Naruto mouth="grin" eyes={frame >= dm ? 'dazed' : 'open'} />
          </Stage>
        )}
        <SmokePuff x={600} y={960} r={340} t={useRamp(va - 2, va + 18)} />
      </AbsoluteFill>
      {frame < va && <Hand pose="rock" x={fx} y={900} size={260} rotate={-90} />}
      <ImpactStar x={380} y={900} at={dm} size={300} />
      <Tag top={1460} delay={dm}>ENOUGH DAMAGE</Tag>
      <SfxText x={600} y={1300} delay={sm - 2} size={150} rotate={-6}>POOF!</SfxText>
      <Sfx at={dm} src="boom" volume={0.5} />
      <Sfx at={va} src="whoosh" volume={0.5} />
    </>
  );
};

const SOURCES: [number, number][] = [
  [190, 700],
  [170, 1080],
  [330, 1380],
];

const Memories: React.FC = () => {
  const cue = useCue();
  const mem = cue.word('memories', 6);
  const og = cue.word('original', 6);
  const sec = cue.word('secret', 6);
  const head = { x: 760, y: 900 };
  return (
    <>
      <Background />
      <SpeedLines cx={head.x} cy={head.y} inner={330} opacity={useRamp(og - 4, og + 4, 0, 0.6)} />
      {SOURCES.map(([x, y], i) => (
        <SmokePuff key={i} x={x} y={y} r={150} t={useRamp(sec + i * 4, sec + 20 + i * 4)} />
      ))}
      <Stage x={760} y={700} width={500}>
        <Naruto mouth="grin" fierce={0.4} />
      </Stage>
      <MemoryStream from={SOURCES} tx={head.x} ty={head.y} t={useRamp(mem - 8, og + 6)} />
      <Flash at={og + 2} strength={0.45} />
      <Tag top={1460} delay={mem} color={ACCENT}>MEMORIES RETURN</Tag>
      <Tag top={1580} delay={cue.word('experience', 6)}>+ EXPERIENCE</Tag>
      <Sfx at={mem} src="whoosh" volume={0.5} />
      <Sfx at={og + 2} src="boom" volume={0.55} />
    </>
  );
};

const FIELD: [number, number][] = Array.from({ length: 10 }, (_, i) => [150 + (i % 5) * 195, 960 + Math.floor(i / 5) * 190]);

const Training: React.FC = () => {
  const cue = useCue();
  const many = cue.word('many', 7);
  const ex = cue.word('experience', 7);
  return (
    <>
      <Background />
      <Stage x={250} y={470} width={380}>
        <Kakashi eye="lazy" />
      </Stage>
      <SfxText x={740} y={640} delay={cue.word('trick', 7)} size={64} rotate={-4}>KAKASHI'S TRICK</SfxText>
      {FIELD.map(([x, y], i) => (
        <Clone key={i} x={x} y={y} w={170} at={many - 8 + i * 2} />
      ))}
      <Meter label="TRAINING EXPERIENCE" value={useRamp(many, ex + 10, 0.1, 0.95)} delay={many - 4} top={1420} />
      <Tag top={1620} delay={ex} color={ACCENT}>MORE TRAINING EXPERIENCE</Tag>
    </>
  );
};

const Fatigue: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const fa = cue.word('fatigue', 8);
  const out = cue.word('out', 8);
  const slump = useRamp(fa, out, 0, 1, easeOutCubic);
  return (
    <>
      <Background dim={0.1} />
      <Stage y={600} width={620} transform={`translateY(${slump * 120}px) rotate(${slump * 5}deg)`}>
        <Naruto mouth="grin" eyes={frame >= fa ? 'tired' : 'open'} sweat={slump} />
      </Stage>
      <Meter label="NARUTO'S ENERGY" value={useRamp(fa - 4, out + 6, 0.9, 0.15)} delay={fa - 4} top={1360} />
      <WinStamp text="WORN OUT" y={1600} delay={out - 2} rotate={-7} />
      <Tag top={480} delay={fa}>FATIGUE RETURNS TOO</Tag>
    </>
  );
};

const NextThunder: React.FC = () => {
  const cue = useCue();
  const fl = cue.word('Flying', 9);
  return (
    <>
      <Background />
      <SpeedLines cy={1000} inner={420} opacity={useRamp(fl - 4, fl + 4, 0.2, 0.6)} />
      <Stage y={600} width={600}>
        <Minato mouth="focused" eyes="serious" />
      </Stage>
      <ThunderKunai x={250} y={1300} size={300} angle={-30} />
      <ThunderKunai x={850} y={1260} size={260} angle={35} />
      <Flash at={fl} strength={0.5} />
      <SfxText x={540} y={1520} delay={fl} size={86} rotate={-4}>NEXT:</SfxText>
      <SfxText x={540} y={1640} delay={fl + 2} size={96} rotate={-4}>FLYING THUNDER GOD</SfxText>
      <Sfx at={fl} src="boom" volume={0.6} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <SpeedLines cy={1150} inner={440} opacity={0.6} />
    <Stage x={200} y={760} width={320}>
      <Naruto mouth="grin" />
    </Stage>
    <Stage x={880} y={760} width={320}>
      <Naruto mouth="grin" />
    </Stage>
    <Stage>
      <Naruto mouth="grin" fierce={0.5} />
    </Stage>
    <Title top={420} delay={2}>NARUTO POWERS</Title>
    <Tag delay={6} top={1620}>FOLLOW {config.handle.toUpperCase()}</Tag>
  </>
);

const baseVideo = defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing: timing as Timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: Solid },
    { line: 2, component: Split },
    { line: 3, component: Forbidden },
    { line: 4, component: Hundreds },
    { line: 5, component: Damage },
    { line: 6, component: Memories },
    { line: 7, component: Training },
    { line: 8, component: Fatigue },
    { line: 9, component: NextThunder },
    { outro: 1.8, component: Outro },
  ],
  musicHits: [
    { word: 'forbidden', line: 3 },
    { word: 'hundreds', line: 4 },
    { word: 'memories', line: 6, boost: 1.6 },
    { word: 'Flying', line: 9, boost: 1.6 },
  ],
});

export default withPresenterAvatar(baseVideo, {
  config,
  timing: timing as Timing,
});
