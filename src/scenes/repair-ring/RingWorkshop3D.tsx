import React, { useMemo } from 'react';
import * as THREE from 'three';

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
import {
  createAshEmberTexture,
  createBrassTextures,
  createDaylightWindowMaterial,
  createDeskWoodTextures,
  createRingCurseShaderMaterial,
  createRingEngravingTextures,
  createRingTicketTexture,
  createSunbeamMaterial,
} from './materials';

export type RingAnimState = {
  t: number;
  warp: number;           // 0..1 ring deformation (1 = bent oval, taps down to 0)
  sootLevel: number;      // 0..1 dark soot tarnish covering silver
  curseStrength: number;  // 0..1 glowing aura around the ring
  cursePurify: number;    // 0..1 morphs violet curse into bright morning gold
  mandrelSlide: number;   // 0..1 chrome ring mandrel gliding inside ring bore
  malletPhase: number;    // 0..1 triggers 3 rhythmic hammer taps on mandrel
  tapSparks: number;      // 0..1 spark burst intensity around mallet impact
  brushProgress: number;  // 0..1 camel-hair brush polishing away soot
  ringTilt: number;       // 0..1 tilts ring slightly open to showcase "Yuta & Rika" inner text
  chainReveal: number;    // 0..1 watchmaker tweezers threading ring onto silver chain
  sunBoost: number;       // 0..1 radiant golden sunlight swell at curse-break climax
};

