import React from 'react';
import {
  ACCENT, AbsoluteFill, MANGA_SPOT, Background, ChakraNetwork, DragonKick, Flash, GateAura, GateLadder, GateLocks, MadaraSilhouette, Meter, MightGuy,
  Naruto, Rasenshuriken, RockLee, Sfx, SfxText, SixPathsGlow, SpeedLines, Stage, Tag, Title, WinStamp, defineVideo, easeOutCubic, useCue,
  useCurrentFrame, useRamp, useShake, type Timing,
} from '../../src/kit';
import { withPresenterAvatar } from '../../src/scenes/anime-explainer/avatar/withPresenterAvatar';
import config from './config.json';
import timing from './timing.json';

// Naruto Phase 1, Episode 10: The Eight Gates. Each scene starts when its script line (0-based) is spoken.

const Hook: React.FC = () => {
  const cue = useCue();
  const g = cue.word('Gates', 0);
  const de = cue.word('death', 0);
  const level = useRamp(0, de, 1, 8);
  return (
    <>
      <Background dim={0.1} />
      <GateAura x={540} y={980} w={620} level={level} red={level > 7.5} />
      <Stage y={640} width={560}>
        <RockLee mouth="shout" fierce={1} />
      </Stage>
      <Tag top={1330} delay={g}>THE EIGHT GATES</Tag>
      <WinStamp text="DEATH" y={1580} delay={de} rotate={-8} />
      <Sfx at={de} src="boom" volume={0.55} />
    </>
  );
};

const Limiters: React.FC = () => {
  const cue = useCue();
  const li = cue.word('limit', 1);
  const pr = cue.word('protect', 1);
  return (
    <>
      <Background />
      <ChakraNetwork x={540} y={940} size={800} net={useRamp(0, 12)} />
      <GateLocks x={540} y={940} size={800} show={useRamp(li - 8, li + 12)} />
      <Tag top={1400} delay={li}>8 LIMITERS</Tag>
      <Tag top={1520} delay={pr} color={ACCENT}>THEY PROTECT THE BODY</Tag>
    </>
  );
};

const NAME_WORDS = ['Opening', 'Healing', 'Life', 'Pain', 'Limit', 'View', 'Wonder', 'Death'];

const Ladder: React.FC = () => {
  const cue = useCue();
  const de = cue.word('Death', 2);
  const ramps = NAME_WORDS.map((w) => {
    const f = cue.word(w, 2);
    // fixed-length list, same order every render, so the hook order never changes
    return useRamp(f - 2, f + 5);
  });
  const lit = ramps.reduce((a, b) => a + b, 0);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ transform: useShake(de, 16, 10) }}>
        <GateLadder lit={lit} top={440} bottom={1720} />
      </AbsoluteFill>
      <Flash at={de} strength={0.3} color="#d6262f" />
      <Sfx at={de} src="boom" volume={0.55} />
    </>
  );
};

const Strain: React.FC = () => {
  const cue = useCue();
  const pw = cue.word('power', 3);
  const st = cue.word('strain', 3);
  const lit = useRamp(0, st + 8, 0, 8);
  return (
    <>
      <Background />
      <GateAura x={540} y={830} w={520} level={lit} red={lit > 7.5} />
      <Stage y={520} width={500}>
        <RockLee mouth="shout" fierce={1} />
      </Stage>
      <Meter label="POWER" value={useRamp(pw - 4, st + 8, 0.2, 1)} delay={pw - 4} top={1160} />
      <Meter label="BODY" value={useRamp(st - 4, st + 12, 1, 0.12)} delay={st - 4} top={1320} />
      <GateLadder lit={lit} top={1500} compact />
    </>
  );
};

const LeeFive: React.FC = () => {
  const cue = useCue();
  const fv = cue.word('five', 4);
  const ch = cue.word('Chunin', 4);
  const br = cue.word('breaking', 4);
  const lit = useRamp(0, fv + 6, 0, 5);
  const crack = useRamp(br - 6, br + 10);
  return (
    <>
      <Background />
      <GateAura x={540} y={880} w={560} level={lit} />
      <AbsoluteFill style={{ transform: useShake(br, 14, 8) }}>
        <Stage y={560} width={540}>
          <RockLee mouth="shout" fierce={1} />
        </Stage>
        <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {[
            'M 420 1000 L 450 1060 L 430 1110 L 470 1170',
            'M 660 980 L 630 1050 L 660 1100 L 620 1160',
            'M 540 1100 L 560 1150 L 530 1190',
          ].map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#d6262f" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack} />
          ))}
        </svg>
      </AbsoluteFill>
      <Tag top={1240} delay={ch}>CHUNIN EXAMS</Tag>
      <WinStamp text="BREAKING POINT" y={1390} delay={br} rotate={-6} />
      <GateLadder lit={lit} top={1540} compact />
    </>
  );
};

