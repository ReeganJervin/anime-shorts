import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import guraConfig from '../../../videos/op-gura-gura/config.json';
import guraTiming from '../../../videos/op-gura-gura/timing.json';
import {
  ActionLines,
  Background,
  Flash,
  FruitPedestal,
  GuraGuraFruit,
  INK,
  ImpactStar,
  IslandTilt,
  MANGA_SPOT,
  Murakumogiri,
  PAPER,
  QuakeAirCrack,
  Sfx,
  SfxText,
  SpeedLines,
  Tag,
  Title,
  TsunamiWave,
  Whitebeard,
  defineVideo,
  easeOutCubic,
  useCue,
  useRamp,
  useShake,
  type Timing,
} from '../../kit';
import {
  PresenterAvatar,
  getPresenterSpeechState,
  type AvatarExpression,
} from './avatar/PresenterAvatar';

const timing = guraTiming as Timing;
const wideConfig = {
  ...guraConfig,
  style: 'anime' as const,
  format: 'wide' as const,
  cta: false,
};
const voiceDelay = (guraConfig as { voiceDelay?: number }).voiceDelay ?? 0.4;

// Native 1920x1080 focal point shifted slightly right of center so the bottom-left
// presenter avatar (x: 24..408) stays completely unobstructed.
const STAGE_X = 1090;
const STAGE_Y = 470;

