import React from 'react';
import { loadFont as loadCinzel } from '@remotion/google-fonts/Cinzel';
import { loadFont as loadElite } from '@remotion/google-fonts/SpecialElite';
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame } from 'remotion';
import { Sfx, defineVideo, useCue, useVideo } from '../../kit';
import type { MusicHit, SceneDef, Timing, VideoConfig } from '../../kit';
import { SFX_FONT } from '../../widgets/theme';
import { makeTimeline } from '../../engine/timeline';
import { FlashbackPanel, BrushWipe, type FlashPanel } from './Flashback';
import { Dust, Fade, FocusLines, Grade, Impact, Rain, Rays } from './fx';
import { ItemArt, Sparkle, isSword, type ItemSpec } from './Items';
import { GlovedGrip, Jack, JackBack } from './Jack';
import { GlovedFist, Goblet, GripFist, Owner } from './Owner';
import { BLOOD, GOLD, Glow, H, INK, JADE, LAMP, LAMP_HOT, RIM, Stroke, W, bump, clamp, easeOut, ramp, wobble, CharacterArtCtx, type CharacterArtMode, type MouthPose, type Viseme } from './paint';
import { animateCharacter, composeCharacterActions, type ActionName, type CharacterRigPose } from './animEngine';
import { Alley, Counter, Door, DoorSpill, Floor, GlassCase, Lantern, Shelves } from './Shop';

// ============================================================================
// THE ANIME PAWN SHOP, drawn in code: one template for every episode.
// Jack (a hooded seller) brings an item; the owner names it, remembers its story, and they bargain.
// The script has 20 lines in a fixed order (templates/pawn-anime/story.txt); each has its shot here.
// Everything that changes per episode is in videos/<video>/episode.json: the item, its name, the flashback
// pictures and the prices. An episode's Video.tsx is three lines.
// ============================================================================

const SIGN = `${loadCinzel('normal', { weights: ['600', '800'], subsets: ['latin'] }).fontFamily}, serif`;
const TYPE = `${loadElite('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily}, monospace`;
const FPS = 30;

/** the standard six; an episode can add more (counter2, ...): tags show in the order they're spoken, "deal" is SOLD */
export type PriceKey = 'ask' | 'lowball' | 'counter' | 'final_offer' | 'last_offer' | 'deal' | (string & {});
export type Price = { amount: number; who: string; word: string; line?: number };

export type AnimeEpisode = {
  video: string;
  episode: number;
  itemTitle: string;
  /** small line under the item's name when the owner names it */
  itemSubtitle?: string;
  currency?: string;
  item: ItemSpec;
  prices: Partial<Record<PriceKey, Price>>;
  /** a cursed item: the lights flicker when it's unwrapped (it arrives in a red cloth), it glows red in its case */
  cursed?: boolean;
  /** what the owner polishes in his first shot */
  polish?: 'goblet' | 'coin';
  /** character art renderer: 'code' (default SVG drawings) or 'sheet' (Flow character sheets) */
  characterArt?: CharacterArtMode;
  /** the memory: which picture plays over which script lines (see Flashback.tsx) */
  flashback?: { lines: number[]; panel: FlashPanel; count?: number }[];
  /** the word the "comes for them" threat flashes on (three red slashes) */
  threatWord?: string;
  tagline?: [string, string];
  question?: string;
  /** a different shot list (rarely needed; see STANDARD below) */
  shots?: ShotRow[];
};

type Kind =
  | 'descend' | 'doorOpen' | 'ownerPolish' | 'slam' | 'ownerLook' | 'jackOts' | 'draw' | 'ownerEye' | 'ownerReflect' | 'flashback'
  | 'sheathe' | 'ownerWarn' | 'jackAsk' | 'ownerLow' | 'twoShot' | 'twoShotJack' | 'jackCounter' | 'ownerThink' | 'walkout' | 'ownerWait'
  | 'ownerOffer' | 'jackDoor' | 'caseLock' | 'jackLeave' | 'lightsOut' | 'final';

/** [kind, anchor]: anchor "L5" = cut on the first word of line 5; "A5+0.3" = 0.3 s after line 5 ends */
type ShotRow = [Kind, string];

/** the standard episode (the 20 lines of templates/pawn-anime/story.txt) */
export const STANDARD: ShotRow[] = [
  ['descend', 'L0'], ['doorOpen', 'A0+0.3'], ['ownerPolish', 'L1'], ['slam', 'A1+0.25'], ['ownerLook', 'L2'],
  ['jackOts', 'L3'], ['draw', 'A3+0.15'], ['ownerReflect', 'L4'], ['flashback', 'L5'], ['sheathe', 'A8+0.15'],
  ['ownerWarn', 'L9'], ['jackAsk', 'L10'], ['ownerLow', 'L11'], ['jackCounter', 'L12'], ['ownerThink', 'A12+0.1'],
  ['walkout', 'A13+0.1'], ['ownerWait', 'L15'], ['ownerOffer', 'L16'], ['jackDoor', 'A16+0.1'], ['caseLock', 'A17+0.25'],
  ['jackLeave', 'L18'], ['final', 'A18+0.4'],
];

// ---------------------------------------------------------------------------- context

type Shot = { kind: Kind; from: number; dur: number };
type Ctx = {
  ep: AnimeEpisode;
  shots: Shot[];
  /** absolute frame (video clock) of a word / line */
  word: (w: string, line: number) => number;
  line: (line: number) => number;
  lineEnd: (line: number) => number;
  /** mouth openness 0..1 and estimated viseme for a speaker at an absolute frame */
  mouth: (speaker: string, f: number) => number;
  mouthPose: (speaker: string, f: number) => MouthPose;
  total: number;
};
const EpCtx = React.createContext<Ctx | null>(null);
const useEp = () => React.useContext(EpCtx)!;

/** what every shot gets: its own frame count, its length, and its start on the video clock */
type ShotProps = { f: number; dur: number; at: number };

const blinkAt = (f: number, seed: number) => {
  const p = (f + seed * 41) % 110;
  return p < 2 ? p / 2 : p < 5 ? 1 - (p - 2) / 3 : 0;
};

// ---------------------------------------------------------------------------- camera

/** a virtual camera over a 1080 x 1920 drawing: zoom from z0 to z1 around (cx, cy), with organic drift and shake */
const Cam: React.FC<{ f: number; dur: number; z?: [number, number]; c?: [number, number]; to?: [number, number]; shake?: number; drift?: number; children: React.ReactNode; ease?: (k: number) => number }> = ({
  f,
  dur,
  z = [1, 1.05],
  c = [W / 2, H / 2],
  to,
  shake = 0,
  drift = 3.5,
  children,
  ease,
}) => {
  const k = ramp(f, 0, dur, ease);
  const zoom = z[0] + (z[1] - z[0]) * k;
  const [cx, cy] = to ? [c[0] + (to[0] - c[0]) * k, c[1] + (to[1] - c[1]) * k] : c;
  const dx = drift ? Math.sin(f / 34) * drift + Math.sin(f / 71) * (drift * 0.4) : 0;
  const dy = drift ? Math.cos(f / 42) * (drift * 0.7) : 0;
  const sx = shake ? wobble(f * 0.9, 1) * shake : 0;
  const sy = shake ? wobble(f * 1.1, 7) * shake : 0;
  return <g transform={`translate(${W / 2 + sx + dx} ${H / 2 + sy + dy}) scale(${zoom}) translate(${-cx} ${-cy})`}>{children}</g>;
};

const Frame: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, ...style }}>
    {children}
  </svg>
);

// ---------------------------------------------------------------------------- backdrops for close-ups (with subtle parallax)

/** behind the owner: the shelves, out of focus, lamp-warm */
const OwnerBackdrop: React.FC<{ f: number; dim?: number; pan?: number }> = ({ f, dim = 1, pan = 10 }) => (
  <>
    <AbsoluteFill style={{ background: '#140d12' }} />
    <Frame style={{ filter: 'blur(9px)', opacity: 0.95 * dim }}>
      <g transform={`translate(${-Math.sin(f / 50) * pan} ${-Math.cos(f / 60) * (pan * 0.4)})`}>
        <g transform="translate(-700 -500) scale(2.1)">
          <Shelves frame={f} x0={0} w={1400} y0={420} gap={300} rows={4} lampX={700} />
        </g>
        <Lantern frame={f} x={260} y={330} s={1.6} seed={1} />
      </g>
    </Frame>
    <Frame>
      {[
        [200, 520, 60, 0.35],
        [880, 700, 46, 0.3],
        [140, 1180, 70, 0.22],
        [960, 1320, 54, 0.25],
        [700, 300, 40, 0.3],
      ].map(([x, y, r, o], i) => (
        <circle key={i} cx={x + Math.sin(f / 60 + i) * 6} cy={y} r={r} fill={LAMP_HOT} opacity={o * dim * (0.85 + 0.15 * Math.sin(f / 20 + i))} />
      ))}
    </Frame>
  </>
);

/** behind Jack: the door side of the shop, cold and dark, rain on the window */
const JackBackdrop: React.FC<{ f: number; pan?: number }> = ({ f, pan = 10 }) => (
  <>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #0d1220 0%, #151326 60%, #0b0a12 100%)' }} />
    <Frame style={{ filter: 'blur(10px)' }}>
      <g transform={`translate(${Math.sin(f / 54) * pan} ${Math.cos(f / 64) * (pan * 0.4)})`}>
        <rect x={560} y={260} width={420} height={700} fill="#1f3a5e" />
        <rect x={560} y={260} width={420} height={700} fill="#5b8bc0" opacity={0.35} />
        <line x1={770} y1={260} x2={770} y2={960} stroke="#0a0d16" strokeWidth={20} />
        <line x1={560} y1={610} x2={980} y2={610} stroke="#0a0d16" strokeWidth={20} />
        <Shelves frame={f} x0={-300} w={800} y0={700} gap={320} rows={3} scale={1.6} lampX={-400} />
      </g>
    </Frame>
    <Frame>
      <Rain frame={f} count={40} opacity={0.35} area={[560, 260, 420, 700]} />
      {[
        [700, 420, 30, 0.35],
        [880, 760, 22, 0.3],
        [620, 860, 40, 0.2],
        [300, 1500, 70, 0.15],
      ].map(([x, y, r, o], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#bfe0ff" opacity={o} />
      ))}
    </Frame>
  </>
);

// ---------------------------------------------------------------------------- the two characters in close-up

/** owner close-up. scale/centre put his head where the shot wants it; driven by animEngine */
const OwnerShot: React.FC<{ f: number; at: number; s?: number; head?: [number, number]; face?: Partial<React.ComponentProps<typeof Owner>>; rig?: CharacterRigPose; action?: ActionName; speak?: boolean }> = ({ f, at, s = 1.25, head = [560, 840], face = {}, rig, action, speak = true }) => {
  const { mouthPose } = useEp();
  const tx = head[0] - 510 * s;
  const ty = head[1] - 470 * s;
  const pose = speak ? mouthPose('Owner', at + f) : { open: 0, viseme: 'closed' as Viseme };
  const autoRig = rig ?? animateCharacter({ character: 'owner', action: action ?? (pose.open > 0.05 ? 'talk' : 'idle'), frame: at + f, duration: 9999, speech: pose.open });
  return (
    <g transform={`translate(${tx} ${ty}) scale(${s})`}>
      <Owner blink={blinkAt(at + f, 3)} mouth={pose.open} viseme={pose.viseme} rig={autoRig} {...face} />
    </g>
  );
};

