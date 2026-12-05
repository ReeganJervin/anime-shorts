import React from 'react';
import {
  ACCENT, AbsoluteFill, ActionLines, Background, BirdFlock, ByakuganEye, ChidoriSpark, ElementIcon, Flash, Hand, ImpactStar, Inflow, INK, Kakashi,
  LightningBolt, MANGA_SPOT, PredictGhosts, Sasuke, SharinganEye, Sfx, SfxText, SpeedLines, Stage, Tag, TargetPost, Title, TunnelVision, WinStamp,
  defineVideo, easeOutCubic, useCue, useCurrentFrame, useRamp, useShake, type Timing,
} from '../../src/kit';
import { withPresenterAvatar } from '../../src/scenes/anime-explainer/avatar/withPresenterAvatar';
import config from './config.json';
import timing from './timing.json';

// Naruto Phase 1, Episode 6: Chidori. Each scene starts when its script line (0-based) is spoken.

/** Red Sharingan iris over Kakashi's left eye (the inked character is grey), for a Kakashi on <Stage x y width>. */
const KakashiRedEye: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const k = w / 600;
  const ex = x - w / 2 + 352 * k;
  const ey = y + 351 * k;
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <circle cx={ex} cy={ey} r={10 * k * 1.1} fill={MANGA_SPOT} stroke="#000" strokeWidth={2} />
      <circle cx={ex} cy={ey} r={3.6 * k} fill="#000" />
    </svg>
  );
};

const Hook: React.FC = () => {
  const cue = useCue();
  const dg = cue.word('dangerous', 0);
  return (
    <>
      <Background />
      <SpeedLines cy={1050} inner={460} opacity={0.35} />
      <Stage y={600} width={620}>
        <Kakashi eye="serious" />
      </Stage>
      <ChidoriSpark x={330} y={1200} r={210} power={useRamp(0, 10, 0.4, 1)} />
      <WinStamp text="DANGEROUS" y={1530} delay={dg} rotate={-7} />
      <Tag top={1720} delay={cue.word('own', 0)}>KAKASHI'S OWN JUTSU</Tag>
      <Sfx at={dg} src="boom" volume={0.5} />
    </>
  );
};

const LightningRelease: React.FC = () => {
  const cue = useCue();
  const li = cue.word('Lightning', 1);
  const hand = cue.word('hand', 1);
  const power = useRamp(li, hand + 6, 0.1, 1);
  return (
    <>
      <Background />
      <ElementIcon kind="lightning" x={540} y={620} size={230} />
      <Hand pose="paper" x={540} y={1300} size={440} />
      <Inflow x={540} y={1180} count={30} colors={[INK, MANGA_SPOT, INK]} from={li - 6} />
      <ChidoriSpark x={540} y={1180} r={200} power={power} />
      <Tag top={1600} delay={li}>LIGHTNING RELEASE</Tag>
      <Sfx at={hand} src="whoosh" volume={0.45} />
    </>
  );
};

const Birds: React.FC = () => {
  const cue = useCue();
  const bd = cue.word('birds', 2);
  const fly = useRamp(bd - 6, bd + 40, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <ChidoriSpark x={540} y={1050} r={280} />
      <BirdFlock x={540} y={1050} t={fly} spread={500} />
      <SfxText x={540} y={580} delay={2} size={110} rotate={-5}>CHI-CHI-CHI!</SfxText>
      <Tag top={1640} delay={cue.word('means', 2) - 4}>CHIDORI = 1,000 BIRDS</Tag>
      <Sfx at={bd} src="whoosh" volume={0.5} />
    </>
  );
};

const Charge: React.FC = () => {
  const cue = useCue();
  const ch = cue.word('charges', 3);
  const tg = cue.word('target', 3);
  const kx = useRamp(ch - 4, tg, 240, 500, (x) => x * x);
  return (
    <>
      <Background />
      <ActionLines angle={0} opacity={0.55} />
      <AbsoluteFill style={{ transform: useShake(tg, 22, 12) }}>
        <TargetPost x={850} y={1500} size={420} hit={useRamp(tg, tg + 16)} />
        <Stage x={kx} y={620} width={500}>
          <Kakashi eye="serious" />
        </Stage>
        <ChidoriSpark x={kx + 250} y={1240} r={190} />
      </AbsoluteFill>
      <ImpactStar x={830} y={1240} at={tg} size={360} color={MANGA_SPOT} />
      <SfxText x={680} y={1650} delay={tg} size={130} rotate={-6}>THRUST!</SfxText>
      <Tag top={460} delay={cue.word('speed', 3)}>INCREDIBLE SPEED</Tag>
      <Sfx at={ch} src="whoosh" volume={0.55} />
      <Sfx at={tg} src="boom" volume={0.6} />
    </>
  );
};

/** First-person view of the charge: the target ahead, your own Chidori in front of you. */
const ChargeView: React.FC<{ open: number }> = ({ open }) => (
  <>
    <Background />
    <SpeedLines cy={960} inner={200} opacity={0.5} />
    <TargetPost x={540} y={1060} size={240} />
    <TunnelVision cx={540} cy={960} open={open} />
    <ChidoriSpark x={540} y={1520} r={230} />
  </>
);

const Tunnel: React.FC = () => {
  const cue = useCue();
  const tn = cue.word('tunnel', 4);
  const open = useRamp(tn - 10, tn + 6, 1, 0.16, easeOutCubic);
  return (
    <>
      <ChargeView open={open} />
      <WinStamp text="TUNNEL VISION" y={560} delay={tn + 2} rotate={-5} />
      <Sfx at={tn} src="boom" volume={0.5} />
    </>
  );
};

const fist = (x: number, y: number) => <Hand pose="rock" x={x} y={y} size={240} rotate={90} />;

