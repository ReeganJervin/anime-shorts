import React from 'react';
import {
  ACCENT, AbsoluteFill, ActionLines, Background, ChakraBody, Counter, Crows, Flash, Hand, HandSign, IllusionWarp, Kakashi, MangekyoTeaser, Meter,
  Naruto, PopSymbol, PredictGhosts, Sasuke, SharinganEye, Sfx, SfxText, SpeedLines, Stage, Tag, Title, UchihaCrest, WinStamp, defineVideo,
  easeOutCubic, interpolate, useCue, useCurrentFrame, useRamp, type SignName,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Naruto Phase 1, Episode 1: what the Sharingan actually does. Each scene starts when its script line (0-based) is spoken.

const Hook: React.FC = () => {
  const cue = useCue();
  const copies = cue.word('copies', 0);
  return (
    <>
      <Background />
      <SpeedLines cy={1000} inner={330} />
      <SharinganEye x={540} y={1000} size={820} open={useRamp(0, 10, 0.1, 1, easeOutCubic)} />
      <WinStamp text="JUST COPY?" y={1480} delay={copies} rotate={-8} />
      <SfxText x={540} y={1690} delay={copies + 14} size={96} rotate={-4}>MORE THAN THAT!</SfxText>
      <Sfx at={4} src="whoosh" volume={0.5} />
    </>
  );
};

const Uchiha: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const emo = cue.word('emotion', 1);
  return (
    <>
      <Background />
      <UchihaCrest x={840} y={560} size={230} scale={useRamp(0, 10, 0, 1, easeOutCubic)} />
      <Stage y={600} width={600}>
        <Sasuke mouth={frame >= emo ? 'determined' : 'neutral'} eyes={frame >= emo ? 'sharingan' : 'normal'} fierce={frame >= emo ? 1 : 0} />
      </Stage>
      <Tag top={1320} delay={cue.word('Uchiha', 1)}>UCHIHA CLAN</Tag>
      {frame >= emo && <SharinganEye x={540} y={1600} size={400} />}
      <Flash at={emo} strength={0.6} />
      <Sfx at={emo} src="boom" volume={0.55} />
    </>
  );
};

const Insight: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const ch = cue.word('chakra', 2);
  const mv = cue.word('movements', 2);
  return (
    <>
      <Background />
      <Title top={430} delay={2} size={64}>POWER 1: INSIGHT</Title>
      <SharinganEye x={540} y={700} size={440} />
      <ChakraBody x={540} y={1300} height={680} network={useRamp(ch - 4, ch + 10)} points={useRamp(ch, ch + 14)} />
      <Tag top={1690} delay={ch}>SEES CHAKRA</Tag>
      {frame >= mv - 2 && <ActionLines opacity={0.4} />}
      <SfxText x={800} y={1100} delay={mv} size={80} rotate={8}>TRACKS IT!</SfxText>
    </>
  );
};

const Predict: React.FC = () => {
  const cue = useCue();
  const pred = cue.word('predict', 3);
  const fist = (x: number, y: number) => <Hand pose="rock" x={x} y={y} size={260} rotate={-90} />;
  return (
    <>
      <Background />
      <SharinganEye x={760} y={620} size={420} />
      {fist(220, 1200)}
      <PredictGhosts x1={220} y1={1200} x2={900} y2={1100} t={useRamp(pred - 10, pred + 6, 0, 1, easeOutCubic)}>
        {(x, y) => fist(x, y)}
      </PredictGhosts>
      <SfxText x={540} y={1500} delay={pred} size={140} rotate={-6}>PREDICT!</SfxText>
      <Tag top={1680} delay={pred + 4}>READS TINY MUSCLE MOVES</Tag>
    </>
  );
};

const SIGNS: SignName[] = ['snake', 'ram', 'monkey', 'boar', 'horse', 'tiger'];

const Copy: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const copy = cue.word('copy', 4);
  const blood = cue.word('bloodline', 4);
  return (
    <>
      <Background />
      <HandSign sign={SIGNS[Math.floor(frame / 6) % SIGNS.length]} x={540} y={1360} size={380} />
      <SharinganEye x={540} y={760} size={700} />
      <AbsoluteFill style={{ opacity: 0.35 }}>
        <HandSign sign={SIGNS[Math.floor(frame / 6) % SIGNS.length]} x={540} y={760} size={120} />
      </AbsoluteFill>
      <WinStamp text="COPIED" y={1080} delay={copy} rotate={-8} />
      <Tag top={1690} delay={blood} color={ACCENT}>CANNOT COPY KEKKEI GENKAI</Tag>
      <Sfx at={copy} src="boom" volume={0.45} />
    </>
  );
};

