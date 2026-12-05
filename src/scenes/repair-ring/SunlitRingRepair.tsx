import React, { useLayoutEffect, useMemo } from 'react';
import { loadFont as loadCinzel } from '@remotion/google-fonts/Cinzel';
import { loadFont as loadElite } from '@remotion/google-fonts/SpecialElite';
import { useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ThreeCanvas } from '@remotion/three';
import { ToneMappingMode } from 'postprocessing';
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { makeTimeline } from '../../engine/timeline';
import { Sfx, defineVideo } from '../../kit';
import type { MusicHit, SceneDef, Timing, Timeline, VideoConfig } from '../../kit';
import { DaytimeWorkshop, YutaPromiseRing3D } from './RingWorkshop3D';
import type { RingAnimState } from './RingWorkshop3D';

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
const seg = (t: number, a: number, b: number) => clamp01((t - a) / Math.max(0.001, b - a));

type CamPose = {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  roll: number;
  morningFlash: number;
  ctaAlpha: number;
  anim: RingAnimState;
};

type CueAnchors = {
  l1: number;
  l2: number;
  l3: number;
  l4: number;
  tapped: number;
  l5: number;
  morning: number;
  l6: number;
  l7: number;
  goodbye: number;
  l8: number;
  l9: number;
  totalSpeech: number;
};

function buildAnchors(tl: Timeline): CueAnchors {
  const safeLine = (i: number, fallback: number) => (i < tl.lineCount ? tl.lineStart(i) : fallback);
  const safeWord = (w: string, i: number, fallback: number) => {
    try {
      return tl.word(w, i);
    } catch {
      return fallback;
    }
  };
  const l4 = safeLine(4, 21.9);
  const l5 = safeLine(5, 27.8);
  const l7 = safeLine(7, 39.1);
  return {
    l1: safeLine(1, 7.1),
    l2: safeLine(2, 12.6),
    l3: safeLine(3, 17.0),
    l4,
    tapped: safeWord('tapped', 4, l4 + 3.4),
    l5,
    morning: safeWord('morning', 5, l5 + 4.4),
    l6: safeLine(6, 34.2),
    l7,
    goodbye: safeWord('goodbye', 7, l7 + 3.8),
    l8: safeLine(8, 44.7),
    l9: safeLine(9, 51.1),
    totalSpeech: tl.timing.duration,
  };
}

type SplineRig = {
  times: number[];
  posCurve: THREE.CatmullRomCurve3;
  lookCurve: THREE.CatmullRomCurve3;
  fovs: number[];
  rolls: number[];
};

function buildSplineRig(a: CueAnchors): SplineRig {
  const waypoints: { t: number; pos: [number, number, number]; look: [number, number, number]; fov: number; roll: number }[] = [
    { t: 0.0, pos: [0.22, 0.94, 1.65], look: [0.04, 0.16, -0.05], fov: 46, roll: 0.0 },
    { t: 2.2, pos: [-0.22, 0.44, 0.62], look: [0.0, 0.11, 0.06], fov: 38, roll: 0.035 },
    { t: a.l1 + 1.8, pos: [0.24, 0.38, 0.56], look: [0.0, 0.11, 0.06], fov: 35, roll: -0.03 },
    { t: a.l3 + 1.5, pos: [-0.16, 0.42, 0.54], look: [0.0, 0.14, 0.05], fov: 36, roll: 0.025 },
    { t: a.l4 + 1.4, pos: [0.34, 0.64, 0.92], look: [0.0, 0.24, 0.04], fov: 40, roll: -0.035 },
    { t: a.tapped + 1.6, pos: [-0.24, 0.58, 0.84], look: [0.02, 0.24, 0.04], fov: 38, roll: 0.03 },
    { t: a.l5 + 2.5, pos: [0.22, 0.44, 0.68], look: [0.0, 0.16, 0.06], fov: 36, roll: -0.02 },
    { t: a.l6 + 1.6, pos: [0.04, 0.36, 0.64], look: [0.0, 0.18, 0.04], fov: 35, roll: 0.0 },
    { t: a.l7 + 2.2, pos: [-0.14, 0.36, 0.52], look: [0.0, 0.1, 0.08], fov: 34, roll: 0.02 },
    { t: a.l8 + 2.0, pos: [0.16, 0.62, 1.02], look: [0.02, 0.1, 0.1], fov: 40, roll: -0.015 },
    { t: a.totalSpeech + 1.0, pos: [0.22, 0.94, 1.65], look: [0.04, 0.16, -0.05], fov: 46, roll: 0.0 },
  ];

  for (let i = 1; i < waypoints.length; i++) {
    if (waypoints[i].t <= waypoints[i - 1].t) waypoints[i].t = waypoints[i - 1].t + 0.15;
  }

  return {
    times: waypoints.map((w) => w.t),
    posCurve: new THREE.CatmullRomCurve3(
      waypoints.map((w) => new THREE.Vector3(...w.pos)),
      false,
      'centripetal',
      0.45,
    ),
    lookCurve: new THREE.CatmullRomCurve3(
      waypoints.map((w) => new THREE.Vector3(...w.look)),
      false,
      'centripetal',
      0.45,
    ),
    fovs: waypoints.map((w) => w.fov),
    rolls: waypoints.map((w) => w.roll),
  };
}

