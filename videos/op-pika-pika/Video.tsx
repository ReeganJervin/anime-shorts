import React from 'react';
import {
  AbsoluteFill,
  ActionLines,
  AmaNoMurakumoClash,
  Background,
  ConvergingLightBurst,
  DevilFruitCard,
  Flash,
  FruitPedestal,
  HakiLightIntercept,
  INK,
  ImpactStar,
  Kizaru,
  LightTransformationShowcase,
  MANGA_SPOT,
  PAPER,
  PikaPikaFruit,
  Sfx,
  SfxText,
  SpeedLines,
  Tag,
  Title,
  YasakaniBarrage,
  YataNoKagamiPath,
  defineVideo,
  easeOutCubic,
  useCue,
  useCurrentFrame,
  useRamp,
  useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// ============================================================================
// ONE PIECE: DEVIL FRUITS EXPLAINED — EPISODE 07
// Subject: Pika Pika no Mi (Glint-Glint Fruit)
// User: Marine Admiral Borsalino (Kizaru)
// ============================================================================

/** Scene 01 (Line 0): Light-Speed Hook
 *  "What if your body became LIGHT — moving so fast that your enemy sees you only after the attack lands?" */
const LightSpeedHook: React.FC = () => {
  const cue = useCue();
  const light = cue.word('LIGHT', 0);
  const fast = cue.word('fast', 0);
  const attack = cue.word('attack', 0);
  const lands = cue.word('lands', 0);

  const dotScale = useRamp(0, light, 0.15, 2.4, easeOutCubic);
  const kizaruOpacity = useRamp(light - 1, light + 3, 0, 1, easeOutCubic);
  const kizaruScale = useRamp(light - 1, attack + 4, 0.78, 1.04, easeOutCubic);

  return (
    <>
      <AbsoluteFill style={{ background: '#070810' }} />
      <ActionLines angle={-12} color="#ffe14d" opacity={useRamp(light, lands + 4) * 0.55} />
      <ImpactStar x={540} y={1020} at={light} size={980} color="#ffe14d" />

      {/* Expanding golden light seed before Kizaru flashes in */}
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: 1 - kizaruOpacity * 0.75 }}>
        <circle cx={540} cy={980} r={42 * dotScale} fill="#ffe14d" opacity={0.6} />
        <circle cx={540} cy={980} r={18 * dotScale} fill="#ffffff" />
      </svg>

      <AbsoluteFill style={{ opacity: kizaruOpacity, transform: useShake(lands, 24, 12) }}>
        <Kizaru x={540} y={1090} size={760} scale={kizaruScale} pose="kick" />
      </AbsoluteFill>

      <Tag top={455} delay={light} color="#ffe14d">DEVIL FRUITS EXPLAINED • EPISODE 07</Tag>
      <SfxText x={540} y={580} delay={fast} size={125} rotate={-2} color="#ffe14d" outline={INK}>
        LIGHT SPEED!
      </SfxText>
      <Tag top={1585} delay={attack} color={PAPER}>STRIKES BEFORE YOU SEE HIM</Tag>

      <Flash at={light} strength={0.95} color="#ffffff" />
      <Flash at={lands} strength={0.5} color="#ffe14d" />
      <Sfx at={1} src="sfx/op-pika-pika/light-charge.wav" volume={0.55} />
      <Sfx at={light} src="sfx/op-pika-pika/flash-sparkle.wav" volume={0.65} />
      <Sfx at={lands} src="sfx/op-pika-pika/light-teleport.wav" volume={0.6} />
    </>
  );
};

/** Scene 02a (Line 1): Fruit Introduction
 *  "This is the Pika Pika no Mi — the Glint-Glint Fruit!" */
