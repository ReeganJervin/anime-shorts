import React from 'react';
import {
  AbsoluteFill, Background, ConquerorBolts, Counter, DevilFruit, EmptySilhouette, Flash, HakiFist, INK, Katana,
  LogiaBody, Luffy, MANGA_SPOT, Mihawk, ObservationEye, PAPER, Sfx, SfxText, Tag, Title, Yoru, defineVideo, easeOutCubic,
  useCue, useCurrentFrame, useRamp, useShake,
} from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// One Piece: The Power System. Each scene starts when its script line (0-based) is spoken.

/** The sea: rolling ink waves whose surface sits at y. */
const Sea: React.FC<{ y: number; dark?: boolean }> = ({ y, dark = true }) => {
  const frame = useCurrentFrame();
  const wave = (yy: number, amp: number, speed: number, k: number) => {
    let d = `M -40 ${yy}`;
    for (let x = -40; x <= 1120; x += 40) d += ` L ${x} ${yy + Math.sin(x / 90 + frame / speed + k) * amp}`;
    return d + ' L 1120 2000 L -40 2000 Z';
  };
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <path d={wave(y, 18, 9, 0)} fill={dark ? '#2b2f3c' : '#9aa3b4'} stroke={INK} strokeWidth={6} />
      <path d={wave(y + 60, 14, 7, 2)} fill={dark ? '#1c1f29' : '#7c8597'} stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M ${120 + i * 260 + Math.sin(frame / 10 + i) * 20} ${y + 120 + i * 30} q 30 -14 60 0`} fill="none" stroke={PAPER} strokeWidth={5} opacity={0.6} />
      ))}
    </svg>
  );
};

const Hook: React.FC = () => {
  const cue = useCue();
  const three = cue.word('Three', 0);
  const piece = cue.word('Piece', 0);
  const pop = (d: number) => useRamp(three + d, three + d + 8, 0, 1, easeOutCubic);
  return (
    <>
      <Background tint="#101422" dim={0.2} />
      <Sea y={1500} />
      <DevilFruit x={230} y={1040} size={250} scale={pop(0)} glow={0.5} />
      <HakiFist x={540} y={1040} size={250} scale={pop(5)} />
      <Katana x={850} y={1040} size={330} opacity={pop(10)} />
      <Tag top={1240} x={230} size={34} delay={three}>DEVIL FRUITS</Tag>
      <Tag top={1240} x={540} size={34} delay={three + 5}>HAKI</Tag>
      <Tag top={1240} x={850} size={34} delay={three + 10}>SWORDS</Tag>
      <SfxText x={540} y={560} delay={piece - 2} size={130} rotate={-4} color={MANGA_SPOT} outline={INK}>3 POWERS</SfxText>
      <Sfx at={three} src="whoosh" volume={0.5} />
      <Sfx at={piece} src="boom" volume={0.5} />
    </>
  );
};

const Fruit: React.FC = () => {
  const cue = useCue();
  const fruit = cue.word('Fruit', 1);
  const gain = cue.word('gain', 1);
  const swim = cue.word('swim', 1);
  const rise = useRamp(swim - 12, swim + 4, 0, 1, easeOutCubic);
  return (
    <>
      <Background tint="#140f18" dim={0.2} />
      <DevilFruit x={540} y={860 - rise * 160} size={460} scale={useRamp(0, 10, 0, 1, easeOutCubic)} glow={useRamp(gain - 4, gain + 6)} bite={useRamp(fruit + 4, fruit + 10)} />
      <Sea y={1920 - rise * 640} />
      <EmptySilhouette x={540} y={1380 + useRamp(swim, swim + 30, 0, 160)} size={400} fade={rise} />
      <SfxText x={540} y={1180} delay={swim} size={120} rotate={-5} color={MANGA_SPOT} outline={INK}>CAN'T SWIM!</SfxText>
      <Sfx at={gain} src="boom" volume={0.5} />
      <Sfx at={swim} src="whoosh" volume={0.6} />
    </>
  );
};

const Rubber: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const gomu = cue.word('Gomu', 2);
  const gum = cue.word('Gum-Gum', 2);
  const rubber = cue.word('rubber', 2);
  const shoot = useRamp(rubber - 4, rubber + 6, 0, 0.55, easeOutCubic);
  const stretch = frame > rubber + 6 ? 0.55 + Math.sin((frame - rubber) / 3) * 0.04 : shoot;
  return (
    <>
      <Background tint="#141a2a" dim={0.15} />
      <AbsoluteFill style={{ transform: useShake(rubber + 4, 14, 10) }}>
        <Luffy x={640} y={900} size={760} stretch={stretch} scale={useRamp(0, 10, 0, 1, easeOutCubic)} />
      </AbsoluteFill>
      <Tag top={1380} delay={gomu} color={MANGA_SPOT}>GOMU GOMU NO MI</Tag>
      <Tag top={1480} delay={gum}>THE GUM-GUM FRUIT</Tag>
      <SfxText x={540} y={1690} delay={rubber + 2} size={130} rotate={-5} color={MANGA_SPOT} outline={INK}>RUBBER!</SfxText>
      <Sfx at={rubber} src="whoosh" volume={0.6} />
    </>
  );
};

const Logia: React.FC = () => {
  const cue = useCue();
  const haki = cue.word('Haki', 3);
  const will = cue.word('willpower', 3);
  const logia = cue.word('Logia', 3);
  const smoke = cue.word('smoke', 3);
  const sand = cue.word('sand', 3);
  const fire = cue.word('fire', 3);
  const up = useRamp(logia - 10, logia, 0, 1, easeOutCubic);
  return (
    <>
      <Background tint="#101018" dim={0.2} />
      <HakiFist x={540} y={860 - up * 300} size={320 - up * 140} hard={useRamp(haki, will + 6)} scale={useRamp(0, 8, 0, 1, easeOutCubic)} />
      <Tag top={1000 - up * 300} delay={will} color={MANGA_SPOT}>HAKI</Tag>
      <LogiaBody kind="smoke" x={210} y={1150} size={520} t={useRamp(smoke - 6, smoke + 4)} label="SMOKE" />
      <LogiaBody kind="sand" x={540} y={1150} size={520} t={useRamp(sand - 6, sand + 4)} label="SAND" />
      <LogiaBody kind="fire" x={870} y={1150} size={520} t={useRamp(fire - 6, fire + 4)} label="FIRE" />
      <Tag top={1640} delay={logia}>LOGIA BODIES</Tag>
      <Sfx at={haki} src="boom" volume={0.45} />
      <Sfx at={smoke} src="whoosh" volume={0.4} />
      <Sfx at={sand} src="whoosh" volume={0.4} />
      <Sfx at={fire} src="whoosh" volume={0.5} />
    </>
  );
};

const Kinds: React.FC = () => {
  const cue = useCue();
  const obs = cue.word('Observation', 4);
  const arm = cue.word('Armament', 4);
  const con = cue.word("Conqueror's", 4);
  return (
    <>
      <Background tint="#141018" dim={0.15} />
      <AbsoluteFill style={{ transform: useShake(con, 26, 16) }}>
        <ObservationEye x={200} y={1000} size={210} t={useRamp(obs - 4, obs + 4)} />
        <HakiFist x={540} y={1000} size={210} scale={useRamp(arm - 4, arm + 4, 0, 1, easeOutCubic)} />
        <ConquerorBolts x={880} y={1000} size={330} t={useRamp(con - 2, con + 8, 0, 1, easeOutCubic)} />
      </AbsoluteFill>
      <Tag top={1220} x={200} size={32} delay={obs}>OBSERVATION</Tag>
      <Tag top={1220} x={540} size={32} delay={arm}>ARMAMENT</Tag>
      <Tag top={1220} x={880} size={32} delay={con} color={MANGA_SPOT}>CONQUEROR'S</Tag>
      <SfxText x={540} y={600} delay={con + 4} size={120} rotate={-4} color={MANGA_SPOT} outline={INK}>THE RARE ONE!</SfxText>
      <Flash at={con} strength={0.45} color={MANGA_SPOT} />
      <Sfx at={obs} src="whoosh" volume={0.4} />
      <Sfx at={arm} src="boom" volume={0.4} />
      <Sfx at={con} src="boom" volume={0.65} />
    </>
  );
};

const Swords: React.FC = () => {
  const cue = useCue();
  const sword = cue.word('sword', 5);
  const twelve = cue.word('twelve', 5);
  const sup = cue.word('Supreme', 5);
  const out = useRamp(twelve - 8, twelve, 1, 0);
  const n = Math.round(useRamp(twelve, sup + 6, 0, 12));
  return (
    <>
      <Background tint="#121620" dim={0.15} />
      <Katana x={540} y={960} size={820} angle={-35} opacity={out} />
      {Array.from({ length: 12 }, (_, i) => {
        const col = i % 3, row = Math.floor(i / 3);
        return <Katana key={i} x={250 + col * 290} y={760 + row * 200} size={250} angle={-20} gold opacity={i < n ? 1 : 0} />;
      })}
      <Counter label="SUPREME GRADE BLADES" value={`${n}`} delay={twelve} top={1620} width={600} />
      <SfxText x={540} y={560} delay={sword} size={120} rotate={-4} color={MANGA_SPOT} outline={INK}>THE SWORD</SfxText>
      <Sfx at={sword} src="whoosh" volume={0.6} />
      <Sfx at={sup} src="boom" volume={0.5} />
    </>
  );
};

const MihawkScene: React.FC = () => {
  const cue = useCue();
  const mih = cue.word('Mihawk', 6);
  const yoru = cue.word('Yoru', 6);
  return (
    <>
      <Background tint="#0e0e16" dim={0.25} />
      <Yoru x={800} y={1080} size={1300} angle={18} shine={useRamp(yoru - 4, yoru + 16)} />
      <Mihawk x={470} y={920} size={780} scale={useRamp(0, 10, 0, 1, easeOutCubic)} glare={useRamp(yoru - 4, yoru + 4)} />
      <Tag top={1360} x={470} delay={mih}>DRACULE MIHAWK</Tag>
      <Title top={1500} delay={yoru - 2} size={110}>
        <span style={{ color: MANGA_SPOT }}>YORU</span>
      </Title>
      <Flash at={yoru} strength={0.45} />
      <Sfx at={yoru} src="boom" volume={0.6} />
    </>
  );
};

const Choose: React.FC = () => {
  const cue = useCue();
  const fruit = cue.word('Fruit', 7);
  const haki = cue.word('Haki', 7);
  const sword = cue.word('sword', 7);
  const choose = cue.word('choose', 7);
  const pick = (at: number) => 1 + 0.25 * useRamp(at, at + 5) - 0.25 * useRamp(at + 8, at + 14);
  return (
    <>
      <Background tint="#101422" dim={0.15} />
      <Sea y={1640} />
      <Luffy x={540} y={1330} size={600} />
      <DevilFruit x={210} y={760} size={230} scale={pick(fruit)} glow={0.5} />
      <HakiFist x={540} y={760} size={230} scale={pick(haki)} />
      <Katana x={870} y={760} size={300} />
      <SfxText x={540} y={480} delay={choose} size={120} rotate={-4} color={MANGA_SPOT} outline={INK}>CHOOSE ONE!</SfxText>
      <Sfx at={sword} src="whoosh" volume={0.4} />
      <Sfx at={choose} src="boom" volume={0.5} />
    </>
  );
};

const Outro: React.FC = () => (
  <>
    <Background tint="#101422" />
    <Sea y={1640} />
    <Luffy x={540} y={1200} size={760} />
    <Title top={420} delay={2}>ONE PIECE, EXPLAINED</Title>
  </>
);

export default defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing,
  scenes: [
    { line: 0, component: Hook },
    { line: 1, component: Fruit },
    { line: 2, component: Rubber },
    { line: 3, component: Logia },
    { line: 4, component: Kinds },
    { line: 5, component: Swords },
    { line: 6, component: MihawkScene },
    { line: 7, component: Choose },
    { outro: 2.2, component: Outro },
  ],
  musicHits: [
    { word: 'Piece', line: 0, boost: 1.4 },
    { word: 'swim', line: 1 },
    { word: 'rubber', line: 2, boost: 1.4 },
    { word: "Conqueror's", line: 4, boost: 1.6 },
    { word: 'Yoru', line: 6, boost: 1.5 },
  ],
});
