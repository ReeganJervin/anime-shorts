import React, { useLayoutEffect, useMemo } from 'react';
import { loadFont as loadCinzel } from '@remotion/google-fonts/Cinzel';
import { loadFont as loadElite } from '@remotion/google-fonts/SpecialElite';
import { useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ThreeCanvas } from '@remotion/three';
import { ToneMappingMode } from 'postprocessing';
import { AbsoluteFill, Audio, Sequence, getInputProps, interpolate, random, staticFile, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { makeTimeline } from '../../engine/timeline';
import { Sfx, defineVideo, useCue, useVideo } from '../../kit';
import type { MusicHit, SceneDef, Timing, VideoConfig } from '../../kit';
import { EniesLobbyWorld } from './EniesLobbyWorld';
import { BerryTreasure3D, GlassDisplayCase3D, Kabuto3D, KabutoCradle3D } from './Kabuto';
import { Jack3D, Owner3D, PawnShopWorld } from './ShopAndCharacters';

const SIGN = `${loadCinzel('normal', { weights: ['600', '800'], subsets: ['latin'] }).fontFamily}, serif`;
const TYPE = `${loadElite('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily}, monospace`;
const FPS = 30;
const W = 1080;
const H = 1920;

const GOLD = '#e8c27a';
const JADE = '#7fc08f';
const BLOOD = '#ff4d5e';
const RIM = '#8cd8ff';

export type Price = { amount: number; who: string; word: string; line?: number };
export type Episode3D = {
  video: string;
  episode: number;
  itemTitle: string;
  itemSubtitle?: string;
  currency?: string;
  item: { pole?: string; fork?: string; band?: string; accent?: string };
  prices: Record<string, Price>;
  tagline?: [string, string];
  question?: string;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const easeInOut = (k: number) => {
  const x = clamp01(k);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOut = (k: number) => 1 - Math.pow(1 - clamp01(k), 3);
const prog = (t: number, a: number, b: number) => clamp01((t - a) / Math.max(0.001, b - a));
const mixV = (a: [number, number, number], b: [number, number, number], k: number): [number, number, number] => [
  lerp(a[0], b[0], k),
  lerp(a[1], b[1], k),
  lerp(a[2], b[2], k),
];

type ShotSpec = { pos: [number, number, number]; look: [number, number, number]; fov: number };

/**
 * Compute deterministic 3D camera trajectory & hero state at time t (seconds)
 * aligned cleanly to pawn-03-usopp-kabuto timing.json line anchors.
 */
function evaluateTimeline(t: number, lineStart: (i: number) => number, lineEnd: (i: number) => number) {
  const s = (i: number) => lineStart(i) / FPS;
  const e = (i: number) => lineEnd(i) / FPS;

  const tL0 = s(0);
  const tL1 = s(1);
  const tL2 = s(2);
  const tL3 = s(3);
  const tL4 = s(4);
  const tL5 = s(5);
  const tL6 = s(6);
  const tFb0 = s(7);
  const tFbEnd = e(8) + 0.55;
  const tL9 = s(9);
  const tL10 = s(10);
  const tL11 = s(11);
  const tL12 = s(12);
  const tL13 = s(13);
  const tL14 = s(14);
  const tL15 = s(15);
  const tLock = e(15) + 0.2;
  const tL16 = s(16);
  const tL17 = s(17);
  const tLeave = e(17) + 0.15;
  const tFinal = e(17) + 2.35;

  // Enies Lobby diorama window ("World Inside Kabuto")
  const inFlashback = t >= tFb0 && t < tFbEnd;
  const fbProg = inFlashback ? prog(t, tFb0, tFbEnd) : 0;

  // Kabuto rests horizontally-angled atop its carved mahogany cradle on the felt -> glides rapidly into glass case on right
  const moveToCase = t >= tLock ? easeInOut(prog(t, tLock, tLock + 0.55)) : 0;
  const caseLocked = t >= tLock + 0.45 ? easeInOut(prog(t, tLock + 0.45, tLock + 0.9)) : 0;

  const dropK = easeOut(prog(t, tL0 + 0.45, tL0 + 1.25));
  const slamBounce = t >= tL0 + 1.2 && t < tL0 + 1.65 ? Math.sin(((t - (tL0 + 1.2)) / 0.45) * Math.PI) * 0.08 : 0;

  const kabutoPos: [number, number, number] = [
    lerp(-0.22, 1.38, moveToCase),
    lerp(1.62, 1.24 + slamBounce, dropK) + moveToCase * 0.04,
    lerp(0.1, -0.1, moveToCase),
  ];
  const kabutoYaw = lerp(-1.42, -1.52, moveToCase);
  const kabutoTiltX = lerp(-0.85, -1.32, dropK);
  const kabutoScale = lerp(0.56, 0.36, moveToCase);
  const kabutoAura =
    t >= tL3 && t < tL6 ? 0.85 : t >= tL6 && t < tFb0 ? 0.85 + prog(t, tL6, tFb0) * 1.6 : t >= tL15 && t < tLock ? 1.1 : 0.25;
  const kabutoPull = t >= tL5 && t < tFb0 ? Math.sin(prog(t, tL5, tFb0) * Math.PI) * 0.55 : 0;

  // Berry coin piles appear as lowball (Line 2) -> counter 50M (Line 11) -> 75M Deal (Line 15)
  const showCoins = t >= tL2 - 0.1 ? easeOut(prog(t, tL2 - 0.1, tL2 + 0.35)) : 0;
  const dealBoost = t >= tL15 ? easeOut(prog(t, tL15, tL15 + 0.5)) : 0;
  const coinScale = showCoins * (0.48 + dealBoost * 0.52);

  // Jack stands cleanly left-rear behind counter facing Owner & camera -> exits out doorway at tLeave
  const jackExitK = t >= tLeave ? easeInOut(prog(t, tLeave, tLeave + 1.8)) : 0;
  const jackPos: [number, number, number] = [
    lerp(-0.74, 2.35, jackExitK),
    lerp(0.08, 0.0, jackExitK),
    lerp(-0.74, -2.55, jackExitK),
  ];
  const jackRotY = lerp(0.36, 2.75, jackExitK);
  const doorOpen = t < tL0 + 1.6 ? 1 - easeInOut(prog(t, tL0 + 0.4, tL0 + 1.6)) : t >= tL16 ? easeInOut(prog(t, tL16, tLeave + 0.5)) * (1 - easeInOut(prog(t, tFinal - 0.4, tFinal + 0.2))) : 0;

  // Camera Choreography (framed for 9:16 vertical clarity between top captions & bottom price tags)
  let cam: ShotSpec;
  if (t < tL1) {
    // Shot 1 (Line 0): Open near swinging Pawn Sign & rain window -> sweep onto Jack & Kabuto landing on counter
    const k = easeInOut(prog(t, 0, tL1));
    cam = {
      pos: mixV([-1.35, 2.05, 3.45], [-0.08, 1.78, 2.35], k),
      look: mixV([-0.9, 1.8, -0.3], [-0.15, 1.42, -0.35], k),
      fov: lerp(50, 46, k),
    };
  } else if (t < tL2) {
    // Shot 2 (Line 1): Owner low scoff looking down at slingshot
    const k = prog(t, tL1, tL2);
    cam = {
      pos: mixV([0.1, 1.62, 1.38], [0.22, 1.66, 1.08], k),
      look: [0.65, 1.56, -0.82],
      fov: 42,
    };
  } else if (t < tL3) {
    // Shot 3 (Line 2): Lowball coins on counter beside Kabuto
    const k = prog(t, tL2, tL3);
    cam = {
      pos: mixV([0.38, 1.75, 1.38], [-0.1, 1.66, 1.28], k),
      look: [0.05, 1.15, 0.22],
      fov: 44,
    };
  } else if (t < tL4) {
    // Shot 4 (Line 3): Hero Kabuto close-up orbit + title sweep
    const k = easeInOut(prog(t, tL3, tL4));
    const ang = lerp(-0.55, 0.55, k);
    cam = {
      pos: [0.15 + Math.sin(ang) * 1.45, 1.72 + Math.sin(k * Math.PI) * 0.14, 0.08 + Math.cos(ang) * 1.45],
      look: [0.15, 1.24, 0.06],
      fov: lerp(46, 40, k),
    };
  } else if (t < tL5) {
    // Shot 5 (Line 4): Owner curious lean-in
    const k = prog(t, tL4, tL5);
    cam = {
      pos: mixV([0.15, 1.6, 1.1], [0.28, 1.62, 0.92], k),
      look: [0.65, 1.58, -0.82],
      fov: 40,
    };
  } else if (t < tL6) {
    // Shot 6 (Line 5): Jack proud close-up ("Usopp! Sogeking... God Usopp!")
    const k = prog(t, tL5, tL6);
    cam = {
      pos: mixV([-0.05, 1.68, 1.18], [-0.32, 1.66, 0.92], k),
      look: [-0.72, 1.6, -0.74],
      fov: lerp(44, 40, k),
    };
  } else if (t < tFb0) {
    // Shot 7 (Line 6): Owner wide-eyed spectacles -> dive straight into Kabuto's glowing prongs!
    const k = easeInOut(prog(t, tL6, tFb0));
    cam = {
      pos: mixV([0.35, 1.62, 0.92], [0.18, 1.38, 0.72], k),
      look: mixV([0.65, 1.58, -0.82], [0.22, 1.24, 0.05], k),
      fov: lerp(42, 34, k),
    };
  } else if (inFlashback) {
    // Shot 8 (Lines 7-8): WORLD INSIDE KABUTO — Enies Lobby fly-through!
    const cx = 0;
    const cy = -45;
    const cz = -80;
    const shotP = Math.max(0, Math.min(1, (fbProg - 0.3) / 0.54));
    const birdZ = 9 - shotP * 31;
    const birdY = 8.4 + Math.sin(shotP * Math.PI) * 1.6;
    if (fbProg < 0.34) {
      // Wide heroic side-3/4 sweep around Sogeking perched atop Tower of Law aiming drawn Kabuto
      const k = easeInOut(fbProg / 0.34);
      cam = {
        pos: [cx + lerp(-4.2, 3.6, k), cy + lerp(10.2, 9.6, k), cz + lerp(15.6, 13.8, k)],
        look: [cx + 0.15, cy + 8.0, cz + 9.4],
        fov: lerp(50, 46, k),
      };
    } else if (fbProg < 0.82) {
      // Track blazing Fire Bird Star centered in frame streaking toward World Government Flag!
      const k = (fbProg - 0.34) / 0.48;
      cam = {
        pos: [cx + lerp(2.0, 2.4, k), cy + birdY + 0.9, cz + birdZ + 5.2],
        look: [cx + 0.4, cy + birdY + 0.6, cz + birdZ - 3.5],
        fov: 50,
      };
    } else {
      // Blaze over World Government Flag explosion before snapping back to shop
      const k = easeInOut((fbProg - 0.82) / 0.18);
      cam = {
        pos: [cx + lerp(2.4, -1.2, k), cy + lerp(11.0, 13.5, k), cz + lerp(-15.5, -13.0, k)],
        look: [cx + 1.0, cy + 12.6, cz - 22.0],
        fov: lerp(50, 56, k),
      };
    }
  } else if (t < tL10) {
    // Shot 9 (Line 9): Owner impressed back in shop
    const k = prog(t, tL9, tL10);
    cam = {
      pos: mixV([0.1, 1.64, 1.25], [0.25, 1.6, 0.98], k),
      look: [0.65, 1.58, -0.82],
      fov: 42,
    };
  } else if (t < tL11) {
    // Shot 10 (Line 10): Jack asks 100M
    const k = prog(t, tL10, tL11);
    cam = {
      pos: mixV([-0.15, 1.66, 1.22], [-0.36, 1.64, 0.94], k),
      look: [-0.72, 1.6, -0.74],
      fov: 42,
    };
  } else if (t < tL12) {
    // Shot 11 (Line 11): Clean Two-Shot showing BOTH Jack & Owner behind counter + Kabuto & Berries!
    const k = prog(t, tL11, tL12);
    cam = {
      pos: mixV([-0.04, 1.72, 2.55], [-0.04, 1.68, 2.4], k),
      look: [-0.04, 1.45, -0.55],
      fov: 48,
    };
  } else if (t < tL13) {
    cam = { pos: [-0.25, 1.64, 1.02], look: [-0.72, 1.6, -0.74], fov: 42 };
  } else if (t < tL14) {
    cam = { pos: [0.2, 1.62, 1.02], look: [0.65, 1.58, -0.82], fov: 42 };
  } else if (t < tL15) {
    cam = { pos: [-0.04, 1.68, 2.3], look: [-0.04, 1.46, -0.55], fov: 46 };
  } else if (t < tLock) {
    const k = easeOut(prog(t, tL15, tLock));
    cam = {
      pos: mixV([-0.04, 1.68, 2.25], [0.22, 1.64, 1.15], k),
      look: mixV([-0.04, 1.46, -0.55], [0.65, 1.56, -0.82], k),
      fov: lerp(46, 42, k),
    };
  } else if (t < tL16) {
    // Shot 16 (Case Lock): Macro push onto Kabuto sliding inside velvet glass display case!
    const k = easeInOut(prog(t, tLock, tL16));
    cam = {
      pos: mixV([1.25, 1.85, 2.05], [1.4, 1.65, 1.78], k),
      look: [1.4, 1.24, -0.1],
      fov: 46,
    };
  } else if (t < tL17) {
    // Shot 17 (Line 16): Medium Two-Shot showing Jack & locked glass case before exit
    const k = prog(t, tL16, tL17);
    cam = {
      pos: mixV([0.1, 1.7, 2.25], [0.22, 1.68, 2.4], k),
      look: [0.08, 1.46, -0.5],
      fov: 46,
    };
  } else if (t < tFinal) {
    // Shot 18 (Line 17 + Jack exiting + locked case focus)
    const k = prog(t, tL17, tFinal);
    cam = {
      pos: mixV([0.22, 1.68, 1.8], [1.22, 1.62, 1.52], easeInOut(k)),
      look: mixV([0.65, 1.56, -0.82], [1.42, 1.32, -0.1], easeInOut(k)),
      fov: lerp(44, 46, k),
    };
  } else {
    const k = easeInOut(prog(t, tFinal, tFinal + 3.2));
    cam = {
      pos: mixV([1.22, 1.62, 1.52], [-0.45, 2.15, 3.65], k),
      look: mixV([1.42, 1.32, -0.1], [-0.35, 1.85, 0.1], k),
      fov: lerp(46, 52, k),
    };
  }

  return {
    cam,
    inFlashback,
    fbProg,
    kabutoPos,
    kabutoYaw,
    kabutoTiltX,
    kabutoScale,
    kabutoAura,
    kabutoPull,
    caseLocked,
    moveToCase,
    coinScale,
    jackPos,
    jackRotY,
    doorOpen,
    lightning: t < tL0 + 1.2 ? Math.exp(-Math.pow((t - 0.8) * 5, 2)) * 0.9 : 0,
    portalFlash: Math.exp(-Math.pow((t - tFb0) * 8, 2)) + Math.exp(-Math.pow((t - tFbEnd) * 7, 2)),
  };
}

const CameraRig3D: React.FC<{ cam: ShotSpec; shake?: number; t: number }> = ({ cam, shake = 0, t }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const sx = shake ? Math.sin(t * 53) * 0.04 * shake : 0;
    const sy = shake ? Math.cos(t * 47) * 0.04 * shake : 0;
    camera.position.set(cam.pos[0] + sx, cam.pos[1] + sy, cam.pos[2]);
    camera.lookAt(cam.look[0], cam.look[1], cam.look[2]);
    camera.fov = cam.fov;
    camera.near = 0.05;
    camera.far = 250;
    camera.updateProjectionMatrix();
  });
  return null;
};

const Post3D: React.FC<{ bloom: number }> = ({ bloom }) => (
  <EffectComposer multisampling={0}>
    <Bloom mipmapBlur intensity={bloom} luminanceThreshold={0.98} luminanceSmoothing={0.25} radius={0.62} />
    <Vignette offset={0.25} darkness={0.72} />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
  </EffectComposer>
);

const PawnWorldScene: React.FC<{
  ep: Episode3D;
  t: number;
  lineStart: (i: number) => number;
  lineEnd: (i: number) => number;
  jackTalk: number;
  ownerTalk: number;
  post?: boolean;
}> = ({ ep, t, lineStart, lineEnd, jackTalk, ownerTalk, post = true }) => {
  const st = evaluateTimeline(t, lineStart, lineEnd);
  const impactShake = st.inFlashback && st.fbProg > 0.7 ? Math.exp(-Math.pow((st.fbProg - 0.74) * 16, 2)) * 1.4 : 0;
  const bloom = 0.68 + st.portalFlash * 0.8 + (st.inFlashback ? 0.25 : 0);

  return (
    <>
      <CameraRig3D cam={st.cam} shake={impactShake} t={t} />
      <color attach="background" args={[st.inFlashback ? '#090d1a' : '#0b080a']} />
      <fog attach="fog" args={[st.inFlashback ? '#0b1122' : '#120d0e', 10, st.inFlashback ? 72 : 24]} />

      {/* Warm interior lights */}
      <hemisphereLight args={['#ffd7a3', '#1c1824', 0.65]} />
      <directionalLight position={[2.2, 4.5, 3.2]} intensity={1.1} color="#ffdba8" castShadow shadow-mapSize={[512, 512]} shadow-bias={-0.0005}>
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 0.5, 16]} />
      </directionalLight>
      {/* Cool rainy rim light from shop window side */}
      <directionalLight position={[-3.5, 3.0, -2.5]} intensity={0.75} color="#6898e0" />
      {/* Warm key & face rim lights so both Owner & hooded Jack pop cleanly */}
      <pointLight position={[0.05, 2.1, 1.4]} color="#ffe6bf" intensity={4.5} distance={9} />
      <pointLight position={[-0.72, 1.72, 0.3]} color="#b4ffe0" intensity={2.2} distance={5} />

      <PawnShopWorld t={t} doorOpen={st.doorOpen} lightning={st.lightning} />

      {st.moveToCase < 0.85 && <KabutoCradle3D position={[-0.08, 1.065, 0.08]} rotationY={-0.08} />}

      <group position={st.kabutoPos} rotation={[0, st.kabutoYaw, 0]}>
        <group rotation={[st.kabutoTiltX, 0, 0]}>
          <Kabuto3D
            scale={st.kabutoScale}
            pull={st.kabutoPull}
            aura={st.kabutoAura}
            poleColor={ep.item.pole}
            forkColor={ep.item.fork}
            bandColor={ep.item.band}
            accentColor={ep.item.accent}
          />
        </group>
      </group>

      <GlassDisplayCase3D position={[1.45, 1.06, -0.1]} locked={st.caseLocked} />

      {st.coinScale > 0.01 && <BerryTreasure3D position={[0.25, 1.065, 0.32]} scale={st.coinScale} />}

      <Owner3D position={[0.62, 0, -0.82]} rotationY={-0.28} t={t} talk={ownerTalk} armRaise={ownerTalk > 0.1 ? 0.35 : 0} />
      <Jack3D position={st.jackPos} rotationY={st.jackRotY} t={t} talk={jackTalk} glint={0.95} armExtend={jackTalk > 0.1 ? 0.55 : 0.15} />

      {/* World Inside Kabuto — only mounted during Enies Lobby fly-through so shop frames skip offscreen lights/ocean */}
      {st.inFlashback && <EniesLobbyWorld progress={st.fbProg} t={t} />}

      {post && <Post3D bloom={bloom} />}
    </>
  );
};

