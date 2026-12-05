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
import { MidnightWorkshop, StateAlchemistWatch } from './PocketWatch3D';
import type { WatchAnimState } from './PocketWatch3D';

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
  sealFlash: number;
  ctaAlpha: number;
  anim: WatchAnimState;
};

type CueAnchors = {
  l1: number;
  cracked: number;
  l2: number;
  l3: number;
  tickStart: number;
  l4: number;
  wipeStart: number;
  l5: number;
  l6: number;
  l7: number;
  stopWord: number;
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
  const l1 = safeLine(1, 5.2);
  const l3 = safeLine(3, 14.6);
  const l4 = safeLine(4, 21.6);
  const l7 = safeLine(7, 39.6);
  return {
    l1,
    cracked: safeWord('cracked', 1, l1 + 2.2),
    l2: safeLine(2, 10.3),
    l3,
    tickStart: safeWord('time', 3, l3 + 3.8),
    l4,
    wipeStart: safeWord('wiped', 4, l4 + 0.7),
    l5: safeLine(5, 26.7),
    l6: safeLine(6, 33.7),
    l7,
    stopWord: safeWord('stopped', 7, l7 + 2.4),
    l8: safeLine(8, 44.6),
    l9: safeLine(9, 48.8),
    totalSpeech: tl.timing.duration,
  };
}

function speedAt(s: number, a: CueAnchors): number {
  const up = smooth(seg(s, a.tickStart - 0.6, a.tickStart + 1.2));
  const down = 1 - smooth(seg(s, a.stopWord - 0.35, a.stopWord + 0.75));
  return up * down;
}

