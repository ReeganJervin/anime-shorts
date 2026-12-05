import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  createBarkTextures,
  createBellTextures,
  createCloudSeaMaterial,
  createCobbleTextures,
  createJungleFloorTexture,
  createMasonryTextures,
  createPoneglyphTextures,
  createRoofTileTextures,
  createSunHaloTexture,
  createTwilightSkyTexture,
} from './materials';

/** Detailed miniature Angel-Island / Shandora town building (Ex-8 architectural density). */
const ShandoraBuilding: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  depth?: number;
  height?: number;
  wallCol?: string;
  roofTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
  masonryTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
  lantern?: boolean;
}> = ({
  position,
  rotationY = 0,
  width = 1.6,
  depth = 1.4,
  height = 1.65,
  wallCol = '#cbbba2',
  roofTex,
  masonryTex,
  lantern = true,
}) => {
  const winCols = width > 1.7 ? [-0.46, 0, 0.46] : [-0.36, 0.36];
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Carved masonry stone foundation plinth */}
      <mesh castShadow receiveShadow position={[0, 0.16, 0]}>
        <boxGeometry args={[width + 0.12, 0.32, depth + 0.12]} />
        <meshStandardMaterial map={masonryTex.map} bumpMap={masonryTex.bumpMap} bumpScale={0.02} roughness={0.78} />
      </mesh>
      {/* Main stucco body */}
      <mesh castShadow receiveShadow position={[0, 0.32 + height * 0.5, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={wallCol} roughness={0.82} />
      </mesh>
      {/* Vertical dark-timber corner framing posts */}
      {[-width * 0.5, width * 0.5].map((tx, i) =>
        [-depth * 0.5, depth * 0.5].map((tz, j) => (
          <mesh key={`${i}_${j}`} position={[tx, 0.32 + height * 0.5, tz]}>
            <boxGeometry args={[0.08, height + 0.02, 0.08]} />
            <meshStandardMaterial color="#3b2316" roughness={0.85} />
          </mesh>
        )),
      )}
      {/* Mid-story horizontal timber beam */}
      <mesh position={[0, 0.32 + height * 0.52, 0]}>
        <boxGeometry args={[width + 0.08, 0.08, depth + 0.08]} />
        <meshStandardMaterial color="#3b2316" roughness={0.85} />
      </mesh>

      {/* Glowing warm paned windows (front & back, 2 stories) */}
      {[0.32 + height * 0.28, 0.32 + height * 0.76].map((wy, row) =>
        winCols.map((wx, col) => (
          <group key={`${row}_${col}`} position={[wx, wy, depth * 0.5 + 0.012]}>
            <mesh>
              <planeGeometry args={[0.24, 0.28]} />
              <meshStandardMaterial color="#ffe5a3" emissive="#ff9f33" emissiveIntensity={1.55} roughness={0.3} />
            </mesh>
            {/* Dark wooden window frame & cross mullions */}
            <mesh position={[0, 0, 0.008]}>
              <boxGeometry args={[0.26, 0.025, 0.02]} />
              <meshStandardMaterial color="#2b1910" />
            </mesh>
            <mesh position={[0, 0, 0.008]}>
              <boxGeometry args={[0.025, 0.3, 0.02]} />
              <meshStandardMaterial color="#2b1910" />
            </mesh>
          </group>
        )),
      )}

      {/* Ground floor wooden door & warm awning */}
      <mesh position={[0, 0.58, depth * 0.5 + 0.015]}>
        <boxGeometry args={[0.34, 0.52, 0.04]} />
        <meshStandardMaterial color="#331c10" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.92, depth * 0.5 + 0.14]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[0.68, 0.04, 0.3]} />
        <meshStandardMaterial map={roofTex.map} roughness={0.7} />
      </mesh>

      {/* Pitched overhanging tiled roof + ridge beam + chimney */}
      <group position={[0, 0.32 + height, 0]}>
        <mesh castShadow position={[0, 0.42, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[Math.max(width, depth) * 0.84, 0.88, 4]} />
          <meshStandardMaterial map={roofTex.map} bumpMap={roofTex.bumpMap} bumpScale={0.02} roughness={0.68} />
        </mesh>
        {/* Golden Shandorian roof finial */}
        <mesh position={[0, 0.9, 0]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color="#e6b645" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* Stone chimney */}
        <mesh castShadow position={[width * 0.28, 0.45, -depth * 0.2]}>
          <boxGeometry args={[0.22, 0.65, 0.22]} />
          <meshStandardMaterial map={masonryTex.map} roughness={0.85} />
        </mesh>
      </group>

      {/* Warm hanging porch lantern */}
      {lantern && (
        <group position={[0.28, 0.84, depth * 0.5 + 0.14]}>
          <mesh>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color="#ffdf94" emissive="#ff9f2e" emissiveIntensity={2.2} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** Stepped Shandorian Golden Temple & Flaming Braziers. */
const ShandoraTemple: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  masonryTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
}> = ({ position, rotationY = 0, scale = 1, masonryTex }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    {[0, 1, 2].map((tier) => (
      <mesh key={tier} castShadow receiveShadow position={[0, 0.18 + tier * 0.34, 0]}>
        <boxGeometry args={[2.5 - tier * 0.45, 0.34, 2.5 - tier * 0.45]} />
        <meshStandardMaterial
          map={masonryTex.map}
          color={tier === 2 ? '#c49840' : '#857869'}
          metalness={tier === 2 ? 0.5 : 0.08}
          roughness={0.65}
        />
      </mesh>
    ))}
    {/* Fluted sanctuary pillars */}
    {[-0.55, 0.55].map((px) =>
      [-0.55, 0.55].map((pz) => (
        <mesh key={`${px}_${pz}`} castShadow position={[px, 1.52, pz]}>
          <cylinderGeometry args={[0.09, 0.11, 1.0, 10]} />
          <meshStandardMaterial color="#b39a76" roughness={0.7} />
        </mesh>
      )),
    )}
    {/* Golden pyramid cap */}
    <mesh castShadow position={[0, 2.24, 0]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[1.15, 0.68, 4]} />
      <meshStandardMaterial color="#dfb042" metalness={0.78} roughness={0.28} />
    </mesh>
    {/* Glowing temple sanctum core */}
    <mesh position={[0, 1.4, 0]}>
      <boxGeometry args={[0.62, 0.65, 0.62]} />
      <meshStandardMaterial color="#2b2116" emissive="#ff9c38" emissiveIntensity={0.95} />
    </mesh>
  </group>
);

/** Flaming stone brazier lamppost lining Shandora avenue & harbor. */
const StreetBrazier: React.FC<{ position: [number, number, number]; t: number; light?: boolean }> = ({
  position,
  t,
  light = false,
}) => {
  const flick = 0.9 + 0.1 * Math.sin(t * 9.5 + position[0] * 3);
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.06, 0.1, 0.7, 8]} />
        <meshStandardMaterial color="#595047" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.14, 0.07, 0.12, 10]} />
        <meshStandardMaterial color="#c9993a" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#ffe59e" emissive="#ff9326" emissiveIntensity={2.5 * flick} />
      </mesh>
      {light && <pointLight position={[0, 1.0, 0]} color="#ffa645" intensity={3.8 * flick} distance={7.5} decay={1.8} />}
    </group>
  );
};