// ---------------------------------------------------------------------------- 2D Anime Overlays (Price Tags, Title Banner, End Card, Cover)

const fmt = (n: number) => n.toLocaleString('en-US');
const PRICE_LINE: Record<string, number> = { ask: 0, lowball: 2, counter: 11, final_offer: 12, last_offer: 13, deal: 15 };

const ItemBannerOverlay: React.FC<{ ep: Episode3D; word: (w: string, line: number) => number }> = ({ ep, word }) => {
  const f = useCurrentFrame();
  let at = 450;
  try {
    at = word('Kabuto', 3);
  } catch {
    at = 450;
  }
  const out = at + 72;
  if (f < at || f > out) return null;
  const k = interpolate(f, [at, at + 8, out - 10, out], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sc = 1.15 - 0.15 * easeOut((f - at) / 10);
  const sweep = interpolate(f, [at, at + 24], [-25, 125], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 1220, width: '100%', textAlign: 'center', opacity: k, pointerEvents: 'none' }}>
      <div style={{ display: 'inline-block', position: 'relative', padding: '12px 44px', background: 'rgba(6, 10, 18, 0.8)', border: `2px solid ${RIM}88`, borderRadius: 14, transform: `scale(${sc})` }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 88, letterSpacing: 10, color: '#ffffff', textShadow: `0 0 24px ${RIM}, 0 6px 18px #000` }}>{ep.itemTitle}</div>
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(100deg, transparent ${sweep - 12}%, rgba(255,255,255,0.65) ${sweep}%, transparent ${sweep + 12}%)`, mixBlendMode: 'overlay' }} />
        {ep.itemSubtitle && <div style={{ fontFamily: TYPE, fontSize: 28, letterSpacing: 6, color: '#cfeaff', marginTop: 6 }}>{ep.itemSubtitle}</div>}
      </div>
    </div>
  );
};

const EniesTagOverlay: React.FC<{ lineStart: (i: number) => number; lineEnd: (i: number) => number }> = ({ lineStart, lineEnd }) => {
  const f = useCurrentFrame();
  const s = lineStart(7);
  const e = lineEnd(8) + 12;
  if (f < s || f > e) return null;
  const op = interpolate(f, [s, s + 12, e - 12, e], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 1350, width: '100%', textAlign: 'center', opacity: op, pointerEvents: 'none' }}>
      <div style={{ display: 'inline-block', padding: '10px 34px', background: 'rgba(10, 14, 24, 0.84)', border: '2px solid #ff8c3a', borderRadius: 999 }}>
        <span style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 32, letterSpacing: 6, color: '#ffd99e', textShadow: '0 0 18px rgba(255,120,40,0.8)' }}>
          ENIES LOBBY • SOGEKING
        </span>
      </div>
    </div>
  );
};

const PriceOverlay3D: React.FC<{ ep: Episode3D; word: (w: string, l: number) => number; lineEnd: (l: number) => number }> = ({ ep, word, lineEnd }) => {
  const f = useCurrentFrame();
  const hits = Object.entries(ep.prices)
    .map(([k, p]) => {
      let at = Infinity;
      const line = p?.line ?? PRICE_LINE[k];
      try {
        if (p && line !== undefined) at = word(p.word, line);
      } catch {
        at = Infinity;
      }
      return { k, p, at };
    })
    .filter((h) => h.at < Infinity)
    .sort((a, b) => a.at - b.at);

  const lockAt = lineEnd(15) + 6;
  const idx = hits.reduce((acc, h, i) => (f >= h.at ? i : acc), -1);
  if (idx < 0) return null;
  const cur = hits[idx];
  const nextAt = idx + 1 < hits.length ? hits[idx + 1].at : Infinity;
  const sold = cur.k === 'deal';
  const end = Math.min(cur.at + (sold ? 66 : 60), nextAt, lockAt);
  if (f > end) return null;

  const fadeOut = interpolate(f, [end - 8, end], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const d = f - cur.at;
  const pop = interpolate(d, [0, 4, 12], [1.35, 0.96, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const isJack = cur.p.who.startsWith('JACK');
  const accent = sold ? BLOOD : isJack ? JADE : GOLD;

  return (
    <AbsoluteFill style={{ zIndex: 8, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: 1320, width: '100%', display: 'flex', justifyContent: 'center', opacity: fadeOut }}>
        <div
          style={{
            transform: `scale(${pop}) rotate(${d < 6 ? (random(`p3d${d}`) - 0.5) * 3 : 0}deg)`,
            padding: '16px 46px 22px',
            textAlign: 'center',
            background: 'linear-gradient(180deg, rgba(18,12,10,0.92), rgba(8,6,5,0.96))',
            border: `3px solid ${accent}`,
            borderRadius: 14,
            boxShadow: `0 0 42px ${accent}66, 0 18px 40px rgba(0,0,0,0.75)`,
          }}
        >
          <div style={{ fontFamily: TYPE, fontSize: 30, letterSpacing: 8, color: accent }}>{cur.p.who}</div>
          <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 82, color: '#f6e7c8', letterSpacing: 2, textShadow: `0 0 24px ${accent}88` }}>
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
            }}
          >
            SOLD
          </div>
        )}
      </div>
      <Sequence from={cur.at} durationInFrames={40} layout="none">
        <Sfx at={0} src={sold ? 'repair-shop/thump' : 'repair-shop/click'} volume={sold ? 0.9 : 0.6} />
        {sold && <Sfx at={2} src="boom" volume={0.35} />}
      </Sequence>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------- 3D Master Scene & Cover Poster

const Master3D: React.FC<{ ep: Episode3D; timing: Timing; total: number }> = ({ ep, timing, total }) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const { offset } = useVideo();
  const t = f / FPS;

  const isTalking = (who: string) => {
    const w = timing.words.find((x) => {
      const sp = timing.speakers?.[x.line];
      return sp === who && t >= x.start + offset - 0.02 && t <= x.end + offset + 0.02;
    });
    return w ? 0.8 : 0;
  };
  const jackTalk = isTalking('Jack');
  const ownerTalk = isTalking('Owner');

  const fbStart = cue.line(7);
  const fbEnd = cue.lineEnd(8) + 16;
  const lockAt = cue.lineEnd(15) + 8;
  const leaveAt = cue.lineEnd(17) + 4;
  const finAt = cue.lineEnd(17) + 70;
  const rainEnd = Math.max(1, leaveAt + 50);

  const st = evaluateTimeline(t, cue.line, cue.lineEnd);
  const [tagA, tagB] = ep.tagline ?? ['EVERY LEGEND', 'HAS A PRICE'];
  const endFade = f >= finAt ? clamp01((f - finAt) / 22) : 0;

  return (
    <AbsoluteFill style={{ background: '#05060c' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 720, height: 1280, transform: 'scale(1.5)', transformOrigin: 'top left' }}>
        <ThreeCanvas
          width={720}
          height={1280}
          shadows
          gl={{ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
          camera={{ fov: 48, near: 0.05, far: 250, position: [0, 1.8, 3.2] }}
        >
          <PawnWorldScene ep={ep} t={t} lineStart={cue.line} lineEnd={cue.lineEnd} jackTalk={jackTalk} ownerTalk={ownerTalk} post={!getInputProps().nopost} />
        </ThreeCanvas>
      </div>

      {/* Portal golden flash & Enies Lobby transition sting */}
      {st.portalFlash > 0.02 && <AbsoluteFill style={{ background: '#ffcf78', opacity: Math.min(0.85, st.portalFlash * 0.75), pointerEvents: 'none' }} />}

      <ItemBannerOverlay ep={ep} word={cue.word} />
      <EniesTagOverlay lineStart={cue.line} lineEnd={cue.lineEnd} />
      <PriceOverlay3D ep={ep} word={cue.word} lineEnd={cue.lineEnd} />

      {/* Final Tagline Overlay synced with camera pull-back */}
      {endFade > 0.01 && (
        <div style={{ position: 'absolute', top: 1360, width: '100%', textAlign: 'center', opacity: endFade, pointerEvents: 'none' }}>
          <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 58, letterSpacing: 7, color: '#f3dfb8', textShadow: '0 0 30px rgba(255,160,70,0.6), 0 4px 16px #000' }}>{tagA}</div>
          <div style={{ fontFamily: TYPE, fontSize: 32, letterSpacing: 8, color: '#e7c995', marginTop: 12, textShadow: '0 2px 10px #000' }}>{tagB}</div>
        </div>
      )}

      {/* Ambient shop audio, rain outside, door bell, Kabuto slam, Enies Lobby shot, case latch */}
      <Sequence from={0} durationInFrames={Math.min(total, rainEnd)} name="rain">
        <Audio src={staticFile('sfx/pawn-anime/rain.wav')} loop volume={(fr) => (fr < 50 ? 0.35 : fr >= leaveAt ? 0.45 : 0.12)} />
      </Sequence>
      <Sequence from={12} durationInFrames={Math.max(1, total - 12)} name="room">
        <Audio src={staticFile('sfx/repair-shop/room.wav')} loop volume={0.3} />
      </Sequence>
      <Sfx at={10} src="repair-shop/bell" volume={0.48} />
      <Sfx at={40} src="repair-shop/thump" volume={0.75} />
      <Sfx at={fbStart} src="whoosh" volume={0.7} />
      <Sfx at={Math.round((fbStart + fbEnd) * 0.55)} src="boom" volume={0.55} />
      <Sfx at={lockAt + 12} src="repair-shop/click" volume={0.75} />
      <Sfx at={leaveAt + 12} src="repair-shop/bell" volume={0.42} />
    </AbsoluteFill>
  );
};

const EndCard3D: React.FC<{ ep: Episode3D }> = ({ ep }) => {
  const f = useCurrentFrame();
  const k = clamp01(f / 18);
  const [big, small] = ep.tagline ?? ['EVERY LEGEND', 'HAS A PRICE'];
  return (
    <AbsoluteFill style={{ background: '#08060a', alignItems: 'center', justifyContent: 'center', padding: '0 64px', textAlign: 'center' }}>
      <div style={{ opacity: k, transform: `scale(${0.92 + k * 0.08})` }}>
        <div
          style={{
            width: 300,
            height: 400,
            margin: '0 auto 54px',
            borderRadius: 16,
            background: '#3a2219',
            border: '8px solid #d6ad55',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 60px rgba(214,173,85,0.28)',
          }}
        >
          <div style={{ fontSize: 220, fontWeight: 700, color: '#f0d38a', fontFamily: "'Yu Mincho', 'MS Mincho', serif", lineHeight: 1 }}>質</div>
          <div style={{ fontSize: 34, color: '#f0d38a', letterSpacing: 10, fontFamily: TYPE, marginTop: 14 }}>PAWN</div>
        </div>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 58, letterSpacing: 6, color: '#f3dfb8', textShadow: '0 0 28px rgba(255,160,70,0.55)' }}>
          THE ANIME PAWN SHOP 3D
        </div>
        <div style={{ fontFamily: TYPE, fontSize: 32, letterSpacing: 8, color: '#e7c995', marginTop: 18 }}>
          {big} {small}
        </div>
        <div style={{ fontFamily: SIGN, fontWeight: 600, fontSize: 40, letterSpacing: 4, color: '#ffffff', marginTop: 56, opacity: clamp01((f - 18) / 16) }}>
          {ep.question ?? 'WHICH LEGEND WALKS IN NEXT?'}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const PawnCover3D: React.FC<{ ep: Episode3D; timing: Timing; cover: string }> = ({ ep, timing, cover }) => {
  const tl = useMemo(() => makeTimeline(timing), [timing]);
  const parts = cover.split(/(\*[^*]+\*)/g).filter(Boolean);
  const ask = ep.prices.ask ? `${ep.currency ?? '฿'}${fmt(ep.prices.ask.amount)}` : null;
  const deal = ep.prices.deal ? `${ep.currency ?? '฿'}${fmt(ep.prices.deal.amount)}` : null;
  return (
    <AbsoluteFill style={{ background: '#09070b' }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <PawnWorldScene
          ep={ep}
          t={tl.lineStart(11) + 0.8}
          lineStart={(i) => Math.round(tl.lineStart(i) * FPS)}
          lineEnd={(i) => Math.round(tl.lineEnd(i) * FPS)}
          jackTalk={0}
          ownerTalk={0}
          post={false}
        />
      </ThreeCanvas>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(6,5,10,0.76) 0%, rgba(6,5,10,0.12) 28%, rgba(6,5,10,0.12) 60%, rgba(6,5,10,0.88) 88%)',
        }}
      />
      <div style={{ position: 'absolute', top: 100, left: 48, right: 48, textAlign: 'center' }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 74, lineHeight: 1.05, color: '#fff', textShadow: '0 6px 24px #000' }}>
          {parts.map((p, i) =>
            p.startsWith('*') && p.endsWith('*') ? (
              <span key={i} style={{ color: '#f5c538' }}>
                {p.slice(1, -1)}
              </span>
            ) : (
              <span key={i}>{p}</span>
            ),
          )}
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1275, left: 60, right: 60, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', padding: '18px 34px', background: 'rgba(11,12,18,0.92)', border: '3px solid #f5c538', borderRadius: 20 }}>
          <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 50, color: '#fff', letterSpacing: 4 }}>{ep.itemTitle} • 3D EDITION</div>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 12 }}>
            {ask && <span style={{ fontFamily: SIGN, fontWeight: 700, fontSize: 24, color: JADE }}>ASK: {ask}</span>}
            {deal && <span style={{ fontFamily: SIGN, fontWeight: 700, fontSize: 24, color: '#ffe28a' }}>SOLD: {deal}</span>}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const pawnKabuto3D = ({ config, timing, episode }: { config: unknown; timing: Timing; episode: unknown }) => {
  const ep = episode as Episode3D;
  const cfg = config as VideoConfig;
  const offset = cfg.voiceDelay ?? 0.4;
  const lastEnd = offset + (timing.words.at(-1)?.end ?? timing.duration);
  const HOLD = 6.2;
  const total = Math.round((lastEnd + HOLD) * FPS);

  const musicHits: MusicHit[] = [];
  const ws = timing.words.filter((w) => w.line === 8);
  const keyW = ws.find((w) => w.key) ?? ws.at(-1);
  if (keyW) musicHits.push({ word: keyW.text.replace(/[^a-zA-Z0-9'-]/g, ''), line: 8, boost: 1.5 });

  const Main: React.FC = () => <Master3D ep={ep} timing={timing} total={total} />;
  const End: React.FC = () => <EndCard3D ep={ep} />;
  const scenes: SceneDef[] = [
    { line: 0, component: Main, panel: false },
    { outro: 3.4, gap: HOLD, component: End, panel: false },
  ];
  const def = defineVideo({ config: { ...cfg, cta: false }, timing, scenes, musicHits });
  const Component: typeof def.component = (props) => {
    if (props.cover) return <PawnCover3D ep={ep} timing={timing} cover={props.cover} />;
    return <def.component {...props} />;
  };
  return { ...def, component: Component };
};