function integrateTickPhase(s: number, a: CueAnchors): number {
  const N = 48;
  const start = Math.max(0, a.tickStart - 0.8);
  if (s <= start) return 0;
  const dt = (s - start) / N;
  let sum = 0;
  for (let i = 0; i < N; i++) {
    sum += speedAt(start + (i + 0.5) * dt, a) * dt;
  }
  return sum;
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
    { t: 0.0, pos: [0.22, 1.12, 1.92], look: [0.04, 0.18, -0.1], fov: 46, roll: 0.0 },
    { t: 1.8, pos: [-0.18, 0.72, 0.96], look: [0.0, 0.12, 0.02], fov: 40, roll: 0.035 },
    { t: a.cracked, pos: [0.24, 0.66, 0.88], look: [0.04, 0.1, 0.02], fov: 38, roll: -0.04 },
    { t: a.l2 + 1.4, pos: [-0.2, 0.56, 0.68], look: [-0.02, 0.09, 0.02], fov: 35, roll: 0.03 },
    { t: a.l3 + 2.0, pos: [0.22, 0.44, 0.52], look: [0.0, 0.09, 0.02], fov: 33, roll: -0.03 },
    { t: a.l3 + 5.6, pos: [-0.22, 0.48, 0.58], look: [-0.04, 0.09, 0.04], fov: 34, roll: 0.025 },
    { t: a.l4 + 2.8, pos: [-0.06, 0.5, 0.9], look: [0.0, 0.56, -0.34], fov: 36, roll: 0.0 },
    { t: a.l5 + 3.2, pos: [0.04, 0.52, 0.74], look: [0.0, 0.55, -0.34], fov: 34, roll: -0.02 },
    { t: a.l6 + 4.4, pos: [-0.08, 0.5, 0.84], look: [0.0, 0.52, -0.3], fov: 35, roll: 0.02 },
    { t: a.l7 + 1.4, pos: [-0.2, 0.52, 0.64], look: [-0.08, 0.1, 0.08], fov: 35, roll: -0.03 },
    { t: a.l8 + 1.8, pos: [0.16, 0.78, 1.24], look: [0.02, 0.14, 0.02], fov: 40, roll: 0.015 },
    { t: a.totalSpeech + 1.0, pos: [0.22, 1.12, 1.92], look: [0.04, 0.18, -0.1], fov: 46, roll: 0.0 },
  ];

  // Enforce strict monotonically non-decreasing timestamps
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
  // Smooth ease-in-out slightly inside each leg for silky cinema momentum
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

  // Subtle ambient camera breath that fades to zero at start & loop end
  const env = Math.sin(clamp01(s / Math.max(1, a.totalSpeech)) * Math.PI);
  const bx = Math.sin(absT * 0.85) * 0.007 * env;
  const by = Math.cos(absT * 1.1) * 0.005 * env;

  // Storm lightning pulse early in intro ("in the rain")
  const lightning =
    Math.exp(-Math.pow((s - 1.15) / 0.14, 2)) * 0.95 +
    Math.exp(-Math.pow((s - 1.48) / 0.1, 2)) * 0.55;

  // Cyan Transmutation Seal pulsing over the watch until it shatters at `cracked`
  const crackT = a.cracked;
  const sealIntensity = clamp01(
    smooth(seg(s, 0.25, 1.8)) * (1 - smooth(seg(s, crackT + 0.15, crackT + 0.75))) * (0.72 + 0.28 * Math.sin(s * 7.5)),
  );
  const sealFlash = Math.exp(-Math.pow((s - (crackT + 0.25)) / 0.22, 2));
  const sealBurst = s > crackT + 0.12 && s < crackT + 1.05 ? clamp01((s - (crackT + 0.12)) / 0.93) : 0;

  // Brass pry blade glides in just before cracked and flicks lid open
  const pryProgress = smooth(seg(s, crackT - 0.85, crackT + 0.75)) * (s < crackT + 0.95 ? 1 : 0);

  // Silver Hunter Lid spring bounce opening & peaceful closing
  const openBase = smooth(seg(s, crackT + 0.2, crackT + 1.15));
  const openElapsed = Math.max(0, s - (crackT + 0.65));
  const springBounce = openElapsed > 0 && s < a.l8 ? Math.exp(-openElapsed * 4.5) * Math.sin(openElapsed * 13.5) * 0.085 : 0;
  const closeGate = 1 - smooth(seg(s, a.l8 + 0.4, a.l9 + 0.4));
  const lidOpen = clamp01(openBase * closeGate) + springBounce * closeGate;

  // Inner Crystal glass slight open during lubrication
  const crystalOpen = smooth(seg(s, a.l3 - 0.3, a.l3 + 0.8)) * (1 - smooth(seg(s, a.l4 - 0.6, a.l4 + 0.2)));

  // Active Brass Oiler Needle + golden oil droplet ripple
  const oilDropProgress = s >= a.l3 - 0.2 && s <= a.l3 + 2.6 ? seg(s, a.l3 - 0.2, a.l3 + 2.6) : 0;
  const oilRipple = s >= a.l3 + 1.1 && s <= a.l3 + 3.3 ? seg(s, a.l3 + 1.1, a.l3 + 3.3) : 0;
  const tarnishLevel = 1 - smooth(seg(s, a.l3 + 1.2, a.l3 + 3.6));

  // Fine steel tweezers aligning hairspring right after oil drop
  const tweezeProgress = s >= a.l3 + 2.3 && s <= a.l3 + 4.4 ? seg(s, a.l3 + 2.3, a.l3 + 4.4) : 0;

  const tickSpeed = speedAt(s, a);
  const tickPhase = integrateTickPhase(s, a);

  // Velvet repair cloth physically sweeping ash off inner lid
  const sootWipe = smooth(seg(s, a.wipeStart, a.wipeStart + 2.8));
  const clothProgress = s >= a.wipeStart - 0.15 && s <= a.wipeStart + 2.95 ? seg(s, a.wipeStart - 0.15, a.wipeStart + 2.95) : 0;

  // Hearth fire reflection on rainy glass + rising house-fire embers during lines 5-7
  const fireGlow = smooth(seg(s, a.l5 + 0.8, a.l6 + 0.8)) * (1 - smooth(seg(s, a.l8, a.l9 + 0.5)));
  const emberIntensity = smooth(seg(s, a.l5 + 0.5, a.l6 + 0.3)) * (1 - smooth(seg(s, a.l8 + 0.2, a.l9 + 0.8)));

  // Gloved thumb gently arresting the Star Balance Wheel
  const thumbTouch = Math.sin(smooth(seg(s, a.l7 + 0.4, a.l8 + 0.4)) * Math.PI);

  // Sleek Subscribe badge fades in cleanly during line 9 CTA
  const ctaAlpha = smooth(seg(s, a.l9 - 0.1, a.l9 + 0.8));

  const cam = sampleSpline(rig, s);

  return {
    pos: [cam.pos[0] + bx, cam.pos[1] + by, cam.pos[2]],
    look: cam.look,
    fov: cam.fov,
    roll: cam.roll,
    sealFlash,
    ctaAlpha,
    anim: {
      t: absT,
      lightning,
      sealIntensity,
      sealBurst,
      pryProgress,
      lidOpen,
      crystalOpen,
      oilDropProgress,
      oilRipple,
      tweezeProgress,
      tickSpeed,
      tickPhase,
      sootWipe,
      clothProgress,
      fireGlow,
      emberIntensity,
      thumbTouch,
      tarnishLevel,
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
  const fire = pose.anim.fireGlow;
  const flash = pose.anim.lightning;
  return (
    <>
      <color attach="background" args={['#060912']} />
      <fogExp2 attach="fog" args={['#090e1c', 0.13]} />
      <CameraRig pose={pose} />

      <ambientLight intensity={0.44 + fire * 0.1 + flash * 0.35} color="#96b2e4" />
      <hemisphereLight args={['#5274b0', '#381e10', 0.6]} />

      {/* Warm overhead brass workshop lamp */}
      <spotLight
        position={[-0.78, 1.94, 0.42]}
        angle={0.74}
        penumbra={0.68}
        intensity={5.6}
        color="#ffcb88"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
      />

      {/* Focused key fill illuminating silver inner engraving, brass movement & ticket */}
      <pointLight position={[0.45, 0.94, 0.94]} intensity={2.3 + fire * 1.0} distance={5.4} color="#ffd8a8" />

      {/* Cool rainy-night window rim (flashes bright silver-blue on midnight thunder) */}
      <pointLight position={[0.1, 1.0, -1.25]} intensity={1.9 + flash * 4.5} distance={5.5} color="#6ca8ff" />

      {/* Flickering hearth-fire glow rising behind open watch during lines 5-7 */}
      {fire > 0.02 && (
        <pointLight
          position={[0.05, 0.42, -0.58]}
          intensity={fire * (2.6 + Math.sin(pose.anim.t * 14.0) * 0.55)}
          distance={3.8}
          color="#ff6d1f"
        />
      )}

      {/* Bright cerulean glow from the spinning alchemy seal */}
      {pose.anim.sealIntensity > 0.02 && (
        <pointLight position={[0, 0.22, 0.14]} intensity={pose.anim.sealIntensity * 3.1} distance={2.8} color="#4cd6ff" />
      )}

      <MidnightWorkshop anim={pose.anim} />
      <StateAlchemistWatch anim={pose.anim} />

      {post && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.82} luminanceSmoothing={0.22} intensity={0.48} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.28} darkness={0.5} />
        </EffectComposer>
      )}
    </>
  );
};

