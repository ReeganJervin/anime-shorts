import React from 'react';
import {
  ACCENT, AbsoluteFill, ActionLines, Background, BladeSphere, CellZoom, DamageCracks, ElementIcon, Hand, Kakashi, MANGA_SPOT, Minato, Naruto,
  Rasengan, Rasenshuriken, SealScroll, Sfx, SfxText, SmokePuff, SpeedLines, Stage, StoneToad, Tag, Title, WinStamp, Yamato, defineVideo,
  easeOutCubic, useCue, useCurrentFrame, useRamp, useShake, type Timing,
} from '../../src/kit';
import { withPresenterAvatar } from '../../src/scenes/anime-explainer/avatar/withPresenterAvatar';
import config from './config.json';
import timing from './timing.json';

// Naruto Phase 2, Episode 11: Rasenshuriken. Each scene starts when its script line (0-based) is spoken.

const Hook: React.FC = () => {
  const cue = useCue();
  const hu = cue.word('hurt', 0);
  return (
    <>
      <Background />
      <SpeedLines cy={1200} inner={420} opacity={0.35} />
      <Stage x={620} y={520} width={500}>
        <Naruto mouth="determined" fierce={1} eyes={useCurrentFrame() >= hu ? 'tired' : 'open'} />
      </Stage>
      <Rasenshuriken x={300} y={1180} r={220} />
      <Hand pose="paper" x={300} y={1360} size={280} />
      <DamageCracks x={300} y={1440} len={260} angle={80} t={useRamp(hu - 4, hu + 14)} />
      <WinStamp text="IT HURT HIM" y={1640} delay={hu} rotate={-6} />
      <Sfx at={hu} src="boom" volume={0.5} />
    </>
  );
};

const Recipe: React.FC = () => {
  const cue = useCue();
  const rg = cue.word('Rasengan', 1);
  const wi = cue.word('Wind', 1);
  return (
    <>
      <Background />
      <Tag top={470} delay={wi}>RASENGAN + WIND RELEASE</Tag>
      <Rasengan x={270} y={900} r={140} scale={useRamp(rg - 4, rg + 6, 0.2, 1, easeOutCubic)} />
      <SfxText x={540} y={900} delay={wi - 2} size={130} rotate={0}>+</SfxText>
      {useCurrentFrame() >= wi - 2 && <ElementIcon kind="wind" x={810} y={900} size={240} />}
      <SfxText x={540} y={1130} delay={wi + 8} size={110} rotate={0}>=</SfxText>
      <Rasenshuriken x={540} y={1420} r={230} blades={useRamp(wi + 8, wi + 22, 0, 1, easeOutCubic)} />
      <Sfx at={wi + 8} src="whoosh" volume={0.5} />
    </>
  );
};

const MinatoTried: React.FC = () => {
  const cue = useCue();
  const na = cue.word('nature', 2);
  return (
    <>
      <Background />
      <Stage x={300} y={560} width={460}>
        <Minato mouth="focused" eyes="serious" />
      </Stage>
      <Rasengan x={300} y={1230} r={140} />
      <SfxText x={540} y={1230} delay={na - 6} size={110} rotate={0}>+</SfxText>
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: useRamp(na - 6, na + 2) }}>
        <circle cx={790} cy={1230} r={130} fill="none" stroke="#16141f" strokeWidth={8} strokeDasharray="22 16" />
      </svg>
      <SfxText x={790} y={1230} delay={na - 2} size={150} rotate={0} color={MANGA_SPOT}>?</SfxText>
      <Tag top={1460} delay={na}>MINATO NEVER FINISHED IT</Tag>
    </>
  );
};

/** A Shadow Clone that appears with a puff of smoke at `at`, holding a small swirl of wind. */
const Clone: React.FC<{ x: number; y: number; w: number; at: number }> = ({ x, y, w, at }) => {
  const frame = useCurrentFrame();
  const puff = useRamp(at - 2, at + 14);
  return (
    <>
      {frame >= at + 2 && (
        <Stage x={x} y={y} width={w}>
          <Naruto mouth="determined" fierce={0.7} />
        </Stage>
      )}
      <SmokePuff x={x} y={y + w * 0.5} r={w * 0.55} t={puff} />
    </>
  );
};

const FIELD: [number, number][] = Array.from({ length: 10 }, (_, i) => [150 + (i % 5) * 195, 990 + Math.floor(i / 5) * 190]);

const Training: React.FC = () => {
  const cue = useCue();
  const cl = cue.word('Clones', 3);
  const ya = cue.word('Yamato', 3);
  const ka = cue.word('Kakashi', 3);
  return (
    <>
      <Background />
      <Stage x={230} y={470} width={340}>
        <Kakashi eye="lazy" />
      </Stage>
      <Stage x={850} y={470} width={340}>
        <Yamato mouth="neutral" />
      </Stage>
      <SfxText x={230} y={900} delay={ka} size={50} rotate={0}>KAKASHI</SfxText>
      <SfxText x={850} y={900} delay={ya} size={50} rotate={0}>YAMATO</SfxText>
      {FIELD.map(([x, y], i) => (
        <Clone key={i} x={x} y={y} w={160} at={cl - 10 + i * 2} />
      ))}
      <Tag top={1430} delay={cl}>SHADOW CLONE TRAINING</Tag>
      <Tag top={1550} delay={ya + 4} color={ACCENT}>WIND RELEASE MASTERED</Tag>
    </>
  );
};

