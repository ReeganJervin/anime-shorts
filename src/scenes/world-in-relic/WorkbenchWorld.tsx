import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  createBrassTextures,
  createDeskWoodTextures,
  createSeaChartTexture,
  createSwirlPortalMaterial,
} from './materials';

/** Articulated vintage brass watchmaker lamp casting warm golden desk pool. */
const BrassDeskLamp: React.FC<{ position: [number, number, number]; t: number }> = ({ position, t }) => {
  const brass = useMemo(() => createBrassTextures(), []);
  const flick = 0.96 + 0.04 * Math.sin(t * 7.2) * Math.cos(t * 3.1);
  return (
    <group position={position} rotation={[0, 0.52, 0]}>
      <mesh castShadow receiveShadow position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.18, 0.21, 0.06, 24]} />
        <meshStandardMaterial map={brass.map} bumpMap={brass.bumpMap} bumpScale={0.004} metalness={0.88} roughness={0.26} />
      </mesh>
      <mesh castShadow position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.065, 0.13, 0.05, 18]} />
        <meshStandardMaterial map={brass.map} metalness={0.88} roughness={0.26} />
      </mesh>
      <mesh castShadow position={[-0.06, 0.35, 0]} rotation={[0, 0, 0.22]}>
        <cylinderGeometry args={[0.02, 0.024, 0.54, 12]} />
        <meshStandardMaterial map={brass.map} metalness={0.88} roughness={0.28} />
      </mesh>
      <mesh position={[-0.12, 0.61, 0]}>
        <sphereGeometry args={[0.038, 12, 12]} />
        <meshStandardMaterial map={brass.map} metalness={0.9} roughness={0.24} />
      </mesh>
      <mesh castShadow position={[0.11, 0.71, 0]} rotation={[0, 0, -1.16]}>
        <cylinderGeometry args={[0.018, 0.021, 0.5, 12]} />
        <meshStandardMaterial map={brass.map} metalness={0.88} roughness={0.28} />
      </mesh>
      <group position={[0.35, 0.77, 0]} rotation={[0, 0, -0.35]}>
        <mesh castShadow>
          <coneGeometry args={[0.23, 0.21, 24, 1, true]} />
          <meshStandardMaterial color="#183d2c" metalness={0.45} roughness={0.32} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.044, 0.058, 0.06, 14]} />
          <meshStandardMaterial map={brass.map} metalness={0.9} roughness={0.24} />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <sphereGeometry args={[0.06, 14, 14]} />
          <meshStandardMaterial color="#fff1c4" emissive="#ffb44c" emissiveIntensity={2.6 * flick} roughness={0.1} />
        </mesh>
        <pointLight position={[0, -0.1, 0]} color="#ffb354" intensity={3.1 * flick} distance={6.0} decay={1.9} />
        <spotLight
          position={[0, -0.05, 0]}
          angle={0.9}
          penumbra={0.74}
          intensity={5.0 * flick}
          distance={8}
          decay={1.7}
          color="#ffbc66"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
      </group>
    </group>
  );
};

/** Log Pose navigation instrument on the sea chart. */
const LogPose3D: React.FC<{ position: [number, number, number]; t: number }> = ({ position, t }) => {
  const brass = useMemo(() => createBrassTextures(), []);
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 0.014, 0]}>
        <boxGeometry args={[0.32, 0.02, 0.1]} />
        <meshStandardMaterial color="#4a2614" roughness={0.82} />
      </mesh>
      <mesh castShadow position={[0, 0.038, 0]}>
        <cylinderGeometry args={[0.08, 0.09, 0.042, 20]} />
        <meshStandardMaterial map={brass.map} metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.11, 0]} rotation={[Math.sin(t * 1.4) * 0.25, t * 0.8, 0.2]}>
        <torusGeometry args={[0.07, 0.008, 10, 28]} />
        <meshStandardMaterial map={brass.map} metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.11, 0]} rotation={[0.4, -t * 1.1, Math.cos(t * 1.2) * 0.3]}>
        <torusGeometry args={[0.056, 0.007, 10, 24]} />
        <meshStandardMaterial map={brass.map} metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.11, 0]}>
        <sphereGeometry args={[0.046, 18, 16]} />
        <meshPhysicalMaterial color="#bfefff" transparent opacity={0.38} roughness={0.08} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.11, 0]} rotation={[0, t * 0.5 + 0.6, Math.PI / 2]}>
        <coneGeometry args={[0.009, 0.064, 6]} />
        <meshStandardMaterial color="#ffe085" emissive="#66d9ff" emissiveIntensity={1.4} metalness={0.6} />
      </mesh>
    </group>
  );
};