const JackShot: React.FC<{ f: number; at: number; s?: number; head?: [number, number]; face?: Partial<React.ComponentProps<typeof Jack>>; rig?: CharacterRigPose; action?: ActionName; speak?: boolean }> = ({ f, at, s = 1.2, head = [500, 860], face = {}, rig, action, speak = true }) => {
  const { mouthPose } = useEp();
  const tx = head[0] - 540 * s;
  const ty = head[1] - 520 * s;
  const pose = speak ? mouthPose('Jack', at + f) : { open: 0, viseme: 'closed' as Viseme };
  const autoRig = rig ?? animateCharacter({ character: 'jack', action: action ?? (pose.open > 0.05 ? 'talk' : 'idle'), frame: at + f, duration: 9999, speech: pose.open });
  return (
    <g transform={`translate(${tx} ${ty}) scale(${s})`}>
      <Jack blink={blinkAt(at + f, 9)} mouth={pose.open} viseme={pose.viseme} rig={autoRig} {...face} />
    </g>
  );
};

// ---------------------------------------------------------------------------- the shots

const Descend: React.FC<ShotProps> = ({ f, dur }) => {
  const { ep } = useEp();
  const h = 3400;
  const k = ramp(f, 0, dur - 10);
  const y = -k * (h - H);
  return (
    <>
      <Frame>
        <g transform={`translate(0 ${y})`}>
          <Alley frame={f} h={h} />
        </g>
        <Rain frame={f} count={160} opacity={0.55} />
      </Frame>
      <Grade frame={f} warm={0.6} cold={1.3} vignette={0.8} />
      <Fade k={1 - ramp(f, 0, 24)} />
      <Title f={f} at={14} out={dur - 4} top={760} big="THE ANIME PAWN SHOP" small={`EPISODE ${String(ep.episode).padStart(2, '0')}`} />
      <Sfx at={10} src="escanor-walk/drone" volume={0.22} />
    </>
  );
};

const DoorOpen: React.FC<ShotProps> = ({ f, dur }) => {
  const open = ramp(f, 14, 34, easeOut);
  const walk = ramp(f, 34, dur);
  return (
    <>
      <Frame>
        <Cam f={f} dur={dur} z={[1.05, 1.12]} c={[540, 1050]}>
          <rect x={0} y={0} width={W} height={H} fill="#100b10" />
          <Shelves frame={f} x0={-200} w={300} y0={600} gap={300} rows={3} lampX={900} />
          <Floor y={1480} h={520} vanishX={540} />
          <Door frame={f} x={540} y={1480} s={1.3} open={open}>
            <g transform={`translate(${540} ${1480 + 10 - walk * 40}) scale(${0.95 + walk * 0.4})`}>
              <JackBack silhouette />
            </g>
          </Door>
          <DoorSpill x={540} y={1480} s={1.3} open={open} />
          <Glow cx={900} cy={300} r={500} color={LAMP} opacity={0.18} />
        </Cam>
        {open > 0 && <Rays frame={f} x={540} y={900} color={RIM} opacity={0.18 * open} dir={90} spread={60} />}
      </Frame>
      <Grade frame={f} warm={0.4} cold={1.4} vignette={0.85} />
      <Sfx at={4} src="repair-shop/click" volume={0.7} />
      <Sfx at={14} src="whoosh" volume={0.35} />
      <Sfx at={16} src="repair-shop/bell" volume={0.6} />
      <Sfx at={44} src="escanor-walk/step-far" volume={0.4} />
      <Sfx at={60} src="escanor-walk/step-far" volume={0.45} />
    </>
  );
};

/** a big gold coin with the pawnbroker's mark, seen a little turned */
const Coin: React.FC<{ turn?: number }> = ({ turn = 0 }) => {
  const sx = 0.78 + 0.22 * Math.cos(turn);
  return (
    <g transform={`scale(${sx} 1)`}>
      <ellipse cx={8} cy={8} rx={96} ry={96} fill="#000" opacity={0.35} />
      <circle r={96} fill="#9a6a1c" stroke={INK} strokeWidth={6} />
      <circle r={84} fill="#e0b04e" />
      <circle r={70} fill="none" stroke="#a87623" strokeWidth={5} />
      <path d="M -70 -30 A 76 76 0 0 1 30 -72" stroke="#fff3c4" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.85} />
      <text y={30} fontSize={86} textAnchor="middle" fill="#8a5a14" fontFamily="'Yu Mincho', 'MS Mincho', serif" fontWeight={700}>
        質
      </text>
    </g>
  );
};

const OwnerPolish: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep } = useEp();
  const rub = Math.sin(f * 0.22);
  return (
    <>
      <OwnerBackdrop f={at + f} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.05]} c={[560, 960]}>
          <OwnerShot f={f} at={at} action="inspect-item" face={{ look: [-0.3, 1], narrow: 0.5, shoulder: 0.5 + rub * 0.5, tilt: -4, nod: 0.6 }} />
          {ep.polish === 'coin' ? (
            <g transform="translate(360 1450) scale(1.3)">
              {/* the coin held up between gloved fingers, a cloth rubbing its upper half */}
              <g transform="translate(-30 110) scale(0.85)">
                <GlovedFist />
              </g>
              <Coin turn={Math.sin(f / 40) * 0.5} />
              <g transform={`translate(${110 + rub * 30} ${-70 + Math.cos(f * 0.22) * 12}) scale(0.8)`}>
                <path d="M -50 -60 C -10 -90 60 -70 90 -30 C 110 10 80 60 30 70 C -10 76 -60 50 -66 10 Z" fill="#c9b48a" stroke="#170f14" strokeWidth={5} />
                <path d="M -40 -20 C 0 -44 40 -40 76 -14" stroke="#8a7552" strokeWidth={3} fill="none" />
                <g transform="translate(-10 -140) scale(0.8)">
                  <GlovedFist />
                </g>
              </g>
              <Sparkle x={-60} y={-70} r={30 * Math.abs(Math.sin(f / 9))} />
            </g>
          ) : (
            <g transform="translate(290 1830) scale(1.25)">
              <Goblet />
              <g transform={`translate(${rub * 40} -170)`}>
                <path d="M -70 -40 C -30 -70 40 -66 80 -30 C 96 0 70 40 20 46 C -30 50 -80 30 -84 0 Z" fill="#c9b48a" stroke="#170f14" strokeWidth={5} />
                <path d="M -60 -10 C -20 -30 30 -30 70 -10" stroke="#8a7552" strokeWidth={3} fill="none" />
                <g transform="translate(-30 -150) scale(0.8)">
                  <GlovedFist />
                </g>
              </g>
              <Sparkle x={-70} y={-230} r={26 * Math.abs(Math.sin(f / 9))} />
            </g>
          )}
        </Cam>
        <Dust frame={at + f} />
      </Frame>
      <Grade frame={f} />
    </>
  );
};

/** cursed items: the shop's lamps stutter (1 = full light). Deterministic, in short dips. */
const flickerAt = (f: number, from: number, to: number) => {
  if (f < from || f > to) return 1;
  const p = f - from;
  const dips = [[0, 3, 0.25], [5, 7, 0.55], [9, 14, 0.12], [18, 20, 0.4]] as const;
  for (const [a, b, v] of dips) if (p >= a && p <= b) return v;
  return 1;
};

/** the red cloth the cursed blade arrives in: wraps the scabbard; `off` 0..1 pulls it away */
const RedCloth: React.FC<{ length: number; off?: number }> = ({ length, off = 0 }) => {
  const s = length / 1000;
  if (off >= 1) return null;
  return (
    <g transform={`scale(${s}) translate(${off * 420} ${-off * 230}) rotate(${off * 18})`} opacity={1 - off * off * off}>
      {/* a bright crimson silk bundle over the whole sword, hilt included, so it reads apart from the dark red scabbard */}
      <path d="M -540 -62 C -300 -78 0 -58 260 -70 C 380 -74 460 -56 500 -40 L 510 46 C 430 66 330 54 200 64 C -40 76 -300 62 -546 58 C -566 20 -566 -24 -540 -62 Z" fill="#c8202a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* gold pattern woven in */}
      <path d={`M -520 0 ${Array.from({ length: 24 }, (_, i) => `L ${-500 + i * 42} ${i % 2 ? -34 : 34}`).join(' ')}`} stroke="#e8c27a" strokeWidth={5} fill="none" opacity={0.75} />
      {/* folds */}
      {[-420, -260, -100, 60, 220, 380].map((x, i) => (
        <path key={i} d={`M ${x} -62 C ${x + 34} -14 ${x - 24} 24 ${x + 16} 62`} stroke="#6e0a10" strokeWidth={8} fill="none" opacity={0.6} />
      ))}
      <path d="M -530 -44 C -260 -60 160 -44 490 -30" stroke="#ff7a80" strokeWidth={6} fill="none" opacity={0.55} />
      {/* white cord ties */}
      {[-360, 300].map((x) => (
        <g key={x}>
          <path d={`M ${x - 14} -70 C ${x - 6} -20 ${x - 18} 20 ${x - 10} 70`} stroke="#f4efe4" strokeWidth={16} fill="none" strokeLinecap="round" />
          <path d={`M ${x - 14} -70 C ${x - 6} -20 ${x - 18} 20 ${x - 10} 70`} stroke={INK} strokeWidth={2} fill="none" strokeDasharray="8 8" opacity={0.5} />
        </g>
      ))}
      {/* the knot and its tassel */}
      <circle cx={300} cy={6} r={26} fill="#f4efe4" stroke={INK} strokeWidth={4} />
      <path d="M 306 26 C 318 80 300 130 326 190 L 352 182 C 334 128 344 78 326 24 Z" fill="#f4efe4" stroke={INK} strokeWidth={4} />
    </g>
  );
};

