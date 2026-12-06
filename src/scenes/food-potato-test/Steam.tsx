import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const vert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const frag = /* glsl */ `
varying vec2 vUv;
uniform float uTime;
uniform float uSeed;
uniform float uOpacity;
uniform float uAge;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    s += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return s;
}

void main() {
  vec2 c = vUv - vec2(0.5, 0.42);
  c.x *= 2.1;
  float body = 1.0 - smoothstep(0.08, 0.5, length(c));
  body *= smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y));

  vec2 q = vUv * vec2(2.0, 1.5) + vec2(uSeed * 3.1, -mod(uTime, 40.0) * 0.32);
  vec2 w = vec2(fbm(q + vec2(0.0, uTime * 0.1)), fbm(q + vec2(5.2, 1.3 - uTime * 0.07)));
  float n = fbm(q + 1.9 * w);
  float wisp = smoothstep(0.44 + uAge * 0.08, 0.78, n);
  float a = body * wisp * uOpacity;
  vec3 col = mix(vec3(0.93, 0.9, 0.86), vec3(1.08, 1.05, 1.0), n);
  gl_FragColor = vec4(col, a);
}
`;

type Plume = { seed: number; offset: number; life: number; jx: number; jz: number; sway: number; size: number };

/** Rising, curling steam: a stack of camera-facing noise cards. Fully driven by time, so every frame is reproducible. */
export const Steam: React.FC<{ t: number; origin: [number, number, number]; camPos: [number, number, number]; strength: number }> = ({ t, origin, camPos, strength }) => {
  const plumes = useMemo<Plume[]>(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const r = (k: number) => {
          const x = Math.sin(i * 78.233 + k * 12.9898) * 43758.5453;
          return x - Math.floor(x);
        };
        return { seed: r(1) * 10, offset: r(2), life: 2.8 + r(3) * 1.4, jx: (r(4) - 0.5) * 0.3, jz: (r(5) - 0.5) * 0.24, sway: 0.6 + r(6) * 1.2, size: 0.7 + r(7) * 0.5 };
      }),
    [],
  );
  const mats = useMemo(
    () =>
      plumes.map(
        (p) =>
          new THREE.ShaderMaterial({
            uniforms: { uTime: { value: 0 }, uSeed: { value: p.seed }, uOpacity: { value: 0 }, uAge: { value: 0 } },
            vertexShader: vert,
            fragmentShader: frag,
            transparent: true,
            depthWrite: false,
          }),
      ),
    [plumes],
  );
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const cam = useMemo(() => new THREE.Vector3(), []);

  const states = plumes.map((p, i) => {
    const age = (((t / p.life + p.offset) % 1) + 1) % 1; // 0..1 through this plume's life
    const rise = age * 0.95;
    const x = origin[0] + p.jx * (0.6 + age) + Math.sin(age * p.sway * 4 + p.seed) * 0.07 * age;
    const scale = (0.32 + age * 0.75) * p.size;
    // card bottom sits at the food, so steam never hangs down over the dish
    const y = origin[1] - 0.02 + rise + scale * 1.5 * 0.3;
    const z = origin[2] + p.jz * (0.6 + age);
    const env = Math.sin(Math.min(1, age * 1.15) * Math.PI) ** 1.2;
    mats[i].uniforms.uTime.value = t + p.seed * 0.5;
    mats[i].uniforms.uAge.value = age;
    mats[i].uniforms.uOpacity.value = env * 0.42 * strength;
    return { pos: [x, y, z] as [number, number, number], scale };
  });

  useLayoutEffect(() => {
    cam.set(...camPos);
    refs.current.forEach((m) => m?.lookAt(cam));
  });

  return (
    <>
      {states.map((st, i) => (
        <mesh key={i} ref={(m) => (refs.current[i] = m)} position={st.pos} scale={[st.scale, st.scale * 1.5, st.scale]} material={mats[i]} renderOrder={10 + i}>
          <planeGeometry args={[1, 1]} />
        </mesh>
      ))}
    </>
  );
};
