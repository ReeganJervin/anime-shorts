import React from 'react';
import {
  AbsoluteFill,
  ActionLines,
  Background,
  DaiFunkaFist,
  DevilFruitCard,
  Flash,
  FruitPedestal,
  HakiClash,
  INK,
  ImpactStar,
  MANGA_SPOT,
  MagmaCracks,
  MagmaEffectsShowcase,
  MaguMaguFruit,
  MeigoClaw,
  MeraMeraFruit,
  PAPER,
  PunkHazardSplit,
  RyuseiKazanMeteors,
  Sakazuki,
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
  type Timing,
} from '../../src/kit';
import { withPresenterAvatar } from '../../src/scenes/anime-explainer/avatar/withPresenterAvatar';
import config from './config.json';
import timing from './timing.json';

// ============================================================================
// ONE PIECE: DEVIL FRUITS EXPLAINED — EPISODE 05
// Subject: Magu Magu no Mi (Magma-Magma Fruit)
// Wielder: Fleet Admiral Sakazuki (Formerly Admiral Akainu)
// ============================================================================

/** Scene 01 (Line 0): Magma Reveal Hook
 *  "This Devil Fruit turns its user into molten magma — one of the most devastating offensive powers in the One Piece world!" */
const MagmaRevealHook: React.FC = () => {
  const cue = useCue();
  const turns = cue.word('turns', 0);
  const molten = cue.word('molten', 0);
  const magma = cue.word('magma', 0);
  const devastating = cue.word('devastating', 0);

  const crackProgress = useRamp(turns - 2, magma + 6, 0.2, 1, easeOutCubic);

  return (
    <>
      <Background tint="#1b0908" dim={0.28} />
      <ActionLines angle={0} opacity={useRamp(magma - 4, devastating + 4) * 0.45} />
      <MagmaCracks progress={crackProgress} />

      <AbsoluteFill style={{ transform: useShake(magma, 20, 10) }}>
        <Sakazuki x={540} y={1040} size={760} magmaArm />
      </AbsoluteFill>

      <Tag top={400} delay={turns} color="#f5c538">DEVIL FRUITS EXPLAINED • EPISODE 05</Tag>
      <SfxText x={540} y={530} delay={molten} size={115} rotate={-2} color={MANGA_SPOT} outline={INK}>
        MOLTEN MAGMA!
      </SfxText>
      <Tag top={1600} delay={devastating} color={PAPER}>DEVASTATING OFFENSIVE POWER</Tag>

      <Flash at={magma} strength={0.4} color="#ff6a00" />
      <Sfx at={magma} src="boom" volume={0.6} />
    </>
  );
};

/** Scene 02a (Line 1): Fruit Introduction
 *  "The Magu Magu no Mi, also known as the Magma-Magma Fruit, is a Logia-type Devil Fruit." */
const FruitIntro: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const magu = cue.word('Magu', 1);
  const magmaMagma = cue.word('Magma-Magma', 1);
  const logia = cue.word('Logia-type', 1);

  const rot = Math.sin(frame / 12) * 5;
  const fruitScale = useRamp(magu - 4, magmaMagma + 6, 0.65, 1.1, easeOutCubic);
  const cardOpacity = useRamp(magu, logia + 4, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#180807" dim={0.22} />
      <SpeedLines cx={540} cy={740} inner={340} opacity={useRamp(magmaMagma - 4, magmaMagma + 6) * 0.45} />

      <FruitPedestal x={540} y={1060} radius={270} />
      <MaguMaguFruit x={540} y={740} size={520 * fruitScale} glow={1.15} rotate={rot} levitate />

      <SfxText x={540} y={390} delay={magu} size={115} rotate={-2} color={PAPER} outline={INK}>
        マグマグの実
      </SfxText>

      <DevilFruitCard
        top={1310}
        episode="DEVIL FRUITS EXPLAINED • EPISODE 05"
        jpName="マグマグの実"
        enName="MAGMA-MAGMA FRUIT"
        type="LOGIA TYPE (自然系)"
        ability="CREATE, CONTROL & BECOME MAGMA"
        user="FLEET ADMIRAL SAKAZUKI"
        wielderTitle="CURRENT USER"
        threat="HIGHEST OFFENSIVE POWER"
        glowColor="#ff6a00"
        opacity={cardOpacity}
      />

      <Flash at={magmaMagma} strength={0.35} color="#ff6a00" />
      <Sfx at={magu} src="whoosh" volume={0.5} />
    </>
  );
};

/** Scene 02b (Line 2): Fleet Admiral Sakazuki
 *  "Its user is Fleet Admiral Sakazuki, formerly known as Admiral Akainu." */
