import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Kabuto3D } from './Kabuto';
import { createFireBirdMaterial, createStoneTextures, createStormOceanMaterial, createWgFlagTexture } from './materials';

/**
 * "The World Inside Kabuto" — standalone 3D Enies Lobby storm diorama at world offset [0, -45, -80].
 * Features backlit moonlit twilight storm sky, burning braziers along the Tower of Law bridge,
 * side-framed Sogeking hero silhouette (never occluded by cape!), and a blazing Fire Bird Star
 * streaking across the chasm straight through the World Government banner.
 */
export const EniesLobbyWorld: React.FC<{
  progress: number;
  t: number;
}> = ({ progress, t }) => {
  const stoneTex = useMemo(() => createStoneTextures(3, 4), []);
  const oceanMat = useMemo(() => createStormOceanMaterial(), []);
  const fireMat = useMemo(() => createFireBirdMaterial(), []);
  const wgFlagTex = useMemo(() => createWgFlagTexture(), []);

  oceanMat.uniforms.uTime.value = t;
  oceanMat.uniforms.uGlow.value = 0.45 + Math.sin(Math.min(1, progress * 1.4) * Math.PI) * 1.0;
  fireMat.uniforms.uTime.value = t;

  const shotP = Math.max(0, Math.min(1, (progress - 0.3) / 0.54));
  const birdZ = 9 - shotP * 31;
  const birdY = 8.4 + Math.sin(shotP * Math.PI) * 1.6;
  const pull = progress < 0.3 ? Math.min(1, progress / 0.26) : Math.max(0, 1 - (progress - 0.3) * 8);
  const flagBurn = Math.max(0, Math.min(1, (shotP - 0.72) / 0.24));

  const embers = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        phase: i / 42,
        ox: Math.sin(i * 4.7) * 0.6,
        oy: Math.cos(i * 3.1) * 0.45,
        s: 0.09 + (i % 4) * 0.035,
      })),
    [],
  );

  return (
    <group position={[0, -45, -80]}>
      {/* Dramatic twilight storm dome + glowing horizon band */}
      <mesh>
        <sphereGeometry args={[76, 24, 16]} />
        <meshBasicMaterial color="#121d38" side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, 10, -52]}>
        <circleGeometry args={[32, 32]} />
        <meshBasicMaterial color="#2e4b7d" transparent opacity={0.42} />
      </mesh>

      {/* Churning Storm Sea */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, -10]} material={oceanMat}>
        <planeGeometry args={[95, 95, 56, 56]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -6]}>
        <ringGeometry args={[7.5, 11.5, 36]} />
        <meshBasicMaterial color="#67b6e8" transparent opacity={0.35} side={THREE.DoubleSide} />
      </mesh>

      {/* Tower of Law Parapet (Sogeking sniper perch) */}
      <group position={[0, 0, 12]}>
        <mesh castShadow receiveShadow position={[0, 2.5, 0]}>
          <boxGeometry args={[8.4, 8.5, 6]} />
          <meshStandardMaterial map={stoneTex.map} bumpMap={stoneTex.bumpMap} bumpScale={0.03} roughness={0.82} color="#8e99ad" />
        </mesh>
        {[-3.6, -1.2, 1.2, 3.6].map((x, i) => (
          <mesh key={i} castShadow position={[x, 7.1, -2.5]}>
            <boxGeometry args={[0.9, 1.1, 0.9]} />
            <meshStandardMaterial map={stoneTex.map} roughness={0.8} color="#9ba6ba" />
          </mesh>
        ))}

        {/* Sogeking Silhouetted Hero perched cleanly on parapet facing -Z */}
        <group position={[0, 6.8, -1.8]}>
          {/* Wind-fluttered Crimson Cape tucked gracefully to side/below */}
          <mesh castShadow position={[0.16, 0.65, 0.25]} rotation={[0.45 + Math.sin(t * 7) * 0.05, 0.15, -0.18]}>
            <boxGeometry args={[0.58, 0.95, 0.05]} />
            <meshStandardMaterial color="#a62229" roughness={0.75} />
          </mesh>
          <mesh castShadow position={[0, 0.82, 0]}>
            <cylinderGeometry args={[0.21, 0.28, 1.05, 12]} />
            <meshStandardMaterial color="#23382e" roughness={0.75} />
          </mesh>
          {/* Sogeking Sun Mask + Golden Crown Spikes + Nose + Glowing Lenses */}
          <group position={[0, 1.52, -0.05]}>
            <mesh castShadow>
              <sphereGeometry args={[0.2, 16, 14]} />
              <meshStandardMaterial color="#ecc149" metalness={0.55} roughness={0.32} />
            </mesh>
            {/* Mask Crest Spikes */}
            {[-0.14, 0, 0.14].map((x, k) => (
              <mesh key={k} position={[x, 0.2, -0.02]} rotation={[0, 0, -x * 2]}>
                <coneGeometry args={[0.045, 0.18, 6]} />
                <meshStandardMaterial color="#f5d15b" metalness={0.65} roughness={0.28} />
              </mesh>
            ))}
            <mesh position={[0, 0.02, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.03, 0.042, 0.22, 10]} />
              <meshStandardMaterial color="#d8a278" roughness={0.65} />
            </mesh>
            {[-0.072, 0.072].map((x, k) => (
              <mesh key={k} position={[x, 0.04, -0.17]}>
                <sphereGeometry args={[0.032, 8, 8]} />
                <meshStandardMaterial color="#ffe478" emissive="#ffb028" emissiveIntensity={1.9} />
              </mesh>
            ))}
          </group>
          {/* Drawn Kabuto aimed out over bridge */}
          <group position={[0.28, 1.15, -0.68]} rotation={[-Math.PI * 0.48, 0, -0.2]}>
            <Kabuto3D scale={0.68} pull={pull} aura={1.1} />
          </group>
        </group>
      </group>

      {/* Torchlit Bridge of Hesitation */}
      <group position={[0, 2.2, -5]}>
        <mesh receiveShadow position={[0, 1.8, 0]}>
          <boxGeometry args={[4.2, 0.7, 26]} />
          <meshStandardMaterial map={stoneTex.map} roughness={0.82} color="#8e99ad" />
        </mesh>
        {[-8, 0, 8].map((z, idx) => (
          <group key={idx} position={[0, 2.4, z]}>
            {[-1.8, 1.8].map((x) => (
              <mesh key={x} position={[x, 0.2, 0]} material={fireMat}>
                <sphereGeometry args={[0.22, 10, 8]} />
              </mesh>
            ))}
            <pointLight position={[0, 0.8, 0]} color="#ff8533" intensity={8} distance={14} />
          </group>
        ))}
        {[-9, -3, 3, 9].map((z, i) => (
          <mesh key={i} position={[0, -1.6, z]}>
            <cylinderGeometry args={[0.7, 0.9, 6.8, 12]} />
            <meshStandardMaterial map={stoneTex.map} roughness={0.88} color="#7e889b" />
          </mesh>
        ))}
      </group>

      {/* Courthouse & Billowing World Government Flag Target */}
      <group position={[0, 0, -24]}>
        <mesh castShadow receiveShadow position={[0, 4.5, 0]}>
          <boxGeometry args={[12, 11, 7]} />
          <meshStandardMaterial map={stoneTex.map} roughness={0.8} color="#96a0b5" />
        </mesh>
        {/* Flagpole + WG Flag */}
        <mesh position={[0, 11.8, 2.2]}>
          <cylinderGeometry args={[0.09, 0.11, 5.2, 10]} />
          <meshStandardMaterial color="#b4bac7" metalness={0.7} roughness={0.32} />
        </mesh>
        <mesh position={[1.45, 13.0, 2.2]} rotation={[0, Math.sin(t * 4) * 0.08, 0]} scale={[1 - flagBurn * 0.65, 1 - flagBurn * 0.55, 1]}>
          <planeGeometry args={[2.8, 1.7]} />
          <meshStandardMaterial map={wgFlagTex} side={THREE.DoubleSide} emissive="#ff5210" emissiveIntensity={flagBurn * 3.8 + 0.12} />
        </mesh>
        {flagBurn > 0.05 && (
          <group position={[1.4, 12.8, 2.3]}>
            <mesh material={fireMat} scale={[1.2 + flagBurn * 2.4, 1.2 + flagBurn * 2.4, 1.2 + flagBurn * 2.4]}>
              <sphereGeometry args={[0.9, 16, 14]} />
            </mesh>
            <pointLight color="#ff6a1a" intensity={flagBurn * 42} distance={32} />
          </group>
        )}
      </group>

      {/* Massive Gates of Justice */}
      <group position={[0, 8, -46]}>
        {[-7, 7].map((x, i) => (
          <mesh key={i} position={[x, 6, 0]}>
            <boxGeometry args={[4.5, 28, 3]} />
            <meshStandardMaterial color="#27324a" roughness={0.85} />
          </mesh>
        ))}
        <mesh position={[0, 18, 0]}>
          <boxGeometry args={[19, 3.5, 3.2]} />
          <meshStandardMaterial color="#27324a" roughness={0.85} />
        </mesh>
      </group>

      {/* Blazing Fire Bird Star Phoenix */}
      {shotP > 0.01 && shotP < 0.99 && (
        <group position={[0, birdY, birdZ]}>
          <mesh material={fireMat}>
            <sphereGeometry args={[0.65, 18, 16]} />
          </mesh>
          <mesh position={[-0.95, 0.15, 0.3]} rotation={[0.1, 0.45, 0.35]} material={fireMat} scale={[1.8, 0.35, 0.65]}>
            <coneGeometry args={[0.65, 1.7, 10]} />
          </mesh>
          <mesh position={[0.95, 0.15, 0.3]} rotation={[0.1, -0.45, -0.35]} material={fireMat} scale={[1.8, 0.35, 0.65]}>
            <coneGeometry args={[0.65, 1.7, 10]} />
          </mesh>
          <pointLight color="#ff8c28" intensity={32} distance={32} />
          {embers.map((e, idx) => {
            const k = (shotP - e.phase * 0.25 + 1) % 1;
            return (
              <mesh key={idx} position={[e.ox, e.oy, e.phase * 8.5]}>
                <sphereGeometry args={[e.s * (1 - e.phase * 0.6) * (0.7 + 0.3 * Math.sin(k * 6)), 8, 8]} />
                <meshBasicMaterial color="#ffb040" transparent opacity={(1 - e.phase) * 0.9} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Bright Storm & Moonlight Illumination */}
      <ambientLight intensity={0.75} color="#6d8fd1" />
      <directionalLight position={[-10, 26, 18]} intensity={2.2} color="#b5d0ff" />
      <directionalLight position={[12, 16, -24]} intensity={1.1} color="#ff9248" />
    </group>
  );
};