const CopyNinja: React.FC = () => {
  const cue = useCue();
  const thou = cue.word('thousand', 5);
  const n = Math.round(useRamp(2, thou + 4, 0, 1000, (x) => x * (2 - x)));
  return (
    <>
      <Background />
      <SpeedLines cy={1000} inner={420} opacity={0.5} />
      <Stage y={620} width={680}>
        <Kakashi eye="serious" sharingan />
      </Stage>
      <Counter label="TECHNIQUES COPIED" value={n >= 1000 ? '1,000+' : n.toLocaleString('en-US')} delay={0} top={1240} width={560} />
      <Title top={1560} delay={cue.word('Copy', 5)} size={92}>COPY NINJA</Title>
    </>
  );
};

const Hypnosis: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const gen = cue.word('genjutsu', 6);
  const warp = useRamp(gen - 4, gen + 10);
  return (
    <>
      <Background dim={warp * 0.28} />
      <IllusionWarp power={warp} cx={540} cy={1250} />
      <Crows t={useRamp(gen, gen + 30)} />
      <Title top={430} delay={2} size={64}>POWER 2: HYPNOSIS</Title>
      <SharinganEye x={540} y={720} size={480} />
      <Stage y={920} width={560}>
        <Naruto eyes={frame >= gen ? 'dazed' : 'open'} mouth={frame >= gen ? 'tired' : 'curious'} sweat={warp} />
      </Stage>
      <Tag top={1690} delay={gen} color={ACCENT}>TRAPPED IN GENJUTSU</Tag>
    </>
  );
};

const Tomoe: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const at = [cue.word('one', 7), cue.word('two', 7), cue.word('three', 7)];
  const stage = at.filter((t) => frame >= t - 2).length;
  return (
    <>
      <Background />
      <Title top={430} delay={2} size={70}>IT EVOLVES</Title>
      {[1, 2, 3].map((n, i) => (
        <AbsoluteFill key={n} style={{ opacity: frame >= at[i] - 2 ? 1 : 0.15 }}>
          <SharinganEye x={540} y={700 + i * 330} size={430} tomoe={n as 1 | 2 | 3} spin={0.5} />
        </AbsoluteFill>
      ))}
      <Meter label="MATURITY" value={interpolate(stage, [0, 3], [0.1, 1])} top={1620} />
    </>
  );
};

const AlwaysOn: React.FC = () => {
  const cue = useCue();
  const off = cue.word('off', 8);
  const drain = cue.word('chakra', 8);
  return (
    <>
      <Background />
      <Stage y={560} width={700}>
        <Kakashi eye="lazy" sharingan />
      </Stage>
      <WinStamp text="ALWAYS ON" y={1240} delay={off} rotate={-6} />
      <Meter label="KAKASHI'S CHAKRA" value={useRamp(off, drain + 20, 0.9, 0.25)} delay={off - 4} top={1480} />
      <Tag top={1680} delay={drain}>CONSTANT DRAIN</Tag>
    </>
  );
};

const NextMangekyo: React.FC = () => {
  const cue = useCue();
  const mg = cue.word('Mangekyō', 9);
  return (
    <>
      <Background dim={useRamp(mg, mg + 10, 0, 0.35)} />
      <SpeedLines cy={1000} inner={360} opacity={0.6} />
      <SharinganEye x={540} y={1000} size={760} spin={useRamp(0, mg, 1, 6)} />
      <MangekyoTeaser x={540} y={1000} size={760} t={useRamp(mg - 6, mg + 8, 0, 1, easeOutCubic)} />
      <PopSymbol x={820} y={700} delay={mg + 4}>?</PopSymbol>
      <SfxText x={540} y={1560} delay={mg} size={110} rotate={-4}>NEXT: MANGEKYŌ</SfxText>
      <Sfx at={mg} src="boom" volume={0.6} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <SpeedLines cy={1150} inner={440} opacity={0.6} />
    <Stage>
      <Sasuke mouth="smirk" eyes="sharingan" />
    </Stage>
    <Title top={420} delay={2}>NARUTO POWERS</Title>
    <Tag delay={6} top={1620}>FOLLOW {config.handle.toUpperCase()}</Tag>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: Uchiha },
    { line: 2, component: Insight },
    { line: 3, component: Predict },
    { line: 4, component: Copy },
    { line: 5, component: CopyNinja },
    { line: 6, component: Hypnosis },
    { line: 7, component: Tomoe },
    { line: 8, component: AlwaysOn },
    { line: 9, component: NextMangekyo },
    { outro: 2.0, component: Outro },
  ],
  musicHits: [
    { word: 'emotion', line: 1 },
    { word: 'copy', line: 4 },
    { word: 'genjutsu', line: 6 },
    { word: 'Mangekyō', line: 9, boost: 1.6 },
  ],
});