const UserIntro: React.FC = () => {
  const cue = useCue();
  const fleet = cue.word('Fleet', 2);
  const sakazuki = cue.word('Sakazuki', 2);
  const akainu = cue.word('Akainu', 2);

  const scale = useRamp(fleet - 2, sakazuki + 4, 0.85, 1, easeOutCubic);

  return (
    <>
      <Background tint="#1c0a09" dim={0.22} />
      <ActionLines angle={0} opacity={useRamp(sakazuki - 4, akainu + 4) * 0.4} />

      <AbsoluteFill style={{ transform: useShake(sakazuki, 16, 8) }}>
        <Sakazuki x={540} y={1040} size={780} scale={scale} magmaArm />
      </AbsoluteFill>

      <Tag top={400} delay={fleet} color="#f5c538">FORMERLY ADMIRAL AKAINU</Tag>
      <SfxText x={540} y={530} delay={sakazuki} size={105} rotate={-2} color={PAPER} outline={INK}>
        FLEET ADMIRAL SAKAZUKI
      </SfxText>
      <Tag top={1600} delay={akainu} color={MANGA_SPOT}>COMMANDER OF THE MARINES</Tag>

      <Flash at={sakazuki} strength={0.35} color="#ff6a00" />
      <Sfx at={sakazuki} src="boom" volume={0.55} />
    </>
  );
};

/** Scene 03a (Line 3): Core Power & Extreme Heat
 *  "He can create, control, and transform into magma — its extreme heat can melt metal, boil seawater, and vaporize ice!" */
const ExtremeHeatScene: React.FC = () => {
  const cue = useCue();
  const create = cue.word('create', 3);
  const transform = cue.word('transform', 3);
  const melt = cue.word('melt', 3);
  const vaporize = cue.word('vaporize', 3);

  const showProgress = useRamp(melt - 2, vaporize + 6, 0.2, 1, easeOutCubic);

  return (
    <>
      <Background tint="#190807" dim={0.25} />
      <Sakazuki x={540} y={760} size={460} magmaArm />
      <MagmaEffectsShowcase progress={showProgress} />

      <Tag top={400} delay={create} color="#ff6a00">LOGIA TRANSFORMATION</Tag>
      <SfxText x={540} y={525} delay={transform} size={115} rotate={-2} color={PAPER} outline={INK}>
        EXTREME HEAT!
      </SfxText>
      <Tag top={1600} delay={vaporize} color="#f5c538">MELTS METAL • BOILS SEA • VAPORIZES ICE</Tag>

      <Sfx at={melt} src="whoosh" volume={0.5} />
    </>
  );
};

/** Scene 03b (Line 4): Elemental Advantage over Mera Mera no Mi
 *  "And its magma has an elemental advantage over the Mera Mera no Mi — the Flame-Flame Fruit!" */
const ElementalAdvantageScene: React.FC = () => {
  const cue = useCue();
  const elemental = cue.word('elemental', 4);
  const advantage = cue.word('advantage', 4);
  const mera = cue.word('Mera', 4);
  const flame = cue.word('Flame-Flame', 4);

  return (
    <>
      <Background tint="#1a0907" dim={0.25} />
      <SpeedLines cx={540} cy={960} inner={260} opacity={0.45} />

      <MaguMaguFruit x={340} y={950} size={440} glow={1.25} levitate />
      <MeraMeraFruit x={760} y={980} size={320} glow={0.7} />

      <Tag top={400} delay={elemental} color="#f5c538">ELEMENTAL SUPERIORITY</Tag>
      <SfxText x={540} y={530} delay={advantage} size={115} rotate={-2} color={MANGA_SPOT} outline={INK}>
        MAGMA &gt; FIRE
      </SfxText>
      <Tag top={1600} delay={flame} color={PAPER}>ADVANTAGE OVER MERA MERA NO MI</Tag>

      <Flash at={mera} strength={0.35} color="#ff6a00" />
      <Sfx at={advantage} src="whoosh" volume={0.55} />
    </>
  );
};

/** Scene 04 (Line 5): Dai Funka
 *  "With Dai Funka, Sakazuki launches a gigantic magma fist!" */