/** Precision watchmaker tweezers & tiny loose brass gears on the desk (Ex-8 micro-craft). */
const WatchmakerTools: React.FC<{ t: number }> = ({ t }) => {
  const brass = useMemo(() => createBrassTextures(), []);
  return (
    <group>
      {/* Fine steel tweezers */}
      <group position={[0.14, 1.008, 0.62]} rotation={[0, -0.42, 0]}>
        <mesh castShadow position={[0, 0, -0.012]} rotation={[0, 0.05, Math.PI / 2]}>
          <boxGeometry args={[0.006, 0.28, 0.01]} />
          <meshStandardMaterial color="#b8c4d0" metalness={0.9} roughness={0.24} />
        </mesh>
        <mesh castShadow position={[0, 0, 0.012]} rotation={[0, -0.05, Math.PI / 2]}>
          <boxGeometry args={[0.006, 0.28, 0.01]} />
          <meshStandardMaterial color="#b8c4d0" metalness={0.9} roughness={0.24} />
        </mesh>
      </group>
      {/* Tiny scattered precision brass rings & gears */}
      {[
        [0.06, 1.008, 0.48, 0.038],
        [0.22, 1.008, 0.54, 0.028],
        [-0.36, 1.008, 0.50, 0.032],
      ].map(([gx, gy, gz, gr], idx) => (
        <mesh key={idx} position={[gx, gy, gz]} rotation={[Math.PI / 2, 0, t * 0.1 + idx]}>
          <torusGeometry args={[gr, 0.006, 8, 20]} />
          <meshStandardMaterial map={brass.map} metalness={0.92} roughness={0.22} />
        </mesh>
      ))}
      {/* Open leather journal with curved parchment pages on right foreground */}
      <group position={[0.92, 1.006, 0.52]} rotation={[0, -0.32, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.012, 0]}>
          <boxGeometry args={[0.38, 0.022, 0.28]} />
          <meshStandardMaterial color="#381810" roughness={0.8} />
        </mesh>
        <mesh position={[-0.088, 0.026, 0]} rotation={[0, 0, 0.06]}>
          <boxGeometry args={[0.17, 0.014, 0.25]} />
          <meshStandardMaterial color="#eadbbf" roughness={0.88} />
        </mesh>
        <mesh position={[0.088, 0.026, 0]} rotation={[0, 0, -0.06]}>
          <boxGeometry args={[0.17, 0.014, 0.25]} />
          <meshStandardMaterial color="#e4d3b4" roughness={0.88} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * EMPTY BLENDER PROP PEDESTAL:
 * Ebony & brass astrolabe gimbal pedestal with an intentionally EMPTY center slot (`fruitModel`),
 * cradling a glossy dark-glass Devil Fruit swirl vortex lens.
 */
const EmptyFruitPedestal: React.FC<{
  position: [number, number, number];
  t: number;
  diveIntensity: number;
  fruitModel?: React.ReactNode;
}> = ({ position, t, diveIntensity, fruitModel = null }) => {
  const brass = useMemo(() => createBrassTextures(), []);
  const portalMat = useMemo(() => createSwirlPortalMaterial(), []);
  portalMat.uniforms.uTime.value = t;
  portalMat.uniforms.uIntensity.value = diveIntensity;

  return (
    <group position={position}>
      {/* Ebony & stepped brass precision plinth */}
      <mesh castShadow receiveShadow position={[0, 0.022, 0]}>
        <cylinderGeometry args={[0.23, 0.26, 0.044, 12]} />
        <meshStandardMaterial color="#1a110d" roughness={0.48} metalness={0.15} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.056, 0]}>
        <cylinderGeometry args={[0.185, 0.21, 0.032, 24]} />
        <meshStandardMaterial map={brass.map} bumpMap={brass.bumpMap} bumpScale={0.004} metalness={0.9} roughness={0.24} />
      </mesh>

      {/* 4 Curved brass display claws */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh castShadow position={[0.15, 0.17, 0]} rotation={[0, 0, 0.3]}>
              <cylinderGeometry args={[0.01, 0.017, 0.21, 10]} />
              <meshStandardMaterial map={brass.map} metalness={0.92} roughness={0.22} />
            </mesh>
            <mesh position={[0.122, 0.27, 0]}>
              <sphereGeometry args={[0.015, 10, 10]} />
              <meshStandardMaterial map={brass.map} metalness={0.92} roughness={0.2} />
            </mesh>
          </group>
        );
      })}

      {/* EMPTY PROP SLOT: plug Blender Devil Fruit .glb here when ready; otherwise renders Astrolabe Swirl Lens */}
      {fruitModel ? (
        <group position={[0, 0.24, 0]}>{fruitModel}</group>
      ) : (
        <group position={[0, 0.245, 0]}>
          {/* Dark cosmic swirl vortex glass disc */}
          <mesh rotation={[-0.34, 0, 0]} material={portalMat}>
            <circleGeometry args={[0.185, 48]} />
          </mesh>
          {/* Outer machined brass bezel */}
          <mesh rotation={[-0.34, 0, 0]}>
            <torusGeometry args={[0.185, 0.012, 12, 48]} />
            <meshStandardMaterial map={brass.map} metalness={0.92} roughness={0.2} />
          </mesh>
          {/* Rotating astrolabe gimbal rings */}
          <mesh rotation={[-0.34, t * 0.7, 0.2]}>
            <torusGeometry args={[0.155, 0.005, 10, 40]} />
            <meshStandardMaterial color="#f5cf6e" emissive="#d99426" emissiveIntensity={0.7} metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh rotation={[0.45, -t * 0.9, 0]}>
            <torusGeometry args={[0.12, 0.004, 8, 36]} />
            <meshStandardMaterial color="#c996ff" emissive="#7c38e8" emissiveIntensity={0.8} metalness={0.75} roughness={0.25} />
          </mesh>
          <pointLight color="#9e5cff" intensity={0.75 * diveIntensity} distance={1.5} decay={2} />
        </group>
      )}
    </group>
  );
};

