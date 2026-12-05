import React from 'react';
import {
  ACCENT, Background, Blink, EnemySilhouette, Flash, Hand, ImpactStar, INK, MANGA_SPOT, Minato, PAPER, RockLee, SFX_FONT, Sfx, SfxText, SpeedLines,
  Stage, Tag, ThunderFormula, ThunderKunai, Title, WinStamp, defineVideo, easeOutCubic, useCue, useCurrentFrame, useRamp, type Timing,
} from '../../src/kit';
import { withPresenterAvatar } from '../../src/scenes/anime-explainer/avatar/withPresenterAvatar';
import config from './config.json';
import timing from './timing.json';

// Naruto Phase 1, Episode 9: Flying Thunder God. Each scene starts when its script line (0-based) is spoken.

/** Minato standing at (x, y, w) from frame `from` until `to`, appearing with a blink and leaving a fading ghost. */
const MinatoAt: React.FC<{ x: number; y: number; w: number; from: number; to?: number; mouth?: 'smile' | 'determined' | 'focused' }> = ({ x, y, w, from, to = 1e9, mouth = 'focused' }) => {
  const frame = useCurrentFrame();
  const ghost = useRamp(to, to + 10, 0.45, 0);
  if (frame < from) return null;
  const here = frame < to;
  if (!here && ghost <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: here ? 1 : ghost, filter: here ? undefined : 'grayscale(1)' }}>
        <Stage x={x} y={y} width={w}>
          <Minato mouth={mouth} eyes="serious" />
        </Stage>
      </div>
      <Blink x={x} y={y + w * 0.5} at={from} r={w * 0.55} />
    </>
  );
};

const Instant: React.FC = () => {
  const cue = useCue();
  const ins = cue.word('instant', 0);
  return (
    <>
      <Background />
      <SpeedLines cy={1000} inner={460} opacity={0.3} />
      <MinatoAt x={260} y={560} w={380} from={0} to={18} />
      <MinatoAt x={810} y={760} w={380} from={18} to={38} />
      <MinatoAt x={540} y={1000} w={560} from={38} mouth="smile" />
      <Tag top={1680} delay={ins}>INSTANT</Tag>
      <Sfx at={18} src="whoosh" volume={0.4} />
      <Sfx at={38} src="whoosh" volume={0.4} />
    </>
  );
};

const Name: React.FC = () => {
  const cue = useCue();
  const fl = cue.word('Flying', 1);
  const st = cue.word('space-time', 1);
  const sec = cue.word('Second', 1);
  return (
    <>
      <Background />
      <Title top={470} delay={fl} size={66}>FLYING THUNDER GOD</Title>
      <ThunderFormula x={540} y={900} size={440} t={useRamp(fl - 4, st + 10)} glow={useRamp(st, st + 6)} />
      <Tag top={1240} delay={st}>SPACE-TIME JUTSU</Tag>
      <Tag top={1360} delay={sec} color={ACCENT}>2ND HOKAGE: TOBIRAMA SENJU</Tag>
    </>
  );
};

const Formula: React.FC = () => {
  const cue = useCue();
  const ob = cue.word('object', 2);
  const su = cue.word('surface', 2);
  const pe = cue.word('person', 2);
  return (
    <>
      <Background />
      <ThunderKunai x={220} y={1000} size={340} angle={0} />
      <ThunderFormula x={220} y={1180} size={120} t={useRamp(ob - 2, ob + 10)} glow={useRamp(ob + 8, ob + 12)} />
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <rect x={420} y={860} width={240} height={280} rx={14} fill={PAPER} stroke={INK} strokeWidth={10} />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={432} y1={920 + i * 80} x2={648} y2={930 + i * 80} stroke={INK} strokeWidth={4} opacity={0.35} />
        ))}
      </svg>
      <ThunderFormula x={540} y={1000} size={150} t={useRamp(su - 2, su + 10)} glow={useRamp(su + 8, su + 12)} />
      <EnemySilhouette x={860} y={1000} size={520} mark={useRamp(pe - 2, pe + 10)} />
      <SfxText x={220} y={1330} delay={ob} size={58} rotate={0}>OBJECT</SfxText>
      <SfxText x={540} y={1330} delay={su} size={58} rotate={0}>SURFACE</SfxText>
      <SfxText x={860} y={1330} delay={pe} size={58} rotate={0} color={MANGA_SPOT}>PERSON</SfxText>
      <Tag top={1460} delay={cue.word('formula', 2)}>A FORMULA THAT STAYS</Tag>
    </>
  );
};

