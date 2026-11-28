import React from 'react';
import { loadFont as loadCinzel } from '@remotion/google-fonts/Cinzel';
import { loadFont as loadElite } from '@remotion/google-fonts/SpecialElite';
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame } from 'remotion';
import { Sfx, defineVideo, useCue, useVideo } from '../../kit';
import type { SceneDef, Timing, VideoConfig } from '../../kit';
import { FlashbackPanel, BrushWipe, type FlashPanel } from './Flashback';
import { Dust, Fade, FocusLines, Grade, Impact, Rain, Rays } from './fx';
import { ItemArt, Sparkle, isSword, type ItemSpec } from './Items';
import { GlovedGrip, Jack, JackBack } from './Jack';
import { GlovedFist, Goblet, GripFist, Owner } from './Owner';
import { BLOOD, GOLD, Glow, H, INK, JADE, LAMP, LAMP_HOT, RIM, Stroke, W, bump, clamp, easeOut, ramp, wobble } from './paint';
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

export type PriceKey = 'ask' | 'lowball' | 'counter' | 'final_offer' | 'last_offer' | 'deal';
export type Price = { amount: number; who: string; word: string };

export type AnimeEpisode = {
  video: string;
  episode: number;
  itemTitle: string;
  /** small line under the item's name when the owner names it */
  itemSubtitle?: string;
  currency?: string;
  item: ItemSpec;
  prices: Record<PriceKey, Price>;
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
  | 'descend' | 'doorOpen' | 'ownerPolish' | 'slam' | 'ownerLook' | 'jackOts' | 'draw' | 'ownerReflect' | 'flashback'
  | 'sheathe' | 'ownerWarn' | 'jackAsk' | 'ownerLow' | 'jackCounter' | 'ownerThink' | 'walkout' | 'ownerWait'
  | 'ownerOffer' | 'jackDoor' | 'caseLock' | 'jackLeave' | 'final';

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
  /** mouth openness 0..1 for a speaker at an absolute frame */
  mouth: (speaker: string, f: number) => number;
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

/** a virtual camera over a 1080 x 1920 drawing: zoom from z0 to z1 around (cx, cy), with a little drift/shake */
const Cam: React.FC<{ f: number; dur: number; z?: [number, number]; c?: [number, number]; to?: [number, number]; shake?: number; children: React.ReactNode; ease?: (k: number) => number }> = ({
  f,
  dur,
  z = [1, 1.05],
  c = [W / 2, H / 2],
  to,
  shake = 0,
  children,
  ease,
}) => {
  const k = ramp(f, 0, dur, ease);
  const zoom = z[0] + (z[1] - z[0]) * k;
  const [cx, cy] = to ? [c[0] + (to[0] - c[0]) * k, c[1] + (to[1] - c[1]) * k] : c;
  const sx = shake ? wobble(f * 0.9, 1) * shake : 0;
  const sy = shake ? wobble(f * 1.1, 7) * shake : 0;
  return <g transform={`translate(${W / 2 + sx} ${H / 2 + sy}) scale(${zoom}) translate(${-cx} ${-cy})`}>{children}</g>;
};

const Frame: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, ...style }}>
    {children}
  </svg>
);

// ---------------------------------------------------------------------------- backdrops for close-ups

