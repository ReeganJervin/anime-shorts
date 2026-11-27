import React from 'react';
import {
  AbsoluteFill, ActionLines, Aura, AuraBlade, AuraBlast, Background, Burst, Flash, Flickers, Gon, Handle, Hand,
  INK, ImpactStar, Inflow, LETTER_FONT, MANGA_SPOT, Meter, NenChart, PAPER, Panel, PopSymbol, SFX_FONT,
  Screentone, Sfx, SfxText, Sparkles, SpeedLines, Stage, Tag, Threads, Title, type VideoConfig, defineVideo, easeOutCubic,
  interpolate, panelRect, useCue, useCurrentFrame, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Manga-panel explainer: Hunter x Hunter's Nen System in 60 seconds.
// Scenes with `panel: false` lay out their own <Panel>s; others get one full-page panel.

/** Controlled Ten/Ren aura rings flowing around a fighter silhouette. */
const AuraFlowFigure: React.FC<{ progress: number }> = ({ progress }) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 4) * 0.04;
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {[0, 1, 2].map((i) => {
        const r = 190 + i * 70;
        const dash = 40 + i * 18;
        return (
          <ellipse
            key={i}
            cx={540}
            cy={1090}
            rx={r * pulse}
            ry={(r + 120) * pulse}
            fill="none"
            stroke={i === 1 ? MANGA_SPOT : INK}
            strokeWidth={7 - i}
            strokeDasharray={`${dash} 22`}
            strokeDashoffset={frame * (i % 2 === 0 ? 5 : -4)}
            opacity={interpolate(progress, [i * 0.2, i * 0.2 + 0.3], [0, 0.85], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
          />
        );
      })}
    </svg>
  );
};

