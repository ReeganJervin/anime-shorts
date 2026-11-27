import React from 'react';
import {
  AbsoluteFill,
  ActionLines,
  AmputateSlice,
  Background,
  DevilFruitCard,
  Flash,
  FruitPedestal,
  INK,
  ImpactStar,
  KRoomStrike,
  LawRoom,
  MANGA_SPOT,
  OpeOpeFruit,
  PAPER,
  RRoomSphere,
  Sfx,
  SfxText,
  ShamblesSwap,
  SpeedLines,
  Tag,
  TaktLevitation,
  Title,
  TrafalgarLaw,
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
// ONE PIECE: DEVIL FRUITS EXPLAINED — EPISODE 04
// Subject: Ope Ope no Mi (Op-Op Fruit)
// Wielder: Trafalgar D. Water Law (Surgeon of Death)
// ============================================================================

/** Scene 01 (Line 0): The Operating Room
 *  "In One Piece, one Devil Fruit turns the battlefield into an operating room!" */
const OperatingRoomHook: React.FC = () => {
  const cue = useCue();
  const battlefield = cue.word('battlefield', 0);
  const operating = cue.word('operating', 0);
  const room = cue.word('room', 0);

  const roomExpand = useRamp(battlefield, room + 8, 0.25, 1, easeOutCubic);

  return (
    <>
      <Background tint="#071320" dim={0.25} />
      <LawRoom progress={roomExpand} />
      <TrafalgarLaw x={540} y={1060} size={760} pose="room" expression="serious" />

      <Tag top={410} delay={battlefield} color="#f5c538">DEVIL FRUITS EXPLAINED • EPISODE 04</Tag>
      <SfxText x={540} y={535} delay={operating} size={96} rotate={-2} color={PAPER} outline={INK}>
        OPERATE ON SPACE!
      </SfxText>
      <Tag top={1600} delay={room} color="#6fe7ff">THE BATTLEFIELD IS HIS OPERATING ROOM</Tag>

      <Flash at={room} strength={0.35} color="#6fe7ff" />
      <Sfx at={operating} src="whoosh" volume={0.5} />
      <Sfx at={room} src="boom" volume={0.55} />
    </>
  );
};

/** Scene 02 (Line 1): Fruit Introduction & User Reveal
 *  "This is the Ope Ope no Mi — the Op-Op Fruit, eaten by Trafalgar D. Water Law!" */
const FruitIntro: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const ope = cue.word('Ope', 1);
  const opOp = cue.word('Op-Op', 1);
  const trafalgar = cue.word('Trafalgar', 1);
  const law = cue.word('Law', 1);

  const rot = Math.sin(frame / 12) * 5;
  const fruitScale = useRamp(ope - 4, opOp + 6, 0.65, 1.08, easeOutCubic);
  const cardOpacity = useRamp(ope, opOp + 4, 0, 1, easeOutCubic);
  const lawScale = useRamp(trafalgar - 2, law + 4, 0.85, 1, easeOutCubic);

  return (
    <>
      <Background tint="#071524" dim={0.2} />
      <SpeedLines cx={540} cy={720} inner={340} opacity={useRamp(opOp - 4, opOp + 6) * 0.45} />

      <FruitPedestal x={320} y={980} radius={220} />
      <OpeOpeFruit x={320} y={710} size={430 * fruitScale} glow={1.15} rotate={rot} />

      <TrafalgarLaw x={740} y={840} size={560} scale={lawScale} pose="sword" expression="smirk" />

      <SfxText x={540} y={390} delay={ope} size={115} rotate={-2} color={PAPER} outline={INK}>
        オペオペの実
      </SfxText>

      <DevilFruitCard
        top={1300}
        episode="DEVIL FRUITS EXPLAINED • EPISODE 04"
        jpName="オペオペの実"
        enName="OP-OP FRUIT"
        type="PARAMECIA TYPE (超人系)"
        ability="SPATIAL OPERATING ROOM"
        user="TRAFALGAR D. WATER LAW"
        wielderTitle="CURRENT USER"
        threat="SURGEON OF DEATH"
        glowColor="#6fe7ff"
        opacity={cardOpacity}
      />

      <Flash at={law} strength={0.35} color="#6fe7ff" />
      <Sfx at={ope} src="whoosh" volume={0.5} />
      <Sfx at={law} src="boom" volume={0.6} />
    </>
  );
};

