import React from 'react';
import { loadFont as loadCinzel } from '@remotion/google-fonts/Cinzel';
import { loadFont as loadElite } from '@remotion/google-fonts/SpecialElite';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from 'remotion';
import { Sfx, defineVideo, useCue, useVideo } from '../../kit';
import type { SceneDef, Timing, VideoConfig } from '../../kit';
import { makeTimeline } from '../../engine/timeline';

const SIGN = `${loadCinzel('normal', { weights: ['600', '800'], subsets: ['latin'] }).fontFamily}, serif`;
const TYPE = `${loadElite('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily}, monospace`;
const FPS = 30;
const W = 1080;
const H = 1920;

const GOLD = '#e8c27a';
const JADE = '#7fc08f';
const BLOOD = '#ff4d5e';
const RIM = '#8cd8ff';

const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (k: number) => 1 - Math.pow(1 - clamp01(k), 3);
const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const ramp = (f: number, a: number, b: number, ease = easeInOut) => ease(clamp01((f - a) / Math.max(1, b - a)));
const fmt = (n: number) => n.toLocaleString('en-US');

export type Price = { amount: number; who: string; word: string; line?: number };
export type Pawn25dEpisodeConfig = {
  video: string;
  episode: number;
  itemTitle: string;
  itemSubtitle?: string;
  currency?: string;
  threatWord?: string;
  tagline?: [string, string];
  question?: string;
  prices: Record<string, Price>;
};

type ShotKind =
  | 'descend'
  | 'doorOpen'
  | 'ownerClosed'
  | 'slam'
  | 'ownerLow'
  | 'jackChallenge'
  | 'draw'
  | 'wadoReveal'
  | 'fbForge'
  | 'fbDuel'
  | 'fbOath'
  | 'jackAsk'
  | 'ownerShock'
  | 'ownerWarn'
  | 'fbZoroThreat'
  | 'jackBluff'
  | 'fbMarine'
  | 'ownerFurious'
  | 'jackWalkout'
  | 'ownerCounter'
  | 'jackTurn'
  | 'ownerFinalOffer'
  | 'jackDeal'
  | 'caseLock'
  | 'jackLeave'
  | 'final';

type Shot = { kind: ShotKind; from: number; dur: number };

type Ctx = {
  ep: Pawn25dEpisodeConfig;
  shots: Shot[];
  word: (w: string, line: number) => number;
  line: (line: number) => number;
  lineEnd: (line: number) => number;
  speechEnergy: (speaker: string, f: number) => number;
  total: number;
};

const EpCtx = React.createContext<Ctx | null>(null);
const useEp = () => React.useContext(EpCtx)!;

// ---------------------------------------------------------------------------- 2.5D Camera & Depth Layering

type CamState = {
  x: number;
  y: number;
  z: number;
  rot: number;
  sx: number;
  sy: number;
};

const CamCtx = React.createContext<CamState>({ x: 0, y: 0, z: 1, rot: 0, sx: 0, sy: 0 });

const ParallaxStage: React.FC<{
  f: number;
  dur: number;
  from?: [number, number, number]; // [x, y, zoom]
  to?: [number, number, number];
  rot?: [number, number];
  drift?: number;
  shake?: number;
  bg?: string;
  children: React.ReactNode;
}> = ({
  f,
  dur,
  from = [0, 0, 1.04],
  to = [0, 0, 1.11],
  rot = [0, 0],
  drift = 9,
  shake = 0,
  bg = '#07060a',
  children,
}) => {
  const k = ramp(f, 0, dur);
  const dx = drift ? Math.sin(f / 32) * drift + Math.sin(f / 67) * (drift * 0.45) : 0;
  const dy = drift ? Math.cos(f / 39) * (drift * 0.65) : 0;
  const sx = shake ? (random(`sx-${f}`) - 0.5) * 2 * shake : 0;
  const sy = shake ? (random(`sy-${f}`) - 0.5) * 2 * shake : 0;

  const cam: CamState = {
    x: from[0] + (to[0] - from[0]) * k + dx,
    y: from[1] + (to[1] - from[1]) * k + dy,
    z: from[2] + (to[2] - from[2]) * k,
    rot: rot[0] + (rot[1] - rot[0]) * k + Math.sin(f / 55) * 0.28,
    sx,
    sy,
  };

  return (
    <CamCtx.Provider value={cam}>
      <AbsoluteFill style={{ background: bg, overflow: 'hidden' }}>
        {children}
      </AbsoluteFill>
    </CamCtx.Provider>
  );
};

/**
 * Depth plane inside ParallaxStage:
 * - depth < 1 (e.g. 0.4): far background, slides slower & zooms less
 * - depth = 1.0: focal plane
 * - depth > 1 (e.g. 1.35): foreground slab/prop, slides faster for real 2.5D parallax
 */
