import { useThree } from '@react-three/fiber';
import { Bloom, ChromaticAberration, EffectComposer, Noise, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode, type ChromaticAberrationEffect } from 'postprocessing';
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Arena } from './Arena';
import { DANTE, DANTE_KEYS, Fighter, MAGNA, MAGNA_KEYS, poseAt } from './Fighter';
import { BLOOD, Cracks, EnergyBall, Explosion, GravityWell, Debris, Shockwave, SoulChain, VOID } from './Fx';
import { CHAIN, EMBER, HOT, PB, PURP, Particles, ambientEmbers, aura, burst, groundBurst, inflow, trail, vortex } from './Particles';
import {
  CLASH, DANTE_HOME, EV, FIRE_FLIGHT, FIRE_HITS, FIRE_LAUNCH, TAU, clamp01, crushAmount, danteState, easeInOut, easeOut, h, impactEnv, lerp, magnaX, prog,
} from './timeline';

type V3 = [number, number, number];
const ORANGE = new THREE.Color(4, 1.3, 0.3);
const WHITE_HOT = new THREE.Color(5, 3.6, 2.4);
const VIOLET = new THREE.Color(2, 0.45, 4.2);
const RED = new THREE.Color(4, 0.6, 0.25);

// ---------- camera ----------
type Shot = { pos: V3; look: V3; fov: number };
const orbit = (center: V3, ang: number, r: number, y: number): V3 => [center[0] + Math.sin(ang) * r, y, center[2] + Math.cos(ang) * r];
const mixV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

const shot = (t: number): Shot => {
  const M = magnaX(t);
  const D = danteState(t);
  if (t < 3) {
    const k = easeInOut(prog(t, 0, 3));
    return { pos: orbit([0, 0, 0], lerp(-0.95, 0.2, k), lerp(15, 12.5, k), lerp(6.5, 2.6, k)), look: [0, lerp(2.4, 1.4, k), 0], fov: 52 };
  }
  if (t < 4) {
    const k = easeOut(prog(t, 3, 4));
    return { pos: mixV([D.x - 3.7, 0.85, 2.9], [D.x - 3.1, 0.95, 2.4], k), look: [D.x, 2.0, 0], fov: 46 };
  }
  if (t < 7) {
    const k = prog(t, 4, 7);
    return { pos: orbit([M, 0, 0], lerp(0.55, 0.85, k), lerp(5.6, 5.0, k), lerp(2.0, 1.7, k)), look: [M, 1.75, 0], fov: 58 };
  }
  if (t < 9) {
    const k = prog(t, 7, 9);
    return { pos: [M - 3.0 + k * 0.3, 1.9, 1.9 - k * 0.15], look: [DANTE_HOME, 1.35, 0], fov: 42 };
  }
  if (t < 10.9) {
    const k = easeInOut(prog(t, 9, 10.9));
    return { pos: orbit([D.x, 0, 0], lerp(-1.05, -0.6, k), lerp(3.6, 3.0, k), lerp(1.1, 1.5, k)), look: [D.x, 1.75, 0], fov: 44 };
  }
  if (t < 13) {
    const k = easeInOut(prog(t, 10.9, 13));
    return { pos: [lerp(-2.5, 0, k), lerp(1.4, 17, k), lerp(5.5, 10, k)], look: [lerp(M + 0.5, 0, k), lerp(0.9, 0, k), 0], fov: lerp(50, 58, k) };
  }
  if (t < 15) {
    const k = prog(t, 13, 15);
    return { pos: [lerp(-8.9, -8.3, k), lerp(1.9, 1.7, k), lerp(3.2, 2.8, k)], look: [-1.0, 1.3, 0], fov: 50 };
  }
  if (t < 19) {
    const k = prog(t, 15, 19);
    const ang = lerp(0.45, -0.45, easeInOut(k));
    const r = t < EV.dashEnd ? lerp(7, 4.4, easeOut(prog(t, 15, EV.dashEnd))) : 4.4;
    return { pos: orbit([0, 0, 0], ang, r, 1.6), look: [0, 1.45, 0], fov: 50 - impactEnv(t) * 7 };
  }
  if (t < 20.3) {
    const k = easeIn2(prog(t, 19, 20.3));
    return { pos: mixV([M - 2.2, 0.85, 2.0], [M - 1.3, 0.95, 1.35], k), look: [lerp(1.2, 0.6, k), 1.55, 0], fov: 48 };
  }
  if (t < 21.9) {
    const k = prog(t, 20.3, 21.9);
    return { pos: [lerp(1.0, 2.6, k), lerp(1.6, 2.0, k), lerp(6.5, 9.5, easeOut(k))], look: [lerp(0.4, D.x * 0.75, easeOut(k)), 1.3 + D.y * 0.4, 0], fov: 54 };
  }
  const k = easeInOut(prog(t, 21.9, 23.3));
  return { pos: mixV([M + 2.6, 0.9, 2.6], [M + 2.0, 1.0, 1.9], k), look: [M, 1.55, 0], fov: 44 };
};
const easeIn2 = (x: number) => x * x;