const FruitIntro: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const pika = cue.word('Pika', 1);
  const glint = cue.word('Glint-Glint', 1);
  const fruit = cue.word('Fruit', 1);

  const rot = Math.sin(frame / 11) * 4;
  const fruitScale = useRamp(pika - 4, glint + 6, 0.65, 1.06, easeOutCubic);
  const cardOpacity = useRamp(pika, fruit + 4, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#171406" dim={0.22} />
      <SpeedLines cx={540} cy={810} inner={330} opacity={useRamp(glint - 4, glint + 6) * 0.45} />

      <FruitPedestal x={540} y={1100} radius={260} glowColor="#ffe14d" />
      <PikaPikaFruit x={540} y={810} size={490 * fruitScale} glow={1.2} rotate={rot} />

      <SfxText x={540} y={485} delay={pika} size={110} rotate={-2} color={PAPER} outline={INK}>
        ピカピカの実
      </SfxText>

      <DevilFruitCard
        top={1320}
        episode="DEVIL FRUITS EXPLAINED • EPISODE 07"
        jpName="ピカピカの実"
        enName="GLINT-GLINT FRUIT"
        type="LOGIA TYPE (自然系)"
        ability="CREATE, CONTROL & BECOME LIGHT"
        user="BORSALINO (KIZARU)"
        wielderTitle="MARINE ADMIRAL"
        threat="LIGHT-SPEED OFFENSE"
        glowColor="#ffe14d"
        opacity={cardOpacity}
      />

      <Flash at={glint} strength={0.45} color="#ffe14d" />
      <Sfx at={pika} src="sfx/op-pika-pika/flash-sparkle.wav" volume={0.55} />
    </>
  );
};

/** Scene 02b (Line 2): User Portrait — Marine Admiral Borsalino (Kizaru)
 *  "A Logia-type Devil Fruit used by Marine Admiral Borsalino — Kizaru!" */
const UserIntro: React.FC = () => {
  const cue = useCue();
  const logia = cue.word('Logia-type', 2);
  const admiral = cue.word('Admiral', 2);
  const borsalino = cue.word('Borsalino', 2);
  const kizaru = cue.word('Kizaru', 2);

  const scale = useRamp(borsalino - 3, kizaru + 4, 0.88, 1.02, easeOutCubic);

  return (
    <>
      <Background tint="#191608" dim={0.22} />
      <ActionLines angle={0} opacity={useRamp(kizaru - 4, kizaru + 6) * 0.42} />

      <AbsoluteFill style={{ transform: useShake(kizaru, 14, 8) }}>
        <Kizaru x={540} y={1110} size={760} scale={scale} pose="finger-laser" />
      </AbsoluteFill>

      <Tag top={455} delay={logia} color="#ffe14d">LOGIA TYPE • MARINE ADMIRAL</Tag>
      <SfxText x={540} y={580} delay={admiral} size={112} rotate={-2} color={PAPER} outline={INK}>
        BORSALINO (KIZARU)
      </SfxText>
      <Tag top={1585} delay={kizaru} color={MANGA_SPOT}>PIKA PIKA NO MI • GLINT-GLINT FRUIT</Tag>

      <Flash at={kizaru} strength={0.42} color="#ffe14d" />
      <Sfx at={kizaru} src="sfx/op-pika-pika/golden-flash.wav" volume={0.55} />
    </>
  );
};

/** Scene 03 (Line 3): Light Transformation, Speed & Lasers
 *  "He can create, control, and transform into light — moving at light speed, firing explosive lasers, and letting physical attacks pass right through him!" */
const LogiaLightScene: React.FC = () => {
  const cue = useCue();
  const create = cue.word('create', 3);
  const transform = cue.word('transform', 3);
  const speed = cue.word('speed', 3);
  const lasers = cue.word('lasers', 3);
  const through = cue.word('through', 3);

  const disp = useRamp(transform - 2, through + 4, 0.15, 0.9, easeOutCubic);
  const showProgress = useRamp(speed - 4, through + 4, 0.15, 1, easeOutCubic);

  return (
    <>
      <Background tint="#171407" dim={0.24} />
      <Kizaru x={540} y={1050} size={680} pose="stand" logiaDisperse={disp} />
      <LightTransformationShowcase progress={showProgress} />

      <Tag top={455} delay={create} color="#ffe14d">LOGIA TRANSFORMATION</Tag>
      <SfxText x={540} y={580} delay={transform} size={115} rotate={-2} color={PAPER} outline={INK}>
        PURE LIGHT!
      </SfxText>
      <Tag top={1585} delay={lasers} color="#ffe14d">INTANGIBLE • LIGHT-SPEED • LASERS</Tag>

      <Flash at={lasers} strength={0.42} color="#ffffff" />
      <Sfx at={transform} src="sfx/op-pika-pika/flash-sparkle.wav" volume={0.5} />
      <Sfx at={lasers} src="sfx/op-pika-pika/laser-blast.wav" volume={0.62} />
    </>
  );
};

/** Scene 04 (Line 4): Yata no Kagami (Reflected Light Travel)
 *  "With Yata no Kagami, he reflects light to build a path — and travels along it at incredible speed!" */