function sampleSpline(rig: SplineRig, s: number) {
  const { times, posCurve, lookCurve, fovs, rolls } = rig;
  const n = times.length;
  if (s <= times[0]) {
    const p = posCurve.getPoint(0);
    const l = lookCurve.getPoint(0);
    return { pos: [p.x, p.y, p.z] as [number, number, number], look: [l.x, l.y, l.z] as [number, number, number], fov: fovs[0], roll: rolls[0] };
  }
  if (s >= times[n - 1]) {
    const p = posCurve.getPoint(1);
    const l = lookCurve.getPoint(1);
    return { pos: [p.x, p.y, p.z] as [number, number, number], look: [l.x, l.y, l.z] as [number, number, number], fov: fovs[n - 1], roll: rolls[n - 1] };
  }

  let idx = 0;
  for (let i = 0; i < n - 1; i++) {
    if (s >= times[i] && s <= times[i + 1]) {
      idx = i;
      break;
    }
  }
  const localT = clamp01((s - times[idx]) / Math.max(0.001, times[idx + 1] - times[idx]));
  const easedLocal = idx === 0 ? Math.pow(localT, 0.72) : smooth(localT);
  const u = clamp01((idx + easedLocal) / (n - 1));
  const p = posCurve.getPoint(u);
  const l = lookCurve.getPoint(u);
  return {
    pos: [p.x, p.y, p.z] as [number, number, number],
    look: [l.x, l.y, l.z] as [number, number, number],
    fov: lerp(fovs[idx], fovs[idx + 1], easedLocal),
    roll: lerp(rolls[idx], rolls[idx + 1], easedLocal),
  };
}

