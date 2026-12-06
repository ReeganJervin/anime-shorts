import React, { useLayoutEffect, useMemo } from 'react';
import { loadFont as loadZenMaru } from '@remotion/google-fonts/ZenMaruGothic';
import { loadFont as loadKaushan } from '@remotion/google-fonts/KaushanScript';
import { useThree } from '@react-three/fiber';
import { Bloom, DepthOfField, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ThreeCanvas } from '@remotion/three';
import { ToneMappingMode } from 'postprocessing';
import { AbsoluteFill, Audio, getInputProps, interpolate, staticFile, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { Sfx } from '../../kit';
import { MOUND_TOP, RestaurantEnvironment, SetDressing, SteamedPotato } from './Food';
import type { FoodState } from './Food';
import { Steam } from './Steam';

// ============================================================================
// ANIME KITCHEN, TEST SHOT 01: Steamed Potato with Butter (jaga-butter)
// 10 s hero shot, 100% code (Three.js + Remotion). No voice, ASMR sound only.
// ============================================================================

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION_FRAMES = 300;

const ROUND = `${loadZenMaru('normal', { weights: ['500', '700', '900'], subsets: ['latin'] }).fontFamily}, sans-serif`;
const SCRIPT = `${loadKaushan('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily}, cursive`;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (k: number) => {
  const x = clamp01(k);
  return x * x * (3 - 2 * x);
};
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

// ---- timeline (seconds) ----
const T_DROP = 2.2;
const T_LAND = 2.72;
const T_SPRINKLE = 6.3;
const T_TITLE = 8.0;

type Key = { t: number; pos: [number, number, number]; look: [number, number, number]; fov: number };
const KEYS: Key[] = [
  { t: 0.0, pos: [1.6, 2.35, 3.6], look: [0, 0.42, 0], fov: 28 },
  { t: 2.2, pos: [1.3, 2.0, 3.0], look: [0, 0.48, 0], fov: 27 },
  { t: 4.6, pos: [0.8, 1.55, 2.25], look: [0.0, 0.56, 0], fov: 24 },
  { t: 7.2, pos: [-0.7, 1.45, 2.25], look: [0, 0.55, 0], fov: 24 },
  { t: 10.0, pos: [-1.4, 2.1, 3.6], look: [0, 0.45, 0], fov: 28 },
];

type Pose = { pos: [number, number, number]; look: [number, number, number]; fov: number };

function useRig() {
  return useMemo(() => {
    const pc = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.pos)), false, 'centripetal');
    const lc = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.look)), false, 'centripetal');
    return (t: number): Pose => {
      let i = 0;
      while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
      const a = KEYS[i];
      const b = KEYS[i + 1];
      const local = clamp01((t - a.t) / (b.t - a.t));
      // gentle ease, never fully stops: always a slow drift like a slider shot
      const e = local * 0.35 + smooth(local) * 0.65;
      const u = (i + e) / (KEYS.length - 1);
      const p = pc.getPoint(u);
      const l = lc.getPoint(u);
      return { pos: [p.x, p.y, p.z], look: [l.x, l.y, l.z], fov: a.fov + (b.fov - a.fov) * e };
    };
  }, []);
}

function foodAt(t: number): FoodState {
  let butterDrop = 3;
  if (t >= T_DROP && t < T_LAND) {
    const k = (t - T_DROP) / (T_LAND - T_DROP);
    butterDrop = 0.95 * (1 - k * k);
  } else if (t >= T_LAND) butterDrop = 0;
  const squash = t >= T_LAND && t < T_LAND + 0.3 ? Math.sin(((t - T_LAND) / 0.3) * Math.PI) * Math.exp(-(t - T_LAND) * 4) : 0;
  return {
    t,
    butterDrop,
    squash,
    melt: smooth(seg(t, 2.95, 8.6)) * 0.72,
    drips: [smooth(seg(t, 4.4, 8.8)), smooth(seg(t, 5.2, 9.6)) * 0.85, smooth(seg(t, 6.0, 9.9)) * 0.7, smooth(seg(t, 4.9, 8.2)) * 0.55],
    sprinkleT: t - T_SPRINKLE,
  };
}

const CameraRig: React.FC<{ pose: Pose }> = ({ pose }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pose.pos);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = pose.fov;
      camera.near = 0.05;
      camera.far = 40;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(...pose.look);
  }, [camera, pose]);
  return null;
};