/** behind the owner: the shelves, out of focus, lamp-warm */
const OwnerBackdrop: React.FC<{ f: number; dim?: number }> = ({ f, dim = 1 }) => (
  <>
    <AbsoluteFill style={{ background: '#140d12' }} />
    <Frame style={{ filter: 'blur(9px)', opacity: 0.95 * dim }}>
      <g transform="translate(-700 -500) scale(2.1)">
        <Shelves frame={f} x0={0} w={1400} y0={420} gap={300} rows={4} lampX={700} />
      </g>
      <Lantern frame={f} x={260} y={330} s={1.6} seed={1} />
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
const JackBackdrop: React.FC<{ f: number }> = ({ f }) => (
  <>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #0d1220 0%, #151326 60%, #0b0a12 100%)' }} />
    <Frame style={{ filter: 'blur(10px)' }}>
      <rect x={560} y={260} width={420} height={700} fill="#1f3a5e" />
      <rect x={560} y={260} width={420} height={700} fill="#5b8bc0" opacity={0.35} />
      <line x1={770} y1={260} x2={770} y2={960} stroke="#0a0d16" strokeWidth={20} />
      <line x1={560} y1={610} x2={980} y2={610} stroke="#0a0d16" strokeWidth={20} />
      <Shelves frame={f} x0={-300} w={800} y0={700} gap={320} rows={3} scale={1.6} lampX={-400} />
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

/** owner close-up. scale/centre put his head where the shot wants it */
const OwnerShot: React.FC<{ f: number; at: number; s?: number; head?: [number, number]; face?: Partial<React.ComponentProps<typeof Owner>>; speak?: boolean }> = ({ f, at, s = 1.25, head = [560, 840], face = {}, speak = true }) => {
  const { mouth } = useEp();
  const tx = head[0] - 510 * s;
  const ty = head[1] - 470 * s;
  const breath = Math.sin((at + f) / 26) * 0.5 + 0.5;
  return (
    <g transform={`translate(${tx} ${ty}) scale(${s})`}>
      <Owner blink={blinkAt(at + f, 3)} mouth={speak ? mouth('Owner', at + f) : 0} shoulder={breath * 0.3} {...face} />
    </g>
  );
};

const JackShot: React.FC<{ f: number; at: number; s?: number; head?: [number, number]; face?: Partial<React.ComponentProps<typeof Jack>>; speak?: boolean }> = ({ f, at, s = 1.2, head = [500, 860], face = {}, speak = true }) => {
  const { mouth } = useEp();
  const tx = head[0] - 540 * s;
  const ty = head[1] - 520 * s;
  return (
    <g transform={`translate(${tx} ${ty}) scale(${s})`}>
      <Jack blink={blinkAt(at + f, 9)} mouth={speak ? mouth('Jack', at + f) : 0} {...face} />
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

const OwnerPolish: React.FC<ShotProps> = ({ f, dur, at }) => (
  <>
    <OwnerBackdrop f={at + f} />
    <Frame>
      <Cam f={f} dur={dur} z={[1.0, 1.05]} c={[560, 960]}>
        <OwnerShot f={f} at={at} face={{ look: [-0.3, 1], narrow: 0.5, shoulder: 0.5 + Math.sin(f * 0.25) * 0.5, tilt: -4, nod: 0.6 }} />
        <g transform="translate(290 1830) scale(1.25)">
          <Goblet />
          <g transform={`translate(${Math.sin(f * 0.22) * 40} -170)`}>
            <path d="M -70 -40 C -30 -70 40 -66 80 -30 C 96 0 70 40 20 46 C -30 50 -80 30 -84 0 Z" fill="#c9b48a" stroke="#170f14" strokeWidth={5} />
            <path d="M -60 -10 C -20 -30 30 -30 70 -10" stroke="#8a7552" strokeWidth={3} fill="none" />
            <g transform="translate(-30 -150) scale(0.8)">
              <GlovedFist />
            </g>
          </g>
          <Sparkle x={-70} y={-230} r={26 * Math.abs(Math.sin(f / 9))} />
        </g>
      </Cam>
      <Dust frame={at + f} />
    </Frame>
    <Grade frame={f} />
  </>
);

const Slam: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep } = useEp();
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
        {/* the owner behind the counter, out of focus: his hands stop */}
        <g transform="translate(330 360) scale(0.9)">
          <Owner look={[-0.2, 1]} narrow={0.5} />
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
  const up = ramp(f, 4, 30);
  return (
    <>
      <OwnerBackdrop f={at + f} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.12]} c={[560, 860]}>
          <OwnerShot f={f} at={at} face={{ look: [-0.6 * up, 1 - up * 1.1], narrow: 0.5 - up * 0.5, brow: -up * 0.4, nod: 0.6 - up * 0.6, tilt: -4 + up * 4 }} />
        </Cam>
        <Dust frame={at + f} />
      </Frame>
      <Grade frame={f} vignette={0.8} />
    </>
  );
};