const YataNoKagamiScene: React.FC = () => {
  const cue = useCue();
  const yata = cue.word('Yata', 4);
  const reflects = cue.word('reflects', 4);
  const path = cue.word('path', 4);
  const speed = cue.word('speed', 4);

  const beamProgress = useRamp(reflects - 2, speed + 6, 0.1, 1, easeOutCubic);
  const destOpacity = useRamp(speed - 4, speed + 4, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#141309" dim={0.24} />
      <SpeedLines cx={820} cy={590} inner={200} opacity={useRamp(path, speed + 6) * 0.45} />

      <Kizaru x={230} y={1360} size={350} pose="stand" opacity={0.45} />
      <YataNoKagamiPath progress={beamProgress} />
      <Kizaru x={810} y={880} size={450} pose="kick" opacity={destOpacity} />

      <Tag top={455} delay={yata} color="#ffe14d">REFLECTION TRAVEL</Tag>
      <SfxText x={540} y={580} delay={yata} size={115} rotate={-2} color={PAPER} outline={INK}>
        YATA NO KAGAMI!
      </SfxText>
      <Tag top={1585} delay={speed} color={MANGA_SPOT}>EIGHT-SPAN MIRROR • LIGHT-SPEED WARP</Tag>

      <Flash at={speed} strength={0.55} color="#ffffff" />
      <Sfx at={yata} src="sfx/op-pika-pika/light-charge.wav" volume={0.55} />
      <Sfx at={speed} src="sfx/op-pika-pika/light-teleport.wav" volume={0.65} />
    </>
  );
};

/** Scene 05 (Line 5): Ama no Murakumo (Sword of Light)
 *  "With Ama no Murakumo, he forms a razor-sharp SWORD OF LIGHT!" */
const AmaNoMurakumoScene: React.FC = () => {
  const cue = useCue();
  const ama = cue.word('Ama', 5);
  const murakumo = cue.word('Murakumo', 5);
  const sword = cue.word('SWORD', 5);
  const light = cue.word('LIGHT', 5);

  const clashProgress = useRamp(murakumo - 2, light + 6, 0.12, 1, easeOutCubic);

  return (
    <>
      <Background tint="#181408" dim={0.24} />
      <ActionLines angle={-20} opacity={useRamp(sword - 3, light + 4) * 0.5} />
      <ImpactStar x={555} y={860} at={sword} size={880} color="#ffe14d" />

      <AbsoluteFill style={{ transform: useShake(sword, 22, 12) }}>
        <AmaNoMurakumoClash progress={clashProgress} />
      </AbsoluteFill>

      <Tag top={455} delay={ama} color="#ffe14d">LIGHT CONSTRUCT</Tag>
      <SfxText x={540} y={580} delay={murakumo} size={110} rotate={-2} color={PAPER} outline={INK}>
        AMA NO MURAKUMO!
      </SfxText>
      <Tag top={1585} delay={sword} color={MANGA_SPOT}>RAZOR-SHARP SWORD OF LIGHT</Tag>

      <Flash at={sword} strength={0.5} color="#ffffff" />
      <Sfx at={ama} src="sfx/op-pika-pika/light-sword.wav" volume={0.58} />
      <Sfx at={sword} src="sfx/op-pika-pika/sword-clash.wav" volume={0.65} />
    </>
  );
};

/** Scene 06 (Line 6): Yasakani no Magatama (Sky Barrage)
 *  "And with Yasakani no Magatama — he unleashes a massive BARRAGE OF LIGHT from the sky!" */
const YasakaniScene: React.FC = () => {
  const cue = useCue();
  const yasakani = cue.word('Yasakani', 6);
  const magatama = cue.word('Magatama', 6);
  const barrage = cue.word('BARRAGE', 6);
  const sky = cue.word('sky', 6);

  const barrageProgress = useRamp(magatama - 2, sky + 8, 0.08, 1, easeOutCubic);

  return (
    <>
      <Background tint="#191306" dim={0.25} />

      <AbsoluteFill style={{ transform: useShake(barrage, 24, 14) }}>
        <Kizaru x={540} y={830} size={390} pose="stand" />
        <YasakaniBarrage progress={barrageProgress} />
      </AbsoluteFill>

      <Tag top={455} delay={yasakani} color="#ffe14d">WIDE-AREA BARRAGE</Tag>
      <SfxText x={540} y={580} delay={magatama} size={102} rotate={-2} color={PAPER} outline={INK}>
        YASAKANI NO MAGATAMA!
      </SfxText>
      <Tag top={1585} delay={barrage} color={MANGA_SPOT}>RAIN OF EXPLOSIVE LIGHT PROJECTILES</Tag>

      <Flash at={barrage} strength={0.48} color="#ffe14d" />
      <Sfx at={yasakani} src="sfx/op-pika-pika/light-charge.wav" volume={0.55} />
      <Sfx at={barrage} src="sfx/op-pika-pika/laser-blast.wav" volume={0.68} />
    </>
  );
};

