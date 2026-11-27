import React from 'react';
import {
  ACCENT, AbsoluteFill, Background, Counter, CrackedHead, Flash, Itachi, Kakashi, MANGA_SPOT, MangekyoEye, Meter, Sfx, SfxText, SpeedLines, Stage,
  SusanooRibs, Tag, Title, TsukuyomiWorld, WinStamp, defineVideo, easeOutCubic, useCue, useCurrentFrame, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Naruto Phase 1, Episode 4: Tsukuyomi. Each scene starts when its script line (0-based) is spoken.

/** Red moon on a dark sky: the image Episode 3 ended on. */
const RedMoon: React.FC<{ y?: number; r?: number }> = ({ y = 820, r = 280 }) => (
  <>
    <AbsoluteFill style={{ background: '#0c0c12' }} />
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <circle cx={540} cy={y} r={r} fill={MANGA_SPOT} stroke="#000" strokeWidth={10} />
      <circle cx={460} cy={y - 60} r={r * 0.2} fill="#000" opacity={0.18} />
      <circle cx={640} cy={y + 80} r={r * 0.14} fill="#000" opacity={0.18} />
    </svg>
  </>
);

/** Itachi on stage at (x, y, width) and where his right eye (viewer's right) lands on the canvas. */
const itachiEye = (x: number, y: number, w: number) => ({ x: x - w / 2 + 350 * (w / 600), y: y + 372 * (w / 600) });

const Hook: React.FC = () => {
  const cue = useCue();
  const sec = cue.word('second', 0);
  return (
    <>
      <RedMoon />
      <Counter label="TIME OUTSIDE" value="0:01" delay={4} top={1260} width={460} />
      <SfxText x={540} y={1620} delay={sec} size={100} rotate={-4} color="#f4f1ea" outline="#000">DAYS IN A SECOND?</SfxText>
    </>
  );
};

const MoonGod: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <RedMoon y={980} r={340} />
      <MangekyoEye x={540} y={980} size={560} pattern="itachi" />
      <Tag top={1520} delay={cue.word('moon', 1)}>NAMED AFTER THE MOON GOD</Tag>
    </>
  );
};

const Glance: React.FC = () => {
  const cue = useCue();
  const gl = cue.word('glance', 2);
  const link = useRamp(gl - 2, gl + 8);
  const world = useRamp(gl + 10, gl + 22);
  const ie = itachiEye(290, 560, 460);
  const ke = { x: 790 - 230 + 250 * (460 / 600), y: 560 + 350 * (460 / 600) };
  return (
    <>
      <Background />
      <Stage x={290} y={560} width={460}>
        <Itachi eyes="sharingan" />
      </Stage>
      <Stage x={790} y={560} width={460}>
        <Kakashi eye="serious" />
      </Stage>
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <line x1={ie.x} y1={ie.y} x2={ie.x + (ke.x - ie.x) * link} y2={ie.y + (ke.y - ie.y) * link} stroke={MANGA_SPOT} strokeWidth={10} strokeDasharray="24 14" />
      </svg>
      <TsukuyomiWorld t={world} />
      <SfxText x={540} y={1380} delay={gl} size={110} rotate={-5} color="#f4f1ea" outline="#000">ONE GLANCE</SfxText>
      <Flash at={gl + 10} strength={0.6} />
      <Sfx at={gl + 8} src="boom" volume={0.55} />
    </>
  );
};

const Control: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <TsukuyomiWorld />
      <Stage y={600} width={560}>
        <Itachi eyes="sharingan" />
      </Stage>
      <Tag top={1400} delay={cue.word('time', 3)} color={ACCENT}>TIME</Tag>
      <Tag top={1510} delay={cue.word('space', 3)} color={ACCENT}>SPACE</Tag>
      <Tag top={1620} delay={cue.word('mass', 3)} color={ACCENT}>EVEN MASS</Tag>
    </>
  );
};

const SeventyTwo: React.FC = () => {
  const cue = useCue();
  const n = cue.word('seventy-two', 4);
  const h = Math.round(useRamp(0, n + 8, 0, 72, (x) => x * x));
  return (
    <>
      <TsukuyomiWorld />
      <Stage y={760} width={600}>
        <Kakashi eye="serious" />
      </Stage>
      <Counter label="TIME INSIDE" value={`${String(h).padStart(2, '0')}:00:00`} delay={2} top={1420} width={600} />
    </>
  );
};

