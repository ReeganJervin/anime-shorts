import React from 'react';
import {
  AbsoluteFill, Background, Bust, Counter, EnemySilhouette, Flash, Flickers, Gojo, ImpactStar, INK, MANGA_SPOT, Meter, PAPER,
  Sfx, SfxText, SpeedLines, Stage, Tag, Threads, Title, defineVideo, easeOutCubic, interpolate, random, useCue, useCurrentFrame,
  useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// Jujutsu Kaisen: Domain Expansion. Each scene starts when its script line (0-based) is spoken.

const SVG: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity }}>
    {children}
  </svg>
);

/** A domain's barrier: an ink dome standing on the ground at y. `t` 0..1 grows it. `shrine` gives it red spikes. */
const Dome: React.FC<{ x: number; y: number; r: number; t: number; shrine?: boolean; label?: string }> = ({ x, y, r, t, shrine, label }) => {
  const frame = useCurrentFrame();
  const R = r * easeOutCubic(Math.max(0, Math.min(1, t)));
  if (R < 2) return null;
  const spikes = shrine
    ? Array.from({ length: 13 }, (_, i) => {
        const a = Math.PI + (i / 12) * Math.PI;
        const len = 46 + 18 * Math.sin(frame / 5 + i);
        return `M ${x + Math.cos(a) * R} ${y + Math.sin(a) * R} L ${x + Math.cos(a) * (R + len)} ${y + Math.sin(a) * (R + len)}`;
      }).join(' ')
    : '';
  return (
    <SVG>
      <path d={`M ${x - R} ${y} A ${R} ${R} 0 0 1 ${x + R} ${y} Z`} fill={shrine ? '#2a0d10' : INK} stroke={shrine ? MANGA_SPOT : PAPER} strokeWidth={10} />
      {[0.82, 0.62, 0.42].map((k) => (
        <path key={k} d={`M ${x - R * k} ${y} A ${R * k} ${R * k} 0 0 1 ${x + R * k} ${y}`} fill="none" stroke={shrine ? MANGA_SPOT : PAPER} strokeWidth={3} opacity={0.35} strokeDasharray="18 14" />
      ))}
      {shrine && <path d={spikes} stroke={MANGA_SPOT} strokeWidth={10} strokeLinecap="round" />}
      <line x1={x - R - 40} y1={y} x2={x + R + 40} y2={y} stroke={INK} strokeWidth={10} />
      {label && t > 0.6 && (
        <text x={x} y={y - R * 0.45} textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize={Math.min(64, R * 0.32)} letterSpacing={2} fill={shrine ? MANGA_SPOT : PAPER}>
          {label}
        </text>
      )}
    </SVG>
  );
};

/** The inside of Unlimited Void: black space, stars and slow rings of light. */
const VoidSpace: React.FC<{ t?: number }> = ({ t = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: '#05050a', opacity: t }} />
      <SVG opacity={t}>
        {Array.from({ length: 90 }, (_, i) => {
          const x = random(`vx${i}`) * 1080;
          const y = 300 + random(`vy${i}`) * 1500;
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame / 9 + i));
          return <circle key={i} cx={x} cy={y} r={1.5 + random(`vr${i}`) * 3.5} fill={PAPER} opacity={tw} />;
        })}
        {[260, 420, 600, 800].map((r, i) => (
          <ellipse key={r} cx={540} cy={1040} rx={r + ((frame * 2 + i * 60) % 120)} ry={(r + ((frame * 2 + i * 60) % 120)) * 0.36} fill="none" stroke={PAPER} strokeWidth={3} opacity={0.22} />
        ))}
      </SVG>
    </>
  );
};

/** A red target lock that snaps onto (x, y). */
const Lock: React.FC<{ x: number; y: number; size?: number; t: number }> = ({ x, y, size = 260, t }) => {
  if (t <= 0) return null;
  const s = size * (1.8 - 0.8 * easeOutCubic(Math.min(1, t)));
  return (
    <SVG opacity={Math.min(1, t * 2)}>
      <circle cx={x} cy={y} r={s / 2} fill="none" stroke={MANGA_SPOT} strokeWidth={10} />
      <circle cx={x} cy={y} r={s / 5} fill="none" stroke={MANGA_SPOT} strokeWidth={8} />
      {[0, 90, 180, 270].map((a) => {
        const rad = (a * Math.PI) / 180;
        return <line key={a} x1={x + Math.cos(rad) * s * 0.3} y1={y + Math.sin(rad) * s * 0.3} x2={x + Math.cos(rad) * s * 0.66} y2={y + Math.sin(rad) * s * 0.66} stroke={MANGA_SPOT} strokeWidth={10} strokeLinecap="round" />;
      })}
    </SVG>
  );
};

