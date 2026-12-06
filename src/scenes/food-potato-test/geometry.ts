import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------------------
// Deterministic noise (CPU side, used once per mount to sculpt the food)
// ---------------------------------------------------------------------------
const fract = (x: number) => x - Math.floor(x);
const hash3 = (x: number, y: number, z: number) => fract(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123);
const fade = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export function vnoise(x: number, y: number, z: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = fade(x - ix);
  const fy = fade(y - iy);
  const fz = fade(z - iz);
  const c = (dx: number, dy: number, dz: number) => hash3(ix + dx, iy + dy, iz + dz);
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), fx), lerp(c(0, 1, 0), c(1, 1, 0), fx), fy),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), fx), lerp(c(0, 1, 1), c(1, 1, 1), fx), fy),
    fz,
  );
}

export function fbm(x: number, y: number, z: number, oct = 4) {
  let a = 0.5;
  let f = 1;
  let s = 0;
  let n = 0;
  for (let i = 0; i < oct; i++) {
    s += a * vnoise(x * f + i * 17.3, y * f + i * 9.1, z * f + i * 3.7);
    n += a;
    a *= 0.5;
    f *= 2.03;
  }
  return s / n;
}

/** Cellular noise, nearest feature-point distance (F1). */
export function worley(x: number, y: number, z: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  let best = 9;
  for (let dx = -1; dx <= 1; dx++)
    for (let dy = -1; dy <= 1; dy++)
      for (let dz = -1; dz <= 1; dz++) {
        const cx = ix + dx;
        const cy = iy + dy;
        const cz = iz + dz;
        const px = cx + hash3(cx, cy, cz);
        const py = cy + hash3(cy + 13.1, cz, cx);
        const pz = cz + hash3(cz + 7.7, cx, cy);
        const d = (px - x) ** 2 + (py - y) ** 2 + (pz - z) ** 2;
        if (d < best) best = d;
      }
  return Math.sqrt(best);
}

// ---------------------------------------------------------------------------
// The steamed potato: lumpy skin, X-cut top, fluffy flesh bursting out
// ---------------------------------------------------------------------------
export const RX = 0.5;
export const RY = 0.34;
export const RZ = 0.37;
export const FLOOR_Y = -RY * 0.78;

const SKIN_A = new THREE.Color('#74451f');
const SKIN_B = new THREE.Color('#ad7740');
const SKIN_SPOT = new THREE.Color('#5a3518');
const SKIN_DUST = new THREE.Color('#c9a06a');
const FLESH = new THREE.Color('#edbd58');
const FLESH_TOP = new THREE.Color('#fae0a0');
const FLESH_DEEP = new THREE.Color('#b0711f');
const CUT_EDGE = new THREE.Color('#f3dea4');