const DaiFunkaScene: React.FC = () => {
  const cue = useCue();
  const dai = cue.word('Dai', 5);
  const funka = cue.word('Funka', 5);
  const gigantic = cue.word('gigantic', 5);
  const fist = cue.word('fist', 5);

  const fistProgress = useRamp(gigantic - 2, fist + 6, 0.2, 1, easeOutCubic);

  return (
    <>
      <Background tint="#1e0906" dim={0.22} />
      <ActionLines angle={0} opacity={useRamp(gigantic - 2, fist + 4) * 0.55} />
      <ImpactStar x={540} y={960} at={fist} size={1050} color={MANGA_SPOT} />

      <AbsoluteFill style={{ transform: useShake(fist, 28, 14) }}>
        <DaiFunkaFist progress={fistProgress} />
      </AbsoluteFill>

      <Tag top={400} delay={dai} color="#f5c538">SIGNATURE TECHNIQUE #01</Tag>
      <SfxText x={540} y={525} delay={funka} size={140} rotate={-3} color={MANGA_SPOT} outline={INK}>
        DAI FUNKA!
      </SfxText>
      <Tag top={1600} delay={fist} color={PAPER}>GREAT ERUPTION • GIGANTIC MAGMA FIST</Tag>

      <Flash at={fist} strength={0.5} color="#ff6a00" />
      <Sfx at={dai} src="whoosh" volume={0.55} />
      <Sfx at={fist} src="boom" volume={0.7} />
    </>
  );
};

/** Scene 05 (Line 6): Ryusei Kazan
 *  "With Ryusei Kazan, he rains down multiple magma fists like volcanic meteors!" */
