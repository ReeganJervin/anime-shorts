import React, { useMemo } from 'react';
import * as THREE from 'three';
import { CLASH, EV, FIRE_HITS, FIRE_LAUNCH, clamp01, easeInOut, lerp } from './timeline';

// ---------- poses ----------
// Rig faces local +Z. Shoulder/hip X: negative = swing forward. Elbow X negative = bend. Knee X positive = bend.
// ShZ / HipZ: positive = outward (mirrored for the right side).
export type Pose = {
  torsoX: number; torsoY: number; torsoZ: number; headX: number; headY: number;
  lShX: number; lShZ: number; lEl: number; rShX: number; rShZ: number; rEl: number;
  lHipX: number; lHipZ: number; lKnee: number; rHipX: number; rHipZ: number; rKnee: number;
  lift: number;
};
const BASE: Pose = {
  torsoX: 0, torsoY: 0, torsoZ: 0, headX: 0, headY: 0,
  lShX: 0, lShZ: 0.14, lEl: -0.2, rShX: 0, rShZ: 0.14, rEl: -0.2,
  lHipX: -0.05, lHipZ: 0.07, lKnee: 0.08, rHipX: 0.05, rHipZ: 0.07, rKnee: 0.08,
  lift: 0,
};
const LUNGE_LEGS = { lHipX: -0.85, lKnee: 0.95, rHipX: 0.6, rKnee: 0.3, lHipZ: 0.12, rHipZ: 0.12 };
export const POSES = {
  stand: BASE,
  idle: { ...BASE, torsoX: 0.12, torsoY: -0.25, headX: -0.08, headY: 0.2, lShX: -1.0, lShZ: 0.3, lEl: -1.95, rShX: -0.7, rShZ: 0.35, rEl: -2.15, lHipX: -0.45, lKnee: 0.55, rHipX: 0.3, rKnee: 0.4, lHipZ: 0.13, rHipZ: 0.13 },
  castR: { ...BASE, torsoX: 0.15, torsoY: 0.4, headY: -0.3, rShX: -1.55, rShZ: 0.02, rEl: -0.05, lShX: -0.5, lShZ: 0.35, lEl: -1.4, lHipX: -0.6, lKnee: 0.65, rHipX: 0.45, rKnee: 0.3, lHipZ: 0.14, rHipZ: 0.14 },
  castL: { ...BASE, torsoX: 0.15, torsoY: -0.4, headY: 0.3, lShX: -1.55, lShZ: 0.02, lEl: -0.05, rShX: -0.5, rShZ: 0.35, rEl: -1.4, lHipX: -0.6, lKnee: 0.65, rHipX: 0.45, rKnee: 0.3, lHipZ: 0.14, rHipZ: 0.14 },
  punchR: { ...BASE, torsoX: 0.3, torsoY: 0.6, headY: -0.45, rShX: -1.6, rShZ: 0.05, rEl: 0, lShX: -0.9, lShZ: 0.3, lEl: -2.1, ...LUNGE_LEGS },
  punchL: { ...BASE, torsoX: 0.3, torsoY: -0.6, headY: 0.45, lShX: -1.6, lShZ: 0.05, lEl: 0, rShX: -0.9, rShZ: 0.3, rEl: -2.1, ...LUNGE_LEGS },
  hit: { ...BASE, torsoX: -0.4, torsoZ: 0.12, headX: -0.5, lShX: -0.3, lShZ: 0.9, lEl: -0.6, rShX: -0.2, rShZ: 0.8, rEl: -0.5, lHipX: -0.2, lKnee: 0.4, rHipX: 0.45, rKnee: 0.35 },
  pinned: { ...BASE, torsoX: 0.75, headX: 0.35, lShX: -0.6, lShZ: 0.5, lEl: -0.9, rShX: -0.6, rShZ: 0.5, rEl: -0.9, lHipX: -1.5, lKnee: 1.6, rHipX: 0.2, rKnee: 2.0, lHipZ: 0.15, rHipZ: 0.1 },
  raise: { ...BASE, torsoX: -0.1, torsoY: 0.25, headX: -0.15, rShX: -2.45, rShZ: 0.1, rEl: -0.1, lShX: 0.15, lShZ: 0.3, lEl: -0.4, lHipX: -0.3, lKnee: 0.25, rHipX: 0.25, rKnee: 0.2, lHipZ: 0.17, rHipZ: 0.17 },
  flex: { ...BASE, torsoX: -0.18, headX: -0.4, lShX: -0.3, lShZ: 1.25, lEl: -0.7, rShX: -0.3, rShZ: 1.25, rEl: -0.7, lHipZ: 0.2, rHipZ: 0.2, lKnee: 0.2, rKnee: 0.2 },
  slam: { ...BASE, torsoX: 1.05, headX: 0.15, rShX: -1.25, rShZ: 0.1, rEl: -0.05, lShX: -0.3, lShZ: 0.6, lEl: -0.8, lHipX: -1.4, lKnee: 1.7, rHipX: 0.1, rKnee: 1.9, lHipZ: 0.15 },
  run: { ...BASE, torsoX: 0.6, headX: -0.35, lShX: 0.9, lShZ: 0.15, lEl: -0.3, rShX: 0.9, rShZ: 0.15, rEl: -0.3, lHipX: -1.0, lKnee: 0.8, rHipX: 0.5, rKnee: 1.3, lift: 0.12 },
  windup: { ...BASE, torsoX: 0.15, torsoY: -0.8, headY: 0.6, rShX: 0.65, rShZ: 0.3, rEl: -1.7, lShX: -1.3, lShZ: 0.1, lEl: -0.3, lHipX: -0.7, lKnee: 0.95, rHipX: 0.45, rKnee: 0.65, lHipZ: 0.14, rHipZ: 0.14 },
  fly: { ...BASE, torsoX: -0.7, headX: -0.5, lShX: -0.4, lShZ: 1.5, lEl: -0.3, rShX: -0.4, rShZ: 1.5, rEl: -0.3, lHipX: -0.9, lKnee: 0.6, rHipX: -0.3, rKnee: 1.0 },
} satisfies Record<string, Pose>;
export type PoseName = keyof typeof POSES;
type Key = { t: number; pose: PoseName; blend: number };