const Layer: React.FC<{
  depth?: number;
  opacity?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ depth = 1, opacity = 1, style, children }) => {
  const cam = React.useContext(CamCtx);
  const tx = cam.x * depth + cam.sx * Math.max(0.5, depth);
  const ty = cam.y * depth + cam.sy * Math.max(0.5, depth);
  const sc = 1 + (cam.z - 1) * (0.35 + 0.65 * depth);
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${tx}px, ${ty}px) scale(${sc}) rotate(${cam.rot * (0.4 + 0.6 * depth)}deg)`,
        transformOrigin: '50% 50%',
        opacity,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const FullImg: React.FC<{ src: string; scale?: number; y?: number; x?: number; flipX?: boolean; style?: React.CSSProperties }> = ({
  src,
  scale = 1.08,
  x = 0,
  y = 0,
  flipX = false,
  style,
}) => (
  <Img
    src={staticFile(src)}
    style={{
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      transform: `translate(${x}px, ${y}px) scale(${flipX ? -scale : scale}, ${scale})`,
      ...style,
    }}
  />
);

/**
 * Animated 2.5D character cutout with continuous breathing, weight sway,
 * and speech-driven micro-emphasis so no shot ever looks frozen.
 */
const Actor: React.FC<{
  src: string;
  f: number;
  at: number;
  speaker?: 'Owner' | 'Jack';
  x?: number;
  y?: number;
  bottom?: number;
  height?: number;
  scale?: number;
  flipX?: boolean;
  tint?: string;
  rimColor?: string;
  enter?: 'none' | 'left' | 'right' | 'up';
  seed?: number;
}> = ({
  src,
  f,
  at,
  speaker,
  x = 0,
  y = 0,
  bottom = 450,
  height = 980,
  scale = 1,
  flipX = false,
  tint = 'brightness(0.96) contrast(1.06)',
  rimColor = 'rgba(255, 195, 110, 0.24)',
  enter = 'none',
  seed = 1,
}) => {
  const { speechEnergy } = useEp();
  const absF = at + f;
  const energy = speaker ? speechEnergy(speaker, absF) : 0;

  // Breathing + organic weight shift
  const breath = Math.sin(absF / 18 + seed) * 0.012;
  const swayX = Math.sin(absF / 31 + seed * 2) * 5;
  const swayY = Math.cos(absF / 22 + seed) * 4 - energy * 7;
  const swayRot = Math.sin(absF / 37 + seed) * 0.85 + energy * (speaker === 'Jack' ? -0.9 : 0.7);

  const ek = ramp(f, 0, 14, easeOut);
  const enterX = enter === 'left' ? (1 - ek) * -140 : enter === 'right' ? (1 - ek) * 140 : 0;
  const enterY = enter === 'up' ? (1 - ek) * 90 : 0;
  const isSheetCrop = src.includes('-expr-') || src.includes('-bust-shock');

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        bottom: isSheetCrop ? Math.min(bottom, 445) : bottom,
        transform: `translate(calc(-50% + ${x + swayX + enterX}px), ${y + swayY + enterY}px) scale(${(flipX ? -1 : 1) * scale * (1 - breath * 0.35)}, ${scale * (1 + breath)}) rotate(${swayRot}deg)`,
        transformOrigin: '50% 88%',
        opacity: tint.includes('0.45') ? 0.72 : 1,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: '-6% -12%',
          background: `radial-gradient(circle at 50% 45%, ${rimColor} 0%, transparent 68%)`,
          opacity: 0.45 + energy * 0.4,
          pointerEvents: 'none',
        }}
      />
      <Img
        src={staticFile(src)}
        style={{
          display: 'block',
          height,
          width: 'auto',
          filter: tint.includes('0.45') ? 'brightness(0.45)' : undefined,
        }}
      />
    </div>
  );
};

/** Foreground counter + crimson velvet appraisal cloth */
const CounterSlab: React.FC<{ y?: number; scale?: number }> = ({ y = 60, scale = 1.08 }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: -40 + y,
      transform: `scale(${scale})`,
      transformOrigin: '50% 100%',
      pointerEvents: 'none',
    }}
  >
    <Img
      src={staticFile('art/pawn-25d/env/counter-fg.png')}
      style={{
        width: '100%',
        height: 'auto',
        display: 'block',
      }}
    />
  </div>
);

/** Wado Ichimonji isolated prop with metallic glint & optional slam drop */
const SwordProp: React.FC<{
  src: string;
  f: number;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  slamAt?: number;
  gleam?: boolean;
}> = ({ src, f, x = 0, y = 0, scale = 1, rotate = 0, slamAt, gleam = false }) => {
  const dropY = slamAt !== undefined ? interpolate(f, [slamAt, slamAt + 5, slamAt + 9], [-240, 12, 0], clamp) : 0;
  const dropOp = slamAt !== undefined ? interpolate(f, [slamAt, slamAt + 3], [0, 1], clamp) : 1;
  const gleamPos = ((f * 5.5) % 240) - 60;
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        opacity: dropOp,
        transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y + dropY}px)) scale(${scale}) rotate(${rotate}deg)`,
      }}
    >
      <div style={{ position: 'relative' }}>
        <Img src={staticFile(src)} style={{ display: 'block', maxHeight: 1120, width: 'auto' }} />
        {gleam && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(115deg, transparent ${gleamPos - 12}%, rgba(255,255,255,0.55) ${gleamPos}%, transparent ${gleamPos + 12}%)`,
              WebkitMaskImage: `url(${staticFile(src)})`,
              maskImage: `url(${staticFile(src)})`,
              WebkitMaskSize: '100% 100%',
              maskSize: '100% 100%',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              pointerEvents: 'none',
            }}
          />
        )}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------- Atmosphere & Lighting Overlays

const DustOverlay: React.FC<{ f: number; count?: number; color?: string; opacity?: number }> = ({
  f,
  count = 26,
  color = '#ffd996',
  opacity = 0.55,
}) => (
  <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
    {Array.from({ length: count }, (_, i) => {
      const bx = random(`dx-${i}`) * W;
      const by = random(`dy-${i}`) * H;
      const r = 1.6 + random(`dr-${i}`) * 3.6;
      const spd = 0.35 + random(`ds-${i}`) * 0.8;
      const x = (bx + Math.sin(f / (28 + (i % 15)) + i) * 28 + W) % W;
      const y = (by - f * spd + H * 4) % H;
      const pulse = 0.45 + 0.55 * Math.sin(f / 14 + i * 1.7);
      return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={opacity * pulse} />;
    })}
  </svg>
);

const RainOverlay: React.FC<{ f: number; count?: number; opacity?: number }> = ({ f, count = 65, opacity = 0.42 }) => (
  <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
    {Array.from({ length: count }, (_, i) => {
      const x0 = random(`rx-${i}`) * (W + 180) - 90;
      const y0 = (random(`ry-${i}`) * H + f * (28 + (i % 9) * 3)) % (H + 220) - 140;
      const len = 48 + random(`rl-${i}`) * 76;
      return (
        <line
          key={i}
          x1={x0}
          y1={y0}
          x2={x0 - len * 0.14}
          y2={y0 + len}
          stroke="#b9ddff"
          strokeWidth={1.6 + (i % 2) * 0.8}
          opacity={opacity * (0.4 + 0.6 * random(`ro-${i}`))}
        />
      );
    })}
  </svg>
);

const GradeOverlay: React.FC<{ f?: number; warm?: number; cold?: number; crimson?: number; vignette?: number }> = ({
  f = 0,
  warm = 0,
  cold = 0,
  crimson = 0,
  vignette = 0.78,
}) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    {warm > 0 && (
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 28%, rgba(255,175,75,${0.12 * warm * (0.92 + 0.08 * Math.sin(f / 9))}) 0%, transparent 66%)`,
        }}
      />
    )}
    {cold > 0 && (
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 42%, rgba(95,165,255,${0.11 * cold}) 0%, transparent 70%)`,
        }}
      />
    )}
    {crimson > 0 && (
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 48%, rgba(255,40,65,${0.18 * crimson}) 0%, rgba(120,0,20,${0.14 * crimson}) 75%)`,
        }}
      />
    )}
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 44%, rgba(4,3,8,${vignette}) 100%)`,
      }}
    />
  </AbsoluteFill>
);

const FlashBang: React.FC<{ f: number; at: number; color?: string; peak?: number; dur?: number }> = ({
  f,
  at,
  color = '#ffffff',
  peak = 0.65,
  dur = 9,
}) => {
  const k = interpolate(f, [at, at + 2, at + dur], [0, peak, 0], clamp);
  if (k <= 0.01) return null;
  return <AbsoluteFill style={{ background: color, opacity: k, pointerEvents: 'none' }} />;
};

// ---------------------------------------------------------------------------- Shot Components

const DescendShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => {
  const { ep } = useEp();
  return (
    <ParallaxStage f={f} dur={dur} from={[0, -42, 1.08]} to={[0, 38, 1.24]} drift={7}>
      <Layer depth={0.55}>
        <FullImg src="art/pawn-25d/env/alley.png" scale={1.12} />
      </Layer>
      <Layer depth={1.45}>
        <RainOverlay f={at + f} count={85} opacity={0.46} />
      </Layer>
      <GradeOverlay f={f} cold={0.85} warm={0.55} vignette={0.82} />
      <TitleBanner f={f} at={12} out={dur - 4} top={760} big="THE ANIME PAWN SHOP" small={`EPISODE ${String(ep.episode).padStart(2, '0')}`} />
      <Sfx at={6} src="escanor-walk/drone" volume={0.22} />
    </ParallaxStage>
  );
};

const DoorOpenShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[0, 12, 1.07]} to={[0, -10, 1.19]} drift={8}>
    <Layer depth={0.45}>
      <FullImg src="art/pawn-25d/env/door-open.png" scale={1.1} />
    </Layer>
    <Layer depth={1.0}>
      <Actor
        src="art/pawn-25d/chars/jack-back-full.png"
        f={f}
        at={at}
        x={0}
        bottom={330}
        height={840}
        y={60 - ramp(f, 0, dur, easeOut) * 60}
        scale={0.95 + ramp(f, 0, dur) * 0.16}
        tint="brightness(0.45) contrast(1.18)"
        rimColor="rgba(120, 190, 255, 0.55)"
        enter="up"
        seed={2}
      />
    </Layer>
    <Layer depth={1.55}>
      <RainOverlay f={at + f} count={45} opacity={0.28} />
      <DustOverlay f={at + f} count={18} color="#9fd4ff" opacity={0.35} />
    </Layer>
    <GradeOverlay f={f} cold={1.0} vignette={0.84} />
    <Sfx at={4} src="repair-shop/bell" volume={0.62} />
    <Sfx at={10} src="escanor-walk/step-far" volume={0.35} />
  </ParallaxStage>
);

const OwnerClosedShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[14, 10, 1.06]} to={[-16, -8, 1.14]} drift={8}>
    <Layer depth={0.4}>
      <FullImg src="art/pawn-25d/env/shop-wall-blur.png" scale={1.12} />
    </Layer>
    <Layer depth={0.9}>
      <Actor src="art/pawn-25d/chars/owner-bust-main.png" f={f} at={at} speaker="Owner" x={18} bottom={510} height={920} enter="right" seed={3} />
    </Layer>
    <Layer depth={1.3}>
      <CounterSlab y={40} scale={1.1} />
    </Layer>
    <Layer depth={1.55}>
      <DustOverlay f={at + f} count={24} />
    </Layer>
    <GradeOverlay f={f} warm={1.0} vignette={0.78} />
  </ParallaxStage>
);

const SlamShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[0, -18, 1.07]} to={[0, 10, 1.18]} shake={f >= 4 && f <= 12 ? 12 * (1 - (f - 4) / 8) : 0} drift={6}>
    <Layer depth={0.55}>
      <FullImg src="art/pawn-25d/env/counter-lamp.png" scale={1.12} />
    </Layer>
    <Layer depth={1.15}>
      <SwordProp src="art/pawn-25d/items/wado-sheathed.png" f={f} x={0} y={250} scale={0.78} rotate={-58} slamAt={3} />
    </Layer>
    <Layer depth={1.6}>
      <DustOverlay f={at + f} count={32} opacity={0.7} />
    </Layer>
    <FlashBang f={f} at={4} color="#ffdba1" peak={0.42} dur={8} />
    <GradeOverlay f={f} warm={1.15} vignette={0.76} />
    <Sfx at={3} src="pawn-25d/sword-slam" volume={0.85} />
  </ParallaxStage>
);

const OwnerLowShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[-18, 6, 1.07]} to={[18, -10, 1.15]} drift={8}>
    <Layer depth={0.4}>
      <FullImg src="art/pawn-25d/env/shop-wall-blur.png" scale={1.14} />
    </Layer>
    <Layer depth={0.9}>
      <Actor src="art/pawn-25d/chars/owner-expr-think.png" f={f} at={at} speaker="Owner" x={12} bottom={520} height={900} seed={4} />
    </Layer>
    <Layer depth={1.32}>
      <CounterSlab y={45} scale={1.12} />
      <SwordProp src="art/pawn-25d/items/wado-sheathed.png" f={f} x={-10} y={415} scale={0.58} rotate={-72} />
    </Layer>
    <Layer depth={1.6}>
      <DustOverlay f={at + f} count={22} />
    </Layer>
    <GradeOverlay f={f} warm={0.95} vignette={0.8} />
  </ParallaxStage>
);

const JackChallengeShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[22, 8, 1.07]} to={[-18, -10, 1.17]} drift={8}>
    <Layer depth={0.4}>
      <FullImg src="art/pawn-25d/env/door-open-blur.png" scale={1.12} />
    </Layer>
    <Layer depth={0.95}>
      <Actor src="art/pawn-25d/chars/jack-bust-main.png" f={f} at={at} speaker="Jack" x={-10} bottom={470} height={1020} rimColor="rgba(127, 220, 165, 0.35)" enter="left" seed={5} />
    </Layer>
    <Layer depth={1.35}>
      <CounterSlab y={55} scale={1.1} />
    </Layer>
    <Layer depth={1.6}>
      <DustOverlay f={at + f} count={20} color="#9ee7c0" opacity={0.42} />
    </Layer>
    <GradeOverlay f={f} cold={0.75} vignette={0.8} />
  </ParallaxStage>
);

const DrawShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[20, 18, 1.06]} to={[-12, -16, 1.18]} shake={f >= 14 && f <= 20 ? 5 : 0} drift={6}>
    <Layer depth={0.4}>
      <FullImg src="art/pawn-25d/env/shop-wall-blur.png" scale={1.14} />
    </Layer>
    <Layer depth={0.95}>
      <Actor src="art/pawn-25d/chars/owner-appraise.png" f={f} at={at} speaker="Owner" x={15} bottom={0} height={1540} rimColor="rgba(140, 216, 255, 0.45)" enter="up" seed={6} />
    </Layer>
    <Layer depth={1.6}>
      <DustOverlay f={at + f} count={28} color="#d6f0ff" opacity={0.5} />
    </Layer>
    <FlashBang f={f} at={12} color="#bfe8ff" peak={0.45} dur={10} />
    <GradeOverlay f={f} cold={0.5} warm={0.65} vignette={0.8} />
    <Sfx at={8} src="pawn-25d/sword-draw" volume={0.88} />
  </ParallaxStage>
);

const WadoRevealShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => {
  const { ep } = useEp();
  return (
    <ParallaxStage f={f} dur={dur} from={[-25, 22, 1.06]} to={[24, -18, 1.24]} shake={f < 9 ? 9 * (1 - f / 9) : 0} drift={7}>
      <Layer depth={0.45}>
      <FullImg src="art/pawn-25d/env/counter-lamp-blur.png" scale={1.14} />
      </Layer>
      <Layer depth={1.15}>
        <SwordProp src="art/pawn-25d/items/wado-drawn.png" f={f} x={0} y={-60} scale={1.08} rotate={-4} gleam />
      </Layer>
      <Layer depth={1.6}>
        <DustOverlay f={at + f} count={36} color="#bfe6ff" opacity={0.65} />
      </Layer>
      <FlashBang f={f} at={0} color="#e8f7ff" peak={0.62} dur={10} />
      <GradeOverlay f={f} cold={0.85} vignette={0.78} />
      <ItemBanner f={f} at={2} out={dur + 6} title={ep.itemTitle} sub={ep.itemSubtitle} />
      <Sfx at={0} src="boom" volume={0.55} />
    </ParallaxStage>
  );
};

const FbForgeShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[-18, 16, 1.07]} to={[18, -14, 1.22]} shake={f >= 18 && f <= 26 ? 9 : 0} drift={7}>
    <Layer depth={0.65}>
      <FullImg src="art/pawn-25d/flashbacks/forge.png" scale={1.12} />
    </Layer>
    <Layer depth={1.55}>
      <DustOverlay f={at + f} count={44} color="#ff9d3b" opacity={0.82} />
    </Layer>
    <FlashBang f={f} at={18} color="#ffb95c" peak={0.4} dur={9} />
    <GradeOverlay f={f} warm={1.4} vignette={0.8} />
    <Sfx at={0} src="whoosh" volume={0.45} />
    <Sfx at={18} src="op-pika-pika/sword-clash" volume={0.62} />
  </ParallaxStage>
);

const FbDuelShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => {
  const { word } = useEp();
  let countAt = 30;
  try {
    countAt = Math.max(0, word('two', 7) - at);
  } catch {
    /* fallback */
  }
  const n = Math.round(interpolate(f, [countAt, countAt + 34], [1, 2001], clamp));
  return (
    <ParallaxStage f={f} dur={dur} from={[26, -12, 1.08]} to={[-28, 16, 1.22]} shake={f >= 12 && f <= 20 ? 7 : 0} drift={8}>
      <Layer depth={0.65}>
        <FullImg src="art/pawn-25d/flashbacks/duel.png" scale={1.12} />
      </Layer>
      <Layer depth={1.5}>
        <DustOverlay f={at + f} count={28} color="#ffe7a8" opacity={0.65} />
      </Layer>
      <GradeOverlay f={f} warm={1.0} vignette={0.72} />
      {f >= countAt - 4 && (
        <div
          style={{
            position: 'absolute',
            top: 1290,
            width: '100%',
            textAlign: 'center',
            opacity: interpolate(f, [countAt - 4, countAt + 6], [0, 1], clamp),
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 108, color: '#fff3d1', textShadow: '0 0 32px rgba(255,180,60,0.85), 0 6px 18px #000' }}>
            {n.toLocaleString('en-US')}
          </div>
          <div style={{ fontFamily: TYPE, fontSize: 28, letterSpacing: 7, color: '#ffd996', textShadow: '0 2px 10px #000' }}>
            DUELS FOUGHT
          </div>
        </div>
      )}
      <Sfx at={10} src="op-pika-pika/sword-clash" volume={0.55} />
    </ParallaxStage>
  );
};

const FbOathShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[0, -14, 1.06]} to={[0, 12, 1.22]} drift={6}>
    <Layer depth={0.65}>
      <FullImg src="art/pawn-25d/flashbacks/oath.png" scale={1.12} />
    </Layer>
    <Layer depth={1.5}>
      <RainOverlay f={at + f} count={90} opacity={0.52} />
    </Layer>
    <GradeOverlay f={f} cold={1.05} vignette={0.82} />
  </ParallaxStage>
);

const JackAskShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[-16, 12, 1.07]} to={[16, -8, 1.16]} drift={8}>
    <Layer depth={0.4}>
      <FullImg src="art/pawn-25d/env/shop-wall-blur.png" scale={1.12} />
    </Layer>
    <Layer depth={0.95}>
      <Actor src="art/pawn-25d/chars/jack-expr-smirk.png" f={f} at={at} speaker="Jack" x={0} bottom={510} height={900} rimColor="rgba(127, 220, 165, 0.4)" enter="left" seed={7} />
    </Layer>
    <Layer depth={1.35}>
      <CounterSlab y={55} scale={1.1} />
    </Layer>
    <Layer depth={1.6}>
      <DustOverlay f={at + f} count={20} color="#9ee7c0" opacity={0.4} />
    </Layer>
    <GradeOverlay f={f} cold={0.6} vignette={0.78} />
  </ParallaxStage>
);

const OwnerShockShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[0, 10, 1.08]} to={[0, -14, 1.2]} shake={f < 10 ? 10 * (1 - f / 10) : 0} drift={7}>
    <Layer depth={0.4}>
      <FullImg src="art/pawn-25d/env/shop-wall-blur.png" scale={1.14} />
    </Layer>
    <Layer depth={0.95}>
      <Actor src="art/pawn-25d/chars/owner-bust-shock.png" f={f} at={at} speaker="Owner" x={10} bottom={510} height={920} rimColor="rgba(255, 160, 80, 0.42)" seed={8} />
    </Layer>
    <Layer depth={1.35}>
      <CounterSlab y={50} scale={1.1} />
    </Layer>
    <FlashBang f={f} at={0} color="#fff0d0" peak={0.35} dur={7} />
    <GradeOverlay f={f} warm={1.1} vignette={0.82} />
  </ParallaxStage>
);

const OwnerWarnShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[14, 10, 1.07]} to={[-14, -10, 1.17]} drift={8}>
    <Layer depth={0.4}>
      <FullImg src="art/pawn-25d/env/shop-wall-blur.png" scale={1.12} />
    </Layer>
    <Layer depth={0.95}>
      <Actor src="art/pawn-25d/chars/owner-expr-angry.png" f={f} at={at} speaker="Owner" x={0} bottom={510} height={910} rimColor="rgba(255, 95, 95, 0.35)" seed={9} />
    </Layer>
    <Layer depth={1.35}>
      <CounterSlab y={50} scale={1.1} />
    </Layer>
    <GradeOverlay f={f} warm={0.8} crimson={0.45} vignette={0.84} />
  </ParallaxStage>
);

const FbZoroThreatShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[0, 18, 1.07]} to={[0, -14, 1.24]} shake={f < 14 ? 14 * (1 - f / 14) : 0} drift={6}>
    <Layer depth={0.6}>
      <FullImg src="art/pawn-25d/flashbacks/zoro-threat.png" scale={1.14} />
    </Layer>
    <Layer depth={1.5}>
      <DustOverlay f={at + f} count={40} color="#ff4d5e" opacity={0.8} />
    </Layer>
    <FlashBang f={f} at={0} color="#ff3045" peak={0.55} dur={11} />
    <GradeOverlay f={f} crimson={1.3} vignette={0.88} />
    <Sfx at={0} src="pawn-25d/threat-slash" volume={0.9} />
  </ParallaxStage>
);

const JackBluffShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[-20, 8, 1.06]} to={[16, -8, 1.15]} drift={8}>
    <Layer depth={0.45}>
      <FullImg src="art/pawn-25d/env/counter-lamp-blur.png" scale={1.12} />
    </Layer>
    <Layer depth={0.95}>
      <Actor src="art/pawn-25d/chars/jack-bust-main.png" f={f} at={at} speaker="Jack" x={-20} bottom={470} height={1020} rimColor="rgba(127, 220, 165, 0.45)" seed={10} />
    </Layer>
    <Layer depth={1.35}>
      <CounterSlab y={55} scale={1.1} />
    </Layer>
    <GradeOverlay f={f} cold={0.6} warm={0.4} vignette={0.8} />
  </ParallaxStage>
);

const FbMarineShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[-20, 14, 1.07]} to={[20, -14, 1.2]} drift={7}>
    <Layer depth={0.6}>
      <FullImg src="art/pawn-25d/flashbacks/marine-deal.png" scale={1.12} />
    </Layer>
    <Layer depth={1.5}>
      <DustOverlay f={at + f} count={28} color="#ffd770" opacity={0.6} />
    </Layer>
    <GradeOverlay f={f} cold={0.75} warm={0.35} vignette={0.8} />
    <Sfx at={2} src="whoosh" volume={0.4} />
  </ParallaxStage>
);

const OwnerFuriousShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[10, 12, 1.08]} to={[-12, -16, 1.2]} shake={f < 10 ? 8 : 0} drift={7}>
    <Layer depth={0.4}>
      <FullImg src="art/pawn-25d/env/shop-wall-blur.png" scale={1.14} />
    </Layer>
    <Layer depth={0.95}>
      <Actor src="art/pawn-25d/chars/owner-expr-angry.png" f={f} at={at} speaker="Owner" x={0} bottom={510} height={940} rimColor="rgba(255, 130, 70, 0.5)" seed={11} />
    </Layer>
    <Layer depth={1.35}>
      <CounterSlab y={50} scale={1.1} />
    </Layer>
    <GradeOverlay f={f} warm={1.1} crimson={0.35} vignette={0.82} />
  </ParallaxStage>
);

const JackWalkoutShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[-22, 10, 1.06]} to={[24, -8, 1.15]} drift={8}>
    <Layer depth={0.45}>
      <FullImg src="art/pawn-25d/env/door-open-blur.png" scale={1.12} />
    </Layer>
    <Layer depth={0.95}>
      <Actor src="art/pawn-25d/chars/jack-turn.png" f={f} at={at} speaker="Jack" x={45} bottom={0} height={1560} rimColor="rgba(127, 220, 165, 0.45)" enter="right" seed={12} />
    </Layer>
    <Layer depth={1.55}>
      <RainOverlay f={at + f} count={36} opacity={0.25} />
    </Layer>
    <GradeOverlay f={f} cold={0.8} vignette={0.82} />
  </ParallaxStage>
);

const OwnerCounterShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[-14, 14, 1.06]} to={[16, -12, 1.16]} shake={f < 8 ? 7 : 0} drift={7}>
    <Layer depth={0.4}>
      <FullImg src="art/pawn-25d/env/shop-wall-blur.png" scale={1.12} />
    </Layer>
    <Layer depth={0.95}>
      <Actor src="art/pawn-25d/chars/owner-expr-angry.png" f={f} at={at} speaker="Owner" x={15} bottom={510} height={920} seed={13} />
    </Layer>
    <Layer depth={1.35}>
      <CounterSlab y={55} scale={1.1} />
    </Layer>
    <GradeOverlay f={f} warm={1.1} vignette={0.8} />
    <Sfx at={0} src="repair-shop/thump" volume={0.65} />
  </ParallaxStage>
);

const JackTurnShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[14, 12, 1.08]} to={[-18, -14, 1.2]} drift={7}>
    <Layer depth={0.45}>
      <FullImg src="art/pawn-25d/env/door-open-blur.png" scale={1.12} />
    </Layer>
    <Layer depth={0.95}>
      <Actor src="art/pawn-25d/chars/jack-turn.png" f={f} at={at} speaker="Jack" x={0} bottom={0} height={1580} rimColor="rgba(127, 220, 165, 0.55)" seed={14} />
    </Layer>
    <Layer depth={1.55}>
      <DustOverlay f={at + f} count={24} color="#a0f2c3" opacity={0.48} />
    </Layer>
    <GradeOverlay f={f} cold={0.75} vignette={0.82} />
  </ParallaxStage>
);

const OwnerFinalOfferShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => {
  const { ep, word } = useEp();
  let threatAt = Infinity;
  try {
    if (ep.threatWord) threatAt = Math.max(0, word(ep.threatWord, 18) - at);
  } catch {
    /* fallback */
  }
  const hasThreat = threatAt < dur && f >= threatAt;
  return (
    <ParallaxStage f={f} dur={dur} from={[-10, 12, 1.07]} to={[10, -16, 1.22]} shake={hasThreat && f < threatAt + 12 ? 11 : 0} drift={7}>
      <Layer depth={0.4}>
      <FullImg src="art/pawn-25d/env/shop-wall-blur.png" scale={1.14} />
      </Layer>
      <Layer depth={0.95}>
        <Actor src="art/pawn-25d/chars/owner-expr-point.png" f={f} at={at} speaker="Owner" x={18} bottom={510} height={920} rimColor={hasThreat ? 'rgba(255, 75, 90, 0.6)' : 'rgba(255, 195, 110, 0.35)'} seed={15} />
      </Layer>
      <Layer depth={1.35}>
        <CounterSlab y={55} scale={1.1} />
      </Layer>
      <FlashBang f={f} at={threatAt} color="#ff3045" peak={0.48} dur={9} />
      <GradeOverlay f={f} warm={0.9} crimson={hasThreat ? 0.9 : 0.15} vignette={0.84} />
      {threatAt < dur && (
        <Sequence from={threatAt} durationInFrames={30} layout="none">
          <Sfx at={0} src="pawn-25d/threat-slash" volume={0.78} />
        </Sequence>
      )}
    </ParallaxStage>
  );
};

const JackDealShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[-16, 10, 1.06]} to={[16, -12, 1.16]} drift={7}>
    <Layer depth={0.45}>
      <FullImg src="art/pawn-25d/env/counter-lamp-blur.png" scale={1.12} />
    </Layer>
    <Layer depth={0.95}>
      <Actor src="art/pawn-25d/chars/jack-expr-smirk.png" f={f} at={at} speaker="Jack" x={0} bottom={510} height={900} rimColor="rgba(127, 220, 165, 0.45)" seed={16} />
    </Layer>
    <Layer depth={1.35}>
      <CounterSlab y={55} scale={1.1} />
    </Layer>
    <GradeOverlay f={f} warm={0.5} cold={0.5} vignette={0.8} />
  </ParallaxStage>
);

const CaseLockShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => (
  <ParallaxStage f={f} dur={dur} from={[0, 12, 1.06]} to={[0, -12, 1.2]} shake={f >= 12 && f <= 18 ? 6 : 0} drift={6}>
    <Layer depth={0.55}>
      <FullImg src="art/pawn-25d/env/glass-case.png" scale={1.12} />
    </Layer>
    <Layer depth={1.1}>
      <SwordProp src="art/pawn-25d/items/wado-sheathed.png" f={f} x={6} y={145} scale={0.68} rotate={-62} gleam />
    </Layer>
    <Layer depth={1.55}>
      <DustOverlay f={at + f} count={30} color="#ffe39e" opacity={0.68} />
    </Layer>
    <FlashBang f={f} at={12} color="#ffe2a8" peak={0.35} dur={8} />
    <GradeOverlay f={f} warm={1.25} vignette={0.8} />
    <Sfx at={4} src="pawn-25d/cash-register" volume={0.8} />
    <Sfx at={12} src="pawn-25d/case-lock" volume={0.78} />
  </ParallaxStage>
);

const JackLeaveShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => {
  const out = ramp(f, 0, dur);
  return (
    <ParallaxStage f={f} dur={dur} from={[0, -10, 1.14]} to={[0, 12, 1.05]} drift={6}>
      <Layer depth={0.5}>
        <FullImg src="art/pawn-25d/env/door-open.png" scale={1.1} />
      </Layer>
      <Layer depth={0.95} opacity={1 - out * 0.55}>
        <Actor
          src="art/pawn-25d/chars/jack-back-full.png"
          f={f}
          at={at}
          x={0}
          bottom={340}
          height={920}
          y={out * 40}
          scale={1.1 - out * 0.35}
          tint="brightness(0.45) contrast(1.15)"
          rimColor="rgba(120, 190, 255, 0.5)"
          seed={17}
        />
      </Layer>
      <Layer depth={1.5}>
        <RainOverlay f={at + f} count={55} opacity={0.35} />
      </Layer>
      <GradeOverlay f={f} cold={1.0} vignette={0.86} />
      <Sfx at={Math.max(4, dur - 14)} src="repair-shop/thump" volume={0.55} />
      <Sfx at={Math.max(6, dur - 11)} src="repair-shop/bell" volume={0.45} />
    </ParallaxStage>
  );
};

const FinalShot: React.FC<{ f: number; dur: number; at: number }> = ({ f, dur, at }) => {
  const { ep } = useEp();
  const [big, small] = ep.tagline ?? ['EVERY LEGEND', 'HAS A PRICE'];
  return (
    <ParallaxStage f={f} dur={dur} from={[0, 14, 1.06]} to={[0, -14, 1.22]} drift={6}>
      <Layer depth={0.45}>
      <FullImg src="art/pawn-25d/env/shop-wall-blur.png" scale={1.12} />
      </Layer>
      <Layer depth={0.9}>
        <Actor src="art/pawn-25d/chars/owner-expr-think.png" f={f} at={at} speaker="Owner" x={0} bottom={510} height={900} seed={18} />
      </Layer>
      <Layer depth={1.35}>
        <CounterSlab y={55} scale={1.1} />
      </Layer>
      <Layer depth={1.55}>
        <DustOverlay f={at + f} count={26} />
      </Layer>
      <GradeOverlay f={f} warm={1.15} vignette={0.88} />
      <TitleBanner f={f} at={Math.max(6, dur - 76)} out={dur + 60} top={1340} big={big} small={small} />
    </ParallaxStage>
  );
};

const KINDS: Record<ShotKind, React.FC<{ f: number; dur: number; at: number }>> = {
  descend: DescendShot,
  doorOpen: DoorOpenShot,
  ownerClosed: OwnerClosedShot,
  slam: SlamShot,
  ownerLow: OwnerLowShot,
  jackChallenge: JackChallengeShot,
  draw: DrawShot,
  wadoReveal: WadoRevealShot,
  fbForge: FbForgeShot,
  fbDuel: FbDuelShot,
  fbOath: FbOathShot,
  jackAsk: JackAskShot,
  ownerShock: OwnerShockShot,
  ownerWarn: OwnerWarnShot,
  fbZoroThreat: FbZoroThreatShot,
  jackBluff: JackBluffShot,
  fbMarine: FbMarineShot,
  ownerFurious: OwnerFuriousShot,
  jackWalkout: JackWalkoutShot,
  ownerCounter: OwnerCounterShot,
  jackTurn: JackTurnShot,
  ownerFinalOffer: OwnerFinalOfferShot,
  jackDeal: JackDealShot,
  caseLock: CaseLockShot,
  jackLeave: JackLeaveShot,
  final: FinalShot,
};

// ---------------------------------------------------------------------------- Overlays: Titles, Price Counter, End Card

const TitleBanner: React.FC<{ f: number; at: number; out: number; top?: number; big: string; small?: string }> = ({
  f,
  at,
  out,
  top = 760,
  big,
  small,
}) => {
  const k = interpolate(f, [at, at + 16, out - 12, out], [0, 1, 1, 0], clamp);
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', top, width: '100%', textAlign: 'center', opacity: k, transform: `translateY(${(1 - k) * 18}px)`, zIndex: 12, pointerEvents: 'none' }}>
      <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 58, letterSpacing: 7, color: '#f3dfb8', textShadow: '0 0 32px rgba(255,160,70,0.6), 0 4px 16px rgba(0,0,0,0.95)', whiteSpace: 'nowrap' }}>
        {big}
      </div>
      {small && (
        <div style={{ fontFamily: TYPE, fontSize: 30, letterSpacing: 8, color: '#e7c995', marginTop: 12, textShadow: '0 2px 12px #000' }}>
          {small}
        </div>
      )}
    </div>
  );
};

const ItemBanner: React.FC<{ f: number; at: number; out: number; title: string; sub?: string }> = ({ f, at, out, title, sub }) => {
  const k = interpolate(f, [at, at + 8, out - 8, out], [0, 1, 1, 0], clamp);
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', top: 1230, width: '100%', textAlign: 'center', opacity: k, zIndex: 12, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: -50, height: 300, background: 'linear-gradient(180deg, rgba(4,8,14,0) 0%, rgba(4,8,14,0.85) 30%, rgba(4,8,14,0.85) 70%, rgba(4,8,14,0) 100%)' }} />
      <div style={{ display: 'inline-block', position: 'relative', padding: '10px 40px', transform: `scale(${1.15 - 0.15 * easeOut(Math.min(1, (f - at) / 10))})` }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 88, letterSpacing: 9, color: '#ffffff', textShadow: `0 0 24px ${RIM}, 0 0 60px rgba(127,215,255,0.5), 0 6px 18px #000`, WebkitTextStroke: '2px #0b1420' }}>
          {title}
        </div>
        <div style={{ height: 4, margin: '6px auto 0', width: `${Math.min(1, (f - at) / 16) * 100}%`, background: `linear-gradient(90deg, transparent, ${RIM}, transparent)` }} />
        {sub && <div style={{ fontFamily: TYPE, fontSize: 28, letterSpacing: 6, color: '#cfeaff', marginTop: 12, textShadow: '0 2px 10px #000' }}>{sub}</div>}
      </div>
    </div>
  );
};