const Teleport: React.FC = () => {
  const cue = useCue();
  const tp = cue.word('teleport', 3);
  const fo = cue.word('follow', 3);
  return (
    <>
      <Background />
      <ThunderFormula x={820} y={1460} size={160} glow={1} />
      <MinatoAt x={260} y={650} w={400} from={-10} to={tp + 2} />
      <MinatoAt x={820} y={960} w={400} from={tp + 2} />
      <SfxText x={540} y={1660} delay={tp + 2} size={120} rotate={-5}>TELEPORT!</SfxText>
      <Tag top={460} delay={fo} color={ACCENT}>NO RUNNING: SPACE-TIME</Tag>
      <Flash at={tp + 2} strength={0.35} />
      <Sfx at={tp + 2} src="whoosh" volume={0.55} />
    </>
  );
};

/** A kunai flying from (sx, sy) to (tx, ty) along an arc; `p` 0..1. */
const FlyingKunai: React.FC<{ sx: number; sy: number; tx: number; ty: number; p: number }> = ({ sx, sy, tx, ty, p }) => {
  if (p <= 0) return null;
  const x = sx + (tx - sx) * p;
  const y = sy + (ty - sy) * p - Math.sin(Math.PI * p) * 160;
  const angle = p >= 1 ? 160 : (Math.atan2(tx - sx, -(ty - sy - Math.cos(Math.PI * p) * 160 * Math.PI)) * 180) / Math.PI;
  return <ThunderKunai x={x} y={y} size={170} angle={angle} />;
};

const THROWN: [number, number][] = [
  [200, 720],
  [880, 820],
  [560, 560],
];

const Throw: React.FC = () => {
  const cue = useCue();
  const tp = cue.word('three-pronged', 4);
  const th = cue.word('threw', 4);
  const ps = [useRamp(th - 4, th + 10), useRamp(th, th + 14), useRamp(th + 4, th + 18)];
  return (
    <>
      <Background />
      <SpeedLines cy={1300} inner={400} opacity={0.25} />
      <Stage x={540} y={1160} width={440}>
        <Minato mouth="determined" eyes="serious" />
      </Stage>
      {ps[0] <= 0 && <ThunderKunai x={760} y={1480} size={220} angle={30} />}
      {THROWN.map(([tx, ty], i) => (
        <FlyingKunai key={i} sx={700} sy={1400} tx={tx} ty={ty} p={ps[i]} />
      ))}
      <Tag top={1000} delay={tp}>3-PRONGED KUNAI</Tag>
      <Sfx at={th} src="whoosh" volume={0.5} />
    </>
  );
};

const SPOTS: [number, number][] = [
  [240, 1480],
  [840, 1230],
  [420, 930],
];

const Appear: React.FC = () => {
  const cue = useCue();
  const la = cue.word('landed', 5);
  const ap = cue.word('appear', 5);
  const fl = cue.word('flash', 5);
  const times = [4, la, ap];
  return (
    <>
      <Background />
      {SPOTS.map(([x, y], i) => (
        <ThunderKunai key={i} x={x} y={y} size={170} angle={160} />
      ))}
      {SPOTS.map(([x, y], i) => (
        <MinatoAt key={`m${i}`} x={x} y={y - 410} w={300} from={times[i]} to={i < 2 ? times[i + 1] : undefined} />
      ))}
      <SfxText x={760} y={1640} delay={fl} size={130} rotate={-6}>FLASH!</SfxText>
      <Sfx at={la} src="whoosh" volume={0.45} />
      <Sfx at={ap} src="whoosh" volume={0.45} />
    </>
  );
};

const Touch: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const to = cue.word('touch', 6);
  const tp = cue.word('teleport', 6);
  const st = cue.word('strike', 6);
  const hx = useRamp(to - 8, to, 340, 600, easeOutCubic);
  return (
    <>
      <Background />
      <EnemySilhouette x={600} y={1000} size={680} mark={useRamp(to, to + 10)} hit={useRamp(st, st + 16)} />
      <MinatoAt x={250} y={600} w={380} from={-10} to={tp} />
      {frame >= to - 8 && frame < tp && <Hand pose="paper" x={hx} y={900} size={220} rotate={90} />}
      <MinatoAt x={880} y={600} w={360} from={st - 2} />
      <ImpactStar x={700} y={960} at={st} size={300} color={MANGA_SPOT} />
      <SfxText x={540} y={1500} delay={st} size={120} rotate={-6}>STRIKE!</SfxText>
      <Tag top={1640} delay={tp} color={ACCENT}>THE MARK STAYS</Tag>
      <Sfx at={st} src="boom" volume={0.6} />
    </>
  );
};

