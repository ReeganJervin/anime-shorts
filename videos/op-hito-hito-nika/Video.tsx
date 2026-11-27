import React from 'react';
import {
  AbsoluteFill, ActionLines, Background, Burst, ConquerorBolts, DevilFruitCard, Flash,
  FruitPedestal, GearSteam, GomuGomuFruit, ImpactStar, INK, Luffy, MANGA_SPOT, PAPER,
  QuakeAirCrack, Sfx, SfxText, SpeedLines, Tag, Title,
  defineVideo, easeOutCubic, useCue, useCurrentFrame, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// ============================================================================
// ONE PIECE: DEVIL FRUITS EXPLAINED — EPISODE 02
// Subject: Hito Hito no Mi, Model: Nika (Human-Human Fruit, Model: Nika)
// Focus: True identity, Mythical Zoan classification, and Gear Five awakening.
// ============================================================================

/** Scene 01 (Line 0): The Hook
 *  "What if the most ridiculous power in One Piece was actually one of the most legendary?" */
const Hook: React.FC = () => {
  const cue = useCue();
  const ridiculous = cue.word('ridiculous', 0);
  const legendary = cue.word('legendary', 0);

  const crackProgress = useRamp(legendary - 2, legendary + 8, 0, 1, easeOutCubic);
  const shakeAmount = useShake(legendary, 22, 12);
  const zoom = useRamp(0, 45, 0.96, 1.08, easeOutCubic);

  return (
    <>
      <Background tint="#140d18" dim={0.18} />
      <ActionLines angle={0} opacity={useRamp(ridiculous - 4, ridiculous + 6) * 0.55} />
      <AbsoluteFill style={{ transform: `${shakeAmount} scale(${zoom})` }}>
        <Luffy x={540} y={1080} size={760} grin />
        {crackProgress > 0.01 && (
          <QuakeAirCrack cx={540} cy={960} radius={520} progress={crackProgress} />
        )}
      </AbsoluteFill>
      <Tag top={420} delay={ridiculous} color="#f5c538">THE MOST RIDICULOUS POWER</Tag>
      <SfxText x={540} y={560} delay={legendary} size={116} rotate={-3} color={MANGA_SPOT} outline={INK}>
        LEGENDARY!
      </SfxText>
      <Flash at={legendary} strength={0.35} color="#ffd95e" />
      <Sfx at={ridiculous} src="whoosh" volume={0.45} />
      <Sfx at={legendary} src="boom" volume={0.6} />
    </>
  );
};

/** Scene 02 (Line 1): The False Name
 *  "Monkey D. Luffy's Devil Fruit was believed to be the Gomu Gomu no Mi — the Gum-Gum Fruit." */
const FalseName: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const gomu = cue.word('Gomu', 1);
  const gum = cue.word('Gum-Gum', 1);

  const fruitScale = useRamp(0, 14, 0.72, 1.0, easeOutCubic);
  const stampProgress = useRamp(gum + 2, gum + 8, 0, 1, easeOutCubic);
  const stampScale = 1 + (1 - stampProgress) * 1.4;
  const floatY = Math.sin(frame * 0.06) * 10;

  return (
    <>
      <Background tint="#160f24" dim={0.22} />
      <FruitPedestal x={540} y={1180} />
      <GomuGomuFruit
        x={540}
        y={860 + floatY}
        size={420}
        scale={fruitScale}
      />
      <Tag top={390} delay={gomu} color="#c084fc">
        GOMU GOMU NO MI — GUM-GUM FRUIT
      </Tag>

      {stampProgress > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 540,
            top: 860,
            transform: `translate(-50%, -50%) rotate(-12deg) scale(${stampScale})`,
            opacity: stampProgress,
            border: '10px solid #ef4444',
            borderRadius: 16,
            padding: '18px 36px',
            background: 'rgba(15, 10, 20, 0.86)',
            color: '#ef4444',
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontSize: 64,
            letterSpacing: 4,
            textTransform: 'uppercase',
            boxShadow: '0 12px 40px rgba(239, 68, 68, 0.45)',
            whiteSpace: 'nowrap',
          }}
        >
          HIDDEN IDENTITY
        </div>
      )}

      <Flash at={gum + 2} strength={0.3} color="#ef4444" />
      <Sfx at={gomu} src="whoosh" volume={0.45} />
      <Sfx at={gum + 2} src="boom" volume={0.6} />
    </>
  );
};

/** Scene 03 (Line 2): The True Identity
 *  "But its true identity is the Hito Hito no Mi, Model: Nika — the Human-Human Fruit, Model: Nika!" */