const mix = (a: Pose, b: Pose, k: number): Pose => {
  const o = { ...a };
  for (const key of Object.keys(a) as (keyof Pose)[]) o[key] = lerp(a[key], b[key], k);
  return o;
};

export const poseAt = (keys: Key[], t: number, phase: number, breathe = 1): Pose => {
  let cur: Pose = POSES[keys[0].pose];
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (t < k.t) break;
    cur = mix(cur, POSES[k.pose], easeInOut(clamp01((t - k.t) / k.blend)));
  }
  const b = Math.sin(t * 2.4 + phase) * 0.035 * breathe;
  return { ...cur, torsoX: cur.torsoX + b, headX: cur.headX - b * 0.6, lShZ: cur.lShZ + b * 0.5, rShZ: cur.rShZ + b * 0.5, lEl: cur.lEl - b, rEl: cur.rEl - b };
};

// ---------- keyframes ----------
const clashKeys = (who: 'm' | 'd'): Key[] => {
  const out: Key[] = [];
  let side = 0;
  for (const c of CLASH) {
    if (c.by === who) {
      out.push({ t: c.t - 0.13, pose: side++ % 2 ? 'punchL' : 'punchR', blend: 0.1 });
      out.push({ t: c.t + 0.16, pose: 'idle', blend: 0.22 });
    } else {
      out.push({ t: c.t, pose: 'hit', blend: 0.06 });
      out.push({ t: c.t + 0.22, pose: 'idle', blend: 0.25 });
    }
  }
  return out;
};

export const MAGNA_KEYS: Key[] = [
  { t: 0, pose: 'idle', blend: 0.1 },
  { t: EV.crush - 0.15, pose: 'pinned', blend: 0.3 },
  { t: EV.breakFree, pose: 'idle', blend: 0.22 },
  ...FIRE_LAUNCH.map((l, i): Key => ({ t: l - 0.14, pose: i % 2 ? 'castL' : 'castR', blend: 0.12 })),
  { t: FIRE_LAUNCH[2] + 0.35, pose: 'idle', blend: 0.3 },
  { t: EV.slam - 0.3, pose: 'slam', blend: 0.3 },
  { t: EV.ringEnd - 0.4, pose: 'idle', blend: 0.45 },
  { t: EV.dash, pose: 'run', blend: 0.12 },
  { t: EV.dashEnd - 0.05, pose: 'idle', blend: 0.1 },
  ...clashKeys('m'),
  { t: EV.windup, pose: 'windup', blend: 0.5 },
  { t: EV.lunge, pose: 'punchR', blend: 0.25 },
  { t: EV.landed + 0.2, pose: 'stand', blend: 0.9 },
];