/** Jack, over the owner's shoulder */
const JackOts: React.FC<ShotProps> = ({ f, dur, at }) => {
  const tilt = ramp(f, 10, 30) * 5;
  return (
    <>
      <JackBackdrop f={at + f} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.05]} c={[540, 960]}>
          <JackShot f={f} at={at} s={1.0} head={[430, 820]} face={{ tilt, smirk: ramp(f, 30, 50) * 0.6, glint: 1.1 }} />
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
  const pull = reverse ? 1 - ramp(f, 2, 14, easeOut) : ramp(f, 10, 22, easeOut);
  const gleam = reverse ? null : interpolate(f, [24, 46], [-0.1, 1.1], clamp);
  const click = reverse ? 14 : 22;
  const sc = 2.4; // the sword is 2400 px long: the guard fills the middle of the frame
  return (
    <>
      <AbsoluteFill style={{ background: '#0b0709' }} />
      {/* the counter and its green felt, out of focus */}
      <Frame style={{ filter: 'blur(16px)' }}>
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
          {!reverse && f > 22 && <Sparkle x={sword ? 470 : 540} y={sword ? 1150 : 940} r={130 * bump(f, 22, 40)} />}
        </Cam>
      </Frame>
      <Grade frame={f} warm={1.1} vignette={0.85} />
      {!reverse && <Sfx at={click} src="escanor-walk/shing" volume={0.65} />}
      {reverse && <Sfx at={click} src="repair-shop/click" volume={0.8} />}
    </>
  );
};

const OwnerReflect: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep, lineEnd } = useEp();
  const band = interpolate(f, [0, 40], [0, 1], clamp);
  const nameOut = Math.max(40, lineEnd(4) - at + 10);
  return (
    <>
      <OwnerBackdrop f={at + f} dim={0.7} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.06]} c={[540, 900]}>
          <OwnerShot f={f} at={at} s={2.2} head={[640, 820]} face={{ look: [-0.5, 0.4], reflect: band, shock: 0.4, brow: 0.3 }} />
        </Cam>
        <Sparkle x={420} y={800} r={60 * bump(f, 6, 30)} />
      </Frame>
      <Grade frame={f} warm={0.9} />
      <ItemName f={f} at={6} out={nameOut} title={ep.itemTitle} sub={ep.itemSubtitle} />
      <Sfx at={2} src="escanor-walk/riser" volume={0.25} />
    </>
  );
};

/** the memory: brush wipe in, the picked panels over their lines, brush wipe out */
const Flashback: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep, line } = useEp();
  const panels = ep.flashback ?? [{ lines: [5, 6, 7, 8], panel: 'relic' as FlashPanel }];
  const starts = panels.map((p) => line(p.lines[0]) - at);
  const idx = starts.reduce((acc, s, i) => (f >= s - 2 ? i : acc), 0);
  const p = panels[idx];
  const s0 = idx === 0 ? 0 : starts[idx];
  const s1 = idx + 1 < panels.length ? starts[idx + 1] : dur;
  return (
    <>
      <FlashbackPanel panel={p.panel} frame={f - s0} dur={s1 - s0} item={ep.item} count={p.count} />
      {/* a quick ink cut between panels */}
      {idx > 0 && f - s0 < 6 && <AbsoluteFill style={{ background: '#14100e', opacity: 1 - (f - s0) / 6 }} />}
      <BrushWipe k={1 + ramp(f, 0, 12)} />
      <BrushWipe k={ramp(f, dur - 12, dur)} />
      <Sfx at={0} src="whoosh" volume={0.35} />
      <Sfx at={2} src="hxh-morel/wind-ambience" volume={0.25} />
    </>
  );
};