/** Scene 03a (Line 2): ROOM
 *  "It's a Paramecia-type Devil Fruit that allows Law to create a special space called ROOM." */
const RoomScene: React.FC = () => {
  const cue = useCue();
  const paramecia = cue.word('Paramecia-type', 2);
  const create = cue.word('create', 2);
  const room = cue.word('ROOM', 2);

  const expand = useRamp(create - 2, room + 8, 0.2, 1, easeOutCubic);

  return (
    <>
      <Background tint="#061626" dim={0.22} />
      <LawRoom progress={expand} />
      <TrafalgarLaw x={540} y={1080} size={660} pose="room" expression="serious" />

      <Tag top={400} delay={paramecia} color="#f5c538">PARAMECIA-TYPE DEVIL FRUIT</Tag>
      <SfxText x={540} y={530} delay={room} size={150} rotate={-2} color="#6fe7ff" outline={INK}>
        ROOM!
      </SfxText>
      <Tag top={1600} delay={room} color={PAPER}>ルーム • SPATIAL OPERATING SPHERE</Tag>

      <Flash at={room} strength={0.4} color="#6fe7ff" />
      <Sfx at={room} src="whoosh" volume={0.6} />
    </>
  );
};

/** Scene 03b (Line 3): Shambles
 *  "Inside this sphere, Law can control the position of people and objects —
 *   with Shambles, he can instantly swap their locations!" */
const ShamblesScene: React.FC = () => {
  const cue = useCue();
  const sphere = cue.word('sphere', 3);
  const shambles = cue.word('Shambles', 3);
  const swap = cue.word('swap', 3);

  const swapProgress = useRamp(shambles - 2, swap + 6, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#07182b" dim={0.25} />
      <LawRoom progress={1} />
      <AbsoluteFill style={{ transform: useShake(swap, 14, 7) }}>
        <ShamblesSwap progress={swapProgress} />
      </AbsoluteFill>

      <Tag top={400} delay={sphere} color="#6fe7ff">SIGNATURE TECHNIQUE #01</Tag>
      <SfxText x={540} y={525} delay={shambles} size={135} rotate={-3} color={PAPER} outline={INK}>
        SHAMBLES!
      </SfxText>
      <Tag top={1600} delay={swap} color="#f5c538">シャンブルズ • INSTANT POSITION SWAP</Tag>

      <Flash at={swap} strength={0.35} color="#6fe7ff" />
      <Sfx at={swap} src="whoosh" volume={0.6} />
    </>
  );
};

/** Scene 04a (Line 4): Amputate
 *  "With Amputate, he can slice targets apart without the usual injury!" */
const AmputateScene: React.FC = () => {
  const cue = useCue();
  const amputate = cue.word('Amputate', 4);
  const slice = cue.word('slice', 4);
  const injury = cue.word('injury', 4);

  const cutProgress = useRamp(slice - 2, injury + 6, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#061422" dim={0.25} />
      <LawRoom progress={1} />
      <SpeedLines cx={540} cy={960} inner={260} opacity={useRamp(slice - 4, slice + 4) * 0.4} />
      <AmputateSlice progress={cutProgress} />

      <Tag top={400} delay={amputate} color="#6fe7ff">SIGNATURE TECHNIQUE #02</Tag>
      <SfxText x={540} y={525} delay={amputate} size={130} rotate={-3} color={PAPER} outline={INK}>
        AMPUTATE!
      </SfxText>
      <Tag top={1600} delay={injury} color={MANGA_SPOT}>アンピュテート • SPATIAL SEPARATION</Tag>

      <Flash at={slice} strength={0.4} color="#6fe7ff" />
      <Sfx at={slice} src="whoosh" volume={0.65} />
    </>
  );
};