export const DANTE_KEYS: Key[] = [
  { t: 0, pose: 'stand', blend: 0.1 },
  { t: EV.danteRaise, pose: 'raise', blend: 0.45 },
  { t: EV.breakFree, pose: 'idle', blend: 0.3 },
  ...FIRE_HITS.flatMap((f): Key[] => [
    { t: f, pose: 'hit', blend: 0.05 },
    { t: f + 0.2, pose: 'idle', blend: 0.2 },
  ]),
  { t: EV.regenStart, pose: 'flex', blend: 0.4 },
  { t: EV.regenEnd, pose: 'idle', blend: 0.4 },
  { t: EV.dash, pose: 'run', blend: 0.12 },
  { t: EV.dashEnd - 0.05, pose: 'idle', blend: 0.1 },
  ...clashKeys('d'),
  { t: EV.impact, pose: 'fly', blend: 0.08 },
];

// ---------- looks ----------
export type Look = {
  kind: 'magna' | 'dante';
  scale: number;
  skin: string; hair: string; top: string; pants: string; boots: string; coat: string;
  eye: [number, number, number];
};
export const MAGNA: Look = { kind: 'magna', scale: 1, skin: '#e2a982', hair: '#ffcf2e', top: '#24222b', pants: '#4a4258', boots: '#121016', coat: '#08080b', eye: [5, 2, 0.4] };
export const DANTE: Look = { kind: 'dante', scale: 1.13, skin: '#d8c0b4', hair: '#0f0b14', top: '#2a1638', pants: '#1a1222', boots: '#0b080e', coat: '#2a1638', eye: [3.5, 0.5, 5] };