const PRICE_LINE: Record<string, number> = { ask: 9, lowball: 11, counter: 13, offer2: 16, counter2: 17, last_offer: 18, deal: 19 };

const PriceLayer: React.FC = () => {
  const f = useCurrentFrame();
  const { ep, word, shots } = useEp();
  const hits = Object.entries(ep.prices)
    .map(([k, p]) => {
      let at = Infinity;
      const line = p?.line ?? PRICE_LINE[k];
      try {
        if (p && line !== undefined) at = word(p.word, line);
      } catch {
        /* ignore */
      }
      return { k, p, at };
    })
    .filter((h) => h.at < Infinity)
    .sort((a, b) => a.at - b.at);

  if (!hits.length) return null;
  const jackLeave = shots.find((s) => s.kind === 'jackLeave');
  const maxEnd = jackLeave ? jackLeave.from + 4 : Infinity;
  const idx = hits.reduce((acc, h, i) => (f >= h.at ? i : acc), -1);
  if (idx < 0) return null;
  const cur = hits[idx];
  const nextAt = idx + 1 < hits.length ? hits[idx + 1].at : Infinity;
  const sold = cur.k === 'deal';
  const showFrames = sold ? 68 : 60;
  const end = Math.min(cur.at + showFrames, nextAt, maxEnd);
  if (f > end) return null;

  const fadeOut = interpolate(f, [end - 8, end], [1, 0], clamp);
  const d = f - cur.at;
  const pop = interpolate(d, [0, 3, 12], [1.35, 0.96, 1], clamp);
  const isJack = cur.p.who.startsWith('JACK');
  const accent = sold ? BLOOD : isJack ? JADE : GOLD;

  return (
    <AbsoluteFill style={{ zIndex: 18, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: 1340, width: '100%', display: 'flex', justifyContent: 'center', opacity: fadeOut }}>
        <div
          style={{
            transform: `scale(${pop}) translateY(${(1 - fadeOut) * 14}px) rotate(${d < 6 ? (random(`pj-${d}`) - 0.5) * 3 : 0}deg)`,
            padding: '16px 46px 22px',
            textAlign: 'center',
            background: 'linear-gradient(180deg, rgba(20,12,8,0.92), rgba(8,5,3,0.96))',
            border: `3px solid ${accent}`,
            borderRadius: 12,
            boxShadow: `0 0 40px ${accent}66, 0 18px 40px rgba(0,0,0,0.8)`,
          }}
        >
          <div style={{ fontFamily: TYPE, fontSize: 28, letterSpacing: 8, color: accent }}>{cur.p.who}</div>
          <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 84, color: '#f6e7c8', letterSpacing: 2, textShadow: `0 0 24px ${accent}88` }}>
            <span style={{ color: accent, marginRight: 14 }}>{ep.currency ?? '฿'}</span>
            {fmt(cur.p.amount)}
          </div>
        </div>
        {sold && d >= 4 && (
          <div
            style={{
              position: 'absolute',
              top: -115,
              right: 110,
              padding: '6px 28px',
              border: `8px solid ${BLOOD}`,
              borderRadius: 10,
              fontFamily: SIGN,
              fontWeight: 800,
              fontSize: 76,
              letterSpacing: 10,
              color: BLOOD,
              background: 'rgba(240,225,200,0.12)',
              transform: `rotate(-14deg) scale(${2 - Math.min(1, (d - 4) / 6)})`,
              opacity: 0.95 * Math.min(1, (d - 4) / 6),
              textShadow: '0 0 12px rgba(0,0,0,0.6)',
            }}
          >
            SOLD
          </div>
        )}
      </div>
      {d >= 0 && d < 4 && <AbsoluteFill style={{ background: accent, opacity: 0.14 * (1 - d / 4) }} />}
      <Sequence from={cur.at} durationInFrames={40} layout="none">
        <Sfx at={0} src={sold ? 'pawn-25d/stamp' : 'repair-shop/click'} volume={sold ? 0.92 : 0.65} />
        {sold && <Sfx at={2} src="boom" volume={0.35} />}
      </Sequence>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { ep } = useEp();
  const k = ramp(f, 0, 18);
  const [big, small] = ep.tagline ?? ['EVERY LEGEND', 'HAS A PRICE'];
  return (
    <ParallaxStage f={f} dur={120} from={[0, 8, 1.05]} to={[0, -8, 1.15]} drift={5} bg="#08060a">
      <Layer depth={0.4} opacity={0.45}>
        <FullImg src="art/pawn-25d/env/alley-blur.png" scale={1.1} />
      </Layer>
      <Layer depth={1.0}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 520,
            transform: `translate(-50%, 0) scale(${0.9 + k * 0.1})`,
            opacity: k,
            width: 340,
            height: 460,
            borderRadius: 16,
            background: 'linear-gradient(180deg, #3a2219 0%, #24140e 100%)',
            border: `8px solid ${GOLD}`,
            boxShadow: '0 0 60px rgba(255,165,60,0.35), 0 24px 50px rgba(0,0,0,0.9)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ fontSize: 230, lineHeight: 1, color: '#f0d38a', fontFamily: "'Yu Mincho', 'MS Mincho', serif", fontWeight: 700 }}>質</div>
          <div style={{ fontFamily: TYPE, fontSize: 34, letterSpacing: 10, color: '#f0d38a', marginTop: 14 }}>PAWN</div>
        </div>
      </Layer>
      <Layer depth={1.4}>
        <RainOverlay f={f} count={60} opacity={0.28} />
      </Layer>
      <GradeOverlay f={f} warm={0.7} vignette={0.86} />
      <div style={{ position: 'absolute', top: 1080, width: '100%', textAlign: 'center', opacity: ramp(f, 8, 24), zIndex: 12 }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 58, letterSpacing: 7, color: '#f3dfb8', textShadow: '0 0 30px rgba(255,160,70,0.55)', whiteSpace: 'nowrap' }}>
          THE ANIME PAWN SHOP
        </div>
        <div style={{ fontFamily: TYPE, fontSize: 32, letterSpacing: 8, color: '#e7c995', marginTop: 18 }}>
          {big} {small}
        </div>
        <div style={{ fontFamily: SIGN, fontWeight: 600, fontSize: 42, letterSpacing: 4, color: '#ffffff', marginTop: 64, opacity: ramp(f, 26, 42) }}>
          {ep.question ?? 'WHICH LEGEND WALKS IN NEXT?'}
        </div>
      </div>
    </ParallaxStage>
  );
};

