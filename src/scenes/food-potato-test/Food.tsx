import React, { useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { createDeskWoodTextures } from '../world-in-relic/materials';
import {
  BUTTER,
  FLOOR_Y,
  buildButterBase,
  buildHeightField,
  buildPlateGeometry,
  buildPotatoGeometry,
  buildSideProfile,
  meltButter,
} from './geometry';

export type FoodState = {
  /** butter height above its resting spot (drop-in) */
  butterDrop: number;
  /** 0..1 squash on landing */
  squash: number;
  /** 0..1 how melted the butter is */
  melt: number;
  /** 0..1 progress of the butter streams running down each cut line */
  drips: [number, number, number, number];
  /** seconds since the chives + salt sprinkle started (negative = not yet) */
  sprinkleT: number;
  /** seconds, for sparkles */
  t: number;
};

export const POTATO_Y = -FLOOR_Y + 0.012;
export const POTATO_YAW = 0.35;
const DRIP_ANGLES = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
const DRIP_TOPS = [0.26, 0.24, 0.26, 0.24];

const rnd = (i: number, s = 0) => {
  const x = Math.sin(i * 91.7 + s * 47.3 + 13.1) * 43758.5453;
  return x - Math.floor(x);
};

// ---------------------------------------------------------------------------
// Environment: a small warm restaurant room baked into a PMREM so every glossy
// surface (butter, plate, wet flesh) has something rich to reflect.
// ---------------------------------------------------------------------------
export const RestaurantEnvironment: React.FC = () => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const env = new THREE.Scene();
    const room = new THREE.Mesh(new THREE.BoxGeometry(24, 12, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.06, 0.035, 0.02), side: THREE.BackSide }));
    room.position.y = 4;
    env.add(room);
    const emit = (w: number, h: number, rgb: [number, number, number], p: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb), side: THREE.DoubleSide }));
      m.position.set(...p);
      m.lookAt(0, 0.5, 0);
      env.add(m);
    };
    emit(7, 4, [7.5, 6.2, 4.6], [-5, 6.5, 5]); // big warm softbox, key side
    emit(10, 1.6, [3.2, 3.0, 2.7], [1, 4.5, -8]); // rim strip behind
    emit(4, 3, [1.2, 0.85, 0.55], [7, 2.5, 3]); // soft fill from the right
    emit(30, 30, [0.22, 0.12, 0.06], [0, -1.5, 0]); // warm table bounce
    for (let i = 0; i < 9; i++) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.6, 0.9) }));
      lamp.position.set(-9 + i * 2.2, 3.2 + (i % 3) * 0.7, -10);
      env.add(lamp);
    }
    const pmrem = new THREE.PMREMGenerator(gl);
    const rt = pmrem.fromScene(env, 0.035);
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.95;
    return () => {
      scene.environment = null;
      rt.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
};

// ---------------------------------------------------------------------------
// Potato material: vertex colours + a butter "wetness" field driven by uniforms
// ---------------------------------------------------------------------------
function makePotatoMaterial() {
  const uniforms = {
    uMelt: { value: 0 },
    uDrips: { value: new THREE.Vector4() },
  };
  const mat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.62,
    sheen: 0.55,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color('#ffe7b0'),
    clearcoat: 1,
    clearcoatRoughness: 0.06,
  });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aFlesh;
