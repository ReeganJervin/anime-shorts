import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  createAlchemySealMaterial,
  createAshEmberTexture,
  createBrassTextures,
  createDeskWoodTextures,
  createEngravedLidTextures,
  createFlamelSealTextures,
  createOilWaveMaterial,
  createRainWindowMaterial,
  createRepairTicketTexture,
  createSootWipeMaterial,
  createWatchDialTextures,
} from './materials';

export type WatchAnimState = {
  t: number;
  lightning: number;       // 0..1 distant midnight rain storm flash
  sealIntensity: number;   // 0..1 glowing transmutation array over closed lid
  sealBurst: number;       // 0..1 radial cyan spark burst when seal shatters
  pryProgress: number;     // 0..1 brass watch-opener blade prying the fused latch
  lidOpen: number;         // 0..1+ angular factor (with spring bounce overshoot)
  crystalOpen: number;     // 0..1 inner crystal bezel hinge
  oilDropProgress: number; // 0..1 brass oiler needle hovering & releasing golden bead
  oilRipple: number;       // 0..1 concentric golden oil shimmer wave across gears
  tweezeProgress: number;  // 0..1 fine steel tweezers aligning hairspring
  tickSpeed: number;       // 0..1 instantaneous speed of gear train & balance wheel
  tickPhase: number;       // monotonic gear angle integrator (never runs backward)
  sootWipe: number;        // 0..1 cleans charcoal soot off engraved lid
  clothProgress: number;   // 0..1 velvet repair cloth sweeping across inner lid
  fireGlow: number;        // 0..1 flickering hearth-fire reflections ("burned home")
  emberIntensity: number;  // 0..1 glowing fire embers drifting upward
  thumbTouch: number;      // 0..1 watchmaker gloved thumb resting on balance wheel
  tarnishLevel: number;    // 0..1 oxidized dull brass -> gleaming warm gold
};

/** Precision toothed clockwork gear built with ExtrudeGeometry + spokes + ruby cap. */
const ClockGear: React.FC<{
  position: [number, number, number];
  radius: number;
  teeth: number;
  thickness?: number;
  angle?: number;
  spokes?: number;
  brassTex: { map: THREE.Texture; bumpMap: THREE.Texture };
  tarnish?: number;
  rubyCap?: boolean;
}> = ({
  position,
  radius,
  teeth,
  thickness = 0.011,
  angle = 0,
  spokes = 5,
  brassTex,
  tarnish = 0,
  rubyCap = false,
}) => {
  const geo = useMemo(() => {
    const outerR = radius;
    const rootR = radius * 0.87;
    const innerRimR = radius * 0.68;
    const hubR = radius * 0.22;
    const step = (Math.PI * 2) / teeth;

    const shape = new THREE.Shape();
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.18;
      const a2 = a0 + step * 0.34;
      const a3 = a0 + step * 0.52;
      const a4 = a0 + step * 0.68;
      if (i === 0) shape.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
      else shape.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
      shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
      shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
      shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
    }
    shape.closePath();

    if (spokes > 0 && innerRimR > hubR * 1.35) {
      const holeStep = (Math.PI * 2) / spokes;
      const spokePad = 0.14;
      for (let s = 0; s < spokes; s++) {
        const b0 = s * holeStep + spokePad;
        const b1 = (s + 1) * holeStep - spokePad;
        if (b1 <= b0) continue;
        const hole = new THREE.Path();
        hole.moveTo(Math.cos(b0) * hubR, Math.sin(b0) * hubR);
        hole.lineTo(Math.cos(b0) * innerRimR, Math.sin(b0) * innerRimR);
        for (let k = 1; k <= 6; k++) {
          const aa = b0 + ((b1 - b0) * k) / 6;
          hole.lineTo(Math.cos(aa) * innerRimR, Math.sin(aa) * innerRimR);
        }
        for (let k = 6; k >= 0; k--) {
          const aa = b0 + ((b1 - b0) * k) / 6;
          hole.lineTo(Math.cos(aa) * hubR, Math.sin(aa) * hubR);
        }
        hole.closePath();
        shape.holes.push(hole);
      }
    }

    const g = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.0018,
      bevelSize: 0.0018,
      bevelSegments: 2,
    });
    g.rotateX(-Math.PI / 2);
    return g;
  }, [radius, teeth, thickness, spokes]);

  const colorHex = tarnish > 0.5 ? '#876d3f' : '#e6ba5c';

  return (
    <group position={position} rotation={[0, angle, 0]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial
          map={brassTex.map}
          bumpMap={brassTex.bumpMap}
          bumpScale={0.004}
          color={colorHex}
          metalness={0.94}
          roughness={0.14 + tarnish * 0.34}
        />
      </mesh>
      <mesh position={[0, thickness * 0.7, 0]}>
        <cylinderGeometry args={[radius * 0.12, radius * 0.12, thickness * 1.4, 20]} />
        <meshStandardMaterial color="#e8eef6" metalness={0.96} roughness={0.14} />
      </mesh>
      {rubyCap && (
        <mesh position={[0, thickness * 1.38, 0]}>
          <cylinderGeometry args={[radius * 0.09, radius * 0.09, 0.006, 18]} />
          <meshStandardMaterial color="#b01032" emissive="#550618" emissiveIntensity={0.48} metalness={0.35} roughness={0.1} />
        </mesh>
      )}
    </group>
  );
};