/** Scene 04b (Line 5): Takt
 *  "And with Takt, he can lift and control massive objects!" */
const TaktScene: React.FC = () => {
  const cue = useCue();
  const takt = cue.word('Takt', 5);
  const lift = cue.word('lift', 5);
  const massive = cue.word('massive', 5);

  const liftProgress = useRamp(takt - 2, massive + 8, 0.1, 1, easeOutCubic);

  return (
    <>
      <Background tint="#071524" dim={0.25} />
      <LawRoom progress={1} />
      <AbsoluteFill style={{ transform: useShake(massive, 16, 8) }}>
        <TaktLevitation progress={liftProgress} />
      </AbsoluteFill>

      <Tag top={400} delay={takt} color="#6fe7ff">SIGNATURE TECHNIQUE #03</Tag>
      <SfxText x={540} y={525} delay={takt} size={145} rotate={2} color={PAPER} outline={INK}>
        TAKT!
      </SfxText>
      <Tag top={1600} delay={lift} color="#f5c538">タクト • TELEKINETIC LEVITATION</Tag>

      <Flash at={lift} strength={0.3} color="#6fe7ff" />
      <Sfx at={takt} src="whoosh" volume={0.55} />
    </>
  );
};

/** Scene 05a (Line 6): Awakening — K-ROOM
 *  "His awakened ability, K-ROOM, coats his sword so it passes through solid targets
 *   and strikes from the inside!" */
const KRoomScene: React.FC = () => {
  const cue = useCue();
  const awakened = cue.word('awakened', 6);
  const kRoom = cue.word('K-ROOM', 6);
  const sword = cue.word('sword', 6);
  const inside = cue.word('inside', 6);

  const strikeProgress = useRamp(sword - 2, inside + 8, 0.1, 1, easeOutCubic);

  return (
    <>
      <Background tint="#061930" dim={0.22} />
      <ActionLines angle={0} opacity={useRamp(inside - 4, inside + 6) * 0.5} />
      <ImpactStar x={680} y={960} at={inside} size={900} color="#38b6ff" />

      <AbsoluteFill style={{ transform: useShake(inside, 26, 14) }}>
        <TrafalgarLaw x={250} y={980} size={560} pose="sword" expression="serious" kRoom />
        <KRoomStrike progress={strikeProgress} />
      </AbsoluteFill>

      <Tag top={400} delay={awakened} color="#f5c538">DEVIL FRUIT AWAKENING</Tag>
      <SfxText x={540} y={525} delay={kRoom} size={140} rotate={-2} color="#6fe7ff" outline={INK}>
        K-ROOM!
      </SfxText>
      <Tag top={1600} delay={inside} color={MANGA_SPOT}>INTERNAL SHOCKWAVE STRIKE</Tag>

      <Flash at={inside} strength={0.5} color="#6fe7ff" />
      <Sfx at={kRoom} src="whoosh" volume={0.5} />
      <Sfx at={inside} src="boom" volume={0.7} />
    </>
  );
};

/** Scene 05b (Line 7): Awakening — R-ROOM
 *  "And with R-ROOM, he can attach a room to a target and apply special effects!" */
const RRoomScene: React.FC = () => {
  const cue = useCue();
  const rRoom = cue.word('R-ROOM', 7);
  const attach = cue.word('attach', 7);
  const effects = cue.word('effects', 7);

  const sphereProgress = useRamp(rRoom - 2, effects + 6, 0.2, 1, easeOutCubic);

  return (
    <>
      <Background tint="#071526" dim={0.25} />
      <RRoomSphere progress={sphereProgress} />

      <Tag top={400} delay={rRoom} color="#f5c538">AWAKENED APPLICATION</Tag>
      <SfxText x={540} y={525} delay={rRoom} size={140} rotate={2} color="#6fe7ff" outline={INK}>
        R-ROOM!
      </SfxText>
      <Tag top={1600} delay={attach} color={PAPER}>ATTACHES SPATIAL FIELD TO TARGET</Tag>

      <Flash at={attach} strength={0.35} color="#6fe7ff" />
      <Sfx at={rRoom} src="whoosh" volume={0.55} />
    </>
  );
};