// ---------------------------------------------------------------------------- Ambience (Rain + Room Tone, No Busy Music)

const Ambience: React.FC = () => {
  const { shots, total } = useEp();
  const door = shots.find((s) => s.kind === 'doorOpen');
  const leave = shots.find((s) => s.kind === 'jackLeave');
  const fin = shots.find((s) => s.kind === 'final');
  const rainEnd = leave ? leave.from + leave.dur - 4 : total;
  const rainVol = (f: number) => {
    if (door && f < door.from) return 0.42;
    if (door && f < door.from + 40) return interpolate(f, [door.from, door.from + 16, door.from + 40], [0.42, 0.72, 0.5], clamp);
    if (leave && f >= leave.from) return interpolate(f, [leave.from, leave.from + 10, rainEnd - 6, rainEnd], [0.16, 0.55, 0.55, 0], clamp);
    return 0.14;
  };
  return (
    <>
      <Sequence from={0} durationInFrames={rainEnd} name="rain">
        <Audio src={staticFile('sfx/pawn-anime/rain.wav')} loop volume={(f) => rainVol(f)} />
      </Sequence>
      {door && (
        <Sequence from={door.from + 16} durationInFrames={Math.max(1, (fin ? fin.from + fin.dur : total) - door.from - 16)} name="room">
          <Audio src={staticFile('sfx/repair-shop/room.wav')} loop volume={(f) => Math.min(1, f / 24) * 0.4} />
        </Sequence>
      )}
    </>
  );
};