const TrueIdentity: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const hito = cue.word('Hito', 2);
  const nika = cue.word('Nika', 2);

  const reveal = useRamp(hito - 2, hito + 10, 0, 1, easeOutCubic);
  const shakeAmount = useShake(hito, 24, 12);

  return (
    <>
      <Background tint="#1c1926" dim={0.14} />
      <SpeedLines opacity={0.75} />
      <Burst at={hito} x={540} y={960} color="#fef08a" />
      <AbsoluteFill style={{ transform: shakeAmount }}>
        <GearSteam x={540} y={1020} w={600} h={760} t={(frame % 60) / 60} count={16} />
        <Luffy x={540} y={1060} size={760} scale={0.9 + reveal * 0.14} grin nika />
      </AbsoluteFill>

      <Tag top={340} delay={hito} color="#fef08a">
        HITO HITO NO MI, MODEL: NIKA
      </Tag>
      <Tag top={430} delay={nika} color="#ffffff">
        ヒトヒトの実 幻獣種 モデル“ニカ”
      </Tag>

      <Flash at={hito} strength={0.65} color="#ffffff" />
      <Sfx at={hito} src="boom" volume={0.7} />
      <Sfx at={nika} src="whoosh" volume={0.5} />
    </>
  );
};

/** Scene 04 (Line 3): Mythical Zoan Classification
 *  "It's a Mythical Zoan Devil Fruit, hidden by the World Government for centuries." */
const MythicalZoan: React.FC = () => {
  const cue = useCue();
  const mythical = cue.word('Mythical', 3);
  const government = cue.word('Government', 3);

  return (
    <>
      <Background tint="#121420" dim={0.2} />
      <Luffy x={540} y={1080} size={740} nika grin />
      <Tag top={400} delay={mythical} color="#facc15">
        MYTHICAL ZOAN • DEVIL FRUIT
      </Tag>
      <Tag top={1480} delay={government} color="#ef4444">
        CONCEALED BY THE WORLD GOVERNMENT
      </Tag>
      <Sfx at={mythical} src="whoosh" volume={0.45} />
    </>
  );
};

/** Scene 05 (Line 4): Rubber & Sun God Nika
 *  "It gives Luffy a body with the properties of rubber, just like the legendary Sun God Nika, the Warrior of Liberation." */
const RubberAndNika: React.FC = () => {
  const cue = useCue();
  const rubber = cue.word('rubber', 4);
  const nika = cue.word('Nika', 4);
  const liberation = cue.word('Liberation', 4);

  const stretch = useRamp(rubber, rubber + 18, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#1b140d" dim={0.18} />
      <Burst at={nika} x={540} y={820} color="#fbbf24" />
      <ActionLines angle={-8} opacity={0.4} />
      <Luffy x={540} y={1080} size={740} stretch={stretch} grin nika />
      <Tag top={390} delay={nika} color="#fbbf24">
        MYTHICAL ZOAN • WARRIOR OF LIBERATION
      </Tag>
      <SfxText x={540} y={540} delay={liberation} size={105} rotate={-2} color="#fef08a" outline={INK}>
        SUN GOD NIKA!
      </SfxText>
      <Sfx at={rubber} src="whoosh" volume={0.5} />
      <Sfx at={liberation} src="boom" volume={0.55} />
    </>
  );
};

/** Scene 06 (Line 5): Gear Five Awakening
 *  "But when the fruit awakens, Luffy unlocks Gear Five!" */
const GearFiveAwakening: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const awakens = cue.word('awakens', 5);
  const gear = cue.word('Gear', 5);

  const shakeAmount = useShake(gear, 28, 14);
  const scale = useRamp(awakens, gear + 10, 0.88, 1.1, easeOutCubic);

  return (
    <>
      <Background tint="#1f1d2b" dim={0.14} />
      <SpeedLines opacity={0.85} />
      <AbsoluteFill style={{ transform: shakeAmount }}>
        <GearSteam x={540} y={1000} w={640} h={820} t={(frame % 45) / 45} count={20} />
        <Luffy x={540} y={1060} size={780} scale={scale} grin nika />
      </AbsoluteFill>
      <Tag top={380} delay={gear} color="#fef08a">
        GEAR FIVE — AWAKENED POWER
      </Tag>
      <SfxText x={540} y={540} delay={gear} size={130} rotate={-4} color="#ffffff" outline={INK}>
        GEAR FIVE!
      </SfxText>
      <Flash at={gear} strength={0.6} color="#ffffff" />
      <Sfx at={awakens} src="whoosh" volume={0.5} />
      <Sfx at={gear} src="boom" volume={0.7} />
    </>
  );
};