const Sheathe: React.FC<ShotProps> = (p) => <Draw {...p} reverse />;

const OwnerWarn: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep, word } = useEp();
  let hit = -999;
  try {
    hit = word(ep.threatWord ?? 'comes', 9) - at;
  } catch {
    hit = Math.round(dur * 0.6);
  }
  const flick = 0.75 + 0.25 * Math.abs(Math.sin(f / 3.2) * Math.sin(f / 7.7));
  return (
    <>
      <OwnerBackdrop f={at + f} dim={0.55 * flick} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.05, 1.18]} c={[560, 820]}>
          <OwnerShot f={f} at={at} s={1.4} face={{ look: [-0.7, 0], narrow: 0.35, brow: -0.8, key: 0.6 * flick, rim: 1.4 }} />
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

const JackAsk: React.FC<ShotProps> = ({ f, dur, at }) => (
  <>
    <JackBackdrop f={at + f} />
    <Frame>
      <Cam f={f} dur={dur} z={[1.0, 1.1]} c={[500, 860]}>
        <JackShot f={f} at={at} face={{ nod: ramp(f, 0, 20) * 0.8, smirk: 0.5, glint: 1.2, look: 0.4 }} />
      </Cam>
    </Frame>
    <Grade frame={f} warm={0.7} cold={1.2} />
  </>
);

const OwnerLow: React.FC<ShotProps> = ({ f, dur, at }) => (
  <>
    <OwnerBackdrop f={at + f} />
    <Frame>
      <Cam f={f} dur={dur} z={[1.04, 1.0]} c={[560, 900]}>
        <OwnerShot f={f} at={at} face={{ look: [-0.7, 0.1], narrow: 0.3, brow: -0.6, tilt: -3 }} />
      </Cam>
      <Dust frame={at + f} />
    </Frame>
    <Grade frame={f} />
  </>
);

const JackCounter: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { word } = useEp();
  let see = Math.round(dur * 0.7);
  try {
    see = word('see', 12) - at;
  } catch {
    /* custom script without "see" */
  }
  const g = 1.1 + bump(f, see - 6, see + 30) * 0.9;
  return (
    <>
      <JackBackdrop f={at + f} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.22]} c={[540, 760]}>
          <JackShot f={f} at={at} face={{ glint: g, reveal: bump(f, see - 6, see + 40) * 0.35, smirk: 0.3, look: 0.5 }} />
        </Cam>
      </Frame>
      <Grade frame={f} warm={0.7} cold={1.2} />
      <Sfx at={see} src="hxh-morel/nen-charge" volume={0.2} />
    </>
  );
};

