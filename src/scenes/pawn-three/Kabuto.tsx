import React, { useMemo } from 'react';
import * as THREE from 'three';

type KabutoProps = {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** 0 = resting on counter, 0..1 = elastic bands stretched back ready to shoot */
  pull?: number;
  /** 0..1 = emerald/gold star aura intensity for dramatic inspection & portal transition */
  aura?: number;
  /** subtle wood/brass finish from episode.json */
  poleColor?: string;
  forkColor?: string;
  bandColor?: string;
  accentColor?: string;
};

/**
 * Detailed 3D hero prop of Usopp's 5-pronged Kabuto slingshot:
 * segmented bamboo pole, brass ferrules, swept 5-petal fork crown, elastic power bands,
 * leather pouch, and glowing Pop Green / Star sphere.
 */
export const Kabuto3D: React.FC<KabutoProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  pull = 0,
  aura = 0.25,
  poleColor = '#264d36',
  forkColor = '#1d3b29',
  bandColor = '#f0c243',
  accentColor = '#d6ad55',
}) => {
  const { prongGeos, brassRings, tipOffsets } = useMemo(() => {
    // Center spine + 4 splayed side prongs forming the iconic wide Kabuto lotus crown
    const defs: { pts: [number, number, number][]; r: number }[] = [
      // Outer Left
      { pts: [[0, 0.85, 0], [-0.22, 1.1, 0.02], [-0.56, 1.46, 0.05], [-0.72, 1.85, 0.06]], r: 0.036 },
      // Inner Left
      { pts: [[0, 0.9, 0], [-0.14, 1.24, -0.02], [-0.34, 1.62, -0.02], [-0.42, 1.96, 0]], r: 0.038 },
      // Center Spine
      { pts: [[0, 0.92, 0], [0, 1.35, -0.05], [0, 1.78, -0.04], [0, 2.12, 0]], r: 0.042 },
      // Inner Right
      { pts: [[0, 0.9, 0], [0.14, 1.24, -0.02], [0.34, 1.62, -0.02], [0.42, 1.96, 0]], r: 0.038 },
      // Outer Right
      { pts: [[0, 0.85, 0], [0.22, 1.1, 0.02], [0.56, 1.46, 0.05], [0.72, 1.85, 0.06]], r: 0.036 },
    ];
    const geos = defs.map((d) => {
      const curve = new THREE.CatmullRomCurve3(d.pts.map((p) => new THREE.Vector3(...p)));
      return new THREE.TubeGeometry(curve, 18, d.r, 10, false);
    });
    const rings = [-0.75, -0.25, 0.25, 0.72, 0.88];
    const tips: [number, number, number][] = [
      [-0.72, 1.85, 0.06],
      [-0.42, 1.96, 0],
      [0.42, 1.96, 0],
      [0.72, 1.85, 0.06],
    ];
    return { prongGeos: geos, brassRings: rings, tipOffsets: tips };
  }, []);

  // Elastic band pouch retreats along -Z as pull grows
  const pouchPos: [number, number, number] = [0, 1.32 - pull * 0.12, 0.14 + pull * 1.15];

  const bandGeos = useMemo(() => {
    const pv = new THREE.Vector3(...pouchPos);
    return tipOffsets.map((tip) => {
      const mid = new THREE.Vector3((tip[0] + pv.x) * 0.5, (tip[1] + pv.y) * 0.5 - 0.06, (tip[2] + pv.z) * 0.5 + 0.03);
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(...tip), mid, pv]);
      return new THREE.TubeGeometry(curve, 10, 0.015, 6, false);
    });
  }, [pouchPos[1], pouchPos[2], tipOffsets]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main segmented bamboo staff */}
      <mesh castShadow receiveShadow position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.044, 0.048, 1.95, 16]} />
        <meshStandardMaterial color={poleColor} roughness={0.42} metalness={0.12} />
      </mesh>
      {/* Wrapped brown leather mid-grip */}
      <mesh castShadow receiveShadow position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.052, 0.052, 0.42, 16]} />
        <meshStandardMaterial color="#3c2214" roughness={0.78} metalness={0.05} />
      </mesh>
      {/* Brass collar & ferrule joints */}
      {brassRings.map((y, idx) => (
        <mesh key={idx} castShadow position={[0, y, 0]}>
          <cylinderGeometry args={[0.056, 0.056, 0.042, 18]} />
          <meshStandardMaterial color={accentColor} roughness={0.24} metalness={0.86} />
        </mesh>
      ))}
      {/* Brass butt cap */}
      <mesh position={[0, -1.03, 0]}>
        <sphereGeometry args={[0.052, 14, 12]} />
        <meshStandardMaterial color={accentColor} roughness={0.22} metalness={0.88} />
      </mesh>
      {/* Brass junction medallion at crown root */}
      <mesh castShadow position={[0, 0.89, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.088, 0.088, 0.08, 18]} />
        <meshStandardMaterial color={accentColor} roughness={0.22} metalness={0.88} emissive={accentColor} emissiveIntensity={aura * 0.4} />
      </mesh>

      {/* 5 Curved fork prongs + golden tip caps */}
      {prongGeos.map((geo, i) => (
        <mesh key={i} geometry={geo} castShadow receiveShadow>
          <meshStandardMaterial color={forkColor} roughness={0.38} metalness={0.15} />
        </mesh>
      ))}
      {[-0.72, -0.42, 0, 0.42, 0.72].map((x, i) => {
        const y = i === 2 ? 2.12 : i === 1 || i === 3 ? 1.96 : 1.85;
        const z = i === 0 || i === 4 ? 0.06 : 0;
        return (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[0.048, 12, 10]} />
            <meshStandardMaterial color={accentColor} roughness={0.2} metalness={0.9} emissive="#ffbe44" emissiveIntensity={aura * 0.45} />
          </mesh>
        );
      })}

      {/* 4 Elastic amber power bands */}
      {bandGeos.map((geo, i) => (
        <mesh key={i} geometry={geo} castShadow>
          <meshStandardMaterial color={bandColor} roughness={0.35} metalness={0.15} emissive="#f5a623" emissiveIntensity={0.25 + pull * 1.1 + aura * 0.35} />
        </mesh>
      ))}

      {/* Leather pouch + glowing Pop Green ammo orb */}
      <group position={pouchPos}>
        <mesh castShadow>
          <boxGeometry args={[0.14, 0.1, 0.05]} />
          <meshStandardMaterial color="#3b2012" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0, -0.055]}>
          <sphereGeometry args={[0.062, 16, 14]} />
          <meshStandardMaterial
            color="#3fe07d"
            roughness={0.2}
            metalness={0.1}
            emissive="#29e878"
            emissiveIntensity={0.6 + aura * 2.2 + pull * 2.6}
          />
        </mesh>
      </group>

      {/* Soft Kabuto aura ring around fork center for portal & showcase shimmer */}
      {aura > 0.05 && (
        <mesh position={[0, 1.48, 0]}>
          <torusGeometry args={[0.58, 0.014, 10, 48]} />
          <meshBasicMaterial color="#4effa1" transparent opacity={Math.min(0.85, aura * 0.55)} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

/** Carved mahogany cradle rack so Kabuto rests proudly above the counter felt without clipping. */
export const KabutoCradle3D: React.FC<{ position?: [number, number, number]; rotationY?: number }> = ({
  position = [0, 1.06, 0.08],
  rotationY = 0,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh castShadow receiveShadow position={[0, 0.025, 0]}>
      <boxGeometry args={[0.92, 0.05, 0.24]} />
      <meshStandardMaterial color="#381d0f" roughness={0.55} />
    </mesh>
    {[-0.3, 0.28].map((x, i) => (
      <group key={i} position={[x, 0.14, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.06, 0.22, 0.12]} />
          <meshStandardMaterial color="#381d0f" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <boxGeometry args={[0.08, 0.03, 0.14]} />
          <meshStandardMaterial color="#d6ad55" metalness={0.85} roughness={0.25} />
        </mesh>
      </group>
    ))}
  </group>
);

/** Illuminated mahogany & glass museum display case + brass lock on the counter. */
export const GlassDisplayCase3D: React.FC<{
  position?: [number, number, number];
  /** 0 = open back, 1 = sealed & locked */
  locked?: number;
}> = ({ position = [1.45, 0, -0.1], locked = 0 }) => {
  const lidAngle = (1 - locked) * -Math.PI * 0.44;
  return (
    <group position={position}>
      {/* Velvet & walnut plinth */}
      <mesh castShadow receiveShadow position={[0, 0.05, 0]}>
        <boxGeometry args={[1.25, 0.1, 0.72]} />
        <meshStandardMaterial color="#2a150e" roughness={0.55} />
      </mesh>
      <mesh receiveShadow position={[0, 0.106, 0]}>
        <boxGeometry args={[1.12, 0.018, 0.6]} />
        <meshStandardMaterial color="#3b0c15" roughness={0.92} />
      </mesh>
      {/* Brass corner trim */}
      {[-0.6, 0.6].map((x) =>
        [-0.33, 0.33].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.055, z]}>
            <boxGeometry args={[0.07, 0.11, 0.07]} />
            <meshStandardMaterial color="#d6ad55" roughness={0.25} metalness={0.85} />
          </mesh>
        )),
      )}
      {/* Pivoting glass hood */}
      <group position={[0, 0.11, -0.32]} rotation={[lidAngle, 0, 0]}>
        <group position={[0, 0.28, 0.32]}>
          <mesh>
            <boxGeometry args={[1.18, 0.56, 0.64]} />
            <meshStandardMaterial color="#cfefff" transparent opacity={0.18} roughness={0.08} metalness={0.35} depthWrite={false} />
          </mesh>
          {/* Brass frame bars */}
          <mesh position={[0, 0.28, 0.32]}>
            <boxGeometry args={[1.2, 0.025, 0.025]} />
            <meshStandardMaterial color="#d6ad55" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.28, -0.32]}>
            <boxGeometry args={[1.2, 0.025, 0.025]} />
            <meshStandardMaterial color="#d6ad55" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* Front latch & lock glow when shut */}
          <mesh position={[0, -0.22, 0.33]}>
            <boxGeometry args={[0.14, 0.1, 0.04]} />
            <meshStandardMaterial color="#e6bf5a" metalness={0.9} roughness={0.2} emissive="#7fc08f" emissiveIntensity={locked > 0.8 ? 1.5 : 0} />
          </mesh>
        </group>
      </group>
      {locked > 0.5 && <pointLight position={[0, 0.55, 0]} color="#ffdf9e" intensity={locked * 2.2} distance={3} />}
    </group>
  );
};

