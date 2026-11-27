import React from 'react';
import {
  ACCENT, AbsoluteFill, Background, BlackFlames, Crows, EmptySilhouette, FallingPetals, Flash, Itachi, MangekyoEye, MangekyoTeaser, Meter, Panel,
  Sasuke, SharinganEye, Sfx, SfxText, SpeedLines, Stage, Tag, Title, WinStamp, defineVideo, easeOutCubic, panelRect, useCue, useCurrentFrame, useRamp,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Naruto Phase 1, Episode 2: the price of the Mangekyō Sharingan. Each scene starts when its script line (0-based) is spoken.

const Hook: React.FC = () => {
  const cue = useCue();
  const reveal = useRamp(4, 18, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <SpeedLines cy={1000} inner={340} />
      <MangekyoEye x={540} y={1000} size={820} pattern="itachi" scale={1} />
      {/* picks up exactly where Episode 1's teaser left off, then reveals the pattern */}
      <AbsoluteFill style={{ opacity: 1 - reveal }}>
        <MangekyoTeaser x={540} y={1000} size={820} t={1} />
      </AbsoluteFill>
      <WinStamp text="MOST FEARED" y={1500} delay={cue.word('feared', 0)} rotate={-7} />
      <Sfx at={4} src="boom" volume={0.5} />
    </>
  );
};

const Awaken: React.FC = () => {
  const cue = useCue();
  const emo = cue.word('emotional', 1);
  const morph = useRamp(emo - 6, emo + 8, 0, 1, easeOutCubic);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ opacity: 1 - morph }}>
        <SharinganEye x={540} y={1000} size={720} spin={4} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: morph }}>
        <MangekyoEye x={540} y={1000} size={720} pattern="itachi" />
      </AbsoluteFill>
      <Title top={560} delay={2} size={64}>ADVANCED FORM</Title>
      <Tag top={1500} delay={emo}>AWAKENED BY EMOTIONAL TRAUMA</Tag>
      <Flash at={emo + 4} strength={0.5} />
    </>
  );
};

const Loss: React.FC = () => {
  const cue = useCue();
  const dear = cue.word('dear', 2);
  return (
    <>
      <Background dim={0.25} />
      <FallingPetals />
      <EmptySilhouette x={540} y={1040} size={620} fade={useRamp(0, dear + 10, 1, 0.35)} />
      <Tag top={1500} delay={dear}>LOSING SOMEONE DEAR</Tag>
    </>
  );
};

const Unique: React.FC = () => {
  const cue = useCue();
  const uni = cue.word('unique', 3);
  return (
    <>
      <Background />
      {(['itachi', 'kakashi', 'sasuke'] as const).map((p, i) => (
        <MangekyoEye key={p} x={540} y={680 + i * 340} size={440} pattern={p} scale={useRamp(i * 4, i * 4 + 10, 0, 1, easeOutCubic)} />
      ))}
      <SfxText x={540} y={1700} delay={uni} size={110} rotate={-4}>EVERY ONE UNIQUE</SfxText>
    </>
  );
};

const ItachiPowers: React.FC = () => {
  const cue = useCue();
  const tsu = cue.word('Tsukuyomi', 4);
  const ama = cue.word('Amaterasu', 4);
  return (
    <>
      <Background />
      <Crows t={useRamp(0, 40)} count={7} />
      <Stage y={520} width={620}>
        <Itachi eyes="sharingan" />
      </Stage>
      <Tag top={1320} delay={tsu}>TSUKUYOMI</Tag>
      <BlackFlames x={540} y={1780} w={700} h={200} t={useRamp(ama - 2, ama + 12)} />
      <Tag top={1460} delay={ama} color={ACCENT}>AMATERASU</Tag>
    </>
  );
};

const Price: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <MangekyoEye x={540} y={980} size={680} pattern="itachi" />
      <WinStamp text="THE PRICE" y={1480} delay={cue.word('price', 5)} rotate={-8} />
      <Sfx at={cue.word('price', 5)} src="boom" volume={0.55} />
    </>
  );
};