const OwnerThink: React.FC<ShotProps> = ({ f, dur, at }) => {
  const look = f < 20 ? -0.7 : f < 40 ? 0.4 : -0.6;
  return (
    <>
      <OwnerBackdrop f={at + f} />
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.15]} c={[560, 820]}>
          <OwnerShot f={f} at={at} face={{ look: [look, 0.3], narrow: 0.25, brow: -0.2, sweat: ramp(f, 6, 30), tilt: -2 }} />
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
  const { ep, mouth } = useEp();
  const t = at + f;
  return (
    <>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#140d12" />
      <Shelves frame={t} x0={-100} w={1300} y0={380} gap={240} rows={4} scale={0.9} lampX={720} />
      <Floor y={1330} h={700} vanishX={560} />
      <Door frame={t} x={190} y={1330} s={0.82} open={door} />
      <DoorSpill x={190} y={1330} s={0.82} open={door} reach={400} />
      {/* the owner behind the counter */}
      <g transform="translate(600 620) scale(0.52)">
        <Owner blink={blinkAt(t, 3)} mouth={mouth('Owner', t)} look={[-0.6, 0.2]} {...ownerFace} />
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
      {caseLit > 0 && <Glow cx={640} cy={1060} r={380} color={LAMP_HOT} opacity={0.35 * caseLit} />}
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

const OwnerWait: React.FC<ShotProps> = ({ f, dur, at }) => (
  <>
    <OwnerBackdrop f={at + f} />
    <Frame>
      <Cam f={f} dur={dur} z={[1.0, 1.25]} c={[540, 880]} shake={f < 8 ? 10 : 0} ease={easeOut}>
        <OwnerShot f={f} at={at} face={{ look: [-1, -0.2], brow: 0.7, shock: 0.6, nod: -0.4, tilt: 4 }} />
      </Cam>
      <FocusLines frame={f} cx={480} cy={880} inner={430} opacity={0.55} color="#fff3dc" />
    </Frame>
    <Grade frame={f} />
    <Sfx at={0} src="whoosh" volume={0.5} />
  </>
);

const OwnerOffer: React.FC<ShotProps> = ({ f, dur, at }) => (
  <>
    <OwnerBackdrop f={at + f} />
    <Frame>
      <Cam f={f} dur={dur} z={[1.1, 1.2]} c={[560, 840]}>
        <OwnerShot f={f} at={at} s={1.35} face={{ look: [-0.8, 0], narrow: 0.45, brow: -0.5 }} />
      </Cam>
      <Dust frame={at + f} />
    </Frame>
    <Grade frame={f} vignette={0.85} />
  </>
);

/** Jack at the door from behind: he stops, turns his head... "Deal." */
const JackDoorShot: React.FC<ShotProps> = ({ f, dur, at }) => {
  const { ep } = useEp();
  const turn = ramp(f, 8, 26);
  return (
    <>
      <Frame>
        <Cam f={f} dur={dur} z={[1.0, 1.08]} c={[540, 1100]}>
          <rect x={0} y={0} width={W} height={H} fill="#100b10" />
          <Door frame={at + f} x={540} y={1750} s={1.9} open={0.0} />
          <Glow cx={540} cy={900} r={700} color={RIM} opacity={0.12} />
          <g transform="translate(560 1960) scale(2.3)">
            <JackBack turn={turn} item={<g transform="rotate(84)"><ItemArt item={ep.item} length={isSword(ep.item) ? 300 : 120} /></g>} />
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
          {light > 0 && <Glow cx={540} cy={980} r={700} color={LAMP_HOT} opacity={0.3 * light} />}
        </Cam>
        {light > 0 && <Rays frame={f} x={540} y={760} color={LAMP_HOT} opacity={0.12 * light} dir={90} spread={80} />}
      </Frame>
      <Grade frame={f} warm={1 + light * 0.5} />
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
              <JackBack silhouette moving walk={(at + f) / 22} item={<g transform="rotate(84)"><ItemArt item={ep.item} length={300} silhouette /></g>} />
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
  draw: Draw, ownerReflect: OwnerReflect, flashback: Flashback, sheathe: Sheathe, ownerWarn: OwnerWarn, jackAsk: JackAsk,
  ownerLow: OwnerLow, jackCounter: JackCounter, ownerThink: OwnerThink, walkout: Walkout, ownerWait: OwnerWait,
  ownerOffer: OwnerOffer, jackDoor: JackDoorShot, caseLock: CaseLock, jackLeave: JackLeave, final: Final,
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

const PRICE_ORDER: PriceKey[] = ['ask', 'lowball', 'counter', 'final_offer', 'last_offer', 'deal'];
const PRICE_LINE: Record<PriceKey, number> = { ask: 10, lowball: 11, counter: 12, final_offer: 13, last_offer: 16, deal: 17 };
const fmt = (n: number) => n.toLocaleString('en-US');

/** the price tag, over the whole bargain: each new number slams in on its word (never rolls through wrong numbers) */
const PriceLayer: React.FC = () => {
  const f = useCurrentFrame();
  const { ep, word, shots } = useEp();
  const hits = PRICE_ORDER.map((k) => {
    const p = ep.prices[k];
    let at = Infinity;
    try {
      at = word(p.word, PRICE_LINE[k]);
    } catch {
      /* a word that isn't in the script: check-story reports it */
    }
    return { k, p, at };
  }).filter((h) => h.at < Infinity);
  if (!hits.length) return null;
  const caseShot = shots.find((s) => s.kind === 'caseLock');
  const end = caseShot ? caseShot.from + 6 : Infinity;
  const cur = [...hits].reverse().find((h) => f >= h.at);
  if (!cur || f > end + 12) return null;
  const shot = [...shots].reverse().find((s) => f >= s.from);
  const dim = shot && (shot.kind === 'walkout' || shot.kind === 'ownerWait' || shot.kind === 'flashback') ? 0.45 : 1;
  const fadeOut = interpolate(f, [end, end + 12], [1, 0], clamp);
  const d = f - cur.at;
  const pop = interpolate(d, [0, 3, 12], [1.35, 0.96, 1], clamp);
  const isJack = cur.p.who.startsWith('JACK');
  const sold = cur.k === 'deal';
  const accent = sold ? BLOOD : isJack ? JADE : GOLD;
  return (
    <AbsoluteFill style={{ zIndex: 8, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: 1290, width: '100%', display: 'flex', justifyContent: 'center', opacity: dim * fadeOut }}>
        <div style={{ transform: `scale(${pop}) rotate(${d < 6 ? (random(`pj${d}`) - 0.5) * 3 : 0}deg)`, padding: '16px 46px 22px', textAlign: 'center', background: 'linear-gradient(180deg, rgba(20,12,8,0.9), rgba(8,5,3,0.94))', border: `3px solid ${accent}`, borderRadius: 12, boxShadow: `0 0 40px ${accent}66, 0 18px 40px rgba(0,0,0,0.75)` }}>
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
    // lip-sync: the words each speaker says
    const bySpeaker: Record<string, { s: number; e: number }[]> = {};
    timing.words.forEach((w) => {
      const sp = timing.speakers?.[w.line];
      if (!sp) return;
      (bySpeaker[sp] ??= []).push({ s: w.start + offset, e: w.end + offset });
    });
    const mouth = (speaker: string, fr: number) => {
      const t = fr / FPS;
      const ws = bySpeaker[speaker];
      if (!ws) return 0;
      const w = ws.find((x) => t >= x.s - 0.02 && t <= x.e + 0.03);
      if (!w) return 0;
      const k = Math.abs(Math.sin((t - w.s) * Math.PI * 6.5));
      const edge = Math.min(1, (t - w.s + 0.02) / 0.05, (w.e + 0.03 - t) / 0.06);
      return Math.max(0, (0.25 + 0.75 * k) * edge);
    };
    return { ep, shots, word: cue.word, line: cue.line, lineEnd: cue.lineEnd, mouth, total };
  }, [ep, timing, cue, offset, total]);
  return <EpCtx.Provider value={value}>{children}</EpCtx.Provider>;
};

export const pawnAnimeEpisode = ({ config, timing, episode }: { config: unknown; timing: Timing; episode: unknown }) => {
  const ep = episode as AnimeEpisode;
  const cfg = config as VideoConfig;
  const offset = cfg.voiceDelay ?? 0.4;
  const lastEnd = offset + (timing.words.at(-1)?.end ?? timing.duration);
  const HOLD = 2.2; // seconds on the final shot after the last word (the tagline), then the end card
  const total = Math.round((lastEnd + HOLD) * FPS);
  const Main: React.FC = () => (
    <Provider ep={ep} timing={timing} total={total}>
      <Master />
    </Provider>
  );
  const End: React.FC = () => (
    <EpCtx.Provider value={{ ep, shots: [], word: () => 0, line: () => 0, lineEnd: () => 0, mouth: () => 0, total }}>
      <EndCard />
    </EpCtx.Provider>
  );
  const scenes: SceneDef[] = [
    { line: 0, component: Main, panel: false },
    { outro: 4.2, gap: HOLD, component: End, panel: false },
  ];
  return defineVideo({ config: { ...cfg, cta: false }, timing, scenes });
};

export { INK };
