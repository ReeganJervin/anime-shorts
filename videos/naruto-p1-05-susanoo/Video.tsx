import React from 'react';
import {
  ACCENT, AbsoluteFill, Background, ChidoriSpark, Counter, CrescentMoon, Flash, Itachi, Kakashi, MANGA_SPOT, MangekyoEye, Meter, PainBody, Panel, Sfx, SfxText,
  SpeedLines, SplitMountain, Stage, StormCloud, SunSymbol, SusanooRibs, SusanooWarrior, Tag, Title, TotsukaBlade, WinStamp, YataMirror, defineVideo,
  easeOutCubic, panelRect, useCue, useCurrentFrame, useRamp, useShake, type Timing,
} from '../../src/kit';
import { withPresenterAvatar } from '../../src/scenes/anime-explainer/avatar/withPresenterAvatar';
import config from './config.json';
import timing from './timing.json';

// Naruto Phase 1, Episode 5: Susanoo. Each scene starts when its script line (0-based) is spoken.

const Hook: React.FC = () => {
  const cue = useCue();
  const pr = cue.word('protects', 0);
  const stage = useRamp(0, cue.word('warrior', 0) + 10, 0.6, 4, easeOutCubic);
  return (
    <>
      <Background dim={0.2} />
      <SpeedLines cy={1050} inner={480} opacity={0.35} />
      <SusanooWarrior x={540} y={1560} size={1000} stage={stage} />
      <Stage y={900} width={520}>
        <Itachi eyes="sharingan" />
      </Stage>
      <Tag top={1640} delay={pr}>SHIELD OF CHAKRA</Tag>
      <Sfx at={2} src="whoosh" volume={0.5} />
    </>
  );
};

const Siblings: React.FC = () => {
  const cue = useCue();
  const am = cue.word('Amaterasu', 1);
  const ts = cue.word('Tsukuyomi', 1);
  const br = cue.word('brother', 1);
  const st = cue.word('storm', 1);
  return (
    <>
      <Background />
      <Panel points={panelRect(36, 440, 316, 900)} enter="up" delay={am - 4}>
        <Background />
        <SunSymbol x={194} y={820} r={80} />
        <SfxText x={194} y={1110} size={76} rotate={-4}>SUN</SfxText>
        <SfxText x={194} y={1210} size={44} rotate={0}>AMATERASU</SfxText>
      </Panel>
      <Panel points={panelRect(382, 440, 316, 900)} enter="up" delay={ts - 4}>
        <Background />
        <CrescentMoon x={540} y={820} r={110} />
        <SfxText x={540} y={1110} size={76} rotate={-4}>MOON</SfxText>
        <SfxText x={540} y={1210} size={44} rotate={0}>TSUKUYOMI</SfxText>
      </Panel>
      <Panel points={panelRect(728, 440, 316, 900)} enter="up" delay={br - 4}>
        <Background />
        <StormCloud x={886} y={740} size={230} />
        <SfxText x={886} y={1110} size={76} rotate={-4} color={MANGA_SPOT}>STORM</SfxText>
        <SfxText x={886} y={1210} size={44} rotate={0} color={MANGA_SPOT}>SUSANOO</SfxText>
      </Panel>
      <Tag top={1420} delay={br}>3 SIBLING GODS</Tag>
      <Tag top={1540} delay={st} color={ACCENT}>THE BROTHER = SUSANOO</Tag>
      <Sfx at={st} src="boom" volume={0.45} />
    </>
  );
};

const BothEyes: React.FC = () => {
  const cue = useCue();
  const both = cue.word('both', 2);
  const aw = cue.word('awakened', 2);
  const left = useRamp(aw - 4, aw + 6, 0, 1, easeOutCubic);
  const right = useRamp(both - 4, both + 6, 0, 1, easeOutCubic);
  return (
    <>
      <Background dim={0.35} />
      {left > 0 && <MangekyoEye x={300} y={940} size={380 * left} pattern="itachi" />}
      {right > 0 && <MangekyoEye x={780} y={940} size={380 * right} pattern="itachi" />}
      <Title top={500} delay={aw} size={70}>MANGEKYŌ</Title>
      <WinStamp text="BOTH EYES" y={1440} delay={both + 2} rotate={-6} />
      <Sfx at={both} src="boom" volume={0.5} />
    </>
  );
};