/** Bright sunlit daytime jewelry workshop: honey-oak workbench, sunny clouds window, sunbeams & tools. */
export const DaytimeWorkshop: React.FC<{ anim: RingAnimState }> = ({ anim }) => {
  const woodTex = useMemo(() => createDeskWoodTextures('#8f5932', '#522c14', 3, 2), []);
  const brassTex = useMemo(() => createBrassTextures(), []);
  const ticketTex = useMemo(() => createRingTicketTexture(), []);
  const winMat = useMemo(() => createDaylightWindowMaterial(), []);
  const beamMat = useMemo(() => createSunbeamMaterial(), []);
  const sparkleTex = useMemo(() => createAshEmberTexture(), []);

  winMat.uniforms.uTime.value = anim.t;
  winMat.uniforms.uSunBoost.value = anim.sunBoost;
  beamMat.uniforms.uIntensity.value = 0.85 + anim.sunBoost * 0.8;

  const dustMotes = useMemo(
    () =>
      Array.from({ length: 56 }, (_, i) => ({
        x: Math.sin(i * 17.3) * 1.35,
        y: 0.1 + ((i * 0.31) % 1.45),
        z: Math.cos(i * 11.9) * 0.9,
        speed: 0.22 + (i % 5) * 0.07,
        r: 0.014 + (i % 3) * 0.008,
      })),
    [],
  );

  // Delicate looped silver neck chain resting gracefully on the sunlit cushion
  const chainGeo = useMemo(() => {
    const pts = [
      new THREE.Vector3(-0.34, 0.015, 0.24),
      new THREE.Vector3(-0.22, 0.015, 0.14),
      new THREE.Vector3(-0.08, 0.016, 0.08),
      new THREE.Vector3(0.06, 0.016, 0.05),
      new THREE.Vector3(0.22, 0.015, 0.12),
      new THREE.Vector3(0.32, 0.015, 0.28),
      new THREE.Vector3(0.16, 0.015, 0.41),
      new THREE.Vector3(-0.18, 0.015, 0.38),
      new THREE.Vector3(-0.34, 0.015, 0.24),
    ];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.4);
    return new THREE.TubeGeometry(curve, 96, 0.0042, 10, false);
  }, []);

  const tweezersIn = Math.sin(anim.chainReveal * Math.PI);

  return (
    <group>
      {/* Sunlit honey-walnut workbench */}
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <boxGeometry args={[5.8, 0.08, 3.8]} />
        <meshStandardMaterial
          map={woodTex.map}
          bumpMap={woodTex.bumpMap}
          bumpScale={0.012}
          color="#d29664"
          roughness={0.28}
          metalness={0.04}
        />
      </mesh>

      {/* Rich royal-navy velvet jeweler mat so bright sunlit platinum & gold sparkle cleanly */}
      <mesh position={[0, 0.004, 0.06]} receiveShadow>
        <cylinderGeometry args={[0.56, 0.57, 0.008, 64]} />
        <meshStandardMaterial color="#1f2d42" roughness={0.92} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.009, 0.06]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.525, 0.548, 64]} />
        <meshStandardMaterial color="#c99f54" metalness={0.86} roughness={0.24} />
      </mesh>

      {/* Solid beveled Repair Ticket No. 003 clearly separated at right */}
      <group position={[0.76, 0.012, 0.18]} rotation={[0, -0.22, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.32, 0.004, 0.48]} />
          <meshStandardMaterial color="#f4ebd7" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.0025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.32, 0.48]} />
          <meshStandardMaterial map={ticketTex} roughness={0.82} metalness={0.02} />
        </mesh>
      </group>

      {/* Delicate silver neck chain resting gracefully on cushion */}
      <mesh geometry={chainGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#e8eff8" metalness={0.96} roughness={0.14} />
      </mesh>

      {/* Steel ring sizer gauge fan resting left foreground */}
      <group position={[-0.68, 0.016, 0.24]} rotation={[0, 0.35, 0]}>
        {[-0.22, -0.05, 0.12].map((ang, idx) => (
          <group key={idx} rotation={[0, ang, 0]}>
            <mesh position={[0, 0, -0.08]} castShadow>
              <boxGeometry args={[0.014, 0.004, 0.16]} />
              <meshStandardMaterial color="#dce4ee" metalness={0.94} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.002, -0.19]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[0.045 + idx * 0.006, 0.006, 10, 28]} />
              <meshStandardMaterial color="#e2eaf2" metalness={0.95} roughness={0.14} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.006, 0.01]}>
          <cylinderGeometry args={[0.016, 0.016, 0.014, 16]} />
          <meshStandardMaterial map={brassTex.map} color="#c99c44" metalness={0.9} roughness={0.22} />
        </mesh>
      </group>

      {/* Sunlit brass jeweler's loupe */}
      <group position={[-0.64, 0.042, -0.26]} rotation={[0, -0.32, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.075, 0.09, 0.082, 32, 1, true]} />
          <meshStandardMaterial map={brassTex.map} color="#d4a64a" metalness={0.88} roughness={0.24} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.075, 0.008, 12, 32]} />
          <meshStandardMaterial color="#eec466" metalness={0.92} roughness={0.16} />
        </mesh>
        <mesh position={[0, 0.025, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.012, 24]} />
          <meshPhysicalMaterial color="#eef7ff" transmission={0.88} roughness={0.04} ior={1.52} transparent opacity={0.72} />
        </mesh>
      </group>

      {/* Clear sunlit glass polishing bottle */}
      <group position={[0.68, 0.002, -0.32]}>
        <mesh position={[0, 0.055, 0]} castShadow>
          <cylinderGeometry args={[0.068, 0.074, 0.11, 24]} />
          <meshPhysicalMaterial color="#eef8ff" transmission={0.9} roughness={0.05} thickness={0.08} ior={1.52} transparent opacity={0.88} />
        </mesh>
        <mesh position={[0, 0.125, 0]} castShadow>
          <cylinderGeometry args={[0.034, 0.036, 0.035, 20]} />
          <meshStandardMaterial map={brassTex.map} color="#d0a44c" metalness={0.9} roughness={0.22} />
        </mesh>
      </group>

      {/* Watchmaker tweezers gently setting ring back onto silver neck chain */}
      {tweezersIn > 0.02 && (
        <group
          position={[-0.08 - (1 - tweezersIn) * 0.25, 0.14 + (1 - tweezersIn) * 0.28, 0.12]}
          rotation={[-0.45, 0.42, 0.25]}
        >
          <mesh position={[-0.008, 0.18, 0]} rotation={[0, 0, -0.045]} castShadow>
            <boxGeometry args={[0.01, 0.36, 0.006]} />
            <meshStandardMaterial color="#e4ecf4" metalness={0.96} roughness={0.12} />
          </mesh>
          <mesh position={[0.008, 0.18, 0]} rotation={[0, 0, 0.045]} castShadow>
            <boxGeometry args={[0.01, 0.36, 0.006]} />
            <meshStandardMaterial color="#e4ecf4" metalness={0.96} roughness={0.12} />
          </mesh>
        </group>
      )}

      {/* Bright sunny daytime workshop window */}
      <group position={[0, 1.02, -1.86]}>
        <mesh material={winMat}>
          <planeGeometry args={[4.8, 3.4]} />
        </mesh>
        {/* Warm natural oak window mullions */}
        {[-1.35, 0, 1.35].map((x, idx) => (
          <mesh key={idx} position={[x, 0, 0.04]} castShadow>
            <boxGeometry args={[0.085, 3.4, 0.085]} />
            <meshStandardMaterial color="#593822" roughness={0.62} />
          </mesh>
        ))}
        {[-0.55, 0.55].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0.04]} castShadow>
            <boxGeometry args={[4.8, 0.075, 0.085]} />
            <meshStandardMaterial color="#593822" roughness={0.62} />
          </mesh>
        ))}
      </group>

      {/* Volumetric diagonal morning sunbeams streaming across the workshop */}
      <mesh position={[-0.25, 0.85, -0.65]} rotation={[0.15, 0.18, -0.35]} material={beamMat}>
        <planeGeometry args={[1.65, 2.8]} />
      </mesh>
      <mesh position={[0.35, 0.92, -0.82]} rotation={[0.12, -0.1, -0.35]} material={beamMat}>
        <planeGeometry args={[1.3, 2.6]} />
      </mesh>

      {/* Sparkling golden-white morning dust motes */}
      {dustMotes.map((m, idx) => {
        const y = m.y + Math.sin(anim.t * m.speed + idx) * 0.06;
        const x = m.x + Math.cos(anim.t * m.speed * 0.7 + idx) * 0.05;
        return (
          <sprite key={idx} position={[x, y, m.z]} scale={[m.r, m.r, 1]}>
            <spriteMaterial map={sparkleTex} color="#fff3cc" transparent opacity={0.48} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/** Yuta & Rika's Silver Promise Ring + Chrome Ring Mandrel, Rawhide Mallet, Brush & Curse Aura. */
export const YutaPromiseRing3D: React.FC<{ anim: RingAnimState }> = ({ anim }) => {
  const engraveTex = useMemo(() => createRingEngravingTextures(), []);
  const curseMat = useMemo(() => createRingCurseShaderMaterial(), []);
  const sparkleTex = useMemo(() => createAshEmberTexture(), []);

  curseMat.uniforms.uTime.value = anim.t;
  curseMat.uniforms.uStrength.value = anim.curseStrength;
  curseMat.uniforms.uPurify.value = anim.cursePurify;

  // Sculpted outer silver promise band (LatheGeometry around Y)
  const outerBandGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.126, -0.032),
      new THREE.Vector2(0.142, -0.036),
      new THREE.Vector2(0.158, -0.024),
      new THREE.Vector2(0.16, 0.024),
      new THREE.Vector2(0.142, 0.036),
      new THREE.Vector2(0.126, 0.032),
    ];
    return new THREE.LatheGeometry(pts, 72);
  }, []);

  const sparks = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        a: (i / 16) * Math.PI * 2,
        speed: 0.25 + (i % 3) * 0.12,
        vy: 0.18 + (i % 4) * 0.08,
      })),
    [],
  );

  // Polished metal turns from soot-stained dark charcoal-silver -> bright mirror platinum
  const soot = anim.sootLevel;
  const ringColor = new THREE.Color('#28242e').lerp(new THREE.Color('#f0f4fa'), 1 - soot * 0.85);
  const ringRough = 0.1 + soot * 0.38;

  // Ring elevation & orientation: rests slightly angled forward (0.68 rad) cleanly atop velvet pillow (no clipping)
  const onMandrel = anim.mandrelSlide;
  const posX = lerp(0.0, 0.02, onMandrel);
  const posY = lerp(0.142, 0.24, onMandrel) - anim.chainReveal * 0.015;
  const posZ = lerp(0.06, 0.04, onMandrel) + anim.chainReveal * 0.04;

  // 0.68 rad tilt lets viewer look straight at far inside wall ("Yuta & Rika")!
  // On mandrel, rotates smoothly so bore aligns along X for mallet hammering!
  const rotX = lerp(0.68 + anim.ringTilt * 0.12, 0.0, onMandrel);
  const rotY = lerp(0.0, 0.0, onMandrel);
  const rotZ = lerp(0.0, Math.PI / 2, onMandrel);

  // Dynamic bent squash when warped
  const sx = 1 + anim.warp * 0.16;
  const sz = 1 - anim.warp * 0.2;

  // Mallet swing animation (3 rhythmic downward hammer beats across malletPhase 0..1)
  const tapWave = anim.malletPhase > 0.02 && anim.malletPhase < 0.98
    ? Math.pow(Math.abs(Math.sin(anim.malletPhase * Math.PI * 3)), 0.6)
    : 0;
  const malletVisible = anim.malletPhase > 0.01 && anim.malletPhase < 0.99;

  return (
    <group>
      {/* Low deep-navy velvet ring cushion resting cleanly under the ring */}
      <mesh position={[0, 0.018, 0.06]} rotation={[0.06, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 0.022, 0.26]} />
        <meshStandardMaterial color="#182233" roughness={0.95} />
      </mesh>

      {/* Tapered Chrome Steel Jeweler's Ring Mandrel sliding along X through the ring bore */}
      {onMandrel > 0.01 && (
        <group position={[-0.36 + (1 - onMandrel) * -0.95, 0.24, 0.04]} rotation={[0, 0, -Math.PI / 2]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.105, 0.165, 1.05, 48]} />
            <meshStandardMaterial color="#dfe6f0" metalness={0.96} roughness={0.12} />
          </mesh>
          {/* Size graduation bands */}
          {[-0.22, -0.08, 0.06, 0.2].map((yy, idx) => (
            <mesh key={idx} position={[0, yy, 0]}>
              <cylinderGeometry args={[0.122 + idx * 0.012, 0.122 + idx * 0.012, 0.005, 36]} />
              <meshStandardMaterial color="#6e7785" metalness={0.9} roughness={0.25} />
            </mesh>
          ))}
        </group>
      )}

      {/* Wood & Rawhide Jeweler's Mallet tapping the warped ring round on the mandrel */}
      {malletVisible && (
        <group position={[0.02, 0.42 + (1 - tapWave) * 0.14, 0.04]} rotation={[0, 0, -0.25 + (1 - tapWave) * 0.35]}>
          {/* Mallet cylindrical head */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.048, 0.18, 24]} />
            <meshStandardMaterial color="#c99c45" metalness={0.86} roughness={0.26} />
          </mesh>
          {/* Rawhide impact caps */}
          {[-0.095, 0.095].map((zz, idx) => (
            <mesh key={idx} position={[0, 0, zz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.05, 0.022, 24]} />
              <meshStandardMaterial color="#e8cfa0" roughness={0.65} />
            </mesh>
          ))}
          {/* Turned wooden handle */}
          <mesh position={[0.22, 0.06, 0]} rotation={[0, 0, -1.25]} castShadow>
            <cylinderGeometry args={[0.016, 0.02, 0.44, 16]} />
            <meshStandardMaterial color="#593018" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* Hammer Tap Gold Spark Burst */}
      {anim.tapSparks > 0.02 &&
        sparks.map((sp, idx) => {
          const r = 0.14 + anim.tapSparks * sp.speed;
          return (
            <sprite
              key={idx}
              position={[0.02 + Math.cos(sp.a) * r * 0.4, 0.28 + anim.tapSparks * sp.vy, 0.04 + Math.sin(sp.a) * r]}
              scale={[0.042 * (1 - anim.tapSparks * 0.6), 0.042 * (1 - anim.tapSparks * 0.6), 1]}
            >
              <spriteMaterial map={sparkleTex} color="#ffd866" transparent opacity={(1 - anim.tapSparks) * 0.95} blending={THREE.AdditiveBlending} depthWrite={false} />
            </sprite>
          );
        })}

      {/* HERO ARTIFACT: Yuta & Rika's Silver Promise Ring */}
      <group position={[posX, posY, posZ]} rotation={[rotX, rotY, rotZ]} scale={[sx, 1, sz]}>
        {/* Outer brushed platinum ring band */}
        <mesh geometry={outerBandGeo} castShadow receiveShadow>
          <meshStandardMaterial color={ringColor} metalness={0.96} roughness={ringRough} />
        </mesh>

        {/* Inner engraved bore ("Yuta & Rika • Always") facing camera cleanly */}
        <mesh>
          <cylinderGeometry args={[0.1255, 0.1255, 0.062, 72, 1, true]} />
          <meshStandardMaterial
            map={engraveTex.map}
            bumpMap={engraveTex.bumpMap}
            bumpScale={0.006}
            color={ringColor}
            metalness={0.95}
            roughness={ringRough + 0.04}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Minimal faceted inset solitaire bezel & crystal jewel on front rim (+Z) */}
        <group position={[0, 0, 0.16]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.022, 0.016, 0.014, 16]} />
            <meshStandardMaterial color={ringColor} metalness={0.96} roughness={0.14} />
          </mesh>
          <mesh position={[0, 0.01, 0]}>
            <octahedronGeometry args={[0.017, 0]} />
            <meshPhysicalMaterial
              color="#ffffff"
              emissive="#ffe29e"
              emissiveIntensity={0.25 + anim.sunBoost * 0.65}
              transmission={0.92}
              roughness={0.03}
              ior={2.4}
            />
          </mesh>
        </group>

        {/* Swirling JJK Violet Curse Aura turning smoothly into Radiant Morning Gold */}
        {anim.curseStrength > 0.01 && (
          <mesh rotation={[Math.PI / 2, 0, 0]} material={curseMat}>
            <torusGeometry args={[0.145, 0.056, 24, 64]} />
          </mesh>
        )}

        {/* Delicate Polishing Brush buffing soot off the ring exterior */}
        {anim.brushProgress > 0.02 && anim.brushProgress < 0.98 && (
          <group
            position={[
              Math.cos(anim.brushProgress * Math.PI * 1.4) * 0.21,
              0.08,
              Math.sin(anim.brushProgress * Math.PI * 1.4) * 0.21,
            ]}
            rotation={[0.35, anim.brushProgress * 2.0, -0.4]}
          >
            <mesh position={[0, 0.025, 0]}>
              <cylinderGeometry args={[0.028, 0.01, 0.055, 18]} />
              <meshStandardMaterial color="#e8dcc8" roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.01, 0]}>
              <cylinderGeometry args={[0.012, 0.013, 0.024, 16]} />
              <meshStandardMaterial color="#e2b456" metalness={0.94} roughness={0.18} />
            </mesh>
            <mesh position={[0, -0.12, 0]} castShadow>
              <cylinderGeometry args={[0.011, 0.007, 0.2, 14]} />
              <meshStandardMaterial color="#6e3c1e" roughness={0.45} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};