/** Rainy midnight workshop bench with storm window, lamp, active tools, and ember atmosphere. */
export const MidnightWorkshop: React.FC<{ anim: WatchAnimState }> = ({ anim }) => {
  const woodTex = useMemo(() => createDeskWoodTextures('#2c180c', '#120702', 3, 2), []);
  const brassTex = useMemo(() => createBrassTextures(), []);
  const ticketTex = useMemo(() => createRepairTicketTexture(), []);
  const rainMat = useMemo(() => createRainWindowMaterial(), []);
  const emberTex = useMemo(() => createAshEmberTexture(), []);

  rainMat.uniforms.uTime.value = anim.t;
  rainMat.uniforms.uFire.value = anim.fireGlow;
  rainMat.uniforms.uLightning.value = anim.lightning;

  const dustMotes = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        x: Math.sin(i * 19.3) * 1.35,
        y: 0.12 + ((i * 0.37) % 1.35),
        z: Math.cos(i * 11.7) * 0.9,
        speed: 0.25 + (i % 5) * 0.08,
        r: 0.0038 + (i % 3) * 0.0022,
      })),
    [],
  );

  const embers = useMemo(
    () =>
      Array.from({ length: 58 }, (_, i) => ({
        x: Math.sin(i * 7.3) * 0.62,
        z: -0.35 + ((i * 0.17) % 0.9),
        phase: (i * 0.17) % 1,
        scale: 0.02 + (i % 4) * 0.014,
        sway: 0.06 + (i % 3) * 0.035,
      })),
    [],
  );

  // When tools aren't actively animated on screen, they rest calmly in their bench spots
  const tweezeResting = anim.tweezeProgress < 0.01;

  return (
    <group>
      {/* Polished walnut workbench reflecting lamp, lightning & embers */}
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <boxGeometry args={[5.4, 0.08, 3.6]} />
        <meshStandardMaterial
          map={woodTex.map}
          bumpMap={woodTex.bumpMap}
          bumpScale={0.014}
          color="#966341"
          roughness={0.22}
          metalness={0.08}
        />
      </mesh>

      {/* Indigo watchmaker cushion mat cleanly centered under the watch */}
      <mesh position={[0, 0.004, 0.02]} receiveShadow>
        <cylinderGeometry args={[0.56, 0.57, 0.008, 64]} />
        <meshStandardMaterial color="#171b27" roughness={0.92} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0.009, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.525, 0.548, 64]} />
        <meshStandardMaterial color="#a68344" metalness={0.86} roughness={0.26} />
      </mesh>

      {/* Solid beveled Repair Ticket No. 002 sitting cleanly clear of the mat */}
      <group position={[0.74, 0.011, 0.2]} rotation={[0, -0.24, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.32, 0.004, 0.48]} />
          <meshStandardMaterial color="#d8c39b" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.0025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.32, 0.48]} />
          <meshStandardMaterial map={ticketTex} roughness={0.85} metalness={0.02} />
        </mesh>
      </group>

      {/* Resting watchmaker tweezers (disappears cleanly into active motion during alignment) */}
      {tweezeResting && (
        <group position={[-0.64, 0.016, 0.24]} rotation={[0, 0.45, 0]}>
          <mesh position={[-0.013, 0, 0]} rotation={[0, 0.04, 0]} castShadow>
            <boxGeometry args={[0.015, 0.006, 0.46]} />
            <meshStandardMaterial color="#d2dbe6" metalness={0.94} roughness={0.2} />
          </mesh>
          <mesh position={[0.013, 0, 0]} rotation={[0, -0.04, 0]} castShadow>
            <boxGeometry args={[0.015, 0.006, 0.46]} />
            <meshStandardMaterial color="#d2dbe6" metalness={0.94} roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* Glass watchmaker oil bottle */}
      <group position={[0.66, 0.002, -0.3]}>
        <mesh position={[0, 0.055, 0]} castShadow>
          <cylinderGeometry args={[0.068, 0.074, 0.11, 24]} />
          <meshPhysicalMaterial color="#d8ebff" transmission={0.88} roughness={0.06} thickness={0.08} ior={1.52} transparent opacity={0.92} />
        </mesh>
        <mesh position={[0, 0.042, 0]}>
          <cylinderGeometry args={[0.058, 0.06, 0.065, 20]} />
          <meshStandardMaterial color="#e09a24" emissive="#884d06" emissiveIntensity={0.35} roughness={0.12} transparent opacity={0.85} />
        </mesh>
        <mesh position={[0, 0.125, 0]} castShadow>
          <cylinderGeometry args={[0.034, 0.036, 0.035, 20]} />
          <meshStandardMaterial map={brassTex.map} color="#c49a45" metalness={0.9} roughness={0.22} />
        </mesh>
      </group>

      {/* Brass jeweler loupe */}
      <group position={[-0.64, 0.042, -0.26]} rotation={[0, -0.35, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.075, 0.09, 0.082, 32, 1, true]} />
          <meshStandardMaterial map={brassTex.map} color="#c99c42" metalness={0.88} roughness={0.26} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.075, 0.008, 12, 32]} />
          <meshStandardMaterial color="#deb45a" metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.025, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.012, 24]} />
          <meshPhysicalMaterial color="#dff2ff" transmission={0.85} roughness={0.05} ior={1.52} transparent opacity={0.75} />
        </mesh>
      </group>

      {/* Articulated brass vintage desk lamp silhouette far left (clear of HUD badges) */}
      <group position={[-1.34, 0.06, -0.78]} rotation={[0, 0.58, 0]}>
        <mesh position={[0, 0.03, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.19, 0.06, 28]} />
          <meshStandardMaterial color="#2b2119" metalness={0.75} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.45, 0]} rotation={[0, 0, -0.22]} castShadow>
          <cylinderGeometry args={[0.016, 0.018, 0.9, 14]} />
          <meshStandardMaterial color="#b3883c" metalness={0.88} roughness={0.26} />
        </mesh>
        <mesh position={[0.28, 0.98, 0.06]} rotation={[0.15, 0, -0.82]} castShadow>
          <cylinderGeometry args={[0.014, 0.016, 0.65, 14]} />
          <meshStandardMaterial color="#b3883c" metalness={0.88} roughness={0.26} />
        </mesh>
        <group position={[0.58, 1.12, 0.14]} rotation={[0.35, 0, -0.58]}>
          <mesh castShadow>
            <coneGeometry args={[0.24, 0.24, 28, 1, true]} />
            <meshStandardMaterial color="#1f472d" metalness={0.55} roughness={0.28} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <sphereGeometry args={[0.055, 16, 16]} />
            <meshStandardMaterial color="#fff3cf" emissive="#ffb955" emissiveIntensity={3.2} />
          </mesh>
        </group>
      </group>

      {/* Midnight rainy workshop window */}
      <group position={[0, 1.36, -1.82]}>
        <mesh material={rainMat}>
          <planeGeometry args={[4.6, 3.3]} />
        </mesh>
        {[-1.35, 0, 1.35].map((x, idx) => (
          <mesh key={idx} position={[x, 0, 0.04]} castShadow>
            <boxGeometry args={[0.09, 3.3, 0.09]} />
            <meshStandardMaterial color="#170c06" roughness={0.7} />
          </mesh>
        ))}
        {[-0.55, 0.55].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0.04]} castShadow>
            <boxGeometry args={[4.6, 0.08, 0.09]} />
            <meshStandardMaterial color="#170c06" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Drifting lamp dust motes */}
      {dustMotes.map((m, idx) => {
        const y = m.y + Math.sin(anim.t * m.speed + idx) * 0.06;
        const x = m.x + Math.cos(anim.t * m.speed * 0.7 + idx) * 0.04;
        return (
          <mesh key={idx} position={[x, y, m.z]}>
            <sphereGeometry args={[m.r, 6, 6]} />
            <meshBasicMaterial color="#ffdca8" transparent opacity={0.3} />
          </mesh>
        );
      })}

      {/* Sentimental firelight ash embers drifting through workshop depth */}
      {anim.emberIntensity > 0.02 &&
        embers.map((e, idx) => {
          const p = (e.phase + anim.t * 0.18) % 1;
          const x = e.x + Math.sin(anim.t * 2.2 + idx) * e.sway;
          const y = 0.04 + p * 1.48;
          const fade = Math.sin(p * Math.PI) * anim.emberIntensity;
          return (
            <sprite key={idx} position={[x, y, e.z]} scale={[e.scale, e.scale, 1]}>
              <spriteMaterial map={emberTex} transparent opacity={fade * 0.92} blending={THREE.AdditiveBlending} depthWrite={false} />
            </sprite>
          );
        })}
    </group>
  );
};