export function buildPotatoGeometry(detail = 110) {
  let geo: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  geo.deleteAttribute('normal');
  geo.deleteAttribute('uv');
  geo = mergeVertices(geo, 1e-5);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const n = pos.count;
  const colors = new Float32Array(n * 3);
  const fleshA = new Float32Array(n);
  const crevA = new Float32Array(n);
  const col = new THREE.Color();

  for (let i = 0; i < n; i++) {
    const dx = pos.getX(i);
    const dy = pos.getY(i);
    const dz = pos.getZ(i);

    const lump = 1 + 0.11 * (fbm(dx * 1.3 + 3, dy * 1.3, dz * 1.3, 3) - 0.5) + 0.025 * (fbm(dx * 5, dy * 5, dz * 5, 3) - 0.5);
    const eyeD = worley(dx * 6 + 4, dy * 6, dz * 6);
    const wrinkle = 0.012 * (fbm(dx * 16 + 1, dy * 16, dz * 16, 2) - 0.5) - 0.012 * (1 - smoothstep(0.05, 0.12, eyeD));
    const lumpS = lump + wrinkle;
    let x = dx * RX * lumpS;
    let y = dy * RY * lumpS;
    let z = dz * RZ * lumpS;
    if (y < FLOOR_Y) y = FLOOR_Y + (y - FLOOR_Y) * 0.22; // sits flat on the plate

    let flesh = 0;
    let crev = 0;
    let cavity = 0.5;
    let edge = 0;

    if (dy > 0.05) {
      const r = Math.hypot(dx, dz);
      const th = Math.atan2(dz, dx);
      const star = Math.pow(Math.abs(Math.cos(2 * th)), 3);
      const rOpen = 0.5 + 0.3 * star + 0.06 * (fbm(dx * 4, 0, dz * 4, 2) - 0.5);
      flesh = smoothstep(rOpen + 0.015, rOpen - 0.035, r);
      const lip = (1 - flesh) * smoothstep(rOpen + 0.24, rOpen, r);
      edge = (1 - flesh) * smoothstep(rOpen + 0.045, rOpen + 0.01, r) * 0.8;

      // skin flaps peel outward and up around the opening
      x *= 1 + 0.07 * lip;
      z *= 1 + 0.07 * lip;
      y += 0.03 * lip;

      if (flesh > 0) {
        const k = Math.max(0, 1 - r / rOpen);
        const dl = Math.min(Math.abs(dx), Math.abs(dz));
        crev = Math.exp(-((dl / 0.055) ** 2)) * smoothstep(0.02, 0.2, r);
        // big floury chunks, broken by a network of cracks, with fine crumb on top
        const c0 = Math.max(0, 1 - worley(x * 6.5 + 2, y * 6.5, z * 6.5) * 1.05);
        const chunk = c0 * c0 * (3 - 2 * c0);
        const mid = fbm(x * 12 + 4, y * 12, z * 12, 3);
        const ridge = 1 - Math.abs(2 * fbm(x * 9 + 8, y * 9, z * 9, 3) - 1);
        const crack = Math.pow(ridge, 7);
        const crumb = fbm(x * 60, y * 60, z * 60, 2);
        const g = Math.max(0, Math.min(1, 0.55 * chunk + 0.6 * (mid - 0.3) - 0.8 * crack));
        const height =
          0.13 * Math.pow(k, 0.55) + 0.036 * chunk + 0.026 * (mid - 0.5) - 0.024 * crack * k + 0.006 * (crumb - 0.5) - 0.06 * crev * (0.4 + 0.6 * k);
        // the flesh blooms a little sideways over the flaps
        x *= 1 + 0.05 * flesh * (1 - k);
        z *= 1 + 0.05 * flesh * (1 - k);
        y += flesh * height;
        cavity = 0.35 + 0.65 * g - 0.5 * crev;
      }
    }

    pos.setXYZ(i, x, y, z);

    // ---- colour ----
    const sk = fbm(dx * 4 + 11, dy * 4, dz * 4, 3);
    col.copy(SKIN_A).lerp(SKIN_B, sk);
    const spot = smoothstep(0.62, 0.74, fbm(dx * 9 + 2, dy * 9, dz * 9, 3));
    col.lerp(SKIN_SPOT, spot * 0.7);
    const eye = 1 - smoothstep(0.05, 0.11, eyeD);
    col.lerp(SKIN_SPOT, eye * 0.8);
    col.lerp(SKIN_DUST, smoothstep(0.6, 0.85, fbm(dx * 2.5, dy * 2.5 + 7, dz * 2.5, 2)) * 0.35);
    col.lerp(CUT_EDGE, edge);

    if (flesh > 0) {
      const fc = FLESH.clone().lerp(FLESH_TOP, Math.max(0, cavity - 0.45) * 1.3);
      fc.lerp(FLESH_DEEP, Math.max(0, 0.5 - cavity) * 1.1);
      col.lerp(fc, flesh);
    }

    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
    fleshA[i] = flesh;
    crevA[i] = crev * flesh;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aFlesh', new THREE.BufferAttribute(fleshA, 1));
  geo.setAttribute('aCrev', new THREE.BufferAttribute(crevA, 1));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  geo.computeBoundingBox();
  return geo;
}

// ---------------------------------------------------------------------------
// A pat of butter: subdivided rounded box, re-shaped every frame as it melts
// ---------------------------------------------------------------------------
export const BUTTER = { hx: 0.12, hy: 0.068, hz: 0.095, r: 0.014 };

export function buildButterBase() {
  const { hx, hy, hz, r } = BUTTER;
  let geo: THREE.BufferGeometry = new THREE.BoxGeometry(2 * hx, 2 * hy, 2 * hz, 22, 14, 18);
  geo.deleteAttribute('normal');
  geo.deleteAttribute('uv');
  geo = mergeVertices(geo, 1e-6);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const ix = hx - r;
  const iy = hy - r;
  const iz = hz - r;
  const v = new THREE.Vector3();
  const q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    q.set(Math.max(-ix, Math.min(ix, v.x)), Math.max(-iy, Math.min(iy, v.y)), Math.max(-iz, Math.min(iz, v.z)));
    const d = v.clone().sub(q);
    if (d.lengthSq() > 1e-12) v.copy(q).add(d.normalize().multiplyScalar(r));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return { geo, base: new Float32Array(p.array as Float32Array) };
}

/** Max surface height of a geometry on an xz grid: lets toppings sit exactly on the food. */
export function buildHeightField(geo: THREE.BufferGeometry, half = 0.62, res = 128) {
  const grid = new Float32Array(res * res).fill(-9);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const gx = Math.floor(((p.getX(i) + half) / (2 * half)) * res);
    const gz = Math.floor(((p.getZ(i) + half) / (2 * half)) * res);
    if (gx < 0 || gz < 0 || gx >= res || gz >= res) continue;
    const k = gz * res + gx;
    if (p.getY(i) > grid[k]) grid[k] = p.getY(i);
  }
  return (x: number, z: number) => {
    const gx = Math.max(0, Math.min(res - 1, Math.floor(((x + half) / (2 * half)) * res)));
    const gz = Math.max(0, Math.min(res - 1, Math.floor(((z + half) / (2 * half)) * res)));
    let best = grid[gz * res + gx];
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) {
        const xx = gx + dx;
        const zz = gz + dz;
        if (xx >= 0 && zz >= 0 && xx < res && zz < res) best = Math.max(best, grid[zz * res + xx]);
      }
    return best;
  };
}

