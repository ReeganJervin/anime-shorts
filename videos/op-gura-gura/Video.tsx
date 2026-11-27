import React from 'react';
import {
  AbsoluteFill, ActionLines, Background, Burst, DevilFruitCard, Flash, FruitPedestal,
  GuraGuraFruit, ImpactStar, INK, IslandTilt, MANGA_SPOT, Murakumogiri, PAPER,
  QuakeAirCrack, QuakeBubble, Sfx, SfxText, SpeedLines, Tag, Title, TsunamiWave, Whitebeard,
  defineVideo, easeOutCubic, useCue, useCurrentFrame, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// ============================================================================
// ONE PIECE: DEVIL FRUITS EXPLAINED — EPISODE 01
// Subject: Gura Gura no Mi (Tremor-Tremor Fruit)
// Focus: The Devil Fruit itself — classification, mechanics, and wielder feats.
// ============================================================================

/** Scene 01 (Line 0): The World-Shaking Hook
 *  "What if you could shake the entire world with just your fists?" */
const Hook: React.FC = () => {
  const cue = useCue();
  const shake = cue.word('shake', 0);
  const world = cue.word('world', 0);
  const fists = cue.word('fists', 0);

  const crackProgress = useRamp(fists - 2, fists + 8, 0, 1, easeOutCubic);
  const shakeAmount = useShake(fists, 26, 14);

  return (
    <>
      <Background tint="#0d111a" dim={0.2} />
      <ActionLines angle={0} opacity={useRamp(world - 4, world + 6) * 0.55} />
      <AbsoluteFill style={{ transform: shakeAmount }}>
        {/* Wielder delivering the quake punch */}
        <Whitebeard x={540} y={1080} size={760} pose="punch" quakeFist coat bandana />
        {crackProgress > 0.01 && (
          <QuakeAirCrack cx={445} cy={1180} radius={500} progress={crackProgress} />
        )}
      </AbsoluteFill>
      <Tag top={440} delay={shake} color="#f5c538">DEVIL FRUITS EXPLAINED • EPISODE 01</Tag>
      <SfxText x={540} y={560} delay={fists} size={130} rotate={-3} color={MANGA_SPOT} outline={INK}>
        SHAKE THE WORLD!
      </SfxText>
      <Flash at={fists} strength={0.4} color="#6fe7ff" />
      <Sfx at={shake} src="whoosh" volume={0.5} />
      <Sfx at={fists} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 02 (Line 1): Introduce the Devil Fruit (HERO SHOWCASE)
 *  "In One Piece, this terrifying power comes from the Gura Gura no Mi — the Tremor-Tremor Fruit, a Paramecia-type Devil Fruit." */
const FruitIntro: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const piece = cue.word('Piece', 1);
  const power = cue.word('power', 1);
  const gura = cue.word('Gura', 1);
  const fruit = cue.word('Fruit', 1);
  const paramecia = cue.word('Paramecia-type', 1);

  const rot = Math.sin(frame / 12) * 6;
  const fruitScale = useRamp(piece, power + 6, 0.4, 1.12, easeOutCubic);
  const cardOpacity = useRamp(gura - 2, fruit + 4, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#09131e" dim={0.15} />
      <SpeedLines cx={540} cy={740} inner={360} opacity={useRamp(gura - 4, gura + 6) * 0.5} />

      {/* Floating Floating Pedestal beneath the Fruit */}
      <FruitPedestal x={540} y={1080} radius={290} />

      {/* Hero Devil Fruit Levitating Center Stage */}
      <GuraGuraFruit x={540} y={740} size={580 * fruitScale} glow={1} rotate={rot} levitate />

      {/* Floating Kanji Title above Fruit */}
      <SfxText x={540} y={380} delay={gura} size={120} rotate={-2} color={PAPER} outline={INK}>
        グラグラの実
      </SfxText>

      {/* Devil Fruit Series Comprehensive HUD Card */}
      <DevilFruitCard
        top={1320}
        episode="DEVIL FRUITS EXPLAINED • EPISODE 01"
        jpName="グラグラの実"
        enName="TREMOR-TREMOR FRUIT"
        type="PARAMECIA TYPE (超人系)"
        ability="SEISMIC VIBRATIONS & SHOCKWAVES"
        user="EDWARD NEWGATE (WHITEBEARD)"
        wielderTitle="FORMER USER"
        threat="POWER TO DESTROY THE WORLD"
        opacity={cardOpacity}
      />

      <Flash at={gura} strength={0.4} color="#6fe7ff" />
      <Sfx at={gura} src="whoosh" volume={0.5} />
      <Sfx at={fruit} src="boom" volume={0.6} />
    </>
  );
};

/** Scene 03 (Line 2): Introduce the User (Wielder Profile)
 *  "Its former user was Edward Newgate, better known as Whitebeard." */
const UserIntro: React.FC = () => {
  const cue = useCue();
  const edward = cue.word('Edward', 2);
  const newgate = cue.word('Newgate', 2);
  const whitebeard = cue.word('Whitebeard', 2);

  const wbScale = useRamp(edward - 4, newgate + 4, 0.8, 1, easeOutCubic);

  return (
    <>
      <Background tint="#141118" dim={0.2} />
      <ActionLines angle={0} opacity={useRamp(whitebeard - 4, whitebeard + 4) * 0.4} />

      {/* Whitebeard Character Portrait as Former Wielder */}
      <AbsoluteFill style={{ transform: useShake(whitebeard, 18, 10) }}>
        <Whitebeard x={540} y={1060} size={760} scale={wbScale} coat bandana />
      </AbsoluteFill>

      {/* Floating Fruit Icon in Upper Corner to anchor context */}
      <GuraGuraFruit x={870} y={400} size={220} glow={0.8} rotate={-10} levitate={false} />

      <Tag top={420} delay={edward} x={360} color="#f5c538">DEVIL FRUIT WIELDER PROFILE</Tag>
      <Tag top={1420} delay={edward}>FORMER WIELDER: EDWARD NEWGATE</Tag>
      <SfxText x={540} y={1550} delay={whitebeard} size={140} rotate={-3} color={MANGA_SPOT} outline={INK}>
        WHITEBEARD
      </SfxText>
      <Tag top={1680} delay={whitebeard + 4} color={PAPER}>HOW HE MASTERED THE TREMOR-TREMOR FRUIT</Tag>

      <Flash at={whitebeard} strength={0.4} color={MANGA_SPOT} />
      <Sfx at={edward} src="whoosh" volume={0.45} />
      <Sfx at={whitebeard} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 04 (Line 3): Vibrations and Shockwaves Mechanics
 *  "This fruit allows its user to create devastating vibrations and shockwaves." */
const VibrationsIntro: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const vibrations = cue.word('vibrations', 3);
  const shockwaves = cue.word('shockwaves', 3);

  const rot = Math.sin(frame / 6) * 10;
  const vibPulse = Math.sin(frame / 2) * 12;

  return (
    <>
      <Background tint="#0a1422" dim={0.15} />
      <SpeedLines cx={540} cy={860} inner={300} opacity={0.6} />

      {/* Fruit Center Stage Radiating Vibrations */}
      <AbsoluteFill style={{ transform: `translateX(${vibPulse}px)` }}>
        <GuraGuraFruit x={540} y={860} size={580} glow={1.2} rotate={rot} levitate />
      </AbsoluteFill>

      <Tag top={420} delay={vibrations} color="#f5c538">CORE DEVIL FRUIT MECHANIC</Tag>
      <SfxText x={540} y={530} delay={vibrations} size={125} rotate={-3} color={PAPER} outline={INK}>
        VIBRATIONS!
      </SfxText>
      <SfxText x={540} y={660} delay={shockwaves} size={135} rotate={3} color="#6fe7ff" outline={INK}>
        SHOCKWAVES!
      </SfxText>

      <Tag top={1480} delay={vibrations} color="#f5c538">SEISMIC FREQUENCY GENERATION</Tag>
      <Tag top={1580} delay={shockwaves} color={PAPER}>TRAVELS THROUGH AIR, WATER & EARTH</Tag>

      <Flash at={shockwaves} strength={0.45} color="#6fe7ff" />
      <Sfx at={vibrations} src="whoosh" volume={0.5} />
      <Sfx at={shockwaves} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 05 (Line 4): Demonstration 01 — Cracking the Air
 *  "Whitebeard could literally crack the air with his fists, releasing shockwaves powerful enough to cause massive destruction." */
const CrackAir: React.FC = () => {
  const cue = useCue();
  const crack = cue.word('crack', 4);
  const air = cue.word('air', 4);
  const fists = cue.word('fists', 4);
  const destruction = cue.word('destruction', 4);

  const crackProgress = useRamp(crack - 1, air + 8, 0, 1, easeOutCubic);
  const shakeAmount = useShake(crack, 32, 16);

  return (
    <>
      <Background tint="#0a101d" dim={0.25} />
      <ImpactStar x={445} y={1160} at={crack} size={1100} color="#6fe7ff" />
      <AbsoluteFill style={{ transform: shakeAmount }}>
        <Whitebeard x={540} y={1040} size={780} pose="punch" quakeFist coat bandana />
        {crackProgress > 0.01 && (
          <QuakeAirCrack cx={445} cy={1160} radius={540} progress={crackProgress} />
        )}
      </AbsoluteFill>

      <Tag top={420} delay={crack} color="#f5c538">FRUIT DEMONSTRATION #01</Tag>
      <SfxText x={540} y={530} delay={crack} size={135} rotate={-4} color={PAPER} outline={INK}>
        CRACK THE AIR!
      </SfxText>
      <Tag top={1460} delay={air} color="#6fe7ff">SHATTERS THE FABRIC OF SPACE</Tag>
      <Tag top={1560} delay={destruction} color={MANGA_SPOT}>MASSIVE DESTRUCTIVE RADIUS</Tag>

      <Flash at={crack} strength={0.55} color="#c8f0ff" />
      <Flash at={destruction} strength={0.4} color={MANGA_SPOT} />
      <Sfx at={crack} src="boom" volume={0.7} />
      <Sfx at={destruction} src="boom" volume={0.6} />
    </>
  );
};

/** Scene 06 (Line 5): Demonstration 02 — Seaquakes and Tsunamis
 *  "He could shake the ground, trigger enormous seaquakes, and create devastating tsunamis." */
const SeaquakesTsunamis: React.FC = () => {
  const cue = useCue();
  const ground = cue.word('ground', 5);
  const seaquakes = cue.word('seaquakes', 5);
  const tsunamis = cue.word('tsunamis', 5);

  const waveRise = useRamp(seaquakes - 2, tsunamis + 8, 0, 1, easeOutCubic);
  const shakeAmount = useShake(tsunamis, 28, 14);

  return (
    <>
      <Background tint="#0b1726" dim={0.15} />
      <ActionLines angle={90} opacity={useRamp(seaquakes, tsunamis) * 0.4} />
      <AbsoluteFill style={{ transform: shakeAmount }}>
        <TsunamiWave progress={waveRise} height={1100} />
        <Whitebeard x={540} y={1160} size={680} coat bandana />
      </AbsoluteFill>

      <Tag top={420} delay={ground} color="#f5c538">FRUIT DEMONSTRATION #02</Tag>
      <SfxText x={540} y={540} delay={seaquakes} size={120} rotate={-3} color="#6fe7ff" outline={INK}>
        SEAQUAKES!
      </SfxText>
      <SfxText x={540} y={670} delay={tsunamis} size={145} rotate={3} color={MANGA_SPOT} outline={INK}>
        TSUNAMIS!
      </SfxText>
      <Tag top={1560} delay={tsunamis} color={PAPER}>OCEAN-SPLITTING TECTONIC POWER</Tag>

      <Flash at={tsunamis} strength={0.45} color="#6fe7ff" />
      <Sfx at={seaquakes} src="whoosh" volume={0.55} />
      <Sfx at={tsunamis} src="boom" volume={0.7} />
    </>
  );
};

/** Scene 07 (Line 6): Demonstration 03 — Island Tilting
 *  "He could even tilt an entire island by manipulating the surrounding air." */
const IslandTilting: React.FC = () => {
  const cue = useCue();
  const tilt = cue.word('tilt', 6);
  const island = cue.word('island', 6);
  const air = cue.word('air', 6);

  const tiltAngle = useRamp(tilt - 2, island + 6, 0, 24, easeOutCubic);
  const shakeAmount = useShake(tilt, 26, 12);

  return (
    <>
      <Background tint="#101522" dim={0.2} />
      <AbsoluteFill style={{ transform: shakeAmount }}>
        <IslandTilt angle={tiltAngle} debris />
        <Whitebeard x={540} y={1060} size={700} pose="punch" quakeFist coat bandana />
      </AbsoluteFill>

      <Tag top={420} delay={tilt} color="#f5c538">FRUIT DEMONSTRATION #03</Tag>
      <SfxText x={540} y={540} delay={island} size={125} rotate={tiltAngle > 10 ? -12 : -3} color={PAPER} outline={INK}>
        TILTING THE ISLAND!
      </SfxText>
      <Tag top={1500} delay={air} color="#6fe7ff">GRABBING AND PULLING THE AIR</Tag>
      <Tag top={1600} delay={air + 4} color="#f5c538">DISPLACING ENTIRE TECTONIC PLATES</Tag>

      <Flash at={island} strength={0.4} color="#c8f0ff" />
      <Sfx at={tilt} src="whoosh" volume={0.5} />
      <Sfx at={island} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 08 (Line 7): Demonstration 04 — Weapon Enhancement
 *  "And his weapon, Murakumogiri, could be coated with concentrated quake power, making every strike even more destructive." */
const WeaponEnhancement: React.FC = () => {
  const cue = useCue();
  const mura = cue.word('Murakumogiri', 7);
  const quake = cue.word('quake', 7);
  const strike = cue.word('strike', 7);
  const destructive = cue.word('destructive', 7);

  const weaponScale = useRamp(mura - 4, quake + 4, 0.7, 1, easeOutCubic);
  const charged = useCurrentFrame() >= quake;

  return (
    <>
      <Background tint="#141018" dim={0.2} />
      <SpeedLines cx={540} cy={950} inner={300} opacity={useRamp(strike - 4, strike + 4) * 0.5} />
      <ImpactStar x={540} y={920} at={strike} size={1050} color={MANGA_SPOT} />
      <AbsoluteFill style={{ transform: useShake(strike, 26, 14) }}>
        <Murakumogiri x={460} y={980} size={940} angle={-30} quakeCharge={charged} scale={weaponScale} />
      </AbsoluteFill>

      <Tag top={420} delay={mura} color="#f5c538">FRUIT DEMONSTRATION #04</Tag>
      <SfxText x={540} y={530} delay={mura} size={120} rotate={-3} color={PAPER} outline={INK}>
        WEAPON COATING
      </SfxText>
      <Tag top={1480} delay={quake} color="#6fe7ff">CONCENTRATED QUAKE BUBBLE</Tag>
      <Tag top={1580} delay={strike} color={MANGA_SPOT}>DESTRUCTIVE SLASH IMPACT</Tag>

      <Flash at={strike} strength={0.5} color="#c8f0ff" />
      <Sfx at={mura} src="whoosh" volume={0.5} />
      <Sfx at={strike} src="boom" volume={0.7} />
    </>
  );
};

/** Scene 09 (Line 8): Cataclysmic Reputation
 *  "It's no wonder this fruit is feared as having the power to destroy the world." */
const DestroyWorld: React.FC = () => {
  const cue = useCue();
  const feared = cue.word('feared', 8);
  const power = cue.word('power', 8);
  const destroy = cue.word('destroy', 8);
  const world = cue.word('world', 8);

  const crackProgress = useRamp(destroy - 2, world + 6, 0, 1, easeOutCubic);
  const shakeAmount = useShake(destroy, 28, 14);

  return (
    <>
      <Background tint="#130e18" dim={0.25} />
      <ActionLines angle={0} opacity={useRamp(power - 2, destroy + 4) * 0.5} />

      {/* Hero Gura Gura no Mi at epicenter of world destruction */}
      <AbsoluteFill style={{ transform: shakeAmount }}>
        <GuraGuraFruit x={540} y={920} size={540} glow={1.3} levitate />
        {crackProgress > 0.01 && (
          <QuakeAirCrack cx={540} cy={920} radius={520} progress={crackProgress} />
        )}
      </AbsoluteFill>

      <Tag top={420} delay={feared} color={MANGA_SPOT}>THE FLEET ADMIRAL'S DECLARATION</Tag>
      <SfxText x={540} y={540} delay={destroy} size={110} rotate={-3} color={MANGA_SPOT} outline={INK}>
        POWER TO DESTROY
      </SfxText>
      <SfxText x={540} y={660} delay={world} size={145} rotate={2} color={PAPER} outline={INK}>
        THE WORLD!
      </SfxText>
      <Tag top={1560} delay={world} color="#f5c538">THE STRONGEST PARAMECIA IN ONE PIECE</Tag>

      <Flash at={destroy} strength={0.45} color={MANGA_SPOT} />
      <Sfx at={destroy} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 10 (Line 9): Audience Question & Hero Fruit Showcase
 *  "Would you dare to eat the Tremor-Tremor Fruit?" */
const OutroQuestion: React.FC = () => {
  const cue = useCue();
  const dare = cue.word('dare', 9);
  const eat = cue.word('eat', 9);
  const fruit = cue.word('Fruit', 9);

  return (
    <>
      <Background tint="#08101a" dim={0.2} />
      <SpeedLines cx={540} cy={820} inner={320} opacity={0.5} />

      {/* Floating Fruit on Floating Pedestal Centerpiece */}
      <FruitPedestal x={540} y={1160} radius={300} />
      <GuraGuraFruit x={540} y={820} size={560} glow={1.2} levitate />

      <Tag top={400} delay={dare} color="#f5c538">DEVIL FRUITS EXPLAINED • EPISODE 01</Tag>
      <SfxText x={540} y={520} delay={eat} size={115} rotate={-2} color={PAPER} outline={INK}>
        WOULD YOU EAT IT?
      </SfxText>

      {/* Interactive Question Card */}
      <div
        style={{
          position: 'absolute',
          top: 1380,
          left: 60,
          width: 960,
          background: 'rgba(14, 18, 28, 0.94)',
          border: '4px solid #6fe7ff',
          borderRadius: 22,
          padding: '22px 30px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          boxShadow: '0 0 30px rgba(111, 231, 255, 0.35)',
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 900, color: '#f5c538', letterSpacing: 2 }}>
          GURA GURA NO MI • TREMOR-TREMOR FRUIT
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, color: '#ffffff', marginTop: 8 }}>
          Drop your answer in the comments! 🌊
        </div>
        <div style={{ fontSize: 20, color: '#6fe7ff', fontWeight: 700, marginTop: 8 }}>
          Which Devil Fruit should we explore next?
        </div>
      </div>

      <Flash at={eat} strength={0.35} color="#6fe7ff" />
      <Sfx at={eat} src="whoosh" volume={0.5} />
      <Sfx at={fruit} src="boom" volume={0.55} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#080e18" />
    <FruitPedestal x={540} y={1050} radius={260} />
    <GuraGuraFruit x={540} y={820} size={480} glow={1} levitate />
    <Title top={380} delay={2}>ONE PIECE: DEVIL FRUITS</Title>
    <Tag top={1420} delay={4} color="#f5c538">SUBSCRIBE FOR EPISODE 02: HITO HITO NO MI (NIKA)</Tag>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: FruitIntro },
    { line: 2, component: UserIntro },
    { line: 3, component: VibrationsIntro },
    { line: 4, component: CrackAir },
    { line: 5, component: SeaquakesTsunamis },
    { line: 6, component: IslandTilting },
    { line: 7, component: WeaponEnhancement },
    { line: 8, component: DestroyWorld },
    { line: 9, component: OutroQuestion },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'fists', line: 0, boost: 1.4 },
    { word: 'Gura', line: 1, boost: 1.5 },
    { word: 'Fruit', line: 1, boost: 1.4 },
    { word: 'vibrations', line: 3, boost: 1.3 },
    { word: 'crack', line: 4, boost: 1.6 },
    { word: 'tsunamis', line: 5, boost: 1.5 },
    { word: 'island', line: 6, boost: 1.4 },
    { word: 'strike', line: 7, boost: 1.5 },
    { word: 'destroy', line: 8, boost: 1.6 },
  ],
});