const std = (color: string, roughness = 0.7, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

const T = 0.46; // thigh
const S = 0.44; // shin
const F = 0.07; // foot
const legDrop = (hip: number, knee: number) => T * Math.cos(hip) + S * Math.cos(hip + knee) + F;

export const Fighter: React.FC<{
  look: Look;
  pose: Pose;
  position: [number, number, number];
  rotY: number;
  /** 0..1 falls onto its back */
  fall?: number;
  glow?: { color: string; amount: number };
  t: number;
}> = ({ look, pose, position, rotY, fall = 0, glow, t }) => {
  const m = useMemo(
    () => ({
      skin: std(look.skin, 0.55),
      hair: std(look.hair, 0.45, 0.1),
      top: std(look.top, 0.75),
      pants: std(look.pants, 0.8),
      boots: std(look.boots, 0.5, 0.2),
      coat: new THREE.MeshStandardMaterial({ color: look.coat, roughness: 0.6, metalness: 0.15, side: THREE.DoubleSide }),
      eye: new THREE.MeshBasicMaterial({ color: new THREE.Color(...look.eye), toneMapped: false }),
      trim: new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.35, metalness: 0.8 }),
    }),
    [look],
  );
  const g = glow ?? { color: '#000000', amount: 0 };
  for (const mat of [m.skin, m.top, m.pants, m.coat, m.hair]) {
    mat.emissive.set(g.color);
    mat.emissiveIntensity = g.amount;
  }

  // Magna's cape: rebuilt each frame so it flutters.
  const cape = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.62, 1.1, 6, 14);
    geo.translate(0, -0.55, 0);
    return { geo, base: Float32Array.from(geo.attributes.position.array as Float32Array) };
  }, []);
  if (look.kind === 'magna') {
    const pos = cape.geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x0 = cape.base[i * 3];
      const y0 = cape.base[i * 3 + 1];
      const v = Math.max(0, -y0 / 1.1);
      const wave = Math.sin(t * 7 + v * 5 + x0 * 4) * 0.06 + Math.sin(t * 3.1 + x0 * 7) * 0.03;
      pos.setXYZ(i, x0 * (1 + v * 0.45), y0 + v * v * 0.08, -Math.pow(v, 1.3) * (0.22 + pose.torsoX * 0.35) + wave * v - 0.02);
    }
    pos.needsUpdate = true;
    cape.geo.computeVertexNormals();
  }

  const hipH = Math.max(legDrop(pose.lHipX, pose.lKnee), legDrop(pose.rHipX, pose.rKnee)) + pose.lift;
  const dante = look.kind === 'dante';
  const sleeve = dante ? m.coat : m.skin;

  const arm = (side: 1 | -1, shX: number, shZ: number, el: number) => (
    <group position={[0.23 * side, 0.47, 0]} rotation={[shX, 0, shZ * side]}>
      <mesh material={dante ? m.coat : m.top} castShadow scale={[1, 0.9, 1]}>
        <sphereGeometry args={[dante ? 0.09 : 0.078, 14, 10]} />
      </mesh>
      <mesh position={[0, -0.15, 0]} material={dante ? m.coat : m.skin} castShadow>
        <capsuleGeometry args={[dante ? 0.062 : 0.056, 0.2, 6, 12]} />
      </mesh>
      <group position={[0, -0.3, 0]} rotation={[el, 0, 0]}>
        <mesh position={[0, -0.14, 0]} material={sleeve} castShadow>
          <capsuleGeometry args={[dante ? 0.056 : 0.05, 0.19, 6, 12]} />
        </mesh>
        {!dante && (
          <mesh position={[0, -0.24, 0]} material={m.boots}>
            <cylinderGeometry args={[0.055, 0.055, 0.06, 12]} />
          </mesh>
        )}
        <mesh position={[0, -0.31, 0.005]} material={m.skin} castShadow scale={[1, 1.1, 1.05]}>
          <sphereGeometry args={[dante ? 0.072 : 0.066, 14, 10]} />
        </mesh>
      </group>
    </group>
  );

  const leg = (side: 1 | -1, hipX: number, hipZ: number, knee: number) => (
    <group position={[0.1 * side, -0.02, 0]} rotation={[hipX, 0, hipZ * side]}>
      <mesh position={[0, -0.23, 0]} material={m.pants} castShadow>
        <capsuleGeometry args={[0.078, 0.3, 6, 12]} />
      </mesh>
      <group position={[0, -T, 0]} rotation={[knee, 0, 0]}>
        <mesh position={[0, -0.13, 0]} material={m.pants} castShadow>
          <capsuleGeometry args={[0.064, 0.18, 6, 12]} />
        </mesh>
        <mesh position={[0, -0.32, 0]} material={m.boots} castShadow>
          <capsuleGeometry args={[0.066, 0.14, 6, 12]} />
        </mesh>
        <mesh position={[0, -S - 0.005, 0.06]} material={m.boots} castShadow>
          <boxGeometry args={[0.12, 0.07, 0.26]} />
        </mesh>
      </group>
    </group>
  );

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <group rotation={[-fall * Math.PI * 0.5, 0, 0]} position={[0, fall * 0.18, 0]}>
        <group scale={look.scale}>
          <group position={[0, hipH, 0]}>
            {/* pelvis */}
            <mesh material={m.pants} castShadow scale={[0.18, 0.11, 0.12]}>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
            <mesh position={[0, 0.05, 0]} material={dante ? m.trim : m.boots}>
              <torusGeometry args={[0.165, 0.02, 6, 24]} />
            </mesh>
            {/* Dante's long coat tail hangs from the hips */}
            {dante && (
              <mesh position={[0, -0.34, -0.02]} material={m.coat} castShadow>
                <cylinderGeometry args={[0.2, 0.33 + Math.abs(pose.lHipX - pose.rHipX) * 0.1, 0.72, 18, 1, true, 0.55, TAU_OPEN]} />
              </mesh>
            )}
            <group rotation={[pose.torsoX, pose.torsoY, pose.torsoZ]}>
              <mesh position={[0, 0.15, 0]} material={m.top} castShadow>
                <cylinderGeometry args={[0.135, 0.155, 0.26, 16]} />
              </mesh>
              <mesh position={[0, 0.38, 0]} material={m.top} castShadow scale={[0.25, 0.2, 0.155]}>
                <sphereGeometry args={[1, 18, 14]} />
              </mesh>
              {dante && (
                <>
                  {/* open coat: bare chest + tall collar */}
                  <mesh position={[0, 0.36, 0.07]} material={m.skin} scale={[0.12, 0.19, 0.1]}>
                    <sphereGeometry args={[1, 16, 12]} />
                  </mesh>
                  <mesh position={[0.17, 0.62, -0.05]} rotation={[-0.2, 0, -0.35]} material={m.coat}>
                    <coneGeometry args={[0.07, 0.28, 4]} />
                  </mesh>
                  <mesh position={[-0.17, 0.62, -0.05]} rotation={[-0.2, 0, 0.35]} material={m.coat}>
                    <coneGeometry args={[0.07, 0.28, 4]} />
                  </mesh>
                </>
              )}
              <mesh position={[0, 0.55, 0]} material={m.skin}>
                <cylinderGeometry args={[0.05, 0.062, 0.12, 12]} />
              </mesh>
              {/* head */}
              <group position={[0, 0.6, 0]} rotation={[pose.headX, pose.headY, 0]}>
                <mesh position={[0, 0.12, 0.01]} material={m.skin} castShadow scale={[0.11, 0.13, 0.12]}>
                  <sphereGeometry args={[1, 20, 16]} />
                </mesh>
                <mesh position={[0.042, 0.13, 0.112]} material={m.eye} scale={[1.6, 0.6, 0.6]}>
                  <sphereGeometry args={[0.014, 8, 6]} />
                </mesh>
                <mesh position={[-0.042, 0.13, 0.112]} material={m.eye} scale={[1.6, 0.6, 0.6]}>
                  <sphereGeometry args={[0.014, 8, 6]} />
                </mesh>
                {dante ? <DanteHair mat={m.hair} /> : <MagnaHair mat={m.hair} />}
              </group>
              {arm(1, pose.lShX, pose.lShZ, pose.lEl)}
              {arm(-1, pose.rShX, pose.rShZ, pose.rEl)}
              {!dante && (
                <>
                  {/* Magna's black robe: mantle + cape */}
                  <mesh position={[0, 0.5, -0.02]} material={m.coat} scale={[0.3, 0.09, 0.19]} castShadow>
                    <sphereGeometry args={[1, 18, 10]} />
                  </mesh>
                  <mesh position={[0, 0.52, -0.14]} geometry={cape.geo} material={m.coat} castShadow />
                  <mesh position={[0.12, 0.47, 0.13]} material={m.trim}>
                    <sphereGeometry args={[0.025, 8, 6]} />
                  </mesh>
                </>
              )}
            </group>
            {leg(1, pose.lHipX, pose.lHipZ, pose.lKnee)}
            {leg(-1, pose.rHipX, pose.rHipZ, pose.rKnee)}
          </group>
        </group>
      </group>
    </group>
  );
};
const TAU_OPEN = Math.PI * 2 - 1.1; // coat is open at the front

