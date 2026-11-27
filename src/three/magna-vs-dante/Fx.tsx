import React, { useMemo } from 'react';
import * as THREE from 'three';
import { BLOOD, FIRE, VOID, energyMaterial, fresnelMaterial, glowMaterial, smokeMaterial, type Palette } from './materials';
import { EV, TAU, clamp01, crushAmount, easeOut, easeOutBack, h, prog } from './timeline';

type V3 = [number, number, number];

/** turbulent energy ball */
export const EnergyBall: React.FC<{ pos: V3; radius: number; t: number; pal?: Palette; heat?: number; alpha?: number; disp?: number; glow?: THREE.Color; glowAlpha?: number }> = ({
  pos, radius, t, pal = FIRE, heat = 0.7, alpha = 1, disp = 0.18, glow, glowAlpha = 1,
}) => {
  const mat = useMemo(() => energyMaterial(pal), [pal]);
  const rim = useMemo(() => fresnelMaterial(glow ?? pal[1].clone(), 1.6), [glow, pal]);
  mat.uniforms.uTime.value = t;
  mat.uniforms.uHeat.value = heat;
  mat.uniforms.uAlpha.value = alpha;
  mat.uniforms.uDisp.value = disp;
  rim.uniforms.uIntensity.value = alpha * glowAlpha * 0.9;
  if (radius <= 0.001 || alpha <= 0.001) return null;
  return (
    <group position={pos}>
      <mesh material={mat} scale={radius} renderOrder={5}>
        <icosahedronGeometry args={[1, 5]} />
      </mesh>
      <mesh material={rim} scale={radius * 1.45} renderOrder={4}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>
    </group>
  );
};

/** expanding fire explosion + lingering smoke */
export const Explosion: React.FC<{ t: number; t0: number; pos: V3; size: number; dur?: number; pal?: Palette; smoke?: boolean }> = ({ t, t0, pos, size, dur = 0.7, pal = FIRE, smoke: withSmoke = true }) => {
  const smoke = useMemo(() => smokeMaterial(), []);
  const age = t - t0;
  if (age < 0 || age > dur + 2.5) return null;
  const k = clamp01(age / dur);
  const r = size * (0.25 + 0.75 * easeOut(k));
  smoke.uniforms.uTime.value = t;
  const sk = withSmoke ? clamp01((age - dur * 0.4) / 2.4) : 0;
  smoke.uniforms.uAlpha.value = 0.75 * Math.sin(Math.min(1, sk * 1.2) * Math.PI) * (sk > 0 ? 1 : 0);
  return (
    <>
      {k < 1 && <EnergyBall pos={pos} radius={r} t={t + t0 * 3} pal={pal} heat={0.85 - k * 0.75} alpha={0.75 * (1 - k * k)} glowAlpha={0.5} disp={0.25 + k * 0.2} />}
      {sk > 0 && (
        <mesh material={smoke} position={[pos[0], pos[1] + sk * size * 0.9, pos[2]]} scale={size * (0.8 + sk * 0.9)} renderOrder={3}>
          <icosahedronGeometry args={[1, 4]} />
        </mesh>
      )}
    </>
  );
};

/** ring shockwave. `ground`: flat on the floor, otherwise faces the X axis (between the fighters). */
export const Shockwave: React.FC<{ t: number; t0: number; pos: V3; maxR: number; dur: number; color: THREE.Color; ground?: boolean; thick?: number }> = ({ t, t0, pos, maxR, dur, color, ground, thick = 0.08 }) => {
  const mat = useMemo(() => glowMaterial(color.clone()), [color]);
  const age = t - t0;
  if (age < 0 || age > dur) return null;
  const k = age / dur;
  const r = maxR * easeOut(k) + 0.05;
  mat.opacity = (1 - k) * (1 - k);
  return (
    <mesh position={pos} rotation={ground ? [-Math.PI / 2, 0, 0] : [0, Math.PI / 2, 0]} scale={[r, r, 1]} material={mat} renderOrder={6}>
      <ringGeometry args={[1 - thick, 1, 96]} />
    </mesh>
  );
};