/** Scene 01 (Line 0): The World-Shaking Hook */
const Hook: React.FC = () => {
  const cue = useCue();
  const shake = cue.word('shake', 0);
  const world = cue.word('world', 0);
  const fists = cue.word('fists', 0);
  const crackProgress = useRamp(fists - 2, fists + 8, 0, 1, easeOutCubic);
  const shakeAmount = useShake(fists, 24, 14);

  return (
    <>
      <Background tint="#0d111a" dim={0.2} />
      <ActionLines angle={0} opacity={useRamp(world - 4, world + 6) * 0.5} />
      <AbsoluteFill style={{ transform: shakeAmount }}>
        <Whitebeard x={STAGE_X} y={590} size={620} pose="punch" quakeFist coat bandana />
        {crackProgress > 0.01 && (
          <QuakeAirCrack cx={STAGE_X - 85} cy={660} radius={440} progress={crackProgress} />
        )}
      </AbsoluteFill>
      <Tag top={58} x={STAGE_X} delay={shake} color="#f5c538">
        DEVIL FRUITS EXPLAINED • EPISODE 01
      </Tag>
      <SfxText x={STAGE_X} y={205} delay={fists} size={96} rotate={-2.5} color={MANGA_SPOT} outline={INK}>
        SHAKE THE WORLD!
      </SfxText>
      <Flash at={fists} strength={0.35} color="#6fe7ff" />
      <Sfx at={shake} src="whoosh" volume={0.5} />
      <Sfx at={fists} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 02 (Line 1): Introduce the Devil Fruit */
const FruitIntro: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const piece = cue.word('Piece', 1);
  const power = cue.word('power', 1);
  const gura = cue.word('Gura', 1);
  const fruit = cue.word('Fruit', 1);

  const rot = Math.sin(frame / 12) * 6;
  const fruitScale = useRamp(piece, power + 6, 0.5, 1.05, easeOutCubic);
  const cardOpacity = useRamp(gura - 2, fruit + 4, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#09131e" dim={0.15} />
      <SpeedLines cx={820} cy={470} inner={290} opacity={useRamp(gura - 4, gura + 6) * 0.45} />
      <FruitPedestal x={820} y={710} radius={230} />
      <GuraGuraFruit x={820} y={460} size={460 * fruitScale} glow={1} rotate={rot} levitate />
      <SfxText x={820} y={180} delay={gura} size={86} rotate={-2} color={PAPER} outline={INK}>
        グラグラの実
      </SfxText>

      {/* Landscape Devil Fruit data panel on the right */}
      <div
        style={{
          position: 'absolute',
          top: 230,
          right: 84,
          width: 560,
          background: 'rgba(14, 18, 28, 0.92)',
          border: '3px solid #6fe7ff',
          borderRadius: 22,
          padding: '26px 30px',
          boxShadow: '0 0 36px rgba(111, 231, 255, 0.25)',
          opacity: cardOpacity,
          fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 900, color: '#f5c538', letterSpacing: 2.5 }}>
          DEVIL FRUITS EXPLAINED • EPISODE 01
        </div>
        <div style={{ fontSize: 38, fontWeight: 900, color: '#ffffff', marginTop: 8 }}>
          Gura Gura no Mi
        </div>
        <div style={{ fontSize: 20, fontWeight: 700, color: '#6fe7ff', marginTop: 4 }}>
          Tremor-Tremor Fruit • Paramecia (超人系)
        </div>
        <div style={{ height: 2, background: 'rgba(111, 231, 255, 0.25)', margin: '16px 0' }} />
        <div style={{ fontSize: 17, color: '#d6e2f5', lineHeight: 1.5 }}>
          <div><strong style={{ color: '#f5c538' }}>Ability:</strong> Seismic Vibrations &amp; Shockwaves</div>
          <div style={{ marginTop: 6 }}><strong style={{ color: '#f5c538' }}>Former User:</strong> Edward Newgate (Whitebeard)</div>
          <div style={{ marginTop: 6 }}><strong style={{ color: '#f5c538' }}>Threat:</strong> Power to Destroy the World</div>
        </div>
      </div>

      <Flash at={gura} strength={0.35} color="#6fe7ff" />
      <Sfx at={gura} src="whoosh" volume={0.5} />
      <Sfx at={fruit} src="boom" volume={0.6} />
    </>
  );
};

/** Scene 03 (Line 2): Introduce the User */
const UserIntro: React.FC = () => {
  const cue = useCue();
  const edward = cue.word('Edward', 2);
  const newgate = cue.word('Newgate', 2);
  const whitebeard = cue.word('Whitebeard', 2);
  const wbScale = useRamp(edward - 4, newgate + 4, 0.85, 1, easeOutCubic);

  return (
    <>
      <Background tint="#141118" dim={0.2} />
      <ActionLines angle={0} opacity={useRamp(whitebeard - 4, whitebeard + 4) * 0.35} />
      <AbsoluteFill style={{ transform: useShake(whitebeard, 16, 10) }}>
        <Whitebeard x={STAGE_X} y={590} size={620} scale={wbScale} coat bandana />
      </AbsoluteFill>
      <GuraGuraFruit x={1560} y={320} size={220} glow={0.85} rotate={-10} levitate={false} />
      <Tag top={58} x={STAGE_X} delay={edward} color="#f5c538">
        FORMER WIELDER: EDWARD NEWGATE
      </Tag>
      <SfxText x={STAGE_X} y={205} delay={whitebeard} size={105} rotate={-2.5} color={MANGA_SPOT} outline={INK}>
        WHITEBEARD
      </SfxText>
      <Flash at={whitebeard} strength={0.35} color={MANGA_SPOT} />
      <Sfx at={edward} src="whoosh" volume={0.45} />
      <Sfx at={whitebeard} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 04 (Line 3): Vibrations and Shockwaves Mechanics */
const VibrationsIntro: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const vibrations = cue.word('vibrations', 3);
  const shockwaves = cue.word('shockwaves', 3);
  const rot = Math.sin(frame / 6) * 9;
  const vibPulse = Math.sin(frame / 2) * 10;

  return (
    <>
      <Background tint="#0a1422" dim={0.15} />
      <SpeedLines cx={STAGE_X} cy={STAGE_Y + 40} inner={260} opacity={0.55} />
      <AbsoluteFill style={{ transform: `translateX(${vibPulse}px)` }}>
        <GuraGuraFruit x={STAGE_X} y={STAGE_Y + 40} size={460} glow={1.2} rotate={rot} levitate />
      </AbsoluteFill>
      <Tag top={58} x={STAGE_X} delay={vibrations} color="#f5c538">
        CORE DEVIL FRUIT MECHANIC
      </Tag>
      <SfxText x={STAGE_X} y={195} delay={vibrations} size={96} rotate={-2.5} color={PAPER} outline={INK}>
        VIBRATIONS &amp; SHOCKWAVES!
      </SfxText>
      <Flash at={shockwaves} strength={0.38} color="#6fe7ff" />
      <Sfx at={vibrations} src="whoosh" volume={0.5} />
      <Sfx at={shockwaves} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 05 (Line 4): Cracking the Air */
const CrackAir: React.FC = () => {
  const cue = useCue();
  const crack = cue.word('crack', 4);
  const air = cue.word('air', 4);
  const destruction = cue.word('destruction', 4);
  const crackProgress = useRamp(crack - 1, air + 8, 0, 1, easeOutCubic);
  const shakeAmount = useShake(crack, 28, 16);

  return (
    <>
      <Background tint="#0a101d" dim={0.25} />
      <ImpactStar x={STAGE_X - 85} y={640} at={crack} size={860} color="#6fe7ff" />
      <AbsoluteFill style={{ transform: shakeAmount }}>
        <Whitebeard x={STAGE_X} y={580} size={620} pose="punch" quakeFist coat bandana />
        {crackProgress > 0.01 && (
          <QuakeAirCrack cx={STAGE_X - 85} cy={640} radius={460} progress={crackProgress} />
        )}
      </AbsoluteFill>
      <Tag top={58} x={STAGE_X} delay={crack} color="#f5c538">
        DEMONSTRATION #01 • SHATTERS SPACE
      </Tag>
      <SfxText x={STAGE_X} y={205} delay={crack} size={102} rotate={-3} color={PAPER} outline={INK}>
        CRACK THE AIR!
      </SfxText>
      <Flash at={crack} strength={0.45} color="#c8f0ff" />
      <Flash at={destruction} strength={0.3} color={MANGA_SPOT} />
      <Sfx at={crack} src="boom" volume={0.7} />
      <Sfx at={destruction} src="boom" volume={0.6} />
    </>
  );
};

/** Scene 06 (Line 5): Seaquakes and Tsunamis */
const SeaquakesTsunamis: React.FC = () => {
  const cue = useCue();
  const ground = cue.word('ground', 5);
  const seaquakes = cue.word('seaquakes', 5);
  const tsunamis = cue.word('tsunamis', 5);
  const waveRise = useRamp(seaquakes - 2, tsunamis + 8, 0, 1, easeOutCubic);
  const shakeAmount = useShake(tsunamis, 24, 14);

  return (
    <>
      <Background tint="#0b1726" dim={0.15} />
      <ActionLines angle={90} opacity={useRamp(seaquakes, tsunamis) * 0.35} />
      <AbsoluteFill style={{ transform: shakeAmount }}>
        <TsunamiWave progress={waveRise} height={720} />
        <Whitebeard x={STAGE_X} y={620} size={560} coat bandana />
      </AbsoluteFill>
      <Tag top={58} x={STAGE_X} delay={ground} color="#f5c538">
        DEMONSTRATION #02 • OCEAN-SPLITTING POWER
      </Tag>
      <SfxText x={STAGE_X} y={205} delay={tsunamis} size={108} rotate={2.5} color={MANGA_SPOT} outline={INK}>
        SEAQUAKES &amp; TSUNAMIS!
      </SfxText>
      <Flash at={tsunamis} strength={0.38} color="#6fe7ff" />
      <Sfx at={seaquakes} src="whoosh" volume={0.55} />
      <Sfx at={tsunamis} src="boom" volume={0.7} />
    </>
  );
};

/** Scene 07 (Line 6): Island Tilting */
const IslandTilting: React.FC = () => {
  const cue = useCue();
  const tilt = cue.word('tilt', 6);
  const island = cue.word('island', 6);
  const tiltAngle = useRamp(tilt - 2, island + 6, 0, 22, easeOutCubic);
  const shakeAmount = useShake(tilt, 24, 12);

  return (
    <>
      <Background tint="#101522" dim={0.2} />
      <AbsoluteFill style={{ transform: shakeAmount }}>
        <IslandTilt angle={tiltAngle} debris />
        <Whitebeard x={STAGE_X} y={590} size={580} pose="punch" quakeFist coat bandana />
      </AbsoluteFill>
      <Tag top={58} x={STAGE_X} delay={tilt} color="#f5c538">
        DEMONSTRATION #03 • TECTONIC DISPLACEMENT
      </Tag>
      <SfxText x={STAGE_X} y={205} delay={island} size={96} rotate={tiltAngle > 10 ? -8 : -2} color={PAPER} outline={INK}>
        TILTING THE ISLAND!
      </SfxText>
      <Flash at={island} strength={0.35} color="#c8f0ff" />
      <Sfx at={tilt} src="whoosh" volume={0.5} />
      <Sfx at={island} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 08 (Line 7): Weapon Enhancement */
const WeaponEnhancement: React.FC = () => {
  const cue = useCue();
  const mura = cue.word('Murakumogiri', 7);
  const quake = cue.word('quake', 7);
  const strike = cue.word('strike', 7);
  const weaponScale = useRamp(mura - 4, quake + 4, 0.75, 1, easeOutCubic);
  const charged = useCurrentFrame() >= quake;

  return (
    <>
      <Background tint="#141018" dim={0.2} />
      <SpeedLines cx={STAGE_X} cy={520} inner={260} opacity={useRamp(strike - 4, strike + 4) * 0.45} />
      <ImpactStar x={STAGE_X} y={500} at={strike} size={820} color={MANGA_SPOT} />
      <AbsoluteFill style={{ transform: useShake(strike, 24, 14) }}>
        <Murakumogiri x={STAGE_X - 40} y={540} size={760} angle={-32} quakeCharge={charged} scale={weaponScale} />
      </AbsoluteFill>
      <Tag top={58} x={STAGE_X} delay={mura} color="#f5c538">
        DEMONSTRATION #04 • MURAKUMOGIRI
      </Tag>
      <SfxText x={STAGE_X} y={205} delay={mura} size={96} rotate={-2.5} color={PAPER} outline={INK}>
        WEAPON COATING
      </SfxText>
      <Flash at={strike} strength={0.4} color="#c8f0ff" />
      <Sfx at={mura} src="whoosh" volume={0.5} />
      <Sfx at={strike} src="boom" volume={0.7} />
    </>
  );
};

/** Scene 09 (Line 8): Power to Destroy the World */
const DestroyWorld: React.FC = () => {
  const cue = useCue();
  const feared = cue.word('feared', 8);
  const power = cue.word('power', 8);
  const destroy = cue.word('destroy', 8);
  const crackProgress = useRamp(destroy - 2, destroy + 10, 0, 1, easeOutCubic);

  return (
    <>
      <Background tint="#130e18" dim={0.25} />
      <ActionLines angle={0} opacity={useRamp(power - 2, destroy + 4) * 0.45} />
      <AbsoluteFill style={{ transform: useShake(destroy, 24, 14) }}>
        <GuraGuraFruit x={STAGE_X} y={520} size={460} glow={1.3} levitate />
        {crackProgress > 0.01 && (
          <QuakeAirCrack cx={STAGE_X} cy={520} radius={440} progress={crackProgress} />
        )}
      </AbsoluteFill>
      <Tag top={58} x={STAGE_X} delay={feared} color={MANGA_SPOT}>
        THE STRONGEST PARAMECIA IN ONE PIECE
      </Tag>
      <SfxText x={STAGE_X} y={205} delay={destroy} size={96} rotate={-2} color={MANGA_SPOT} outline={INK}>
        POWER TO DESTROY THE WORLD!
      </SfxText>
      <Flash at={destroy} strength={0.4} color={MANGA_SPOT} />
      <Sfx at={destroy} src="boom" volume={0.65} />
    </>
  );
};

/** Scene 10 (Line 9): Audience Question */
const OutroQuestion: React.FC = () => {
  const cue = useCue();
  const dare = cue.word('dare', 9);
  const eat = cue.word('eat', 9);
  const fruit = cue.word('Fruit', 9);

  return (
    <>
      <Background tint="#08101a" dim={0.2} />
      <SpeedLines cx={STAGE_X} cy={500} inner={260} opacity={0.45} />
      <FruitPedestal x={STAGE_X} y={710} radius={230} />
      <GuraGuraFruit x={STAGE_X} y={480} size={450} glow={1.2} levitate />
      <Tag top={58} x={STAGE_X} delay={dare} color="#f5c538">
        DEVIL FRUITS EXPLAINED • EPISODE 01
      </Tag>
      <SfxText x={STAGE_X} y={205} delay={eat} size={96} rotate={-2} color={PAPER} outline={INK}>
        WOULD YOU EAT IT?
      </SfxText>
      <Flash at={eat} strength={0.3} color="#6fe7ff" />
      <Sfx at={eat} src="whoosh" volume={0.5} />
      <Sfx at={fruit} src="boom" volume={0.55} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#080e18" />
    <FruitPedestal x={STAGE_X} y={710} radius={220} />
    <GuraGuraFruit x={STAGE_X} y={480} size={420} glow={1} levitate />
    <Title top={140} delay={2}>
      ONE PIECE: DEVIL FRUITS
    </Title>
  </>
);

const wideGuraVideo = defineVideo({
  config: wideConfig as Parameters<typeof defineVideo>[0]['config'],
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

export const GURA_TEST_WIDTH = wideGuraVideo.width;
export const GURA_TEST_HEIGHT = wideGuraVideo.height;
export const GURA_TEST_FPS = wideGuraVideo.fps;
export const GURA_TEST_FRAMES = wideGuraVideo.durationInFrames;

const expressionForLine = (line: number): AvatarExpression => {
  if (line === 0 || line === 3 || line === 9) return 'excited';
  if (line === 4 || line === 6 || line === 8) return 'surprised';
  return 'normal';
};

/**
 * First test composition:
 * Native 1920x1080 landscape Devil Fruit video with the simple PresenterAvatar
 * pinned in the bottom-left corner (~20% width = 384px).
 */
export const GuraGuraPresenterTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const speech = getPresenterSpeechState(timing, frame, fps, voiceDelay);
  const expression = expressionForLine(speech.activeLine);
  const WideVideo = wideGuraVideo.component;

  return (
    <AbsoluteFill data-gura-presenter-stage>
      {/* Keep bottom subtitles clear of the bottom-left PresenterAvatar */}
      <style>{`
        [data-gura-presenter-stage] div[style*="bottom: 70px"] {
          left: 440px !important;
          right: 70px !important;
        }
      `}</style>
      {/* Full-screen 1920x1080 Devil Fruit explainer scenes + voice + music + captions */}
      <WideVideo slug="op-gura-gura" />

      {/* Top-left series header */}
      <div
        style={{
          position: 'absolute',
          top: 28,
          left: 32,
          zIndex: 25,
          padding: '10px 18px',
          borderRadius: 14,
          background: 'rgba(10, 15, 26, 0.86)',
          border: '2px solid rgba(111, 231, 255, 0.45)',
          fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 900, color: '#6fe7ff', letterSpacing: '0.12em' }}>
          ONE PIECE EXPLAINER
        </div>
        <div style={{ fontSize: 20, fontWeight: 900, color: '#ffffff', marginTop: 2 }}>
          Gura Gura no Mi
        </div>
      </div>

      {/* Bottom-left PresenterAvatar occupying ~20% of screen width (384px / 1920px) */}
      <div
        style={{
          position: 'absolute',
          left: 24,
          bottom: 0,
          width: 384,
          height: 442,
          zIndex: 25,
        }}
      >
        <PresenterAvatar
          expression={expression}
          mouthShape={speech.mouthShape}
          speaking={speech.speaking}
          lookX={0.28}
          showBadge
          badgeText="PRESENTER"
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    </AbsoluteFill>
  );
};
