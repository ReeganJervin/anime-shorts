import React, { useLayoutEffect, useMemo } from 'react';
import { loadFont as loadCinzel } from '@remotion/google-fonts/Cinzel';
import { loadFont as loadElite } from '@remotion/google-fonts/SpecialElite';
import { useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ThreeCanvas } from '@remotion/three';
import { ToneMappingMode } from 'postprocessing';
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { makeTimeline } from '../../engine/timeline';
import { Sfx, defineVideo } from '../../kit';
import type { MusicHit, SceneDef, Timing, VideoConfig } from '../../kit';
import { SkypieaWorld } from './SkypieaWorld';
import { SwirlTunnelWorld } from './SwirlTunnelWorld';
import { WorkbenchWorld } from './WorkbenchWorld';

const SIGN = `${loadCinzel('normal', { weights: ['600', '800'], subsets: ['latin'] }).fontFamily}, serif`;
const TYPE = `${loadElite('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily}, monospace`;
const FPS = 30;
const W = 1080;
const H = 1920;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (k: number) => {
  const x = clamp01(k);
  return x * x * (3 - 2 * x);
};
const easeInOut = (k: number) => {
  const x = clamp01(k);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const seg = (p: number, a: number, b: number) => clamp01((p - a) / Math.max(0.0001, b - a));
const mixV = (a: [number, number, number], b: [number, number, number], k: number): [number, number, number] => [
  lerp(a[0], b[0], k),
  lerp(a[1], b[1], k),
  lerp(a[2], b[2], k),
];

type CamState = {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  realm: 'desk' | 'tunnel' | 'skypiea';
  diveFlash: number;
  tunnelExitFlash: number;
  jarFlash: number;
  diveIntensity: number;
  bellRing: number;
  altitudeM: number;
};

const START_POS: [number, number, number] = [0.02, 1.94, 2.38];
const START_LOOK: [number, number, number] = [0.02, 1.24, 0.08];
const START_FOV = 48;

const TUN_OX = 0;
const TUN_OY = -30;
const TUN_OZ = -52;
const tun = (x: number, y: number, z: number): [number, number, number] => [TUN_OX + x, TUN_OY + y, TUN_OZ + z];

const SKY_OX = 0;
const SKY_OY = -68;
const SKY_OZ = -110;
const sky = (x: number, y: number, z: number): [number, number, number] => [SKY_OX + x, SKY_OY + y, SKY_OZ + z];

/**
 * Continuous Ex-8 "Scale-Dive" camera curve:
 *   0.00..0.14 : Push across warm desk toward Empty Relic Pedestal
 *   0.14..0.22 : Dive into the dark-glass Devil Fruit swirl lens
 *   0.22..0.34 : Fly through spinning toothed brass gears & astrolabe tunnel
 *   0.34..0.56 : Swoop over Sky Caravel & down wet cobblestone Shandora Boulevard
 *   0.56..0.68 : Ascend alongside Giant Jack toward Golden Belfry Sanctuary
 *   0.68..0.78 : Wide hero orbit across open front of Golden Belfry
 *   0.78..0.84 : Rise into twilight mist -> enter Glass Sky Jar on desk
 *   0.84..1.00 : Pull out through Glass Sky Jar back to exact START_POS (seamless loop)
 */
function evaluateCamera(p: number): CamState {
  const driftEnv = Math.sin(p * Math.PI);
  const dx = Math.sin(p * Math.PI * 6) * 0.012 * driftEnv;
  const dy = Math.cos(p * Math.PI * 8) * 0.008 * driftEnv;

  const diveFlash = Math.exp(-Math.pow((p - 0.24) / 0.018, 2));
  const tunnelExitFlash = Math.exp(-Math.pow((p - 0.38) / 0.022, 2));
  const jarFlash = Math.exp(-Math.pow((p - 0.84) / 0.022, 2));

  if (p < 0.13) {
    const k = easeInOut(seg(p, 0, 0.13));
    return {
      pos: mixV(START_POS, [-0.14, 1.44, 0.76], k),
      look: mixV(START_LOOK, [-0.14, 1.245, 0.24], k),
      fov: lerp(START_FOV, 44, k),
      realm: 'desk',
      diveFlash,
      tunnelExitFlash,
      jarFlash,
      diveIntensity: 1 + k * 0.4,
      bellRing: 0,
      altitudeM: 0,
    };
  }

  if (p < 0.24) {
    const k = smooth(seg(p, 0.13, 0.24));
    return {
      pos: mixV([-0.14, 1.44, 0.76], [-0.14, 1.25, 0.26], k),
      look: [-0.14, 1.245, 0.12],
      fov: lerp(44, 64, k),
      realm: 'desk',
      diveFlash,
      tunnelExitFlash,
      jarFlash,
      diveIntensity: 1.4 + k * 0.9,
      bellRing: 0,
      altitudeM: 0,
    };
  }

  if (p < 0.38) {
    const k = seg(p, 0.24, 0.38);
    return {
      pos: tun(Math.sin(k * Math.PI) * 0.18, Math.cos(k * Math.PI * 2) * 0.1, lerp(6.5, -10.2, k)),
      look: tun(0, 0, lerp(-4.0, -18.0, k)),
      fov: lerp(58, 52, k),
      realm: 'tunnel',
      diveFlash,
      tunnelExitFlash,
      jarFlash,
      diveIntensity: 1,
      bellRing: 0,
      altitudeM: Math.round(lerp(2000, 9200, k)),
    };
  }

  if (p < 0.48) {
    // Emerge over twilight White Cloud Sea -> frame Sky Caravel, Pier & Harbor
    const k = easeInOut(seg(p, 0.38, 0.48));
    return {
      pos: sky(lerp(-5.6, -0.4, k) + dx * 12, lerp(4.8, 4.4, k) + dy * 8, lerp(14.2, 6.4, k)),
      look: sky(lerp(-1.8, 0.0, k), lerp(1.5, 2.2, k), lerp(3.2, -2.5, k)),
      fov: lerp(54, 48, k),
      realm: 'skypiea',
      diveFlash,
      tunnelExitFlash,
      jarFlash,
      diveIntensity: 1,
      bellRing: 0.2,
      altitudeM: 10000,
    };
  }

  if (p < 0.59) {
    // Ex-8 Town Avenue Fly-through: glide down glowing cobblestone Shandora Boulevard past Poneglyph
    const k = easeInOut(seg(p, 0.48, 0.59));
    return {
      pos: sky(lerp(-0.4, 0.2, k), lerp(4.4, 5.2, k), lerp(6.4, -0.4, k)),
      look: sky(lerp(0.0, 0.1, k), lerp(2.2, 3.0, k), lerp(-2.5, -6.5, k)),
      fov: lerp(48, 46, k),
      realm: 'skypiea',
      diveFlash,
      tunnelExitFlash,
      jarFlash,
      diveIntensity: 1,
      bellRing: 0.4,
      altitudeM: 10000,
    };
  }

  if (p < 0.69) {
    // Ascend past Giant Jack & Twin Golden Temples toward the Belfry Summit
    const k = easeInOut(seg(p, 0.59, 0.69));
    return {
      pos: sky(lerp(0.2, 3.6, k), lerp(5.2, 19.2, k), lerp(-0.4, 0.8, k)),
      look: sky(lerp(0.1, 0.6, k), lerp(3.0, 20.0, k), lerp(-6.5, -7.2, k)),
      fov: lerp(46, 46, k),
      realm: 'skypiea',
      diveFlash,
      tunnelExitFlash,
      jarFlash,
      diveIntensity: 1,
      bellRing: lerp(0.4, 0.9, k),
      altitudeM: 10000,
    };
  }

  if (p < 0.78) {
    // Hero orbit across OPEN FRONT (+Z) of Golden Belfry Sanctuary
    const k = easeInOut(seg(p, 0.69, 0.78));
    const ang = lerp(1.15, 2.05, k);
    const rad = lerp(9.4, 8.6, k);
    return {
      pos: sky(0.6 + Math.cos(ang) * rad, lerp(19.2, 20.4, k), -7.2 + Math.sin(ang) * rad),
      look: sky(0.6, 20.1, -7.2),
      fov: lerp(46, 44, k),
      realm: 'skypiea',
      diveFlash,
      tunnelExitFlash,
      jarFlash,
      diveIntensity: 1,
      bellRing: 1.0,
      altitudeM: 10000,
    };
  }

  if (p < 0.84) {
    // Ascend into mist -> dissolve into Glass Sky Jar
    const k = smooth(seg(p, 0.78, 0.84));
    return {
      pos: sky(-3.2, lerp(20.4, 26.0, k), lerp(0.2, -1.5, k)),
      look: sky(0.6, lerp(20.1, 24.5, k), -7.2),
      fov: lerp(44, 60, k),
      realm: 'skypiea',
      diveFlash,
      tunnelExitFlash,
      jarFlash,
      diveIntensity: 1,
      bellRing: lerp(1.0, 0.2, k),
      altitudeM: Math.round(lerp(10000, 1200, k)),
    };
  }

  if (p < 0.92) {
    // Emerge INSIDE Glass Sky Jar on desk, pulling out through the curved glass wall
    const k = easeInOut(seg(p, 0.84, 0.92));
    return {
      pos: mixV([0.52, 1.24, 0.22], [0.52, 1.48, 0.88], k),
      look: mixV([0.52, 1.24, 0.16], [0.36, 1.24, 0.16], k),
      fov: lerp(58, 46, k),
      realm: 'desk',
      diveFlash,
      tunnelExitFlash,
      jarFlash,
      diveIntensity: 1,
      bellRing: 0,
      altitudeM: 0,
    };
  }

  const k = easeInOut(seg(p, 0.92, 1.0));
  return {
    pos: mixV([0.52, 1.48, 0.88], START_POS, k),
    look: mixV([0.36, 1.24, 0.16], START_LOOK, k),
    fov: lerp(46, START_FOV, k),
    realm: 'desk',
    diveFlash,
    tunnelExitFlash,
    jarFlash,
    diveIntensity: 1,
    bellRing: 0,
    altitudeM: 0,
  };
}

const CameraRig: React.FC<{ cam: CamState }> = ({ cam }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
    if (Math.abs(persp.fov - cam.fov) > 0.05) {
      persp.fov = cam.fov;
      persp.updateProjectionMatrix();
    }
    persp.lookAt(cam.look[0], cam.look[1], cam.look[2]);
  }, [camera, cam]);
  return null;
};