const Slam: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep, shots } = useEp();
  // a cursed blade arrives wrapped, until the owner unwraps it in the first close-up of it
  const wrapped = !!ep.cursed && isSword(ep.item) && !shots.some((s) => s.kind === 'draw' && s.from < at);
  const land = 10;
  const drop = ramp(f, 0, land, (k) => k * k);
  const y = -500 + drop * 1690; // lands at 1190
  const release = ramp(f, land + 10, land + 22);
  const lift = ramp(f, land + 22, land + 40);
  const shake = f >= land && f < land + 10 ? (1 - (f - land) / 10) * 22 : 0;
  return (
    <>
      <AbsoluteFill style={{ background: '#120c10' }} />
      <Frame style={{ filter: 'blur(8px)' }}>
        <Shelves frame={at + f} x0={-200} w={1500} y0={330} gap={320} rows={2} scale={1.5} lampX={540} />
        <Lantern frame={at + f} x={800} y={260} s={1.2} />
        {/* the owner behind the counter, out of focus: stops polishing and recoils in surprise */}
        <g transform="translate(330 360) scale(0.9)">
          <Owner rig={animateCharacter({ character: 'owner', action: f >= land ? 'surprised' : 'idle', frame: f, startFrame: f >= land ? land : 0, duration: Math.max(18, dur - land), intensity: 0.7, face: { lookX: -0.25, lookY: 0.8, narrow: f >= land ? 0 : 0.5 } })} />
        </g>
      </Frame>
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.08]} c={[540, 1200]} shake={shake}>
          {/* the counter top, seen low and close */}
          <path d="M -100 1060 L 1180 1060 L 1180 2000 L -100 2000 Z" fill="#5a3324" />
          <path d="M -100 1060 L 1180 1060 L 1180 1090 L -100 1090 Z" fill="#8a5236" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M ${-100 + i * 160} 1060 C ${-200 + i * 180} 1400 ${-300 + i * 200} 1700 ${-400 + i * 230} 2000`} stroke="#3e2218" strokeWidth={4} fill="none" opacity={0.6} />
          ))}
          <ellipse cx={540} cy={1240} rx={620} ry={170} fill="#2f4a3a" opacity={0.9} />
          <ellipse cx={540} cy={1240} rx={620} ry={170} fill="none" stroke="#c9a24c" strokeWidth={6} opacity={0.6} />
          <Glow cx={540} cy={1180} r={600} ry={260} color={LAMP} opacity={0.3} />
          {/* the item, dropped flat */}
          <g transform={`translate(540 ${y}) rotate(-4)`}>
            <ellipse cx={0} cy={44} rx={480 * Math.min(1, drop + 0.2)} ry={26} fill="#000" opacity={0.45 * drop} />
            <ItemArt item={ep.item} length={isSword(ep.item) ? 980 : 520} />
            {wrapped && <RedCloth length={980} />}
            {/* Jack's gloved hand on it, letting go and lifting away */}
            <g transform={`translate(${isSword(ep.item) ? 20 : 0} ${-40 - lift * 600}) rotate(${-8 + lift * 10}) scale(1.15)`}>
              <g transform="translate(-110 -110)">
                <GlovedGrip open={release} />
              </g>
            </g>
          </g>
          {/* dust puffs on impact */}
          {f >= land &&
            Array.from({ length: 10 }, (_, i) => {
              const k = Math.min(1, (f - land) / 24);
              const side = i % 2 ? 1 : -1;
              return <circle key={i} cx={540 + side * (220 + i * 30 + k * 160)} cy={1210 - k * (40 + i * 10)} r={20 + k * 50} fill="#e8d6b8" opacity={0.3 * (1 - k)} />;
            })}
        </Cam>
        {f >= land && f < land + 8 && <FocusLines frame={f} cx={540} cy={1200} inner={360} opacity={0.75} />}
      </Frame>
      <Grade frame={f} warm={1.2} />
      <Impact frame={f} at={land} />
      <Sfx at={land} src="repair-shop/thump" volume={0.95} />
      <Sfx at={land} src="escanor-walk/impact" volume={0.35} />
    </>
  );
};

const OwnerLook: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { mouthPose } = useEp();
  const speech = mouthPose('Owner', at + f).open;
  const rig = composeCharacterActions(
    'owner',
    f,
    [
      { action: 'idle', startFrame: 0, duration: 12 },
      { action: 'surprised', startFrame: 8, duration: 20, intensity: 0.55 },
      { action: 'inspect-item', startFrame: 18, duration: Math.max(24, dur - 18), intensity: 0.9, face: { lookX: -0.7, lookY: 0.15, narrow: 0.1 } },
    ],
    speech,
  );
  return (
    <>
      <OwnerBackdrop f={at + f} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.14]} c={[560, 860]}>
          <OwnerShot f={f} at={at} rig={rig} />
        </Cam>
        <Dust frame={at + f} />
      </Frame>
      <Grade frame={f} vignette={0.8} />
    </>
  );
};

/** Jack, over the owner's shoulder */
const JackOts: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { mouthPose } = useEp();
  const speech = mouthPose('Jack', at + f).open;
  const rig = animateCharacter({
    character: 'jack',
    action: 'talk',
    frame: f,
    duration: dur,
    intensity: 0.9,
    speech,
    face: { smirk: ramp(f, 20, 45) * 0.6, glint: 1.15 },
  });
  return (
    <>
      <JackBackdrop f={at + f} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.05]} c={[540, 960]}>
          <JackShot f={f} at={at} s={1.0} head={[430, 820]} rig={rig} />
          {/* the owner's shoulder and white hair, close to camera, out of focus */}
          <g style={{ filter: 'blur(10px)' }}>
            <path d="M 700 2000 C 700 1700 760 1420 900 1300 C 980 1240 1100 1220 1200 1230 L 1200 2000 Z" fill="#1b1520" />
            <path d="M 860 1080 C 900 900 1060 860 1200 920 L 1200 1300 C 1100 1290 980 1290 900 1320 C 860 1250 850 1160 860 1080 Z" fill="#3a2a2e" />
            <path d="M 880 1150 C 920 1080 1000 1060 1100 1080 L 1200 1100 L 1200 1300 C 1080 1260 960 1260 900 1300 Z" fill="#d9d3e0" opacity={0.85} />
          </g>
        </Cam>
      </Frame>
      <Grade frame={f} warm={0.6} cold={1.2} />
    </>
  );
};

/** the macro: the owner's thumb pushes the guard and an inch of steel comes out of the scabbard */
const Draw: React.FC<ShotProps & { reverse?: boolean }> = ({ f, dur, at, reverse = false }) => {
  const { ep } = useEp();
  const sword = isSword(ep.item);
  // a cursed blade: the owner first pulls the red cloth off, then the steel shows and the lamps stutter
  const unwrap = !reverse && !!ep.cursed && sword;
  const d0 = unwrap ? 16 : 0;
  const pull = reverse ? 1 - ramp(f, 2, 14, easeOut) : ramp(f, 10 + d0, 22 + d0, easeOut);
  const gleam = reverse ? null : interpolate(f, [24 + d0, 46 + d0], [-0.1, 1.1], clamp);
  const click = reverse ? 14 : 22 + d0;
  const light = unwrap ? flickerAt(f, click + 2, click + 24) : 1;
  const sc = 2.4; // the sword is 2400 px long: the guard fills the middle of the frame
  return (
    <>
      <AbsoluteFill style={{ background: '#0b0709' }} />
      {/* the counter and its green felt, out of focus */}
      <Frame style={{ filter: 'blur(16px)', opacity: 0.25 + 0.75 * light }}>
        <path d="M -100 700 L 1180 640 L 1180 2000 L -100 2000 Z" fill="#4a2a1e" />
        <ellipse cx={560} cy={1080} rx={760} ry={420} fill="#2c4636" />
        <Glow cx={380} cy={600} r={520} color={LAMP} opacity={0.45} />
        <Glow cx={900} cy={1500} r={260} color={LAMP_HOT} opacity={0.25} />
        <circle cx={180} cy={360} r={60} fill={LAMP_HOT} opacity={0.4} />
        <circle cx={920} cy={300} r={44} fill={LAMP_HOT} opacity={0.3} />
      </Frame>
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.1]} c={[520, 1000]} shake={!reverse && f > 22 && f < 28 ? 6 : 0}>
          {sword ? (
            <g transform="translate(1100 1000) rotate(-14)">
              <ellipse cx={-200} cy={70} rx={1100} ry={34} fill="#000" opacity={0.35} />
              <ItemArt item={ep.item} length={1000 * sc} drawn={pull} gleam={gleam} />
              {unwrap && <RedCloth length={1000 * sc} off={ramp(f, 3, 18)} />}
              {/* the left hand holds the scabbard by its mouth; the thumb pushes the guard */}
              <g transform={`translate(${-236 * sc + 18} 0) scale(1.15)`}>
                <GripFist thumb={50 + pull * 30} r={52} />
              </g>
            </g>
          ) : (
            <g transform="translate(540 1000) rotate(-8)">
              <ItemArt item={ep.item} length={820} gleam={gleam} />
            </g>
          )}
          {!reverse && f > click && <Sparkle x={sword ? 470 : 540} y={sword ? 1150 : 940} r={130 * bump(f, click, click + 18)} color={unwrap ? '#ffd0d0' : undefined} />}
        </Cam>
      </Frame>
      <Grade frame={f} warm={1.1 * light} cold={unwrap ? 1 + (1 - light) * 0.6 : 1} vignette={0.85 + (1 - light) * 0.1} />
      {unwrap && light < 1 && <AbsoluteFill style={{ background: '#000', opacity: (1 - light) * 0.55 }} />}
      {unwrap && <AbsoluteFill style={{ background: BLOOD, opacity: 0.1 * bump(f, click, click + 30), mixBlendMode: 'screen' }} />}
      {unwrap && <Sfx at={0} src="whoosh" volume={0.3} />}
      {unwrap && <Sfx at={click + 2} src="escanor-walk/drone" volume={0.3} />}
      {!reverse && <Sfx at={click} src="escanor-walk/shing" volume={0.65} />}
      {reverse && <Sfx at={click} src="repair-shop/click" volume={0.8} />}
    </>
  );
};

/** extreme close-up of the owner's eye as he recognizes the artifact */
const OwnerEye: React.FC<ShotProps> = ({ f, dur, at }) => {
  const band = interpolate(f, [0, Math.min(28, dur)], [0, 1], clamp);
  return (
    <>
      <OwnerBackdrop f={at + f} dim={0.55} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.12]} c={[540, 860]}>
          <OwnerShot f={f} at={at} s={4.1} head={[735, 960]} speak={false} face={{ look: [-0.55, 0.2], reflect: band, shock: 0.65, brow: 0.45, lean: 0.4 }} />
        </Cam>
        <Sparkle x={420} y={820} r={70 * bump(f, 4, 24)} />
      </Frame>
      <Grade frame={f} warm={0.85} vignette={0.9} />
    </>
  );
};

const OwnerReflect: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep } = useEp();
  const band = interpolate(f, [0, 32], [0, 1], clamp);
  const pull = ramp(f, 16, 34, easeOut);
  const s = 3.85 - pull * 1.65;
  const hx = 730 - pull * 90;
  const hy = 955 - pull * 135;
  const nameOut = Math.max(42, dur - 8);
  return (
    <>
      <OwnerBackdrop f={at + f} dim={0.7} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.06]} c={[540, 900]}>
          <OwnerShot f={f} at={at} s={s} head={[hx, hy]} face={{ look: [-0.5, 0.35], reflect: band, shock: 0.55 - pull * 0.15, brow: 0.35, lean: 0.35 }} />
        </Cam>
        <Sparkle x={420} y={800} r={60 * bump(f, 6, 30)} />
      </Frame>
      <Grade frame={f} warm={0.9} />
      <ItemName f={f} at={12} out={nameOut} title={ep.itemTitle} sub={ep.itemSubtitle} />
      <Sfx at={2} src="escanor-walk/riser" volume={0.25} />
    </>
  );
};

/** the memory: brush wipe in, the picked panels over their lines, silence before oath, blade-glint out */
const Flashback: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep, line } = useEp();
  const panels = ep.flashback ?? [{ lines: [5, 6, 7, 8], panel: 'relic' as FlashPanel }];
  const starts = panels.map((p) => line(p.lines[0]) - at);
  const idx = starts.reduce((acc, s, i) => (f >= s - 2 ? i : acc), 0);
  const p = panels[idx];
  const s0 = idx === 0 ? 0 : starts[idx];
  const s1 = idx + 1 < panels.length ? starts[idx + 1] : dur;
  const oathIdx = panels.findIndex((x) => x.panel === 'oath' || x.panel === 'stance');
  const oathAt = oathIdx > 0 ? starts[oathIdx] : -1;
  const glintK = ramp(f, dur - 12, dur - 2);
  return (
    <>
      <FlashbackPanel panel={p.panel} frame={f - s0} dur={s1 - s0} item={ep.item} count={p.count} />
      {/* a quick ink cut between panels */}
      {idx > 0 && f - s0 < 6 && <AbsoluteFill style={{ background: '#14100e', opacity: 1 - (f - s0) / 6 }} />}
      {/* blade-glint transition back to the shop */}
      {f >= dur - 14 && (
        <Frame>
          <g opacity={bump(f, dur - 14, dur)}>
            <Stroke from={[-100, 1480 - glintK * 200]} via={[540, 940]} to={[1180, 440 + glintK * 100]} w={38 * (1 - glintK * 0.4)} color="#dff4ff" opacity={0.9} />
            <Stroke from={[-100, 1480 - glintK * 200]} via={[540, 940]} to={[1180, 440 + glintK * 100]} w={12} color="#ffffff" />
          </g>
        </Frame>
      )}
      <BrushWipe k={1 + ramp(f, 0, 12)} />
      <BrushWipe k={ramp(f, dur - 12, dur)} />
      <Sfx at={0} src="whoosh" volume={0.35} />
      <Audio
        src={staticFile('sfx/hxh-morel/wind-ambience.wav')}
        loop
        volume={(fr) => {
          if (oathAt > 0 && fr >= oathAt - 18 && fr < oathAt + 6) return 0.02;
          return 0.24;
        }}
      />
      {f >= dur - 12 && <Sfx at={dur - 12} src="escanor-walk/shing" volume={0.32} />}
    </>
  );
};

const Sheathe: React.FC<ShotProps> = (p) => <Draw {...p} reverse />;

const OwnerWarn: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep, word, mouthPose } = useEp();
  const warnRow = (ep.shots ?? STANDARD).find((r) => r[0] === 'ownerWarn')?.[1]?.match(/^L(\d+)/);
  const warnLine = warnRow ? parseInt(warnRow[1], 10) : 9;
  let hit = -999;
  try {
    hit = word(ep.threatWord ?? 'comes', warnLine) - at;
  } catch {
    hit = Math.round(dur * 0.6);
  }
  const flick = 0.75 + 0.25 * Math.abs(Math.sin(f / 3.2) * Math.sin(f / 7.7));
  const speech = mouthPose('Owner', at + f).open;
  const rig = composeCharacterActions(
    'owner',
    f,
    [
      { action: 'talk', startFrame: 0, duration: dur, intensity: 0.9 },
      { action: 'point', startFrame: Math.max(0, hit - 6), duration: 30, intensity: 1.0, face: { lookX: -0.7, lookY: 0, narrow: 0.35, brow: -0.8 } },
    ],
    speech,
  );
  return (
    <>
      <OwnerBackdrop f={at + f} dim={0.55 * flick} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.05, 1.18]} c={[560, 820]}>
          <OwnerShot f={f} at={at} s={1.4} rig={rig} face={{ key: 0.6 * flick, rim: 1.4 }} />
        </Cam>
        {f >= hit && <Slashes f={f - hit} />}
      </Frame>
      <Grade frame={f} warm={0.5 * flick} cold={1.5} vignette={0.9} />
      {f >= hit && f < hit + 4 && <AbsoluteFill style={{ background: BLOOD, opacity: 0.35 }} />}
      <Sfx at={hit} src="escanor-walk/impact" volume={0.6} />
      <Sfx at={hit} src="escanor-walk/shing" volume={0.4} />
    </>
  );
};

/** three red sword slashes tearing across the frame */
const Slashes: React.FC<{ f: number }> = ({ f }) => {
  const fade = f < 30 ? 1 : Math.max(0, 1 - (f - 30) / 14);
  return (
    <g opacity={fade}>
      {[0, 1, 2].map((i) => {
        const k = Math.min(1, Math.max(0, (f - i * 2) / 5));
        if (k <= 0) return null;
        const x0 = -120;
        const y0 = 1180 + i * 170;
        const x1 = x0 + k * 1360;
        const y1 = y0 - k * 640;
        const mx = (x0 + x1) / 2;
        const my = (y0 + y1) / 2;
        return (
          <g key={i}>
            <g style={{ filter: 'blur(10px)' }}>
              <Stroke from={[x0, y0]} via={[mx, my]} to={[x1, y1]} w={46} color={BLOOD} opacity={0.8} />
            </g>
            <Stroke from={[x0, y0]} via={[mx, my]} to={[x1, y1]} w={30} color={BLOOD} />
            <Stroke from={[x0 + 40, y0 - 18]} via={[mx, my]} to={[x1 - 40, y1 + 18]} w={7} color="#ffe9e0" />
          </g>
        );
      })}
    </g>
  );
};

const JackAsk: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { mouthPose } = useEp();
  const speech = mouthPose('Jack', at + f).open;
  const rig = composeCharacterActions(
    'jack',
    f,
    [
      { action: 'point', startFrame: 0, duration: Math.min(34, dur), intensity: 0.85, face: { smirk: 0.55, glint: 1.25 } },
      { action: 'negotiate', startFrame: 18, duration: Math.max(20, dur - 18), intensity: 0.9, face: { smirk: 0.5, glint: 1.2 } },
    ],
    speech,
  );
  return (
    <>
      <JackBackdrop f={at + f} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.1]} c={[500, 860]}>
          <JackShot f={f} at={at} rig={rig} />
        </Cam>
      </Frame>
      <Grade frame={f} warm={0.7} cold={1.2} />
    </>
  );
};

/** medium two-shot across the counter: Jack on the left, Owner on the right, item between them */
const CounterTwoShot: React.FC<ShotProps & { ownerFace?: Partial<React.ComponentProps<typeof Owner>>; jackFace?: Partial<React.ComponentProps<typeof Jack>>; ownerRig?: CharacterRigPose; jackRig?: CharacterRigPose; speakOwner?: boolean; speakJack?: boolean; camTo?: [number, number] }> = ({
  f,
  dur,
  at,
  ownerFace = {},
  jackFace = {},
  ownerRig,
  jackRig,
  speakOwner = true,
  speakJack = false,
  camTo = [560, 980],
}) => {
  const { ep, mouthPose } = useEp();
  const t = at + f;
  const oPose = speakOwner ? mouthPose('Owner', t) : { open: 0, viseme: 'closed' as Viseme };
  const jPose = speakJack ? mouthPose('Jack', t) : { open: 0, viseme: 'closed' as Viseme };
  const oRig = ownerRig ?? animateCharacter({ character: 'owner', action: speakOwner ? 'negotiate' : 'idle', frame: f, duration: dur, intensity: 0.9, speech: oPose.open });
  const jRig = jackRig ?? animateCharacter({ character: 'jack', action: speakJack ? 'negotiate' : 'idle', frame: f, duration: dur, intensity: 0.85, speech: jPose.open });
  return (
    <>
      <AbsoluteFill style={{ background: '#130c11' }} />
      <Frame style={{ filter: 'blur(4px)' }}>
        <g transform={`translate(${-Math.sin(t / 50) * 8} 0)`}>
          <Shelves frame={t} x0={-120} w={1320} y0={360} gap={260} rows={4} scale={0.95} lampX={680} />
        </g>
      </Frame>
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.06]} c={[540, 980]} to={camTo}>
          <Lantern frame={t} x={540} y={240} s={0.88} seed={2} />
          <Glow cx={540} cy={920} r={540} color={LAMP} opacity={0.22} />
          {/* Jack on screen-left, facing screen-right */}
          <g transform="translate(-80 440) scale(0.76)">
            <Jack blink={blinkAt(t, 9)} mouth={jPose.open} viseme={jPose.viseme} rig={jRig} {...jackFace} />
          </g>
          {/* Owner on screen-right, facing screen-left */}
          <g transform="translate(380 420) scale(0.76)">
            <Owner blink={blinkAt(t, 3)} mouth={oPose.open} viseme={oPose.viseme} rig={oRig} {...ownerFace} />
          </g>
          {/* Counter + item resting between them */}
          <Counter x={0} y={1200} w={1080} depth={70} front={760} />
          <g transform="translate(540 1228) rotate(-2)">
            <ItemArt item={ep.item} length={isSword(ep.item) ? 460 : 220} />
          </g>
        </Cam>
        <Dust frame={t} />
      </Frame>
      <Grade frame={f} warm={0.9} cold={1.05} vignette={0.82} />
    </>
  );
};

const OwnerLow: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { mouthPose } = useEp();
  const oSpeech = mouthPose('Owner', at + f).open;
  const glance = ramp(f, 8, 28);
  const irritate = ramp(f, 16, 36);
  const ownerRig = animateCharacter({
    character: 'owner',
    action: 'negotiate',
    frame: f,
    duration: dur,
    intensity: 0.9,
    speech: oSpeech,
    face: { lookX: -0.45 - 0.25 * glance, lookY: 0.65 - 0.45 * glance, narrow: 0.45, brow: -0.55 },
  });
  const jackRig = composeCharacterActions(
    'jack',
    f,
    [
      { action: 'idle', startFrame: 0, duration: 18, face: { smirk: 0.4 * (1 - irritate) } },
      { action: 'surprised', startFrame: 12, duration: 18, intensity: 0.45 },
      { action: 'negotiate', startFrame: 22, duration: Math.max(20, dur - 22), intensity: 0.8, face: { smirk: 0, glint: 0.85 } },
    ],
    0,
  );
  return <CounterTwoShot f={f} dur={dur} at={at} camTo={[590, 960]} ownerRig={ownerRig} jackRig={jackRig} />;
};

/** the two-shot with Jack talking: he leans in; the owner keeps glancing at the item between them */
const TwoShotJack: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { mouthPose } = useEp();
  const jSpeech = mouthPose('Jack', at + f).open;
  const glance = Math.sin(f / 14) > 0.2 ? 1 : 0;
  const jackRig = animateCharacter({ character: 'jack', action: 'negotiate', frame: f, duration: dur, intensity: 0.95, speech: jSpeech, face: { smirk: 0.45, glint: 1.2 } });
  const ownerRig = animateCharacter({ character: 'owner', action: 'idle', frame: f, duration: dur, intensity: 0.8, face: { lookX: -0.35 + glance * 0.1, lookY: 0.35 + glance * 0.5, narrow: 0.35, brow: 0.3, sweat: ramp(f, 10, 40) } });
  return <CounterTwoShot f={f} dur={dur} at={at} camTo={[500, 960]} ownerRig={ownerRig} jackRig={jackRig} speakOwner={false} speakJack />;
};

const JackCounter: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { word, mouthPose } = useEp();
  let see = Math.round(dur * 0.7);
  try {
    see = word('see', 12) - at;
  } catch {
    /* custom script without "see" */
  }
  const g = 1.1 + bump(f, see - 6, see + 30) * 0.9;
  const speech = mouthPose('Jack', at + f).open;
  const rig = composeCharacterActions(
    'jack',
    f,
    [
      { action: 'point', startFrame: 0, duration: 28, intensity: 1.0, face: { glint: g, reveal: bump(f, see - 6, see + 40) * 0.35, smirk: 0.3 } },
      { action: 'negotiate', startFrame: 18, duration: Math.max(24, dur - 18), intensity: 0.95, face: { glint: g, reveal: bump(f, see - 6, see + 40) * 0.35, smirk: 0.3 } },
    ],
    speech,
  );
  return (
    <>
      <JackBackdrop f={at + f} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.22]} c={[540, 760]}>
          <JackShot f={f} at={at} rig={rig} />
        </Cam>
      </Frame>
      <Grade frame={f} warm={0.7} cold={1.2} />
      <Sfx at={see} src="hxh-morel/nen-charge" volume={0.2} />
    </>
  );
};

const OwnerThink: React.FC<ShotProps> = ({ f, dur, at }) => {
  const look = f < 20 ? -0.7 : f < 40 ? 0.4 : -0.6;
  const rig = animateCharacter({
    character: 'owner',
    action: 'inspect-item',
    frame: f,
    duration: dur,
    intensity: 0.7,
    face: { lookX: look, lookY: 0.3, narrow: 0.25, brow: -0.2, sweat: ramp(f, 6, 30) },
  });
  return (
    <>
      <OwnerBackdrop f={at + f} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.15]} c={[560, 820]}>
          <OwnerShot f={f} at={at} rig={rig} />
        </Cam>
      </Frame>
      <Grade frame={f} vignette={0.85} />
      <Sfx at={0} src="repair-shop/clock" volume={0.35} />
    </>
  );
};

/** the wide shop. Used by the walk-out (Jack takes the item and heads for the door) and the final shot */
const ShopWide: React.FC<{ f: number; at: number; jack?: { x: number; y: number; s: number; walk: number; moving: boolean; turn?: number; carry: boolean } | null; caseLit?: number; itemOnCounter?: boolean; door?: number; ownerFace?: Partial<React.ComponentProps<typeof Owner>> }> = ({
  f,
  at,
  jack,
  caseLit = 0,
  itemOnCounter = false,
  door = 0,
  ownerFace = {},
}) => {
  const { ep, mouthPose } = useEp();
  const t = at + f;
  const oPose = mouthPose('Owner', t);
  return (
    <>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#140d12" />
      <Shelves frame={t} x0={-100} w={1300} y0={380} gap={240} rows={4} scale={0.9} lampX={720} />
      <Floor y={1330} h={700} vanishX={560} />
      <Door frame={t} x={190} y={1330} s={0.82} open={door} />
      <DoorSpill x={190} y={1330} s={0.82} open={door} reach={400} />
      {/* the owner behind the counter */}
      <g transform="translate(600 620) scale(0.52)">
        <Owner blink={blinkAt(t, 3)} mouth={oPose.open} viseme={oPose.viseme} look={[-0.6, 0.2]} {...ownerFace} />
      </g>
      <Counter x={430} y={1130} w={760} depth={60} front={330} />
      {/* the glass case on the counter */}
      <g transform="translate(0 0)">
        <GlassCase frame={t} x={640} y={1100} w={300} lid={0} light={caseLit}>
          {caseLit > 0 && (
            <g transform="translate(640 1100) rotate(-3)">
              <ItemArt item={ep.item} length={isSword(ep.item) ? 280 : 150} />
            </g>
          )}
        </GlassCase>
      </g>
      {itemOnCounter && (
        <g transform="translate(860 1150) rotate(-3)">
          <ItemArt item={ep.item} length={isSword(ep.item) ? 300 : 160} />
        </g>
      )}
      <Lantern frame={t} x={300} y={280} s={0.8} seed={1} />
      <Lantern frame={t} x={820} y={330} s={0.9} seed={2} />
      {caseLit > 0 && <Glow cx={640} cy={1060} r={380} color={ep.cursed ? '#ff3b3b' : LAMP_HOT} opacity={(ep.cursed ? 0.22 + 0.1 * Math.sin(t / 9) : 0.35) * caseLit} />}
      {jack && (
        <g transform={`translate(${jack.x} ${jack.y}) scale(${jack.s})`}>
          <JackBack walk={jack.walk} moving={jack.moving} turn={jack.turn ?? 0} item={jack.carry ? <g transform="rotate(84)"><ItemArt item={ep.item} length={isSword(ep.item) ? 300 : 120} /></g> : undefined} />
        </g>
      )}
    </>
  );
};

const Walkout: React.FC<ShotProps> = ({ f, dur, at }) => {
  const take = 12;
  const w = ramp(f, take + 6, dur + 6, (k) => k);
  const x = 700 - w * 470;
  const y = 1760 - w * 380;
  const s = 1.5 - w * 0.75;
  return (
    <>
      <Frame>
        <Cam f={f} dur={dur} z={[1.12, 1.0]} c={[600, 1100]}>
          <ShopWide f={f} at={at} itemOnCounter={f < take} jack={{ x, y, s, walk: ((at + f) / 22), moving: f > take + 4, carry: f >= take }} ownerFace={{ look: [-0.8, 0.3], brow: 0.2 }} />
        </Cam>
        <Dust frame={at + f} />
      </Frame>
      <Grade frame={f} />
      {[take + 8, take + 26, take + 44, take + 62, take + 80].map((t) => (
        <Sfx key={t} at={t} src="escanor-walk/step" volume={0.4} />
      ))}
    </>
  );
};

const OwnerWait: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { mouthPose } = useEp();
  const speech = mouthPose('Owner', at + f).open;
  const rig = composeCharacterActions(
    'owner',
    f,
    [
      { action: 'surprised', startFrame: 0, duration: 22, intensity: 0.9, face: { lookX: -1, lookY: -0.2, brow: 0.7, shock: 0.6 } },
      { action: 'point', startFrame: 6, duration: Math.max(20, dur - 6), intensity: 0.95, face: { lookX: -0.95, lookY: -0.1, brow: 0.65, shock: 0.5 } },
    ],
    speech,
  );
  return (
    <>
      <OwnerBackdrop f={at + f} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.25]} c={[540, 880]} shake={f < 8 ? 10 : 0} ease={easeOut}>
          <OwnerShot f={f} at={at} rig={rig} />
        </Cam>
        <FocusLines frame={f} cx={480} cy={880} inner={430} opacity={0.55} color="#fff3dc" />
      </Frame>
      <Grade frame={f} />
      <Sfx at={0} src="whoosh" volume={0.5} />
    </>
  );
};

const OwnerOffer: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { mouthPose } = useEp();
  const speech = mouthPose('Owner', at + f).open;
  const rig = composeCharacterActions(
    'owner',
    f,
    [
      { action: 'negotiate', startFrame: 0, duration: 24, intensity: 0.85, face: { lookX: -0.8, lookY: 0, narrow: 0.45, brow: -0.5 } },
      { action: 'hand-over-money', startFrame: 12, duration: Math.max(28, dur - 12), intensity: 0.95, face: { lookX: -0.8, lookY: 0.1, narrow: 0.35, brow: -0.35 } },
    ],
    speech,
  );
  return (
    <>
      <OwnerBackdrop f={at + f} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.1, 1.2]} c={[560, 840]}>
          <OwnerShot f={f} at={at} s={1.35} rig={rig} />
        </Cam>
        <Dust frame={at + f} />
      </Frame>
      <Grade frame={f} vignette={0.85} />
    </>
  );
};

/** Jack at the door from behind: he stops, turns his head... */
const JackDoorShot: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep, shots } = useEp();
  const turn = ramp(f, 8, 26);
  const alreadySold = shots.some((s) => s.kind === 'caseLock' && s.from < at);
  return (
    <>
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.08]} c={[540, 1100]}>
          <rect x={0} y={0} width={W} height={H} fill="#100b10" />
          <Door frame={at + f} x={540} y={1750} s={1.9} open={0.0} />
          <Glow cx={540} cy={900} r={700} color={RIM} opacity={0.12} />
          <g transform="translate(560 1960) scale(2.3)">
            <JackBack turn={turn} item={alreadySold ? undefined : <g transform="rotate(84)"><ItemArt item={ep.item} length={isSword(ep.item) ? 300 : 120} /></g>} />
          </g>
        </Cam>
      </Frame>
      <Grade frame={f} warm={0.6} cold={1.3} />
    </>
  );
};

const CaseLock: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep } = useEp();
  const lid = 1 - ramp(f, 6, 28);
  const lock = ramp(f, 36, 44);
  const light = ramp(f, 48, 60);
  const glowC = ep.cursed ? '#ff3b3b' : LAMP_HOT;
  return (
    <>
      <AbsoluteFill style={{ background: '#0e090c' }} />
      <Frame style={{ filter: 'blur(10px)' }}>
        <Shelves frame={at + f} x0={-200} w={1500} y0={420} gap={300} rows={3} scale={1.4} lampX={540} />
      </Frame>
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.1]} c={[540, 1000]}>
          <GlassCase frame={at + f} x={540} y={1060} w={900} lid={lid} light={light} lock={lock}>
            <g transform="translate(540 1050) rotate(-2)">
              <ItemArt item={ep.item} length={isSword(ep.item) ? 820 : 420} gleam={light > 0 ? interpolate(f, [52, 80], [-0.1, 1.1], clamp) : null} />
            </g>
          </GlassCase>
          {light > 0 && <Glow cx={540} cy={980} r={700} color={glowC} opacity={(ep.cursed ? 0.22 + 0.08 * Math.sin(f / 6) : 0.3) * light} />}
        </Cam>
        {light > 0 && <Rays frame={f} x={540} y={760} color={glowC} opacity={0.12 * light} dir={90} spread={80} />}
      </Frame>
      <Grade frame={f} warm={ep.cursed ? 1 : 1 + light * 0.5} cold={ep.cursed ? 1.15 : 1} />
      <Sfx at={26} src="repair-shop/thump" volume={0.4} />
      <Sfx at={40} src="repair-shop/click" volume={0.9} />
      <Sfx at={48} src="hxh-morel/aura-fade" volume={0.35} />
    </>
  );
};

const JackLeave: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep } = useEp();
  const close = ramp(f, dur - 24, dur - 4);
  const open = 1 - close;
  const out = ramp(f, 0, dur - 26);
  return (
    <>
      <Frame>
        <Cam f={f} dur={dur} z={[1.1, 1.05]} c={[540, 1050]}>
          <rect x={0} y={0} width={W} height={H} fill="#100b10" />
          <Floor y={1480} h={520} vanishX={540} />
          <Door frame={at + f} x={540} y={1480} s={1.3} open={open} rain={open}>
            <g transform={`translate(540 ${1490 - out * 60}) scale(${1.4 - out * 0.6})`}>
              <JackBack silhouette moving walk={(at + f) / 22} />
            </g>
          </Door>
          <DoorSpill x={540} y={1480} s={1.3} open={open} />
        </Cam>
      </Frame>
      <Grade frame={f} warm={0.4} cold={1.4} vignette={0.85} />
      <Sfx at={dur - 8} src="repair-shop/thump" volume={0.6} />
      <Sfx at={dur - 6} src="repair-shop/bell" volume={0.4} />
    </>
  );
};

/** cursed ending: gust blows through the shop and the lights flicker out */
const LightsOut: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { mouthPose } = useEp();
  // the lamps stutter (and stay low), a shelf behind him rattles for half a second
  const flick = f < 10 ? 1 : f < 34 ? (Math.sin(f * 1.9) > 0 ? 0.65 : 0.1) : 0.3 + 0.08 * Math.sin(f / 5);
  const rattle = f >= 14 && f < 32 ? Math.sin(f * 3.3) * 7 * (1 - (f - 14) / 18) : 0;
  const speech = mouthPose('Owner', at + f).open;
  const rig = animateCharacter({
    character: 'owner',
    action: 'idle',
    frame: f,
    duration: dur,
    speech,
    face: { lookX: -0.4, lookY: 0.25, narrow: 0.4, sweat: ramp(f, 10, 35) },
  });
  return (
    <>
      <AbsoluteFill style={{ transform: `translate(${rattle}px, ${Math.abs(rattle) * 0.3}px)` }}>
        <OwnerBackdrop f={at + f} dim={flick} />
      </AbsoluteFill>
      <Frame>
        <Cam f={f} dur={dur} z={[1.05, 1.12]} c={[550, 860]} shake={f >= 14 && f <= 24 ? 4 : 0}>
          <OwnerShot f={f} at={at} s={1.2} rig={rig} face={{ key: flick, rim: 1.35 }} />
        </Cam>
        <Dust frame={at + f} opacity={0.35 + 0.45 * flick} />
      </Frame>
      <Grade frame={f} warm={flick * 0.9} cold={1.5} vignette={0.94} />
      <Sfx at={8} src="whoosh" volume={0.45} />
      <Sfx at={14} src="repair-shop/thump" volume={0.35} />
      <Sfx at={19} src="repair-shop/click" volume={0.6} />
      <Sfx at={24} src="repair-shop/thump" volume={0.25} />
      <Sfx at={30} src="repair-shop/click" volume={0.75} />
    </>
  );
};

const Final: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep } = useEp();
  const [big, small] = ep.tagline ?? ['EVERY LEGEND', 'HAS A PRICE'];
  return (
    <>
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.35]} c={[600, 1000]} to={[640, 1060]}>
          <ShopWide f={f} at={at} caseLit={1} ownerFace={{ look: [0.6, 0.6], narrow: 0.3 }} />
        </Cam>
        <Dust frame={at + f} />
      </Frame>
      <Grade frame={f} warm={1.2} vignette={0.85} />
      <Title f={f} at={Math.max(10, dur - 80)} out={dur + 60} top={1380} big={big} small={small} />
    </>
  );
};

const KINDS: Record<Kind, React.FC<ShotProps>> = {
  descend: Descend, doorOpen: DoorOpen, ownerPolish: OwnerPolish, slam: Slam, ownerLook: OwnerLook, jackOts: JackOts,
  draw: Draw, ownerEye: OwnerEye, ownerReflect: OwnerReflect, flashback: Flashback, sheathe: Sheathe, ownerWarn: OwnerWarn, jackAsk: JackAsk,
  ownerLow: OwnerLow, twoShot: CounterTwoShot, twoShotJack: TwoShotJack, jackCounter: JackCounter, ownerThink: OwnerThink, walkout: Walkout, ownerWait: OwnerWait,
  ownerOffer: OwnerOffer, jackDoor: JackDoorShot, caseLock: CaseLock, jackLeave: JackLeave, lightsOut: LightsOut, final: Final,
};

// ---------------------------------------------------------------------------- titles, price tag, end card

const Title: React.FC<{ f: number; at: number; out: number; top?: number; big: string; small?: string }> = ({ f, at, out, top = 380, big, small }) => {
  const k = interpolate(f, [at, at + 18, out - 14, out], [0, 1, 1, 0], clamp);
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', top, width: '100%', textAlign: 'center', opacity: k, transform: `translateY(${(1 - k) * 18}px)` }}>
      <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 58, letterSpacing: 7, color: '#f3dfb8', textShadow: '0 0 30px rgba(255,160,70,0.55), 0 4px 14px rgba(0,0,0,0.9)', whiteSpace: 'nowrap' }}>{big}</div>
      {small && <div style={{ fontFamily: TYPE, fontSize: 32, letterSpacing: 8, color: '#e7c995', marginTop: 12, textShadow: '0 2px 10px #000' }}>{small}</div>}
    </div>
  );
};

/** the item's name, big, when the owner says it */
const ItemName: React.FC<{ f: number; at: number; out: number; title: string; sub?: string }> = ({ f, at, out, title, sub }) => {
  const k = interpolate(f, [at, at + 8, out - 10, out], [0, 1, 1, 0], clamp);
  if (k <= 0) return null;
  const sweep = interpolate(f, [at, at + 22], [-30, 130], clamp);
  return (
    <div style={{ position: 'absolute', top: 1200, width: '100%', textAlign: 'center', opacity: k }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: -60, height: 330, background: 'linear-gradient(180deg, rgba(4,8,14,0) 0%, rgba(4,8,14,0.82) 30%, rgba(4,8,14,0.82) 70%, rgba(4,8,14,0) 100%)' }} />
      <div style={{ display: 'inline-block', position: 'relative', padding: '10px 40px', transform: `scale(${1.15 - 0.15 * easeOut(Math.min(1, (f - at) / 10))})` }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 92, letterSpacing: 10, color: '#ffffff', textShadow: `0 0 24px ${RIM}, 0 0 60px rgba(127,215,255,0.5), 0 6px 18px #000`, WebkitTextStroke: '2px #0b1420' }}>{title}</div>
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(100deg, transparent ${sweep - 12}%, rgba(255,255,255,0.75) ${sweep}%, transparent ${sweep + 12}%)`, mixBlendMode: 'overlay' }} />
        <div style={{ height: 4, margin: '6px auto 0', width: `${Math.min(1, (f - at) / 16) * 100}%`, background: `linear-gradient(90deg, transparent, ${RIM}, transparent)` }} />
        {sub && <div style={{ fontFamily: TYPE, fontSize: 30, letterSpacing: 7, color: '#cfeaff', marginTop: 12, textShadow: '0 2px 10px #000' }}>{sub}</div>}
      </div>
    </div>
  );
};

/** default script line (0-based) of each standard price; any other key needs its own "line" */
const PRICE_LINE: Record<string, number> = { ask: 10, lowball: 11, counter: 12, final_offer: 13, last_offer: 16, deal: 17 };
const fmt = (n: number) => n.toLocaleString('en-US');

/** the price tag: appears only during its offer (~2.0 s) and vanishes cleanly between offers */
const PriceLayer: React.FC = () => {
  const f = useCurrentFrame();
  const { ep, word, shots } = useEp();
  // every price tag, in the order the words are spoken (an episode can bargain for more rounds than the standard six)
  const hits = Object.entries(ep.prices)
    .map(([k, p]) => {
      let at = Infinity;
      const line = p?.line ?? PRICE_LINE[k];
      try {
        if (p && line !== undefined) at = word(p.word, line);
      } catch {
        /* a word that isn't in the script: check-story reports it */
      }
      return { k, p: p as Price, at };
    })
    .filter((h) => h.at < Infinity)
    .sort((a, b) => a.at - b.at);
  if (!hits.length) return null;
  const caseShot = shots.find((s) => s.kind === 'caseLock');
  const caseEnd = caseShot ? caseShot.from + 6 : Infinity;
  const idx = hits.reduce((acc, h, i) => (f >= h.at ? i : acc), -1);
  if (idx < 0) return null;
  const cur = hits[idx];
  const nextAt = idx + 1 < hits.length ? hits[idx + 1].at : Infinity;
  const sold = cur.k === 'deal';
  const showFrames = sold ? 66 : 60; // ~2.0 s per offer, ~2.2 s for SOLD
  const end = Math.min(cur.at + showFrames, nextAt, caseEnd);
  if (f > end) return null;
  const fadeOut = interpolate(f, [end - 8, end], [1, 0], clamp);
  const d = f - cur.at;
  const pop = interpolate(d, [0, 3, 12], [1.35, 0.96, 1], clamp);
  const isJack = cur.p.who.startsWith('JACK');
  const accent = sold ? BLOOD : isJack ? JADE : GOLD;
  return (
    <AbsoluteFill style={{ zIndex: 8, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: 1320, width: '100%', display: 'flex', justifyContent: 'center', opacity: fadeOut }}>
        <div style={{ transform: `scale(${pop}) translateY(${(1 - fadeOut) * 14}px) rotate(${d < 6 ? (random(`pj${d}`) - 0.5) * 3 : 0}deg)`, padding: '16px 46px 22px', textAlign: 'center', background: 'linear-gradient(180deg, rgba(20,12,8,0.92), rgba(8,5,3,0.95))', border: `3px solid ${accent}`, borderRadius: 12, boxShadow: `0 0 40px ${accent}66, 0 18px 40px rgba(0,0,0,0.75)` }}>
          <div style={{ fontFamily: TYPE, fontSize: 30, letterSpacing: 8, color: accent }}>{cur.p.who}</div>
          <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 84, color: '#f6e7c8', letterSpacing: 2, textShadow: `0 0 24px ${accent}88` }}>
            <span style={{ color: accent, marginRight: 14 }}>{ep.currency ?? '฿'}</span>
            {fmt(cur.p.amount)}
          </div>
        </div>
        {sold && <SoldStamp d={d - 4} />}
      </div>
      {d >= 0 && d < 4 && <AbsoluteFill style={{ background: accent, opacity: 0.12 * (1 - d / 4) }} />}
      <Sequence from={cur.at} durationInFrames={40} layout="none">
        <Sfx at={0} src={sold ? 'repair-shop/thump' : 'repair-shop/click'} volume={sold ? 0.9 : 0.6} />
        {sold && <Sfx at={2} src="boom" volume={0.35} />}
      </Sequence>
    </AbsoluteFill>
  );
};

const SoldStamp: React.FC<{ d: number }> = ({ d }) => {
  if (d < 0) return null;
  const k = Math.min(1, d / 6);
  return (
    <div style={{ position: 'absolute', top: -120, right: 110, padding: '6px 28px', border: `8px solid ${BLOOD}`, borderRadius: 10, fontFamily: SIGN, fontWeight: 800, fontSize: 76, letterSpacing: 10, color: BLOOD, background: 'rgba(240,225,200,0.1)', transform: `rotate(-14deg) scale(${2 - k})`, opacity: 0.95 * k, textShadow: '0 0 12px rgba(0,0,0,0.6)' }}>
      SOLD
    </div>
  );
};

/** the in-world end card: the shop's sign, the tagline, the question */
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { ep } = useEp();
  const k = ramp(f, 0, 18);
  const [big, small] = ep.tagline ?? ['EVERY LEGEND', 'HAS A PRICE'];
  return (
    <AbsoluteFill style={{ background: '#08060a' }}>
      <Frame>
        <Glow cx={540} cy={820} r={700} color={LAMP} opacity={0.3 * k} />
        <Rain frame={f} count={70} opacity={0.25} />
        <g transform={`translate(540 760) scale(${0.9 + k * 0.1})`} opacity={k}>
          <rect x={-170} y={-230} width={340} height={460} rx={16} fill="#3a2219" stroke="#d6ad55" strokeWidth={8} />
          <rect x={-150} y={-210} width={300} height={420} rx={10} fill="none" stroke="#d6ad55" strokeWidth={2} opacity={0.6} />
          <text y={60} fontSize={250} textAnchor="middle" fill="#f0d38a" fontFamily="'Yu Mincho', 'MS Mincho', serif" fontWeight={700}>
            質
          </text>
          <text y={170} fontSize={36} textAnchor="middle" fill="#f0d38a" letterSpacing={10} style={{ fontFamily: TYPE }}>
            PAWN
          </text>
        </g>
      </Frame>
      <div style={{ position: 'absolute', top: 1110, width: '100%', textAlign: 'center', opacity: ramp(f, 8, 24) }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 60, letterSpacing: 7, color: '#f3dfb8', textShadow: '0 0 30px rgba(255,160,70,0.55)', whiteSpace: 'nowrap' }}>THE ANIME PAWN SHOP</div>
        <div style={{ fontFamily: TYPE, fontSize: 34, letterSpacing: 8, color: '#e7c995', marginTop: 18 }}>
          {big} {small}
        </div>
        <div style={{ fontFamily: SIGN, fontWeight: 600, fontSize: 44, letterSpacing: 4, color: '#ffffff', marginTop: 70, opacity: ramp(f, 30, 46) }}>{ep.question ?? 'WHICH LEGEND WALKS IN NEXT?'}</div>
      </div>
      <Fade k={ramp(f, 0, 10) < 1 ? 1 - ramp(f, 0, 10) : 0} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------- sound beds

/** rain outside (loud while the door is open, muffled inside, gone once it shuts) and the room's quiet hum */
const Ambience: React.FC = () => {
  const { shots, total } = useEp();
  const get = (k: Kind) => shots.find((s) => s.kind === k);
  const door = get('doorOpen');
  const leave = get('jackLeave');
  const fin = get('final');
  const rainEnd = leave ? leave.from + leave.dur - 4 : total;
  const rainVol = (f: number) => {
    if (door && f < door.from) return 0.4;
    if (door && f < door.from + 40) return interpolate(f, [door.from, door.from + 16, door.from + 40], [0.4, 0.75, 0.6], clamp);
    if (leave && f >= leave.from) return interpolate(f, [leave.from, leave.from + 10, rainEnd - 6, rainEnd], [0.15, 0.55, 0.55, 0], clamp);
    return 0.13;
  };
  return (
    <>
      <Sequence from={0} durationInFrames={rainEnd} name="rain">
        <Audio src={staticFile('sfx/pawn-anime/rain.wav')} loop volume={(f) => rainVol(f)} />
      </Sequence>
      {door && (
        <Sequence from={door.from + 20} durationInFrames={Math.max(1, (fin ? fin.from + fin.dur : total) - door.from - 20)} name="room">
          <Audio src={staticFile('sfx/repair-shop/room.wav')} loop volume={(f) => Math.min(1, f / 30) * 0.35} />
        </Sequence>
      )}
    </>
  );
};

// ---------------------------------------------------------------------------- the episode

const Master: React.FC = () => {
  const ctx = useEp();
  return (
    <AbsoluteFill style={{ background: '#000', ['--pa-sign' as string]: SIGN, ['--pa-type' as string]: TYPE }}>
      {ctx.shots.map((s, i) => {
        const C = KINDS[s.kind];
        return (
          <Sequence key={i} from={s.from} durationInFrames={s.dur} name={s.kind}>
            <ShotRunner C={C} at={s.from} dur={s.dur} />
          </Sequence>
        );
      })}
      <PriceLayer />
      <Ambience />
    </AbsoluteFill>
  );
};

const ShotRunner: React.FC<{ C: React.FC<ShotProps>; at: number; dur: number }> = ({ C, at, dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <C f={f} dur={dur} at={at} />
    </AbsoluteFill>
  );
};

/** Estimate a sequence of visemes from a word's spelling (not audio-phoneme aligned). */
const wordToVisemes = (raw: string): Viseme[] => {
  const s = raw.toLowerCase().replace(/[^a-z]/g, '');
  if (!s) return ['ae'];
  const out: Viseme[] = [];
  let i = 0;
  while (i < s.length) {
    const two = s.slice(i, i + 2);
    let v: Viseme | null = null;
    if (two === 'ph') {
      v = 'fv';
      i += 2;
    } else if (two === 'oo' || two === 'ou' || two === 'au' || two === 'qu') {
      v = 'o';
      i += 2;
    } else if (two === 'ee' || two === 'ai' || two === 'th' || two === 'sh' || two === 'ch') {
      v = 'ae';
      i += 2;
    } else {
      const ch = s[i++];
      if (ch === 'm' || ch === 'b' || ch === 'p') v = 'mbp';
      else if (ch === 'f' || ch === 'v') v = 'fv';
      else if (ch === 'o' || ch === 'u' || ch === 'w') v = 'o';
      else if (ch === 'a') v = 'wide';
      else if (ch === 'k' || ch === 'g' || ch === 'h') v = 'wide';
      else v = 'ae';
    }
    if (out.at(-1) !== v) out.push(v);
  }
  return out.length ? out : ['ae'];
};

/** builds the context (needs the video clock, so it lives inside the scene) */
const Provider: React.FC<{ ep: AnimeEpisode; timing: Timing; children: React.ReactNode; total: number }> = ({ ep, timing, children, total }) => {
  const cue = useCue();
  const { offset } = useVideo();
  const value = React.useMemo<Ctx>(() => {
    const rows = ep.shots ?? STANDARD;
    const anchor = (a: string) => {
      const m = a.match(/^([LA])(\d+)(?:([+-][0-9.]+))?$/);
      if (!m) throw new Error(`Bad shot anchor "${a}" (use L5 or A5+0.3)`);
      const n = +m[2];
      const add = m[3] ? Math.round(parseFloat(m[3]) * FPS) : 0;
      if (m[1] === 'L') return (n === 0 ? 0 : cue.line(n) - 1) + add;
      return cue.lineEnd(n) + add;
    };
    const starts = rows.map((r) => anchor(r[1]));
    const shots = rows.map((r, i) => ({ kind: r[0], from: starts[i], dur: Math.max(1, (i + 1 < rows.length ? starts[i + 1] : total) - starts[i]) }));
    // word-driven viseme lip-sync (estimated from word text & timing.json word boundaries)
    const bySpeaker: Record<string, { s: number; e: number; visemes: Viseme[] }[]> = {};
    timing.words.forEach((w) => {
      const sp = timing.speakers?.[w.line];
      if (!sp) return;
      (bySpeaker[sp] ??= []).push({ s: w.start + offset, e: w.end + offset, visemes: wordToVisemes(w.text) });
    });
    const mouthPose = (speaker: string, fr: number): MouthPose => {
      const t = fr / FPS;
      const ws = bySpeaker[speaker];
      if (!ws) return { open: 0, viseme: 'closed' };
      const w = ws.find((x) => t >= x.s - 0.01 && t <= x.e + 0.01);
      if (!w) return { open: 0, viseme: 'closed' };
      const dur = Math.max(0.06, w.e - w.s);
      const maxSlots = Math.max(1, Math.floor(dur / (2 / FPS)));
      const visemes = w.visemes.slice(0, maxSlots);
      const u = Math.min(0.999, Math.max(0, (t - w.s) / dur));
      const viseme = visemes[Math.floor(u * visemes.length)] ?? 'ae';
      const edge = Math.min(1, (t - w.s + 0.01) / 0.04, (w.e + 0.01 - t) / 0.05);
      const baseOpen = viseme === 'closed' || viseme === 'mbp' ? 0.15 : viseme === 'fv' ? 0.35 : viseme === 'o' ? 0.55 : viseme === 'wide' ? 0.9 : 0.65;
      return { open: Math.max(0, baseOpen * edge), viseme: edge < 0.18 ? 'closed' : viseme };
    };
    const mouth = (speaker: string, fr: number) => mouthPose(speaker, fr).open;
    return { ep, shots, word: cue.word, line: cue.line, lineEnd: cue.lineEnd, mouth, mouthPose, total };
  }, [ep, timing, cue, offset, total]);
  return <EpCtx.Provider value={value}>{children}</EpCtx.Provider>;
};

export const pawnAnimeEpisode = ({ config, timing, episode }: { config: unknown; timing: Timing; episode: unknown }) => {
  const ep = episode as AnimeEpisode;
  const cfg = config as VideoConfig;
  const offset = cfg.voiceDelay ?? 0.4;
  const lastEnd = offset + (timing.words.at(-1)?.end ?? timing.duration);
  // Seconds after the last word before the end card. At least 1.5 s; longer when shots are cued after the last line
  // (Jack walking out, the final tagline shot), so each gets the time its animation needs instead of being cut short.
  const tl = makeTimeline(timing);
  const lastLine = timing.words.at(-1)?.line ?? 0;
  const rows = ep.shots ?? STANDARD;
  const startSec = (a: string) => {
    const m = a.match(/^([LA])(\d+)(?:([+-][0-9.]+))?$/);
    if (!m) return 0;
    const n = +m[2];
    const add = m[3] ? parseFloat(m[3]) : 0;
    return offset + (m[1] === 'L' ? (n === 0 ? -offset : tl.lineStart(n)) : tl.lineEnd(n)) + add;
  };
  const NEEDS: Partial<Record<Kind, number>> = { jackLeave: 2.6, final: 3.2, caseLock: 2.4, lightsOut: 2.0, walkout: 2.6 };
  let need = lastEnd + 1.5;
  rows.forEach((r, i) => {
    const s = startSec(r[1]);
    if (s < lastEnd - 0.01 && i + 1 < rows.length) return;
    const nextS = i + 1 < rows.length ? startSec(rows[i + 1][1]) : Infinity;
    // the last shot runs to the end: make sure it gets its time; earlier tail shots are bounded by the next one
    if (nextS === Infinity) need = Math.max(need, s + (NEEDS[r[0]] ?? 1.5));
  });
  const HOLD = Math.min(8, need - lastEnd);
  const total = Math.round((lastEnd + HOLD) * FPS);

  // Dynamic music swells on the flashback oath line and the final reveal line (safe for any script)
  const musicHits: MusicHit[] = [];
  const pickHit = (lineIdx: number, boost: number) => {
    const lineWords = timing.words.filter((w) => w.line === lineIdx);
    const target = lineWords.find((w) => w.key) ?? lineWords.at(-1);
    if (!target) return;
    const clean = target.text.replace(/[^a-zA-Z0-9'-]/g, '');
    if (clean) musicHits.push({ word: clean, line: lineIdx, boost });
  };
  const oathLine = ep.flashback?.find((p) => p.panel === 'oath' || p.panel === 'stance')?.lines[0];
  if (oathLine !== undefined) pickHit(oathLine, 1.5);
  if (timing.words.length) pickHit(lastLine, 1.45);

  const artMode: CharacterArtMode = ep.characterArt ?? 'code';
  const Main: React.FC = () => (
    <CharacterArtCtx.Provider value={artMode}>
      <Provider ep={ep} timing={timing} total={total}>
        <Master />
      </Provider>
    </CharacterArtCtx.Provider>
  );
  const End: React.FC = () => (
    <CharacterArtCtx.Provider value={artMode}>
      <EpCtx.Provider value={{ ep, shots: [], word: () => 0, line: () => 0, lineEnd: () => 0, mouth: () => 0, mouthPose: () => ({ open: 0, viseme: 'closed' }), total }}>
        <EndCard />
      </EpCtx.Provider>
    </CharacterArtCtx.Provider>
  );
  const scenes: SceneDef[] = [
    { line: 0, component: Main, panel: false },
    { outro: 3.4, gap: HOLD, component: End, panel: false },
  ];
  const def = defineVideo({ config: { ...cfg, cta: false }, timing, scenes, musicHits });
  const Component: typeof def.component = (props) => {
    if (props.cover) {
      return (
        <CharacterArtCtx.Provider value={artMode}>
          <PawnCover ep={ep} cover={props.cover} />
        </CharacterArtCtx.Provider>
      );
    }
    return <def.component {...props} />;
  };
  return { ...def, component: Component };
};

// ---------------------------------------------------------------------------- series poster cover / thumbnail

/**
 * Custom poster thumbnail & Instagram cover for Anime Pawn Shop episodes.
 * Framed so both 1080x1920 (YouTube/IG cover) and the y=100..1450 crop (IG 4:5 grid)
 * show the complete title, both characters + hero item, and the full appraisal card.
 */
const PawnCover: React.FC<{ ep: AnimeEpisode; cover: string }> = ({ ep, cover }) => {
  const cursed = !!ep.cursed;
  const accent = cursed ? '#ff4d5e' : '#f5c538';
  const accentSoft = cursed ? '#ff8592' : '#ffe28a';
  const cur = ep.currency ?? '฿';
  const ask = ep.prices.ask ? `${cur}${fmt(ep.prices.ask.amount)}` : null;
  const deal = ep.prices.deal ? `${cur}${fmt(ep.prices.deal.amount)}` : null;
  const parts = cover.split(/(\*[^*]+\*)/g).filter(Boolean);
  const sword = isSword(ep.item);
  const [tagA, tagB] = ep.tagline ?? ['EVERY LEGEND', 'HAS A PRICE'];

  return (
    <AbsoluteFill style={{ background: '#f4efe4', ['--pa-sign' as string]: SIGN, ['--pa-type' as string]: TYPE }}>
      {/* Outer poster frame */}
      <div
        style={{
          position: 'absolute',
          inset: 22,
          border: `6px solid ${INK}`,
          background: cursed
            ? 'radial-gradient(circle at 50% 42%, #3b1018 0%, #170b10 56%, #09060a 100%)'
            : 'radial-gradient(circle at 50% 42%, #2c1e16 0%, #140e12 58%, #09070b 100%)',
          overflow: 'hidden',
        }}
      >
        {/* Halftone comic texture + speedlines + glow */}
        <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <defs>
            <pattern id="pawn-cover-dots" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="8" cy="8" r="2.2" fill="#ffffff" opacity="0.06" />
            </pattern>
            <radialGradient id="pawn-cover-vignette">
              <stop offset="45%" stopColor="#000000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.68" />
            </radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#pawn-cover-dots)" />

          {/* Radial speedlines centered behind hero item */}
          {Array.from({ length: 44 }, (_, i) => {
            const ang = (i / 44) * Math.PI * 2;
            const r0 = 240 + (i % 3) * 35;
            const r1 = 1150;
            const x0 = 540 + Math.cos(ang) * r0;
            const y0 = 810 + Math.sin(ang) * r0;
            const x1 = 540 + Math.cos(ang) * r1;
            const y1 = 810 + Math.sin(ang) * r1;
            return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={i % 4 === 0 ? accent : '#ffffff'} strokeWidth={i % 3 === 0 ? 4 : 2} opacity={i % 4 === 0 ? 0.18 : 0.08} />;
          })}

          {/* Warm/cursed center halo */}
          <Glow cx={540} cy={835} r={430} color={accent} opacity={0.3} />
          <circle cx={540} cy={835} r={250} fill="none" stroke={accent} strokeWidth={5} strokeDasharray="24 14" opacity={0.55} />
          <circle cx={540} cy={835} r={300} fill="none" stroke={accentSoft} strokeWidth={3} strokeDasharray="12 18" opacity={0.35} />

          {/* Jack on the left, high enough so his face stays completely clear above the sword/item */}
          <g transform="translate(-115 305) scale(0.58)">
            <Jack glint={1.45} smirk={0.45} reveal={0.15} tilt={3} />
          </g>

          {/* Owner on the right, scrutinizing the item through his brass loupe */}
          <g transform="translate(530 322) scale(0.58)">
            <Owner look={[-0.75, 0.35]} narrow={0.35} reflect={0.8} tilt={-2} />
          </g>

          {/* Subtle dark vignette + chest-level shadow band so the foreground item pops cleanly */}
          <rect width={W} height={H} fill="url(#pawn-cover-vignette)" />
          <ellipse cx={540} cy={950} rx={520} ry={170} fill="#0a070b" opacity={0.62} />

          {/* Hero Item centerpiece across the chest/counter line (clear of both faces) */}
          <g transform={`translate(540 ${sword ? 928 : 905}) rotate(${sword ? -11 : -4})`}>
            <ellipse cx={0} cy={56} rx={360} ry={34} fill="#000000" opacity={0.6} />
            <ItemArt item={ep.item} length={sword ? 860 : 480} drawn={sword ? 1.55 : 0} gleam={sword ? 0.58 : null} />
          </g>

          {/* Crisp sparkles on the blade / item */}
          <Sparkle x={315} y={880} r={48} color={cursed ? '#ffd0d0' : '#fff6d8'} />
          <Sparkle x={755} y={825} r={38} color={accentSoft} />

          {/* Subtle counter rim under the item */}
          <line x1={80} y1={1082} x2={1000} y2={1082} stroke={accent} strokeWidth={2.5} opacity={0.35} />
        </svg>

        {/* Top slanted comic/anime title (sits within y=110..440 so it fits both 9:16 and 4:5) */}
        <div
          style={{
            position: 'absolute',
            top: 108,
            left: 36,
            right: 36,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            zIndex: 20,
          }}
        >
          <div
            style={{
              fontFamily: SFX_FONT,
              fontSize: cover.length > 28 ? 116 : 134,
              lineHeight: 0.94,
              letterSpacing: 3,
              textTransform: 'uppercase',
              color: '#ffffff',
              WebkitTextStroke: '14px #111111',
              paintOrder: 'stroke fill',
              transform: 'rotate(-2.5deg)',
              filter: 'drop-shadow(8px 8px 0 #111111)',
            }}
          >
            {parts.map((p, i) =>
              p.startsWith('*') ? (
                <span key={i} style={{ color: accent }}>
                  {p.slice(1, -1)}
                </span>
              ) : (
                <span key={i}>{p}</span>
              ),
            )}
          </div>
        </div>

        {/* Appraisal Data Card (y=1085..1398 -> completely inside IG 4:5 crop y=100..1450!) */}
        <div
          style={{
            position: 'absolute',
            top: 1072,
            left: 44,
            right: 44,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 30,
          }}
        >
          {/* Series & Episode Pill */}
          <div
            style={{
              background: 'linear-gradient(90deg, #16141d 0%, #2a2434 50%, #16141d 100%)',
              border: `3px solid ${GOLD}`,
              borderRadius: 999,
              padding: '8px 30px',
              fontFamily: TYPE,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 4,
              color: '#fff0c4',
              textTransform: 'uppercase',
              boxShadow: '0 6px 20px rgba(0,0,0,0.75)',
              marginBottom: 12,
            }}
          >
            THE ANIME PAWN SHOP • EPISODE {String(ep.episode).padStart(2, '0')}
          </div>

          {/* Main Appraisal Card */}
          <div
            style={{
              width: '100%',
              background: 'rgba(11, 12, 18, 0.94)',
              border: `4px solid ${accent}`,
              borderRadius: 22,
              padding: '20px 28px 22px',
              boxShadow: `0 12px 36px rgba(0,0,0,0.85), 0 0 28px ${accent}44`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                fontFamily: SIGN,
                fontWeight: 800,
                fontSize: ep.itemTitle.length > 15 ? 46 : 54,
                letterSpacing: 4,
                color: '#ffffff',
                textShadow: `0 0 18px ${accent}88`,
                lineHeight: 1.08,
              }}
            >
              {ep.itemTitle}
            </div>
            {ep.itemSubtitle && (
              <div
                style={{
                  fontFamily: TYPE,
                  fontSize: 21,
                  letterSpacing: 4,
                  color: accentSoft,
                  marginTop: 6,
                }}
              >
                {ep.itemSubtitle}
              </div>
            )}

            {/* Price / Appraisal Badges */}
            {(ask || deal) && (
              <div style={{ display: 'flex', gap: 16, width: '100%', justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
                {ask && (
                  <div
                    style={{
                      background: 'rgba(127, 192, 143, 0.14)',
                      border: `2.5px solid ${JADE}`,
                      borderRadius: 12,
                      padding: '8px 22px',
                      fontFamily: SIGN,
                      fontWeight: 800,
                      fontSize: 25,
                      color: '#b8f2c4',
                      letterSpacing: 1.5,
                    }}
                  >
                    ASK: {ask}
                  </div>
                )}
                {deal && (
                  <div
                    style={{
                      background: cursed ? 'rgba(255, 77, 94, 0.18)' : 'rgba(245, 197, 56, 0.16)',
                      border: `2.5px solid ${accent}`,
                      borderRadius: 12,
                      padding: '8px 22px',
                      fontFamily: SIGN,
                      fontWeight: 800,
                      fontSize: 25,
                      color: accentSoft,
                      letterSpacing: 1.5,
                    }}
                  >
                    SOLD: {deal}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 9:16 Bottom Poster Crest (visible in YouTube thumbnail & IG cover, below 4:5 crop) */}
        <div
          style={{
            position: 'absolute',
            top: 1470,
            left: 44,
            right: 44,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
            zIndex: 20,
          }}
        >
          <div
            style={{
              width: 94,
              height: 94,
              borderRadius: 14,
              background: '#2b1a14',
              border: `3px solid ${GOLD}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 56,
              fontWeight: 800,
              color: '#f0d38a',
              fontFamily: "'Yu Mincho', 'MS Mincho', serif",
              boxShadow: '0 8px 24px rgba(0,0,0,0.65)',
            }}
          >
            質
          </div>
          <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: '#f3dfb8', textAlign: 'center' }}>
            {tagA} {tagB}
          </div>
          <div style={{ fontFamily: TYPE, fontSize: 21, letterSpacing: 4, color: '#b8adc4' }}>
            SELLER: JACK  •  APPRAISER: THE OWNER
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export { INK };