const Stages: React.FC = () => {
  const cue = useCue();
  const ribs = cue.word('ribs', 3);
  const sk = cue.word('skeleton', 3);
  const ar = cue.word('armored', 3);
  const wa = cue.word('warrior', 3);
  const stage =
    useRamp(ribs - 4, ribs + 8) + useRamp(sk - 4, sk + 8) + useRamp(ar - 4, ar + 8) + useRamp(wa - 4, wa + 8);
  const shown = Math.max(1, Math.min(4, Math.ceil(stage - 0.05)));
  return (
    <>
      <Background />
      <SusanooWarrior x={540} y={1480} size={880} stage={Math.max(0.05, stage)} />
      <Counter label="STAGE" value={`${shown} / 4`} delay={ribs - 2} top={1540} width={420} />
      <Sfx at={ribs} src="whoosh" volume={0.4} />
      <Sfx at={sk} src="whoosh" volume={0.4} />
      <Sfx at={ar} src="whoosh" volume={0.4} />
      <Sfx at={wa} src="boom" volume={0.55} />
    </>
  );
};

const Perfect: React.FC = () => {
  const cue = useCue();
  const pf = cue.word('Perfect', 4);
  const sl = cue.word('slice', 4);
  const swing = useRamp(sl - 6, sl + 3, -25, 112, easeOutCubic);
  const cut = useRamp(sl, sl + 34);
  return (
    <>
      <Background dim={0.25} />
      <AbsoluteFill style={{ transform: useShake(sl + 4, 26, 14) }}>
        <SplitMountain x={770} y={1500} w={560} cut={cut} />
        <SusanooWarrior x={330} y={1050} size={560} stage={4} perfect sword={swing} />
      </AbsoluteFill>
      <SfxText x={780} y={860} delay={sl + 2} size={130} rotate={8}>SLICE!</SfxText>
      <Tag top={1620} delay={pf}>PERFECT SUSANOO</Tag>
      <Flash at={sl + 3} strength={0.5} />
      <Sfx at={sl} src="whoosh" volume={0.6} />
      <Sfx at={sl + 6} src="boom" volume={0.6} />
    </>
  );
};

const USERS: { name: string; color: string; x: number }[] = [
  { name: 'ITACHI', color: MANGA_SPOT, x: 190 },
  { name: 'SASUKE', color: '#7d4fb3', x: 540 },
  { name: 'MADARA', color: '#2f6fb8', x: 890 },
];

const Colors: React.FC = () => {
  const cue = useCue();
  const col = cue.word('color', 5);
  const wp = cue.word('weapons', 5);
  const a = useRamp(col - 10, col - 2);
  const b = useRamp(col - 4, col + 4);
  const c = useRamp(col + 2, col + 10);
  const ramps = [a, b, c];
  return (
    <>
      <Background />
      {USERS.map((u, i) => (
        <React.Fragment key={u.name}>
          <SusanooWarrior x={u.x} y={1240} size={330} stage={4 * ramps[i]} color={u.color} />
          {ramps[i] > 0.5 && <SfxText x={u.x} y={1320} size={58} rotate={0} color={u.color}>{u.name}</SfxText>}
        </React.Fragment>
      ))}
      <Tag top={1460} delay={col}>OWN COLOR</Tag>
      <Tag top={1580} delay={wp} color={ACCENT}>OWN WEAPONS</Tag>
    </>
  );
};

