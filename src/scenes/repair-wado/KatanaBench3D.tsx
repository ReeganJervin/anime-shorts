import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  createAshEmberTexture,
  createBrassTextures,
  createDaylightWindowMaterial,
  createDeskWoodTextures,
  createSteelTarnishMaterial,
  createSunbeamMaterial,
  createTsukaWrapTextures,
  createWadoBladeTextures,
  createWadoTicketTexture,
  createWhetstoneTextures,
} from './materials';

export type WadoAnimState = {
  t: number;
  drawProgress: number;   // 0 = sheathed in white saya, 1 = fully drawn open
  honingMotion: number;   // 0..1 lowers blade onto wet whetstone & strokes back/forth
  honingStroke: number;   // -1..+1 reciprocating honing slide along stone
  polishLevel: number;    // 0 = nicked battle steel, 1 = spotless mirror Hamon
  waterSparks: number;    // 0..1 water mist & crisp edge sparks during honing
  silkLift: number;       // 0..1 tweezers lifting white silk coil -> stopping -> returning
  sunBoost: number;       // 0..1 warm sunlit gleam across hamon & teeth-mark hilt
};

/** Bright sunlit swordsmith workshop: cedar bench, wet Japanese whetstone trough, ticket & sunbeams. */
export const SwordsmithBench: React.FC<{ anim: WadoAnimState }> = ({ anim }) => {
  const woodTex = useMemo(() => createDeskWoodTextures('#8f5932', '#522c14', 3, 2), []);
  const brassTex = useMemo(() => createBrassTextures(), []);
  const stoneTex = useMemo(() => createWhetstoneTextures(), []);
  const ticketTex = useMemo(() => createWadoTicketTexture(), []);
  const winMat = useMemo(() => createDaylightWindowMaterial(), []);
  const beamMat = useMemo(() => createSunbeamMaterial(), []);
  const sparkTex = useMemo(() => createAshEmberTexture(), []);

  winMat.uniforms.uTime.value = anim.t;
  winMat.uniforms.uSunBoost.value = anim.sunBoost;
  beamMat.uniforms.uIntensity.value = 0.85 + anim.sunBoost * 0.75;

  const dustMotes = useMemo(
    () =>
      Array.from({ length: 54 }, (_, i) => ({
        x: Math.sin(i * 17.3) * 1.45,
        y: 0.1 + ((i * 0.31) % 1.45),
        z: Math.cos(i * 11.9) * 0.9,
        speed: 0.22 + (i % 5) * 0.07,
        r: 0.015 + (i % 3) * 0.008,
      })),
    [],
  );

  const silkLiftY = 0.028 + anim.silkLift * 0.11;
  const silkLiftX = 0.68 - anim.silkLift * 0.08;
  const silkLiftZ = 0.28 - anim.silkLift * 0.08;
  const tweezersShow = anim.silkLift > 0.02;

  return (
    <group>
      {/* Sunlit cedar/walnut swordsmith workbench */}
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <boxGeometry args={[6.0, 0.08, 3.8]} />
        <meshStandardMaterial
          map={woodTex.map}
          bumpMap={woodTex.bumpMap}
          bumpScale={0.012}
          color="#cf9260"
          roughness={0.28}
          metalness={0.04}
        />
      </mesh>

      {/* Dark indigo woven sword work cloth down the center */}
      <mesh position={[-0.08, 0.004, 0.02]} receiveShadow>
        <boxGeometry args={[2.15, 0.008, 0.78]} />
        <meshStandardMaterial color="#1d2738" roughness={0.94} />
      </mesh>

      {/* Authentic Japanese Wooden Water Trough & Wet Ceramic Whetstone (front-left) */}
      <group position={[-0.36, 0.032, 0.18]} rotation={[0, 0.04, 0]}>
        {/* Cedar water basin frame */}
        <mesh position={[0, -0.006, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.04, 0.24]} />
          <meshStandardMaterial color="#4f2d18" roughness={0.62} />
        </mesh>
        {/* Shimmering water sheen layer inside basin */}
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.51, 0.19]} />
          <meshStandardMaterial color="#9dc2db" metalness={0.75} roughness={0.08} transparent opacity={0.55} />
        </mesh>
        {/* Raised Awasedo whetstone block */}
        <mesh position={[0, 0.024, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.38, 0.046, 0.13]} />
          <meshStandardMaterial
            map={stoneTex.map}
            roughnessMap={stoneTex.roughnessMap}
            roughness={0.65}
            metalness={0.06}
          />
        </mesh>
      </group>

      {/* Wooden katana cradle stands supporting blade/scabbard cleanly */}
      {[-0.42, 0.28].map((px, idx) => (
        <group key={idx} position={[px, 0.038, -0.18]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.048, 0.065, 0.12]} />
            <meshStandardMaterial color="#381d0e" roughness={0.58} />
          </mesh>
        </group>
      ))}

      {/* Solid beveled Repair Ticket No. 004 at bottom-right clear of silk roll */}
      <group position={[0.78, 0.012, -0.22]} rotation={[0, -0.22, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.32, 0.004, 0.48]} />
          <meshStandardMaterial color="#f4ebd7" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.0025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.32, 0.48]} />
          <meshStandardMaterial map={ticketTex} roughness={0.82} metalness={0.02} />
        </mesh>
      </group>

      {/* Fresh Unused White Tsuka-ito Silk Ribbon Roll + Lifted Tweezers */}
      <group position={[silkLiftX, silkLiftY, silkLiftZ]} rotation={[Math.PI / 2 - anim.silkLift * 0.25, 0.3, 0]}>
        <mesh castShadow receiveShadow>
          <torusGeometry args={[0.065, 0.014, 14, 36]} />
          <meshStandardMaterial color="#f8f6f0" roughness={0.85} />
        </mesh>
        <mesh position={[0.045, -0.055, 0]} rotation={[0, 0, -0.35]} castShadow>
          <boxGeometry args={[0.022, 0.14, 0.004]} />
          <meshStandardMaterial color="#f8f6f0" roughness={0.85} />
        </mesh>
      </group>

      {tweezersShow && (
        <group position={[silkLiftX + 0.04, silkLiftY + 0.15, silkLiftZ + 0.02]} rotation={[-0.3, -0.2, 0.3]}>
          <mesh position={[-0.007, 0.12, 0]} rotation={[0, 0, -0.05]} castShadow>
            <boxGeometry args={[0.01, 0.28, 0.006]} />
            <meshStandardMaterial color="#dce5f0" metalness={0.96} roughness={0.14} />
          </mesh>
          <mesh position={[0.007, 0.12, 0]} rotation={[0, 0, 0.05]} castShadow>
            <boxGeometry args={[0.01, 0.28, 0.006]} />
            <meshStandardMaterial color="#dce5f0" metalness={0.96} roughness={0.14} />
          </mesh>
        </group>
      )}

      {/* Brass water ladle resting beside basin */}
      <group position={[-0.78, 0.036, 0.22]} rotation={[0, 0.45, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.048, 0.04, 0.055, 22]} />
          <meshStandardMaterial map={brassTex.map} color="#c99c44" metalness={0.88} roughness={0.24} />
        </mesh>
        <mesh position={[0.16, 0.012, 0]} rotation={[0, 0, Math.PI / 2 - 0.12]} castShadow>
          <cylinderGeometry args={[0.008, 0.01, 0.28, 12]} />
          <meshStandardMaterial color="#6e3b1e" roughness={0.5} />
        </mesh>
      </group>

      {/* Bright sunny daytime workshop window behind bench */}
      <group position={[0, 1.02, -1.86]}>
        <mesh material={winMat}>
          <planeGeometry args={[4.8, 3.4]} />
        </mesh>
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

      {/* Diagonal morning sunbeams streaming across blade & hilt */}
      <mesh position={[-0.25, 0.85, -0.65]} rotation={[0.15, 0.18, -0.35]} material={beamMat}>
        <planeGeometry args={[1.65, 2.8]} />
      </mesh>
      <mesh position={[0.35, 0.92, -0.82]} rotation={[0.12, -0.1, -0.35]} material={beamMat}>
        <planeGeometry args={[1.3, 2.6]} />
      </mesh>

      {/* Floating sunlit dust motes */}
      {dustMotes.map((m, idx) => {
        const y = m.y + Math.sin(anim.t * m.speed + idx) * 0.06;
        const x = m.x + Math.cos(anim.t * m.speed * 0.7 + idx) * 0.05;
        return (
          <sprite key={idx} position={[x, y, m.z]} scale={[m.r, m.r, 1]}>
            <spriteMaterial map={sparkTex} color="#fff3cc" transparent opacity={0.46} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/** Pure Three.js Wado Ichimonji Katana: curved tamahagane blade, straight suguha hamon, gold tsuba, bite-marked white silk tsuka & white saya. */
export const WadoKatana3D: React.FC<{ anim: WadoAnimState }> = ({ anim }) => {
  const bladeTex = useMemo(() => createWadoBladeTextures(), []);
  const tarnishMat = useMemo(() => createSteelTarnishMaterial(), []);
  const wrapTex = useMemo(() => createTsukaWrapTextures(), []);
  const brassTex = useMemo(() => createBrassTextures(), []);
  const sparkTex = useMemo(() => createAshEmberTexture(), []);

  tarnishMat.uniforms.uPolish.value = anim.polishLevel;

  // Sculpted curved Japanese katana blade (`0` at habaki -> `-1.12` at razor kissaki tip) with normalized UV along sori arc!
  const bladeGeo = useMemo(() => {
    const L = 1.12;
    const N = 36;
    const widthAt = (u: number) => 0.044 * (1 - u * 0.24);
    const soriY = (u: number) => 0.036 * u * u; // subtle upward katana sori curvature

    const shape = new THREE.Shape();
    // Spine (mune) from habaki (0) to kissaki tip (-L)
    shape.moveTo(0, widthAt(0) * 0.5);
    for (let i = 1; i <= N; i++) {
      const u = i / N;
      const x = -u * L;
      const y = soriY(u) + widthAt(u) * 0.5;
      shape.lineTo(x, y);
    }
    // Sharp kissaki point tip
    shape.lineTo(-L - 0.035, soriY(1) + 0.008);
    // Cutting edge (ha) back toward habaki
    for (let i = N; i >= 0; i--) {
      const u = i / N;
      const x = -u * L;
      const y = soriY(u) - widthAt(u) * 0.5;
      shape.lineTo(x, y);
    }
    shape.closePath();

    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.008,
      bevelEnabled: true,
      bevelThickness: 0.0035,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    g.translate(0, 0, -0.004);

    // Normalize UVs cleanly so suguha Hamon lies crisply along the cutting edge (v=0..1 from cutting edge to spine)
    const posAttr = g.attributes.position;
    const uvAttr = g.attributes.uv;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const u = Math.max(0, Math.min(1, -vx / L));
      const baseBottom = soriY(u) - widthAt(u) * 0.52;
      const h = Math.max(0.01, widthAt(u) * 1.04);
      const v = Math.max(0, Math.min(1, (vy - baseBottom) / h));
      uvAttr.setXY(i, u, v);
    }
    uvAttr.needsUpdate = true;
    return g;
  }, []);

  // Curved glossy white Saya scabbard (`TubeGeometry` scaled to oval katana sheath profile)
  const sayaGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const x = -u * 1.18;
      const y = 0.036 * u * u;
      pts.push(new THREE.Vector3(x, y, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 36, 0.031, 16, false);
  }, []);

  // Sparks & water mist particles off whetstone contact during honing
  const sparks = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        phase: (i * 0.17) % 1,
        vx: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 4) * 0.06),
        vy: 0.12 + (i % 5) * 0.04,
        vz: ((i % 3) - 1) * 0.09,
      })),
    [],
  );

  // Scabbard slides smoothly off left as blade draws out (`drawProgress: 0 -> 1`)
  const sayaOffsetX = -anim.drawProgress * 1.38;
  const sayaOffsetZ = -anim.drawProgress * 0.22;

  // When honing on the whetstone (`honingMotion: 0..1`), entire sword glides smoothly forward & lowers blade angle onto wet stone
  const swordX = 0.16 + anim.honingMotion * -0.02 + anim.honingStroke * 0.14 * anim.honingMotion;
  const swordY = 0.115 - anim.honingMotion * 0.028;
  const swordZ = -0.08 + anim.honingMotion * 0.25;
  // Tilt edge slightly down toward wet stone during sharpening; display flat/slightly angled at viewer before/after
  const swordRotX = 0.38 - anim.honingMotion * 1.12;
  const swordRotZ = anim.honingMotion * -0.04;

  return (
    <group>
      {/* Spotless Glossy White Saya Scabbard + White Silk Sageo Cord */}
      <group position={[0.16 + sayaOffsetX, 0.115, -0.08 + sayaOffsetZ]} rotation={[0.38, 0, 0]} scale={[1, 1, 0.54]}>
        <mesh geometry={sayaGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#f6f4ee" metalness={0.12} roughness={0.18} />
        </mesh>
        {/* Gold-trim kurigata cord loop & sageo ribbon band */}
        <mesh position={[-0.22, 0.002, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.034, 0.034, 0.12, 20]} />
          <meshStandardMaterial color="#ece8dc" roughness={0.8} />
        </mesh>
        <mesh position={[-1.18, 0.036, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.032, 0.029, 0.03, 18]} />
          <meshStandardMaterial color="#d4a74a" metalness={0.92} roughness={0.2} />
        </mesh>
      </group>

      {/* WADO ICHIMONJI SWORD ASSEMBLY (Blade, Habaki, Round Gold Tsuba, White Bite-Marked Tsuka Hilt) */}
      <group position={[swordX, swordY, swordZ]} rotation={[swordRotX, 0, swordRotZ]}>
        {/* Curved Forged Steel Blade (`-X` direction from `0` habaki to `-1.12` kissaki) */}
        <mesh geometry={bladeGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={bladeTex.map}
            roughnessMap={bladeTex.roughnessMap}
            color="#eef4fc"
            emissive="#253242"
            emissiveIntensity={0.22 + anim.sunBoost * 0.18}
            metalness={0.58}
            roughness={0.2}
            clearcoat={0.75}
            clearcoatRoughness={0.1}
          />
        </mesh>

        {/* Battle-nick & sea-salt tarnish overlay along blade edge (polishes away cleanly) */}
        {anim.polishLevel < 0.99 && (
          <mesh geometry={bladeGeo} scale={[1, 1.01, 1.08]} material={tarnishMat} />
        )}

        {/* Polished Brass Habaki Blade Collar */}
        <mesh position={[-0.018, 0, 0]} castShadow>
          <boxGeometry args={[0.038, 0.049, 0.02]} />
          <meshStandardMaterial map={brassTex.map} color="#e0b254" metalness={0.94} roughness={0.18} />
        </mesh>

        {/* Iconic Circular Gold Tsuba Guard (clean round disc of Wado Ichimonji) */}
        <group position={[0.006, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.105, 0.105, 0.013, 48]} />
            <meshStandardMaterial map={brassTex.map} color="#e6ba58" metalness={0.95} roughness={0.16} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.104, 0.007, 12, 48]} />
            <meshStandardMaterial color="#f0ca6a" metalness={0.96} roughness={0.14} />
          </mesh>
        </group>

        {/* Gold Fuchi Hilt Collar */}
        <mesh position={[0.025, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.03, 0.031, 0.028, 24]} />
          <meshStandardMaterial color="#e0b254" metalness={0.94} roughness={0.18} />
        </mesh>

        {/* White Diamond Silk Tsuka Hilt (+X direction `0.04..0.54`) WITH WORN SANTORYU TEETH MARKS! */}
        <group position={[0.285, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.62]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.031, 0.033, 0.5, 32]} />
            <meshStandardMaterial
              map={wrapTex.map}
              bumpMap={wrapTex.bumpMap}
              bumpScale={0.015}
              roughness={0.78}
              metalness={0.04}
            />
          </mesh>
        </group>

        {/* Gold Kashira Pommel Cap */}
        <mesh position={[0.54, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.62]} castShadow>
          <cylinderGeometry args={[0.032, 0.028, 0.024, 24]} />
          <meshStandardMaterial color="#e0b254" metalness={0.94} roughness={0.18} />
        </mesh>
      </group>

      {/* Whetstone Edge Water Mist & Honing Sparks */}
      {anim.waterSparks > 0.02 &&
        sparks.map((sp, idx) => {
          const p = (sp.phase + anim.t * 1.45) % 1;
          const x = -0.36 + sp.vx * p * 1.8;
          const y = 0.075 + sp.vy * p * 0.9 - p * p * 0.08;
          const z = 0.18 + sp.vz * p * 1.4;
          const fade = Math.sin(p * Math.PI) * anim.waterSparks;
          return (
            <sprite key={idx} position={[x, y, z]} scale={[0.028, 0.028, 1]}>
              <spriteMaterial
                map={sparkTex}
                color={idx % 3 === 0 ? '#ffd87a' : '#d6f2ff'}
                transparent
                opacity={fade * 0.85}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          );
        })}
    </group>
  );
};
