import React from 'react';
import {
  ACCENT, AbsoluteFill, ActionLines, Background, Counter, EnergyOrb, Fireball, Flash, Hand, HandSign, IllusionWarp, ImpactStar, Meter, Naruto, Panel,
  RockLee, Sasuke, Sfx, SfxText, Shatter, SmokePuff, SpeedLines, Stage, Tag, Title, Wave, defineVideo, easeOutCubic, panelRect, useCue,
  useCurrentFrame, useRamp, useShake, type SignName,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Naruto Basics #3: ninjutsu vs genjutsu vs taijutsu. Each scene starts when its script line (0-based) is spoken.

const SEQ: SignName[] = ['snake', 'ram', 'monkey', 'boar', 'horse', 'tiger'];

const Hook: React.FC = () => {
  const cue = useCue();
  const nin = cue.word('Ninjutsu', 0);
  const gen = cue.word('Genjutsu', 0);
  const tai = cue.word('Taijutsu', 0);
  return (
    <>
      <Panel points={panelRect(36, 380, 1008, 410)} enter="left" delay={nin - 4}>
        <Background tone={0.3} />
        <Fireball x={300} y={585} r={150} t={useRamp(nin, nin + 10, 0, 1, easeOutCubic)} />
        <SfxText x={720} y={585} delay={nin} size={120} rotate={-4}>NINJUTSU</SfxText>
      </Panel>
      <Panel points={panelRect(36, 810, 1008, 410)} enter="right" delay={gen - 4}>
        <Background tone={0.3} />
        <IllusionWarp power={0.8} cx={300} cy={1015} />
        <Stage x={300} y={790} width={360}>
          <Naruto eyes="dazed" mouth="curious" />
        </Stage>
        <SfxText x={720} y={1015} delay={gen} size={120} rotate={-4}>GENJUTSU</SfxText>
      </Panel>
      <Panel points={panelRect(36, 1240, 1008, 410)} enter="left" delay={tai - 4}>
        <Background tone={0.3} />
        <ActionLines opacity={0.4} />
        <Hand pose="rock" x={300} y={1450} size={250} rotate={-80} />
        <SfxText x={720} y={1445} delay={tai} size={120} rotate={-4}>TAIJUTSU</SfxText>
      </Panel>
      <Tag top={1690} delay={tai + 6}>NARUTO BASICS #3</Tag>
      <Sfx at={nin - 2} src="whoosh" volume={0.4} />
      <Sfx at={gen - 2} src="whoosh" volume={0.4} />
      <Sfx at={tai - 2} src="boom" volume={0.5} />
    </>
  );
};

const Three: React.FC = () => {
  const cue = useCue();
  const three = cue.word('three', 1);
  return (
    <>
      <Background />
      <SpeedLines cy={1000} inner={380} opacity={0.6} />
      <Counter label="BASIC CATEGORIES" value="3" delay={three - 4} top={760} width={520} />
      <SfxText x={540} y={1300} delay={three + 4} size={96} rotate={-3}>NIN · GEN · TAI</SfxText>
    </>
  );
};

const Ninjutsu: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const fire = cue.word('fire', 2);
  const water = cue.word('water', 2);
  const clones = cue.word('Shadow', 2);
  return (
    <>
      <Panel points={panelRect(36, 400, 494, 600)} enter="pop" delay={fire - 6}>
        <Background tone={0.3} />
        <Fireball x={283} y={690} r={170} t={useRamp(fire - 2, fire + 10, 0, 1, easeOutCubic)} />
        <SfxText x={283} y={940} delay={fire} size={80} rotate={-4}>FIRE</SfxText>
      </Panel>
      <Panel points={panelRect(550, 400, 494, 600)} enter="pop" delay={water - 6}>
        <Background tone={0.3} />
        <Wave x={797} y={880} w={420} h={400} t={useRamp(water - 2, water + 12, 0, 1, easeOutCubic)} />
        <SfxText x={797} y={940} delay={water} size={80} rotate={-4}>WATER</SfxText>
      </Panel>
      <Panel points={panelRect(36, 1020, 1008, 760)} enter="up" delay={clones - 6}>
        <Background />
        {[200, 540, 880].map((x, i) => (
          <React.Fragment key={x}>
            {frame >= clones + i * 4 + 6 && (
              <Stage x={x} y={1120} width={360}>
                <Naruto mouth="grin" eyes={i === 1 ? 'open' : 'happy'} />
              </Stage>
            )}
            <SmokePuff x={x} y={1330} r={170} t={(frame - (clones + i * 4)) / 18} />
          </React.Fragment>
        ))}
        <SfxText x={540} y={1100} delay={clones + 6} size={110} rotate={-4}>POOF! POOF! POOF!</SfxText>
        <Tag top={1680} delay={clones + 10}>SHADOW CLONES</Tag>
      </Panel>
      <Sfx at={clones} src="whoosh" volume={0.5} />
    </>
  );
};