/** Dante's gravity: a black singularity over Magna, pressing him into the ground */
export const GravityWell: React.FC<{ t: number; x: number }> = ({ t, x }) => {
  const core = useMemo(() => new THREE.MeshBasicMaterial({ color: '#000000' }), []);
  const rim = useMemo(() => fresnelMaterial(new THREE.Color(2.2, 0.5, 4.5), 2.2), []);
  const ringMat = useMemo(() => glowMaterial(new THREE.Color(1.6, 0.35, 3.6)), []);
  const beamMat = useMemo(() => fresnelMaterial(new THREE.Color(0.9, 0.2, 2.2), 1.5), []);
  const floorMat = useMemo(() => glowMaterial(new THREE.Color(1.4, 0.25, 3.2)), []);
  const shell = useMemo(() => energyMaterial(VOID), []);
  const form = easeOutBack(prog(t, EV.wellForm, EV.crush));
  const gone = prog(t, EV.breakFree - 0.1, EV.breakFree + 0.15);
  const s = form * (1 - gone);
  if (s <= 0.001) return null;
  const crush = crushAmount(t);
  const pulse = 1 + Math.sin(t * 18) * 0.04 * crush;
  shell.uniforms.uTime.value = t * 1.5;
  shell.uniforms.uHeat.value = 0.55;
  shell.uniforms.uAlpha.value = 0.55 * s;
  shell.uniforms.uDisp.value = 0.25;
  rim.uniforms.uIntensity.value = 1.4 * s;
  beamMat.uniforms.uIntensity.value = 0.7 * crush;
  ringMat.opacity = s;
  floorMat.opacity = crush * (0.6 + 0.4 * Math.sin(t * 14));
  const y = 3.5;
  return (
    <group>
      <group position={[x, y, 0]} scale={s * pulse}>
        <mesh material={core}>
          <sphereGeometry args={[0.55, 32, 24]} />
        </mesh>
        <mesh material={rim} scale={0.66} renderOrder={4}>
          <sphereGeometry args={[1, 32, 24]} />
        </mesh>
        <mesh material={shell} scale={0.85} renderOrder={5}>
          <icosahedronGeometry args={[1, 5]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} material={ringMat} rotation={[Math.PI / 2 + Math.sin(t * 0.9 + i * 2) * 0.5, t * (1.4 + i * 0.6), i * 0.7]}>
            <torusGeometry args={[1.1 + i * 0.42, 0.018, 8, 96]} />
          </mesh>
        ))}
      </group>
      {/* pressure column */}
      <mesh material={beamMat} position={[x, y / 2, 0]} renderOrder={4}>
        <cylinderGeometry args={[0.55, 1.15, y, 40, 1, true]} />
      </mesh>
      {/* glowing sigil on the floor */}
      <mesh material={floorMat} position={[x, 0.03, 0]} rotation={[-Math.PI / 2, 0, t * 0.8]} renderOrder={2}>
        <ringGeometry args={[1.25, 1.35, 64]} />
      </mesh>
      <mesh material={floorMat} position={[x, 0.03, 0]} rotation={[-Math.PI / 2, 0, -t * 1.3]} renderOrder={2}>
        <ringGeometry args={[0.85, 0.9, 6]} />
      </mesh>
    </group>
  );
};