// ---------------------------------------------------------------------------- Shot Schedule & Provider

/**
 * Tighter shot grammar ("one sentence / one beat = one picture") for Wado Ichimonji 2.5D:
 * uses word & line anchors from timing.json so every narrative beat has its own moving shot.
 */
const buildShots = (cue: ReturnType<typeof useCue>, total: number): Shot[] => {
  const safeWord = (w: string, lineIdx: number, fallback: number) => {
    try {
      return cue.word(w, lineIdx);
    } catch {
      return fallback;
    }
  };
  const L = (i: number) => (i === 0 ? 0 : cue.line(i) - 2);
  const A = (i: number, sec = 0) => cue.lineEnd(i) + Math.round(sec * FPS);

  const zoroThreatFrame = safeWord('Zoro', 11, L(11) + 28);
  const entries: [ShotKind, number][] = [
    ['descend', 0],
    ['doorOpen', A(0, 0.2)],
    ['ownerClosed', L(1)],
    ['slam', L(2) - 9],
    ['ownerLow', L(2) + 12],
    ['jackChallenge', L(3)],
    ['draw', A(3, 0.15)],
    ['wadoReveal', L(4)],
    ['fbForge', L(5)],
    ['fbDuel', L(6)],
    ['fbOath', L(8)],
    ['jackAsk', L(9)],
    ['ownerShock', L(10)],
    ['ownerWarn', L(11)],
    ['fbZoroThreat', zoroThreatFrame],
    ['jackBluff', L(12)],
    ['fbMarine', L(13)],
    ['ownerFurious', L(14)],
    ['jackWalkout', L(15)],
    ['ownerCounter', L(16)],
    ['jackTurn', L(17)],
    ['ownerFinalOffer', L(18)],
    ['jackDeal', L(19)],
    ['caseLock', A(19, 0.15)],
    ['jackLeave', L(20)],
    ['final', L(20) + 26],
  ];

  return entries.map(([kind, from], idx) => {
    const nextFrom = idx + 1 < entries.length ? entries[idx + 1][1] : total;
    return { kind, from: Math.max(0, from), dur: Math.max(1, nextFrom - from) };
  });
};