/** Manipulation: puppet threads & control antenna above silhouettes. */
const ManipulationVisual: React.FC<{ progress: number }> = ({ progress }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 6) * 14 * progress;
  const targets = [280, 540, 800];
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {/* Control crossbars */}
      <line x1={380} y1={1130} x2={700} y2={1130} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${sway * 0.25} 540 1130)`} />
      <line x1={540} y1={1070} x2={540} y2={1130} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      {targets.map((tx, i) => {
        const topX = 420 + i * 120;
        const headY = 1410 + (i === 1 ? -20 : 20);
        const endY = 1410 + (headY - 1130) * progress;
        return (
          <g key={tx}>
            <line x1={topX} y1={1130} x2={tx + sway} y2={endY} stroke={MANGA_SPOT} strokeWidth={5} strokeDasharray="14 8" />
            <g transform={`translate(${tx + sway} ${headY})`} opacity={progress}>
              <circle cx={0} cy={0} r={44} fill={INK} />
              <path d="M -58 140 Q 0 54 58 140 Z" fill={INK} />
              {/* Antenna needle */}
              <line x1={0} y1={-76} x2={0} y2={-30} stroke={MANGA_SPOT} strokeWidth={7} strokeLinecap="round" />
              <circle cx={0} cy={-82} r={11} fill={MANGA_SPOT} stroke={INK} strokeWidth={4} />
            </g>
          </g>
        );
      })}
    </svg>
  );
};

/** Transmutation: jagged lightning/elastic aura arcs morphing around the core. */
const TransmutationVisual: React.FC<{ progress: number }> = ({ progress }) => {
  const frame = useCurrentFrame();
  const bolts = [
    'M 540 1240 L 420 1310 L 490 1360 L 340 1470 L 460 1480 L 370 1620',
    'M 540 1240 L 660 1300 L 595 1370 L 745 1450 L 635 1485 L 720 1620',
    'M 540 1240 L 510 1380 L 575 1430 L 520 1610',
  ];
  const pulse = 1 + Math.sin(frame / 3) * 0.08;
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <circle cx={540} cy={1240} r={66 * pulse * progress} fill={PAPER} stroke={INK} strokeWidth={8} />
      <circle cx={540} cy={1240} r={34 * pulse * progress} fill={MANGA_SPOT} />
      {bolts.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={i === 2 ? MANGA_SPOT : INK}
          strokeWidth={11}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray={600}
          strokeDashoffset={600 * (1 - progress)}
        />
      ))}
    </svg>
  );
};

/** Conjuration: inked chains & sword materializing out of aura. */
const ConjurationVisual: React.FC<{ progress: number }> = ({ progress }) => {
  const links = Array.from({ length: 7 }, (_, i) => i);
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {/* Materializing chain links across the panel */}
      <g opacity={progress}>
        {links.map((i) => {
          const lx = 180 + i * 115;
          const ly = 1480 - Math.sin((i / 6) * Math.PI) * 140;
          const rot = i % 2 === 0 ? -16 : 16;
          return (
            <rect
              key={i}
              x={lx - 42}
              y={ly - 22}
              width={84}
              height={44}
              rx={22}
              fill={i === 3 ? MANGA_SPOT : PAPER}
              stroke={INK}
              strokeWidth={8}
              transform={`rotate(${rot} ${lx} ${ly}) scale(${progress})`}
              style={{ transformOrigin: `${lx}px ${ly}px` }}
            />
          );
        })}
      </g>
    </svg>
  );
};

/** Specialization: mysterious crimson-eyed emblem outside the normal hexagon. */
const SpecializationVisual: React.FC<{ progress: number }> = ({ progress }) => {
  const frame = useCurrentFrame();
  const rot = frame * 0.8;
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <g transform={`translate(540 1390) scale(${progress})`}>
        <polygon points="0,-165 143,82 -143,82" fill="none" stroke={INK} strokeWidth={8} transform={`rotate(${rot})`} />
        <polygon points="0,165 143,-82 -143,-82" fill="none" stroke={INK} strokeWidth={8} transform={`rotate(${-rot})`} />
        <path d="M -145 0 Q 0 -105 145 0 Q 0 105 -145 0 Z" fill={PAPER} stroke={INK} strokeWidth={9} />
        <circle cx={0} cy={0} r={46} fill={MANGA_SPOT} stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={0} r={18} fill={INK} />
      </g>
    </svg>
  );
};

/** Nen Restriction: heavy chains + locked vow seal snapping shut. */
const RestrictionSeal: React.FC<{ lock: number }> = ({ lock }) => {
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {/* Diagonal binding chains */}
      <line x1={120} y1={480} x2={960} y2={1060} stroke={INK} strokeWidth={24} strokeDasharray="36 18" opacity={lock} />
      <line x1={960} y1={480} x2={120} y2={1060} stroke={INK} strokeWidth={24} strokeDasharray="36 18" opacity={lock} />
      {/* Vow padlock in center */}
      <g transform={`translate(540 770) scale(${0.6 + lock * 0.4})`} opacity={lock}>
        <path d="M -55 -20 L -55 -75 A 55 55 0 0 1 55 -75 L 55 -20" fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
        <rect x={-82} y={-24} width={164} height={134} rx={16} fill={MANGA_SPOT} stroke={INK} strokeWidth={10} />
        <circle cx={0} cy={32} r={20} fill={INK} />
        <path d="M -10 42 L 10 42 L 16 82 L -16 82 Z" fill={INK} />
      </g>
    </svg>
  );
};

// --- Scenes (0-based line indices matching stories/hunter-x-hunter/hxh-nen-explained.txt) ---

const Hook: React.FC = () => {
  const cue = useCue();
  const power = cue.word('power', 0);
  const energy = cue.word('energy', 0);
  const how = cue.word('how', 0);
  const auraRise = useRamp(energy - 4, energy + 12, 0.15, 1, easeOutCubic);
  return (
    <>
      <Background />
      <SpeedLines cy={1120} inner={390} />
      <Aura x={540} y={1080} rx={360} ry={440} power={auraRise} />
      <Stage y={700}>
        <Gon mouth={useCurrentFrame() >= how ? 'determined' : 'grin'} fierce={useRamp(how - 4, how + 8)} />
      </Stage>
      <SfxText x={240} y={540} delay={power} size={110} rotate={-10}>POWER?</SfxText>
      <SfxText x={810} y={580} delay={how} size={120} rotate={8} color={MANGA_SPOT}>HOW!</SfxText>
      <Tag top={1600} delay={how + 4}>NOT RAW ENERGY</Tag>
      <Handle />
      <Flash at={how} strength={0.55} />
      <Sfx at={energy} src="whoosh" volume={0.5} />
      <Sfx at={how} src="boom" volume={0.55} />
    </>
  );
};

const NenIntro: React.FC = () => {
  const cue = useCue();
  const nen = cue.word('Nen', 1);
  const power = useRamp(nen - 4, nen + 10, 0, 1, easeOutCubic);
  return (
    <>
      <Panel points={panelRect(36, 380, 1008, 820, 0, 50)} enter="left">
        <Background />
        <Aura x={540} y={890} rx={340} ry={410} power={power} />
        <Stage y={450}>
          <Gon mouth="determined" fierce={power} />
        </Stage>
        <SfxText x={860} y={560} delay={nen} size={120} rotate={10}>GOGOGO</SfxText>
      </Panel>
      <Panel points={[[36, 1230], [1044, 1170], [1044, 1780], [36, 1780]]} enter="up" delay={nen - 4}>
        <Screentone dot={0.3} opacity={0.35} />
        <Title top={1320} delay={nen}>NEN</Title>
        <Tag top={1530} delay={nen + 6}>MYSTERIOUS ENERGY</Tag>
      </Panel>
      <Sfx at={nen} src="boom" volume={0.55} />
    </>
  );
};

const AuraFlow: React.FC = () => {
  const cue = useCue();
  const control = cue.word('control', 2);
  const life = cue.word('life', 2);
  const aura = cue.word('Aura', 2);
  const flow = useRamp(control - 4, aura + 8, 0.1, 1, easeOutCubic);
  return (
    <>
      <Background tone={0.25} />
      <Inflow x={540} y={1080} count={60} from={control} />
      <AuraFlowFigure progress={flow} />
      <Aura x={540} y={1080} rx={300} ry={380} power={0.6 + flow * 0.4} />
      <Stage y={720} width={720}>
        <Gon mouth="determined" fierce={0.6} />
      </Stage>
      <Flickers density={0.35} />
      <Title top={440} delay={aura}>AURA</Title>
      <Tag top={1610} delay={life}>LIFE ENERGY CONTROL</Tag>
      <Sfx at={aura} src="whoosh" volume={0.55} />
    </>
  );
};

const SixTypesOverview: React.FC = () => {
  const cue = useCue();
  const six = cue.word('six', 3);
  const types = cue.word('types', 3);
  const reveal = useRamp(0, types + 10, 0, 1, easeOutCubic);
  return (
    <>
      <Background tone={0.2} />
      <SpeedLines cy={1040} inner={420} />
      <NenChart x={540} y={1040} size={880} reveal={reveal} />
      <SfxText x={540} y={500} delay={six} size={150} rotate={-5} color={MANGA_SPOT}>SIX TYPES!</SfxText>
      <Tag top={1600} delay={types}>THE NEN HEXAGON</Tag>
      <Sfx at={six} src="boom" volume={0.5} />
    </>
  );
};

const NenTypePanel: React.FC<{
  type: 'ENHANCEMENT' | 'EMISSION' | 'MANIPULATION' | 'TRANSMUTATION' | 'CONJURATION' | 'SPECIALIZATION';
  tag: string;
  at: number;
  sfx: string;
  sfxAt: number;
  children: React.ReactNode;
}> = ({ type, tag, at, sfx, sfxAt, children }) => (
  <>
    <Panel points={panelRect(36, 380, 1008, 660)} enter="pop">
      <Background tone={0.25} />
      <NenChart x={540} y={710} size={640} highlight={type} at={at} reveal={1} />
    </Panel>
    <Panel points={panelRect(36, 1070, 1008, 710)} enter="up" delay={2}>
      <Background />
      {children}
      <SfxText x={820} y={1180} delay={sfxAt} size={105} rotate={-8} color={MANGA_SPOT}>{sfx}</SfxText>
      <Tag top={1630} delay={at}>{tag}</Tag>
    </Panel>
  </>
);

const EnhancementScene: React.FC = () => {
  const cue = useCue();
  const enh = cue.word('Enhancement', 4);
  const body = cue.word('body', 4);
  const punch = useRamp(body - 4, body + 4, 0.8, 1.15);
  return (
    <NenTypePanel type="ENHANCEMENT" tag="1. ENHANCEMENT" at={enh} sfx="DOOM!" sfxAt={body}>
      <AbsoluteFill style={{ transform: useShake(body, 22, 12) }}>
        <SpeedLines cy={1400} inner={240} count={60} />
        <ImpactStar x={540} y={1400} at={body} size={620} />
        <Aura x={540} y={1400} rx={190} ry={220} power={1} />
        <Hand pose="rock" x={540} y={1430} size={320} scale={punch} />
      </AbsoluteFill>
      <Sfx at={body} src="boom" volume={0.6} />
    </NenTypePanel>
  );
};

const EmissionScene: React.FC = () => {
  const cue = useCue();
  const em = cue.word('Emission', 5);
  const proj = cue.word('project', 5);
  const t = useRamp(proj - 2, proj + 16, 0.05, 1, easeOutCubic);
  return (
    <NenTypePanel type="EMISSION" tag="2. EMISSION" at={em} sfx="ZAP!" sfxAt={proj}>
      <ActionLines opacity={0.35} />
      <Hand pose="paper" x={230} y={1420} size={270} rotate={65} />
      <AuraBlast fromX={340} fromY={1400} toX={880} toY={1360} t={t} r={95} />
      <Sfx at={proj} src="whoosh" volume={0.65} />
    </NenTypePanel>
  );
};

const ManipulationScene: React.FC = () => {
  const cue = useCue();
  const man = cue.word('Manipulation', 6);
  const ctrl = cue.word('control', 6);
  const prog = useRamp(ctrl - 6, ctrl + 14, 0.1, 1, easeOutCubic);
  return (
    <NenTypePanel type="MANIPULATION" tag="3. MANIPULATION" at={man} sfx="CONTROL" sfxAt={ctrl}>
      <Screentone dot={0.25} opacity={0.3} />
      <ManipulationVisual progress={prog} />
      <Sfx at={ctrl} src="whoosh" volume={0.5} />
    </NenTypePanel>
  );
};

const TransmutationScene: React.FC = () => {
  const cue = useCue();
  const tr = cue.word('Transmutation', 7);
  const prop = cue.word('properties', 7);
  const prog = useRamp(prop - 6, prop + 12, 0.1, 1, easeOutCubic);
  return (
    <NenTypePanel type="TRANSMUTATION" tag="4. TRANSMUTATION" at={tr} sfx="BZZZT!" sfxAt={prop}>
      <SpeedLines cy={1380} inner={240} count={55} />
      <TransmutationVisual progress={prog} />
      <AuraBlade x={540} y={1240} angle={-18} length={340} t={prog} />
      <Sfx at={prop} src="whoosh" volume={0.6} />
    </NenTypePanel>
  );
};

const ConjurationScene: React.FC = () => {
  const cue = useCue();
  const conj = cue.word('Conjuration', 8);
  const creates = cue.word('creates', 8);
  const prog = useRamp(creates - 4, creates + 14, 0, 1, easeOutCubic);
  return (
    <NenTypePanel type="CONJURATION" tag="5. CONJURATION" at={conj} sfx="MANIFEST!" sfxAt={creates}>
      <Sparkles at={creates - 4} points={[[220, 1260], [840, 1240], [540, 1200], [340, 1560], [740, 1560]]} />
      <ConjurationVisual progress={prog} />
      <Sfx at={creates} src="boom" volume={0.45} />
    </NenTypePanel>
  );
};

const SpecializationScene: React.FC = () => {
  const cue = useCue();
  const spec = cue.word('Specialization', 9);
  const five = cue.word('five', 9);
  const prog = useRamp(0, 14, 0.2, 1, easeOutCubic);
  return (
    <NenTypePanel type="SPECIALIZATION" tag="6. SPECIALIZATION" at={spec} sfx="UNIQUE!" sfxAt={five}>
      <Screentone dot={0.35} opacity={0.4} />
      <SpecializationVisual progress={prog} />
      <PopSymbol x={240} y={1240} delay={five}>?</PopSymbol>
      <Sfx at={spec} src="boom" volume={0.5} />
    </NenTypePanel>
  );
};

const RestrictionsScene: React.FC = () => {
  const cue = useCue();
  const dang = cue.word('dangerous', 10);
  const rest = cue.word('restrictions', 10);
  const cond = cue.word('conditions', 10);
  const pow = cue.word('powerful', 10);
  const lock = useRamp(rest - 4, cond + 6, 0, 1, easeOutCubic);
  const meterVal = 0.25 + useRamp(rest, pow + 10, 0, 0.75, easeOutCubic);
  const auraPow = 0.3 + useRamp(pow - 4, pow + 10, 0, 0.9, easeOutCubic);
  return (
    <>
      <Panel points={panelRect(36, 380, 1008, 760, 0, 50)} enter="left">
        <Background tone={0.3} />
        <AbsoluteFill style={{ transform: useShake(pow, 28, 16) }}>
          <Aura x={540} y={770} rx={330} ry={370} power={auraPow} />
          <Stage y={400} width={660}>
            <Gon mouth="shout" fierce={1} />
          </Stage>
          <RestrictionSeal lock={lock} />
        </AbsoluteFill>
        <SfxText x={820} y={500} delay={rest} size={120} rotate={-8} color={MANGA_SPOT}>CLANG!</SfxText>
      </Panel>
      <Panel points={[[36, 1170], [1044, 1110], [1044, 1780], [36, 1780]]} enter="up" delay={dang}>
        <Screentone dot={0.25} opacity={0.3} />
        <Meter label="NEN MULTIPLIER" value={meterVal} top={1290} delay={rest - 4} />
        <Tag top={1540} delay={cond}>VOW &amp; LIMITATION</Tag>
      </Panel>
      <Flash at={pow} strength={0.6} />
      <Sfx at={rest} src="boom" volume={0.55} />
      <Sfx at={pow} src="boom" volume={0.7} />
    </>
  );
};

const StrategyScene: React.FC = () => {
  const cue = useCue();
  const strong = cue.word('strongest', 11);
  const energy = cue.word('energy', 11);
  const strat = cue.word('strategy', 11);
  const clash = useRamp(strong, energy + 10, 0, 1, easeOutCubic);
  return (
    <>
      <Panel points={panelRect(36, 380, 1008, 620, 0, 40)} enter="left">
        <Background tone={0.25} />
        <ActionLines opacity={0.4} />
        <AuraBlast fromX={180} fromY={680} toX={520} toY={680} t={clash} r={85} />
        <AuraBlade x={900} y={680} angle={180} length={360} t={clash} />
        <ImpactStar x={540} y={680} at={energy} size={520} />
        <SfxText x={540} y={510} delay={energy} size={120} rotate={-6}>CLASH!</SfxText>
      </Panel>
      <Panel points={[[36, 1030], [1044, 990], [1044, 1780], [36, 1780]]} enter="pop" delay={strat - 6}>
        <Background />
        <SpeedLines cy={1380} inner={320} />
        <Burst at={strat} x={540} y={1380} />
        <Stage y={1080} width={680}>
          <Gon mouth="determined" fierce={1} />
        </Stage>
        <SfxText x={540} y={1180} delay={strat} size={145} rotate={-5} color={MANGA_SPOT}>STRATEGY!</SfxText>
        <Tag top={1610} delay={strat + 4}>MIND OVER POWER</Tag>
      </Panel>
      <Flash at={strat} strength={0.65} />
      <Sfx at={energy} src="whoosh" volume={0.55} />
      <Sfx at={strat} src="boom" volume={0.75} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tone={0.25} />
    <Title top={720}>HUNTER × HUNTER</Title>
    <Tag top={960}>NEN EXPLAINED</Tag>
    <Handle />
  </>
);

export default defineVideo({
  config: config as VideoConfig,
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: NenIntro, panel: false },
    { line: 2, component: AuraFlow },
    { line: 3, component: SixTypesOverview },
    { line: 4, component: EnhancementScene, panel: false },
    { line: 5, component: EmissionScene, panel: false },
    { line: 6, component: ManipulationScene, panel: false },
    { line: 7, component: TransmutationScene, panel: false },
    { line: 8, component: ConjurationScene, panel: false },
    { line: 9, component: SpecializationScene, panel: false },
    { line: 10, component: RestrictionsScene, panel: false },
    { line: 11, component: StrategyScene, panel: false },
    { outro: 2.4, component: Outro },
  ],
  musicHits: [
    { word: 'how', line: 0 },
    { word: 'Nen', line: 1 },
    { word: 'six', line: 3 },
    { word: 'restrictions', line: 10 },
    { word: 'powerful', line: 10, boost: 1.4 },
    { word: 'strategy', line: 11, boost: 1.5 },
  ],
});