const OneMoment: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SpeedLines cy={1000} inner={420} opacity={0.4} />
      <Stage y={600} width={640}>
        <Kakashi eye="serious" />
      </Stage>
      <Counter label="REAL WORLD" value="0:00:01" delay={cue.word('moment', 5) - 2} top={1380} width={600} />
      <Sfx at={0} src="whoosh" volume={0.5} />
    </>
  );
};

const Collapse: React.FC = () => {
  const cue = useCue();
  const col = cue.word('collapsed', 6);
  const drop = useRamp(col - 2, col + 8, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ transform: useShake(col + 6, 24, 12) }}>
        <Stage y={600} width={640} transform={`translateY(${drop * 200}px) rotate(${drop * 6}deg)`}>
          <Kakashi eye="lazy" />
        </Stage>
      </AbsoluteFill>
      <SfxText x={780} y={1200} delay={col + 6} size={130} rotate={8}>THUD!</SfxText>
      <WinStamp text="CAN'T FIGHT" y={1600} delay={col + 10} rotate={-6} />
      <Sfx at={col + 6} src="boom" volume={0.55} />
    </>
  );
};

const Mind: React.FC = () => {
  const cue = useCue();
  const mind = cue.word('mind', 7);
  return (
    <>
      <Background />
      <CrackedHead x={540} y={1020} size={600} t={useRamp(mind - 14, mind + 6)} />
      <Tag top={1580} delay={mind} color={ACCENT}>MIND, NOT BODY</Tag>
    </>
  );
};

const Cost: React.FC = () => {
  const cue = useCue();
  const ch = cue.word('chakra', 8);
  const eyes = cue.word('eyes', 8);
  const drip = useRamp(eyes - 6, eyes + 10, 0, 1, easeOutCubic);
  const e = { x: 540 - 350 + 250 * (700 / 600), y: 560 + 372 * (700 / 600) };
  return (
    <>
      <Background dim={0.15} />
      <Stage y={560} width={700}>
        <Itachi eyes="sharingan" />
      </Stage>
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <path d={`M ${e.x - 6} ${e.y + 22} Q ${e.x - 14} ${e.y + 22 + 60 * drip} ${e.x - 4} ${e.y + 22 + 110 * drip}`} fill="none" stroke={MANGA_SPOT} strokeWidth={12} strokeLinecap="round" />
      </svg>
      <Title top={460} delay={2} size={70}>NOT FREE</Title>
      <Meter label="ITACHI'S CHAKRA" value={useRamp(ch - 4, eyes + 10, 0.9, 0.3)} delay={ch - 4} top={1480} />
      <Tag top={1660} delay={eyes}>EYE STRAIN</Tag>
    </>
  );
};

const NextSusanoo: React.FC = () => {
  const cue = useCue();
  const su = cue.word('Susanoo', 9);
  return (
    <>
      <Background />
      <SusanooRibs x={540} y={1700} size={980} t={useRamp(su - 8, su + 20)} />
      <Stage y={760} width={620}>
        <Itachi eyes="sharingan" />
      </Stage>
      <SfxText x={540} y={1660} delay={su} size={110} rotate={-4}>NEXT: SUSANOO</SfxText>
      <Sfx at={su} src="boom" volume={0.6} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <SpeedLines cy={1150} inner={440} opacity={0.6} />
    <Stage>
      <Itachi eyes="sharingan" />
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
    { line: 1, component: MoonGod },
    { line: 2, component: Glance },
    { line: 3, component: Control },
    { line: 4, component: SeventyTwo },
    { line: 5, component: OneMoment },
    { line: 6, component: Collapse },
    { line: 7, component: Mind },
    { line: 8, component: Cost },
    { line: 9, component: NextSusanoo },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'glance', line: 2 },
    { word: 'seventy-two', line: 4, boost: 1.5 },
    { word: 'collapsed', line: 6 },
    { word: 'Susanoo', line: 9, boost: 1.6 },
  ],
});
