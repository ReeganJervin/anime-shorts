import React from 'react';
import {
  AbsoluteFill,
  ActionLines,
  Background,
  Blackbeard,
  DarknessVortex,
  DevilFruitCard,
  FireImpact,
  Flash,
  FruitPedestal,
  INK,
  ImpactStar,
  KurouzuPull,
  LiberationBlast,
  MANGA_SPOT,
  PAPER,
  Sfx,
  SfxText,
  SpeedLines,
  Tag,
  Title,
  YamiYamiFruit,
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
// ONE PIECE: DEVIL FRUITS EXPLAINED — EPISODE 03
// Subject: Yami Yami no Mi (Dark-Dark Fruit)
// Wielder: Marshall D. Teach (Blackbeard)
// ============================================================================

/** Scene 01 (Line 0): The Dangerous Logia
 *  "In One Piece, there's a Logia Devil Fruit that makes its user more vulnerable to attacks,
 *   but gives him the power to cancel other Devil Fruits!" */
const DangerousLogia: React.FC = () => {
  const cue = useCue();
  const logia = cue.word('Logia', 0);
  const vulnerable = cue.word('vulnerable', 0);
  const cancel = cue.word('cancel', 0);

  const pulseScale = useRamp(logia - 2, cancel + 4, 0.85, 1.05, easeOutCubic);
  const vortexProgress = useRamp(logia, vulnerable + 8, 0.25, 1, easeOutCubic);

  return (
    <>
      <Background tint="#12081c" dim={0.25} />
      <ActionLines angle={0} opacity={useRamp(cancel - 4, cancel + 6) * 0.45} />
      <DarknessVortex cx={540} cy={1260} radius={460} progress={vortexProgress} />

      <AbsoluteFill style={{ transform: useShake(cancel, 18, 10) }}>
        <Blackbeard
          x={540}
          y={1040}
          size={780}
          scale={pulseScale}
          expression="grin"
          darknessHand
        />
      </AbsoluteFill>

      <Tag top={420} delay={logia} color="#f5c538">DEVIL FRUITS EXPLAINED • EPISODE 03</Tag>
      <SfxText x={540} y={540} delay={vulnerable} size={96} rotate={-2} color={PAPER} outline={INK}>
        A LOGIA THAT CAN&apos;T DODGE?
      </SfxText>
      <Tag top={1600} delay={cancel} color={MANGA_SPOT}>CANCELS OTHER DEVIL FRUITS</Tag>

      <Flash at={cancel} strength={0.4} color="#9b5de5" />
      <Sfx at={logia} src="whoosh" volume={0.5} />
      <Sfx at={cancel} src="boom" volume={0.6} />
    </>
  );
};

/** Scene 02 (Line 1): Fruit Introduction & Wielder Reveal
 *  "This is the Yami Yami no Mi — the Dark-Dark Fruit, eaten by Marshall D. Teach, better known as Blackbeard!" */
const FruitIntro: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const yami = cue.word('Yami', 1);
  const darkDark = cue.word('Dark-Dark', 1);
  const marshall = cue.word('Marshall', 1);
  const blackbeard = cue.word('Blackbeard', 1);

  const rot = Math.sin(frame / 12) * 5;
  const fruitScale = useRamp(yami - 4, darkDark + 6, 0.65, 1.08, easeOutCubic);
  const cardOpacity = useRamp(yami, darkDark + 4, 0, 1, easeOutCubic);
  const bbScale = useRamp(marshall - 2, blackbeard + 4, 0.85, 1, easeOutCubic);

  return (
    <>
      <Background tint="#0d0616" dim={0.2} />
      <SpeedLines cx={540} cy={720} inner={340} opacity={useRamp(darkDark - 4, darkDark + 6) * 0.45} />

      <FruitPedestal x={320} y={980} radius={220} />
      <YamiYamiFruit x={320} y={710} size={440 * fruitScale} glow={1.15} rotate={rot} levitate />

      <Blackbeard x={740} y={840} size={560} scale={bbScale} expression="grin" />

      <SfxText x={540} y={390} delay={yami} size={115} rotate={-2} color={PAPER} outline={INK}>
        ヤミヤミの実
      </SfxText>

      <DevilFruitCard
        top={1300}
        episode="DEVIL FRUITS EXPLAINED • EPISODE 03"
        jpName="ヤミヤミの実"
        enName="DARK-DARK FRUIT"
        type="LOGIA TYPE (自然系)"
        ability="DARKNESS, GRAVITY & NULLIFICATION"
        user="MARSHALL D. TEACH (BLACKBEARD)"
        wielderTitle="CURRENT USER"
        threat="CANCELS DEVIL FRUIT POWERS"
        glowColor="#9b5de5"
        opacity={cardOpacity}
      />

      <Flash at={blackbeard} strength={0.4} color="#9b5de5" />
      <Sfx at={yami} src="whoosh" volume={0.5} />
      <Sfx at={blackbeard} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 03 (Line 2): Gravity & Absorption
 *  "It allows him to create and control darkness, and this darkness acts like gravity, pulling everything toward it!" */
const GravityAbsorption: React.FC = () => {
  const cue = useCue();
  const darkness = cue.word('darkness', 2);
  const gravity = cue.word('gravity', 2);
  const pulling = cue.word('pulling', 2);

  const vortexProgress = useRamp(darkness - 2, pulling + 8, 0.35, 1, easeOutCubic);
  const zoom = useRamp(gravity - 2, pulling + 8, 1, 1.08, easeOutCubic);

  return (
    <>
      <Background tint="#10061a" dim={0.25} />
      <SpeedLines cx={540} cy={1040} inner={240} opacity={0.45} />

      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <DarknessVortex cx={540} cy={1120} radius={520} progress={vortexProgress} />
        <Blackbeard x={540} y={820} size={560} expression="serious" darknessHand />
      </AbsoluteFill>

      <Tag top={410} delay={darkness} color="#c77dff">DARKNESS &amp; ATTRACTION</Tag>
      <SfxText x={540} y={530} delay={gravity} size={130} rotate={-3} color={PAPER} outline={INK}>
        GRAVITY VORTEX
      </SfxText>
      <Tag top={1600} delay={pulling} color="#f5c538">DRAWS EVERYTHING INWARD</Tag>

      <Flash at={gravity} strength={0.35} color="#9b5de5" />
      <Sfx at={gravity} src="whoosh" volume={0.55} />
    </>
  );
};

/** Scene 04a (Line 3): Black Hole
 *  "With Black Hole, Blackbeard can swallow objects and even an entire area into darkness!" */
const BlackHoleScene: React.FC = () => {
  const cue = useCue();
  const black = cue.word('Black', 3);
  const hole = cue.word('Hole', 3);
  const swallow = cue.word('swallow', 3);
  const darkness = cue.word('darkness', 3);

  const poolProgress = useRamp(black - 2, darkness + 6, 0.3, 1, easeOutCubic);

  return (
    <>
      <Background tint="#090410" dim={0.3} />
      <AbsoluteFill style={{ transform: useShake(hole, 22, 10) }}>
        <DarknessVortex cx={540} cy={1200} radius={580} progress={poolProgress} />
        <Blackbeard x={540} y={820} size={560} expression="grin" darknessHand />
      </AbsoluteFill>

      <Tag top={400} delay={black} color="#c77dff">SIGNATURE TECHNIQUE #01</Tag>
      <SfxText x={540} y={520} delay={hole} size={135} rotate={-3} color={MANGA_SPOT} outline={INK}>
        BLACK HOLE!
      </SfxText>
      <Tag top={1590} delay={swallow} color={PAPER}>ブラック・ホール • SWALLOWS &amp; CRUSHES</Tag>

      <Flash at={hole} strength={0.45} color="#9b5de5" />
      <Sfx at={hole} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 04b (Line 4): Liberation
 *  "Then, with Liberation, he releases the crushed debris in a devastating blast!" */
const LiberationScene: React.FC = () => {
  const cue = useCue();
  const liberation = cue.word('Liberation', 4);
  const releases = cue.word('releases', 4);
  const blast = cue.word('blast', 4);

  const blastProgress = useRamp(liberation - 2, blast + 8, 0.1, 1, easeOutCubic);

  return (
    <>
      <Background tint="#160922" dim={0.2} />
      <ActionLines angle={0} opacity={useRamp(releases - 2, blast + 4) * 0.55} />
      <ImpactStar x={540} y={960} at={blast} size={1050} color={MANGA_SPOT} />

      <AbsoluteFill style={{ transform: useShake(blast, 28, 14) }}>
        <DarknessVortex cx={540} cy={1260} radius={440} progress={0.85} />
        <Blackbeard x={540} y={890} size={600} expression="grin" darknessHand />
        <LiberationBlast cx={540} cy={1040} progress={blastProgress} />
      </AbsoluteFill>

      <Tag top={400} delay={liberation} color="#f5c538">SIGNATURE TECHNIQUE #02</Tag>
      <SfxText x={540} y={520} delay={liberation} size={135} rotate={2} color={PAPER} outline={INK}>
        LIBERATION!
      </SfxText>
      <Tag top={1600} delay={blast} color={MANGA_SPOT}>解放 • EXPELS CRUSHED DEBRIS</Tag>

      <Flash at={blast} strength={0.5} color="#c77dff" />
      <Sfx at={liberation} src="whoosh" volume={0.5} />
      <Sfx at={blast} src="boom" volume={0.7} />
    </>
  );
};

/** Scene 05a (Line 5): Kurouzu
 *  "And with Kurouzu, he pulls an enemy straight toward him." */
const KurouzuScene: React.FC = () => {
  const cue = useCue();
  const kurouzu = cue.word('Kurouzu', 5);
  const pulls = cue.word('pulls', 5);

  const pullProgress = useRamp(kurouzu - 2, pulls + 10, 0.05, 0.9, easeOutCubic);

  return (
    <>
      <Background tint="#10071c" dim={0.25} />
      <SpeedLines cx={720} cy={950} inner={200} opacity={0.45} />

      <Blackbeard x={760} y={960} size={680} pose="kurouzu" expression="grin" darknessHand flip />
      <KurouzuPull pull={pullProgress} nullified={0} />

      <Tag top={400} delay={kurouzu} color="#c77dff">SIGNATURE TECHNIQUE #03</Tag>
      <SfxText x={540} y={520} delay={kurouzu} size={140} rotate={-3} color={PAPER} outline={INK}>
        KUROUZU!
      </SfxText>
      <Tag top={1600} delay={pulls} color="#f5c538">闇水 • GRAVITATIONAL PULL</Tag>

      <Flash at={kurouzu} strength={0.35} color="#9b5de5" />
      <Sfx at={pulls} src="whoosh" volume={0.6} />
    </>
  );
};

/** Scene 05b (Line 6): Devil Fruit Power Nullification
 *  "When Blackbeard touches another Devil Fruit user, he can nullify their powers —
 *   even Logia users lose their intangibility!" */
const NullificationScene: React.FC = () => {
  const cue = useCue();
  const touches = cue.word('touches', 6);
  const nullify = cue.word('nullify', 6);
  const logia = cue.word('Logia', 6);

  const cancelProgress = useRamp(touches, nullify + 6, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#14081e" dim={0.25} />
      <ActionLines angle={0} opacity={useRamp(nullify - 4, nullify + 6) * 0.45} />

      <AbsoluteFill style={{ transform: useShake(nullify, 20, 10) }}>
        <Blackbeard x={760} y={960} size={680} pose="kurouzu" expression="grin" darknessHand flip />
        <KurouzuPull pull={1} nullified={cancelProgress} />
      </AbsoluteFill>

      <Tag top={400} delay={touches} color="#f5c538">DIRECT CONTACT REQUIRED</Tag>
      <SfxText x={540} y={530} delay={nullify} size={115} rotate={-2} color={MANGA_SPOT} outline={INK}>
        POWER NULLIFIED!
      </SfxText>
      <Tag top={1590} delay={logia} color="#c77dff">LOGIA INTANGIBILITY DISABLED</Tag>

      <Flash at={nullify} strength={0.5} color={MANGA_SPOT} />
      <Sfx at={nullify} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 06 (Line 7): The Drawback
 *  "However, this fruit has a drawback: Blackbeard cannot dodge attacks like a normal Logia,
 *   and the pain he feels is even worse!" */
const DrawbackScene: React.FC = () => {
  const cue = useCue();
  const drawback = cue.word('drawback', 7);
  const dodge = cue.word('dodge', 7);
  const pain = cue.word('pain', 7);
  const worse = cue.word('worse', 7);

  const fireProgress = useRamp(dodge - 2, pain + 6, 0.1, 1, easeOutCubic);

  return (
    <>
      <Background tint="#1e0a0a" dim={0.25} />
      <ImpactStar x={540} y={950} at={pain} size={960} color={MANGA_SPOT} />

      <AbsoluteFill style={{ transform: useShake(pain, 26, 14) }}>
        <Blackbeard x={540} y={1020} size={760} expression="pain" />
        <FireImpact x={470} y={940} progress={fireProgress} />
      </AbsoluteFill>

      <Tag top={400} delay={drawback} color={MANGA_SPOT}>FATAL LOGIA WEAKNESS</Tag>
      <SfxText x={540} y={530} delay={pain} size={115} rotate={3} color={MANGA_SPOT} outline={INK}>
        AMPLIFIED PAIN!
      </SfxText>
      <Tag top={1600} delay={worse} color={PAPER}>NO LOGIA INTANGIBILITY</Tag>

      <Flash at={pain} strength={0.5} color="#ff8a1e" />
      <Sfx at={pain} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 07 (Line 8): Final Impact
 *  "The power to devour darkness, at the cost of feeling every hit!" */
const FinalImpact: React.FC = () => {
  const cue = useCue();
  const devour = cue.word('devour', 8);
  const darkness = cue.word('darkness', 8);
  const hit = cue.word('hit', 8);

  return (
    <>
      <Background tint="#0b0514" dim={0.25} />
      <DarknessVortex cx={540} cy={1260} radius={500} progress={1} />
      <AbsoluteFill style={{ transform: useShake(hit, 20, 10) }}>
        <Blackbeard x={540} y={1020} size={780} expression="grin" darknessHand />
      </AbsoluteFill>

      <Tag top={400} delay={devour} color="#c77dff">ONE PIECE • YAMI YAMI NO MI</Tag>
      <SfxText x={540} y={530} delay={darkness} size={110} rotate={-2} color={PAPER} outline={INK}>
        DEVOUR DARKNESS
      </SfxText>
      <Tag top={1600} delay={hit} color={MANGA_SPOT}>AT THE COST OF EVERY HIT</Tag>

      <Flash at={hit} strength={0.4} color="#9b5de5" />
      <Sfx at={hit} src="boom" volume={0.6} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#0b0514" />
    <FruitPedestal x={540} y={1060} radius={260} />
    <YamiYamiFruit x={540} y={810} size={480} glow={1.1} levitate />
    <Title top={380} delay={2}>ONE PIECE: DEVIL FRUITS</Title>
    <Tag top={1430} delay={4} color="#f5c538">YAMI YAMI NO MI • DARK-DARK FRUIT</Tag>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: DangerousLogia },
    { line: 1, component: FruitIntro },
    { line: 2, component: GravityAbsorption },
    { line: 3, component: BlackHoleScene },
    { line: 4, component: LiberationScene },
    { line: 5, component: KurouzuScene },
    { line: 6, component: NullificationScene },
    { line: 7, component: DrawbackScene },
    { line: 8, component: FinalImpact },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'cancel', line: 0, boost: 1.45 },
    { word: 'Blackbeard', line: 1, boost: 1.5 },
    { word: 'gravity', line: 2, boost: 1.4 },
    { word: 'Hole', line: 3, boost: 1.55 },
    { word: 'blast', line: 4, boost: 1.65 },
    { word: 'nullify', line: 6, boost: 1.55 },
    { word: 'drawback', line: 7, boost: 1.15 },
    { word: 'pain', line: 7, boost: 1.5 },
    { word: 'hit', line: 8, boost: 1.6 },
  ],
});