/** Attacks closing in on (x, y) from every direction. `t` 0..1 is how far they've travelled. */
const ClosingIn: React.FC<{ x: number; y: number; t: number; reach?: number }> = ({ x, y, t, reach = 420 }) => (
  <SVG>
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      const from = reach * (1 - 0.72 * t);
      const len = 90;
      const sx = x + Math.cos(a) * (from + len), sy = y + Math.sin(a) * (from + len);
      const ex = x + Math.cos(a) * from, ey = y + Math.sin(a) * from;
      return <line key={i} x1={sx} y1={sy} x2={ex} y2={ey} stroke={MANGA_SPOT} strokeWidth={12} strokeLinecap="round" />;
    })}
  </SVG>
);

const Hook: React.FC = () => {
  const cue = useCue();
  const miss = cue.word('miss', 0);
  return (
    <>
      <Background dim={0.35} />
      <Dome x={540} y={1640} r={620} t={useRamp(0, 18)} />
      <EnemySilhouette x={540} y={1260} size={560} hit={useRamp(miss + 4, miss + 16)} />
      <ClosingIn x={540} y={1180} t={useRamp(6, miss)} reach={460} />
      <Lock x={540} y={1100} t={useRamp(miss - 10, miss)} />
      <SfxText x={540} y={560} delay={miss} size={120} rotate={-4} color={MANGA_SPOT} outline={INK}>CAN'T MISS</SfxText>
      <Sfx at={miss} src="boom" volume={0.5} />
    </>
  );
};

const Terror: React.FC = () => {
  const cue = useCue();
  const exp = cue.word('Expansion', 1);
  return (
    <>
      <Background tint="#0c0c16" dim={0.2} />
      <AbsoluteFill style={{ transform: useShake(exp, 22, 14) }}>
        <Dome x={540} y={1760} r={900} t={useRamp(exp - 8, exp + 14)} />
        <SpeedLines cy={1050} inner={380} opacity={0.35} />
        <Stage y={560} width={620}>
          <Gojo blindfold={useRamp(0, exp, 1, 0)} glow={useRamp(exp - 6, exp + 6)} mouth="smirk" />
        </Stage>
      </AbsoluteFill>
      <SfxText x={540} y={1560} delay={exp} size={118} rotate={-3} color={MANGA_SPOT} outline={INK}>DOMAIN EXPANSION</SfxText>
      <Flash at={exp} strength={0.6} />
      <Sfx at={exp - 6} src="whoosh" volume={0.6} />
      <Sfx at={exp} src="boom" volume={0.6} />
    </>
  );
};

const SureHit: React.FC = () => {
  const cue = useCue();
  const tech = cue.word('technique', 2);
  const hit = cue.word('sure-hit', 2);
  const fill = useRamp(tech - 6, tech + 16);
  const pct = Math.round(useRamp(tech, hit, 0, 100));
  return (
    <>
      <Background />
      <Dome x={540} y={1380} r={480} t={1} />
      <SVG opacity={fill * 0.55}>
        <path d="M 120 1380 A 420 420 0 0 1 960 1380 Z" fill={MANGA_SPOT} transform="translate(540 1380) scale(0.95) translate(-540 -1380)" />
      </SVG>
      <EnemySilhouette x={540} y={1150} size={360} hit={useRamp(hit, hit + 14)} />
      <ClosingIn x={540} y={1110} t={useRamp(hit - 14, hit)} reach={360} />
      <Tag top={430} delay={tech} color={MANGA_SPOT}>CURSED TECHNIQUE INSIDE</Tag>
      <Counter label="CHANCE TO HIT" value={`${pct}%`} delay={tech} top={1470} width={560} />
      <SfxText x={540} y={760} delay={hit} size={124} rotate={-5} color={MANGA_SPOT} outline={INK}>SURE-HIT!</SfxText>
      <Sfx at={hit} src="boom" volume={0.55} />
    </>
  );
};

const UnlimitedVoid: React.FC = () => {
  const cue = useCue();
  const v = cue.word('Void', 3);
  return (
    <>
      <VoidSpace t={useRamp(0, 14)} />
      <Stage y={560} width={640}>
        <Gojo blindfold={0} glow={0.6 + useRamp(v - 6, v + 6) * 0.4} mouth="smirk" />
      </Stage>
      <Title top={420} delay={v - 4} size={84}>
        UNLIMITED <span style={{ color: MANGA_SPOT }}>VOID</span>
      </Title>
      <Flash at={v} strength={0.5} />
      <Sfx at={0} src="whoosh" volume={0.5} />
      <Sfx at={v} src="boom" volume={0.5} />
    </>
  );
};

const Infinite: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const inf = cue.word('infinite', 4);
  const move = cue.word('move', 4);
  const input = interpolate(frame, [0, inf, inf + 20, move], [0.15, 0.4, 0.85, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <>
      <VoidSpace />
      <AbsoluteFill style={{ transform: useShake(inf, 40, 10) }}>
        <Threads progress={useRamp(inf - 8, inf + 20)} y={1100} bright={frame > inf} />
        <Flickers density={frame < inf ? 0.15 : 0.8} />
        <EnemySilhouette x={540} y={1150} size={520} />
      </AbsoluteFill>
      <Meter label={input >= 1 ? 'INFORMATION · INFINITE' : 'INFORMATION'} value={input} top={460} />
      <SfxText x={540} y={1620} delay={move} size={116} rotate={-4} color={MANGA_SPOT} outline={INK}>CAN'T MOVE</SfxText>
      <Flash at={inf} strength={0.5} />
      <Sfx at={inf} src="boom" volume={0.5} />
    </>
  );
};