/** Multi-strand braided bark Giant Jack beanstalk sweeping cleanly past Shandora. */
const GiantJackBeanstalk: React.FC<{ t: number }> = ({ t }) => {
  const bark = useMemo(() => createBarkTextures(2, 8), []);
  const strands = useMemo(() => {
    return [0, 1, 2].map((s) => {
      const pts: THREE.Vector3[] = [];
      const phase = (s * Math.PI * 2) / 3;
      for (let i = 0; i <= 52; i++) {
        const k = i / 52;
        const y = k * 23;
        const mainRad = 2.0 * (1 - k * 0.42);
        const mainAng = k * Math.PI * 3.4;
        const twistR = 0.46 * (1 - k * 0.35);
        const twistA = k * Math.PI * 10 + phase;
        pts.push(
          new THREE.Vector3(
            Math.cos(mainAng) * mainRad + Math.cos(twistA) * twistR,
            y,
            Math.sin(mainAng) * mainRad + Math.sin(twistA) * twistR,
          ),
        );
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 68, 0.34, 10, false);
    });
  }, []);

  const leaves = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const k = 0.14 + (i / 14) * 0.74;
        const ang = k * Math.PI * 3.4 + (i % 2 === 0 ? 0.6 : -0.6);
        const r = 2.0 * (1 - k * 0.42);
        return {
          pos: [Math.cos(ang) * r, k * 23, Math.sin(ang) * r] as [number, number, number],
          rotY: -ang + (i % 2 === 0 ? 0.5 : -0.5),
          scale: 1.35 - k * 0.45,
          phase: i * 0.8,
        };
      }),
    [],
  );

  return (
    <group position={[-4.8, -0.5, -9.2]}>
      {strands.map((geo, idx) => (
        <mesh key={idx} castShadow receiveShadow geometry={geo}>
          <meshStandardMaterial map={bark.map} bumpMap={bark.bumpMap} bumpScale={0.04} roughness={0.86} />
        </mesh>
      ))}
      {leaves.map((lf, idx) => (
        <group
          key={idx}
          position={lf.pos}
          rotation={[0.25 + Math.sin(t * 1.4 + lf.phase) * 0.03, lf.rotY, 0.35]}
          scale={lf.scale}
        >
          {/* Midrib stem + curved ribbed leaf blade */}
          <mesh castShadow position={[1.1, 0, 0]} scale={[1.9, 0.08, 0.72]}>
            <sphereGeometry args={[0.85, 14, 10]} />
            <meshStandardMaterial color="#2a5a2c" roughness={0.76} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Detailed Shandorian Golden Belfry Sanctuary (fluted columns, pagoda roof, engraved swinging Bell). */
const GoldenBelfry: React.FC<{
  position: [number, number, number];
  t: number;
  ringPower: number;
  masonryTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
}> = ({ position, t, ringPower, masonryTex }) => {
  const bellTex = useMemo(() => createBellTextures(), []);
  const bellSwing = Math.sin(t * 4.2) * 0.14 * ringPower;
  const waveScale = 1 + ((t * 1.8) % 1) * 5.2;
  const waveAlpha = Math.max(0, 1 - ((t * 1.8) % 1)) * ringPower * 0.78;

  return (
    <group position={position}>
      {/* Sculpted stepped cloud-stone summit terrace (not an ugly blob) */}
      <mesh receiveShadow position={[0, -0.35, 0]}>
        <cylinderGeometry args={[4.4, 3.2, 0.7, 24]} />
        <meshStandardMaterial map={masonryTex.map} color="#78726a" roughness={0.82} />
      </mesh>
      {[0, 1, 2].map((s) => (
        <mesh key={s} castShadow receiveShadow position={[0, s * 0.38 + 0.19, 0]}>
          <boxGeometry args={[5.4 - s * 0.75, 0.38, 4.6 - s * 0.75]} />
          <meshStandardMaterial
            map={masonryTex.map}
            color={s === 2 ? '#cc9935' : '#73675b'}
            roughness={0.62}
            metalness={s === 2 ? 0.55 : 0.1}
          />
        </mesh>
      ))}

      {/* 4 corner flaming temple braziers */}
      {[-2.2, 2.2].map((bx) =>
        [-1.8, 1.8].map((bz) => <StreetBrazier key={`${bx}_${bz}`} position={[bx, 0.38, bz]} t={t} light={bx > 0 && bz > 0} />),
      )}

      {/* Wide fluted pillars with stepped capitals */}
      {[-1.78, 1.78].map((px, i) => (
        <group key={i} position={[px, 2.95, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.25, 0.33, 3.6, 16]} />
            <meshStandardMaterial map={masonryTex.map} color="#9f8764" roughness={0.68} />
          </mesh>
          <mesh position={[0, -1.7, 0]}>
            <boxGeometry args={[0.78, 0.24, 0.78]} />
            <meshStandardMaterial color="#cfa03a" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.82, 0]}>
            <boxGeometry args={[0.84, 0.26, 0.84]} />
            <meshStandardMaterial color="#dfb043" metalness={0.72} roughness={0.28} />
          </mesh>
        </group>
      ))}

      {/* Multi-tiered ornate Shandorian pagoda roof */}
      <mesh castShadow position={[0, 4.92, 0]}>
        <boxGeometry args={[4.9, 0.36, 1.28]} />
        <meshStandardMaterial color="#deb042" metalness={0.76} roughness={0.26} />
      </mesh>
      <mesh castShadow position={[0, 5.36, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[2.1, 0.75, 4]} />
        <meshStandardMaterial color="#eec14f" metalness={0.8} roughness={0.24} />
      </mesh>
      <mesh position={[0, 5.88, 0]}>
        <cylinderGeometry args={[0.04, 0.14, 0.45, 10]} />
        <meshStandardMaterial color="#ffe078" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Swinging Giant Golden Bell + Clapper */}
      <group position={[0, 4.45, 0]} rotation={[0, 0, bellSwing]}>
        <mesh castShadow position={[0, -1.05, 0]}>
          <cylinderGeometry args={[0.72, 1.08, 1.85, 28]} />
          <meshStandardMaterial
            map={bellTex.map}
            bumpMap={bellTex.bumpMap}
            bumpScale={0.025}
            metalness={0.9}
            roughness={0.2}
            emissive="#ffae24"
            emissiveIntensity={0.2 + ringPower * 0.4}
          />
        </mesh>
        <mesh position={[0, -0.15, 0]}>
          <sphereGeometry args={[0.72, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial map={bellTex.map} metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, -1.96, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.08, 0.11, 12, 32]} />
          <meshStandardMaterial color="#ffd561" metalness={0.92} roughness={0.18} />
        </mesh>
        {/* Clapper inside bell */}
        <mesh position={[0, -2.02, 0]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color="#a67216" metalness={0.85} roughness={0.25} />
        </mesh>
      </group>

      {ringPower > 0.05 && (
        <mesh position={[0, 3.1, 0]} scale={[waveScale, waveScale, waveScale]} rotation={[Math.PI * 0.42, 0, 0]}>
          <torusGeometry args={[1.1, 0.032, 8, 40]} />
          <meshBasicMaterial color="#ffe47a" transparent opacity={waveAlpha} />
        </mesh>
      )}
      <pointLight position={[0, 3.6, 2.2]} color="#ffd56b" intensity={4.8 + ringPower * 4.5} distance={18} decay={1.6} />
    </group>
  );
};

/** Detailed Multi-Part Sky Caravel (planked hull, curved cloth sail, cabin windows, mast & rigging). */
const DetailedSkyCaravel: React.FC<{ t: number }> = ({ t }) => {
  const x = Math.sin(t * 0.28) * 0.7 - 3.6;
  const z = 10.4 - (t * 0.18) % 2.4;
  const bob = Math.sin(t * 2.1) * 0.07;

  return (
    <group position={[x, 0.55 + bob, z]} rotation={[Math.sin(t * 1.8) * 0.03, 0.36, Math.cos(t * 1.5) * 0.03]}>
      {/* Main white hull + lower oak keel */}
      <mesh castShadow position={[0, -0.05, 0]} scale={[0.8, 0.58, 1.95]}>
        <cylinderGeometry args={[0.62, 0.32, 0.8, 16]} />
        <meshStandardMaterial color="#f0e8dc" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.2, 0]} scale={[0.78, 0.08, 1.88]}>
        <cylinderGeometry args={[0.6, 0.6, 0.6, 16]} />
        <meshStandardMaterial color="#704020" roughness={0.78} />
      </mesh>
      {/* Golden sheer railing trim */}
      <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.8, 1.9, 1]}>
        <torusGeometry args={[0.61, 0.025, 8, 24]} />
        <meshStandardMaterial color="#dfa93d" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Stern cabin with warm glowing paned windows */}
      <mesh castShadow position={[0, 0.45, 0.62]}>
        <boxGeometry args={[0.76, 0.42, 0.68]} />
        <meshStandardMaterial color="#593318" roughness={0.75} />
      </mesh>
      {[-0.2, 0, 0.2].map((wx, k) => (
        <mesh key={k} position={[wx, 0.48, 0.97]}>
          <planeGeometry args={[0.12, 0.16]} />
          <meshStandardMaterial color="#ffe49e" emissive="#ff9f33" emissiveIntensity={1.6} />
        </mesh>
      ))}
      {/* Main mast, yardarms, curved billowing sail */}
      <mesh position={[0, 1.32, -0.08]}>
        <cylinderGeometry args={[0.038, 0.052, 2.2, 10]} />
        <meshStandardMaterial color="#4a2812" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.95, -0.05]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.024, 0.024, 1.45, 8]} />
        <meshStandardMaterial color="#4a2812" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.38, 0.04]} rotation={[0, Math.PI * 0.72, 0]}>
        <cylinderGeometry args={[0.68, 0.68, 1.12, 16, 1, true, 0, Math.PI * 0.56]} />
        <meshStandardMaterial color="#f7f1e3" roughness={0.72} side={THREE.DoubleSide} />
      </mesh>
      {/* Bowsprit + ram figurehead + warm bow lantern */}
      <mesh position={[0, 0.42, -1.42]} rotation={[1.28, 0, 0]}>
        <cylinderGeometry args={[0.024, 0.04, 0.85, 8]} />
        <meshStandardMaterial color="#4a2812" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.46, -1.16]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshStandardMaterial color="#f7f4ec" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.64, -1.72]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshStandardMaterial color="#ffe49e" emissive="#ff9c33" emissiveIntensity={2.2} />
      </mesh>
      <pointLight position={[0, 0.68, -1.72]} color="#ffa645" intensity={2.2} distance={5} decay={2} />
    </group>
  );
};