const Fading: React.FC = () => {
  const cue = useCue();
  const vis = cue.word('vision', 6);
  const fade = useRamp(vis - 4, vis + 30);
  return (
    <>
      <Background dim={fade * 0.3} />
      <MangekyoEye x={540} y={900} size={680} pattern="itachi" blur={fade} />
      <Meter label="VISION" value={1 - fade * 0.75} delay={2} top={1400} />
      <Tag top={1620} delay={vis}>EYESIGHT FADES</Tag>
    </>
  );
};

const Blind: React.FC = () => {
  const cue = useCue();
  const blind = cue.word('blind', 7);
  const dark = useRamp(0, blind + 6, 0.35, 0.92);
  return (
    <>
      <Background />
      <MangekyoEye x={540} y={960} size={680} pattern="itachi" blur={1} />
      <AbsoluteFill style={{ background: '#08080c', opacity: dark }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 900, textAlign: 'center', fontFamily: 'Bangers, Impact, sans-serif', fontSize: 220, letterSpacing: 12, color: '#f4f1ea', opacity: useRamp(blind - 2, blind + 6) }}>BLIND</div>
    </>
  );
};

const Eternal: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const sib = cue.word('sibling', 8);
  const et = cue.word('Eternal', 8);
  const move = useRamp(sib - 4, et - 4, 0, 1, easeOutCubic);
  return (
    <>
      <Panel points={panelRect(36, 420, 1008, 620, 0, 40)} enter="left">
        <Background />
        <Stage x={290} y={450} width={460}>
          <Itachi eyes="sharingan" mouth="soft" />
        </Stage>
        <Stage x={800} y={450} width={460}>
          <Sasuke eyes="sharingan" mouth="determined" />
        </Stage>
        {/* the transplanted eye travelling from brother to brother */}
        <MangekyoEye x={290 + move * 510} y={820 - Math.sin(move * Math.PI) * 120} size={220} pattern="itachi" scale={frame >= sib - 4 ? 1 : 0} />
        <SfxText x={540} y={600} delay={sib} size={70} rotate={-4}>ITACHI → SASUKE</SfxText>
      </Panel>
      <Panel points={[[36, 1070], [1044, 1030], [1044, 1780], [36, 1780]]} enter="up" delay={et - 6}>
        <Background />
        <SpeedLines cy={1400} inner={260} count={80} />
        <MangekyoEye x={540} y={1400} size={720} pattern="eternal" spin={0.4} />
        <WinStamp text="ETERNAL MANGEKYŌ" y={1690} delay={et + 4} rotate={-5} />
      </Panel>
      <Flash at={et} strength={0.5} />
      <Sfx at={et} src="boom" volume={0.6} />
    </>
  );
};

const NextAmaterasu: React.FC = () => {
  const cue = useCue();
  const ama = cue.word('Amaterasu', 9);
  return (
    <>
      <Background />
      <BlackFlames x={540} y={1500} w={900} h={760} t={useRamp(ama - 6, ama + 18)} />
      <SfxText x={540} y={1640} delay={ama} size={110} rotate={-4}>NEXT: AMATERASU</SfxText>
      <Sfx at={ama - 4} src="whoosh" volume={0.6} />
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
    { line: 1, component: Awaken },
    { line: 2, component: Loss },
    { line: 3, component: Unique },
    { line: 4, component: ItachiPowers },
    { line: 5, component: Price },
    { line: 6, component: Fading },
    { line: 7, component: Blind },
    { line: 8, component: Eternal, panel: false },
    { line: 9, component: NextAmaterasu },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'feared', line: 0 },
    { word: 'price', line: 5 },
    { word: 'Eternal', line: 8, boost: 1.6 },
    { word: 'Amaterasu', line: 9 },
  ],
});