const YellowFlash: React.FC = () => {
  const cue = useCue();
  const fl = cue.word('Flash', 7);
  return (
    <>
      <Background />
      <SpeedLines cy={900} inner={380} opacity={useRamp(fl - 6, fl, 0.25, 0.7)} />
      <Stage y={560} width={620}>
        <Minato mouth="smile" eyes="serious" />
      </Stage>
      <SfxText x={540} y={1420} delay={fl - 2} size={130} rotate={-5}>YELLOW FLASH</SfxText>
      <SfxText x={540} y={1560} delay={fl + 2} size={80} rotate={-5} color={MANGA_SPOT}>OF THE LEAF</SfxText>
      <Flash at={fl} strength={0.5} />
      <Sfx at={fl} src="boom" volume={0.55} />
    </>
  );
};

const Warning: React.FC = () => {
  const cue = useCue();
  const fe = cue.word('flee', 8);
  const th = cue.word('Third', 8);
  const p = useRamp(0, 10, 0, 1, easeOutCubic);
  return (
    <>
      <Background dim={0.25} />
      <div
        style={{
          position: 'absolute', left: 200, top: 500, width: 680, height: 820, background: PAPER, border: `10px solid ${INK}`,
          boxShadow: `14px 14px 0 ${INK}`, transform: `rotate(${-2 + p * 0}deg) scale(${0.85 + 0.15 * p})`, opacity: p,
        }}
      >
        <div style={{ textAlign: 'center', fontFamily: SFX_FONT, fontSize: 110, color: MANGA_SPOT, letterSpacing: 6, marginTop: 16 }}>WARNING</div>
        <div style={{ position: 'absolute', left: 40, right: 40, top: 170, bottom: 130, border: `6px solid ${INK}` }} />
        <div style={{ position: 'absolute', bottom: 34, width: '100%', textAlign: 'center', fontFamily: SFX_FONT, fontSize: 64, color: INK, letterSpacing: 3 }}>
          THE YELLOW FLASH
        </div>
      </div>
      <Stage x={540} y={690} width={420}>
        <Minato mouth="focused" eyes="serious" />
      </Stage>
      <WinStamp text="FLEE!" y={1020} delay={fe} rotate={-12} />
      <Tag top={1440} delay={th}>3RD SHINOBI WORLD WAR</Tag>
      <Tag top={1560} delay={fe + 4} color={ACCENT}>IF YOU MEET HIM, RUN</Tag>
      <Sfx at={fe} src="boom" volume={0.55} />
    </>
  );
};

const NextGates: React.FC = () => {
  const cue = useCue();
  const eg = cue.word('Eight', 9);
  const li = cue.word('limits', 9);
  return (
    <>
      <Background />
      <SpeedLines cy={980} inner={400} opacity={useRamp(eg - 4, eg + 8, 0.2, 0.75)} />
      <Stage y={620} width={600}>
        <RockLee mouth="shout" fierce={1} />
      </Stage>
      <SfxText x={540} y={1460} delay={eg} size={110} rotate={-5}>NEXT: EIGHT GATES</SfxText>
      <Tag top={1620} delay={li - 4} color={ACCENT}>PAST THE BODY'S LIMITS</Tag>
      <Flash at={eg} strength={0.4} />
      <Sfx at={eg} src="boom" volume={0.6} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <SpeedLines cy={1150} inner={440} opacity={0.6} />
    <Stage>
      <Minato mouth="smile" eyes="serious" />
    </Stage>
    <ThunderKunai x={220} y={1380} size={300} angle={-25} />
    <ThunderKunai x={860} y={1380} size={300} angle={25} />
    <Title top={420} delay={2}>NARUTO POWERS</Title>
    <Tag delay={6} top={1620}>FOLLOW {config.handle.toUpperCase()}</Tag>
  </>
);

const baseVideo = defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing: timing as Timing,
  scenes: [
    { line: 0, component: Instant },
    { line: 1, component: Name },
    { line: 2, component: Formula },
    { line: 3, component: Teleport },
    { line: 4, component: Throw },
    { line: 5, component: Appear },
    { line: 6, component: Touch },
    { line: 7, component: YellowFlash },
    { line: 8, component: Warning },
    { line: 9, component: NextGates },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'teleport', line: 3 },
    { word: 'appear', line: 5 },
    { word: 'strike', line: 6 },
    { word: 'Flash', line: 7, boost: 1.5 },
    { word: 'Eight', line: 9, boost: 1.6 },
  ],
});

export default withPresenterAvatar(baseVideo, {
  config,
  timing: timing as Timing,
});