function evaluateState(speechT: number, absT: number, a: CueAnchors, rig: SplineRig): CamPose {
  const s = Math.max(0, speechT);

  const env = Math.sin(clamp01(s / Math.max(1, a.totalSpeech)) * Math.PI);
  const bx = Math.sin(absT * 0.85) * 0.006 * env;
  const by = Math.cos(absT * 1.1) * 0.004 * env;

  // Mandrel slides cleanly through ring during line 4 ("slid the warped ring onto my steel mandrel")
  const mandrelSlide = smooth(seg(s, a.l4 - 0.5, a.l4 + 0.9)) * (1 - smooth(seg(s, a.l5 - 0.4, a.l5 + 0.6)));
  const malletPhase = s >= a.tapped - 0.8 && s <= a.tapped + 2.6 ? seg(s, a.tapped - 0.8, a.tapped + 2.6) : 0;

  // Ring deformation eases down smoothly in 3 hammer taps
  const tap1 = smooth(seg(malletPhase, 0.15, 0.25)) * 0.38;
  const tap2 = smooth(seg(malletPhase, 0.48, 0.58)) * 0.34;
  const tap3 = smooth(seg(malletPhase, 0.8, 0.92)) * 0.28;
  const hammerDone = s > a.tapped + 2.4 ? 1 : tap1 + tap2 + tap3;
  const warp = Math.max(0, 1 - hammerDone);

  // Spark burst right after tap impacts
  const tapSparks =
    malletPhase > 0.16 && malletPhase < 0.96
      ? Math.max(0, Math.sin(clamp01((malletPhase - 0.16) / 0.8) * Math.PI * 3))
      : 0;

  // Soot buffs off cleanly across line 5 ("As the black soot brushed away")
  const brushProgress = s >= a.l5 - 0.2 && s <= a.l5 + 3.2 ? seg(s, a.l5 - 0.2, a.l5 + 3.2) : 0;
  const sootLevel = 1 - smooth(seg(s, a.l5 + 0.2, a.l5 + 2.8));

  // Violet cursed energy morphs into radiant morning gold at `morning`, then releases cleanly at `goodbye`
  const cursePurify = smooth(seg(s, a.morning - 0.9, a.morning + 1.2));
  const curseStrength = clamp01(1 - smooth(seg(s, a.goodbye - 0.3, a.l8 + 1.4))) * (0.85 + 0.15 * Math.sin(s * 6.0));
  const morningFlash = Math.exp(-Math.pow((s - a.morning) / 0.35, 2));
  const sunBoost = smooth(seg(s, a.morning - 0.6, a.l6 + 1.5)) * (0.85 + 0.15 * Math.sin(s * 1.5));

  const ringTilt = smooth(seg(s, a.l6 - 0.4, a.l6 + 0.8)) * (1 - smooth(seg(s, a.l7 + 1.2, a.l8 + 0.5)));
  const chainReveal = smooth(seg(s, a.l7 + 0.6, a.l8 + 1.4)) * (1 - smooth(seg(s, a.l8 + 3.2, a.l9 - 0.4)));

  const ctaAlpha = smooth(seg(s, a.l9 - 0.1, a.l9 + 0.8));
  const cam = sampleSpline(rig, s);

  return {
    pos: [cam.pos[0] + bx, cam.pos[1] + by, cam.pos[2]],
    look: cam.look,
    fov: cam.fov,
    roll: cam.roll,
    morningFlash,
    ctaAlpha,
    anim: {
      t: absT,
      warp,
      sootLevel,
      curseStrength,
      cursePurify,
      mandrelSlide,
      malletPhase,
      tapSparks,
      brushProgress,
      ringTilt,
      chainReveal,
      sunBoost,
    },
  };
}

const CameraRig: React.FC<{ pose: CamPose }> = ({ pose }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(pose.look[0], pose.look[1], pose.look[2]);
    camera.rotateZ(pose.roll);
  }, [camera, pose]);
  return null;
};

const SceneStage: React.FC<{ pose: CamPose; post?: boolean }> = ({ pose, post = true }) => {
  const sun = pose.anim.sunBoost;
  return (
    <>
      <color attach="background" args={['#b8d6ef']} />
      <fogExp2 attach="fog" args={['#ddeaf6', 0.045]} />
      <CameraRig pose={pose} />

      {/* Balanced sunny studio daylight (no whiteout clipping) */}
      <ambientLight intensity={0.55 + sun * 0.12} color="#e8f3ff" />
      <hemisphereLight args={['#a8d8ff', '#a87848', 0.85]} />

      {/* Direct warm morning sunbeams streaming through workshop window */}
      <directionalLight
        position={[-1.4, 2.8, 0.8]}
        intensity={2.4 + sun * 0.65}
        color="#fff2d4"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
      />

      {/* Studio jewelers spotlight illuminating silver band, inner engraving & ticket */}
      <spotLight
        position={[0.6, 1.9, 1.1]}
        angle={0.78}
        penumbra={0.65}
        intensity={2.3}
        color="#fff8e8"
        castShadow
      />

      {/* Crisp specular highlights for metal facets & diamond glint */}
      <pointLight position={[-0.65, 1.2, 1.0]} intensity={1.3 + sun * 0.4} distance={6.0} color="#ffffff" />
      <pointLight position={[0.1, 1.25, -1.35]} intensity={1.8} distance={6.0} color="#fff5df" />

      {/* Reactive violet curse glow -> golden aura */}
      {pose.anim.curseStrength > 0.02 && (
        <pointLight
          position={[0, 0.24, 0.1]}
          intensity={pose.anim.curseStrength * 2.2}
          distance={2.2}
          color={pose.anim.cursePurify > 0.5 ? '#ffdf88' : '#a84dff'}
        />
      )}

      <DaytimeWorkshop anim={pose.anim} />
      <YutaPromiseRing3D anim={pose.anim} />

      {post && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.92} luminanceSmoothing={0.28} intensity={0.34} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.36} darkness={0.22} />
        </EffectComposer>
      )}
    </>
  );
};