/** Glass Sky Specimen Jar housing a tiny golden-lit miniature Shandora temple spire. */
const GlassSkyJar: React.FC<{ position: [number, number, number]; t: number }> = ({ position, t }) => {
  const brass = useMemo(() => createBrassTextures(), []);
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.20, 0.22, 0.05, 28]} />
        <meshStandardMaterial map={brass.map} metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.175, 0.175, 0.45, 28, 1, true]} />
        <meshPhysicalMaterial
          color="#cdeeff"
          transparent
          opacity={0.22}
          roughness={0.05}
          metalness={0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.495, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.176, 0.014, 12, 32]} />
        <meshStandardMaterial map={brass.map} metalness={0.92} roughness={0.22} />
      </mesh>

      {/* Miniature glowing Shandora temple island floating inside jar */}
      <group position={[0, 0.21 + Math.sin(t * 2.0) * 0.01, 0]} rotation={[0, t * 0.35, 0]}>
        {/* Cloud disc bed */}
        <mesh position={[0, -0.02, 0]}>
          <cylinderGeometry args={[0.095, 0.06, 0.028, 16]} />
          <meshStandardMaterial color="#c9dff2" roughness={0.85} />
        </mesh>
        {/* Stepped golden shrine & mini bell */}
        <mesh position={[0, 0.005, 0]}>
          <boxGeometry args={[0.075, 0.022, 0.075]} />
          <meshStandardMaterial color="#806b52" roughness={0.7} />
        </mesh>
        {[-0.024, 0.024].map((px, k) => (
          <mesh key={k} position={[px, 0.045, 0]}>
            <cylinderGeometry args={[0.005, 0.006, 0.065, 8]} />
            <meshStandardMaterial map={brass.map} metalness={0.85} roughness={0.28} />
          </mesh>
        ))}
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.072, 0.01, 0.026]} />
          <meshStandardMaterial map={brass.map} metalness={0.88} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.014, 0.02, 0.032, 12]} />
          <meshStandardMaterial color="#ffd561" emissive="#ff9f24" emissiveIntensity={1.25} metalness={0.9} roughness={0.2} />
        </mesh>
        <pointLight color="#ffbf5c" intensity={0.75} distance={1.1} />
      </group>

      {/* Unscrewed brass lid resting beside the jar */}
      <group position={[0.24, 0.025, 0.14]} rotation={[0.06, 0.4, 0.1]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.14, 0.15, 0.045, 22]} />
          <meshStandardMaterial map={brass.map} metalness={0.9} roughness={0.24} />
        </mesh>
        <mesh castShadow position={[0, 0.035, 0]}>
          <sphereGeometry args={[0.028, 10, 10]} />
          <meshStandardMaterial map={brass.map} metalness={0.92} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
};

