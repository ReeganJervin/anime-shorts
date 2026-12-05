import React, { useMemo } from 'react';
import * as THREE from 'three';
import { createPawnSignTexture, createRainWindowMaterial, createWoodTextures } from './materials';

/** Warm lantern oil lamp with animated flicker & emissive flame core. */
const Lantern3D: React.FC<{ position: [number, number, number]; t: number; intensity?: number; phase?: number }> = ({
  position,
  t,
  intensity = 6.5,
  phase = 0,
}) => {
  const sway = Math.sin(t * 1.4 + phase) * 0.04;
  const flick = 0.9 + 0.1 * Math.sin(t * 9.3 + phase * 2.1) * Math.cos(t * 4.7);
  return (
    <group position={position} rotation={[0, 0, sway]}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.7, 8]} />
        <meshStandardMaterial color="#1f1b1d" metalness={0.8} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <coneGeometry args={[0.16, 0.1, 8]} />
        <meshStandardMaterial color="#b58d3d" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[0, -0.18, 0]}>
        <cylinderGeometry args={[0.12, 0.14, 0.05, 8]} />
        <meshStandardMaterial color="#b58d3d" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.11, 0.095, 0.22, 12]} />
        <meshStandardMaterial color="#ffdca3" emissive="#ff9933" emissiveIntensity={1.6 * flick} transparent opacity={0.85} roughness={0.2} />
      </mesh>
      <pointLight position={[0, -0.05, 0]} color="#ff9d42" intensity={intensity * flick} distance={10} decay={2} castShadow={false} />
    </group>
  );
};