/** Enel's Golden Ark Maxim flying warship with thunder-drums ring & storm lightning. */
const ThunderArkMaxim: React.FC<{ t: number }> = ({ t }) => {
  const flash = Math.pow(Math.max(0, Math.sin(t * 7.8) * Math.sin(t * 3.3)), 4);
  return (
    <group position={[7.8, 13.8, -14.5]}>
      {/* Multi-layer storm cloud bank */}
      {[
        [0, 0, 0, 3.2, 1.1],
        [-2.4, -0.3, 0.6, 2.3, 0.9],
        [2.6, -0.2, -0.5, 2.5, 0.9],
        [0.5, 0.9, -0.6, 2.1, 0.85],
      ].map(([cx, cy, cz, rx, ry], i) => (
        <mesh key={i} position={[cx, cy, cz]} scale={[rx, ry, rx * 0.7]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial color="#181f33" roughness={0.92} emissive="#4cc9ff" emissiveIntensity={flash * 0.45} />
        </mesh>
      ))}
      {/* Detailed Ark Maxim golden ship */}
      <group position={[0, 0.55 + Math.sin(t * 1.4) * 0.16, 1.0]} rotation={[0, -0.55, 0]}>
        <mesh scale={[2.0, 0.65, 0.95]}>
          <cylinderGeometry args={[0.75, 0.48, 1.1, 16]} />
          <meshStandardMaterial color="#cf9832" metalness={0.86} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[1.4, 0.42, 0.78]} />
          <meshStandardMaterial color="#966820" metalness={0.7} roughness={0.35} />
        </mesh>
        {/* Ring of 6 glowing thunder drums */}
        {[0, 1, 2, 3, 4, 5].map((d) => {
          const a = (d / 6) * Math.PI * 2;
          return (
            <mesh key={d} position={[Math.cos(a) * 0.95, 0.95 + Math.sin(a) * 0.95, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.12, 12]} />
              <meshStandardMaterial color="#f5cf6e" emissive="#5cd6ff" emissiveIntensity={0.45 + flash * 0.9} metalness={0.8} />
            </mesh>
          );
        })}
        <mesh position={[0, 1.15, 0.15]}>
          <cylinderGeometry args={[0.04, 0.05, 1.8, 8]} />
          <meshStandardMaterial color="#b3822e" metalness={0.85} />
        </mesh>
        <mesh position={[0, 1.25, 0.15]}>
          <boxGeometry args={[0.04, 1.1, 1.35]} />
          <meshStandardMaterial color="#f2e2c2" roughness={0.7} />
        </mesh>
      </group>
      {flash > 0.15 && (
        <group position={[-0.4, -3.2, 0.6]}>
          <mesh rotation={[0, 0, 0.22]}>
            <cylinderGeometry args={[0.05, 0.02, 5.2, 6]} />
            <meshBasicMaterial color="#a6f2ff" />
          </mesh>
          <pointLight color="#69e2ff" intensity={10 * flash} distance={26} />
        </group>
      )}
    </group>
  );
};

