import React from 'react';
import {
  ACCENT, AbsoluteFill, Background, BlackFlames, Counter, Flash, Itachi, Jiraiya, MANGA_SPOT, MangekyoEye, Meter, Sasuke, SealScroll, Sfx, SfxText,
  SpeedLines, Stage, SunSymbol, Tag, TargetLock, ThrownCloak, Title, Wave, WinStamp, defineVideo, easeOutCubic, interpolate, useCue, useCurrentFrame,
  useRamp,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Naruto Phase 1, Episode 3: Amaterasu. Each scene starts when its script line (0-based) is spoken.

const Hook: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      {/* picks up the flames from the end of Episode 2 */}
      <BlackFlames x={540} y={1560} w={980} h={900} t={useRamp(0, 14, 0.7, 1)} />
      <WinStamp text="BURNS ANYTHING" y={560} delay={cue.word('anything', 0)} rotate={-7} />
      <Sfx at={2} src="whoosh" volume={0.6} />
    </>
  );
};

const SunGoddess: React.FC = () => {
  const cue = useCue();
  const sun = cue.word('sun', 1);
  return (
    <>
      <Background />
      <SunSymbol x={540} y={1000} r={260} t={useRamp(sun - 6, sun + 8, 0, 1, easeOutCubic)} />
      <MangekyoEye x={540} y={1000} size={520} pattern="itachi" />
      <Tag top={1560} delay={sun}>NAMED AFTER THE SUN GODDESS</Tag>
    </>
  );
};

const Focus: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const foc = cue.word('focuses', 2);
  const ignite = foc + 18;
  return (
    <>
      <Background />
      <MangekyoEye x={540} y={620} size={460} pattern="itachi" />
      <TargetLock x={540} y={1300} t={useRamp(foc - 4, foc + 10, 0, 1, easeOutCubic)} />
      <BlackFlames x={540} y={1460} w={420} h={420} t={useRamp(ignite, ignite + 10)} />
      {frame >= ignite && <SfxText x={770} y={1120} delay={ignite} size={100} rotate={8}>IGNITE!</SfxText>}
      <Tag top={1680} delay={foc}>WHEREVER THE USER FOCUSES</Tag>
      <Flash at={ignite} strength={0.35} />
      <Sfx at={ignite} src="boom" volume={0.55} />
    </>
  );
};

const Hot: React.FC = () => {
  const cue = useCue();
  const sun = cue.word('sun', 3);
  return (
    <>
      <Background />
      <BlackFlames x={540} y={1300} w={760} h={560} t={1} />
      <SunSymbol x={820} y={600} r={110} />
      <Meter label="HEAT" value={useRamp(0, sun + 6, 0.4, 1)} top={1400} />
      <Tag top={1600} delay={sun} color={ACCENT}>AS HOT AS THE SUN</Tag>
    </>
  );
};

const NoWater: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const water = cue.word('water', 4);
  const seven = cue.word('seven', 4);
  const wave = interpolate(frame, [water - 4, water + 10, water + 26], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <>
      <Background />
      <BlackFlames x={540} y={1300} w={760} h={560} t={1} />
      <Wave x={300} y={1340} w={520} h={460} t={wave} />
      {frame >= water + 12 && <SfxText x={700} y={760} delay={water + 12} size={90} rotate={6}>STILL BURNING!</SfxText>}
      <Counter label="BURNS FOR" value="7 DAYS" delay={seven} top={1420} width={520} />
      <Sfx at={water} src="whoosh" volume={0.5} />
    </>
  );
};

const Abandon: React.FC = () => {
  const cue = useCue();
  const ab = cue.word('abandoning', 5);
  const fly = useRamp(ab - 2, ab + 22, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <SpeedLines cx={620} cy={900} inner={260} opacity={0.5} />
      <ThrownCloak x={420} y={1150} t={fly} />
      {/* the flames go with the cloak */}
      <AbsoluteFill style={{ transform: `translate(${fly * 420}px, ${-fly * 360 + fly * fly * 200}px)` }}>
        <BlackFlames x={420} y={1180} w={320} h={300} t={1} />
      </AbsoluteFill>
      <SfxText x={360} y={1500} delay={ab} size={130} rotate={-6}>DROP IT!</SfxText>
      <Tag top={1690} delay={ab + 6}>ESCAPE: GET RID OF IT</Tag>
    </>
  );
};

