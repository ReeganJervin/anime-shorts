import React from 'react';
import {
  ACCENT, AbsoluteFill, Background, ByakuganEye, ChakraNetwork, Counter, Hand, HandSign, ImpactStar, MANGA_SPOT, Naruto, PredictGhosts, Scoreboard,
  SharinganEye, Sfx, SfxText, SmokePuff, SpeedLines, Stage, Tag, Title, VisionCircle, WinStamp, XrayWall, defineVideo, easeOutCubic, useCue,
  useCurrentFrame, useRamp, useShake, type ScoreRow, type Timing,
} from '../../src/kit';
import { withPresenterAvatar } from '../../src/scenes/anime-explainer/avatar/withPresenterAvatar';
import config from './config.json';
import timing from './timing.json';

// Naruto Phase 1, Episode 7: Sharingan vs Byakugan. Each scene starts when its script line (0-based) is spoken.

const Intro: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const by = cue.word('Byakugan', 0);
  const pop = useRamp(by - 4, by + 4, 0.2, 1, easeOutCubic);
  return (
    <>
      <Background />
      <SpeedLines cy={900} inner={380} opacity={0.35} />
      <SharinganEye x={280} y={900} size={360} />
      {frame >= by - 4 && <ByakuganEye x={790} y={900} size={340 * pop} />}
      <SfxText x={540} y={900} delay={by} size={120} rotate={-4}>VS</SfxText>
      <Tag top={1280} delay={cue.word('legendary', 0)}>2 LEGENDARY EYES</Tag>
      <Tag top={1400} delay={cue.word('differently', 0)} color={ACCENT}>SEE DIFFERENTLY</Tag>
    </>
  );
};

const Hyuga: React.FC = () => {
  const cue = useCue();
  const vn = cue.word('veins', 1);
  return (
    <>
      <Background dim={0.15} />
      <ByakuganEye x={540} y={900} size={760} veins={useRamp(vn - 8, vn + 8)} />
      <Tag top={1380} delay={cue.word('Hyuga', 1)}>HYUGA CLAN</Tag>
      <Tag top={1500} delay={vn} color={ACCENT}>VEINS BULGE</Tag>
      <Sfx at={vn} src="whoosh" volume={0.45} />
    </>
  );
};

const Vision: React.FC = () => {
  const cue = useCue();
  const dir = cue.word('direction', 2);
  const bl = cue.word('blind', 2);
  return (
    <>
      <Background />
      <VisionCircle x={540} y={980} r={380} sweep={useRamp(dir - 10, dir + 12, 0, 1, easeOutCubic)} blind={useRamp(bl - 2, bl + 24)} />
      <Tag top={470} delay={dir}>ALMOST 360°</Tag>
      <Tag top={1460} delay={bl} color={ACCENT}>TINY BLIND SPOT</Tag>
      <Tag top={1580} delay={bl + 10}>BEHIND THE NECK</Tag>
      <Sfx at={bl} src="boom" volume={0.4} />
    </>
  );
};

const Obstacles: React.FC = () => {
  const cue = useCue();
  const ob = cue.word('obstacles', 3);
  return (
    <>
      <Background />
      <XrayWall x={540} y={950} w={900} h={680} lens={useRamp(ob - 4, ob + 12, 0, 1, easeOutCubic)} />
      <Tag top={1380} delay={ob}>SEE THROUGH OBSTACLES</Tag>
      <Tag top={1500} delay={cue.word('away', 3)} color={ACCENT}>SPOTS FAR-AWAY TARGETS</Tag>
      <Sfx at={ob} src="whoosh" volume={0.45} />
    </>
  );
};

const Network: React.FC = () => {
  const cue = useCue();
  const nw = cue.word('network', 4);
  const n = cue.word('361', 4);
  const pts = useRamp(nw, n + 6);
  return (
    <>
      <Background />
      <ChakraNetwork x={540} y={960} size={820} net={useRamp(nw - 6, nw + 10)} points={pts} />
      <Counter label="CHAKRA POINTS" value={String(Math.round(361 * pts))} delay={nw} top={1440} width={520} />
    </>
  );
};

const GentleFist: React.FC = () => {
  const cue = useCue();
  const g = cue.word('Gentle', 5);
  const st = cue.word('strikes', 5);
  const ch = cue.word('chakra', 5);
  const px = useRamp(g - 4, st, 1220, 790, easeOutCubic);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ transform: useShake(st, 16, 10) }}>
        <ChakraNetwork x={540} y={960} size={820} net={1} points={1} blocked={useRamp(st, ch + 10)} />
      </AbsoluteFill>
      <Hand pose="paper" x={px} y={860} size={300} rotate={-90} />
      <ImpactStar x={690} y={850} at={st} size={260} color={MANGA_SPOT} />
      <Tag top={1440} delay={g}>GENTLE FIST</Tag>
      <WinStamp text="DISRUPTED" y={1620} delay={ch} rotate={-6} />
      <Sfx at={st} src="boom" volume={0.5} />
    </>
  );
};

const fist = (x: number, y: number, size = 240) => <Hand pose="rock" x={x} y={y} size={size} rotate={-90} />;

