import React, { useMemo } from 'react';
import { createBrassTextures, createSwirlPortalMaterial } from './materials';

/** Procedural toothed brass watchmaker gear with spokes & center jewel bearing. */
const BrassGear3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  radius: number;
  teeth: number;
  thickness?: number;
  spin: number;
  ruby?: boolean;
}> = ({ position, rotation = [0, 0, 0], radius, teeth, thickness = 0.08, spin, ruby = false }) => {
  const brass = useMemo(() => createBrassTextures(), []);
  const toothAngles = useMemo(() => Array.from({ length: teeth }, (_, i) => (i / teeth) * Math.PI * 2), [teeth]);
  const toothW = (Math.PI * 2 * radius) / (teeth * 2.1);

  return (
    <group position={position} rotation={rotation}>
      <group rotation={[0, 0, spin]}>
        {/* Outer toothed rim */}
        <mesh>
          <torusGeometry args={[radius * 0.88, radius * 0.11, 8, 32]} />
          <meshStandardMaterial map={brass.map} bumpMap={brass.bumpMap} bumpScale={0.005} metalness={0.92} roughness={0.22} />
        </mesh>
        {/* Gear teeth */}
        {toothAngles.map((a, i) => (
          <mesh key={i} position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]} rotation={[0, 0, a]}>
            <boxGeometry args={[radius * 0.18, toothW, thickness]} />
            <meshStandardMaterial map={brass.map} metalness={0.92} roughness={0.24} />
          </mesh>
        ))}
        {/* 5 precision spokes */}
        {[0, 1, 2, 3, 4].map((s) => (
          <mesh key={s} rotation={[0, 0, (s * Math.PI * 2) / 5]}>
            <boxGeometry args={[radius * 1.62, radius * 0.08, thickness * 0.7]} />
            <meshStandardMaterial map={brass.map} metalness={0.9} roughness={0.25} />
          </mesh>
        ))}
        {/* Center hub & optional ruby bearing (Ex-8 watchmaker touch) */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.22, radius * 0.22, thickness * 1.4, 16]} />
          <meshStandardMaterial map={brass.map} metalness={0.92} roughness={0.2} />
        </mesh>
        {ruby && (
          <mesh position={[0, 0, thickness * 0.75]}>
            <sphereGeometry args={[radius * 0.11, 12, 10]} />
            <meshStandardMaterial color="#b01438" emissive="#ff2454" emissiveIntensity={0.45} metalness={0.2} roughness={0.12} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/**
 * Ex-8 "Watch Interior Gears" Transition World at [0, -30, -52]:
 * Camera flies straight down a tunnel of interlocking spinning brass gears, blued-steel plates,
 * ruby bearings, and glowing Nika swirl rings before emerging into Skypiea.
 */
export const SwirlTunnelWorld: React.FC<{ t: number }> = ({ t }) => {
  const brass = useMemo(() => createBrassTextures(), []);
  const portalMat = useMemo(() => createSwirlPortalMaterial(), []);
  portalMat.uniforms.uTime.value = t;
  portalMat.uniforms.uIntensity.value = 0.95;

  const rings = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        z: 6 - i * 1.9,
        r: 2.8 - (i % 3) * 0.35,
        speed: (i % 2 === 0 ? 1 : -1) * (0.45 + i * 0.08),
      })),
    [],
  );

  return (
    <group position={[0, -30, -52]}>
      <color attach="background" args={['#08070f']} />
      <fog attach="fog" args={['#090812', 4, 24]} />
      <ambientLight intensity={0.35} color="#7888b8" />
      <pointLight position={[0, 2, 7]} color="#ffc266" intensity={9} distance={22} decay={1.5} />
      <pointLight position={[-3, -1, -2]} color="#9e5cff" intensity={7} distance={20} decay={1.5} />
      <pointLight position={[3, 1, -8]} color="#ffbe55" intensity={8} distance={22} decay={1.5} />

      {/* Outer dark-brass mechanical cylinder housing */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -3]}>
        <cylinderGeometry args={[4.4, 4.4, 24, 24, 1, true]} />
        <meshStandardMaterial color="#18131d" metalness={0.75} roughness={0.42} side={2} />
      </mesh>

      {/* Concentric rotating astrolabe & swirl rings lining the fly-through */}
      {rings.map((rg, i) => (
        <group key={i} position={[0, 0, rg.z]} rotation={[0, 0, t * rg.speed]}>
          <mesh>
            <torusGeometry args={[rg.r, 0.055, 10, 42]} />
            <meshStandardMaterial map={brass.map} metalness={0.92} roughness={0.22} />
          </mesh>
          <mesh rotation={[0, 0, 0.5]}>
            <torusGeometry args={[rg.r * 0.82, 0.025, 8, 36]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#ffd876' : '#c084ff'}
              emissive={i % 2 === 0 ? '#ffa828' : '#7b2cff'}
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>
      ))}

      {/* Interlocking flanking brass gears (never blocking the center camera corridor) */}
      <BrassGear3D position={[-2.1, 1.0, 3.2]} rotation={[0.1, 0.35, 0]} radius={1.35} teeth={18} spin={t * 0.9} ruby />
      <BrassGear3D position={[2.2, -0.8, 2.1]} rotation={[-0.1, -0.35, 0]} radius={1.45} teeth={20} spin={-t * 0.85} />
      <BrassGear3D position={[-2.0, -1.2, -1.2]} rotation={[0.15, 0.25, 0]} radius={1.55} teeth={22} spin={t * 0.75} />
      <BrassGear3D position={[2.0, 1.1, -2.8]} rotation={[-0.1, -0.25, 0]} radius={1.3} teeth={16} spin={-t * 1.1} ruby />
      <BrassGear3D position={[-1.8, 0.6, -5.8]} rotation={[0, 0.2, 0]} radius={1.4} teeth={18} spin={t * 1.2} />
      <BrassGear3D position={[1.9, -0.9, -7.2]} rotation={[0, -0.2, 0]} radius={1.5} teeth={20} spin={-t * 0.95} ruby />

      {/* Distant glowing Skypiea exit swirl portal */}
      <mesh position={[0, 0, -13]} material={portalMat}>
        <circleGeometry args={[3.4, 48]} />
      </mesh>
    </group>
  );
};
