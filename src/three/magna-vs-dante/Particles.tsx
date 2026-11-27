import { useThree } from '@react-three/fiber';
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { H, TAU, h } from './timeline';

const MAX = 12000;
type RGB = [number, number, number];

/** Flat buffer of particles for one frame: x y z r g b size alpha */
export class PB {
  a = new Float32Array(MAX * 8);
  n = 0;
  push(x: number, y: number, z: number, c: RGB, size: number, alpha: number) {
    if (this.n >= MAX || alpha <= 0.003 || size <= 0) return;
    const o = this.n++ * 8;
    this.a[o] = x; this.a[o + 1] = y; this.a[o + 2] = z;
    this.a[o + 3] = c[0]; this.a[o + 4] = c[1]; this.a[o + 5] = c[2];
    this.a[o + 6] = size; this.a[o + 7] = alpha;
  }
}

export const Particles: React.FC<{ pb: PB }> = ({ pb }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { geo, mat } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(MAX), 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(MAX), 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 1000 } },
      vertexShader: /* glsl */ `
        attribute vec3 aColor; attribute float aSize; attribute float aAlpha; uniform float uScale;
        varying vec3 vC; varying float vA;
        void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vC = aColor; vA = aAlpha;
          gl_PointSize = clamp(aSize*uScale/max(-mv.z,0.05), 0.0, 400.0); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: /* glsl */ `
        varying vec3 vC; varying float vA;
        void main(){ float r = length(gl_PointCoord-0.5)*2.0; float a = smoothstep(1.0,0.0,r); a *= a;
          gl_FragColor = vec4(vC*a*vA, 1.0); }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geo, mat };
  }, []);

  const p = geo.attributes.position.array as Float32Array;
  const c = geo.attributes.aColor.array as Float32Array;
  const s = geo.attributes.aSize.array as Float32Array;
  const al = geo.attributes.aAlpha.array as Float32Array;
  for (let i = 0; i < pb.n; i++) {
    const o = i * 8;
    p[i * 3] = pb.a[o]; p[i * 3 + 1] = pb.a[o + 1]; p[i * 3 + 2] = pb.a[o + 2];
    c[i * 3] = pb.a[o + 3]; c[i * 3 + 1] = pb.a[o + 4]; c[i * 3 + 2] = pb.a[o + 5];
    s[i] = pb.a[o + 6]; al[i] = pb.a[o + 7];
  }
  for (const k of ['position', 'aColor', 'aSize', 'aAlpha']) (geo.attributes[k] as THREE.BufferAttribute).needsUpdate = true;
  geo.setDrawRange(0, pb.n);
  mat.uniforms.uScale.value = H / (2 * Math.tan((camera.fov * Math.PI) / 360));

  return <points geometry={geo} material={mat} frustumCulled={false} renderOrder={10} />;
};

// ---------- emitters (pure functions of time, so every frame renders the same way twice) ----------
export const EMBER: RGB = [2.4, 0.75, 0.15];
export const HOT: RGB = [5, 3.2, 1.4];
export const PURP: RGB = [1.6, 0.35, 3.4];
export const PURP_HOT: RGB = [3.5, 2.4, 6];
export const CHAIN: RGB = [3.6, 0.6, 0.2];
const mixc = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export const ambientEmbers = (pb: PB, t: number, amount = 1) => {
  for (let i = 0; i < 320; i++) {
    const sp = 0.25 + h(i * 3.7) * 0.6;
    const y = (h(i * 4.1) * 9 + t * sp) % 9;
    const x = (h(i * 1.1) - 0.5) * 34 + Math.sin(t * 0.7 + i) * 0.4;
    const z = (h(i * 2.3) - 0.5) * 30 - 3 + Math.cos(t * 0.6 + i * 1.3) * 0.4;
    const tw = 0.55 + 0.45 * Math.sin(t * 4 + i * 2.1);
    pb.push(x, y, z, EMBER, 0.035 + h(i * 5.3) * 0.05, tw * (1 - y / 9) * amount);
  }
};

/** flames / energy rising around a body */
export const aura = (pb: PB, t: number, cx: number, cz: number, base: RGB, hot: RGB, strength: number, seed: number, n = 90, height = 2.2, radius = 0.42) => {
  if (strength <= 0.01) return;
  for (let i = 0; i < n; i++) {
    const L = 0.55 + h(seed + i) * 0.5;
    const ph = t / L + h(seed + i * 1.3);
    const cyc = Math.floor(ph);
    const age = ph - cyc;
    const a = h(seed + i * 7.1 + cyc * 3.3) * TAU;
    const r = radius * (0.55 + h(seed + i * 2.9 + cyc) * 0.6) * (1 - age * 0.55);
    const y = 0.05 + age * height * (0.55 + h(seed + i + cyc * 1.7) * 0.6);
    const size = (0.14 * (1 - age) + 0.03) * Math.sqrt(strength);
    pb.push(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r, mixc(hot, base, Math.min(1, age * 1.6)), size, Math.sin(age * Math.PI) * strength * 0.8);
  }
};