const Provider: React.FC<{ ep: Pawn25dEpisodeConfig; timing: Timing; total: number; children: React.ReactNode }> = ({
  ep,
  timing,
  total,
  children,
}) => {
  const cue = useCue();
  const { offset } = useVideo();

  const value = React.useMemo<Ctx>(() => {
    const shots = buildShots(cue, total);
    const bySpeaker: Record<string, { s: number; e: number }[]> = {};
    timing.words.forEach((w) => {
      const sp = timing.speakers?.[w.line];
      if (!sp) return;
      (bySpeaker[sp] ??= []).push({ s: w.start + offset, e: w.end + offset });
    });
    const speechEnergy = (speaker: string, fr: number) => {
      const t = fr / FPS;
      const ws = bySpeaker[speaker];
      if (!ws) return 0;
      const hit = ws.find((w) => t >= w.s - 0.02 && t <= w.e + 0.02);
      if (!hit) return 0;
      const edge = Math.min(1, (t - hit.s + 0.02) / 0.05, (hit.e + 0.02 - t) / 0.06);
      return Math.max(0, Math.min(1, edge));
    };
    return { ep, shots, word: cue.word, line: cue.line, lineEnd: cue.lineEnd, speechEnergy, total };
  }, [ep, timing, cue, offset, total]);

  return <EpCtx.Provider value={value}>{children}</EpCtx.Provider>;
};