const Weakness: React.FC = () => {
  const cue = useCue();
  const w = cue.word('weakness', 5);
  return (
    <>
      <Background dim={0.25} />
      <Stage y={560} width={640} transform={`translateY(${useRamp(w - 4, w + 10, 0, 30)}px)`}>
        <Gojo blindfold={0} glow={0.3} mouth="calm" />
      </Stage>
      <SfxText x={540} y={1580} delay={w} size={130} rotate={5} color={MANGA_SPOT} outline={INK}>A WEAKNESS?</SfxText>
      <Sfx at={w} src="whoosh" volume={0.6} />
    </>
  );
};

const Cost: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const burns = cue.word('burns', 6);
  const out = cue.word('burn', 6);
  const energy = useRamp(burns, out + 6, 1, 0.08);
  return (
    <>
      <Background tint="#2a1018" />
      <Stage y={600} width={600} transform={`translateX(${Math.sin(frame / 2.2) * 3 * (1 - energy)}px)`}>
        <Gojo blindfold={0} glow={energy * 0.6} mouth={energy < 0.5 ? 'strain' : 'calm'} sweat={1 - energy} />
      </Stage>
      <Meter label="CURSED ENERGY" value={energy} delay={burns - 4} top={440} />
      <Tag top={1580} delay={out} color={MANGA_SPOT}>TECHNIQUE BURNT OUT</Tag>
      <Sfx at={out} src="boom" volume={0.45} />
    </>
  );
};

const Clash: React.FC = () => {
  const cue = useCue();
  const col = cue.word('collide', 7);
  const ref = cue.word('refined', 7);
  const wins = cue.word('wins', 7);
  const meet = useRamp(0, col, 0, 1, easeOutCubic);
  const push = useRamp(ref, wins + 6, 0, 1, easeOutCubic);
  const lx = 300 + meet * 70 + push * 90;
  const rx = 780 - meet * 70 + push * 90;
  return (
    <>
      <Background />
      <AbsoluteFill style={{ transform: useShake(col, 26, 16) }}>
        <Dome x={lx} y={1500} r={330 + push * 60} t={1} />
        <Dome x={rx} y={1500} r={330 - push * 120} t={1} shrine />
        <ImpactStar x={540 + push * 90} y={1280} at={col} size={380} color={MANGA_SPOT} />
      </AbsoluteFill>
      <SfxText x={540} y={620} delay={col} size={120} rotate={-4} color={MANGA_SPOT} outline={INK}>CLASH!</SfxText>
      <Tag top={1640} delay={wins}>THE MORE REFINED DOMAIN WINS</Tag>
      <Sfx at={col} src="boom" volume={0.6} />
    </>
  );
};

const Debate: React.FC = () => {
  const cue = useCue();
  const v = cue.word('Void', 8);
  const sh = cue.word('Shrine', 8);

  return (
    <>
      <Background tint="#101018" />
      <Dome x={290} y={1460} r={300} t={useRamp(v - 8, v + 6)} />
      <Dome x={790} y={1460} r={300} t={useRamp(sh - 8, sh + 6)} shrine />
      <Stage x={290} y={620} width={430}>
        <Gojo blindfold={0} glow={0.5} mouth="smirk" />
      </Stage>
      <Bust x={790} y={960} size={430} name="SUKUNA" eyes="sharingan" scale={useRamp(sh - 14, sh - 2, 0, 1, easeOutCubic)} />
      <Tag top={1500} x={290} size={36} delay={v}>UNLIMITED VOID</Tag>
      <Tag top={1500} x={790} size={36} delay={sh} color={MANGA_SPOT}>MALEVOLENT SHRINE</Tag>
      <SfxText x={540} y={560} delay={v + 4} size={140} rotate={-6} color={MANGA_SPOT} outline={INK}>VS</SfxText>
      <Sfx at={sh} src="boom" volume={0.55} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <VoidSpace />
    <Stage>
      <Gojo blindfold={0} glow={0.6} mouth="smirk" />
    </Stage>
    <Title top={420} delay={2}>JJK, EXPLAINED</Title>
    <Tag delay={6} top={1620}>FOLLOW {config.handle.toUpperCase()}</Tag>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: Terror },
    { line: 2, component: SureHit },
    { line: 3, component: UnlimitedVoid },
    { line: 4, component: Infinite },
    { line: 5, component: Weakness },
    { line: 6, component: Cost },
    { line: 7, component: Clash },
    { line: 8, component: Debate },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'Expansion', line: 1, boost: 1.5 },
    { word: 'sure-hit', line: 2 },
    { word: 'Void', line: 3, boost: 1.6 },
    { word: 'collide', line: 7 },
    { word: 'Shrine', line: 8 },
  ],
});