const SceneCanvas: React.FC<{ cam: CamState; t: number; post: boolean }> = ({ cam, t, post }) => (
  <>
    <CameraRig cam={cam} />
    {cam.realm === 'desk' ? (
      <WorkbenchWorld t={t} diveIntensity={cam.diveIntensity} />
    ) : cam.realm === 'tunnel' ? (
      <SwirlTunnelWorld t={t} />
    ) : (
      <SkypieaWorld t={t} bellRing={cam.bellRing} />
    )}
    {post && (
      <EffectComposer multisampling={0}>
        <Bloom intensity={cam.realm === 'desk' ? 0.36 : 0.44} luminanceThreshold={0.82} luminanceSmoothing={0.25} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.34} darkness={cam.realm === 'desk' ? 0.56 : 0.42} />
      </EffectComposer>
    )}
  </>
);

const TelemetryHud: React.FC<{ cam: CamState; p: number }> = ({ cam, p }) => {
  const label =
    cam.realm === 'skypiea'
      ? `SKYPIEA • ${cam.altitudeM.toLocaleString('en-US')}M`
      : cam.realm === 'tunnel'
        ? 'SWIRL VORTEX • TRANSIT'
        : 'ARCHIVE • RELIC 01';
  const showSlotTag = cam.realm === 'desk' && (p < 0.20 || p > 0.88);
  return (
    <div style={{ position: 'absolute', top: 56, left: 48, right: 48, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' }}>
      <div
        style={{
          padding: '8px 18px',
          background: 'rgba(8, 10, 18, 0.72)',
          border: '1px solid rgba(240, 200, 110, 0.45)',
          borderRadius: 999,
          fontFamily: TYPE,
          fontSize: 20,
          letterSpacing: 3,
          color: '#f5dca4',
        }}
      >
        {label}
      </div>
      {showSlotTag && (
        <div
          style={{
            padding: '8px 18px',
            background: 'rgba(22, 12, 36, 0.74)',
            border: '1px solid rgba(195, 132, 255, 0.5)',
            borderRadius: 999,
            fontFamily: TYPE,
            fontSize: 18,
            letterSpacing: 2,
            color: '#e6c8ff',
          }}
        >
          GOMU SWIRL PORTAL
        </div>
      )}
    </div>
  );
};

const MainLoop3D: React.FC<{ timing: Timing; totalFrames: number }> = ({ timing, totalFrames }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const denom = Math.max(1, (durationInFrames || totalFrames) - 1);
  const p = clamp01(frame / denom);
  const t = frame / FPS;
  const cam = useMemo(() => evaluateCamera(p), [p]);

  const tl = useMemo(() => makeTimeline(timing), [timing]);
  const diveFrame = Math.round(0.20 * denom);
  const tunnelExitFrame = Math.round(0.38 * denom);
  const bellFrame = Math.round(0.69 * denom);
  const exitFrame = Math.round(0.84 * denom);

  return (
    <AbsoluteFill style={{ background: '#080911' }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <SceneCanvas cam={cam} t={t} post={!getInputProps().nopost} />
      </ThreeCanvas>

      {cam.diveFlash > 0.02 && (
        <AbsoluteFill style={{ background: 'radial-gradient(circle, #ffe49e 0%, #7b2cff 55%, #0c0618 100%)', opacity: cam.diveFlash * 0.85, pointerEvents: 'none' }} />
      )}
      {cam.tunnelExitFlash > 0.02 && (
        <AbsoluteFill style={{ background: 'radial-gradient(circle, #fff2cc 0%, #df8f4c 55%, #18233a 100%)', opacity: cam.tunnelExitFlash * 0.82, pointerEvents: 'none' }} />
      )}
      {cam.jarFlash > 0.02 && (
        <AbsoluteFill style={{ background: 'radial-gradient(circle, #ffffff 0%, #ffe0a8 55%, #1c2838 100%)', opacity: cam.jarFlash * 0.82, pointerEvents: 'none' }} />
      )}

      <TelemetryHud cam={cam} p={p} />

      <Audio src={staticFile('sfx/repair-shop/room.wav')} loop volume={cam.realm === 'desk' ? 0.28 : 0.08} />
      <Audio src={staticFile('sfx/escanor-walk/wind.wav')} loop volume={cam.realm === 'skypiea' ? 0.24 : 0.0} />
      <Sfx at={12} src="repair-shop/clock" volume={0.36} />
      <Sfx at={diveFrame} src="whoosh" volume={0.78} />
      <Sfx at={tunnelExitFrame} src="op-pika-pika/flash-sparkle" volume={0.58} />
      <Sfx at={Math.max(0, bellFrame)} src="op-pika-pika/golden-flash" volume={0.78} />
      <Sfx at={Math.max(0, exitFrame - 4)} src="whoosh" volume={0.62} />
      {tl.lineCount > 5 && <Sfx at={Math.round(tl.lineStart(5) * FPS)} src="repair-shop/click" volume={0.45} />}
    </AbsoluteFill>
  );
};

const Cover3D: React.FC<{ timing: Timing; cover: string }> = ({ cover }) => {
  const parts = cover.split(/(\*[^*]+\*)/g).filter(Boolean);
  const cam = evaluateCamera(0.72);
  return (
    <AbsoluteFill style={{ background: '#080911' }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <SceneCanvas cam={cam} t={2.5} post={false} />
      </ThreeCanvas>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(6,8,16,0.74) 0%, rgba(6,8,16,0.08) 32%, rgba(6,8,16,0.08) 64%, rgba(6,8,16,0.84) 92%)',
        }}
      />
      <div style={{ position: 'absolute', top: 110, left: 48, right: 48, textAlign: 'center' }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 78, lineHeight: 1.05, color: '#fff', textShadow: '0 6px 24px #000' }}>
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
      <div style={{ position: 'absolute', bottom: 150, left: 60, right: 60, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', padding: '16px 36px', background: 'rgba(10,12,22,0.88)', border: '3px solid #f5c538', borderRadius: 20 }}>
          <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 44, color: '#fff', letterSpacing: 4 }}>INSIDE THE DEVIL FRUIT • 3D</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const worldInFruit3D = ({ config, timing }: { config: unknown; timing: Timing }) => {
  const cfg = config as VideoConfig;
  const offset = cfg.voiceDelay ?? 0.4;
  const totalFrames = Math.ceil((offset + timing.duration + 1.2) * FPS);

  const musicHits: MusicHit[] = [];
  const bellWord = timing.words.find((w) => w.line === 4 && /Bell/i.test(w.text));
  if (bellWord) musicHits.push({ word: 'Bell', line: 4, boost: 1.45 });

  const Main: React.FC = () => <MainLoop3D timing={timing} totalFrames={totalFrames} />;
  const scenes: SceneDef[] = [{ line: 0, component: Main, panel: false }];
  const def = defineVideo({ config: { ...cfg, cta: false }, timing, scenes, musicHits });

  const Component: typeof def.component = (props) => {
    if (props.cover) return <Cover3D timing={timing} cover={props.cover} />;
    return <def.component {...props} />;
  };
  return { ...def, component: Component };
};