const Master: React.FC = () => {
  const ctx = useEp();
  return (
    <AbsoluteFill style={{ background: '#000', ['--pa-sign' as string]: SIGN, ['--pa-type' as string]: TYPE }}>
      {ctx.shots.map((s, i) => {
        const C = KINDS[s.kind];
        return (
          <Sequence key={`${s.kind}-${i}`} from={s.from} durationInFrames={s.dur} name={s.kind}>
            <ShotRunner C={C} at={s.from} dur={s.dur} />
          </Sequence>
        );
      })}
      <PriceLayer />
      <Ambience />
    </AbsoluteFill>
  );
};

const ShotRunner: React.FC<{ C: React.FC<{ f: number; dur: number; at: number }>; at: number; dur: number }> = ({ C, at, dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <C f={f} dur={dur} at={at} />
    </AbsoluteFill>
  );
};

const Cover25d: React.FC<{ ep: Pawn25dEpisodeConfig; cover: string }> = ({ ep, cover }) => {
  const parts = cover.split(/(\*[^*]+\*)/g).filter(Boolean);
  const ask = ep.prices.ask ? `${ep.currency ?? '฿'}${fmt(ep.prices.ask.amount)}` : null;
  const deal = ep.prices.deal ? `${ep.currency ?? '฿'}${fmt(ep.prices.deal.amount)}` : null;
  return (
    <AbsoluteFill style={{ background: '#07060a' }}>
      <FullImg src="art/pawn-25d/env/shop-wall.png" scale={1.08} style={{ opacity: 0.55 }} />
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 44%, rgba(255,180,75,0.22), rgba(5,4,8,0.88) 76%)' }} />
      <Img
        src={staticFile('art/pawn-25d/chars/jack-bust-main.png')}
        style={{ position: 'absolute', left: -70, top: 360, height: 680, filter: 'drop-shadow(0 18px 34px #000)' }}
      />
      <Img
        src={staticFile('art/pawn-25d/chars/owner-bust-main.png')}
        style={{ position: 'absolute', right: -70, top: 360, height: 680, filter: 'drop-shadow(0 18px 34px #000)' }}
      />
      <Img
        src={staticFile('art/pawn-25d/items/wado-drawn.png')}
        style={{ position: 'absolute', left: '50%', top: 470, height: 740, transform: 'translateX(-50%) rotate(-38deg)', filter: 'drop-shadow(0 24px 36px #000)' }}
      />
      <div style={{ position: 'absolute', top: 112, left: 40, right: 40, textAlign: 'center', fontFamily: SIGN, fontWeight: 800, fontSize: 102, lineHeight: 0.96, color: '#fff', textShadow: '0 8px 24px #000' }}>
        {parts.map((p, i) =>
          p.startsWith('*') ? (
            <span key={i} style={{ color: '#f5c538' }}>
              {p.slice(1, -1)}
            </span>
          ) : (
            <span key={i}>{p}</span>
          ),
        )}
      </div>
      <div style={{ position: 'absolute', top: 1110, left: 48, right: 48, background: 'rgba(10,10,16,0.92)', border: `3px solid ${GOLD}`, borderRadius: 20, padding: '22px 28px', textAlign: 'center' }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 52, letterSpacing: 4, color: '#fff' }}>{ep.itemTitle}</div>
        {ep.itemSubtitle && <div style={{ fontFamily: TYPE, fontSize: 21, letterSpacing: 4, color: '#ffe28a', marginTop: 6 }}>{ep.itemSubtitle}</div>}
        {(ask || deal) && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 14 }}>
            {ask && <span style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 26, color: '#b8f2c4', border: `2px solid ${JADE}`, borderRadius: 10, padding: '6px 18px' }}>ASK: {ask}</span>}
            {deal && <span style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 26, color: '#ffe28a', border: `2px solid ${GOLD}`, borderRadius: 10, padding: '6px 18px' }}>SOLD: {deal}</span>}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const pawn25dEpisode = ({ config, timing, episode }: { config: unknown; timing: Timing; episode: unknown }) => {
  const ep = episode as Pawn25dEpisodeConfig;
  const cfg = config as VideoConfig;
  const offset = cfg.voiceDelay ?? 0.4;
  const tl = makeTimeline(timing);
  const lastEnd = offset + (timing.words.at(-1)?.end ?? timing.duration);
  const finalAt = offset + tl.lineStart(Math.max(0, tl.lineCount - 1)) + 26 / FPS;
  const endSec = Math.max(lastEnd + 2.4, finalAt + 3.0);
  const HOLD = Math.min(8, Math.max(2.0, endSec - lastEnd));
  const total = Math.round((lastEnd + HOLD) * FPS);

  const Main: React.FC = () => (
    <Provider ep={ep} timing={timing} total={total}>
      <Master />
    </Provider>
  );
  const End: React.FC = () => (
    <EpCtx.Provider value={{ ep, shots: [], word: () => 0, line: () => 0, lineEnd: () => 0, speechEnergy: () => 0, total }}>
      <EndCard />
    </EpCtx.Provider>
  );
  const scenes: SceneDef[] = [
    { line: 0, component: Main, panel: false },
    { outro: 3.4, gap: HOLD, component: End, panel: false },
  ];
  const def = defineVideo({ config: { ...cfg, cta: false }, timing, scenes });
  const Component: typeof def.component = (props) => {
    if (props.cover) return <Cover25d ep={ep} cover={props.cover} />;
    return <def.component {...props} />;
  };
  return { ...def, component: Component };
};
