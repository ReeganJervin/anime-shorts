import React from 'react';
import {
  AbsoluteFill, ActionLines, AntiMagicSlash, AntiMagicSword, Asta, Background, Burst,
  Flash, Grimoire, ImpactStar, INK, MagicCircle, PAPER, Sfx, SfxText, SpeedLines,
  Tag, Title, WizardKing,
  defineVideo, easeOutCubic, useCue, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// ============================================================================
// BLACK CLOVER EXPLAINED — EPISODE 01
// Subject: Asta's 3 Anti-Magic Swords (Demon-Slayer, Demon-Dweller, Demon-Destroyer)
// ============================================================================

/** Line 0: "Asta may have no magic…" */
const HookNoMagic: React.FC = () => {
  const cue = useCue();
  const magic = cue.word('magic', 0);
  return (
    <>
      <Background tint="#140d18" dim={0.2} />
      <MagicCircle x={540} y={760} size={520} kind="fire" />
      <Asta x={540} y={1080} size={740} />
      <Tag top={390} delay={magic} color="#f87171">NO MAGIC…</Tag>
    </>
  );
};

/** Line 1: "But he can destroy the magic of others!" */
const HookDestroyMagic: React.FC = () => {
  const cue = useCue();
  const destroy = cue.word('destroy', 1);
  const slash = useRamp(destroy - 2, destroy + 8, 0.2, 1.1, easeOutCubic);
  const shake = useShake(destroy, 26, 12);
  return (
    <>
      <Background tint="#120b14" dim={0.18} />
      <SpeedLines opacity={0.8} />
      <AbsoluteFill style={{ transform: shake }}>
        <Asta x={540} y={1080} size={740} sword antiMagic />
        <AntiMagicSlash x={540} y={840} size={620} color="#ef4444" progress={slash} />
      </AbsoluteFill>
      <SfxText x={540} y={480} delay={destroy} size={118} rotate={-3} color="#ef4444" outline={INK}>
        DESTROY MAGIC!
      </SfxText>
      <Flash at={destroy} strength={0.5} color="#ef4444" />
      <Sfx at={destroy} src="boom" volume={0.65} />
    </>
  );
};

/** Line 2: "With his Anti-Magic power, he wields three legendary swords!" */
const ThreeSwordsIntro: React.FC = () => {
  const cue = useCue();
  const anti = cue.word('Anti-Magic', 2);
  const swords = cue.word('swords', 2);
  const pop = useRamp(swords - 3, swords + 8, 0.7, 1.0, easeOutCubic);
  return (
    <>
      <Background tint="#0d0b12" dim={0.18} />
      <Grimoire x={540} y={1180} size={280} leaves={5} tilt={-8} />
      <AntiMagicSword kind="slayer" x={280} y={760} size={460} scale={pop} angle={-18} />
      <AntiMagicSword kind="dweller" x={540} y={700} size={500} scale={pop} angle={0} />
      <AntiMagicSword kind="destroyer" x={800} y={760} size={460} scale={pop} angle={18} />
      <Tag top={350} delay={anti} color="#ef4444">THREE ANTI-MAGIC SWORDS</Tag>
      <Sfx at={swords} src="whoosh" volume={0.5} />
    </>
  );
};

/** Line 3: "First, the Demon-Slayer Sword!" */
const DemonSlayerReveal: React.FC = () => {
  const cue = useCue();
  const slayer = cue.word('Demon-Slayer', 3);
  const scale = useRamp(slayer - 3, slayer + 8, 0.75, 1.12, easeOutCubic);
  const shake = useShake(slayer, 24, 12);
  return (
    <>
      <Background tint="#140c10" dim={0.16} />
      <SpeedLines opacity={0.75} />
      <AbsoluteFill style={{ transform: shake }}>
        <ImpactStar x={540} y={880} at={slayer} size={860} color="#ef4444" />
        <AntiMagicSword kind="slayer" x={540} y={900} size={660} scale={scale} angle={12} />
      </AbsoluteFill>
      <Tag top={370} delay={slayer} color="#ef4444">DEMON-SLAYER SWORD</Tag>
      <Flash at={slayer} strength={0.45} color="#ef4444" />
      <Sfx at={slayer} src="boom" volume={0.65} />
    </>
  );
};

/** Line 4: "It cuts through magic and can even deflect spells with its flat side!" */
const DemonSlayerAbility: React.FC = () => {
  const cue = useCue();
  const cuts = cue.word('cuts', 4);
  const deflect = cue.word('deflect', 4);
  const slash = useRamp(cuts, deflect + 6, 0.2, 1.1, easeOutCubic);
  return (
    <>
      <Background tint="#150d16" dim={0.18} />
      <ActionLines angle={-10} opacity={0.5} />
      <MagicCircle x={260} y={780} size={320} kind="fire" />
      <Asta x={620} y={1080} size={720} sword antiMagic />
      <AntiMagicSlash x={380} y={820} size={520} color="#ef4444" flip progress={slash} />
      <Tag top={380} delay={deflect} color="#facc15">CUTS &amp; DEFLECTS SPELLS</Tag>
      <Sfx at={cuts} src="whoosh" volume={0.5} />
      <Sfx at={deflect} src="boom" volume={0.55} />
    </>
  );
};

/** Line 5: "Next, the Demon-Dweller Sword!" */
const DemonDwellerReveal: React.FC = () => {
  const cue = useCue();
  const dweller = cue.word('Demon-Dweller', 5);
  const scale = useRamp(dweller - 3, dweller + 8, 0.75, 1.12, easeOutCubic);
  const shake = useShake(dweller, 24, 12);
  return (
    <>
      <Background tint="#130d20" dim={0.16} />
      <SpeedLines opacity={0.75} />
      <AbsoluteFill style={{ transform: shake }}>
        <ImpactStar x={540} y={880} at={dweller} size={860} color="#a855f7" />
        <AntiMagicSword kind="dweller" x={540} y={900} size={660} scale={scale} angle={-10} />
      </AbsoluteFill>
      <Tag top={370} delay={dweller} color="#c084fc">DEMON-DWELLER SWORD</Tag>
      <Flash at={dweller} strength={0.45} color="#c084fc" />
      <Sfx at={dweller} src="boom" volume={0.65} />
    </>
  );
};

/** Line 6: "It can absorb magic and unleash powerful Anti-Magic slashes from a distance!" */
const DemonDwellerAbility: React.FC = () => {
  const cue = useCue();
  const absorb = cue.word('absorb', 6);
  const slashes = cue.word('slashes', 6);
  const wave = useRamp(slashes - 2, slashes + 10, 0.1, 1.15, easeOutCubic);
  return (
    <>
      <Background tint="#140e24" dim={0.18} />
      <MagicCircle x={280} y={840} size={360} kind="anti" />
      <AntiMagicSword kind="dweller" x={300} y={920} size={520} angle={-28} />
      <AntiMagicSlash x={700} y={840} size={600} color="#c084fc" progress={wave} />
      <Tag top={380} delay={absorb} color="#c084fc">ABSORBS &amp; LAUNCHES SLASHES</Tag>
      <Flash at={slashes} strength={0.4} color="#c084fc" />
      <Sfx at={absorb} src="whoosh" volume={0.45} />
      <Sfx at={slashes} src="boom" volume={0.65} />
    </>
  );
};

/** Line 7: "And finally, the Demon-Destroyer Sword!" */
const DemonDestroyerReveal: React.FC = () => {
  const cue = useCue();
  const destroyer = cue.word('Demon-Destroyer', 7);
  const scale = useRamp(destroyer - 3, destroyer + 8, 0.75, 1.12, easeOutCubic);
  const shake = useShake(destroyer, 24, 12);
  return (
    <>
      <Background tint="#14090c" dim={0.16} />
      <SpeedLines opacity={0.8} />
      <AbsoluteFill style={{ transform: shake }}>
        <ImpactStar x={540} y={880} at={destroyer} size={880} color="#ef4444" />
        <AntiMagicSword kind="destroyer" x={540} y={900} size={660} scale={scale} angle={8} />
      </AbsoluteFill>
      <Tag top={370} delay={destroyer} color="#ef4444">DEMON-DESTROYER SWORD</Tag>
      <Flash at={destroyer} strength={0.5} color="#ef4444" />
      <Sfx at={destroyer} src="boom" volume={0.65} />
    </>
  );
};

/** Line 8: "Its special ability can erase the effects of spells — even undoing powerful magic!" */
const CausalityBreakScene: React.FC = () => {
  const cue = useCue();
  const erase = cue.word('erase', 8);
  const undoing = cue.word('undoing', 8);
  return (
    <>
      <Background tint="#0d0910" dim={0.2} />
      <MagicCircle x={540} y={880} size={560} kind="anti" />
      <AntiMagicSword kind="destroyer" x={540} y={920} size={580} glow={1} />
      <Burst at={erase} x={540} y={880} color="#ef4444" />
      <SfxText x={540} y={480} delay={erase} size={115} rotate={-3} color="#ef4444" outline={INK}>
        CAUSALITY BREAK!
      </SfxText>
      <Tag top={1450} delay={undoing} color="#ffffff">ERASES SPELL EFFECTS</Tag>
      <Flash at={erase} strength={0.45} color="#ef4444" />
      <Sfx at={erase} src="boom" volume={0.6} />
    </>
  );
};

/** Line 9: "Each sword has a different ability…" */
const ThreeSwordsComparison: React.FC = () => {
  const cue = useCue();
  const sword = cue.word('sword', 9);
  return (
    <>
      <Background tint="#10121e" dim={0.18} />
      <AntiMagicSword kind="slayer" x={240} y={920} size={500} angle={-10} />
      <AntiMagicSword kind="dweller" x={540} y={860} size={540} angle={0} />
      <AntiMagicSword kind="destroyer" x={840} y={920} size={500} angle={10} />
      <Tag top={360} delay={sword} color="#facc15">THREE UNIQUE ABILITIES</Tag>
      <Sfx at={sword} src="whoosh" volume={0.45} />
    </>
  );
};

/** Line 10: "But together, they make Asta a nightmare for magic users!" */
const NightmareForMages: React.FC = () => {
  const cue = useCue();
  const nightmare = cue.word('nightmare', 10);
  const shake = useShake(nightmare, 24, 12);
  return (
    <>
      <Background tint="#140a10" dim={0.16} />
      <SpeedLines opacity={0.85} />
      <AbsoluteFill style={{ transform: shake }}>
        <Asta x={540} y={1080} size={780} sword antiMagic />
        <Burst at={nightmare} x={540} y={880} color="#ef4444" />
      </AbsoluteFill>
      <Tag top={370} delay={nightmare} color="#ef4444">ONE ANTI-MAGIC WARRIOR</Tag>
      <Flash at={nightmare} strength={0.45} color="#ef4444" />
      <Sfx at={nightmare} src="boom" volume={0.65} />
    </>
  );
};

/** Line 11: "He may have been born without magic…" */
const BornWithoutMagic: React.FC = () => {
  const cue = useCue();
  const born = cue.word('born', 11);
  return (
    <>
      <Background tint="#12141f" dim={0.22} />
      <Asta x={540} y={1080} size={740} />
      <Tag top={400} delay={born} color="#94a3b8">BORN WITHOUT MAGIC…</Tag>
    </>
  );
};

/** Line 12: "But his determination knows no limits!" */
const NoLimits: React.FC = () => {
  const cue = useCue();
  const limits = cue.word('limits', 12);
  const shake = useShake(limits, 24, 12);
  return (
    <>
      <Background tint="#160c12" dim={0.14} />
      <ActionLines angle={6} opacity={0.65} />
      <AbsoluteFill style={{ transform: shake }}>
        <Asta x={540} y={1060} size={780} sword antiMagic />
      </AbsoluteFill>
      <SfxText x={540} y={480} delay={limits} size={135} rotate={-3} color="#ef4444" outline={INK}>
        NO LIMITS!
      </SfxText>
      <Flash at={limits} strength={0.45} color="#ffffff" />
      <Sfx at={limits} src="boom" volume={0.65} />
    </>
  );
};

/** Line 13: "His dream is to become the Wizard King!" */
const WizardKingDream: React.FC = () => {
  const cue = useCue();
  const wizard = cue.word('Wizard', 13);
  return (
    <>
      <Background tint="#1b1508" dim={0.14} />
      <ImpactStar x={540} y={880} at={wizard} size={900} color="#facc15" />
      <WizardKing x={540} y={1040} size={720} />
      <Tag top={390} delay={wizard} color="#facc15">HIS DREAM: WIZARD KING!</Tag>
      <Flash at={wizard} strength={0.5} color="#fef08a" />
      <Sfx at={wizard} src="boom" volume={0.65} />
    </>
  );
};

/** Outro */
const Outro: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <Background tint="#0f172a" dim={0.25} />
    <Title top={820}>BLACK CLOVER EXPLAINED</Title>
    <Tag top={980} color="#ef4444">EPISODE 01 — ASTA&apos;S 3 SWORDS</Tag>
  </AbsoluteFill>
);

export default defineVideo({
  config: config as never,
  timing: timing as never,
  scenes: [
    { line: 0, component: HookNoMagic },
    { line: 1, component: HookDestroyMagic },
    { line: 2, component: ThreeSwordsIntro },
    { line: 3, component: DemonSlayerReveal },
    { line: 4, component: DemonSlayerAbility },
    { line: 5, component: DemonDwellerReveal },
    { line: 6, component: DemonDwellerAbility },
    { line: 7, component: DemonDestroyerReveal },
    { line: 8, component: CausalityBreakScene },
    { line: 9, component: ThreeSwordsComparison },
    { line: 10, component: NightmareForMages },
    { line: 11, component: BornWithoutMagic },
    { line: 12, component: NoLimits },
    { line: 13, component: WizardKingDream },
    { outro: 2.6, component: Outro },
  ],
});