const Reads: React.FC = () => {
  const cue = useCue();
  const mv = cue.word('movement', 6);
  const cp = cue.word('copying', 6);
  return (
    <>
      <Background />
      <SharinganEye x={540} y={600} size={400} />
      {fist(200, 1020)}
      <PredictGhosts x1={200} y1={1020} x2={860} y2={1000} t={useRamp(mv - 10, mv + 6, 0, 1, easeOutCubic)}>
        {(x, y) => fist(x, y)}
      </PredictGhosts>
      <Tag top={1180} delay={mv}>READS MOVEMENT</Tag>
      <HandSign sign="tiger" x={300} y={1440} size={240} />
      <HandSign sign="tiger" x={780} y={1440} size={240} ghost={useRamp(cp - 4, cp + 8, 1, 0)} />
      <Tag top={1640} delay={cp} color={ACCENT}>COPIES JUTSU</Tag>
    </>
  );
};

const BOARD_TOP = 470;

const Further: React.FC = () => {
  const cue = useCue();
  const fu = cue.word('further', 7);
  const wi = cue.word('wider', 7);
  const rows: ScoreRow[] = [
    { label: 'RANGE', winner: 'left', at: fu },
    { label: 'WIDTH', winner: 'left', at: wi },
    { label: 'CHAKRA SIGHT', winner: 'left', at: wi + 10 },
  ];
  return (
    <>
      <Background />
      <Scoreboard rows={rows} top={BOARD_TOP} />
      <ByakuganEye x={540} y={1450} size={460} />
      <Sfx at={fu} src="whoosh" volume={0.4} />
    </>
  );
};

const Coming: React.FC = () => {
  const cue = useCue();
  const co = cue.word('coming', 8);
  const pr = cue.word('predicting', 8);
  const rows: ScoreRow[] = [
    { label: 'RANGE', winner: 'left', at: -999 },
    { label: 'WIDTH', winner: 'left', at: -999 },
    { label: 'CHAKRA SIGHT', winner: 'left', at: -999 },
    { label: 'MOVEMENT', winner: 'right', at: co },
    { label: 'PREDICTION', winner: 'right', at: pr },
  ];
  return (
    <>
      <Background />
      <Scoreboard rows={rows} top={BOARD_TOP} />
      <SharinganEye x={540} y={1250} size={320} />
      {fist(220, 1560, 200)}
      <PredictGhosts x1={220} y1={1560} x2={820} y2={1560} t={useRamp(co - 6, pr + 6, 0, 1, easeOutCubic)}>
        {(x, y) => fist(x, y, 200)}
      </PredictGhosts>
      <Sfx at={co} src="whoosh" volume={0.4} />
    </>
  );
};

/** A Shadow Clone that appears with a puff of smoke at `at`. */
const Clone: React.FC<{ x: number; y: number; w: number; at: number }> = ({ x, y, w, at }) => {
  const frame = useCurrentFrame();
  const puff = useRamp(at - 2, at + 14);
  return (
    <>
      {frame >= at + 2 && (
        <Stage x={x} y={y} width={w}>
          <Naruto mouth="grin" fierce={0.5} />
        </Stage>
      )}
      <SmokePuff x={x} y={y + w * 0.5} r={w * 0.55} t={puff} />
    </>
  );
};

const NextClones: React.FC = () => {
  const cue = useCue();
  const sh = cue.word('Shadow', 9);
  return (
    <>
      <Background />
      <SpeedLines cy={1000} inner={420} opacity={0.35} />
      <Clone x={190} y={640} w={320} at={sh + 2} />
      <Clone x={890} y={640} w={320} at={sh + 6} />
      <Clone x={540} y={560} w={320} at={sh + 10} />
      <Stage x={540} y={900} width={500}>
        <Naruto mouth="grin" fierce={0.5} />
      </Stage>
      <SfxText x={540} y={1650} delay={sh} size={96} rotate={-4}>NEXT: SHADOW CLONES</SfxText>
      <Sfx at={sh} src="boom" volume={0.55} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <SpeedLines cy={1000} inner={420} opacity={0.6} />
    <SharinganEye x={280} y={1000} size={360} />
    <ByakuganEye x={790} y={1000} size={340} />
    <Title top={420} delay={2}>NARUTO POWERS</Title>
    <Tag delay={6} top={1620}>FOLLOW {config.handle.toUpperCase()}</Tag>
  </>
);

const baseVideo = defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing: timing as Timing,
  scenes: [
    { line: 0, component: Intro },
    { line: 1, component: Hyuga },
    { line: 2, component: Vision },
    { line: 3, component: Obstacles },
    { line: 4, component: Network },
    { line: 5, component: GentleFist },
    { line: 6, component: Reads },
    { line: 7, component: Further },
    { line: 8, component: Coming },
    { line: 9, component: NextClones },
    { outro: 1.8, component: Outro },
  ],
  musicHits: [
    { word: 'blind', line: 2 },
    { word: '361', line: 4, boost: 1.5 },
    { word: 'strikes', line: 5 },
    { word: 'Shadow', line: 9, boost: 1.6 },
  ],
});

export default withPresenterAvatar(baseVideo, {
  config,
  timing: timing as Timing,
});