/** Edward Elric's State Alchemist Watch + animated repair tools (knife, oiler, tweezers, velvet cloth, thumb). */
export const StateAlchemistWatch: React.FC<{ anim: WatchAnimState }> = ({ anim }) => {
  const flamelTex = useMemo(() => createFlamelSealTextures(), []);
  const engravedTex = useMemo(() => createEngravedLidTextures(), []);
  const dialTex = useMemo(() => createWatchDialTextures(), []);
  const brassTex = useMemo(() => createBrassTextures(), []);
  const sootMat = useMemo(() => createSootWipeMaterial(), []);
  const sealMat = useMemo(() => createAlchemySealMaterial(), []);
  const oilWaveMat = useMemo(() => createOilWaveMaterial(), []);

  sootMat.uniforms.uWipe.value = anim.sootWipe;
  sealMat.uniforms.uTime.value = anim.t;
  sealMat.uniforms.uIntensity.value = anim.sealIntensity;
  oilWaveMat.uniforms.uProgress.value = anim.oilRipple;

  const caseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.056),
      new THREE.Vector2(0.32, -0.056),
      new THREE.Vector2(0.415, -0.044),
      new THREE.Vector2(0.448, -0.015),
      new THREE.Vector2(0.452, 0.026),
      new THREE.Vector2(0.435, 0.045),
      new THREE.Vector2(0.405, 0.045),
      new THREE.Vector2(0.405, -0.014),
      new THREE.Vector2(0.0, -0.014),
    ];
    return new THREE.LatheGeometry(pts, 72);
  }, []);

  // Precomputed radial cyan burst particles when transmutation weld shatters
  const sparks = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        a: (i / 18) * Math.PI * 2 + 0.15,
        vy: 0.25 + (i % 4) * 0.14,
        speed: 0.42 + (i % 3) * 0.18,
      })),
    [],
  );

  const ph = anim.tickPhase;
  const fastAngle = ph * 4.4;
  const medAngle = -ph * 1.95;
  const slowAngle = ph * 0.74;
  const balanceSwing = Math.sin(ph * 22.0) * 0.74 * Math.min(1, anim.tickSpeed * 1.35);
  const stepSecond = -(Math.floor(ph * 2) * (Math.PI / 30)) - 0.82;

  const openAngle = -anim.lidOpen * 1.84;
  const R = 0.436;

  // Tool motion curves
  const prySlide = Math.sin(anim.pryProgress * Math.PI);
  const pryTwist = Math.pow(prySlide, 2) * 0.22;

  const oilIn = Math.sin(anim.oilDropProgress * Math.PI);
  const oilDropFall = Math.max(0, Math.min(1, (anim.oilDropProgress - 0.35) / 0.45));

  const twIn = Math.sin(anim.tweezeProgress * Math.PI);
  const clothSweep = anim.clothProgress; // 0 -> 1 diagonally across inner silver lid face

  return (
    <group position={[0, 0.068, 0.02]}>
      {/* Main solid brushed-silver hunter pocket watch lower body */}
      <mesh geometry={caseGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#d2dae6" metalness={0.95} roughness={0.16} />
      </mesh>

      {/* Dark obsidian inner movement well */}
      <mesh position={[0, -0.012, 0]}>
        <cylinderGeometry args={[0.395, 0.395, 0.01, 64]} />
        <meshStandardMaterial color="#101319" metalness={0.68} roughness={0.36} />
      </mesh>

      {/* Recessed brushed-brass mainplate bridges */}
      <mesh position={[0, -0.004, -0.09]} castShadow>
        <boxGeometry args={[0.42, 0.006, 0.18]} />
        <meshStandardMaterial map={brassTex.map} color={anim.tarnishLevel > 0.5 ? '#846c40' : '#cc9e46'} metalness={0.9} roughness={0.26} />
      </mesh>
      <mesh position={[0.13, -0.002, 0.14]} rotation={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[0.26, 0.006, 0.09]} />
        <meshStandardMaterial map={brassTex.map} color={anim.tarnishLevel > 0.5 ? '#846c40' : '#d6a94f'} metalness={0.9} roughness={0.24} />
      </mesh>

      {/* Precision Mechanical Brass Gear Train */}
      <ClockGear position={[0, 0.006, 0]} radius={0.14} teeth={30} thickness={0.01} angle={slowAngle} spokes={6} brassTex={brassTex} tarnish={anim.tarnishLevel} rubyCap />
      <ClockGear position={[-0.145, 0.004, -0.075]} radius={0.095} teeth={22} thickness={0.01} angle={medAngle + 0.2} spokes={5} brassTex={brassTex} tarnish={anim.tarnishLevel} rubyCap />
      <ClockGear position={[0.14, 0.01, -0.09]} radius={0.088} teeth={20} thickness={0.011} angle={fastAngle + 0.15} spokes={5} brassTex={brassTex} tarnish={anim.tarnishLevel} />
      <ClockGear position={[0.02, 0.012, 0.148]} radius={0.072} teeth={18} thickness={0.01} angle={-fastAngle * 1.4} spokes={4} brassTex={brassTex} tarnish={anim.tarnishLevel} rubyCap />

      {/* Star Balance Wheel (10:15 lower-left quadrant) */}
      <group position={[-0.14, 0.016, 0.12]} rotation={[0, balanceSwing, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.082, 0.009, 12, 36]} />
          <meshStandardMaterial color={anim.tarnishLevel > 0.5 ? '#967841' : '#f4c962'} metalness={0.95} roughness={0.13} />
        </mesh>
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((rot, idx) => (
          <mesh key={idx} rotation={[0, rot, 0]}>
            <boxGeometry args={[0.16, 0.005, 0.01]} />
            <meshStandardMaterial color="#edc15b" metalness={0.93} roughness={0.16} />
          </mesh>
        ))}
        {[0.022, 0.036, 0.05].map((sr, idx) => (
          <mesh key={idx} position={[0, 0.006, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[sr, 0.0022, 8, 28]} />
            <meshStandardMaterial color="#70abff" metalness={0.94} roughness={0.12} />
          </mesh>
        ))}
        <mesh position={[0, 0.01, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.012, 16]} />
          <meshStandardMaterial color="#b01032" emissive="#550618" emissiveIntensity={0.5} metalness={0.4} roughness={0.1} />
        </mesh>
      </group>

      {/* Concentric golden oil shimmer wave spreading across the gears */}
      {anim.oilRipple > 0.01 && anim.oilRipple < 0.99 && (
        <mesh position={[0, 0.031, 0]} rotation={[-Math.PI / 2, 0, 0]} material={oilWaveMat}>
          <circleGeometry args={[0.36, 48]} />
        </mesh>
      )}

      {/* Ivory-Enamel Skeletonized Roman Chapter Dial */}
      <mesh position={[0, 0.034, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[0.392, 64]} />
        <meshStandardMaterial map={dialTex} transparent alphaTest={0.4} roughness={0.22} metalness={0.05} />
      </mesh>

      {/* Blued-Steel Spade Hands */}
      <group position={[0, 0.038, 0]}>
        <group rotation={[0, -0.92, 0]}>
          <mesh position={[0, 0, -0.095]} castShadow>
            <boxGeometry args={[0.016, 0.004, 0.19]} />
            <meshStandardMaterial color="#18325c" metalness={0.94} roughness={0.16} />
          </mesh>
        </group>
        <group rotation={[0, 0.96, 0]}>
          <mesh position={[0, 0.004, -0.145]} castShadow>
            <boxGeometry args={[0.011, 0.004, 0.29]} />
            <meshStandardMaterial color="#18325c" metalness={0.94} roughness={0.16} />
          </mesh>
        </group>
        <group rotation={[0, stepSecond, 0]}>
          <mesh position={[0, 0.008, -0.13]} castShadow>
            <boxGeometry args={[0.0045, 0.003, 0.28]} />
            <meshStandardMaterial color="#d8a238" metalness={0.95} roughness={0.14} />
          </mesh>
        </group>
        <mesh position={[0, 0.01, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.018, 16]} />
          <meshStandardMaterial color="#e8c36a" metalness={0.95} roughness={0.14} />
        </mesh>
      </group>

      {/* Beveled Crystal Bezel Glass */}
      <group position={[0, 0.044, -0.405]} rotation={[anim.crystalOpen * -0.58, 0, 0]}>
        <mesh position={[0, 0, 0.405]}>
          <cylinderGeometry args={[0.398, 0.405, 0.006, 64]} />
          <meshPhysicalMaterial color="#eef7ff" transmission={0.94} roughness={0.04} ior={1.52} transparent opacity={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.405]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.402, 0.011, 14, 64]} />
          <meshStandardMaterial color="#dce4ee" metalness={0.95} roughness={0.14} />
        </mesh>
      </group>

      {/* Stem, Knurled Crown & Bowed Pocket Watch Suspension Ring at 12 o'clock (-Z) */}
      <group position={[0, 0.01, -0.45]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.052, 0.07, 24]} />
          <meshStandardMaterial color="#d2dae4" metalness={0.95} roughness={0.16} />
        </mesh>
        <mesh position={[0, 0, -0.058]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.068, 0.062, 0.048, 28]} />
          <meshStandardMaterial color="#dde5ef" metalness={0.95} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.006, -0.068]} rotation={[Math.PI / 2 - 0.14, 0, 0]} castShadow>
          <torusGeometry args={[0.11, 0.014, 14, 40]} />
          <meshStandardMaterial color="#cfd7e2" metalness={0.95} roughness={0.16} />
        </mesh>
      </group>

      {/* Hinged Silver Hunter Lid */}
      <group position={[0, 0.048, -R]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.16, 16]} />
          <meshStandardMaterial color="#d8e0ea" metalness={0.95} roughness={0.16} />
        </mesh>

        <group rotation={[openAngle, 0, 0]}>
          <group position={[0, 0, R]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[R, R + 0.012, 0.022, 72]} />
              <meshStandardMaterial color="#ced6e0" metalness={0.95} roughness={0.18} />
            </mesh>

            {/* Exterior State Alchemist Flamel Surface */}
            <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
              <circleGeometry args={[R - 0.008, 72]} />
              <meshStandardMaterial map={flamelTex.map} bumpMap={flamelTex.bumpMap} bumpScale={0.014} metalness={0.92} roughness={0.22} />
            </mesh>

            {/* Glowing Alchemy Transmutation Circle projected directly onto the sealed outer lid */}
            {anim.sealIntensity > 0.01 && (
              <mesh position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]} material={sealMat}>
                <circleGeometry args={[R + 0.05, 64]} />
              </mesh>
            )}

            {/* Inner Carved Steel Lid: "Don't forget 3.Oct.11" */}
            <mesh position={[0, -0.012, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
              <circleGeometry args={[R - 0.01, 72]} />
              <meshStandardMaterial map={engravedTex.map} bumpMap={engravedTex.bumpMap} bumpScale={0.016} metalness={0.92} roughness={0.22} />
            </mesh>

            {/* Animated Soot Layer wiping cleanly off */}
            <mesh position={[0, -0.014, 0]} rotation={[Math.PI / 2, 0, 0]} material={sootMat}>
              <circleGeometry args={[R - 0.009, 64]} />
            </mesh>

            {/* Delicate brass-ferrule camel-hair watchmaker dusting brush sweeping cleanly across lid */}
            {clothSweep > 0.02 && clothSweep < 0.98 && (
              <group
                position={[
                  (clothSweep - 0.45) * 0.85,
                  -0.058,
                  -(clothSweep - 0.42) * 0.56 + 0.12,
                ]}
                rotation={[0.42, 0.25, -0.58]}
              >
                {/* Soft splayed tapered bristles */}
                <mesh position={[0, 0.032, 0]}>
                  <cylinderGeometry args={[0.036, 0.012, 0.068, 20]} />
                  <meshStandardMaterial color="#c8ab82" roughness={0.88} metalness={0.05} />
                </mesh>
                {/* Gold brass ferrule collar */}
                <mesh position={[0, -0.012, 0]}>
                  <cylinderGeometry args={[0.013, 0.014, 0.028, 18]} />
                  <meshStandardMaterial color="#dfb256" metalness={0.94} roughness={0.18} />
                </mesh>
                {/* Turned mahogany brush handle */}
                <mesh position={[0, -0.14, 0]} castShadow>
                  <cylinderGeometry args={[0.012, 0.007, 0.24, 16]} />
                  <meshStandardMaterial color="#3c1a0e" roughness={0.42} metalness={0.12} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>

      {/* Alchemy Weld Seam Fracture Ring & Radial Sparks */}
      {anim.sealIntensity > 0.01 && (
        <group position={[0, 0.048, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[R + 0.014, 0.008, 12, 72]} />
            <meshBasicMaterial color="#6ce2ff" transparent opacity={anim.sealIntensity * 0.95} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      )}
      {anim.sealBurst > 0.01 &&
        sparks.map((sp, idx) => {
          const dist = R + anim.sealBurst * sp.speed * 0.85;
          const x = Math.cos(sp.a) * dist;
          const z = Math.sin(sp.a) * dist;
          const y = 0.05 + anim.sealBurst * sp.vy * 0.45 - anim.sealBurst * anim.sealBurst * 0.12;
          return (
            <mesh key={idx} position={[x, y, z]} rotation={[0, -sp.a, 0]}>
              <boxGeometry args={[0.045, 0.006, 0.006]} />
              <meshBasicMaterial color="#96f2ff" transparent opacity={(1 - anim.sealBurst) * 0.95} blending={THREE.AdditiveBlending} />
            </mesh>
          );
        })}

      {/* Watchmaker Brass Case-Opener Knife prying the fused rim open */}
      {prySlide > 0.02 && (
        <group
          position={[0.42 + (1 - prySlide) * 0.36, 0.075, 0.16]}
          rotation={[0, -0.35, -0.22 - pryTwist]}
        >
          <mesh position={[-0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.16, 0.008, 0.036]} />
            <meshStandardMaterial color="#dce4ee" metalness={0.96} roughness={0.14} />
          </mesh>
          <mesh position={[0.11, 0, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.022, 0.24, 14]} />
            <meshStandardMaterial color="#592e16" roughness={0.55} />
          </mesh>
          <mesh position={[0.01, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.02, 0.035, 14]} />
            <meshStandardMaterial color="#d4a74a" metalness={0.9} roughness={0.22} />
          </mesh>
        </group>
      )}

      {/* Precision Brass Oiler Needle kissing central pivot with micro golden oil droplet */}
      {oilIn > 0.02 && (
        <group position={[0.0, 0.065 + (1 - oilIn) * 0.28, 0.0]}>
          <group rotation={[0, 0, -0.48]}>
            <mesh position={[0, 0.14, 0]} castShadow>
              <cylinderGeometry args={[0.0025, 0.006, 0.28, 12]} />
              <meshStandardMaterial color="#e0b352" metalness={0.95} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0.32, 0]} castShadow>
              <cylinderGeometry args={[0.015, 0.01, 0.12, 14]} />
              <meshStandardMaterial color="#2a2420" roughness={0.4} />
            </mesh>
          </group>
          {oilDropFall < 0.98 && (
            <mesh position={[0.004, 0.004 - oilDropFall * 0.055, 0]} scale={[1, 1.25, 1]}>
              <sphereGeometry args={[0.0065, 14, 14]} />
              <meshPhysicalMaterial color="#ffcc4d" emissive="#a85e04" emissiveIntensity={0.45} transmission={0.6} roughness={0.06} ior={1.48} />
            </mesh>
          )}
        </group>
      )}

      {/* Animated Fine Watchmaker Tweezers aligning Balance Hairspring */}
      {twIn > 0.02 && (
        <group
          position={[-0.14 - (1 - twIn) * 0.28, 0.08 + (1 - twIn) * 0.26, 0.14 + (1 - twIn) * 0.18]}
          rotation={[-0.55, 0.65, 0.2]}
        >
          <mesh position={[-0.008, 0.18, 0]} rotation={[0, 0, -0.05]} castShadow>
            <boxGeometry args={[0.01, 0.36, 0.006]} />
            <meshStandardMaterial color="#dce4ee" metalness={0.96} roughness={0.14} />
          </mesh>
          <mesh position={[0.008, 0.18, 0]} rotation={[0, 0, 0.05]} castShadow>
            <boxGeometry args={[0.01, 0.36, 0.006]} />
            <meshStandardMaterial color="#dce4ee" metalness={0.96} roughness={0.14} />
          </mesh>
        </group>
      )}

      {/* Watchmaker Gloved Thumb gently touching Balance Wheel edge to stop time */}
      {anim.thumbTouch > 0.01 && (
        <group
          position={[
            -0.14 + (1 - anim.thumbTouch) * 0.38,
            0.095 + (1 - anim.thumbTouch) * 0.28,
            0.16 + (1 - anim.thumbTouch) * 0.32,
          ]}
          rotation={[0.45, -0.52, -0.35]}
        >
          <mesh castShadow>
            <capsuleGeometry args={[0.072, 0.24, 12, 24]} />
            <meshStandardMaterial color="#1d1816" roughness={0.85} metalness={0.05} />
          </mesh>
          <mesh position={[0, -0.1, 0]} scale={[1.03, 0.35, 1.03]}>
            <sphereGeometry args={[0.072, 16, 16]} />
            <meshStandardMaterial color="#2a221f" roughness={0.78} metalness={0.08} />
          </mesh>
        </group>
      )}
    </group>
  );
};