attribute float aCrev;
varying float vFlesh;
varying float vCrev;
varying vec3 vLocal;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vFlesh = aFlesh;
vCrev = aCrev;
vLocal = position;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uMelt;
uniform vec4 uDrips;
varying float vFlesh;
varying float vCrev;
varying vec3 vLocal;
float wetAmt = 0.0;
float dripLine(float ang, float target, float progress, float yTop) {
  float tw = target + 0.05 * sin(vLocal.y * 23.0 + target * 3.0) + 0.025 * sin(vLocal.y * 51.0);
  float d = abs(atan(sin(ang - tw), cos(ang - tw)));
  float w = 0.05 * (0.4 + 0.6 * smoothstep(-0.3, yTop, vLocal.y)) * (0.8 + 0.4 * sin(vLocal.y * 37.0 + target));
  float yFront = yTop - progress * 0.52;
  return exp(-pow(d / w, 2.0)) * smoothstep(yFront - 0.01, yFront + 0.025, vLocal.y) * step(0.001, progress);
}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  float d = length(vLocal.xz);
  float poolR = 0.34 * uMelt;
  float pool = smoothstep(poolR, poolR - 0.08, d) * smoothstep(0.08, 0.4, vLocal.y);
  float flow = vCrev * smoothstep(0.66 * uMelt, 0.66 * uMelt - 0.12, d);
  float ang = atan(vLocal.z, vLocal.x);
  float drip = dripLine(ang, 0.0, uDrips.x, 0.26) + dripLine(ang, 1.5708, uDrips.y, 0.24)
             + dripLine(ang, 3.1416, uDrips.z, 0.26) + dripLine(ang, -1.5708, uDrips.w, 0.24);
  drip *= (1.0 - vFlesh);
  wetAmt = clamp(max(max(pool, flow), drip), 0.0, 1.0);
  // butter-soaked flesh turns deeper gold
  vec3 soaked = diffuseColor.rgb * vec3(1.05, 0.88, 0.5) + vec3(0.08, 0.05, 0.0);
  soaked = mix(soaked, vec3(0.92, 0.62, 0.16), (1.0 - vFlesh) * 0.75); // butter running over the skin
  diffuseColor.rgb = mix(diffuseColor.rgb, soaked, wetAmt * 0.85);
}`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
roughnessFactor = mix(mix(0.58, 0.52, vFlesh), 0.06, wetAmt);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
// fake subsurface glow: steamed flesh never goes muddy in shadow
totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.8, 0.48) * (0.12 * vFlesh + 0.06 * wetAmt);`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
material.clearcoat = wetAmt;
material.sheenColor *= vFlesh * (1.0 - wetAmt);`,
      );
  };
  mat.customProgramCacheKey = () => 'food-potato-v1';
  return { mat, uniforms };
}

// ---------------------------------------------------------------------------
// Toppings
// ---------------------------------------------------------------------------
type Topping = { x: number; z: number; y: number; yaw: number; tilt: number; delay: number; spin: number };

function scatter(count: number, seed: number, rMin: number, rMax: number, hf: (x: number, z: number) => number, delaySpread: number): Topping[] {
  const out: Topping[] = [];
  let i = 0;
  while (out.length < count && i < count * 20) {
    i++;
    const a = rnd(i, seed) * Math.PI * 2;
    const r = rMin + Math.sqrt(rnd(i, seed + 1)) * (rMax - rMin);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r * 0.85;
    const y = hf(x, z);
    if (y < 0.27) continue; // only on the fluffy top
    out.push({ x, z, y, yaw: rnd(i, seed + 2) * Math.PI * 2, tilt: (rnd(i, seed + 3) - 0.5) * 0.5, delay: rnd(i, seed + 4) * delaySpread, spin: (rnd(i, seed + 5) - 0.5) * 14 });
  }
  return out;
}

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpE = new THREE.Euler();
const tmpS = new THREE.Vector3();
const tmpP = new THREE.Vector3();

function placeFalling(mesh: THREE.InstancedMesh, items: Topping[], tSince: number, lift: number, scale: [number, number, number]) {
  items.forEach((it, i) => {
    const tt = tSince - it.delay;
    if (tt < 0) {
      tmpM.makeScale(0, 0, 0);
      mesh.setMatrixAt(i, tmpM);
      return;
    }
    const fallT = 0.42;
    const k = Math.min(1, tt / fallT);
    const h = lift * (1 - k * k);
    const bounce = tt > fallT ? 0.01 * Math.abs(Math.sin((tt - fallT) * 18)) * Math.exp(-(tt - fallT) * 9) : 0;
    const spin = it.spin * Math.max(0, fallT - tt);
    tmpE.set(it.tilt + spin * 0.3, it.yaw + spin, Math.PI / 2 + spin * 0.2);
    tmpQ.setFromEuler(tmpE);
    tmpP.set(it.x, it.y + h + bounce, it.z);
    tmpS.set(...scale);
    tmpM.compose(tmpP, tmpQ, tmpS);
    mesh.setMatrixAt(i, tmpM);
  });
  mesh.instanceMatrix.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// Sparkle texture (anime "kira")
// ---------------------------------------------------------------------------
function makeSparkleTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.12, 'rgba(255,246,214,0.85)');
  g.addColorStop(0.4, 'rgba(255,220,140,0.12)');
  g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  for (const rot of [0, Math.PI / 2]) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(-124, 0);
    ctx.quadraticCurveTo(0, 7, 124, 0);
    ctx.quadraticCurveTo(0, -7, -124, 0);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const Sparkle: React.FC<{ tex: THREE.Texture; p: [number, number, number]; t: number; t0: number; dur: number; size: number }> = ({ tex, p, t, t0, dur, size }) => {
  const k = (t - t0) / dur;
  if (k <= 0 || k >= 1) return null;
  const s = Math.sin(k * Math.PI) ** 1.5 * size * 1.6;
  return (
    <sprite position={p} scale={[s, s, s]}>
      <spriteMaterial map={tex} color={new THREE.Color(2.2, 2.0, 1.6)} transparent depthWrite={false} blending={THREE.AdditiveBlending} rotation={k * 0.8} toneMapped={false} />
    </sprite>
  );
};

// ---------------------------------------------------------------------------
// The dish
// ---------------------------------------------------------------------------
export const SteamedPotato: React.FC<{ s: FoodState }> = ({ s }) => {
  const data = useMemo(() => {
    const geo = buildPotatoGeometry(110);
    const hf = buildHeightField(geo);
    let topY = -9;
    for (let a = 0; a < 12; a++)
      for (const r of [0, 0.04, 0.08]) topY = Math.max(topY, hf(Math.cos(a) * r, Math.sin(a) * r));
    const profiles = DRIP_ANGLES.map((a) => buildSideProfile(geo, a));
    const { mat, uniforms } = makePotatoMaterial();

    const butter = buildButterBase();

    const chiveGeo = new THREE.CylinderGeometry(0.0135, 0.0135, 1, 12, 1, true);
    const chive = new THREE.InstancedMesh(
      chiveGeo,
      new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.1, side: THREE.DoubleSide, emissive: '#1d4a10', emissiveIntensity: 0.15 }),
      34,
    );
    const chiveItems = scatter(34, 3, 0.1, 0.36, hf, 0.55);
    chiveItems.forEach((_, i) => chive.setColorAt(i, new THREE.Color().setHSL(0.28 + rnd(i, 9) * 0.04, 0.75, 0.26 + rnd(i, 8) * 0.12)));
    chive.castShadow = true;

    const salt = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.15, clearcoat: 1 }),
      22,
    );
    const saltItems = scatter(22, 17, 0.05, 0.36, hf, 0.4);

    const pepper = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#241811', roughness: 0.85 }), 45);
    const pepperItems = scatter(45, 31, 0.03, 0.42, hf, 0);
    pepperItems.forEach((it, i) => {
      tmpQ.setFromEuler(tmpE.set(rnd(i, 1) * 3, rnd(i, 2) * 3, rnd(i, 3) * 3));
      const sz = 0.0022 + rnd(i, 4) * 0.0022;
      tmpM.compose(tmpP.set(it.x, it.y + 0.001, it.z), tmpQ, tmpS.set(sz, sz * 0.6, sz));
      pepper.setMatrixAt(i, tmpM);
    });

    return { geo, hf, topY, profiles, mat, uniforms, butter, chive, chiveItems, salt, saltItems, pepper, sparkTex: makeSparkleTexture() };
  }, []);

  // ---- per-frame updates ----
  data.uniforms.uMelt.value = s.melt;
  data.uniforms.uDrips.value.set(...s.drips);
  meltButter(data.butter.geo, data.butter.base, s.melt, s.squash);
  placeFalling(data.chive, data.chiveItems, s.sprinkleT, 0.9, [1, 0.045, 1]);
  placeFalling(data.salt, data.saltItems, s.sprinkleT + 0.15, 0.9, [0.008, 0.003, 0.007]);

  const m = s.melt;
  const butterY = data.topY - 0.022 - m * 0.03 + BUTTER.hy + s.butterDrop;
  const butterColor = new THREE.Color('#fbe5a0').lerp(new THREE.Color('#fbd060'), m);
  const butterTop = butterY + BUTTER.hy * (1 - 0.7 * m) - 0.01;

  const drops = s.drips.map((p, k) => {
    if (p <= 0.02 || p >= 0.98) return null;
    const y = DRIP_TOPS[k] - p * 0.52;
    const r = data.profiles[k](y) + 0.006;
    const a = DRIP_ANGLES[k];
    return (
      <mesh key={k} position={[Math.cos(a) * r, y - 0.012, Math.sin(a) * r]} scale={[0.013, 0.024, 0.01]} rotation={[0, -a, 0]} castShadow>
        <sphereGeometry args={[1, 24, 16]} />
        <meshPhysicalMaterial color="#ffc84a" roughness={0.04} clearcoat={1} clearcoatRoughness={0.02} emissive="#b86e00" emissiveIntensity={0.18} />
      </mesh>
    );
  });

  const sparkles: { p: [number, number, number]; t0: number; dur: number; size: number }[] = [
    { p: [0.03, butterTop + 0.02, 0.02], t0: 2.78, dur: 0.55, size: 0.16 },
    { p: [-0.07, butterTop, -0.05], t0: 4.9, dur: 0.7, size: 0.11 },
    { p: [0.16, data.hf(0.16, 0.05) + 0.02, 0.05], t0: 6.0, dur: 0.6, size: 0.1 },
    { p: [0.05, butterTop + 0.01, -0.03], t0: 8.2, dur: 0.9, size: 0.2 },
    { p: [-0.2, data.hf(-0.2, 0.08) + 0.02, 0.08], t0: 8.55, dur: 0.7, size: 0.12 },
    { p: [0.12, data.hf(0.12, -0.18) + 0.02, -0.18], t0: 8.85, dur: 0.7, size: 0.13 },
    { p: [-0.04, butterTop + 0.02, 0.06], t0: 9.2, dur: 0.6, size: 0.15 },
  ];

  return (
    <group position={[0, POTATO_Y, 0]} rotation={[0, POTATO_YAW, 0]}>
      <mesh geometry={data.geo} material={data.mat} castShadow receiveShadow />
      <mesh geometry={data.butter.geo} position={[0.01, butterY, 0.0]} rotation={[0.05, 0.35, -0.04]} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={butterColor}
          roughness={0.5 - m * 0.4}
          clearcoat={0.35 + m * 0.65}
          clearcoatRoughness={0.06}
          sheen={0.5 * (1 - m)}
          sheenColor="#fff5cf"
          emissive="#d18a12"
          emissiveIntensity={0.1 + m * 0.12}
          envMapIntensity={1.5}
        />
      </mesh>
      {drops}
      <primitive object={data.pepper} />
      <primitive object={data.chive} />
      <primitive object={data.salt} />
      {sparkles.map((sp, i) => (
        <Sparkle key={i} tex={data.sparkTex} t={s.t} {...sp} />
      ))}
    </group>
  );
};

/** World-space point at the top of the mound (for steam + camera targets). */
export const MOUND_TOP: [number, number, number] = [0, POTATO_Y + 0.5, 0];

// ---------------------------------------------------------------------------
// Plate, table, restaurant background
// ---------------------------------------------------------------------------
export const SetDressing: React.FC = () => {
  const plate = useMemo(() => buildPlateGeometry(), []);
  const wood = useMemo(() => createDeskWoodTextures('#6a3c1c', '#2a1207', 3, 3), []);
  const lamps = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        p: [-2.8 + rnd(i, 1) * 5.6, 0.15 + rnd(i, 2) * 0.9, -2.8 - rnd(i, 3) * 3.2] as [number, number, number],
        r: 0.03 + rnd(i, 4) * 0.05,
        c: new THREE.Color().setHSL(0.07 + rnd(i, 5) * 0.05, 0.9, 0.6),
        e: 3 + rnd(i, 6) * 4,
      })),
    [],
  );
  return (
    <>
      <mesh geometry={plate} castShadow receiveShadow>
        {/* dark glazed stoneware: makes the golden potato pop */}
        <meshPhysicalMaterial color="#1b1714" roughness={0.72} clearcoat={0.08} clearcoatRoughness={0.4} envMapIntensity={0.15} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.022, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshPhysicalMaterial map={wood.map} bumpMap={wood.bumpMap} bumpScale={0.6} roughness={0.5} clearcoat={0.3} clearcoatRoughness={0.3} color="#8a6448" envMapIntensity={0.4} />
      </mesh>
      {/* back wall of the restaurant */}
      <mesh position={[0, 3, -7.5]}>
        <planeGeometry args={[30, 12]} />
        <meshStandardMaterial color="#2b170b" roughness={0.9} />
      </mesh>
      {lamps.map((l, i) => (
        <mesh key={i} position={l.p}>
          <sphereGeometry args={[l.r, 16, 12]} />
          <meshBasicMaterial color={l.c.clone().multiplyScalar(l.e)} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
};