const RyuseiKazanScene: React.FC = () => {
  const cue = useCue();
  const ryusei = cue.word('Ryusei', 6);
  const kazan = cue.word('Kazan', 6);
  const rains = cue.word('rains', 6);
  const meteors = cue.word('meteors', 6);

  const rainProgress = useRamp(rains - 2, meteors + 8, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#1c0806" dim={0.24} />
      <AbsoluteFill style={{ transform: useShake(meteors, 22, 12) }}>
        <RyuseiKazanMeteors progress={rainProgress} />
      </AbsoluteFill>

      <Tag top={400} delay={ryusei} color="#f5c538">SIGNATURE TECHNIQUE #02</Tag>
      <SfxText x={540} y={525} delay={kazan} size={120} rotate={-2} color={PAPER} outline={INK}>
        RYUSEI KAZAN!
      </SfxText>
      <Tag top={1600} delay={meteors} color={MANGA_SPOT}>VOLCANIC METEOR BARRAGE</Tag>

      <Flash at={meteors} strength={0.45} color="#ff6a00" />
      <Sfx at={rains} src="whoosh" volume={0.55} />
      <Sfx at={meteors} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 06 (Line 7): Meigo
 *  "And Meigo delivers a devastating close-range magma strike!" */
const MeigoScene: React.FC = () => {
  const cue = useCue();
  const meigo = cue.word('Meigo', 7);
  const devastating = cue.word('devastating', 7);
  const strike = cue.word('strike', 7);

  const clawProgress = useRamp(meigo - 2, strike + 6, 0.1, 1, easeOutCubic);

  return (
    <>
      <Background tint="#200706" dim={0.22} />
      <SpeedLines cx={540} cy={960} inner={240} opacity={0.55} />
      <ImpactStar x={540} y={960} at={strike} size={980} color={MANGA_SPOT} />

      <AbsoluteFill style={{ transform: useShake(strike, 26, 14) }}>
        <MeigoClaw progress={clawProgress} />
      </AbsoluteFill>

      <Tag top={400} delay={meigo} color="#f5c538">SIGNATURE TECHNIQUE #03</Tag>
      <SfxText x={540} y={525} delay={meigo} size={145} rotate={-3} color={MANGA_SPOT} outline={INK}>
        MEIGO!
      </SfxText>
      <Tag top={1600} delay={devastating} color={PAPER}>CLOSE-RANGE MAGMA CLAW THRUST</Tag>

      <Flash at={strike} strength={0.5} color="#ff6a00" />
      <Sfx at={strike} src="boom" volume={0.7} />
    </>
  );
};

/** Scene 07 (Line 8): Punk Hazard
 *  "After his ten-day battle against Kuzan, half of Punk Hazard became a volcanic wasteland, permanently transformed by their powers." */
const PunkHazardScene: React.FC = () => {
  const cue = useCue();
  const tenDay = cue.word('ten-day', 8);
  const kuzan = cue.word('Kuzan', 8);
  const punk = cue.word('Punk', 8);
  const hazard = cue.word('Hazard', 8);

  const splitProgress = useRamp(tenDay - 2, hazard + 4, 0.3, 1, easeOutCubic);

  return (
    <>
      <Background tint="#120d16" dim={0.24} />
      <PunkHazardSplit progress={splitProgress} />

      <Tag top={400} delay={tenDay} color="#f5c538">10-DAY BATTLE VS KUZAN</Tag>
      <SfxText x={540} y={525} delay={punk} size={130} rotate={-2} color={PAPER} outline={INK}>
        PUNK HAZARD!
      </SfxText>
      <Tag top={1600} delay={kuzan} color="#6fe7ff">HALF VOLCANIC MAGMA • HALF FROZEN ICE</Tag>

      <Flash at={punk} strength={0.35} color="#ff6a00" />
      <Sfx at={punk} src="boom" volume={0.55} />
    </>
  );
};

/** Scene 08a (Line 9): Haki & Standard Weaknesses
 *  "But even a Logia can be hit by Haki, and Devil Fruit users still have their standard weaknesses." */
const WeaknessesScene: React.FC = () => {
  const cue = useCue();
  const logia = cue.word('Logia', 9);
  const haki = cue.word('Haki', 9);
  const weaknesses = cue.word('weaknesses', 9);

  const clashProgress = useRamp(logia - 2, haki + 6, 0.1, 1, easeOutCubic);

  return (
    <>
      <Background tint="#140b18" dim={0.25} />
      <AbsoluteFill style={{ transform: useShake(haki, 18, 10) }}>
        <HakiClash progress={clashProgress} />
      </AbsoluteFill>

      <Tag top={400} delay={logia} color="#c77dff">ARMAMENT HAKI BYPASSES LOGIA</Tag>
      <SfxText x={540} y={525} delay={haki} size={130} rotate={-2} color={PAPER} outline={INK}>
        HAKI COUNTER!
      </SfxText>
      <Tag top={1600} delay={weaknesses} color="#6fe7ff">SEAWATER &amp; KAIROSEKI WEAKNESSES</Tag>

      <Flash at={haki} strength={0.4} color="#9b5de5" />
      <Sfx at={haki} src="boom" volume={0.6} />
    </>
  );
};

/** Scene 08b (Line 10): Final Impact
 *  "The Magu Magu no Mi — magma's destructive power at its absolute extreme!" */
const FinalImpact: React.FC = () => {
  const cue = useCue();
  const magu = cue.word('Magu', 10);
  const destructive = cue.word('destructive', 10);
  const extreme = cue.word('extreme', 10);

  return (
    <>
      <Background tint="#1a0806" dim={0.22} />
      <MagmaCracks progress={1} />
      <Sakazuki x={540} y={1040} size={760} magmaArm />

      <Tag top={400} delay={magu} color="#f5c538">ONE PIECE • MAGU MAGU NO MI</Tag>
      <SfxText x={540} y={530} delay={destructive} size={110} rotate={-2} color={MANGA_SPOT} outline={INK}>
        MAGMA-MAGMA FRUIT!
      </SfxText>
      <Tag top={1600} delay={extreme} color={PAPER}>DESTRUCTIVE POWER AT ITS EXTREME</Tag>

      <Flash at={extreme} strength={0.45} color="#ff6a00" />
      <Sfx at={extreme} src="boom" volume={0.65} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#1a0806" />
    <FruitPedestal x={540} y={1060} radius={260} />
    <MaguMaguFruit x={540} y={810} size={480} glow={1.15} levitate />
    <Title top={380} delay={2}>ONE PIECE: DEVIL FRUITS</Title>
    <Tag top={1430} delay={4} color="#f5c538">MAGU MAGU NO MI • MAGMA-MAGMA FRUIT</Tag>
  </>
);

const baseVideo = defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing: timing as Timing,
  scenes: [
    { line: 0, component: MagmaRevealHook },
    { line: 1, component: FruitIntro },
    { line: 2, component: UserIntro },
    { line: 3, component: ExtremeHeatScene },
    { line: 4, component: ElementalAdvantageScene },
    { line: 5, component: DaiFunkaScene },
    { line: 6, component: RyuseiKazanScene },
    { line: 7, component: MeigoScene },
    { line: 8, component: PunkHazardScene },
    { line: 9, component: WeaknessesScene },
    { line: 10, component: FinalImpact },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'magma', line: 0, boost: 1.5 },
    { word: 'Magma-Magma', line: 1, boost: 1.45 },
    { word: 'Sakazuki', line: 2, boost: 1.5 },
    { word: 'transform', line: 3, boost: 1.4 },
    { word: 'advantage', line: 4, boost: 1.45 },
    { word: 'fist', line: 5, boost: 1.65 },
    { word: 'meteors', line: 6, boost: 1.6 },
    { word: 'strike', line: 7, boost: 1.65 },
    { word: 'Hazard', line: 8, boost: 1.45 },
    { word: 'Haki', line: 9, boost: 1.45 },
    { word: 'extreme', line: 10, boost: 1.65 },
  ],
});

export default withPresenterAvatar(baseVideo, {
  config,
  timing: timing as Timing,
  expressions: {
    0: 'excited',
    4: 'surprised',
    5: 'excited',
    6: 'excited',
    7: 'excited',
    9: 'surprised',
    10: 'excited',
  },
});