const MagnaHair: React.FC<{ mat: THREE.Material }> = ({ mat }) => (
  <group>
    {/* shaved sides, tall swept-back crest */}
    <mesh position={[0, 0.17, -0.005]} material={mat} scale={[0.08, 0.075, 0.115]}>
      <sphereGeometry args={[1, 14, 10]} />
    </mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <mesh key={i} position={[0, 0.235 - i * 0.012, 0.07 - i * 0.04]} rotation={[0.55 - i * 0.32, 0, 0]} material={mat} castShadow>
        <coneGeometry args={[0.05 - i * 0.003, 0.26 - i * 0.015, 6]} />
      </mesh>
    ))}
  </group>
);

const DanteHair: React.FC<{ mat: THREE.Material }> = ({ mat }) => (
  <group>
    <mesh position={[0, 0.15, -0.015]} material={mat} scale={[0.122, 0.12, 0.13]}>
      <sphereGeometry args={[1, 16, 12]} />
    </mesh>
    {Array.from({ length: 9 }, (_, i) => {
      const x = (i - 4) * 0.028;
      const len = 0.55 + (1 - Math.abs(i - 4) / 4) * 0.12;
      return (
        <mesh key={i} position={[x * 1.3, 0.12 - len / 2, -0.09 - Math.abs(x) * 0.2]} rotation={[Math.PI - 0.15, 0, x * 0.6]} material={mat} castShadow>
          <coneGeometry args={[0.045, len, 5]} />
        </mesh>
      );
    })}
  </group>
);