/** sparks flying out of a point */
export const burst = (pb: PB, t: number, t0: number, c: [number, number, number], n: number, speed: number, life: number, col: RGB, seed: number, grav = 3, size = 0.08) => {
  const age = t - t0;
  if (age < 0 || age > life) return;
  for (let i = 0; i < n; i++) {
    const u = h(seed + i * 1.7) * 2 - 1;
    const th = h(seed + i * 3.1) * TAU;
    const rr = Math.sqrt(1 - u * u);
    const sp = speed * (0.25 + h(seed + i * 5.9) * 0.75);
    const myLife = life * (0.5 + h(seed + i * 9.3) * 0.5);
    if (age > myLife) continue;
    const k = age / myLife;
    const d = sp * age * (1 - k * 0.45);
    pb.push(c[0] + rr * Math.cos(th) * d, c[1] + u * d - grav * age * age, c[2] + rr * Math.sin(th) * d, mixc(HOT, col, Math.min(1, k * 2)), size * (1 - k) + 0.015, 1 - k);
  }
};

/** a flat ring of sparks blasted outward along the ground */
export const groundBurst = (pb: PB, t: number, t0: number, cx: number, cz: number, n: number, speed: number, life: number, col: RGB, seed: number) => {
  const age = t - t0;
  if (age < 0 || age > life) return;
  for (let i = 0; i < n; i++) {
    const a = h(seed + i * 2.2) * TAU;
    const sp = speed * (0.5 + h(seed + i * 4.4) * 0.5);
    const k = age / life;
    const d = sp * age * (1 - k * 0.5);
    pb.push(cx + Math.cos(a) * d, 0.08 + h(seed + i) * 0.4 * (1 - k) + age * 0.6, cz + Math.sin(a) * d, col, 0.16 * (1 - k) + 0.03, (1 - k) * 0.9);
  }
};

/** particles sucked into a point in a spiral */
export const inflow = (pb: PB, t: number, c: [number, number, number], strength: number, col: RGB, seed: number, n = 160, radius = 3) => {
  if (strength <= 0.01) return;
  for (let i = 0; i < n; i++) {
    const L = 0.8 + h(seed + i) * 0.6;
    const ph = t / L + h(seed + i * 1.9);
    const cyc = Math.floor(ph);
    const age = ph - cyc;
    const a0 = h(seed + i * 3.3 + cyc) * TAU;
    const r = radius * (1 - age) * (0.6 + h(seed + i * 4.7 + cyc) * 0.6) + 0.35;
    const a = a0 + age * 4;
    const y = c[1] + (h(seed + i * 6.1 + cyc) - 0.5) * 2.2 * (1 - age);
    pb.push(c[0] + Math.cos(a) * r, y, c[2] + Math.sin(a) * r, mixc(col, PURP_HOT, age), 0.045 + age * 0.03, Math.sin(age * Math.PI) * strength * 0.8);
  }
};

/** fire trail behind a moving point */
export const trail = (pb: PB, t: number, t0: number, dur: number, path: (tt: number) => [number, number, number], seed: number, col: RGB = EMBER) => {
  const N = 70;
  for (let k = 0; k < N; k++) {
    const te = t0 + (k / N) * dur;
    if (te > t) break;
    const age = (t - te) / 0.45;
    if (age > 1) continue;
    const p = path(te);
    const jx = (h(seed + k * 1.3) - 0.5) * age * 0.9;
    const jy = (h(seed + k * 2.7) - 0.5) * age * 0.9 + age * 0.35;
    const jz = (h(seed + k * 4.1) - 0.5) * age * 0.9;
    pb.push(p[0] + jx, p[1] + jy, p[2] + jz, mixc(HOT, col, Math.min(1, age * 2)), 0.42 * (1 - age) + 0.04, 1 - age);
  }
};

/** swirling flame around a point (Magna's fist) */
export const vortex = (pb: PB, t: number, c: [number, number, number], strength: number, seed: number) => {
  if (strength <= 0.01) return;
  for (let i = 0; i < 140; i++) {
    const L = 0.35 + h(seed + i) * 0.3;
    const ph = t / L + h(seed + i * 2.1);
    const cyc = Math.floor(ph);
    const age = ph - cyc;
    const a = h(seed + i * 3.7 + cyc) * TAU + age * 9;
    const r = (0.15 + 0.4 * (1 - age)) * strength;
    const yy = (h(seed + i * 5.3 + cyc) - 0.5) * 0.5;
    pb.push(c[0] + Math.cos(a) * r * 0.5 - age * 0.3, c[1] + Math.sin(a) * r + yy, c[2] + Math.cos(a * 1.3) * r, mixc(HOT, EMBER, age), (0.16 * (1 - age) + 0.04) * strength, Math.sin(age * Math.PI) * strength);
  }
};