const Blades: React.FC = () => {
  const cue = useCue();
  const hi = cue.word('hits', 4);
  const bl = cue.word('blades', 4);
  return (
    <>
      <Background dim={0.15} />
      <AbsoluteFill style={{ transform: useShake(hi, 22, 12) }}>
        {useCurrentFrame() < hi && <Rasenshuriken x={540} y={1000} r={220} />}
        <BladeSphere x={540} y={1000} r={400} t={useRamp(hi - 2, bl + 12)} />
      </AbsoluteFill>
      <SfxText x={540} y={1520} delay={hi} size={130} rotate={-6}>SHRRRK!</SfxText>
      <Tag top={1650} delay={bl}>MICROSCOPIC WIND BLADES</Tag>
      <Sfx at={hi} src="boom" volume={0.6} />
    </>
  );
};

const Cells: React.FC = () => {
  const cue = useCue();
  const at = cue.word('attack', 5);
  const ce = cue.word('cellular', 5);
  return (
    <>
      <Background />
      <CellZoom x={520} y={940} r={380} cut={useRamp(at, ce + 6)} />
      <Tag top={1440} delay={cue.word('pathways', 5)}>PATHWAYS + CELLS</Tag>
      <Tag top={1560} delay={ce} color={ACCENT}>CELLULAR LEVEL</Tag>
      <Sfx at={at} src="whoosh" volume={0.5} />
    </>
  );
};

const CloseRange: React.FC = () => {
  const cue = useCue();
  const ra = cue.word('range', 6);
  const ar = cue.word('arm', 6);
  const frame = useCurrentFrame();
  return (
    <>
      <Background />
      <SpeedLines cy={1200} inner={380} opacity={0.3} />
      <Stage y={560} width={480}>
        <Naruto mouth={frame >= ar ? 'tired' : 'determined'} eyes={frame >= ar ? 'tired' : 'open'} fierce={1} />
      </Stage>
      <Rasenshuriken x={540} y={1200} r={200} />
      <Hand pose="paper" x={540} y={1370} size={280} />
      <DamageCracks x={540} y={1440} len={300} angle={90} t={useRamp(ar - 6, ar + 12)} />
      <Tag top={470} delay={ra}>CLOSE RANGE ONLY</Tag>
      <SfxText x={820} y={1560} delay={ar} size={90} rotate={8} color={MANGA_SPOT}>HIS ARM!</SfxText>
      <Sfx at={ar} src="boom" volume={0.5} />
    </>
  );
};

const Forbidden: React.FC = () => {
  const cue = useCue();
  const fb = cue.word('forbade', 7);
  return (
    <>
      <Background />
      <SealScroll x={540} y={880} w={820} open={useRamp(0, 14, 0, 1, easeOutCubic)} />
      <WinStamp text="FORBIDDEN" y={880} delay={fb} rotate={-8} />
      <Tag top={1200} delay={cue.word('Tsunade', 7)}>TSUNADE'S ORDER</Tag>
      <Tag top={1320} delay={cue.word('permanently', 7)} color={ACCENT}>RISK OF PERMANENT HARM</Tag>
      <Sfx at={fb} src="boom" volume={0.5} />
    </>
  );
};

const Throw: React.FC = () => {
  const cue = useCue();
  const sa = cue.word('Sage', 8);
  const th = cue.word('throw', 8);
  const fly = useRamp(th - 2, th + 16, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <ActionLines angle={0} opacity={useRamp(th - 2, th + 4, 0, 0.5)} />
      <Stage x={300} y={640} width={460}>
        <Naruto mouth="determined" eyes="sage" fierce={1} />
      </Stage>
      <Rasenshuriken x={420 + 360 * fly} y={1120 - 160 * fly} r={170 + 20 * fly} />
      <Tag top={470} delay={sa}>SAGE MODE</Tag>
      <SfxText x={700} y={1470} delay={th} size={130} rotate={-6}>THROW!</SfxText>
      <Tag top={1620} delay={cue.word('distance', 8)} color={ACCENT}>FROM A DISTANCE</Tag>
      <Sfx at={th} src="whoosh" volume={0.6} />
    </>
  );
};

const NextSage: React.FC = () => {
  const cue = useCue();
  const sa = cue.word('Sage', 9);
  const st = cue.word('stone', 9);
  return (
    <>
      <Background />
      <Stage x={540} y={430} width={360}>
        <Naruto mouth="grin" eyes="sage" fierce={0.6} />
      </Stage>
      <StoneToad x={540} y={1340} size={500} stone={useRamp(st - 12, st + 4)} />
      <SfxText x={540} y={1500} delay={sa} size={100} rotate={-4}>NEXT: SAGE MODE</SfxText>
      <Tag top={1640} delay={st - 2} color={ACCENT}>TOO MUCH = STONE</Tag>
      <Sfx at={sa} src="boom" volume={0.55} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <SpeedLines cy={1150} inner={440} opacity={0.6} />
    <Stage>
      <Naruto mouth="grin" eyes="sage" fierce={0.6} />
    </Stage>
    <Rasenshuriken x={250} y={1380} r={180} />
    <Title top={420} delay={2}>NARUTO POWERS</Title>
    <Tag delay={6} top={1620}>FOLLOW {config.handle.toUpperCase()}</Tag>
  </>
);

const baseVideo = defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing: timing as Timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: Recipe },
    { line: 2, component: MinatoTried },
    { line: 3, component: Training },
    { line: 4, component: Blades },
    { line: 5, component: Cells },
    { line: 6, component: CloseRange },
    { line: 7, component: Forbidden },
    { line: 8, component: Throw },
    { line: 9, component: NextSage },
    { outro: 1.8, component: Outro },
  ],
  musicHits: [
    { word: 'hurt', line: 0 },
    { word: 'hits', line: 4, boost: 1.6 },
    { word: 'arm', line: 6 },
    { word: 'throw', line: 8, boost: 1.5 },
    { word: 'stone', line: 9 },
  ],
});

export default withPresenterAvatar(baseVideo, {
  config,
  timing: timing as Timing,
});