/** Detailed Warm Collector's Study & Workbench (Ex-8 Studio Film aesthetic). */
export const WorkbenchWorld: React.FC<{
  t: number;
  diveIntensity?: number;
  fruitModel?: React.ReactNode;
}> = ({ t, diveIntensity = 1, fruitModel = null }) => {
  const deskWood = useMemo(() => createDeskWoodTextures('#4a2916', '#210e05', 3, 2), []);
  const shelfWood = useMemo(() => createDeskWoodTextures('#281409', '#120702', 2, 2), []);
  const chartTex = useMemo(() => createSeaChartTexture(), []);
  const brass = useMemo(() => createBrassTextures(), []);

  const coins = useMemo(
    () => [
      [-0.64, 1.012, 0.56],
      [-0.58, 1.012, 0.61],
      [-0.61, 1.024, 0.58],
      [0.24, 1.012, 0.62],
      [0.31, 1.012, 0.58],
    ] as [number, number, number][],
    [],
  );

  return (
    <group>
      <color attach="background" args={['#080911']} />
      <fog attach="fog" args={['#090a13', 3.2, 10]} />
      <ambientLight intensity={0.24} color="#728cc4" />
      <directionalLight position={[2.2, 4.0, 2.5]} intensity={0.42} color="#82a4f5" />

      {/* Heavy Walnut Workbench Top with specular wood reflection */}
      <mesh receiveShadow castShadow position={[0, 0.94, 0]}>
        <boxGeometry args={[4.2, 0.12, 2.1]} />
        <meshStandardMaterial
          map={deskWood.map}
          bumpMap={deskWood.bumpMap}
          bumpScale={0.012}
          roughness={0.38}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[0, 0.94, 1.055]}>
        <boxGeometry args={[4.22, 0.04, 0.02]} />
        <meshStandardMaterial map={brass.map} metalness={0.88} roughness={0.28} />
      </mesh>
      {[-1.85, 1.85].map((x) =>
        [-0.85, 0.85].map((z) => (
          <mesh key={`${x}_${z}`} position={[x, 0.44, z]}>
            <boxGeometry args={[0.14, 0.92, 0.14]} />
            <meshStandardMaterial map={shelfWood.map} roughness={0.75} />
          </mesh>
        )),
      )}

      {/* Room floor & paneled back wall */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#0d0907" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.4, -1.95]}>
        <boxGeometry args={[9, 5.2, 0.15]} />
        <meshStandardMaterial map={shelfWood.map} roughness={0.85} />
      </mesh>

      {/* Rear Framed Apothecary Cabinets with warm glass lanterns & old books (soft Ex-8 bokeh) */}
      {[1.52, 1.94].map((sy, idx) => (
        <mesh key={idx} position={[0, sy, -1.78]}>
          <boxGeometry args={[4.2, 0.05, 0.34]} />
          <meshStandardMaterial map={deskWood.map} roughness={0.62} />
        </mesh>
      ))}
      {[-1.25, 0.0, 1.25].map((vx, i) => (
        <mesh key={i} position={[vx, 1.75, -1.78]}>
          <boxGeometry args={[0.06, 1.1, 0.32]} />
          <meshStandardMaterial map={shelfWood.map} roughness={0.75} />
        </mesh>
      ))}
      {/* Warm hanging brass miniature lanterns & stacked shelf tomes */}
      {[
        [-0.95, 1.65, -1.76],
        [0.95, 1.65, -1.76],
        [-0.42, 2.08, -1.76],
        [0.45, 2.08, -1.76],
      ].map(([lx, ly, lz], i) => (
        <group key={i} position={[lx, ly, lz]}>
          <mesh>
            <cylinderGeometry args={[0.045, 0.045, 0.12, 10]} />
            <meshStandardMaterial color="#ffcf82" emissive="#ff9c38" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0, 0.075, 0]}>
            <coneGeometry args={[0.065, 0.04, 10]} />
            <meshStandardMaterial map={brass.map} metalness={0.88} roughness={0.28} />
          </mesh>
        </group>
      ))}
      {[-1.55, -1.48, -1.41, 1.42, 1.49].map((bx, i) => (
        <mesh key={i} position={[bx, 1.66, -1.78]}>
          <boxGeometry args={[0.055, 0.22 + (i % 2) * 0.04, 0.2]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#421d1a' : '#233245'} roughness={0.82} />
        </mesh>
      ))}

      {/* Backlit Hooded Collector Silhouette seated deep behind desk */}
      <group position={[0.02, 0.62, -1.36]} scale={0.72}>
        <mesh position={[0, 0.46, 0]} scale={[1.22, 1, 0.74]}>
          <cylinderGeometry args={[0.26, 0.33, 0.68, 16]} />
          <meshStandardMaterial color="#0b0d14" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.96, 0.02]} scale={[1.05, 1.15, 1.12]}>
          <coneGeometry args={[0.23, 0.42, 14]} />
          <meshStandardMaterial color="#0d1018" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.78, 0.04]} rotation={[0.2, 0, 0]}>
          <torusGeometry args={[0.2, 0.055, 8, 18]} />
          <meshStandardMaterial color="#121520" roughness={0.88} />
        </mesh>
      </group>

      {/* Unrolled Grand Line / Skypiea Sea Chart on desk */}
      <mesh receiveShadow position={[0.04, 1.004, 0.24]} rotation={[-Math.PI / 2, 0, -0.05]}>
        <planeGeometry args={[1.44, 1.02]} />
        <meshStandardMaterial map={chartTex} roughness={0.86} />
      </mesh>
      {[-0.68, 0.76].map((rx, idx) => (
        <mesh key={idx} castShadow position={[rx, 1.026, 0.24]} rotation={[Math.PI / 2, 0, -0.05]}>
          <cylinderGeometry args={[0.022, 0.022, 1.04, 14]} />
          <meshStandardMaterial color="#cbb080" roughness={0.82} />
        </mesh>
      ))}

      {/* Fine watchmaker tools & open journal */}
      <WatchmakerTools t={t} />

      {/* Stacked Leather Lore Books on left */}
      <group position={[-0.98, 1.0, 0.38]} rotation={[0, 0.22, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.045, 0]}>
          <boxGeometry args={[0.38, 0.09, 0.5]} />
          <meshStandardMaterial color="#42181a" roughness={0.78} />
        </mesh>
        <mesh castShadow receiveShadow position={[0.02, 0.125, -0.02]} rotation={[0, -0.12, 0]}>
          <boxGeometry args={[0.34, 0.07, 0.46]} />
          <meshStandardMaterial color="#1d2f45" roughness={0.76} />
        </mesh>
      </group>

      {/* Brass Magnifying Loupe & Handle */}
      <group position={[-0.40, 1.015, 0.64]} rotation={[0, 0.55, 0]}>
        <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.075, 0.012, 10, 24]} />
          <meshStandardMaterial map={brass.map} metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.07, 20]} />
          <meshPhysicalMaterial color="#dff6ff" transparent opacity={0.28} roughness={0.05} />
        </mesh>
        <mesh castShadow position={[0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.012, 0.016, 0.16, 10]} />
          <meshStandardMaterial color="#2a1409" roughness={0.6} />
        </mesh>
      </group>

      {/* Log Pose Instrument */}
      <LogPose3D position={[-0.56, 1.006, 0.34]} t={t} />

      {/* Berry Gold Coins */}
      {coins.map(([cx, cy, cz], i) => (
        <mesh key={i} castShadow position={[cx, cy, cz]}>
          <cylinderGeometry args={[0.028, 0.028, 0.01, 14]} />
          <meshStandardMaterial color="#f5c74c" metalness={0.92} roughness={0.22} />
        </mesh>
      ))}

      {/* Warm Articulated Desk Lamp */}
      <BrassDeskLamp position={[-0.78, 1.0, -0.18]} t={t} />

      {/* EMPTY BLENDER PROP PEDESTAL (Swirl Portal) */}
      <EmptyFruitPedestal position={[-0.14, 1.0, 0.24]} t={t} diveIntensity={diveIntensity} fruitModel={fruitModel} />

      {/* GLASS SKY SPECIMEN JAR (Zoom-Out Loop Return) */}
      <GlassSkyJar position={[0.52, 1.0, 0.20]} t={t} />
    </group>
  );
};