const Weapons: React.FC = () => {
  const cue = useCue();
  const tot = cue.word('Totsuka', 6);
  const seals = cue.word('seals', 6);
  const ya = cue.word('Yata', 6);
  const sh = cue.word('shield', 6);
  const blade = useRamp(tot - 4, tot + 12, 0, 1, easeOutCubic);
  const mirror = useRamp(ya - 2, ya + 8, 0, 1, easeOutCubic);
  const hit = useRamp(sh, sh + 14);
  return (
    <>
      <Background />
      <Title top={430} delay={2} size={66}>ITACHI'S WEAPONS</Title>
      <TotsukaBlade x={290} y={1260} size={640} t={blade} />
      <SfxText x={290} y={1490} delay={tot} size={54} rotate={0}>TOTSUKA BLADE</SfxText>
      <SfxText x={290} y={1610} delay={seals} size={100} rotate={-6} color={MANGA_SPOT}>SEALED!</SfxText>
      <YataMirror x={790} y={960} r={210} t={mirror} hit={hit} />
      <SfxText x={790} y={1260} delay={ya} size={54} rotate={0}>YATA MIRROR</SfxText>
      <SfxText x={790} y={1610} delay={sh} size={100} rotate={6} color={MANGA_SPOT}>BLOCKED!</SfxText>
      <Sfx at={seals} src="boom" volume={0.45} />
      <Sfx at={sh} src="boom" volume={0.45} />
    </>
  );
};

const Price: React.FC = () => {
  const cue = useCue();
  const pr = cue.word('price', 7);
  return (
    <>
      <Background dim={0.2} />
      <SusanooRibs x={540} y={1500} size={900} t={1} />
      <Stage y={640} width={600}>
        <Itachi eyes="sharingan" />
      </Stage>
      <WinStamp text="THE PRICE" y={1500} delay={pr} rotate={-8} />
      <Sfx at={pr} src="boom" volume={0.55} />
    </>
  );
};

const Pain: React.FC = () => {
  const cue = useCue();
  const pain = cue.word('pain', 8);
  const cell = cue.word('cell', 8);
  const burns = cue.word('burns', 8);
  const ch = cue.word('chakra', 8);
  const t = useRamp(pain - 6, cell + 10);
  const chakra = useRamp(burns - 4, ch + 10, 0.95, 0.12);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ transform: useShake(pain, 10, 30) }}>
        <PainBody x={540} y={940} size={700} t={t} />
      </AbsoluteFill>
      <Tag top={1360} delay={cell} color={ACCENT}>EVERY CELL</Tag>
      <Meter label="CHAKRA" value={chakra} delay={burns - 4} top={1500} />
    </>
  );
};

const NextChidori: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const sh = cue.word('Sharingan', 9);
  const chi = cue.word('Chidori', 9);
  const power = useRamp(sh, chi + 4, 0.3, 1);
  return (
    <>
      <Background />
      <SpeedLines cy={1000} inner={420} opacity={0.35} />
      <Stage x={620} y={600} width={600}>
        <Kakashi eye="serious" sharingan={frame >= sh} />
      </Stage>
      {frame >= sh && (
        <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <circle cx={672} cy={951} r={10} fill={MANGA_SPOT} stroke="#000" strokeWidth={2} />
          <circle cx={672} cy={951} r={3.5} fill="#000" />
        </svg>
      )}
      {frame >= sh && <ChidoriSpark x={370} y={1230} r={260} power={power} />}
      <SfxText x={540} y={1660} delay={chi - 4} size={110} rotate={-4}>NEXT: CHIDORI</SfxText>
      <Sfx at={chi} src="boom" volume={0.6} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <SpeedLines cy={1150} inner={440} opacity={0.6} />
    <SusanooRibs x={540} y={1640} size={900} t={1} />
    <Stage>
      <Itachi eyes="sharingan" />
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
    { line: 1, component: Siblings },
    { line: 2, component: BothEyes },
    { line: 3, component: Stages },
    { line: 4, component: Perfect },
    { line: 5, component: Colors },
    { line: 6, component: Weapons },
    { line: 7, component: Price },
    { line: 8, component: Pain },
    { line: 9, component: NextChidori },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'warrior', line: 3 },
    { word: 'slice', line: 4, boost: 1.6 },
    { word: 'price', line: 7 },
    { word: 'Chidori', line: 9, boost: 1.6 },
  ],
});

export default withPresenterAvatar(baseVideo, {
  config,
  timing: timing as Timing,
  expressions: {
    0: 'excited',
    2: 'excited',
    4: 'surprised',
    6: 'excited',
    7: 'surprised',
    8: 'surprised',
    9: 'excited',
  },
});
