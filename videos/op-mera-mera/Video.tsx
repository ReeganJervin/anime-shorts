import React from 'react';
import {
  AbsoluteFill,
  ActionLines,
  Background,
  DaiEnkaiEntei,
  DevilFruitCard,
  FireLogiaShowcase,
  FireVsMagmaSplit,
  Flash,
  FruitPedestal,
  HikenFireFist,
  INK,
  ImpactStar,
  MANGA_SPOT,
  MeraMeraFruitHD,
  PAPER,
  PortgasDAce,
  Sabo,
  Sfx,
  SfxText,
  SpeedLines,
  Tag,
  Title,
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
// ONE PIECE: DEVIL FRUITS EXPLAINED — EPISODE 06
// Subject: Mera Mera no Mi (Flame-Flame Fruit)
// Users: Portgas D. Ace (Original) • Sabo (Current)
// ============================================================================

/** Scene 01 (Line 0): Fire Fist Reveal Hook
 *  "What if you could turn into fire — and burn through an entire fleet?" */
const FireFistRevealHook: React.FC = () => {
  const cue = useCue();
  const turn = cue.word('turn', 0);
  const fire = cue.word('fire', 0);
  const burn = cue.word('burn', 0);
  const fleet = cue.word('fleet', 0);

  const scale = useRamp(turn - 3, fire + 6, 0.72, 1.04, easeOutCubic);

  return (
    <>
      <Background tint="#1c0905" dim={0.28} />
      <ActionLines angle={0} opacity={useRamp(fire - 4, fleet + 4) * 0.48} />
      <ImpactStar x={540} y={1020} at={fire} size={960} color="#ff6a00" />

      <AbsoluteFill style={{ transform: useShake(fire, 22, 12) }}>
        <PortgasDAce x={540} y={1090} size={740} scale={scale} fireFist />
      </AbsoluteFill>

      <Tag top={455} delay={turn} color="#f5c538">DEVIL FRUITS EXPLAINED • EPISODE 06</Tag>
      <SfxText x={540} y={580} delay={fire} size={120} rotate={-2} color={MANGA_SPOT} outline={INK}>
        FIRE FIST!
      </SfxText>
      <Tag top={1585} delay={burn} color={PAPER}>BURNS THROUGH AN ENTIRE FLEET</Tag>

      <Flash at={fire} strength={0.45} color="#ff6a00" />
      <Sfx at={fire} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 02a (Line 1): Fruit Introduction
 *  "This is the Mera Mera no Mi — the Flame-Flame Fruit!" */
const FruitIntro: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const mera = cue.word('Mera', 1);
  const flameFlame = cue.word('Flame-Flame', 1);
  const fruit = cue.word('Fruit', 1);

  const rot = Math.sin(frame / 11) * 5;
  const fruitScale = useRamp(mera - 4, flameFlame + 6, 0.65, 1.06, easeOutCubic);
  const cardOpacity = useRamp(mera, fruit + 4, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#190805" dim={0.22} />
      <SpeedLines cx={540} cy={810} inner={330} opacity={useRamp(flameFlame - 4, flameFlame + 6) * 0.45} />

      <FruitPedestal x={540} y={1100} radius={260} />
      <MeraMeraFruitHD x={540} y={810} size={490 * fruitScale} glow={1.2} rotate={rot} />

      <SfxText x={540} y={490} delay={mera} size={110} rotate={-2} color={PAPER} outline={INK}>
        メラメラの実
      </SfxText>

      <DevilFruitCard
        top={1320}
        episode="DEVIL FRUITS EXPLAINED • EPISODE 06"
        jpName="メラメラの実"
        enName="FLAME-FLAME FRUIT"
        type="LOGIA TYPE (自然系)"
        ability="CREATE, CONTROL & BECOME FIRE"
        user="PORTGAS D. ACE"
        wielderTitle="ORIGINAL USER"
        threat="LEGENDARY FIREPOWER"
        glowColor="#ff6a00"
        opacity={cardOpacity}
      />

      <Flash at={flameFlame} strength={0.38} color="#ff6a00" />
      <Sfx at={mera} src="whoosh" volume={0.5} />
    </>
  );
};

/** Scene 02b (Line 2): Original User — Portgas D. Ace
 *  "A Logia-type Devil Fruit, originally wielded by Portgas D. Ace — the legendary Fire Fist!" */
const UserIntro: React.FC = () => {
  const cue = useCue();
  const logia = cue.word('Logia-type', 2);
  const portgas = cue.word('Portgas', 2);
  const ace = cue.word('Ace', 2);
  const fire = cue.word('Fire', 2);

  const scale = useRamp(portgas - 2, ace + 4, 0.86, 1.02, easeOutCubic);

  return (
    <>
      <Background tint="#1c0a06" dim={0.22} />
      <ActionLines angle={0} opacity={useRamp(ace - 4, fire + 4) * 0.42} />

      <AbsoluteFill style={{ transform: useShake(ace, 16, 8) }}>
        <PortgasDAce x={540} y={1080} size={750} scale={scale} fireFist />
      </AbsoluteFill>

      <Tag top={455} delay={logia} color="#f5c538">LOGIA-TYPE • ORIGINAL USER</Tag>
      <SfxText x={540} y={580} delay={portgas} size={110} rotate={-2} color={PAPER} outline={INK}>
        PORTGAS D. ACE
      </SfxText>
      <Tag top={1585} delay={fire} color={MANGA_SPOT}>THE LEGENDARY FIRE FIST</Tag>

      <Flash at={ace} strength={0.35} color="#ff6a00" />
      <Sfx at={ace} src="boom" volume={0.55} />
    </>
  );
};

/** Scene 03 (Line 3): Logia Transformation & Fire Control
 *  "Ace can create, control, and transform into fire — launching projectiles and evading physical attacks!" */
const LogiaTransformationScene: React.FC = () => {
  const cue = useCue();
  const create = cue.word('create', 3);
  const transform = cue.word('transform', 3);
  const projectiles = cue.word('projectiles', 3);
  const attacks = cue.word('attacks', 3);

  const disp = useRamp(transform - 2, attacks + 4, 0.15, 0.9, easeOutCubic);
  const showProgress = useRamp(projectiles - 4, attacks + 4, 0.25, 1, easeOutCubic);

  return (
    <>
      <Background tint="#1a0805" dim={0.24} />
      <FireLogiaShowcase progress={showProgress} />
      <PortgasDAce x={540} y={1040} size={660} fireFist={false} logiaDisperse={disp} />

      <Tag top={455} delay={create} color="#ff6a00">LOGIA TRANSFORMATION</Tag>
      <SfxText x={540} y={580} delay={transform} size={115} rotate={-2} color={PAPER} outline={INK}>
        PURE FLAME!
      </SfxText>
      <Tag top={1585} delay={attacks} color="#f5c538">INTANGIBLE • FIRESTORMS • PROJECTILES</Tag>

      <Flash at={transform} strength={0.3} color="#ffbe0b" />
      <Sfx at={transform} src="whoosh" volume={0.55} />
    </>
  );
};

/** Scene 04 (Line 4): Signature Technique — Hiken (Fire Fist)
 *  "His signature move is Hiken — Fire Fist! A gigantic flame column tearing through multiple ships!" */
const HikenScene: React.FC = () => {
  const cue = useCue();
  const hiken = cue.word('Hiken', 4);
  const fire = cue.word('Fire', 4);
  const gigantic = cue.word('gigantic', 4);
  const ships = cue.word('ships', 4);

  const beamProgress = useRamp(gigantic - 3, ships + 4, 0.2, 1, easeOutCubic);

  return (
    <>
      <Background tint="#1f0805" dim={0.22} />
      <SpeedLines cx={320} cy={980} inner={220} opacity={useRamp(hiken - 2, ships + 4) * 0.52} />
      <ImpactStar x={760} y={980} at={ships} size={940} color={MANGA_SPOT} />

      <AbsoluteFill style={{ transform: useShake(ships, 28, 14) }}>
        <HikenFireFist progress={beamProgress} />
      </AbsoluteFill>

      <Tag top={455} delay={hiken} color="#f5c538">SIGNATURE TECHNIQUE</Tag>
      <SfxText x={540} y={580} delay={hiken} size={130} rotate={-3} color={MANGA_SPOT} outline={INK}>
        HIKEN: FIRE FIST!
      </SfxText>
      <Tag top={1585} delay={ships} color={PAPER}>TEARS THROUGH MULTIPLE SHIPS</Tag>

      <Flash at={fire} strength={0.4} color="#ff6a00" />
      <Flash at={ships} strength={0.5} color="#ffbe0b" />
      <Sfx at={hiken} src="whoosh" volume={0.6} />
      <Sfx at={ships} src="boom" volume={0.72} />
    </>
  );
};

/** Scene 05 (Line 5): Ultimate Technique — Dai Enkai: Entei
 *  "With Dai Enkai: Entei, he forms a giant fireball — a blazing sun aimed straight at his enemy!" */
const EnteiScene: React.FC = () => {
  const cue = useCue();
  const dai = cue.word('Dai', 5);
  const entei = cue.word('Entei', 5);
  const giant = cue.word('giant', 5);
  const sun = cue.word('sun', 5);

  const sunProgress = useRamp(dai - 2, giant + 8, 0.15, 1, easeOutCubic);

  return (
    <>
      <Background tint="#210904" dim={0.2} />
      <ActionLines angle={0} opacity={useRamp(giant - 2, sun + 4) * 0.5} />

      <AbsoluteFill style={{ transform: useShake(sun, 24, 14) }}>
        <DaiEnkaiEntei progress={sunProgress} />
      </AbsoluteFill>

      <Tag top={455} delay={dai} color="#f5c538">ULTIMATE TECHNIQUE</Tag>
      <SfxText x={540} y={580} delay={entei} size={115} rotate={-2} color={PAPER} outline={INK}>
        DAI ENKAI: ENTEI!
      </SfxText>
      <Tag top={1585} delay={sun} color={MANGA_SPOT}>GREAT FLAME COMMANDMENT • FLAME EMPEROR</Tag>

      <Flash at={giant} strength={0.45} color="#ffbe0b" />
      <Sfx at={dai} src="whoosh" volume={0.55} />
      <Sfx at={sun} src="boom" volume={0.7} />
    </>
  );
};

/** Scene 06 (Line 6): Elemental Matchup — Fire vs Magma
 *  "But the Magu Magu no Mi held a superior elemental advantage — magma could burn through his fire!" */
const FireVsMagmaScene: React.FC = () => {
  const cue = useCue();
  const magu = cue.word('Magu', 6);
  const superior = cue.word('superior', 6);
  const magma = cue.word('magma', 6);

  const splitProgress = useRamp(magu - 2, magma + 6, 0.15, 1, easeOutCubic);

  return (
    <>
      <Background tint="#170606" dim={0.22} />
      <AbsoluteFill style={{ transform: useShake(magma, 20, 12) }}>
        <FireVsMagmaSplit progress={splitProgress} />
      </AbsoluteFill>

      <Tag top={455} delay={magu} color="#f5c538">ELEMENTAL MATCHUP</Tag>
      <SfxText x={540} y={580} delay={superior} size={120} rotate={-2} color={MANGA_SPOT} outline={INK}>
        MAGMA &gt; FIRE
      </SfxText>
      <Tag top={1585} delay={magma} color={PAPER}>MAGU MAGU NO MI • SUPERIOR ELEMENTAL ADVANTAGE</Tag>

      <Flash at={magma} strength={0.48} color={PAPER} />
      <Sfx at={magma} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 07 (Line 7): Ace's Legacy — Inherited by Sabo
 *  "Yet Ace's flames lived on — inherited by Sabo to carry the Fire Fist into a new era!" */
const LegacySaboScene: React.FC = () => {
  const cue = useCue();
  const flames = cue.word('flames', 7);
  const inherited = cue.word('inherited', 7);
  const sabo = cue.word('Sabo', 7);
  const era = cue.word('era', 7);

  const saboOpacity = useRamp(inherited - 2, sabo + 4, 0, 1, easeOutCubic);
  const aceOpacity = 1 - saboOpacity * 0.85;

  return (
    <>
      <Background tint="#190a06" dim={0.22} />
      <SpeedLines cx={540} cy={1000} inner={300} opacity={useRamp(sabo - 3, era + 4) * 0.4} />

      <PortgasDAce x={390} y={1090} size={610} fireFist opacity={aceOpacity} />
      <Sabo x={560} y={1070} size={740} fireFist opacity={saboOpacity} />

      <Tag top={455} delay={flames} color="#f5c538">ACE&apos;S WILL LIVES ON</Tag>
      <SfxText x={540} y={580} delay={sabo} size={130} rotate={-2} color={PAPER} outline={INK}>
        SABO INHERITS!
      </SfxText>
      <Tag top={1585} delay={era} color={MANGA_SPOT}>THE FLAME LIVES ON</Tag>

      <Flash at={sabo} strength={0.4} color="#ffbe0b" />
      <Sfx at={sabo} src="whoosh" volume={0.55} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#190805" />
    <FruitPedestal x={540} y={1080} radius={260} />
    <MeraMeraFruitHD x={540} y={830} size={480} glow={1.2} />
    <Title top={430} delay={2}>ONE PIECE: DEVIL FRUITS</Title>
    <Tag top={1450} delay={4} color="#f5c538">MERA MERA NO MI • THE FLAME LIVES ON</Tag>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: FireFistRevealHook },
    { line: 1, component: FruitIntro },
    { line: 2, component: UserIntro },
    { line: 3, component: LogiaTransformationScene },
    { line: 4, component: HikenScene },
    { line: 5, component: EnteiScene },
    { line: 6, component: FireVsMagmaScene },
    { line: 7, component: LegacySaboScene },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'fire', line: 0, boost: 1.5 },
    { word: 'Flame-Flame', line: 1, boost: 1.45 },
    { word: 'Ace', line: 2, boost: 1.5 },
    { word: 'transform', line: 3, boost: 1.4 },
    { word: 'ships', line: 4, boost: 1.65 },
    { word: 'sun', line: 5, boost: 1.65 },
    { word: 'magma', line: 6, boost: 1.55 },
    { word: 'Sabo', line: 7, boost: 1.6 },
  ],
});