/** Scene 07 (Line 7): Haki & Limits
 *  "But even light has limits. Haki can strike a Logia user — and Kizaru's attacks don't guarantee victory against every opponent." */
const HakiWeaknessScene: React.FC = () => {
  const cue = useCue();
  const limits = cue.word('limits', 7);
  const haki = cue.word('Haki', 7);
  const strike = cue.word('strike', 7);
  const opponent = cue.word('opponent', 7);

  const interceptProgress = useRamp(limits - 2, strike + 6, 0.1, 1, easeOutCubic);

  return (
    <>
      <Background tint="#140b18" dim={0.26} />
      <AbsoluteFill style={{ transform: useShake(haki, 20, 12) }}>
        <HakiLightIntercept progress={interceptProgress} />
      </AbsoluteFill>

      <Tag top={455} delay={limits} color="#c77dff">WEAKNESSES &amp; MATCHUPS</Tag>
      <SfxText x={540} y={580} delay={haki} size={118} rotate={-2} color={MANGA_SPOT} outline={INK}>
        LOGIA ≠ INVINCIBLE
      </SfxText>
      <Tag top={1585} delay={opponent} color={PAPER}>HAKI • SEAWATER • KAIROSEKI LIMITS</Tag>

      <Flash at={haki} strength={0.42} color="#9b5de5" />
      <Sfx at={haki} src="sfx/op-pika-pika/haki-impact.wav" volume={0.65} />
    </>
  );
};

/** Scene 08 (Line 8): Final Light Burst
 *  "The Pika Pika no Mi turns light itself into a weapon — fast, brilliant, and devastating!" */
const FinalLightBurstScene: React.FC = () => {
  const cue = useCue();
  const pika = cue.word('Pika', 8);
  const weapon = cue.word('weapon', 8);
  const devastating = cue.word('devastating', 8);

  const burstProgress = useRamp(pika - 2, devastating + 4, 0.25, 1, easeOutCubic);

  return (
    <>
      <Background tint="#1a1506" dim={0.22} />
      <ConvergingLightBurst progress={burstProgress} />
      <Kizaru x={540} y={1080} size={760} pose="finger-laser" />

      <Tag top={455} delay={pika} color="#ffe14d">ONE PIECE • PIKA PIKA NO MI</Tag>
      <SfxText x={540} y={580} delay={weapon} size={115} rotate={-2} color={PAPER} outline={INK}>
        GLINT-GLINT FRUIT!
      </SfxText>
      <Tag top={1585} delay={devastating} color={MANGA_SPOT}>FAST • BRILLIANT • DEVASTATING</Tag>

      <Flash at={devastating} strength={0.58} color="#ffe14d" />
      <Sfx at={devastating} src="sfx/op-pika-pika/golden-flash.wav" volume={0.68} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#181406" />
    <FruitPedestal x={540} y={1080} radius={260} glowColor="#ffe14d" />
    <PikaPikaFruit x={540} y={830} size={480} glow={1.2} />
    <Title top={430} delay={2}>ONE PIECE: DEVIL FRUITS</Title>
    <Tag top={1450} delay={4} color="#ffe14d">PIKA PIKA NO MI • GLINT-GLINT FRUIT</Tag>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: LightSpeedHook },
    { line: 1, component: FruitIntro },
    { line: 2, component: UserIntro },
    { line: 3, component: LogiaLightScene },
    { line: 4, component: YataNoKagamiScene },
    { line: 5, component: AmaNoMurakumoScene },
    { line: 6, component: YasakaniScene },
    { line: 7, component: HakiWeaknessScene },
    { line: 8, component: FinalLightBurstScene },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'LIGHT', line: 0, boost: 1.55 },
    { word: 'Glint-Glint', line: 1, boost: 1.45 },
    { word: 'Kizaru', line: 2, boost: 1.5 },
    { word: 'lasers', line: 3, boost: 1.5 },
    { word: 'speed', line: 4, boost: 1.55 },
    { word: 'SWORD', line: 5, boost: 1.65 },
    { word: 'BARRAGE', line: 6, boost: 1.65 },
    { word: 'Haki', line: 7, boost: 1.5 },
    { word: 'devastating', line: 8, boost: 1.65 },
  ],
});