/** Scene 07 (Line 6): Unbelievable Freedom
 *  "His rubber powers become even more powerful, allowing him to stretch his surroundings and fight with unbelievable freedom." */
const UnbelievableFreedom: React.FC = () => {
  const cue = useCue();
  const stretchWord = cue.word('stretch', 6);
  const freedom = cue.word('freedom', 6);

  const stretch = useRamp(stretchWord, stretchWord + 20, 0.1, 1, easeOutCubic);

  return (
    <>
      <Background tint="#181824" dim={0.16} />
      <ActionLines angle={10} opacity={0.5} />
      <Luffy x={540} y={1060} size={740} stretch={stretch} grin nika />
      <Tag top={400} delay={freedom} color="#fef08a">
        UNBELIEVABLE FREEDOM
      </Tag>
      <Sfx at={stretchWord} src="whoosh" volume={0.5} />
    </>
  );
};

/** Scene 08 (Line 7): Cartoon Battlefield, Lightning, Giant
 *  "He can turn the battlefield into a cartoon-like battlefield, grab lightning, and even become a giant!" */
const CartoonBattlefield: React.FC = () => {
  const cue = useCue();
  const lightning = cue.word('lightning', 7);
  const giant = cue.word('giant', 7);

  const giantScale = useRamp(giant - 2, giant + 14, 0.95, 1.32, easeOutCubic);
  const shakeAmount = useShake(lightning, 22, 10);

  return (
    <>
      <Background tint="#141926" dim={0.16} />
      <SpeedLines opacity={0.7} />
      <AbsoluteFill style={{ transform: shakeAmount }}>
        <ConquerorBolts x={300} y={640} size={360} t={1} />
        <ConquerorBolts x={780} y={640} size={360} t={1} />
        <Luffy x={540} y={1100} size={760} scale={giantScale} grin nika />
      </AbsoluteFill>
      <SfxText x={540} y={480} delay={lightning} size={115} rotate={-3} color="#fde047" outline={INK}>
        GRAB LIGHTNING!
      </SfxText>
      <Flash at={lightning} strength={0.5} color="#fef08a" />
      <Sfx at={lightning} src="boom" volume={0.6} />
      <Sfx at={giant} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 09 (Line 8): Feared for 800 Years
 *  "This is the power the World Government feared for 800 years." */
const FearedFor800Years: React.FC = () => {
  const cue = useCue();
  const feared = cue.word('feared', 8);
  const years = cue.word('eight', 8);

  return (
    <>
      <Background tint="#1a0d12" dim={0.22} />
      <ImpactStar x={540} y={880} at={years} size={860} color="#ef4444" />
      <Luffy x={540} y={1080} size={740} grin nika />
      <SfxText x={540} y={500} delay={years} size={130} rotate={-2} color="#ef4444" outline={INK}>
        800 YEARS!
      </SfxText>
      <Sfx at={feared} src="whoosh" volume={0.5} />
      <Sfx at={years} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 10 (Line 9): The Warrior of Liberation
 *  "The legendary Nika — the Warrior of Liberation!" */
const WarriorOfLiberation: React.FC = () => {
  const cue = useCue();
  const nika = cue.word('Nika', 9);
  const liberation = cue.word('Liberation', 9);

  return (
    <>
      <Background tint="#1c1926" dim={0.14} />
      <Burst at={nika} x={540} y={900} color="#fef08a" />
      <Luffy x={540} y={1060} size={780} scale={1.08} grin nika />
      <Tag top={400} delay={nika} color="#fef08a">
        THE WARRIOR OF LIBERATION
      </Tag>
      <Flash at={liberation} strength={0.45} color="#ffffff" />
      <Sfx at={liberation} src="boom" volume={0.65} />
    </>
  );
};

/** Outro */
const Outro: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <Background tint="#14111c" dim={0.25} />
    <Title top={820}>HITO HITO NO MI • MODEL: NIKA</Title>
    <Tag top={980} color="#facc15">ONE PIECE — EPISODE 02</Tag>
  </AbsoluteFill>
);

export default defineVideo({
  config: config as never,
  timing: timing as never,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: FalseName },
    { line: 2, component: TrueIdentity },
    { line: 3, component: MythicalZoan },
    { line: 4, component: RubberAndNika },
    { line: 5, component: GearFiveAwakening },
    { line: 6, component: UnbelievableFreedom },
    { line: 7, component: CartoonBattlefield },
    { line: 8, component: FearedFor800Years },
    { line: 9, component: WarriorOfLiberation },
    { outro: 2.6, component: Outro },
  ],
});