/** Surface radius of the potato along one horizontal direction, as a function of height (for butter drips). */
export function buildSideProfile(geo: THREE.BufferGeometry, angle: number) {
  const p = geo.attributes.position as THREE.BufferAttribute;
  const pts: [number, number][] = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const a = Math.atan2(z, x);
    const d = Math.abs(Math.atan2(Math.sin(a - angle), Math.cos(a - angle)));
    if (d < 0.025) pts.push([p.getY(i), Math.hypot(x, z)]);
  }
  pts.sort((a, b) => a[0] - b[0]);
  return (y: number) => {
    let best = pts[0];
    for (const q of pts) if (Math.abs(q[0] - y) < Math.abs(best[0] - y)) best = q;
    return best[1];
  };
}

/** Writes the melted shape of the butter (melt 0..1) into geo, from the untouched base positions. */
export function meltButter(geo: THREE.BufferGeometry, base: Float32Array, melt: number, squash: number) {
  const { hy } = BUTTER;
  const p = geo.attributes.position as THREE.BufferAttribute;
  const arr = p.array as Float32Array;
  for (let i = 0; i < base.length; i += 3) {
    const bx = base[i];
    const by = base[i + 1];
    const bz = base[i + 2];
    const h = Math.max(0, Math.min(1, (by + hy) / (2 * hy)));
    const ang = Math.atan2(bz, bx);
    const wob = 1 + melt * (0.1 * Math.sin(3 * ang + 1.3) + 0.06 * Math.sin(5 * ang + 0.4));
    const spread = (1 + melt * (0.62 * Math.pow(1 - h, 1.8) + 0.1)) * wob * (1 + squash * 0.1);
    let x = bx * spread;
    let z = bz * spread;
    // top edges soften towards a dome as it melts
    const soft = melt * h * h;
    x *= 1 - soft * 0.22;
    z *= 1 - soft * 0.22;
    let y = -hy + (by + hy) * (1 - 0.7 * melt) * (1 - squash * 0.16);
    y -= (0.9 + melt * 1.6) * melt * (x * x + z * z); // conforms to the mound
    arr[i] = x;
    arr[i + 1] = y;
    arr[i + 2] = z;
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
}

// ---------------------------------------------------------------------------
// The plate
// ---------------------------------------------------------------------------
export function buildPlateGeometry() {
  const prof: [number, number][] = [
    [0.0, -0.022],
    [0.5, -0.022],
    [0.56, -0.006],
    [0.95, 0.006],
    [1.08, 0.028],
    [1.22, 0.082],
    [1.3, 0.1],
    [1.33, 0.096],
    [1.32, 0.086],
    [1.24, 0.07],
    [1.1, 0.03],
    [0.97, 0.0115],
    [0.0, 0.0115],
  ];
  return new THREE.LatheGeometry(
    prof.map(([r, y]) => new THREE.Vector2(r, y)),
    160,
  );
}
