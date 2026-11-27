import React, { useMemo } from 'react';
import * as THREE from 'three';
import { radialTexture } from './materials';
import { TAU, h } from './timeline';

const stoneTexture = () => {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.fillStyle = '#07060a';
  g.fillRect(0, 0, size, size);
  const rows = 8;
  const rh = size / rows;
  let k = 0;
  for (let r = 0; r < rows; r++) {
    let x = -h(r * 7.7) * rh;
    while (x < size) {
      const w = rh * (0.8 + h(k * 1.9) * 0.9);
      const v = 28 + Math.floor(h(k * 3.3) * 22);
      g.fillStyle = `rgb(${v},${v - 4},${v + 6})`;
      g.fillRect(x + 3, r * rh + 3, w - 6, rh - 6);
      // speckle
      for (let s = 0; s < 70; s++) {
        const sv = v + (h(k * 13 + s) - 0.5) * 26;
        g.fillStyle = `rgba(${sv},${sv - 3},${sv + 5},0.55)`;
        g.fillRect(x + 3 + h(k * 17 + s * 1.1) * (w - 8), r * rh + 3 + h(k * 19 + s * 2.3) * (rh - 8), 3 + h(s) * 6, 2 + h(s * 2) * 5);
      }
      x += w;
      k++;
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};

const SkyDome: React.FC = () => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {},
        vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: `varying vec3 vD;
          void main(){
            float y = vD.y;
            vec3 top = vec3(0.012,0.008,0.03);
            vec3 mid = vec3(0.09,0.02,0.09);
            vec3 hor = vec3(0.32,0.07,0.09);
            vec3 c = mix(hor, mid, smoothstep(0.0, 0.25, y));
            c = mix(c, top, smoothstep(0.25, 0.8, y));
            c = mix(vec3(0.05,0.02,0.05), c, smoothstep(-0.15, 0.02, y));
            // streaky clouds
            float band = sin(vD.x*9.0 + sin(vD.z*7.0)*2.0)*sin(vD.z*5.0 + vD.x*3.0);
            c += vec3(0.12,0.03,0.05) * smoothstep(0.55, 1.0, band) * smoothstep(0.02, 0.15, y) * (1.0 - smoothstep(0.3, 0.6, y));
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    [],
  );
  return (
    <mesh material={mat} renderOrder={-10}>
      <sphereGeometry args={[300, 48, 24]} />
    </mesh>
  );
};

export const MOON_POS: [number, number, number] = [-30, 46, -150];

const Moon: React.FC = () => {
  const halo = useMemo(() => new THREE.SpriteMaterial({ map: radialTexture([[0, 'rgba(255,150,110,0.9)'], [0.25, 'rgba(255,80,60,0.35)'], [1, 'rgba(0,0,0,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), []);
  const disc = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.9, 0.55), fog: false, toneMapped: false }), []);
  return (
    <group position={MOON_POS}>
      <mesh material={disc}>
        <circleGeometry args={[11, 64]} />
      </mesh>
      <sprite material={halo} scale={[90, 90, 1]} />
    </group>
  );
};

const Pillar: React.FC<{ x: number; z: number; r: number; height: number; tilt: number; broken: boolean; mat: THREE.Material }> = ({ x, z, r, height, tilt, broken, mat }) => (
  <group position={[x, 0, z]} rotation={[tilt * 0.4, h(x) * TAU, tilt]}>
    <mesh position={[0, 0.25, 0]} material={mat} castShadow receiveShadow>
      <boxGeometry args={[r * 2.6, 0.5, r * 2.6]} />
    </mesh>
    <mesh position={[0, height / 2 + 0.5, 0]} material={mat} castShadow receiveShadow>
      <cylinderGeometry args={[r * 0.92, r, height, 14]} />
    </mesh>
    {!broken && (
      <mesh position={[0, height + 0.75, 0]} material={mat} castShadow>
        <boxGeometry args={[r * 2.5, 0.5, r * 2.5]} />
      </mesh>
    )}
    {broken && (
      <mesh position={[r * 0.3, height + 0.5, 0]} rotation={[0.4, 0.3, 0.5]} material={mat} castShadow>
        <cylinderGeometry args={[r * 0.6, r * 0.92, 0.6, 7]} />
      </mesh>
    )}
  </group>
);

export const Arena: React.FC = () => {
  const { ground, stone, mist, castle } = useMemo(() => {
    const tex = stoneTexture();
    const gt = tex.clone();
    gt.needsUpdate = true;
    gt.repeat.set(14, 14);
    const ground = new THREE.MeshStandardMaterial({ map: gt, roughness: 0.82, metalness: 0.05, color: '#b7a8c4' });
    const st = tex.clone();
    st.needsUpdate = true;
    st.repeat.set(2, 3);
    const stone = new THREE.MeshStandardMaterial({ map: st, roughness: 0.9, color: '#a597b3' });
    const mist = new THREE.SpriteMaterial({ map: radialTexture([[0, 'rgba(120,60,110,0.55)'], [0.6, 'rgba(60,25,60,0.2)'], [1, 'rgba(0,0,0,0)']]), depthWrite: false, opacity: 0.55 });
    const castle = new THREE.MeshStandardMaterial({ color: '#0d0810', roughness: 1 });
    return { ground, stone, mist, castle };
  }, []);

  const pillars = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * TAU + (h(i * 2.1) - 0.5) * 0.25;
        const rr = 10 + h(i * 4.3) * 5;
        return { x: Math.cos(a) * rr, z: Math.sin(a) * rr, r: 0.55 + h(i * 1.7) * 0.35, height: 2.5 + h(i * 6.1) * 6.5, tilt: (h(i * 8.3) - 0.5) * (h(i) > 0.7 ? 0.5 : 0.08), broken: h(i * 9.9) > 0.45 };
      }),
    [],
  );
  const spires = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * TAU + h(i * 3.9) * 0.2;
        const rr = 45 + h(i * 5.1) * 35;
        return { x: Math.cos(a) * rr, z: Math.sin(a) * rr, w: 3 + h(i * 2.7) * 6, hgt: 12 + h(i * 7.3) * 34 };
      }),
    [],
  );
  const mists = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ x: (h(i * 1.3) - 0.5) * 30, z: (h(i * 2.9) - 0.5) * 26, y: 0.3 + h(i * 3.3) * 1.2, s: 5 + h(i * 4.7) * 6 })), []);

  return (
    <>
      <color attach="background" args={['#0a0410']} />
      <fog attach="fog" args={['#2a0c1c', 16, 95]} />
      <SkyDome />
      <Moon />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={ground} receiveShadow>
        <circleGeometry args={[110, 96]} />
      </mesh>
      {pillars.map((p, i) => (
        <Pillar key={i} {...p} mat={stone} />
      ))}
      {/* fallen blocks */}
      {Array.from({ length: 14 }, (_, i) => {
        const a = h(i * 11.1) * TAU;
        const rr = 7.5 + h(i * 12.7) * 8;
        const s = 0.3 + h(i * 13.3) * 0.7;
        return (
          <mesh key={i} position={[Math.cos(a) * rr, s * 0.4, Math.sin(a) * rr]} rotation={[h(i) * 2, h(i * 2) * 3, h(i * 3)]} material={stone} castShadow receiveShadow>
            <boxGeometry args={[s * 1.6, s, s * 1.1]} />
          </mesh>
        );
      })}
      {/* distant castle silhouettes */}
      {spires.map((s, i) => (
        <group key={i} position={[s.x, 0, s.z]}>
          <mesh position={[0, s.hgt / 2, 0]} material={castle}>
            <boxGeometry args={[s.w, s.hgt, s.w]} />
          </mesh>
          <mesh position={[0, s.hgt + s.w * 0.9, 0]} material={castle}>
            <coneGeometry args={[s.w * 0.75, s.w * 1.8, 4]} />
          </mesh>
        </group>
      ))}
      {mists.map((m, i) => (
        <sprite key={i} material={mist} position={[m.x, m.y, m.z]} scale={[m.s, m.s * 0.45, 1]} renderOrder={1} />
      ))}
    </>
  );
};