/** Stack of minted Berries gold coins + drawstring pouch on the counter. */
export const BerryTreasure3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({ position = [0, 0, 0], scale = 1 }) => {
  const coins = useMemo(
    () => [
      [0, 0.015, 0],
      [0.01, 0.042, -0.01],
      [-0.006, 0.068, 0.008],
      [0.18, 0.015, 0.09],
      [0.185, 0.042, 0.085],
      [-0.18, 0.015, 0.12],
    ],
    [],
  );
  return (
    <group position={position} scale={scale}>
      {/* Leather Berry Pouch */}
      <mesh castShadow position={[-0.06, 0.14, -0.08]}>
        <sphereGeometry args={[0.16, 14, 12]} />
        <meshStandardMaterial color="#704a28" roughness={0.85} />
      </mesh>
      <mesh castShadow position={[-0.06, 0.29, -0.08]}>
        <coneGeometry args={[0.11, 0.11, 12]} />
        <meshStandardMaterial color="#5c3b1e" roughness={0.85} />
      </mesh>
      <mesh position={[-0.06, 0.25, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.075, 0.014, 8, 16]} />
        <meshStandardMaterial color="#d6ad55" roughness={0.4} metalness={0.6} />
      </mesh>
      {/* Coins */}
      {coins.map((p, i) => (
        <mesh key={i} castShadow position={p as [number, number, number]}>
          <cylinderGeometry args={[0.075, 0.075, 0.024, 18]} />
          <meshStandardMaterial color="#f5c94d" roughness={0.22} metalness={0.88} emissive="#e8a224" emissiveIntensity={0.22} />
        </mesh>
      ))}
    </group>
  );
};