/** rocks that rise into the gravity field, then drop */
export const Debris: React.FC<{ t: number; cx: number }> = ({ t, cx }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a2430', roughness: 0.95, emissive: new THREE.Color(0.25, 0.05, 0.5), emissiveIntensity: 0 }), []);
  const rocks = useMemo(
    () => Array.from({ length: 34 }, (_, i) => ({ a: h(i * 3.1) * TAU, r: 1.2 + h(i * 5.7) * 4.2, top: 0.8 + h(i * 7.9) * 3.4, size: 0.06 + Math.pow(h(i * 2.3), 2) * 0.28, spin: (h(i * 9.1) - 0.5) * 6, delay: h(i * 4.4) * 0.6 })),
    [],
  );
  const start = EV.crush;
  if (t < start) return null;
  mat.emissiveIntensity = 1.5 * crushAmount(t);
  return (
    <>
      {rocks.map((rk, i) => {
        const up = easeOut(prog(t, start + rk.delay, start + rk.delay + 1.2));
        const fallT = Math.max(0, t - (EV.breakFree + rk.delay * 0.2));
        let y = 0.1 + up * rk.top + Math.sin(t * 2 + i) * 0.08 * up;
        if (fallT > 0) y = Math.max(rk.size * 0.6, y - 4.9 * fallT * fallT);
        const a = rk.a + up * 0.4 + (fallT > 0 ? 0 : t * 0.15);
        return (
          <mesh key={i} material={mat} position={[cx + Math.cos(a) * rk.r, y, Math.sin(a) * rk.r]} rotation={[t * rk.spin * up, t * rk.spin * 0.7 * up, i]} scale={rk.size} castShadow>
            <dodecahedronGeometry args={[1, 0]} />
          </mesh>
        );
      })}
    </>
  );
};

/** glowing cracks spreading through the floor */
export const Cracks: React.FC<{ t: number; t0: number; cx: number; cz?: number; color: THREE.Color; seed: number; count?: number; reach?: number; fadeAt?: number }> = ({ t, t0, cx, cz = 0, color, seed, count = 10, reach = 4.5, fadeAt = 99 }) => {
  const mat = useMemo(() => glowMaterial(color.clone()), [color]);
  const segs = useMemo(() => {
    const out: { x: number; z: number; len: number; ang: number; d: number }[] = [];
    for (let c = 0; c < count; c++) {
      let ang = (c / count) * TAU + (h(seed + c) - 0.5) * 0.5;
      let x = 0;
      let z = 0;
      let d = 0;
      const n = 8 + Math.floor(h(seed + c * 3.3) * 7);
      for (let i = 0; i < n && d < reach; i++) {
        ang += (h(seed + c * 17 + i * 1.3) - 0.5) * 0.9;
        const len = 0.25 + h(seed + c * 5 + i) * 0.35;
        out.push({ x: x + (Math.cos(ang) * len) / 2, z: z + (Math.sin(ang) * len) / 2, len, ang, d: d / reach });
        x += Math.cos(ang) * len;
        z += Math.sin(ang) * len;
        d += len;
      }
    }
    return out;
  }, [count, reach, seed]);
  const grow = prog(t, t0, t0 + 0.45);
  if (grow <= 0) return null;
  const fade = 1 - prog(t, fadeAt, fadeAt + 1.5);
  if (fade <= 0) return null;
  mat.opacity = fade * (0.85 + 0.15 * Math.sin(t * 20));
  return (
    <group position={[cx, 0.025, cz]}>
      {segs.map((s, i) =>
        s.d <= grow ? (
          <mesh key={i} material={mat} position={[s.x, 0, s.z]} rotation={[-Math.PI / 2, 0, -s.ang]} renderOrder={2}>
            <planeGeometry args={[s.len * 1.02, 0.05 * (1 - s.d * 0.7)]} />
          </mesh>
        ) : null,
      )}
    </group>
  );
};

// ---------- Soul Chain Deathmatch ----------
const RING_R = 6;
const LINK = 0.36;
const RING_LINKS = Math.floor((TAU * RING_R) / LINK);