const CameraRig: React.FC<{ t: number }> = ({ t }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    const s = shot(t);
    const e = Math.min(1.3, impactEnv(t)) + crushAmount(t) * 0.12;
    const n = (k: number) => Math.sin(t * 61 + k) * 0.6 + Math.sin(t * 37 + k * 2.3) * 0.4;
    const amp = 0.09 * e;
    camera.position.set(s.pos[0] + n(1) * amp, s.pos[1] + n(2) * amp, s.pos[2] + n(3) * amp);
    camera.lookAt(s.look[0] + n(4) * amp * 0.6, s.look[1] + n(5) * amp * 0.6, s.look[2]);
    camera.fov = s.fov;
    camera.near = 0.05;
    camera.far = 600;
    camera.updateProjectionMatrix();
  });
  return null;
};

// ---------- post ----------
const Post: React.FC<{ t: number }> = ({ t }) => {
  const ca = useRef<ChromaticAberrationEffect>(null);
  const off = useMemo(() => new THREE.Vector2(0.0006, 0.0006), []);
  const e = impactEnv(t);
  useLayoutEffect(() => {
    if (ca.current) ca.current.offset.set(0.0006 + e * 0.006, 0.0004 + e * 0.004);
  });
  return (
    // multisampling must stay 0: with MSAA the composer renders black in Remotion's headless Chrome. SMAA does the anti-aliasing instead.
    <EffectComposer multisampling={0}>
      <SMAA />
      <Bloom mipmapBlur intensity={0.9} luminanceThreshold={1.0} luminanceSmoothing={0.25} radius={0.78} />
      <ChromaticAberration ref={ca as never /* upstream ref type is wrong */} offset={off} radialModulation={false} modulationOffset={0} />
      <Vignette offset={0.22} darkness={0.78} />
      <Noise opacity={0.045} blendFunction={BlendFunction.OVERLAY} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
};

// ---------- the fight ----------
const fireStart = (i: number, M: number): V3 => [M + 0.85, 1.5, i % 2 ? -0.28 : 0.28];
const fireTarget = (i: number): V3 => [DANTE_HOME - 0.3, 1.55, i % 2 ? 0.12 : -0.12];
const firePath = (i: number, M: number) => (tt: number): V3 => {
  const k = clamp01((tt - FIRE_LAUNCH[i]) / FIRE_FLIGHT);
  const a = fireStart(i, M);
  const b = fireTarget(i);
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * 0.35, lerp(a[2], b[2], k) + Math.sin(k * Math.PI) * (i % 2 ? -0.5 : 0.5)];
};

const magnaAura = (t: number) => {
  let a = 0.35;
  a += 1.2 * Math.exp(-Math.max(0, t - EV.breakFree) * 2.5) * (t >= EV.breakFree ? 1 : 0);
  if (t >= EV.breakFree && t < 9) a += 0.35;
  a += 0.4 * prog(t, EV.slam, EV.slam + 0.3) * (1 - prog(t, 14, 15));
  if (t >= EV.dash && t < EV.windup) a += 0.45;
  a += 1.3 * prog(t, EV.windup, EV.lunge) * (1 - prog(t, EV.impact + 0.3, EV.landed));
  return a * (1 - crushAmount(t) * 0.8);
};
const danteAura = (t: number) => 0.55 + 0.6 * crushAmount(t) + 0.8 * prog(t, EV.regenStart, EV.regenStart + 0.4) * (1 - prog(t, EV.regenEnd - 0.3, EV.regenEnd)) - 0.4 * prog(t, EV.impact, EV.landed);