const GuyAll: React.FC = () => {
  const cue = useCue();
  const gu = cue.word('Guy', 5);
  const ma = cue.word('Madara', 5);
  const lit = useRamp(gu, ma, 5, 8);
  return (
    <>
      <Background dim={0.2} />
      <MadaraSilhouette x={830} y={980} size={720} />
      <GateAura x={300} y={900} w={500} level={lit} red={lit > 7.5} />
      <Stage x={300} y={600} width={500}>
        <MightGuy mouth="determined" eyes={lit > 7 ? 'blank' : 'open'} fierce={1} hairUp={lit > 7.5 ? 1 : 0} />
      </Stage>
      <SfxText x={300} y={1240} delay={gu} size={70} rotate={-4}>MIGHT GUY</SfxText>
      <SfxText x={830} y={1400} delay={ma} size={70} rotate={4} color={MANGA_SPOT}>MADARA</SfxText>
      <GateLadder lit={lit} top={1520} compact />
      <Sfx at={ma} src="boom" volume={0.5} />
    </>
  );
};

const NightGuy: React.FC = () => {
  const cue = useCue();
  const de = cue.word('Death', 6);
  const pw = cue.word('power', 6);
  const ki = cue.word('kill', 6);
  const kick = useRamp(pw - 8, ki, 0, 1, easeOutCubic);
  return (
    <>
      <Background dim={0.35} />
      <AbsoluteFill style={{ transform: useShake(ki, 30, 16) }}>
        <MadaraSilhouette x={860} y={980} size={680} crack={useRamp(ki - 2, ki + 16)} hit={useRamp(ki, ki + 18)} />
        <GateAura x={250} y={1000} w={460} level={8} red />
        <Stage x={250} y={720} width={460}>
          <MightGuy mouth="shout" eyes="blank" fierce={1} hairUp={1} />
        </Stage>
        <DragonKick x1={380} y1={1150} x2={760} y2={880} t={kick} />
      </AbsoluteFill>
      <WinStamp text="GATE OF DEATH" y={540} delay={de} rotate={-5} />
      <SfxText x={540} y={1560} delay={pw} size={130} rotate={-6} color={MANGA_SPOT}>NIGHT GUY!</SfxText>
      <Flash at={ki} strength={0.6} color="#d6262f" />
      <Sfx at={pw - 6} src="whoosh" volume={0.6} />
      <Sfx at={ki} src="boom" volume={0.7} />
    </>
  );
};

const Saved: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const li = cue.word('life', 7);
  const sa = cue.word('saved', 7);
  const pw = cue.word('power', 7);
  const fade = useRamp(0, li + 6, 8, 0);
  const drop = useRamp(0, li + 6, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <GateAura x={300} y={1180} w={440} level={fade} red />
      <Stage x={300} y={880} width={440} transform={`translateY(${drop * 80}px) rotate(${drop * -6}deg)`}>
        <MightGuy mouth="pained" eyes="closed" hairUp={frame < li ? 1 : 0} />
      </Stage>
      <Stage x={790} y={520} width={440}>
        <Naruto mouth="grin" fierce={0.6} />
      </Stage>
      <SixPathsGlow x={570} y={1080} r={190} t={useRamp(sa - 4, sa + 12)} />
      <Tag top={1500} delay={li} color={ACCENT}>SHOULD HAVE DIED</Tag>
      <Tag top={1620} delay={pw - 2}>SAVED BY SIX PATHS POWER</Tag>
      <Sfx at={sa} src="whoosh" volume={0.5} />
    </>
  );
};

const NextRasenshuriken: React.FC = () => {
  const cue = useCue();
  const rs = cue.word('Rasenshuriken', 8);
  return (
    <>
      <Background />
      <SpeedLines cy={1000} inner={420} opacity={0.4} />
      <Stage y={470} width={520}>
        <Naruto mouth="grin" fierce={1} />
      </Stage>
      <Rasenshuriken x={540} y={1180} r={220} blades={useRamp(rs - 4, rs + 10, 0, 1, easeOutCubic)} />
      <SfxText x={540} y={1580} delay={rs} size={88} rotate={-4}>NEXT: RASENSHURIKEN</SfxText>
      <Tag top={1700} delay={cue.word('hurt', 8)} color={ACCENT}>IT HURT NARUTO</Tag>
      <Sfx at={rs} src="boom" volume={0.6} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <SpeedLines cy={1150} inner={440} opacity={0.6} />
    <Stage x={300} y={760} width={480}>
      <MightGuy mouth="grin" sparkle={1} />
    </Stage>
    <Stage x={790} y={820} width={440}>
      <RockLee mouth="grin" sparkle={1} />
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
    { line: 1, component: Limiters },
    { line: 2, component: Ladder },
    { line: 3, component: Strain },
    { line: 4, component: LeeFive },
    { line: 5, component: GuyAll },
    { line: 6, component: NightGuy },
    { line: 7, component: Saved },
    { line: 8, component: NextRasenshuriken },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'Death', line: 2 },
    { word: 'breaking', line: 4 },
    { word: 'Madara', line: 5 },
    { word: 'kill', line: 6, boost: 1.7 },
    { word: 'Rasenshuriken', line: 8, boost: 1.5 },
  ],
});

export default withPresenterAvatar(baseVideo, {
  config,
  timing: timing as Timing,
});