/** Full 3D interior & rain-lit window exterior of The Anime Pawn Shop. */
export const PawnShopWorld: React.FC<{
  t: number;
  doorOpen?: number;
  lightning?: number;
}> = ({ t, doorOpen = 0, lightning = 0 }) => {
  const counterTex = useMemo(() => createWoodTextures('#4e2915', '#241007', 3, 2), []);
  const floorTex = useMemo(() => createWoodTextures('#28160d', '#120804', 6, 6), []);
  const shelfTex = useMemo(() => createWoodTextures('#3d2214', '#1d0d06', 2, 2), []);
  const signTex = useMemo(() => createPawnSignTexture(), []);
  const rainMat = useMemo(() => createRainWindowMaterial(), []);

  rainMat.uniforms.uTime.value = t;
  rainMat.uniforms.uLightning.value = lightning;

  const dustCoords = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const s = (k: number) => {
          const x = Math.sin(i * 73.1 + k * 19.7) * 43758.5453;
          return x - Math.floor(x);
        };
        return {
          x: (s(1) - 0.5) * 6.2,
          y: 0.7 + s(2) * 2.8,
          z: (s(3) - 0.5) * 4.5,
          sp: 0.4 + s(4) * 0.7,
          r: 0.011 + s(5) * 0.012,
        };
      }),
    [],
  );

  return (
    <group>
      {/* Timber plank floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial map={floorTex.map} bumpMap={floorTex.bumpMap} bumpScale={0.015} roughness={0.65} metalness={0.05} />
      </mesh>
      <mesh position={[0, 4.4, 0]}>
        <boxGeometry args={[12, 0.3, 12]} />
        <meshStandardMaterial color="#19100c" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.2, -3.4]} receiveShadow>
        <boxGeometry args={[12, 4.5, 0.25]} />
        <meshStandardMaterial color="#271c18" roughness={0.88} />
      </mesh>
      <mesh position={[-4.2, 2.2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[10, 4.5, 0.25]} />
        <meshStandardMaterial color="#211815" roughness={0.88} />
      </mesh>
      {/* Rain-streaked glass window */}
      <group position={[-2.25, 2.15, -3.22]}>
        <mesh material={rainMat}>
          <planeGeometry args={[1.65, 2.15]} />
        </mesh>
        {[-0.82, 0, 0.82].map((x, i) => (
          <mesh key={i} position={[x, 0, 0.03]}>
            <boxGeometry args={[0.06, 2.2, 0.06]} />
            <meshStandardMaterial color="#2b170e" roughness={0.7} />
          </mesh>
        ))}
        {[-1.08, -0.35, 0.35, 1.08].map((y, i) => (
          <mesh key={i} position={[0, y, 0.03]}>
            <boxGeometry args={[1.7, 0.06, 0.06]} />
            <meshStandardMaterial color="#2b170e" roughness={0.7} />
          </mesh>
        ))}
        <pointLight position={[0, 0, 0.5]} color="#4e82c9" intensity={2.4 + lightning * 8} distance={7} />
      </group>
      <mesh position={[4.2, 2.2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[10, 4.5, 0.25]} />
        <meshStandardMaterial color="#211815" roughness={0.88} />
      </mesh>

      {/* Main Appraisal Counter */}
      <group position={[0, 0, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.5, 0]}>
          <boxGeometry args={[4.4, 0.98, 1.05]} />
          <meshStandardMaterial map={counterTex.map} bumpMap={counterTex.bumpMap} bumpScale={0.02} roughness={0.48} metalness={0.08} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 1.02, 0]}>
          <boxGeometry args={[4.6, 0.07, 1.18]} />
          <meshStandardMaterial map={counterTex.map} bumpMap={counterTex.bumpMap} bumpScale={0.01} roughness={0.3} metalness={0.1} />
        </mesh>
        <mesh receiveShadow position={[0, 1.058, 0.04]}>
          <boxGeometry args={[2.1, 0.012, 0.72]} />
          <meshStandardMaterial color="#123022" roughness={0.94} />
        </mesh>
        <mesh position={[0, 0.92, 0.54]}>
          <boxGeometry args={[4.46, 0.035, 0.03]} />
          <meshStandardMaterial color="#c9a24b" metalness={0.86} roughness={0.26} />
        </mesh>
      </group>

      {/* Back display shelving unit stocked with glowing anime treasures */}
      <group position={[0.95, 0, -2.9]}>
        <mesh castShadow receiveShadow position={[0, 1.75, 0]}>
          <boxGeometry args={[3.4, 3.5, 0.45]} />
          <meshStandardMaterial map={shelfTex.map} roughness={0.62} />
        </mesh>
        {[0.8, 1.55, 2.3, 3.05].map((y, idx) => (
          <mesh key={idx} castShadow receiveShadow position={[0, y, 0.14]}>
            <boxGeometry args={[3.3, 0.05, 0.48]} />
            <meshStandardMaterial map={shelfTex.map} roughness={0.5} />
          </mesh>
        ))}
        {/* Katana rack (Ep 1 callback!) */}
        <group position={[-0.75, 2.46, 0.18]} rotation={[0, 0, 0.04]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.024, 0.026, 1.38, 10]} />
            <meshStandardMaterial color="#7d141b" roughness={0.3} />
          </mesh>
          <mesh position={[0.38, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.025, 12]} />
            <meshStandardMaterial color="#d6ad55" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
        {/* Glowing Cobalt Chalice */}
        <group position={[0.45, 2.48, 0.18]}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.04, 0.18, 14]} />
            <meshStandardMaterial color="#d6ad55" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <sphereGeometry args={[0.075, 12, 10]} />
            <meshStandardMaterial color="#2fb5ff" emissive="#2599ff" emissiveIntensity={1.8} roughness={0.1} />
          </mesh>
        </group>
        {/* Mystic violet crystal orb */}
        <group position={[1.15, 1.72, 0.2]}>
          <mesh>
            <sphereGeometry args={[0.14, 16, 14]} />
            <meshStandardMaterial color="#8c4fff" emissive="#6d2eff" emissiveIntensity={1.6} roughness={0.12} />
          </mesh>
          <mesh position={[0, -0.14, 0]}>
            <cylinderGeometry args={[0.09, 0.12, 0.06, 12]} />
            <meshStandardMaterial color="#c9a24b" metalness={0.85} roughness={0.3} />
          </mesh>
        </group>
        {/* Antique leather books */}
        {[
          { x: -1.1, y: 1.65, c: '#5c1f24', w: 0.38, h: 0.09 },
          { x: -1.08, y: 1.74, c: '#1f3f36', w: 0.34, h: 0.08 },
          { x: -0.35, y: 1.68, c: '#402c1b', w: 0.26, h: 0.24 },
          { x: 0.15, y: 1.7, c: '#29324d', w: 0.28, h: 0.26 },
        ].map((b, i) => (
          <mesh key={i} castShadow position={[b.x, b.y, 0.16]}>
            <boxGeometry args={[b.w, b.h, 0.26]} />
            <meshStandardMaterial color={b.c} roughness={0.78} />
          </mesh>
        ))}
        {/* Brass balance scale */}
        <group position={[0.9, 0.96, 0.18]}>
          <mesh>
            <cylinderGeometry args={[0.02, 0.06, 0.28, 10]} />
            <meshStandardMaterial color="#d6ad55" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.14, 0]} rotation={[0, 0, Math.sin(t * 0.9) * 0.08]}>
            <boxGeometry args={[0.36, 0.02, 0.02]} />
            <meshStandardMaterial color="#d6ad55" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      </group>

      {/* Swinging Wooden Pawn Sign */}
      <group position={[-2.9, 2.75, 1.55]} rotation={[Math.sin(t * 1.1) * 0.06, 0.35, Math.sin(t * 1.6) * 0.04]}>
        <mesh castShadow>
          <boxGeometry args={[0.72, 0.9, 0.07]} />
          <meshStandardMaterial map={signTex} roughness={0.45} />
        </mesh>
      </group>

      {/* Pivoting Entrance Door */}
      <group position={[3.2, 0, -2.9]} rotation={[0, -doorOpen * 1.05, 0]}>
        <mesh castShadow position={[-0.55, 1.25, 0]}>
          <boxGeometry args={[1.1, 2.5, 0.09]} />
          <meshStandardMaterial map={shelfTex.map} roughness={0.65} />
        </mesh>
        <mesh position={[-0.12, 1.15, 0.07]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color="#e6bf5a" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      <Lantern3D position={[-0.95, 2.78, 0.25]} t={t} intensity={7.5} phase={0.4} />
      <Lantern3D position={[1.15, 2.78, -0.35]} t={t} intensity={6.5} phase={2.1} />

      {dustCoords.map((d, i) => (
        <mesh
          key={i}
          position={[
            d.x + Math.sin(t * d.sp + i) * 0.18,
            d.y + Math.sin(t * d.sp * 0.7 + i * 2) * 0.14,
            d.z + Math.cos(t * d.sp * 0.6 + i) * 0.18,
          ]}
        >
          <sphereGeometry args={[d.r, 6, 6]} />
          <meshBasicMaterial color="#ffe2a8" transparent opacity={0.35 + 0.2 * Math.sin(t * 2 + i)} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Refined 3D Elderly Pawn Shop Owner: smooth kimono/haori shoulders, anime jawline,
 * silver hair & full mustache/beard, brass spectacles with expressive dark pupils.
 */
export const Owner3D: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  t: number;
  talk?: number;
  nod?: number;
  tilt?: number;
  lean?: number;
  armRaise?: number;
}> = ({ position = [0.65, 0, -0.82], rotationY = -0.25, t, talk = 0, nod = 0, tilt = 0, lean = 0, armRaise = 0 }) => {
  const breathe = Math.sin(t * 2.1) * 0.012;
  const mouthOpen = Math.min(1, talk) * 0.04;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group position={[0, 1.1 + breathe, lean * 0.12]} rotation={[lean * 0.14, 0, 0]}>
        {/* Sculpted Rounded Torso + Haori Vest */}
        <mesh castShadow receiveShadow scale={[1.15, 1.0, 0.78]}>
          <cylinderGeometry args={[0.26, 0.31, 0.7, 18]} />
          <meshStandardMaterial color="#272e45" roughness={0.78} />
        </mesh>
        {/* Rounded shoulder mantle */}
        <mesh castShadow position={[0, 0.26, 0]} scale={[1.28, 0.42, 0.88]}>
          <sphereGeometry args={[0.27, 18, 12]} />
          <meshStandardMaterial color="#6f4f36" roughness={0.76} />
        </mesh>
        {/* Brown Haori side panels curving smoothly */}
        {[-0.2, 0.2].map((x, idx) => (
          <mesh key={idx} castShadow position={[x, 0.02, 0.06]} rotation={[0, 0, idx === 0 ? 0.06 : -0.06]}>
            <cylinderGeometry args={[0.095, 0.115, 0.64, 12]} />
            <meshStandardMaterial color="#6f4f36" roughness={0.76} />
          </mesh>
        ))}
        {/* Ivory kimono V collar */}
        <mesh position={[0, 0.24, 0.195]} rotation={[0.25, 0, 0]}>
          <boxGeometry args={[0.14, 0.22, 0.05]} />
          <meshStandardMaterial color="#ece5d6" roughness={0.85} />
        </mesh>

        {/* Smooth Capsule Arms */}
        {[1, -1].map((side) => (
          <group
            key={side}
            position={[side * 0.31, 0.24, 0.04]}
            rotation={[-0.38 - (side > 0 ? armRaise * 0.85 : armRaise * 0.3), 0, -side * 0.2]}
          >
            <mesh castShadow position={[0, -0.19, 0.09]}>
              <capsuleGeometry args={[0.072, 0.28, 8, 12]} />
              <meshStandardMaterial color="#6f4f36" roughness={0.75} />
            </mesh>
            <mesh castShadow position={[0, -0.4, 0.14]}>
              <sphereGeometry args={[0.064, 12, 10]} />
              <meshStandardMaterial color="#dfa983" roughness={0.62} />
            </mesh>
          </group>
        ))}

        {/* Neck & Sculpted Head */}
        <group position={[0, 0.49, 0.02]} rotation={[nod * 0.22, 0, tilt * 0.18]}>
          {/* Face head with tapered anime chin */}
          <mesh castShadow scale={[0.92, 1.08, 0.9]}>
            <sphereGeometry args={[0.215, 22, 18]} />
            <meshStandardMaterial color="#e2ae88" roughness={0.62} />
          </mesh>
          {/* Side ears */}
          {[-0.195, 0.195].map((x, k) => (
            <mesh key={k} position={[x, -0.01, 0]}>
              <sphereGeometry args={[0.04, 10, 8]} />
              <meshStandardMaterial color="#d8a07a" roughness={0.65} />
            </mesh>
          ))}
          {/* Swept Silver Hair Crown + Side Temples + Topknot Bun */}
          <mesh castShadow position={[0, 0.08, -0.045]} scale={[1.03, 0.88, 1.02]}>
            <sphereGeometry args={[0.22, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color="#cfd2da" roughness={0.72} />
          </mesh>
          <mesh castShadow position={[0, 0.27, -0.12]}>
            <sphereGeometry args={[0.082, 14, 12]} />
            <meshStandardMaterial color="#c4c7cf" roughness={0.72} />
          </mesh>
          {/* Bushy Horizontal Silver Brows */}
          {[-0.07, 0.07].map((x, k) => (
            <mesh key={k} position={[x, 0.078, 0.192]} rotation={[0, 0, Math.PI / 2 + (k === 0 ? 0.16 : -0.16)]}>
              <capsuleGeometry args={[0.015, 0.05, 6, 8]} />
              <meshStandardMaterial color="#d8dbe3" roughness={0.68} />
            </mesh>
          ))}
          {/* Brass Spectacles + Expressive Eyes */}
          {[-0.07, 0.07].map((x, idx) => (
            <group key={idx} position={[x, 0.018, 0.198]}>
              <mesh>
                <torusGeometry args={[0.044, 0.007, 8, 22]} />
                <meshStandardMaterial color="#d6ad55" metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh>
                <circleGeometry args={[0.041, 16]} />
                <meshPhysicalMaterial color="#dff3ff" transparent opacity={0.28} roughness={0.08} metalness={0.18} />
              </mesh>
              <mesh position={[0, 0, -0.009]}>
                <sphereGeometry args={[0.016, 10, 8]} />
                <meshStandardMaterial color="#1f1512" roughness={0.25} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.02, 0.205]}>
            <boxGeometry args={[0.048, 0.008, 0.008]} />
            <meshStandardMaterial color="#d6ad55" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Sculpted Horizontal Mustache + Full Pointed Beard */}
          {[-0.046, 0.046].map((x, k) => (
            <mesh key={k} position={[x, -0.052, 0.192]} rotation={[0, 0, Math.PI / 2 + (k === 0 ? 0.25 : -0.25)]}>
              <capsuleGeometry args={[0.02, 0.055, 6, 8]} />
              <meshStandardMaterial color="#dadde5" roughness={0.74} />
            </mesh>
          ))}
          <mesh position={[0, -0.155 - mouthOpen, 0.12]} rotation={[0.16, 0, 0]}>
            <coneGeometry args={[0.125, 0.19, 14]} />
            <meshStandardMaterial color="#cfd2da" roughness={0.76} />
          </mesh>
          {mouthOpen > 0.006 && (
            <mesh position={[0, -0.088 - mouthOpen * 0.35, 0.186]}>
              <boxGeometry args={[0.062, mouthOpen * 1.25, 0.02]} />
              <meshStandardMaterial color="#3b161b" roughness={0.9} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
};

/**
 * Refined 3D Jack: wide peaked hood opening clearly showing anime jawline, swept silver bangs,
 * glowing emerald eyes with dark shadow contrast, draped teal scarf & glowing jade brooch.
 */
export const Jack3D: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  t: number;
  talk?: number;
  lean?: number;
  glint?: number;
  armExtend?: number;
}> = ({ position = [-0.72, 0, 0.72], rotationY = 2.45, t, talk = 0, lean = 0, glint = 0.7, armExtend = 0.35 }) => {
  const breathe = Math.sin(t * 2.4 + 1.1) * 0.012;
  const mouthOpen = Math.min(1, talk) * 0.036;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group position={[0, 1.08 + breathe, lean * 0.12]} rotation={[lean * 0.14, 0, 0]}>
        {/* Sculpted Cloak Mantle & Body */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.24, 0.38, 0.88, 18]} />
          <meshStandardMaterial color="#1c213a" roughness={0.7} />
        </mesh>
        <mesh castShadow position={[0, 0.25, 0]} scale={[1.26, 0.45, 0.92]}>
          <sphereGeometry args={[0.26, 16, 12]} />
          <meshStandardMaterial color="#212744" roughness={0.7} />
        </mesh>
        {/* Back cape */}
        <mesh castShadow position={[0, -0.1, -0.17]} rotation={[-0.14, 0, 0]}>
          <coneGeometry args={[0.4, 1.12, 14]} />
          <meshStandardMaterial color="#14182b" roughness={0.76} />
        </mesh>

        {/* Draped Teal Scarf Collar + Pleated Scarf Tail */}
        <mesh castShadow position={[0, 0.33, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.2, 0.068, 12, 24]} />
          <meshStandardMaterial color="#17736d" roughness={0.72} />
        </mesh>
        <mesh castShadow position={[0, 0.27, 0.05]} rotation={[Math.PI / 2 + 0.12, 0, 0]}>
          <torusGeometry args={[0.215, 0.048, 10, 22]} />
          <meshStandardMaterial color="#1b857e" roughness={0.72} />
        </mesh>
        <mesh castShadow position={[0.05, -0.08, 0.24]} rotation={[0.08, 0, -0.05]}>
          <boxGeometry args={[0.13, 0.46, 0.04]} />
          <meshStandardMaterial color="#135d58" roughness={0.75} />
        </mesh>
        {/* Glowing Emerald Brooch */}
        <mesh position={[0, 0.24, 0.255]}>
          <sphereGeometry args={[0.046, 14, 12]} />
          <meshStandardMaterial color="#42ff9e" emissive="#22e37d" emissiveIntensity={1.6} roughness={0.15} metalness={0.2} />
        </mesh>

        {/* Capsule Gesture Arm */}
        <group position={[0.27, 0.22, 0.06]} rotation={[-0.45 - armExtend * 0.85, 0.2, -0.18]}>
          <mesh castShadow position={[0, -0.19, 0.09]}>
            <capsuleGeometry args={[0.068, 0.28, 8, 12]} />
            <meshStandardMaterial color="#1d223c" roughness={0.72} />
          </mesh>
          <mesh castShadow position={[0, -0.4, 0.14]}>
            <sphereGeometry args={[0.062, 12, 10]} />
            <meshStandardMaterial color="#181a22" roughness={0.42} metalness={0.3} />
          </mesh>
        </group>

        {/* Open Anime Hood + Sculpted Face + Swept Silver Bangs + Bright Jade Eyes */}
        <group position={[0, 0.52, 0.03]}>
          {/* Face Sphere (sleek tapered anime chin, clearly open & visible!) */}
          <mesh castShadow scale={[0.9, 1.08, 0.9]}>
            <sphereGeometry args={[0.195, 22, 18]} />
            <meshStandardMaterial color="#e0b592" roughness={0.6} />
          </mesh>

          {/* Outer Peaked Hood Shell tilted BACK (-0.42 rad) so Jack's full face, bangs & eyes remain open */}
          <mesh castShadow position={[0, 0.07, -0.085]} rotation={[-0.42, 0, 0]} scale={[1.22, 1.24, 1.15]}>
            <sphereGeometry args={[0.225, 20, 18, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
            <meshStandardMaterial color="#1d2240" roughness={0.68} side={THREE.DoubleSide} />
          </mesh>
          {/* Peaked Hood Crown Ridge behind head */}
          <mesh castShadow position={[0, 0.24, -0.14]} rotation={[-0.65, 0, 0]}>
            <coneGeometry args={[0.15, 0.28, 12]} />
            <meshStandardMaterial color="#1a1f3a" roughness={0.68} />
          </mesh>
          {/* Framing Hood Arch Rim around cheeks */}
          <mesh position={[0, 0.02, 0.02]} rotation={[-0.12, 0, 0]}>
            <torusGeometry args={[0.22, 0.042, 10, 26]} />
            <meshStandardMaterial color="#23294d" roughness={0.68} />
          </mesh>

          {/* Silver Hair Spiky Bangs draping forehead above eyes */}
          {[-0.095, -0.052, -0.01, 0.032, 0.074, 0.11].map((x, idx) => (
            <mesh
              key={idx}
              castShadow
              position={[x, 0.105 - Math.abs(x) * 0.18, 0.175 - Math.abs(x) * 0.18]}
              rotation={[2.8, x * 1.4, -x * 1.8]}
            >
              <coneGeometry args={[0.034, 0.14, 6]} />
              <meshStandardMaterial color="#d4dae4" roughness={0.5} />
            </mesh>
          ))}

          {/* Shadowed eye sockets + glowing emerald anime eyes */}
          {[-0.066, 0.066].map((x, idx) => (
            <group key={idx} position={[x, 0.02, 0.172]} rotation={[0, x * 1.2, idx === 0 ? -0.14 : 0.14]}>
              {/* Dark eye eyeliner border */}
              <mesh scale={[1.6, 0.72, 0.5]}>
                <sphereGeometry args={[0.024, 10, 8]} />
                <meshStandardMaterial color="#111520" roughness={0.4} />
              </mesh>
              {/* Luminous jade iris */}
              <mesh position={[0, 0, 0.008]} scale={[1.1, 0.62, 0.5]}>
                <sphereGeometry args={[0.02, 10, 8]} />
                <meshStandardMaterial color="#5effa6" emissive="#2eff8e" emissiveIntensity={1.8 + glint * 1.5} />
              </mesh>
            </group>
          ))}

          {/* Smirk / Speaking Mouth */}
          <mesh position={[0, -0.088, 0.176]}>
            <boxGeometry args={[0.058, Math.max(0.012, mouthOpen * 1.35), 0.015]} />
            <meshStandardMaterial color={mouthOpen > 0.008 ? '#3a1418' : '#734a3a'} roughness={0.85} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