export const SoulChain: React.FC<{ t: number; a: V3; b: V3 }> = ({ t, a, b }) => {
  const linkMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a0d06', metalness: 0.9, roughness: 0.25, emissive: new THREE.Color(3.2, 0.5, 0.15), emissiveIntensity: 0, toneMapped: false }), []);
  const runeMat = useMemo(() => glowMaterial(new THREE.Color(3, 0.45, 0.15)), []);
  const linkGeo = useMemo(() => new THREE.TorusGeometry(0.13, 0.035, 8, 20), []);
  const ring = useMemo(() => new THREE.InstancedMesh(linkGeo, linkMat, RING_LINKS), [linkGeo, linkMat]);
  const bridge = useMemo(() => new THREE.InstancedMesh(linkGeo, linkMat, 60), [linkGeo, linkMat]);

  // the chain shatters when the final punch lands
  const on = prog(t, EV.ringStart, EV.ringEnd) * (1 - prog(t, EV.impact, EV.impact + 0.5));
  if (on <= 0) return null;
  const flare = Math.exp(-Math.max(0, t - EV.equalize) * 2.5) * (t >= EV.equalize ? 1 : 0);
  linkMat.emissiveIntensity = 0.55 + 0.25 * Math.sin(t * 6) + flare * 1.5;
  runeMat.opacity = Math.min(1, on * 1.5) * (0.6 + 0.2 * Math.sin(t * 3)) + flare * 0.5;

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const sc = new THREE.Vector3();
  const p = new THREE.Vector3();
  // ring of chain floating around the arena
  for (let i = 0; i < RING_LINKS; i++) {
    const u = i / RING_LINKS;
    const appear = clamp01((on - u * 0.8) * 6);
    const ang = u * TAU + t * 0.12;
    const y = 0.55 + Math.sin(ang * 3 + t * 2) * 0.12;
    p.set(Math.cos(ang) * RING_R, y, Math.sin(ang) * RING_R);
    // torus lies in XY with its long side on local X: point local X along the tangent, twist every other link
    e.set(i % 2 ? Math.PI / 2 : 0, -(ang + Math.PI / 2), 0, 'YXZ');
    q.setFromEuler(e);
    sc.set(1.35 * appear, 1 * appear, 1 * appear);
    m.compose(p, q, sc);
    ring.setMatrixAt(i, m);
  }
  ring.instanceMatrix.needsUpdate = true;

  // chain binding the two fighters chest to chest
  const link = prog(t, EV.linkStart, EV.linkEnd);
  const dx = b[0] - a[0];
  const dist = Math.hypot(dx, b[1] - a[1], b[2] - a[2]);
  const n = Math.min(60, Math.max(2, Math.floor(dist / (LINK * 0.8))));
  bridge.count = n;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const fromEnd = Math.min(u, 1 - u) * 2; // grows from both fighters toward the middle
    const vis = clamp01((link - fromEnd) * 5);
    const sag = Math.sin(u * Math.PI) * (0.35 * Math.min(1, dist / 4)) - Math.sin(u * Math.PI) * Math.sin(t * 3) * 0.05;
    p.set(a[0] + dx * u, a[1] + (b[1] - a[1]) * u - sag, a[2] + (b[2] - a[2]) * u);
    e.set(i % 2 ? Math.PI / 2 : 0, 0, 0, 'XYZ');
    q.setFromEuler(e);
    sc.set(vis * 1.35, vis, vis);
    m.compose(p, q, sc);
    bridge.setMatrixAt(i, m);
  }
  bridge.instanceMatrix.needsUpdate = true;

  const ticks = 48;
  return (
    <group>
      <primitive object={ring} />
      {link > 0 && t < EV.impact && <primitive object={bridge} />}
      {/* magic circle on the floor */}
      <group rotation={[-Math.PI / 2, 0, t * 0.15]} position={[0, 0.02, 0]}>
        <mesh material={runeMat} renderOrder={2}>
          <ringGeometry args={[RING_R + 0.25, RING_R + 0.38, 128, 1, 0, TAU * on]} />
        </mesh>
        <mesh material={runeMat} renderOrder={2}>
          <ringGeometry args={[RING_R - 0.55, RING_R - 0.48, 128, 1, Math.PI, TAU * on]} />
        </mesh>
        <mesh material={runeMat} renderOrder={2}>
          <ringGeometry args={[RING_R * 0.45, RING_R * 0.45 + 0.06, 6, 1, 0, TAU * clamp01(on * 1.4 - 0.3)]} />
        </mesh>
        {Array.from({ length: ticks }, (_, i) => {
          const u = i / ticks;
          if (u > on) return null;
          const ang = u * TAU;
          const r = RING_R - 0.05;
          return (
            <mesh key={i} material={runeMat} position={[Math.cos(ang) * r, Math.sin(ang) * r, 0]} rotation={[0, 0, ang]} renderOrder={2}>
              <planeGeometry args={[i % 3 ? 0.18 : 0.38, 0.05]} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

export { BLOOD, FIRE, VOID };