const WorkshopOverlay: React.FC<{ pose: CamPose }> = ({ pose }) => {
  const freed = pose.anim.curseStrength < 0.25;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          top: 64,
          left: 38,
          padding: '8px 18px',
          background: 'rgba(255,250,240,0.86)',
          border: '1.5px solid rgba(168,124,52,0.55)',
          borderRadius: 999,
          fontFamily: TYPE,
          fontSize: 18,
          letterSpacing: 2,
          color: '#2e2014',
          boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
        }}
      >
        ANIME REPAIR SHOP • NO. 003
      </div>
      <div
        style={{
          position: 'absolute',
          top: 64,
          right: 38,
          padding: '8px 16px',
          background: 'rgba(255,250,240,0.86)',
          border: `1.5px solid ${freed ? 'rgba(182,132,36,0.75)' : 'rgba(126,34,206,0.65)'}`,
          borderRadius: 999,
          fontFamily: TYPE,
          fontSize: 18,
          letterSpacing: 2,
          color: freed ? '#7c5310' : '#581c87',
          boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
        }}
      >
        {freed ? 'CURSE • FREED' : 'CURSE • ACTIVE'}
      </div>

      {pose.ctaAlpha > 0.02 && (
        <div
          style={{
            position: 'absolute',
            bottom: 175,
            left: 60,
            right: 60,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            opacity: pose.ctaAlpha,
            transform: `translateY(${(1 - pose.ctaAlpha) * 26}px)`,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              padding: '15px 34px',
              background: 'rgba(24,20,16,0.88)',
              border: '2.5px solid #e6b85c',
              borderRadius: 999,
              boxShadow: '0 14px 34px rgba(0,0,0,0.35)',
            }}
          >
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                background: '#ff3b3b',
                boxShadow: '0 0 12px #ff3b3b',
              }}
            />
            <span style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: '#ffffff' }}>
              SUBSCRIBE FOR EP. 4
            </span>
          </div>
          <div style={{ fontFamily: TYPE, fontSize: 22, letterSpacing: 2, color: '#fff5db', textShadow: '0 2px 12px rgba(0,0,0,0.9)' }}>
            COMMENT WHICH RELIC LANDS NEXT 👇
          </div>
        </div>
      )}
    </div>
  );
};

const MainRingStage: React.FC<{ timing: Timing; voiceDelay: number; totalFrames: number }> = ({ timing, voiceDelay, totalFrames }) => {
  const frame = useCurrentFrame();
  const tl = useMemo(() => makeTimeline(timing), [timing]);
  const anchors = useMemo(() => buildAnchors(tl), [tl]);
  const rig = useMemo(() => buildSplineRig(anchors), [anchors]);

  const absT = frame / FPS;
  const speechT = absT - voiceDelay;
  const pose = useMemo(() => evaluateState(speechT, absT, anchors, rig), [speechT, absT, anchors, rig]);

  const tapFrame1 = Math.max(0, Math.round((voiceDelay + anchors.tapped) * FPS));
  const tapFrame2 = Math.max(tapFrame1 + 12, tapFrame1 + 26);
  const tapFrame3 = Math.max(tapFrame2 + 12, tapFrame2 + 26);
  const brushFrame = Math.max(0, Math.round((voiceDelay + anchors.l5) * FPS));
  const purifyFrame = Math.max(0, Math.round((voiceDelay + anchors.morning) * FPS));
  const settleFrame = Math.min(totalFrames - 10, Math.max(0, Math.round((voiceDelay + anchors.l8 + 0.8) * FPS)));

  return (
    <AbsoluteFill style={{ background: '#b8d6ef' }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <SceneStage pose={pose} post={!getInputProps().nopost} />
      </ThreeCanvas>

      {pose.morningFlash > 0.03 && (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle, rgba(255,248,210,0.88) 0%, rgba(255,212,120,0.38) 50%, rgba(255,255,255,0) 80%)',
            opacity: pose.morningFlash * 0.72,
            pointerEvents: 'none',
          }}
        />
      )}

      <WorkshopOverlay pose={pose} />

      <Audio src={staticFile('sfx/repair-shop/room.wav')} loop volume={0.22} />
      <Sfx at={6} src="repair-shop/bell" volume={0.34} />
      <Sfx at={tapFrame1} src="repair-shop/click" volume={0.46} />
      <Sfx at={tapFrame2} src="repair-shop/click" volume={0.44} />
      <Sfx at={tapFrame3} src="repair-shop/click" volume={0.48} />
      <Sfx at={brushFrame} src="repair-shop/thread" volume={0.44} />
      <Sfx at={purifyFrame} src="op-pika-pika/flash-sparkle" volume={0.5} />
      <Sfx at={settleFrame} src="repair-shop/thump" volume={0.34} />
    </AbsoluteFill>
  );
};