const WorkshopOverlay: React.FC<{ pose: CamPose }> = ({ pose }) => (
  <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
    <div
      style={{
        position: 'absolute',
        top: 64,
        left: 38,
        padding: '8px 18px',
        background: 'rgba(8,10,18,0.72)',
        border: '1px solid rgba(226,184,104,0.45)',
        borderRadius: 999,
        fontFamily: TYPE,
        fontSize: 18,
        letterSpacing: 2,
        color: '#f2d9a0',
      }}
    >
      MIDNIGHT REPAIR SHOP • NO. 002
    </div>
    <div
      style={{
        position: 'absolute',
        top: 64,
        right: 38,
        padding: '8px 16px',
        background: 'rgba(8,10,18,0.72)',
        border: `1px solid ${pose.anim.tickSpeed > 0.08 ? 'rgba(130,224,170,0.5)' : 'rgba(218,176,120,0.4)'}`,
        borderRadius: 999,
        fontFamily: TYPE,
        fontSize: 18,
        letterSpacing: 2,
        color: pose.anim.tickSpeed > 0.08 ? '#c7f5d9' : '#e6cfb0',
      }}
    >
      {pose.anim.tickSpeed > 0.08 ? 'GEAR TRAIN • ACTIVE' : 'TIME • FROZEN'}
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
            background: 'rgba(12,14,24,0.88)',
            border: '2.5px solid #e6b85c',
            borderRadius: 999,
            boxShadow: '0 14px 34px rgba(0,0,0,0.65)',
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
            SUBSCRIBE FOR EP. 3
          </span>
        </div>
        <div style={{ fontFamily: TYPE, fontSize: 22, letterSpacing: 2, color: '#f2d9a0', textShadow: '0 2px 10px #000' }}>
          COMMENT WHICH RELIC LANDS NEXT 👇
        </div>
      </div>
    )}
  </div>
);