const Sealed: React.FC = () => {
  const cue = useCue();
  const seal = cue.word('sealed', 6);
  const scroll = cue.word('scroll', 6);
  const suck = useRamp(scroll - 4, scroll + 14, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <Stage y={460} width={600}>
        <Jiraiya mouth="serious" />
      </Stage>
      <SealScroll x={540} y={1450} open={useRamp(seal - 4, seal + 10, 0, 1, easeOutCubic)} />
      <AbsoluteFill style={{ transform: `translate(0px, ${suck * 280}px) scale(${1 - suck * 0.8})`, transformOrigin: '540px 1450px' }}>
        <BlackFlames x={540} y={1200} w={560} h={360} t={1 - suck * 0.6} />
      </AbsoluteFill>
      <WinStamp text="SEALED!" y={1720} delay={scroll + 10} rotate={-6} />
      <Sfx at={scroll + 6} src="boom" volume={0.5} />
    </>
  );
};

const Control: React.FC = () => {
  const cue = useCue();
  const ctrl = cue.word('control', 7);
  return (
    <>
      <Background />
      <Stage y={520} width={640}>
        <Sasuke eyes="sharingan" mouth="determined" fierce={1} />
      </Stage>
      <BlackFlames x={540} y={1560} w={700} h={460} t={useRamp(ctrl, ctrl + 24, 1, 0.25)} />
      <WinStamp text="CONTROLLED" y={1680} delay={ctrl + 6} rotate={-6} />
    </>
  );
};

const Cost: React.FC = () => {
  const cue = useCue();
  const bleed = cue.word('bleed', 8);
  const drip = useRamp(bleed - 8, bleed + 10, 0, 1, easeOutCubic);
  // Itachi on stage: x 540, top 600, width 700 -> scale 700/600; his left eye sits at (250, 372) in his own drawing
  const k = 700 / 600;
  const ex = 540 - 350 + 250 * k;
  const ey = 600 + 372 * k;
  return (
    <>
      <Background dim={0.2} />
      <Stage y={600} width={700}>
        <Itachi eyes="sharingan" />
      </Stage>
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <path d={`M ${ex - 6} ${ey + 22} Q ${ex - 14} ${ey + 22 + 60 * drip} ${ex - 4} ${ey + 22 + 110 * drip}`} fill="none" stroke={MANGA_SPOT} strokeWidth={12} strokeLinecap="round" />
      </svg>
      <Title top={480} delay={2} size={70}>THE COST</Title>
      <Tag top={1640} delay={bleed} color={ACCENT}>STRAIN ON THE EYE</Tag>
    </>
  );
};

const NextTsukuyomi: React.FC = () => {
  const cue = useCue();
  const tsu = cue.word('Tsukuyomi', 9);
  const dark = useRamp(tsu - 6, tsu + 6);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ background: '#0c0c12', opacity: dark * 0.9 }} />
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: dark }}>
        <circle cx={540} cy={860} r={300} fill={MANGA_SPOT} stroke="#000" strokeWidth={10} />
        <circle cx={460} cy={800} r={60} fill="#000" opacity={0.18} />
        <circle cx={640} cy={940} r={40} fill="#000" opacity={0.18} />
      </svg>
      <SfxText x={540} y={1500} delay={tsu} size={110} rotate={-4} color="#f4f1ea" outline="#000">NEXT: TSUKUYOMI</SfxText>
      <Sfx at={tsu} src="boom" volume={0.55} />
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
    { line: 1, component: SunGoddess },
    { line: 2, component: Focus },
    { line: 3, component: Hot },
    { line: 4, component: NoWater },
    { line: 5, component: Abandon },
    { line: 6, component: Sealed },
    { line: 7, component: Control },
    { line: 8, component: Cost },
    { line: 9, component: NextTsukuyomi },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'anything', line: 0 },
    { word: 'focuses', line: 2 },
    { word: 'sealed', line: 6, boost: 1.5 },
    { word: 'Tsukuyomi', line: 9, boost: 1.6 },
  ],
});