/**
 * Ex-8 Studio-Film Miniature Skypiea / Shandora City Diorama at [0, -68, -110]:
 * Golden-Hour Twilight sky, wet cobblestone avenues lined with 14+ glowing Shandora buildings & temples,
 * terraced stone seawall & harbor pier, detailed Caravel ship, braided Giant Jack vine, Poneglyph courtyard,
 * Golden Belfry sanctuary, and Ark Maxim thunderheads.
 */
export const SkypieaWorld: React.FC<{ t: number; bellRing?: number }> = ({ t, bellRing = 0.7 }) => {
  const cloudSeaMat = useMemo(() => createCloudSeaMaterial(), []);
  const cobbleTex = useMemo(() => createCobbleTextures(5, 5), []);
  const masonryTex = useMemo(() => createMasonryTextures('#696258', 3, 2), []);
  const roofTerracotta = useMemo(() => createRoofTileTextures('#592d25', '#2a120d', 3, 3), []);
  const roofSlate = useMemo(() => createRoofTileTextures('#2c3a4f', '#151c28', 3, 3), []);
  const poneglyphTex = useMemo(() => createPoneglyphTextures(), []);
  const skyTex = useMemo(() => createTwilightSkyTexture(), []);
  const sunHaloTex = useMemo(() => createSunHaloTexture(), []);
  const jungleTex = useMemo(() => createJungleFloorTexture(), []);
  cloudSeaMat.uniforms.uTime.value = t;

  const buildings = useMemo(
    () => [
      // Left side of Grand Shandora Cobblestone Boulevard
      { pos: [-2.8, 1.2, 2.2] as [number, number, number], ry: 1.48, w: 1.65, d: 1.35, h: 1.8, col: '#d1bfa6', roof: 'slate' },
      { pos: [-3.1, 1.2, -0.1] as [number, number, number], ry: 1.55, w: 1.85, d: 1.45, h: 2.05, col: '#c4b196', roof: 'terra' },
      { pos: [-2.9, 1.6, -2.5] as [number, number, number], ry: 1.42, w: 1.7, d: 1.4, h: 1.75, col: '#d4c3aa', roof: 'slate' },
      { pos: [-2.6, 2.0, -4.9] as [number, number, number], ry: 1.5, w: 1.6, d: 1.35, h: 1.9, col: '#c8b499', roof: 'terra' },
      // Right side of Grand Shandora Cobblestone Boulevard
      { pos: [2.8, 1.2, 2.2] as [number, number, number], ry: -1.48, w: 1.7, d: 1.4, h: 1.85, col: '#cbb89f', roof: 'terra' },
      { pos: [3.1, 1.2, -0.1] as [number, number, number], ry: -1.55, w: 1.8, d: 1.45, h: 1.95, col: '#d6c5ad', roof: 'slate' },
      { pos: [2.9, 1.6, -2.5] as [number, number, number], ry: -1.42, w: 1.65, d: 1.4, h: 1.8, col: '#c3b095', roof: 'terra' },
      { pos: [2.6, 2.0, -4.9] as [number, number, number], ry: -1.5, w: 1.75, d: 1.4, h: 2.0, col: '#d1bfa6', roof: 'slate' },
      // Upper flanking terraces
      { pos: [-4.6, 1.6, -1.4] as [number, number, number], ry: 1.1, w: 1.55, d: 1.3, h: 1.6, col: '#bfb09a', roof: 'terra' },
      { pos: [4.6, 1.6, -1.4] as [number, number, number], ry: -1.1, w: 1.55, d: 1.3, h: 1.6, col: '#bfb09a', roof: 'slate' },
    ],
    [],
  );

  const horizonClouds = useMemo(
    () => [
      [-24, 0.4, -28, 9.5, 1.4],
      [-12, 0.8, -36, 11.5, 1.6],
      [14, 0.6, -32, 10.5, 1.5],
      [25, 0.4, -24, 9.0, 1.3],
    ],
    [],
  );

  return (
    <group position={[0, -68, -110]}>
      {/* Ex-8 Twilight sky dome + soft radial sun halo (no sharp circle edges) */}
      <mesh>
        <sphereGeometry args={[76, 28, 18]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} />
      </mesh>
      <fogExp2 attach="fog" args={['#1d2c48', 0.016]} />
      <mesh position={[-10, 12, -52]}>
        <planeGeometry args={[32, 32]} />
        <meshBasicMaterial map={sunHaloTex} transparent depthWrite={false} />
      </mesh>

      {/* Low cool twilight ambient + warm golden-hour key light */}
      <ambientLight intensity={0.28} color="#5878ad" />
      <directionalLight position={[-12, 22, -26]} intensity={1.75} color="#ffb96e" castShadow />
      <directionalLight position={[14, 12, 18]} intensity={0.55} color="#7ea8e6" />

      {/* Rolling Twilight Cloud Sea */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, -4]} material={cloudSeaMat}>
        <planeGeometry args={[92, 92, 58, 58]} />
      </mesh>

      {/* Distant soft flat-bottomed cumulus cloud shelves (never foreground grey blobs) */}
      {horizonClouds.map(([cx, cy, cz, rx, ry], idx) => (
        <mesh key={idx} position={[cx, cy + Math.sin(t * 0.5 + idx) * 0.14, cz]} scale={[rx, ry, rx * 0.55]}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshStandardMaterial color="#586a87" emissive="#8a5f42" emissiveIntensity={0.25} roughness={0.95} />
        </mesh>
      ))}

      {/* SKY HARBOR QUAY & TIERED MASONRY CLIFF TERRACES (Replaces green blob island!) */}
      <group position={[0, 0, 0]}>
        {/* Lower Harbor Stone Quay */}
        <mesh receiveShadow castShadow position={[0, 0.55, 2.4]}>
          <boxGeometry args={[9.4, 1.2, 6.2]} />
          <meshStandardMaterial map={masonryTex.map} bumpMap={masonryTex.bumpMap} bumpScale={0.025} roughness={0.78} />
        </mesh>
        {/* Wet Cobblestone Harbor Plaza */}
        <mesh receiveShadow position={[0, 1.18, 1.8]}>
          <boxGeometry args={[8.8, 0.08, 6.8]} />
          <meshStandardMaterial map={cobbleTex.map} bumpMap={cobbleTex.bumpMap} bumpScale={0.015} roughness={0.28} metalness={0.12} />
        </mesh>
        {/* Timber Harbor Pier jutting into Cloud Sea */}
        <mesh castShadow receiveShadow position={[-1.4, 0.72, 6.6]}>
          <boxGeometry args={[2.2, 0.14, 3.2]} />
          <meshStandardMaterial color="#4a2a16" roughness={0.8} />
        </mesh>
        {[-2.3, -0.5].map((px) =>
          [5.4, 7.6].map((pz) => (
            <mesh key={`${px}_${pz}`} position={[px, 0.45, pz]}>
              <cylinderGeometry args={[0.08, 0.1, 1.2, 8]} />
              <meshStandardMaterial color="#361d0e" roughness={0.85} />
            </mesh>
          )),
        )}
        <StreetBrazier position={[-2.2, 0.8, 7.8]} t={t} light />

        {/* Cascading Cloud Waterfall off right seawall cliff */}
        <group position={[4.8, 0.2, 3.8]}>
          {[0, 1, 2, 3, 4, 5].map((w) => {
            const fall = (t * 1.2 + w * 0.16) % 1;
            return (
              <mesh key={w} position={[Math.sin(w * 2) * 0.35, 1.1 - fall * 2.2, 0.2]} scale={[1.1, 0.55, 0.5]}>
                <sphereGeometry args={[0.45, 12, 10]} />
                <meshStandardMaterial color="#c9dff5" transparent opacity={0.68 * (1 - fall * 0.55)} roughness={0.9} />
              </mesh>
            );
          })}
        </group>

        {/* Middle Tiered Terrace & Grand Cobblestone Boulevard */}
        <mesh receiveShadow castShadow position={[0, 0.8, -2.5]}>
          <boxGeometry args={[11.2, 1.6, 5.2]} />
          <meshStandardMaterial map={masonryTex.map} bumpMap={masonryTex.bumpMap} bumpScale={0.025} roughness={0.8} />
        </mesh>
        <mesh receiveShadow position={[0, 1.62, -2.5]}>
          <boxGeometry args={[10.8, 0.08, 4.9]} />
          <meshStandardMaterial map={cobbleTex.map} bumpMap={cobbleTex.bumpMap} bumpScale={0.015} roughness={0.28} metalness={0.12} />
        </mesh>

        {/* Upper Sanctuary Terrace & Lush Mossy Forest Flanks */}
        <mesh receiveShadow castShadow position={[0, 1.0, -6.2]}>
          <boxGeometry args={[13.0, 2.0, 4.8]} />
          <meshStandardMaterial map={masonryTex.map} bumpMap={masonryTex.bumpMap} bumpScale={0.025} roughness={0.8} />
        </mesh>
        <mesh receiveShadow position={[0, 2.02, -6.2]}>
          <boxGeometry args={[12.5, 0.08, 4.5]} />
          <meshStandardMaterial map={jungleTex} roughness={0.86} />
        </mesh>
        {/* Central Wet Cobblestone Boulevard running from Harbor -> Belfry */}
        <mesh receiveShadow position={[0, 2.05, -6.0]}>
          <boxGeometry args={[3.2, 0.08, 4.8]} />
          <meshStandardMaterial map={cobbleTex.map} bumpMap={cobbleTex.bumpMap} bumpScale={0.015} roughness={0.26} metalness={0.14} />
        </mesh>

        {/* 10 Detailed Miniature Shandora Houses */}
        {buildings.map((b, idx) => (
          <ShandoraBuilding
            key={idx}
            position={b.pos}
            rotationY={b.ry}
            width={b.w}
            depth={b.d}
            height={b.h}
            wallCol={b.col}
            roofTex={b.roof === 'terra' ? roofTerracotta : roofSlate}
            masonryTex={masonryTex}
          />
        ))}

        {/* Twin Golden Shandorian Ziggurat Temples */}
        <ShandoraTemple position={[-4.8, 2.05, -6.2]} rotationY={0.4} scale={0.95} masonryTex={masonryTex} />
        <ShandoraTemple position={[4.8, 2.05, -6.2]} rotationY={-0.4} scale={0.95} masonryTex={masonryTex} />

        {/* Warm Boulevard Braziers casting wet-cobblestone reflections */}
        <StreetBrazier position={[-1.4, 1.2, 2.6]} t={t} light />
        <StreetBrazier position={[1.4, 1.2, 2.6]} t={t} />
        <StreetBrazier position={[-1.5, 1.62, -1.2]} t={t} light />
        <StreetBrazier position={[1.5, 1.62, -1.2]} t={t} />
        <StreetBrazier position={[-1.5, 2.05, -4.8]} t={t} />
        <StreetBrazier position={[1.5, 2.05, -4.8]} t={t} light />

        {/* Glowing Indigo Poneglyph Altar in Center Courtyard */}
        <group position={[0, 2.08, -5.8]}>
          <mesh castShadow receiveShadow position={[0, 0.12, 0]}>
            <boxGeometry args={[1.8, 0.24, 1.8]} />
            <meshStandardMaterial map={masonryTex.map} roughness={0.75} />
          </mesh>
          <mesh castShadow position={[0, 0.72, 0]} rotation={[0, 0.45, 0]}>
            <boxGeometry args={[0.92, 1.05, 0.92]} />
            <meshStandardMaterial
              map={poneglyphTex.map}
              emissiveMap={poneglyphTex.emissiveMap}
              emissive="#ffcf5c"
              emissiveIntensity={1.1 + 0.35 * Math.sin(t * 2.5)}
              roughness={0.42}
              metalness={0.25}
            />
          </mesh>
        </group>
      </group>

      {/* Twisted Multi-Strand Giant Jack Vine */}
      <GiantJackBeanstalk t={t} />

      {/* Grand Golden Belfry Sanctuary at the peak */}
      <GoldenBelfry position={[0.6, 16.5, -7.2]} t={t} ringPower={bellRing} masonryTex={masonryTex} />

      {/* Detailed Straw-Hat Caravel Ship gliding past the Harbor */}
      <DetailedSkyCaravel t={t} />

      {/* Enel's Ark Maxim Thunderhead */}
      <ThunderArkMaxim t={t} />
    </group>
  );
};