const Stage: React.FC<{ t: number; pose: Pose; post: boolean }> = ({ t, pose, post }) => {
  const food = foodAt(t);
  const puff = t > T_LAND ? Math.exp(-(t - T_LAND) * 1.6) * 0.8 : 0;
  const focus = useMemo(() => new THREE.Vector3(MOUND_TOP[0], MOUND_TOP[1] - 0.04, MOUND_TOP[2]), []);
  return (
    <>
      <color attach="background" args={['#170c06']} />
      <fog attach="fog" args={['#0e0704', 3.6, 9]} />
      <CameraRig pose={pose} />
      <RestaurantEnvironment />

      <hemisphereLight args={['#ffe2bb', '#3a2010', 0.15]} />
      {/* key: warm pooled spot from front-left, falls off into a dark room */}
      <spotLight
        position={[-1.9, 3.3, 2.1]}
        angle={0.36}
        penumbra={0.95}
        decay={2}
        intensity={62}
        color="#ffe6c2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.015}
      />
      {/* rim / back light: makes the steam and the crumbly flesh edges glow */}
      <spotLight position={[0.5, 2.3, -2.7]} angle={0.42} penumbra={1} decay={2} intensity={48} color="#fff1dc" />
      {/* warm low bounce from the table */}
      <pointLight position={[0.9, 0.35, 1.3]} intensity={1.4} distance={4} decay={2} color="#ffb070" />

      <SetDressing />
      <SteamedPotato s={food} />
      <Steam t={t} origin={MOUND_TOP} camPos={pose.pos} strength={0.85 + puff} />

      {post && (
        <EffectComposer multisampling={4}>
          <DepthOfField target={focus} worldFocusRange={0.55} bokehScale={5.5} />
          <Bloom mipmapBlur luminanceThreshold={0.82} luminanceSmoothing={0.25} intensity={0.55} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.32} darkness={0.42} />
        </EffectComposer>
      )}
    </>
  );
};

/** Screen position (px) of a world point for the current camera pose. */
function project(pose: Pose, p: [number, number, number]) {
  const cam = new THREE.PerspectiveCamera(pose.fov, W / H, 0.05, 40);
  cam.position.set(...pose.pos);
  cam.lookAt(...pose.look);
  cam.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(cam);
  return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H };
}

/** Hand-drawn anime steam curls above the dish. */
const AnimeSteamLines: React.FC<{ t: number; pose: Pose; alpha: number }> = ({ t, pose, alpha }) => {
  if (alpha <= 0.01) return null;
  const o = project(pose, [MOUND_TOP[0], MOUND_TOP[1] + 0.12, MOUND_TOP[2]]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, opacity: alpha, filter: 'drop-shadow(0 0 10px rgba(255,240,220,0.6))' }}>
      {[-1, 0, 1].map((k) => {
        const ph = (t * 0.6 + k * 0.33 + 1) % 1;
        const x = o.x + k * 95;
        const y = o.y - 60 - ph * 120;
        const op = Math.sin(ph * Math.PI);
        const d = `M ${x} ${y} c -34 -40, 34 -70, 0 -110 s -34 -70, 0 -110`;
        return <path key={k} d={d} fill="none" stroke="#fffaf0" strokeWidth={9} strokeLinecap="round" opacity={op * 0.75} />;
      })}
    </svg>
  );
};

const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay' }}>
    <filter id="g">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 50} />
    </filter>
    <rect width={W} height={H} filter="url(#g)" />
  </svg>
);

const TitleCard: React.FC<{ t: number }> = ({ t }) => {
  const k = smooth(seg(t, T_TITLE, T_TITLE + 0.7));
  if (k <= 0) return null;
  const y = interpolate(k, [0, 1], [40, 0]);
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 250, opacity: k }}>
      <div style={{ transform: `translateY(${y}px)`, textAlign: 'center' }}>
        <div style={{ fontFamily: SCRIPT, fontSize: 64, color: '#ffd77a', textShadow: '0 4px 18px rgba(0,0,0,0.75)', marginBottom: 6 }}>Restaurant to Another World</div>
        <div
          style={{
            fontFamily: ROUND,
            fontWeight: 900,
            fontSize: 92,
            lineHeight: 1.02,
            color: '#fffaf0',
            letterSpacing: 1,
            textShadow: '0 6px 0 #7a3b10, 0 10px 30px rgba(0,0,0,0.8)',
          }}
        >
          Steamed Potato
          <br />
          with Butter
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const FoodPotatoTest: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const rig = useRig();
  const pose = rig(t);
  const post = !getInputProps().nopost;

  return (
    <AbsoluteFill style={{ background: '#170c06' }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Stage t={t} pose={pose} post={post} />
      </ThreeCanvas>

      {/* warm appetite grade */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 46%, rgba(255,176,80,0.16) 0%, rgba(255,140,50,0) 60%)', mixBlendMode: 'screen' }} />
      <AnimeSteamLines t={t} pose={pose} alpha={smooth(seg(t, 7.6, 8.4)) * 0.8} />
      <Grain frame={frame} />

      <div style={{ position: 'absolute', top: 70, left: 60, fontFamily: ROUND, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: 'rgba(255,240,220,0.75)' }}>
        ANIME KITCHEN · TEST SHOT 01
      </div>
      <TitleCard t={t} />

      <Audio src={staticFile('sfx/food-test/steam-bed.wav')} volume={0.5} />
      <Audio src={staticFile('sfx/repair-shop/room.wav')} volume={0.12} />
      <Sfx at={Math.round(T_LAND * FPS)} src="food-test/butter-plop" volume={0.7} />
      <Sfx at={Math.round(T_LAND * FPS) + 2} src="food-test/sizzle" volume={0.55} />
      <Sfx at={Math.round(T_SPRINKLE * FPS)} src="food-test/sprinkle" volume={0.5} />
      <Sfx at={Math.round(8.2 * FPS)} src="op-pika-pika/flash-sparkle" volume={0.3} />
    </AbsoluteFill>
  );
};
