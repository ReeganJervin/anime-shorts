import React from 'react';
import {
  AbsoluteFill,
  ActionLines,
  Background,
  DevilFruitCard,
  ElThorBeam,
  ElectricBolts,
  Enel,
  Flash,
  FruitPedestal,
  GoroGoroFruit,
  HeartRestartMonitor,
  INK,
  ImpactStar,
  Luffy,
  MANGA_SPOT,
  ObservationEye,
  PAPER,
  Sfx,
  SfxText,
  SkypieaRadar,
  SpeedLines,
  StormClouds,
  Tag,
  Title,
  defineVideo,
  easeOutCubic,
  useCue,
  useCurrentFrame,
  useRamp,
  useShake,
  type Timing,
} from '../../src/kit';
import { withPresenterAvatar } from '../../src/scenes/anime-explainer/avatar/withPresenterAvatar';
import config from './config.json';
import timing from './timing.json';

// ============================================================================
// ONE PIECE: DEVIL FRUITS EXPLAINED — EPISODE 08
// Subject: Goro Goro no Mi (Rumble-Rumble Fruit)
// User: Enel (God of Skypiea)
// Format: 9:16 vertical (1080 x 1920) with simple code-based PresenterAvatar
// ============================================================================

/** Scene 01a (Line 0): Hook — Enel close-up, lightning flash, dramatic zoom */
const LightningHook: React.FC = () => {
  const cue = useCue();
  const become = cue.word('become', 0);
  const lightning = cue.word('LIGHTNING', 0);
  const zoom = useRamp(0, lightning + 12, 0.86, 1.08, easeOutCubic);

  return (
    <>
      <Background tint="#060d1c" dim={0.2} />
      <StormClouds opacity={0.9} pulse={0.7} />
      <ActionLines angle={-10} color="#5ce6ff" opacity={useRamp(become, lightning + 6) * 0.5} />
      <ImpactStar x={540} y={960} at={lightning} size={960} color="#5ce6ff" />

      <AbsoluteFill style={{ transform: useShake(lightning, 18, 10) }}>
        <Enel x={540} y={1100} size={860} scale={zoom} mood="fierce" pose="stand" />
        <ElectricBolts x={540} y={960} radius={420} count={10} color="#5ce6ff" opacity={useRamp(lightning - 2, lightning + 4)} />
      </AbsoluteFill>

      <Tag top={535} delay={become} color="#ffe45e">
        DEVIL FRUITS EXPLAINED • EPISODE 08
      </Tag>
      <SfxText x={540} y={645} delay={lightning} size={112} rotate={-2.5} color="#5ce6ff" outline={INK}>
        BECOME LIGHTNING?
      </SfxText>

      <Flash at={lightning} strength={0.85} color="#ffffff" />
      <Sfx at={1} src="sfx/op-pika-pika/light-charge.wav" volume={0.5} />
      <Sfx at={lightning} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 01b (Line 1): Introduce the Goro Goro no Mi */
const FruitIntro: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const goro = cue.word('Goro', 1);
  const rumble = cue.word('Rumble-Rumble', 1);
  const fruit = cue.word('Fruit', 1);

  const rot = Math.sin(frame / 10) * 5;
  const fruitScale = useRamp(goro - 4, rumble + 6, 0.65, 1.06, easeOutCubic);
  const cardOpacity = useRamp(goro, fruit + 4, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#071222" dim={0.2} />
      <SpeedLines cx={540} cy={790} inner={310} color="#5ce6ff" opacity={useRamp(rumble - 4, rumble + 6) * 0.4} />
      <FruitPedestal x={540} y={1080} radius={260} glowColor="#5ce6ff" />
      <GoroGoroFruit x={540} y={790} size={480 * fruitScale} glow={1.2} rotate={rot} levitate />
      <ElectricBolts x={540} y={790} radius={300} count={6} color="#ffe45e" opacity={0.75} />

      <SfxText x={540} y={555} delay={goro} size={108} rotate={-2} color={PAPER} outline={INK}>
        ゴロゴロの実
      </SfxText>

      <DevilFruitCard
        top={1265}
        episode="DEVIL FRUITS EXPLAINED • EPISODE 08"
        jpName="ゴロゴロの実"
        enName="RUMBLE-RUMBLE FRUIT"
        type="LOGIA TYPE (自然系)"
        ability="CREATE, CONTROL & BECOME LIGHTNING"
        user="ENEL (GOD OF SKYPIEA)"
        wielderTitle="WIELDER"
        threat="WEAKNESS: RUBBER"
        glowColor="#5ce6ff"
        opacity={cardOpacity}
      />

      <Flash at={goro} strength={0.4} color="#5ce6ff" />
      <Sfx at={goro} src="whoosh" volume={0.5} />
    </>
  );
};

/** Scene 02a (Line 2): Enel & Logia Identity */
const EnelLogiaIntro: React.FC = () => {
  const cue = useCue();
  const logia = cue.word('Logia', 2);
  const enel = cue.word('Enel', 2);
  const skypiea = cue.word('Skypiea', 2);

  return (
    <>
      <Background tint="#0a1224" dim={0.2} />
      <StormClouds opacity={0.85} pulse={0.4} />
      <SpeedLines cx={540} cy={980} inner={320} color="#ffe45e" opacity={0.35} />

      <Enel x={540} y={1110} size={710} scale={useRamp(enel - 4, enel + 6, 0.85, 1, easeOutCubic)} mood="smirk" pose="stand" />
      <ElectricBolts x={540} y={1050} radius={370} count={6} color="#ffe45e" opacity={0.65} />

      <Tag top={535} delay={logia} color="#5ce6ff">
        LOGIA • NATURAL ELEMENT
      </Tag>
      <SfxText x={540} y={645} delay={enel} size={130} rotate={-2} color="#ffe45e" outline={INK}>
        ENEL
      </SfxText>
      <Tag top={1500} delay={skypiea} color="#ffe45e">
        GOD OF SKYPIEA
      </Tag>

      <Flash at={enel} strength={0.4} color="#ffe45e" />
      <Sfx at={logia} src="sfx/op-pika-pika/flash-sparkle.wav" volume={0.5} />
    </>
  );
};

/** Scene 02b (Line 3): Transforming into Electricity (Intangible Logia) */
const LogiaTransform: React.FC = () => {
  const cue = useCue();
  const transform = cue.word('transform', 3);
  const electricity = cue.word('electricity', 3);
  const through = cue.word('through', 3);

  const shift = useRamp(transform - 2, electricity + 8, 0.15, 1, easeOutCubic);

  return (
    <>
      <Background tint="#071528" dim={0.18} />
      <ActionLines angle={12} color="#5ce6ff" opacity={0.45} />

      <Enel x={540} y={1100} size={710} mood="fierce" pose="strike" logiaShift={shift} />
      <ElectricBolts x={540} y={1040} radius={410} count={10} color="#5ce6ff" opacity={0.85} />

      <Tag top={535} delay={transform} color="#5ce6ff">
        ELEMENTAL TRANSFORMATION
      </Tag>
      <SfxText x={540} y={645} delay={electricity} size={140} rotate={-3} color="#5ce6ff" outline={INK}>
        LOGIA!
      </SfxText>
      <Tag top={1515} delay={through} color={PAPER}>
        ATTACKS PASS RIGHT THROUGH HIM
      </Tag>

      <Flash at={electricity} strength={0.5} color="#5ce6ff" />
      <Sfx at={electricity} src="sfx/op-pika-pika/light-teleport.wav" volume={0.55} />
    </>
  );
};

/** Scene 03a (Line 4): El Thor & 200 Million Volts */
const ElThorAndVolts: React.FC = () => {
  const cue = useCue();
  const thor = cue.word('Thor', 4);
  const twoHundred = cue.word('200', 4);
  const volts = cue.word('volts', 4);
  const lightning = cue.word('lightning', 4);

  const beamProgress = useRamp(thor - 2, thor + 6, 0, 1, easeOutCubic);
  const showVolts = useCurrentFrame() >= twoHundred - 2;
  const voltsShake = useShake(volts, 18, 10);

  return (
    <>
      <Background tint="#060c1a" dim={0.22} />
      <StormClouds opacity={1} pulse={0.9} />

      {!showVolts ? (
        <>
          <ElThorBeam cx={540} progress={beamProgress} width={220} />
          <ElectricBolts x={540} y={1180} radius={420} count={11} color="#5ce6ff" opacity={beamProgress} />
        </>
      ) : (
        <AbsoluteFill style={{ transform: voltsShake }}>
          <ImpactStar x={540} y={1040} at={volts} size={960} color="#ffe45e" />
          <Enel x={540} y={1100} size={720} mood="fierce" pose="strike" />
          <ElectricBolts x={540} y={1000} radius={430} count={12} color="#ffe45e" opacity={1} />
        </AbsoluteFill>
      )}

      <Tag top={535} delay={thor} color="#5ce6ff">
        {showVolts ? 'MAXIMUM OUTPUT DEMONSTRATED' : 'SIGNATURE SKY-PIERCING BLAST'}
      </Tag>
      <SfxText x={540} y={645} delay={thor} size={110} rotate={-2.5} color={showVolts ? '#ffe45e' : '#5ce6ff'} outline={INK}>
        {showVolts ? '200,000,000 VOLTS!' : 'EL THOR!'}
      </SfxText>
      <Tag top={1515} delay={lightning} color="#ffe45e">
        LIGHTNING-SPEED STRIKES
      </Tag>

      <Flash at={thor} strength={0.65} color="#ffffff" />
      <Flash at={volts} strength={0.55} color="#ffe45e" />
      <Sfx at={thor} src="sfx/op-pika-pika/laser-blast.wav" volume={0.65} />
      <Sfx at={volts} src="boom" volume={0.7} />
    </>
  );
};

/** Scene 03b (Line 5): Restarting His Own Heart */
const HeartRestart: React.FC = () => {
  const cue = useCue();
  const restart = cue.word('restart', 5);
  const heart = cue.word('heart', 5);
  const electricity = cue.word('electricity', 5);

  const pulseProgress = useRamp(restart - 2, heart + 8, 0.1, 1, easeOutCubic);

  return (
    <>
      <Background tint="#080e1c" dim={0.2} />
      <Enel x={540} y={930} size={540} mood="fierce" pose="stand" opacity={0.85} />
      <HeartRestartMonitor x={540} y={1360} width={840} restart={pulseProgress} />
      <ElectricBolts x={540} y={1360} radius={340} count={7} color="#5ce6ff" opacity={pulseProgress} />

      <Tag top={535} delay={restart} color="#5ce6ff">
        ELECTRIC SELF-DEFIBRILLATION
      </Tag>
      <SfxText x={540} y={645} delay={heart} size={102} rotate={-2} color="#5ce6ff" outline={INK}>
        HEART RESTART!
      </SfxText>

      <Flash at={heart} strength={0.45} color="#5ce6ff" />
      <Sfx at={heart} src="sfx/op-pika-pika/light-charge.wav" volume={0.6} />
      <Sfx at={electricity} src="sfx/op-pika-pika/flash-sparkle.wav" volume={0.5} />
    </>
  );
};

/** Scene 04 (Lines 6–7): Observation Haki (Mantra) + Island-Wide Skypiea Radar */
const IslandRadar: React.FC = () => {
  const cue = useCue();
  const observation = cue.word('Observation', 6);
  const skypiea = cue.word('Skypiea', 6);
  const radar = cue.word('radar', 7);

  const radarProgress = useRamp(skypiea - 4, radar + 10, 0.15, 1, easeOutCubic);

  return (
    <>
      <Background tint="#071122" dim={0.2} />
      <ObservationEye x={540} y={760} size={320} t={1} />
      <SkypieaRadar x={540} y={1200} size={740} progress={radarProgress} />

      <Tag top={535} delay={observation} color="#ffe45e">
        MANTRA + ELECTROMAGNETIC WAVES
      </Tag>
      <SfxText x={540} y={1555} delay={radar} size={102} rotate={-1.5} color="#5ce6ff" outline={INK}>
        ISLAND-WIDE RADAR!
      </SfxText>

      <Flash at={observation} strength={0.35} color="#ffe45e" />
      <Sfx at={observation} src="whoosh" volume={0.45} />
    </>
  );
};

/** Scene 05 (Lines 8–10): Rubber Weakness & Shocked Enel */
const RubberWeakness: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const weakness = cue.word('weakness', 8);
  const rubber = cue.word('RUBBER', 9);
  const immune = cue.word('immune', 10);
  const shocked = cue.word('shocked', 10);

  const isCounterCut = frame >= rubber - 2;
  const isShockCut = frame >= shocked - 6;
  const shockShake = useShake(shocked, 16, 10);

  return (
    <>
      <Background tint={isCounterCut ? '#170a12' : '#090b12'} dim={0.22} />

      {!isCounterCut ? (
        <>
          <Enel x={540} y={1100} size={660} mood="smirk" pose="stand" opacity={0.9} />
          <Tag top={535} delay={0} color="#ff5e6c">
            FATAL FLAW
          </Tag>
          <SfxText x={540} y={645} delay={weakness} size={115} rotate={-2} color="#ff5e6c" outline={INK}>
            ONE WEAKNESS...
          </SfxText>
        </>
      ) : !isShockCut ? (
        <>
          <ActionLines angle={0} color="#ff5e6c" opacity={0.4} />
          {/* Lightning arcs bouncing harmlessly around Luffy */}
          <Luffy x={540} y={1100} size={680} stretch={0.25} grin />
          <ElectricBolts x={540} y={1020} radius={380} count={8} color="#5ce6ff" opacity={0.65} />

          <Tag top={535} delay={rubber} color="#ffe45e">
            INSULATOR • ZERO DAMAGE
          </Tag>
          <SfxText x={540} y={645} delay={rubber} size={110} rotate={-2.5} color="#ff5e6c" outline={INK}>
            RUBBER = COUNTER!
          </SfxText>
          <Tag top={1530} delay={immune} color={PAPER}>
            IMMUNE TO ELECTRICITY
          </Tag>
        </>
      ) : (
        <AbsoluteFill style={{ transform: shockShake }}>
          <ImpactStar x={540} y={1060} at={shocked} size={940} color="#ffe45e" />
          <Enel x={540} y={1100} size={760} mood="shocked" pose="stand" />
          <Tag top={535} delay={shocked} color="#ffe45e">
            NATURAL ENEMY DETECTED
          </Tag>
          <SfxText x={540} y={645} delay={shocked} size={115} rotate={3} color="#ffe45e" outline={INK}>
            NO EFFECT?!
          </SfxText>
        </AbsoluteFill>
      )}

      <Flash at={rubber} strength={0.5} color="#ff5e6c" />
      <Flash at={shocked} strength={0.5} color="#ffe45e" />
      <Sfx at={rubber} src="sfx/op-pika-pika/haki-impact.wav" volume={0.6} />
      <Sfx at={shocked} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 06 (Line 11): Outro — Enel Amaru Thunder-God + Goro Goro no Mi */
const AmaruFinale: React.FC = () => {
  const cue = useCue();
  const goro = cue.word('Goro', 11);
  const lightning = cue.word('LIGHTNING', 11);
  const weakness = cue.word('weakness', 11);

  return (
    <>
      <Background tint="#071124" dim={0.18} />
      <StormClouds opacity={0.95} pulse={0.8} />
      <SpeedLines cx={540} cy={960} inner={320} color="#5ce6ff" opacity={0.5} />

      <Enel x={540} y={1110} size={720} mood="fierce" pose="amaru" />
      <GoroGoroFruit x={845} y={670} size={235} glow={1.1} rotate={-8} levitate />
      <ElectricBolts x={540} y={1020} radius={430} count={10} color="#ffe45e" opacity={0.9} />

      <Tag top={535} delay={goro} color="#ffe45e">
        200 MILLION VOLTS • AMARU
      </Tag>
      <SfxText x={540} y={645} delay={lightning} size={102} rotate={-2} color="#5ce6ff" outline={INK}>
        GORO GORO NO MI!
      </SfxText>
      <Tag top={1510} delay={weakness} color="#ff5e6c">
        ONE SHOCKING WEAKNESS
      </Tag>

      <Flash at={lightning} strength={0.5} color="#5ce6ff" />
      <Sfx at={lightning} src="sfx/op-pika-pika/golden-flash.wav" volume={0.65} />
      <Sfx at={weakness} src="boom" volume={0.55} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#060c1a" />
    <FruitPedestal x={540} y={1080} radius={260} glowColor="#5ce6ff" />
    <GoroGoroFruit x={540} y={820} size={460} glow={1.2} levitate />
    <Title top={400} delay={2}>
      GORO GORO NO MI
    </Title>
  </>
);

const baseVideo = defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing: timing as Timing,
  scenes: [
    { line: 0, component: LightningHook },
    { line: 1, component: FruitIntro },
    { line: 2, component: EnelLogiaIntro },
    { line: 3, component: LogiaTransform },
    { line: 4, component: ElThorAndVolts },
    { line: 5, component: HeartRestart },
    { line: 6, component: IslandRadar },
    { line: 8, component: RubberWeakness },
    { line: 11, component: AmaruFinale },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'LIGHTNING', line: 0, boost: 1.5 },
    { word: 'Rumble-Rumble', line: 1, boost: 1.4 },
    { word: 'electricity', line: 3, boost: 1.4 },
    { word: 'Thor', line: 4, boost: 1.5 },
    { word: 'volts', line: 4, boost: 1.6 },
    { word: 'heart', line: 5, boost: 1.4 },
    { word: 'RUBBER', line: 9, boost: 1.6 },
    { word: 'shocked', line: 10, boost: 1.5 },
    { word: 'LIGHTNING', line: 11, boost: 1.5 },
  ],
});

export default withPresenterAvatar(baseVideo, {
  config,
  timing: timing as Timing,
  expressions: {
    0: 'excited',
    4: 'excited',
    5: 'excited',
    9: 'surprised',
    10: 'surprised',
    11: 'excited',
  },
});