const CounterAttack: React.FC = () => {
  const cue = useCue();
  const ca = cue.word('counterattack', 5);
  const fx = useRamp(ca - 14, ca + 10, 1240, 790, easeOutCubic);
  return (
    <>
      <ChargeView open={0.16} />
      {fist(fx, 860)}
      <SfxText x={820} y={640} delay={ca + 2} size={120} rotate={10} color={MANGA_SPOT}>!!</SfxText>
      <Tag top={1200} delay={ca} color={ACCENT}>BLIND SPOT</Tag>
    </>
  );
};

const Tracks: React.FC = () => {
  const cue = useCue();
  const sh = cue.word('Sharingan', 6);
  const mv = cue.word('movements', 6);
  const eye = useRamp(sh - 4, sh + 6, 0.1, 1, easeOutCubic);
  const open = useRamp(sh + 4, sh + 20, 0.16, 1, easeOutCubic);
  const ghosts = useRamp(mv - 12, mv + 6, 0, 1, easeOutCubic);
  return (
    <>
      <ChargeView open={open} />
      <SharinganEye x={540} y={560} size={380} open={eye} />
      {fist(1000, 860)}
      <PredictGhosts x1={1000} y1={860} x2={760} y2={980} t={ghosts}>
        {(x, y) => fist(x, y)}
      </PredictGhosts>
      <Tag top={1130} delay={mv}>TRACKS MOVEMENT</Tag>
      <Flash at={sh} strength={0.35} />
    </>
  );
};

const Student: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const chi = cue.word('Chidori', 7);
  const sa = cue.word('Sasuke', 7);
  const power = useRamp(chi - 4, chi + 6);
  return (
    <>
      <Background />
      <Stage x={290} y={560} width={460}>
        <Kakashi eye="serious" sharingan />
      </Stage>
      <KakashiRedEye x={290} y={560} w={460} />
      <Stage x={790} y={560} width={460}>
        <Sasuke eyes="sharingan" mouth="determined" fierce={1} />
      </Stage>
      <SfxText x={290} y={1170} size={60} rotate={0}>KAKASHI</SfxText>
      <SfxText x={790} y={1170} delay={sa} size={60} rotate={0}>SASUKE</SfxText>
      {frame >= chi - 4 && <ChidoriSpark x={790} y={1360} r={180} power={power} />}
      <Tag top={1600} delay={cue.word('user', 7) - 6}>BOTH HAVE THE SHARINGAN</Tag>
      <Sfx at={sa} src="whoosh" volume={0.45} />
    </>
  );
};

const Raikiri: React.FC = () => {
  const cue = useCue();
  const cut = cue.word('cut', 8);
  const li = cue.word('lightning', 8);
  const rk = cue.word('Raikiri', 8);
  const bolt = useRamp(cut - 8, cut);
  const split = useRamp(li - 2, li + 6);
  return (
    <>
      <Background dim={0.45} />
      <AbsoluteFill style={{ transform: useShake(li, 24, 14) }}>
        <LightningBolt x1={620} y1={-40} x2={540} y2={880} t={bolt} />
        <LightningBolt x1={540} y1={900} x2={150} y2={1560} t={split} />
        <LightningBolt x1={540} y1={900} x2={930} y2={1560} t={split} />
        <Stage y={1000} width={560}>
          <Kakashi eye="serious" sharingan />
        </Stage>
        <KakashiRedEye x={540} y={1000} w={560} />
        <ChidoriSpark x={540} y={900} r={190} />
      </AbsoluteFill>
      <Flash at={li} strength={0.6} />
      <Tag top={1480} delay={cue.word('Blade', 8) - 2}>LIGHTNING BLADE</Tag>
      <WinStamp text="RAIKIRI" y={1700} delay={rk} rotate={-8} />
      <Sfx at={li} src="boom" volume={0.65} />
    </>
  );
};

const NextByakugan: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const by = cue.word('Byakugan', 9);
  const pop = useRamp(by - 4, by + 4, 0.2, 1, easeOutCubic);
  return (
    <>
      <Background />
      <SpeedLines cy={900} inner={380} opacity={0.35} />
      <SharinganEye x={280} y={900} size={360} />
      {frame >= by - 4 && <ByakuganEye x={790} y={900} size={340 * pop} />}
      <SfxText x={540} y={900} delay={by} size={120} rotate={-4}>VS</SfxText>
      <SfxText x={540} y={1360} delay={by} size={110} rotate={-4}>NEXT: BYAKUGAN</SfxText>
      <Tag top={1560} delay={cue.word('sees', 9)}>WHICH SEES MORE?</Tag>
      <Sfx at={by} src="boom" volume={0.6} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <SpeedLines cy={1150} inner={440} opacity={0.6} />
    <Stage>
      <Kakashi eye="serious" sharingan />
    </Stage>
    <ChidoriSpark x={300} y={1380} r={200} />
    <Title top={420} delay={2}>NARUTO POWERS</Title>
    <Tag delay={6} top={1620}>FOLLOW {config.handle.toUpperCase()}</Tag>
  </>
);

const baseVideo = defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing: timing as Timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: LightningRelease },
    { line: 2, component: Birds },
    { line: 3, component: Charge },
    { line: 4, component: Tunnel },
    { line: 5, component: CounterAttack },
    { line: 6, component: Tracks },
    { line: 7, component: Student },
    { line: 8, component: Raikiri },
    { line: 9, component: NextByakugan },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'target', line: 3 },
    { word: 'tunnel', line: 4 },
    { word: 'Sharingan', line: 6 },
    { word: 'lightning', line: 8, boost: 1.6 },
    { word: 'Byakugan', line: 9, boost: 1.5 },
  ],
});

export default withPresenterAvatar(baseVideo, {
  config,
  timing: timing as Timing,
});