export const Scene: React.FC<{ t: number; post?: boolean }> = ({ t, post = true }) => {
  const M = magnaX(t);
  const D = danteState(t);
  const mPose = poseAt(MAGNA_KEYS, t, 0, 1 - crushAmount(t));
  const dPose = poseAt(DANTE_KEYS, t, 1.7, t > EV.impact ? 0 : 1);
  const mA = magnaAura(t);
  const dA = Math.max(0, danteAura(t));
  const regen = prog(t, EV.regenStart, EV.regenStart + 0.3) * (1 - prog(t, EV.regenEnd - 0.2, EV.regenEnd + 0.2));
  const crush = crushAmount(t);
  const e = impactEnv(t);

  // where Magna's right fist is during the final punch
  const fist: V3 =
    t < EV.lunge
      ? mixV([M + 0.25, 1.35, 0.1], [M - 0.35, 1.3, 0.42], easeInOut(prog(t, EV.windup, EV.windup + 0.5)))
      : mixV([M - 0.35, 1.3, 0.42], [M + 0.8, 1.5, 0.1], easeInOut(prog(t, EV.lunge, EV.lunge + 0.25)));
  const fistPower = prog(t, EV.windup + 0.2, EV.lunge) * (1 - prog(t, EV.impact + 0.05, EV.impact + 0.25));

  // ----- particles -----
  const pb = useMemo(() => new PB(), []);
  pb.n = 0;
  ambientEmbers(pb, t, 1 + e * 0.5);
  aura(pb, t, M, 0, EMBER, HOT, mA, 100, 110, 2.3, 0.45);
  if (D.fall < 0.5) aura(pb, t, D.x, 0, PURP, [3, 2.4, 6], dA, 500, 100, 2.7, 0.5);
  inflow(pb, t, [M, 3.5, 0], crush, PURP, 900, 170, 3.2);
  groundBurst(pb, t, EV.crush, M, 0, 160, 4.5, 1.1, [0.9, 0.4, 1.4], 1200);
  burst(pb, t, EV.breakFree, [M, 1.2, 0], 320, 8, 1.2, EMBER, 1300, 2.5, 0.1);
  groundBurst(pb, t, EV.breakFree, M, 0, 160, 7, 1.0, EMBER, 1400);
  FIRE_LAUNCH.forEach((l, i) => {
    if (t >= l && t < l + FIRE_FLIGHT + 0.5) trail(pb, t, l, FIRE_FLIGHT, firePath(i, M), 1500 + i * 100);
    burst(pb, t, FIRE_HITS[i], fireTarget(i), 160, 6, 0.9, EMBER, 1800 + i * 50, 3, 0.09);
  });
  if (regen > 0) inflow(pb, t, [D.x, 1.5, 0], regen, [3.2, 0.35, 0.55], 2100, 150, 2.4);
  groundBurst(pb, t, EV.slam, M + 0.6, 0, 220, 9, 1.2, EMBER, 2300);
  if (t > EV.ringStart) {
    const on = prog(t, EV.ringStart, EV.ringEnd);
    for (let i = 0; i < 140; i++) {
      const L = 0.8 + h(i * 2.1) * 0.6;
      const ph = t / L + h(i * 1.7);
      const cyc = Math.floor(ph);
      const age = ph - cyc;
      const u = h(i * 3.9 + cyc * 7.1);
      if (u > on) continue;
      const a = u * TAU + t * 0.12;
      pb.push(Math.cos(a) * 6, 0.5 + age * 1.6, Math.sin(a) * 6, CHAIN, 0.08 * (1 - age) + 0.02, Math.sin(age * Math.PI) * 0.9);
    }
  }
  burst(pb, t, EV.equalize, [M, 1.4, 0], 140, 5, 0.9, CHAIN, 2500);
  burst(pb, t, EV.equalize, [D.x, 1.5, 0], 140, 5, 0.9, CHAIN, 2600);
  CLASH.forEach((c, i) => burst(pb, t, c.t, [0, c.y, c.z], 170, 6.5, 0.8, c.by === 'm' ? EMBER : PURP, 2700 + i * 40, 3.5, 0.08));
  vortex(pb, t, fist, fistPower * 1.2, 3000);
  if (t > EV.lunge && t < EV.impact) trail(pb, t, EV.lunge, EV.impact - EV.lunge, () => fist, 3100);
  burst(pb, t, EV.impact, [0.15, 1.5, 0], 700, 13, 1.8, EMBER, 3200, 2, 0.12);
  groundBurst(pb, t, EV.impact, 0.2, 0, 320, 11, 1.4, EMBER, 3400);
  groundBurst(pb, t, EV.landed - 0.05, 9.5, 0, 140, 3.5, 1.2, [1.0, 0.5, 0.6], 3600);

  const mChest: V3 = [M + 0.15, 1.35, 0];
  const dChest: V3 = [D.x - 0.15, 1.5 + D.y, 0];

  // ----- lights -----
  const fireLights = FIRE_LAUNCH.map((l, i) => (t >= l && t < l + FIRE_FLIGHT ? firePath(i, M)(t) : null)).find(Boolean) ?? null;
  const flash =
    FIRE_HITS.reduce((a, f) => a + Math.exp(-Math.max(0, t - f) * 9) * (t >= f ? 1 : 0), 0) * 22 +
    Math.exp(-Math.max(0, t - EV.impact) * 3) * (t >= EV.impact ? 1 : 0) * 220 +
    CLASH.reduce((a, c) => a + Math.exp(-Math.max(0, t - c.t) * 12) * (t >= c.t ? 1 : 0), 0) * 18;
  const flashPos: V3 = t >= EV.impact ? [0.2, 1.6, 0.8] : t >= 15 ? [0, 1.5, 0.8] : [DANTE_HOME - 0.6, 1.6, 0.8];

  return (
    <>
      <CameraRig t={t} />
      <Arena />
      <hemisphereLight args={['#5a3a7a', '#120810', 0.55]} />
      <directionalLight position={[-9, 16, -22]} intensity={2.6} color="#ff8d6e" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}>
        <orthographicCamera attach="shadow-camera" args={[-12, 12, 12, -12, 1, 60]} />
      </directionalLight>
      <directionalLight position={[6, 7, 14]} intensity={0.55} color="#7d86ff" />
      <pointLight position={[M - 0.6, 1.7, -0.9]} color="#ff7a2a" intensity={4 + mA * 16} distance={14} decay={2} />
      <pointLight position={[D.x + 0.6, 1.9 + D.y, -0.9]} color="#9b55ff" intensity={5 + dA * 18 + regen * 30} distance={14} decay={2} />
      {crush > 0 && <pointLight position={[M + 0.3, 3.3, 0.6]} color="#8a3dff" intensity={crush * 60} distance={12} decay={2} />}
      {fireLights && <pointLight position={fireLights} color="#ff8a33" intensity={45} distance={10} decay={2} />}
      {flash > 0.5 && <pointLight position={flashPos} color="#ffb070" intensity={flash} distance={25} decay={2} />}
      {fistPower > 0 && <pointLight position={fist} color="#ff7020" intensity={fistPower * 22} distance={8} decay={2} />}
      {t > EV.ringStart && <pointLight position={[0, 1.2, 0]} color="#ff4a1a" intensity={18 * prog(t, EV.ringStart, EV.ringEnd)} distance={16} decay={1.6} />}

      <Fighter look={MAGNA} pose={mPose} position={[M, 0, 0]} rotY={Math.PI / 2} t={t} glow={{ color: '#ff5a10', amount: 0.03 * mA + fistPower * 0.03 }} />
      <Fighter
        look={DANTE}
        pose={dPose}
        position={[D.x, D.y, 0]}
        rotY={-Math.PI / 2}
        fall={D.fall}
        t={t}
        glow={{ color: regen > 0 ? '#ff2d55' : '#6a20ff', amount: regen * (0.35 + 0.15 * Math.sin(t * 16)) + crush * 0.03 }}
      />

      <GravityWell t={t} x={M} />
      <Debris t={t} cx={M} />
      <Cracks t={t} t0={EV.crush} cx={M} color={VIOLET} seed={11} fadeAt={EV.breakFree} />
      <Cracks t={t} t0={EV.slam} cx={M + 0.6} color={ORANGE} seed={33} reach={3.5} fadeAt={13.5} />
      <Cracks t={t} t0={EV.impact} cx={0.3} color={ORANGE} seed={77} count={14} reach={6.5} />

      {FIRE_LAUNCH.map((l, i) =>
        t >= l && t < l + FIRE_FLIGHT ? <EnergyBall key={i} pos={firePath(i, M)(t)} radius={0.3 + Math.sin((t - l) * 40) * 0.015} t={t * 2} heat={0.95} disp={0.12} /> : null,
      )}
      {FIRE_HITS.map((f, i) => (
        <Explosion key={i} t={t} t0={f} pos={fireTarget(i)} size={0.8} dur={0.45} />
      ))}
      <Explosion t={t} t0={EV.breakFree} pos={[M, 1.2, 0]} size={1.9} dur={0.5} />
      {CLASH.map((c, i) => (
        <Explosion key={i} t={t} t0={c.t} pos={[0, c.y, c.z]} size={0.36} dur={0.2} pal={c.by === 'm' ? undefined : VOID} smoke={false} />
      ))}
      {fistPower > 0.02 && <EnergyBall pos={fist} radius={0.2 + fistPower * 0.12} t={t * 2.5} heat={0.9} disp={0.15} alpha={Math.min(1, fistPower * 1.5)} />}
      <Explosion t={t} t0={EV.impact} pos={[0.15, 1.5, 0]} size={2.4} dur={0.7} />
      <Explosion t={t} t0={EV.impact + 0.08} pos={[1.3, 1.2, 0]} size={1.5} dur={0.6} pal={BLOOD} />

      <Shockwave t={t} t0={EV.crush} pos={[M, 0.04, 0]} maxR={4.5} dur={0.7} color={VIOLET} ground />
      <Shockwave t={t} t0={EV.breakFree} pos={[M, 0.05, 0]} maxR={7} dur={0.8} color={ORANGE} ground />
      {FIRE_HITS.map((f, i) => (
        <Shockwave key={i} t={t} t0={f} pos={fireTarget(i)} maxR={1.7} dur={0.35} color={ORANGE} />
      ))}
      <Shockwave t={t} t0={EV.slam} pos={[M + 0.6, 0.05, 0]} maxR={9} dur={1.0} color={ORANGE} ground />
      <Shockwave t={t} t0={EV.equalize} pos={[0, 0.06, 0]} maxR={13} dur={1.1} color={RED} ground thick={0.04} />
      {CLASH.map((c, i) => (
        <Shockwave key={i} t={t} t0={c.t} pos={[0, c.y, c.z]} maxR={1.9} dur={0.32} color={c.by === 'm' ? WHITE_HOT : VIOLET} />
      ))}
      <Shockwave t={t} t0={EV.impact} pos={[0.2, 1.5, 0]} maxR={7} dur={0.8} color={WHITE_HOT} thick={0.05} />
      <Shockwave t={t} t0={EV.impact} pos={[0.2, 0.06, 0]} maxR={18} dur={1.3} color={ORANGE} ground thick={0.03} />
      <Shockwave t={t} t0={EV.impact + 0.12} pos={[0.2, 0.06, 0]} maxR={11} dur={1.1} color={WHITE_HOT} ground thick={0.04} />

      <SoulChain t={t} a={mChest} b={dChest} />
      <Particles pb={pb} />
      {post && <Post t={t} />}
    </>
  );
};