const MainWatchStage: React.FC<{ timing: Timing; voiceDelay: number; totalFrames: number }> = ({ timing, voiceDelay, totalFrames }) => {
  const frame = useCurrentFrame();
  const tl = useMemo(() => makeTimeline(timing), [timing]);
  const anchors = useMemo(() => buildAnchors(tl), [tl]);
  const rig = useMemo(() => buildSplineRig(anchors), [anchors]);

  const absT = frame / FPS;
  const speechT = absT - voiceDelay;
  const pose = useMemo(() => evaluateState(speechT, absT, anchors, rig), [speechT, absT, anchors, rig]);

  const sealBreakFrame = Math.max(0, Math.round((voiceDelay + anchors.cracked + 0.12) * FPS));
  const wipeFrame = Math.max(0, Math.round((voiceDelay + anchors.wipeStart) * FPS));
  const oilFrame = Math.max(0, Math.round((voiceDelay + anchors.l3 + 0.9) * FPS));
  const tickStopFrame = Math.max(oilFrame + 30, Math.round((voiceDelay + anchors.stopWord + 0.25) * FPS));
  const closeLidFrame = Math.max(tickStopFrame + 20, Math.round((voiceDelay + anchors.l8 + 1.0) * FPS));

  const tickVol = 0.44 * pose.anim.tickSpeed;

  return (
    <AbsoluteFill style={{ background: '#060912' }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <SceneStage pose={pose} post={!getInputProps().nopost} />
      </ThreeCanvas>

      {pose.sealFlash > 0.03 && (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle, rgba(180,242,255,0.92) 0%, rgba(56,162,255,0.4) 45%, rgba(8,12,24,0) 75%)',
            opacity: pose.sealFlash * 0.72,
            pointerEvents: 'none',
          }}
        />
      )}

      <WorkshopOverlay pose={pose} />

      <Audio src={staticFile('sfx/repair-shop/room.wav')} loop volume={0.38} />
      <Audio src={staticFile('sfx/repair-shop/clock.wav')} loop volume={tickVol} />
      <Sfx at={6} src="repair-shop/bell" volume={0.35} />
      <Sfx at={sealBreakFrame} src="op-pika-pika/flash-sparkle" volume={0.48} />
      <Sfx at={oilFrame} src="repair-shop/click" volume={0.46} />
      <Sfx at={wipeFrame} src="repair-shop/thread" volume={0.46} />
      <Sfx at={tickStopFrame} src="repair-shop/click" volume={0.44} />
      <Sfx at={Math.min(totalFrames - 10, closeLidFrame)} src="repair-shop/thump" volume={0.38} />
    </AbsoluteFill>
  );
};

const Cover3D: React.FC<{ timing: Timing; cover: string }> = ({ timing, cover }) => {
  const tl = useMemo(() => makeTimeline(timing), [timing]);
  const anchors = useMemo(() => buildAnchors(tl), [tl]);
  const rig = useMemo(() => buildSplineRig(anchors), [anchors]);
  const base = evaluateState(anchors.l5 + 1.8, 30.0, anchors, rig);
  const heroPose: CamPose = {
    ...base,
    pos: [-0.08, 0.62, 1.06],
    look: [0.0, 0.34, -0.14],
    fov: 40,
    roll: 0,
    ctaAlpha: 0,
    anim: {
      ...base.anim,
      lidOpen: 1,
      sootWipe: 1,
      clothProgress: 0,
      tarnishLevel: 0,
      fireGlow: 0.75,
      emberIntensity: 0.72,
      tickSpeed: 0.25,
      thumbTouch: 0,
    },
  };
  const parts = cover.split(/(\*[^*]+\*)/g).filter(Boolean);

  return (
    <AbsoluteFill style={{ background: '#060912' }}>
      <ThreeCanvas width={W} height={H} shadows gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <SceneStage pose={heroPose} post={false} />
      </ThreeCanvas>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(6,8,16,0.78) 0%, rgba(6,8,16,0.06) 32%, rgba(6,8,16,0.06) 66%, rgba(6,8,16,0.86) 94%)',
        }}
      />
      <div style={{ position: 'absolute', top: 108, left: 48, right: 48, textAlign: 'center' }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 74, lineHeight: 1.06, color: '#fff', textShadow: '0 6px 24px #000' }}>
          {parts.map((p, i) =>
            p.startsWith('*') && p.endsWith('*') ? (
              <span key={i} style={{ color: '#e6b85c' }}>
                {p.slice(1, -1)}
              </span>
            ) : (
              <span key={i}>{p}</span>
            ),
          )}
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 148, left: 60, right: 60, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', padding: '16px 36px', background: 'rgba(10,12,22,0.88)', border: '3px solid #e6b85c', borderRadius: 20 }}>
          <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 40, color: '#fff', letterSpacing: 4 }}>MIDNIGHT REPAIR SHOP • 3D</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const midnightWatchRepair3D = ({ config, timing }: { config: unknown; timing: Timing }) => {
  const cfg = config as VideoConfig;
  const voiceDelay = cfg.voiceDelay ?? 0.4;
  const totalFrames = Math.ceil((voiceDelay + timing.duration + 1.4) * FPS);

  const musicHits: MusicHit[] = [];
  if (timing.words.some((w) => w.line === 7 && /stopped/i.test(w.text))) {
    musicHits.push({ word: 'stopped', line: 7, boost: 1.35 });
  }

  const Main: React.FC = () => <MainWatchStage timing={timing} voiceDelay={voiceDelay} totalFrames={totalFrames} />;
  const scenes: SceneDef[] = [{ line: 0, component: Main, panel: false }];
  const def = defineVideo({ config: { ...cfg, cta: false }, timing, scenes, musicHits });

  const Component: typeof def.component = (props) => {
    if (props.cover) return <Cover3D timing={timing} cover={props.cover} />;
    return <def.component {...props} />;
  };
  return { ...def, component: Component };
};