/** Scene 06 (Line 8): The Stamina Cost
 *  "But these incredible abilities come at a cost: they consume enormous amounts of stamina!" */
const StaminaCostScene: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const cost = cue.word('cost', 8);
  const enormous = cue.word('enormous', 8);
  const stamina = cue.word('stamina', 8);

  const flickerOpacity = Math.max(0.15, 0.7 - (frame % 8) * 0.08);

  return (
    <>
      <Background tint="#140c18" dim={0.3} />
      <div style={{ opacity: flickerOpacity }}>
        <LawRoom progress={0.85} />
      </div>
      <TrafalgarLaw x={540} y={1080} size={740} pose="kneel" expression="exhausted" />

      <Tag top={400} delay={cost} color={MANGA_SPOT}>MAJOR DRAWBACK</Tag>
      <SfxText x={540} y={530} delay={stamina} size={120} rotate={-2} color={MANGA_SPOT} outline={INK}>
        STAMINA DRAIN!
      </SfxText>
      <Tag top={1600} delay={enormous} color={PAPER}>AWAKENING TAXES THE BODY</Tag>

      <Sfx at={cost} src="whoosh" volume={0.4} />
    </>
  );
};

/** Scene 07 (Line 9): Final Impact
 *  "The power to operate on space itself — that's the terrifying ability of the Op-Op Fruit!" */
const FinalImpact: React.FC = () => {
  const cue = useCue();
  const space = cue.word('space', 9);
  const opOp = cue.word('Op-Op', 9);
  const fruit = cue.word('Fruit', 9);

  return (
    <>
      <Background tint="#061424" dim={0.22} />
      <LawRoom progress={1} />
      <TrafalgarLaw x={540} y={1050} size={760} pose="sword" expression="smirk" kRoom />

      <Tag top={400} delay={space} color="#6fe7ff">ONE PIECE • OPE OPE NO MI</Tag>
      <SfxText x={540} y={530} delay={opOp} size={110} rotate={-2} color={PAPER} outline={INK}>
        SURGEON OF DEATH!
      </SfxText>
      <Tag top={1600} delay={fruit} color="#f5c538">THE OP-OP FRUIT</Tag>

      <Flash at={opOp} strength={0.4} color="#6fe7ff" />
      <Sfx at={opOp} src="boom" volume={0.6} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#061424" />
    <FruitPedestal x={540} y={1060} radius={260} />
    <OpeOpeFruit x={540} y={810} size={460} glow={1.1} />
    <Title top={380} delay={2}>ONE PIECE: DEVIL FRUITS</Title>
    <Tag top={1430} delay={4} color="#f5c538">OPE OPE NO MI • OP-OP FRUIT</Tag>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: OperatingRoomHook },
    { line: 1, component: FruitIntro },
    { line: 2, component: RoomScene },
    { line: 3, component: ShamblesScene },
    { line: 4, component: AmputateScene },
    { line: 5, component: TaktScene },
    { line: 6, component: KRoomScene },
    { line: 7, component: RRoomScene },
    { line: 8, component: StaminaCostScene },
    { line: 9, component: FinalImpact },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'room', line: 0, boost: 1.45 },
    { word: 'Law', line: 1, boost: 1.5 },
    { word: 'ROOM', line: 2, boost: 1.5 },
    { word: 'swap', line: 3, boost: 1.45 },
    { word: 'slice', line: 4, boost: 1.5 },
    { word: 'Takt', line: 5, boost: 1.4 },
    { word: 'inside', line: 6, boost: 1.65 },
    { word: 'R-ROOM', line: 7, boost: 1.4 },
    { word: 'cost', line: 8, boost: 1.1 },
    { word: 'Op-Op', line: 9, boost: 1.55 },
  ],
});