const Signs: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const signs = cue.word('signs', 3);
  const fb = cue.word('Fireball', 3);
  const showFire = frame >= fb - 2;
  const fireT = useRamp(fb - 2, fb + 12, 0, 1, easeOutCubic);
  const shake = useShake(fb - 2, 24, 14);
  return (
    <>
      <Background />
      {!showFire ? (
        <>
          <SpeedLines cy={1100} inner={420} opacity={0.5} />
          <HandSign sign={SEQ[Math.max(0, Math.floor((frame - signs + 10) / 5)) % SEQ.length]} x={540} y={1120} size={500} />
          <Tag top={1640} delay={signs}>MANY NEED SIGNS</Tag>
        </>
      ) : (
        <AbsoluteFill style={{ transform: shake }}>
          <Fireball x={760} y={1060} r={330} t={fireT} />
          <Stage x={290} y={700} width={600}>
            <Sasuke mouth="blow" eyes="sharingan" fierce={1} />
          </Stage>
          <SfxText x={680} y={560} delay={fb} size={150} rotate={-8}>FWOOOM!</SfxText>
        </AbsoluteFill>
      )}
      <Sfx at={fb - 2} src="boom" volume={0.55} />
    </>
  );
};

const Genjutsu: React.FC = () => {
  const cue = useCue();
  const man = cue.word('manipulate', 4);
  return (
    <>
      <Background />
      <IllusionWarp power={useRamp(man - 6, man + 10)} cx={540} cy={1000} />
      <Stage y={720}>
        <Naruto eyes={useCurrentFrame() >= man ? 'dazed' : 'open'} mouth="curious" />
      </Stage>
      <Title top={440} delay={2}>GENJUTSU</Title>
      <Tag top={1640} delay={cue.word('senses', 4)}>CONTROLS YOUR SENSES</Tag>
    </>
  );
};

const Illusion: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <IllusionWarp power={0.9} cx={540} cy={1000} />
      <Stage y={720}>
        <Naruto eyes="dazed" mouth="tired" sweat={0.8} />
      </Stage>
      <SfxText x={220} y={760} delay={cue.word('sees', 5)} size={100} rotate={-10}>SEE</SfxText>
      <SfxText x={860} y={900} delay={cue.word('hears', 5)} size={100} rotate={8}>HEAR</SfxText>
      <SfxText x={230} y={1240} delay={cue.word('feels', 5)} size={100} rotate={-6}>FEEL</SfxText>
      <Tag top={1640} delay={cue.word('real', 5)} color={ACCENT}>NOT REAL: ILLUSION</Tag>
    </>
  );
};

const BreakFree: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const kai = cue.word('disrupt', 6);
  const help = cue.word('help', 6);
  const broken = frame >= kai + 4;
  return (
    <>
      <Panel points={panelRect(36, 470, 1008, 620, 0, 50)} enter="none">
        <Background />
        <IllusionWarp power={broken ? 0 : 0.9} cx={400} cy={790} />
        <Stage x={380} y={500} width={540}>
          <Naruto eyes={broken ? 'open' : 'dazed'} mouth={broken ? 'determined' : 'curious'} fierce={broken ? 1 : 0} />
        </Stage>
        <HandSign sign="ram" x={830} y={850} size={280} />
        <SfxText x={820} y={600} delay={kai} size={140} rotate={-8}>KAI!</SfxText>
        <Shatter t={useRamp(kai + 2, kai + 26)} cx={400} cy={790} />
      </Panel>
      <Panel points={[[36, 1120], [1044, 1070], [1044, 1780], [36, 1780]]} enter="up" delay={help - 4}>
        <Background />
        <Stage x={300} y={1150} width={500}>
          <Sasuke mouth="determined" />
        </Stage>
        <EnergyOrb x={780} y={1380} r={120} kind="chakra" />
        <SfxText x={760} y={1600} delay={help + 2} size={80} rotate={-4}>TEAMMATE HELP</SfxText>
      </Panel>
      <Flash at={kai + 2} strength={0.5} />
      <Sfx at={kai + 2} src="boom" volume={0.5} />
    </>
  );
};