const Cover3D: React.FC<{ timing: Timing; cover: string }> = ({ timing, cover }) => {
  const tl = useMemo(() => makeTimeline(timing), [timing]);
  const anchors = useMemo(() => buildAnchors(tl), [tl]);
  const rig = useMemo(() => buildSplineRig(anchors), [anchors]);
  const base = evaluateState(anchors.l6 + 1.2, 34.0, anchors, rig);
  const heroPose: CamPose = {
    ...base,
    pos: [0.1, 0.44, 0.82],
    look: [0.0, 0.14, 0.04],
    fov: 38,
    roll: 0,
    ctaAlpha: 0,
    anim: {
      ...base.anim,
      warp: 0,
      sootLevel: 0,
      mandrelSlide: 0,
      malletPhase: 0,
      brushProgress: 0,
      curseStrength: 0.9,
      cursePurify: 0.35, // Split atmospheric violet/gold duel aura for high CTR!
      ringTilt: 0.6,
      sunBoost: 0.85,
    },
  };
  const parts = cover.split(/(\*[^*]+\*)/g).filter(Boolean);

  return (
    <AbsoluteFill style={{ background: '#b8d6ef' }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <SceneStage pose={heroPose} post={false} />
      </ThreeCanvas>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(16,12,24,0.72) 0%, rgba(16,12,24,0.02) 34%, rgba(16,12,24,0.02) 66%, rgba(16,12,24,0.76) 94%)',
        }}
      />
      <div style={{ position: 'absolute', top: 108, left: 48, right: 48, textAlign: 'center' }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 74, lineHeight: 1.06, color: '#fff', textShadow: '0 6px 24px rgba(0,0,0,0.85)' }}>
          {parts.map((p, i) =>
            p.startsWith('*') && p.endsWith('*') ? (
              <span key={i} style={{ color: '#f5c548' }}>
                {p.slice(1, -1)}
              </span>
            ) : (
              <span key={i}>{p}</span>
            ),
          )}
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 148, left: 60, right: 60, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', padding: '16px 38px', background: 'rgba(18,14,22,0.88)', border: '3px solid #f5c548', borderRadius: 20 }}>
          <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 42, color: '#fff', letterSpacing: 4 }}>ANIME REPAIR SHOP</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const sunlitRingRepair3D = ({ config, timing }: { config: unknown; timing: Timing }) => {
  const cfg = config as VideoConfig;
  const voiceDelay = cfg.voiceDelay ?? 0.4;
  const totalFrames = Math.ceil((voiceDelay + timing.duration + 1.4) * FPS);

  const musicHits: MusicHit[] = [];
  if (timing.words.some((w) => w.line === 7 && /goodbye/i.test(w.text))) {
    musicHits.push({ word: 'goodbye', line: 7, boost: 1.35 });
  }

  const Main: React.FC = () => <MainRingStage timing={timing} voiceDelay={voiceDelay} totalFrames={totalFrames} />;
  const scenes: SceneDef[] = [{ line: 0, component: Main, panel: false }];
  const def = defineVideo({ config: { ...cfg, cta: false }, timing, scenes, musicHits });

  const Component: typeof def.component = (props) => {
    if (props.cover) return <Cover3D timing={timing} cover={props.cover} />;
    return <def.component {...props} />;
  };
  return { ...def, component: Component };
};
