import React from 'react';
import {
  AbsoluteFill, ActionLines, Background, Burst, Flash, FruitPedestal,
  FruitWallpaperGrand, Glow, GomuGomuFruit3D, GuraGuraFruit, ImpactStar, INK, LawRoom,
  LogiaMastersShowcase, Luffy, MANGA_SPOT, MeraMeraFruit3D, OceanicCurseVignette,
  OpeOpeFruit, PAPER, QuakeAirCrack, Sfx, SfxText, SpeedLines, Tag, Title,
  Whitebeard, ZoanMastersShowcase, defineVideo, easeOutCubic, useCue, useCurrentFrame,
  useRamp, useShake,
} from '../../src/kit';
import { KidLuffyEating } from '../../src/characters/op-showcase';
import config from './config.json';
import timing from './timing.json';

// ============================================================================
// ONE PIECE: DEVIL FRUITS EXPLAINED — EPISODE 00 (ALL 3 TYPES)
// Master High-Fidelity Manga Animation for Paramecia, Zoan, and Logia
// ============================================================================

/** Scene 01 (Line 0): The God-Like Hook
 *  "What if eating a single fruit could give you god-like powers?" */
const Hook: React.FC = () => {
  const cue = useCue();
  const godlike = cue.word('god-like', 0);
  const powers = cue.word('powers?', 0);

  const fruitScale = useRamp(godlike - 2, powers + 6, 0.4, 1.05, easeOutCubic);
  const shake = useShake(powers, 22, 12);

  return (
    <>
      <Background tint="#0d0818" dim={0.2} />
      <ActionLines angle={0} opacity={useRamp(godlike - 3, godlike + 5) * 0.55} />
      <FruitPedestal x={540} y={1160} radius={290} glowColor="#ffd700" />
      <AbsoluteFill style={{ transform: shake }}>
        <GomuGomuFruit3D x={540} y={840} size={500 * fruitScale} glow={1.1} levitate />
      </AbsoluteFill>

      <Tag top={420} delay={0} color="#f5c538">DEVIL FRUITS EXPLAINED • EPISODE 00</Tag>
      <SfxText x={540} y={530} delay={godlike} size={110} rotate={-3} color={PAPER} outline={INK}>
        WHAT IF ONE FRUIT...
      </SfxText>
      <SfxText x={540} y={660} delay={powers} size={135} rotate={3} color={MANGA_SPOT} outline={INK}>
        GOD-LIKE POWERS!
      </SfxText>

      <Tag top={1480} delay={godlike} color="#ffd700">THE MOST MYSTERIOUS POWER SYSTEM IN ANIME</Tag>
      <Tag top={1580} delay={powers} color={PAPER}>OVER 100 CANONICAL FRUITS IN EXISTENCE</Tag>

      <Flash at={powers} strength={0.4} color="#f5c538" />
      <Sfx at={godlike} src="whoosh" volume={0.5} />
      <Sfx at={powers} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 02 (Line 1): Intro to Devil Fruits (Hero 3D Showcase)
 *  "In One Piece, these mystical treasures are known as Devil Fruits." */
const IntroTreasures: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const piece = cue.word('Piece,', 1);
  const devil = cue.word('Devil', 1);
  const fruits = cue.word('Fruits.', 1);

  const rot = Math.sin(frame / 10) * 7;
  const fruitScale = useRamp(piece, devil + 4, 0.6, 1.15, easeOutCubic);

  return (
    <>
      <Background tint="#0b1220" dim={0.15} />
      <SpeedLines cx={540} cy={760} inner={320} opacity={useRamp(piece - 2, piece + 5) * 0.5} />

      {/* Floating Mythical Pedestal */}
      <FruitPedestal x={540} y={1120} radius={300} glowColor="#ffd700" />

      {/* Master 3D Gomu Gomu no Mi Center Stage */}
      <GomuGomuFruit3D x={540} y={760} size={560 * fruitScale} glow={1.2} rotate={rot} levitate />

      {/* Kanji Title */}
      <SfxText x={540} y={390} delay={piece} size={120} rotate={-2} color={PAPER} outline={INK}>
        悪魔の実
      </SfxText>

      {/* Glassmorphic Category HUD */}
      <Tag top={1360} delay={piece} color="#f5c538">MYSTICAL SEA TREASURES</Tag>
      <SfxText x={540} y={1480} delay={devil} size={135} rotate={-3} color="#f5c538" outline={INK}>
        DEVIL FRUITS
      </SfxText>
      <Tag top={1600} delay={fruits} color={PAPER}>THE SOURCE OF ALL SUPERHUMAN POWERS</Tag>

      <Flash at={fruits} strength={0.45} color="#ffd32a" />
      <Sfx at={devil} src="whoosh" volume={0.5} />
      <Sfx at={fruits} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 03 (Line 2): The Power & The Curse (Eating & Ocean Weakness)
 *  "One bite grants incredible ability, but the sea will forever reject you — you lose the power to swim." */
const PowerAndCurse: React.FC = () => {
  const cue = useCue();
  const ability = cue.word('ability,', 2);
  const sea = cue.word('sea', 2);
  const swim = cue.word('swim.', 2);

  // Transition from eating (0..ability) to deep sea abyss (sea..swim)
  const seaProgress = useRamp(sea - 4, sea + 6, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#081426" dim={0.2} />

      {/* Phase 1: Kid Luffy Eating from the Treasure Chest (Canon ref_scene2.png) */}
      {seaProgress < 0.99 && (
        <AbsoluteFill style={{ opacity: 1 - seaProgress }}>
          <KidLuffyEating x={540} y={1100} size={820} />
          <SfxText x={540} y={520} delay={ability} size={115} rotate={-3} color={PAPER} outline={INK}>
            INCREDIBLE POWER!
          </SfxText>
          <Tag top={1620} delay={ability} color="#f5c538">PERMANENT SUPERHUMAN ABILITIES ACQUIRED</Tag>
        </AbsoluteFill>
      )}

      {/* Phase 2: Sinking Deep Into The Ocean Abyss (Cinematic ref_scene2.png) */}
      {seaProgress > 0.01 && (
        <AbsoluteFill style={{ opacity: seaProgress }}>
          <OceanicCurseVignette progress={seaProgress} />
          <SfxText x={540} y={520} delay={sea} size={110} rotate={-3} color="#6fe7ff" outline={INK}>
            THE SEA REJECTS YOU
          </SfxText>
          <SfxText x={540} y={650} delay={swim} size={135} rotate={3} color={MANGA_SPOT} outline={INK}>
            CANNOT SWIM!
          </SfxText>
          <Tag top={1620} delay={swim} color="#f5c538">SUBMERSION RENDERS USERS COMPLETELY IMMOBILE</Tag>
        </AbsoluteFill>
      )}

      <Flash at={swim} strength={0.45} color="#0984e3" />
      <Sfx at={ability} src="whoosh" volume={0.5} />
      <Sfx at={swim} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 04 (Line 3): Paramecia Category Intro
 *  "There are three main classes. First are Paramecia fruits, which alter the body or environment." */
const ParameciaIntro: React.FC = () => {
  const cue = useCue();
  const paramecia = cue.word('Paramecia', 3);
  const alter = cue.word('alter', 3);

  const scale = useRamp(paramecia - 3, paramecia + 5, 0.6, 1.1, easeOutCubic);

  return (
    <>
      <Background tint="#0e1724" dim={0.15} />
      <SpeedLines cx={540} cy={820} inner={320} opacity={0.5} />

      {/* Floating Fruit Pedestal */}
      <FruitPedestal x={540} y={1140} radius={280} glowColor="#f5c538" />

      {/* Master 3D Gomu Gomu no Mi Center Stage */}
      <GomuGomuFruit3D x={540} y={820} size={540 * scale} glow={1.2} levitate />

      <Tag top={420} delay={paramecia} color="#f5c538">DEVIL FRUIT CLASS #01</Tag>
      <SfxText x={540} y={540} delay={paramecia} size={140} rotate={-3} color="#f5c538" outline={INK}>
        PARAMECIA
      </SfxText>
      <SfxText x={540} y={660} delay={paramecia + 2} size={90} rotate={2} color={PAPER} outline={INK}>
        超人系 (SUPERHUMAN)
      </SfxText>

      <Tag top={1420} delay={paramecia} color="#6fe7ff">BODY & ENVIRONMENT MODIFICATION</Tag>
      <Tag top={1520} delay={alter} color={PAPER}>THE MOST COMMON & DIVERSE CATEGORY</Tag>
      <Tag top={1620} delay={alter + 2} color="#f5c538">POWERS RANGE FROM RUBBER TO QUAKES TO SPATIAL SURGERY</Tag>

      <Flash at={paramecia} strength={0.4} color="#f5c538" />
      <Sfx at={paramecia} src="whoosh" volume={0.5} />
    </>
  );
};

/** Scene 05 (Line 4): Paramecia Masters (Luffy, Whitebeard, Law)
 *  "Like Luffy's rubber body, Whitebeard's earthquakes, or Law's spatial ROOM." */
const ParameciaMasters: React.FC = () => {
  const cue = useCue();
  const rubber = cue.word('rubber', 4);
  const quakes = cue.word('earthquakes,', 4);
  const room = cue.word('ROOM.', 4);

  const luffyStretch = useRamp(rubber - 2, rubber + 4, 0, 0.95, easeOutCubic);
  const crackProgress = useRamp(quakes - 2, quakes + 6, 0, 1, easeOutCubic);
  const roomProgress = useRamp(room - 2, room + 6, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#0a1220" dim={0.2} />

      {/* Dynamic Action Showcase */}
      {/* 1. Law's Spatial ROOM Dome (In Background) */}
      {roomProgress > 0.01 && <LawRoom progress={roomProgress} />}

      {/* 2. Luffy Stretching Rubber Punch */}
      <Luffy x={270} y={980} size={660} stretch={luffyStretch} scale={0.92} />

      {/* 3. Whitebeard Full Captain's Coat with Air Shatter */}
      <Whitebeard x={810} y={980} size={680} pose="punch" quakeFist coat={true} scale={0.88} />
      {crackProgress > 0.01 && (
        <QuakeAirCrack cx={730} cy={1020} radius={440} progress={crackProgress} />
      )}

      <SfxText x={540} y={490} delay={rubber} size={95} rotate={-2} color="#f5c538" outline={INK}>
        RUBBER • QUAKE • ROOM!
      </SfxText>

      <Tag top={1580} delay={rubber} color="#6fe7ff">ALTERS PHYSICAL PROPERTIES OR FABRIC OF SPACE</Tag>
      <Tag top={1680} delay={quakes} color={PAPER}>CANNOT CREATE OR DISSOLVE INTO NATURE</Tag>

      <Flash at={quakes} strength={0.45} color="#6fe7ff" />
      <Sfx at={rubber} src="whoosh" volume={0.5} />
      <Sfx at={quakes} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 06 (Line 5): Zoan Category Intro
 *  "Next are Zoan fruits, allowing users to transform into animals and mythical beasts." */
const ZoanIntro: React.FC = () => {
  const cue = useCue();
  const zoan = cue.word('Zoan', 5);
  const mythical = cue.word('mythical', 5);
  const beasts = cue.word('beasts.', 5);

  const scale = useRamp(zoan - 3, zoan + 5, 0.6, 1.1, easeOutCubic);

  return (
    <>
      <Background tint="#131e12" dim={0.15} />
      <ActionLines angle={90} opacity={0.45} />

      {/* Beast Claw Scratches */}
      <AbsoluteFill style={{ transform: useShake(beasts, 20, 10) }}>
        <g transform="translate(540 850)">
          <circle cx={0} cy={0} r={280 * scale} fill="#1e381c" stroke="#2ed573" strokeWidth={10} opacity={0.6} />
          <path d="M -120 -150 L -60 160 M -40 -170 L 20 180 M 40 -160 L 100 150" stroke="#f5c538" strokeWidth={16} strokeLinecap="round" />
        </g>
      </AbsoluteFill>

      <Tag top={420} delay={zoan} color="#2ed573">DEVIL FRUIT CLASS #02</Tag>
      <SfxText x={540} y={540} delay={zoan} size={145} rotate={-3} color="#2ed573" outline={INK}>
        ZOAN
      </SfxText>
      <SfxText x={540} y={660} delay={zoan + 2} size={90} rotate={2} color={PAPER} outline={INK}>
        動物系 (ANIMAL BEASTS)
      </SfxText>

      <Tag top={1420} delay={zoan} color="#f5c538">HUMAN, BEAST & HYBRID FORMS</Tag>
      <Tag top={1520} delay={mythical} color={PAPER}>MASSIVE PHYSICAL BOOST & RAPID HEALING</Tag>
      <Tag top={1620} delay={beasts} color="#2ed573">CARNIVOROUS ZOANS GROW MORE SAVAGE IN COMBAT</Tag>

      <Flash at={zoan} strength={0.4} color="#2ed573" />
      <Sfx at={zoan} src="whoosh" volume={0.5} />
    </>
  );
};

/** Scene 07 (Line 6): Zoan Masters (Chopper, Rob Lucci, Kaido)
 *  "Seen in Chopper, Rob Lucci's leopard form, and Kaido's azure dragon." */
const ZoanMasters: React.FC = () => {
  const cue = useCue();
  const leopard = cue.word('leopard', 6);
  const dragon = cue.word('dragon.', 6);

  const t = useRamp(leopard - 3, leopard + 4, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#0f1a12" dim={0.2} />
      <ActionLines angle={0} opacity={0.4} />

      {/* Authentic High-Fidelity Zoan Showcase Component */}
      <ZoanMastersShowcase t={t} />

      <Tag top={1590} delay={dragon} color={PAPER}>STANDARD • ANCIENT • MYTHICAL ZOAN</Tag>
      <Tag top={1670} delay={dragon + 2} color="#f5c538">KAIDO (AZURE DRAGON) • CHOPPER (HUMAN) • LUCCI (LEOPARD)</Tag>

      <Flash at={dragon} strength={0.45} color="#0984e3" />
      <Sfx at={leopard} src="whoosh" volume={0.5} />
      <Sfx at={dragon} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 08 (Line 7): Logia Category Intro
 *  "And the rarest of all — Logia fruits, granting the power to create, control, and transform into a natural element." */
const LogiaIntro: React.FC = () => {
  const cue = useCue();
  const logia = cue.word('Logia', 7);
  const natural = cue.word('natural', 7);
  const element = cue.word('element.', 7);

  const scale = useRamp(logia - 3, logia + 5, 0.6, 1.12, easeOutCubic);

  return (
    <>
      <Background tint="#220e14" dim={0.15} />
      <SpeedLines cx={540} cy={820} inner={300} opacity={0.55} />

      {/* Floating Fruit Pedestal */}
      <FruitPedestal x={540} y={1140} radius={280} glowColor="#ff4757" />

      {/* Master 3D Mera Mera Flame Fruit Center Stage */}
      <MeraMeraFruit3D x={540} y={820} size={540 * scale} glow={1.2} />

      <Tag top={420} delay={logia} color="#ff4757">DEVIL FRUIT CLASS #03</Tag>
      <SfxText x={540} y={540} delay={logia} size={145} rotate={-3} color="#ff4757" outline={INK}>
        LOGIA
      </SfxText>
      <SfxText x={540} y={660} delay={logia + 2} size={90} rotate={2} color={PAPER} outline={INK}>
        自然系 (NATURAL ELEMENTS)
      </SfxText>

      <Tag top={1420} delay={logia} color="#ffa502">CREATE • CONTROL • TRANSFORM INTO NATURE</Tag>
      <Tag top={1520} delay={natural} color={PAPER}>INTANGIBLE BODIES IMMUNE TO NORMAL ATTACKS</Tag>
      <Tag top={1620} delay={element} color="#ff4757">REQUIRES ARMAMENT HAKI OR ELEMENTAL COUNTER TO HIT</Tag>

      <Flash at={logia} strength={0.45} color="#ff4757" />
      <Sfx at={logia} src="whoosh" volume={0.5} />
    </>
  );
};

/** Scene 09 (Line 8): Logia Masters (Ace Fire, Enel Lightning, Crocodile Sand)
 *  "Like Ace becoming fire, Enel commanding lightning, or Crocodile turning into sand." */
const LogiaMasters: React.FC = () => {
  const cue = useCue();
  const fire = cue.word('fire,', 8);
  const lightning = cue.word('lightning,', 8);
  const sand = cue.word('sand.', 8);

  const t = useRamp(fire - 3, fire + 4, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#1e0f14" dim={0.2} />
      <ActionLines angle={0} opacity={0.45} />

      {/* Authentic High-Fidelity Logia Trio Showcase (ref_image.png) */}
      <LogiaMastersShowcase t={t} />

      <Tag top={1590} delay={lightning} color="#6fe7ff">ONLY HAKI OR NATURAL WEAKNESSES CAN HIT THEM</Tag>
      <Tag top={1670} delay={sand} color="#f5cd79">PORTGAS D. ACE • GOD ENEL • SIR CROCODILE</Tag>

      <Flash at={lightning} strength={0.5} color="#6fe7ff" />
      <Sfx at={fire} src="whoosh" volume={0.5} />
      <Sfx at={lightning} src="boom" volume={0.7} />
    </>
  );
};

/** Scene 10 (Line 9): Grand Devil Fruit Collection
 *  "From controlling earthquakes to becoming fire itself, every fruit offers a different power." */
const GrandRecap: React.FC = () => {
  const cue = useCue();
  const power = cue.word('power.', 9);

  return (
    <>
      <Background tint="#0f101d" dim={0.15} />
      <SpeedLines cx={540} cy={920} inner={320} opacity={0.5} />

      {/* Master Devil Fruit Grand Wallpaper Collection (ref_chart.png) */}
      <FruitWallpaperGrand x={540} y={960} scale={1} />

      <Tag top={420} delay={0} color="#f5c538">PARAMECIA • ZOAN • LOGIA</Tag>
      <SfxText x={540} y={540} delay={power} size={115} rotate={-3} color="#f5c538" outline={INK}>
        ENDLESS POWERS!
      </SfxText>
      <Tag top={1520} delay={power} color={PAPER}>HUNDREDS OF FRUITS WAITING ACROSS THE SEAS</Tag>
      <Tag top={1620} delay={power + 2} color="#f5c538">WHICH POWER WOULD YOU SACRIFICE SWIMMING FOR?</Tag>

      <Flash at={power} strength={0.4} color="#ffd32a" />
      <Sfx at={power} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 11 (Line 10): Audience Choice Question & Outro
 *  "Which Devil Fruit would you choose?" */
const OutroQuestion: React.FC = () => {
  const cue = useCue();
  const choose = cue.word('choose?', 10);

  return (
    <>
      <Background tint="#0a0c16" dim={0.2} />
      <ActionLines angle={0} opacity={0.5} />

      {/* Floating Hero Fruits */}
      <FruitWallpaperGrand x={540} y={960} scale={0.92} />

      <Tag top={420} delay={0} color="#f5c538">YOUR ULTIMATE CHOICE</Tag>
      <SfxText x={540} y={540} delay={choose} size={115} rotate={-3} color={MANGA_SPOT} outline={INK}>
        WHICH DEVIL FRUIT
      </SfxText>
      <SfxText x={540} y={660} delay={choose + 3} size={145} rotate={2} color={PAPER} outline={INK}>
        WOULD YOU CHOOSE?
      </SfxText>

      {/* Series Endscreen HUD Card */}
      <Tag top={1460} delay={choose} color="#f5c538">NEXT UP: EPISODE 01 • GURA GURA NO MI</Tag>
      <Tag top={1560} delay={choose + 4} color={PAPER}>SUBSCRIBE FOR THE FULL DEVIL FRUIT SERIES</Tag>

      <Flash at={choose} strength={0.45} color="#f5c538" />
      <Sfx at={choose} src="boom" volume={0.7} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#0a0c16" />
    <FruitPedestal x={540} y={1050} radius={260} glowColor="#ffd700" />
    <GomuGomuFruit3D x={540} y={820} size={480} glow={1.2} levitate />
    <Title top={380} delay={2}>DEVIL FRUITS EXPLAINED</Title>
    <Tag top={1420} delay={4} color="#f5c538">UP NEXT: EPISODE 01 • GURA GURA NO MI (TREMOR FRUIT)</Tag>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: IntroTreasures },
    { line: 2, component: PowerAndCurse },
    { line: 3, component: ParameciaIntro },
    { line: 4, component: ParameciaMasters },
    { line: 5, component: ZoanIntro },
    { line: 6, component: ZoanMasters },
    { line: 7, component: LogiaIntro },
    { line: 8, component: LogiaMasters },
    { line: 9, component: GrandRecap },
    { line: 10, component: OutroQuestion },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'powers?', line: 0, boost: 1.4 },
    { word: 'Fruits.', line: 1, boost: 1.5 },
    { word: 'swim.', line: 2, boost: 1.5 },
    { word: 'Paramecia', line: 3, boost: 1.4 },
    { word: 'earthquakes,', line: 4, boost: 1.5 },
    { word: 'Zoan', line: 5, boost: 1.4 },
    { word: 'dragon.', line: 6, boost: 1.5 },
    { word: 'Logia', line: 7, boost: 1.5 },
    { word: 'fire,', line: 8, boost: 1.4 },
    { word: 'lightning,', line: 8, boost: 1.5 },
    { word: 'power.', line: 9, boost: 1.5 },
    { word: 'choose?', line: 10, boost: 1.6 },
  ],
});