const Taijutsu: React.FC = () => {
  const cue = useCue();
  const speed = cue.word('speed', 7);
  const str = cue.word('strength', 7);
  return (
    <>
      <Background />
      <ActionLines opacity={0.35} />
      <Stage y={760}>
        <RockLee mouth="determined" fierce={1} />
      </Stage>
      <Meter label="SPEED" value={useRamp(speed - 2, speed + 14, 0, 0.95)} delay={speed - 4} top={420} />
      <Meter label="STRENGTH" value={useRamp(str - 2, str + 14, 0, 0.9)} delay={str - 4} top={580} />
      <SfxText x={540} y={1690} delay={cue.word('training', 7)} size={110} rotate={-4}>TRAINING!</SfxText>
      <Tag top={1560} delay={2}>TAIJUTSU</Tag>
    </>
  );
};

const RockLeeScene: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const talent = cue.word('talent', 8);
  const master = cue.word('master', 8);
  return (
    <>
      <Background />
      <AbsoluteFill style={{ transform: useShake(master + 2, 30, 16) }}>
        {frame >= master && <SpeedLines cy={1100} inner={380} />}
        {frame >= master && <ActionLines opacity={0.5} />}
        <ImpactStar x={540} y={1150} at={master} size={1000} />
        <Stage y={780}>
          <RockLee mouth={frame >= master ? 'grin' : 'determined'} sparkle={useRamp(master + 6, master + 14)} />
        </Stage>
      </AbsoluteFill>
      {frame < master && (
        <>
          <SfxText x={270} y={1060} delay={talent - 2} size={62} rotate={-10}>NINJUTSU X</SfxText>
          <SfxText x={810} y={1180} delay={talent + 4} size={62} rotate={8}>GENJUTSU X</SfxText>
        </>
      )}
      <SfxText x={540} y={1680} delay={master} size={120} rotate={-6}>DYNAMIC ENTRY!</SfxText>
      <Sfx at={master} src="boom" volume={0.6} />
    </>
  );
};

const Next: React.FC = () => {
  const cue = useCue();
  return (
    <>
      <Background />
      <SpeedLines cy={1150} inner={440} opacity={0.6} />
      <Stage y={760} width={660}>
        <Naruto mouth="grin" eyes="happy" />
      </Stage>
      <Title top={430} delay={2}>NEXT EPISODE</Title>
      <Tag top={600} delay={6}>NARUTO BASICS #4</Tag>
      <SfxText x={540} y={1690} delay={cue.word('walls', 9)} size={110} rotate={-4}>WALLS & WATER</SfxText>
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background />
    <SpeedLines cy={1150} inner={440} opacity={0.6} />
    <Stage>
      <Naruto mouth="smile" />
    </Stage>
    <Title top={420} delay={2}>NARUTO BASICS</Title>
    <Tag delay={6} top={1620}>FOLLOW {config.handle.toUpperCase()}</Tag>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook, panel: false },
    { line: 1, component: Three },
    { line: 2, component: Ninjutsu, panel: false },
    { line: 3, component: Signs },
    { line: 4, component: Genjutsu },
    { line: 5, component: Illusion },
    { line: 6, component: BreakFree, panel: false },
    { line: 7, component: Taijutsu },
    { line: 8, component: RockLeeScene },
    { line: 9, component: Next },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'Taijutsu', line: 0 },
    { word: 'Fireball', line: 3 },
    { word: 'disrupt', line: 6 },
    { word: 'master', line: 8, boost: 1.6 },
  ],
});
