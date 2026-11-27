import React from 'react';
import {
  AbsoluteFill, ActionLines, Asta, Background, Burst, CloverKingdom, Flash, Grimoire,
  ImpactStar, INK, MagicCircle, MagicKnightsCrest, PAPER, Sfx, SfxText, SpeedLines,
  Tag, Title, WizardKing,
  defineVideo, easeOutCubic, useCue, useCurrentFrame, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// ============================================================================
// BLACK CLOVER EXPLAINED — EPISODE 00
// Subject: The World of Magic (Clover Kingdom, Grimoires, Magic Knights, Wizard King, Asta)
// ============================================================================

/** Scene 01 (Line 0): "In a world where magic is everything…" */
const WorldOfMagic: React.FC = () => {
  const cue = useCue();
  const magic = cue.word('magic', 0);
  return (
    <>
      <Background tint="#101828" dim={0.18} />
      <MagicCircle x={540} y={760} size={560} kind="gold" />
      <CloverKingdom x={540} y={1140} size={900} glow={0.9} />
      <Burst at={magic} x={540} y={760} color="#60a5fa" />
      <Tag top={390} delay={magic} color="#60a5fa">A WORLD FULL OF MAGIC</Tag>
      <Sfx at={magic} src="whoosh" volume={0.45} />
    </>
  );
};

/** Scene 02 (Line 1): "One boy was born with none." */
const BornWithNone: React.FC = () => {
  const cue = useCue();
  const none = cue.word('none', 1);
  const shake = useShake(none, 20, 10);
  return (
    <>
      <Background tint="#140d12" dim={0.25} />
      <AbsoluteFill style={{ transform: shake }}>
        <Asta x={540} y={1080} size={740} />
        <SfxText x={540} y={500} delay={none} size={135} rotate={-3} color="#ef4444" outline={INK}>
          ZERO MAGIC!
        </SfxText>
      </AbsoluteFill>
      <Flash at={none} strength={0.35} color="#ef4444" />
      <Sfx at={none} src="boom" volume={0.6} />
    </>
  );
};

/** Scene 03 (Line 2): "In Black Clover, everyone uses magic — from creating fire and controlling wind, to wielding powerful grimoires." */
const Grimoires: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const clover = cue.word('Clover', 2);
  const grimoires = cue.word('grimoires', 2);
  const bookScale = useRamp(grimoires - 4, grimoires + 8, 0.75, 1.05, easeOutCubic);
  const floatY = Math.sin(frame * 0.08) * 12;

  return (
    <>
      <Background tint="#0f172a" dim={0.18} />
      <ActionLines angle={-6} opacity={0.45} />
      <MagicCircle x={280} y={800} size={340} kind="fire" />
      <MagicCircle x={800} y={800} size={340} kind="wind" />
      <Grimoire x={330} y={960 + floatY} size={320} leaves={3} scale={bookScale} tilt={-10} />
      <Grimoire x={750} y={960 - floatY} size={340} leaves={4} scale={bookScale} tilt={10} />
      <Tag top={400} delay={clover} color="#34d399">FIRE • WIND • GRIMOIRES</Tag>
      <Burst at={grimoires} x={540} y={880} color="#34d399" />
      <Sfx at={grimoires} src="whoosh" volume={0.45} />
    </>
  );
};

/** Scene 04 (Line 3): "Those who protect the kingdom become Magic Knights." */
const MagicKnights: React.FC = () => {
  const cue = useCue();
  const knights = cue.word('Knights', 3);
  const crestScale = useRamp(knights - 4, knights + 8, 0.78, 1.05, easeOutCubic);
  return (
    <>
      <Background tint="#161426" dim={0.18} />
      <SpeedLines opacity={0.65} />
      <CloverKingdom x={540} y={1200} size={820} glow={0.5} />
      <MagicKnightsCrest x={540} y={860} size={460} scale={crestScale} />
      <Tag top={410} delay={knights} color="#facc15">THE MAGIC KNIGHTS</Tag>
      <Sfx at={knights} src="whoosh" volume={0.45} />
    </>
  );
};

/** Scene 05 (Line 4): "And the greatest among them earns the title…" */
const GreatestTitle: React.FC = () => {
  const cue = useCue();
  const title = cue.word('title', 4);
  const zoom = useRamp(0, 30, 0.94, 1.06, easeOutCubic);
  return (
    <>
      <Background tint="#1c160d" dim={0.2} />
      <MagicCircle x={540} y={860} size={560} kind="gold" />
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <WizardKing x={540} y={1020} size={700} />
      </AbsoluteFill>
      <Tag top={420} delay={title} color="#fde047">THE GREATEST MAGE</Tag>
    </>
  );
};

/** Scene 06 (Line 5): "Wizard King!" */
const WizardKingScene: React.FC = () => {
  const cue = useCue();
  const king = cue.word('King', 5);
  const shake = useShake(king, 24, 12);
  return (
    <>
      <Background tint="#1f1708" dim={0.14} />
      <AbsoluteFill style={{ transform: shake }}>
        <ImpactStar x={540} y={860} at={king} size={900} color="#facc15" />
        <WizardKing x={540} y={1040} size={740} scale={1.06} />
        <SfxText x={540} y={480} delay={king} size={135} rotate={-3} color="#fef08a" outline={INK}>
          WIZARD KING!
        </SfxText>
      </AbsoluteFill>
      <Flash at={king} strength={0.5} color="#fef08a" />
      <Sfx at={king} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 07 (Line 6): "Asta has no magic, but he refuses to give up." */
const NeverGiveUp: React.FC = () => {
  const cue = useCue();
  const giveUp = cue.word('give', 6);
  return (
    <>
      <Background tint="#18121a" dim={0.18} />
      <ActionLines angle={8} opacity={0.55} />
      <Asta x={540} y={1080} size={760} sword />
      <Tag top={410} delay={giveUp} color="#f87171">NEVER GIVING UP</Tag>
      <Sfx at={giveUp} src="whoosh" volume={0.45} />
    </>
  );
};

/** Scene 08 (Line 7): "With a mysterious five-leaf grimoire and the power of Anti-Magic, he will challenge a world that once rejected him." */
const FiveLeafGrimoire: React.FC = () => {
  const cue = useCue();
  const fiveLeaf = cue.word('five-leaf', 7);
  const antiMagic = cue.word('Anti-Magic', 7);
  const shake = useShake(antiMagic, 26, 12);
  return (
    <>
      <Background tint="#0d0b12" dim={0.16} />
      <SpeedLines opacity={0.8} />
      <MagicCircle x={540} y={960} size={600} kind="anti" />
      <AbsoluteFill style={{ transform: shake }}>
        <Grimoire x={230} y={860} size={260} leaves={5} tilt={-14} />
        <Asta x={600} y={1080} size={760} sword antiMagic />
        <Burst at={antiMagic} x={540} y={880} color="#ef4444" />
        <Tag top={370} delay={fiveLeaf} color="#ef4444">FIVE-LEAF GRIMOIRE</Tag>
        <SfxText x={540} y={510} delay={antiMagic} size={120} rotate={-3} color="#ef4444" outline={INK}>
          ANTI-MAGIC!
        </SfxText>
      </AbsoluteFill>
      <Flash at={antiMagic} strength={0.45} color="#ef4444" />
      <Sfx at={fiveLeaf} src="whoosh" volume={0.45} />
      <Sfx at={antiMagic} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 09 (Line 8): "This is the world of Black Clover!" */
const BlackCloverOutroHook: React.FC = () => {
  const cue = useCue();
  const clover = cue.word('Black', 8);
  return (
    <>
      <Background tint="#101820" dim={0.16} />
      <CloverKingdom x={540} y={1200} size={860} glow={0.8} />
      <Asta x={540} y={1060} size={740} sword antiMagic />
      <Burst at={clover} x={540} y={880} color="#34d399" />
      <SfxText x={540} y={480} delay={clover} size={125} rotate={-2} color="#ffffff" outline={INK}>
        BLACK CLOVER!
      </SfxText>
      <Flash at={clover} strength={0.4} color="#ffffff" />
      <Sfx at={clover} src="boom" volume={0.6} />
    </>
  );
};

/** Outro */
const Outro: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <Background tint="#0f172a" dim={0.25} />
    <MagicKnightsCrest x={540} y={620} size={300} />
    <Title top={860}>BLACK CLOVER EXPLAINED</Title>
    <Tag top={1020} color="#34d399">EPISODE 00 — THE WORLD OF MAGIC</Tag>
  </AbsoluteFill>
);

export default defineVideo({
  config: config as never,
  timing: timing as never,
  scenes: [
    { line: 0, component: WorldOfMagic },
    { line: 1, component: BornWithNone },
    { line: 2, component: Grimoires },
    { line: 3, component: MagicKnights },
    { line: 4, component: GreatestTitle },
    { line: 5, component: WizardKingScene },
    { line: 6, component: NeverGiveUp },
    { line: 7, component: FiveLeafGrimoire },
    { line: 8, component: BlackCloverOutroHook },
    { outro: 2.6, component: Outro },
  ],
});
