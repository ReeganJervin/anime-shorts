import * as THREE from 'three';

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

function makeCanvas(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx);
  return c;
}

function toTex(canvas: HTMLCanvasElement, rx = 1, ry = 1, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Rich warm walnut workbench woodgrain with plank seams, knots, bump & roughness map. */
export function createDeskWoodTextures(baseHex = '#4a2916', streakHex = '#220e05', rx = 2, ry = 2) {
  const mapC = makeCanvas(1024, 1024, (ctx) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 1024, 1024);

    const plankH = 128;
    for (let p = 0; p < 8; p++) {
      const shade = (hash(p * 11.3) - 0.5) * 20;
      ctx.fillStyle = shade > 0 ? `rgba(255,190,120,${shade / 255})` : `rgba(14,6,2,${-shade / 255})`;
      ctx.fillRect(0, p * plankH, 1024, plankH);
    }

    for (let i = 0; i < 340; i++) {
      const y = (i / 340) * 1024;
      const amp = 4 + hash(i * 1.7) * 10;
      const freq = 0.006 + hash(i * 2.9) * 0.016;
      ctx.strokeStyle = i % 3 === 0 ? streakHex : i % 5 === 0 ? 'rgba(175,110,58,0.2)' : 'rgba(84,42,18,0.24)';
      ctx.lineWidth = 1 + hash(i * 3.1) * 3.2;
      ctx.globalAlpha = 0.14 + hash(i * 5.3) * 0.25;
      ctx.beginPath();
      for (let x = 0; x <= 1024; x += 16) {
        const yy = y + Math.sin(x * freq + i * 0.7) * amp;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }

    for (let k = 0; k < 7; k++) {
      const kx = 120 + hash(k * 17.1) * 780;
      const ky = 64 + hash(k * 23.7) * 900;
      for (let r = 4; r < 26; r += 3.5) {
        ctx.strokeStyle = 'rgba(22,10,4,0.34)';
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.35 * (1 - r / 28);
        ctx.beginPath();
        ctx.ellipse(kx, ky, r * 1.9, r * 0.75, 0.08, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.globalAlpha = 0.78;
    ctx.fillStyle = '#140803';
    for (let p = 0; p < 8; p++) {
      ctx.fillRect(0, p * plankH, 1024, 4);
      ctx.fillStyle = 'rgba(210,150,90,0.12)';
      ctx.fillRect(0, p * plankH + 4, 1024, 2);
      ctx.fillStyle = '#140803';
    }
  });

  const bumpC = makeCanvas(1024, 1024, (ctx) => {
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 240; i++) {
      const y = (i / 240) * 1024;
      ctx.strokeStyle = i % 2 === 0 ? '#656565' : '#a4a4a4';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      for (let x = 0; x <= 1024; x += 24) {
        const yy = y + Math.sin(x * 0.01 + i) * 5;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#181818';
    for (let p = 0; p < 8; p++) {
      ctx.fillRect(0, p * 128, 1024, 4);
    }
  });

  return {
    map: toTex(mapC, rx, ry, true),
    bumpMap: toTex(bumpC, rx, ry, false),
  };
}

/** Wet Shandorian cobblestone & stone plaza pavers with deep mortar joints & specular variation. */
export function createCobbleTextures(rx = 6, ry = 6) {
  const mapC = makeCanvas(512, 512, (ctx) => {
    ctx.fillStyle = '#20242c';
    ctx.fillRect(0, 0, 512, 512);
    const rows = 12;
    const cols = 8;
    const rh = 512 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const seed = r * 31 + c * 17;
        const v = 56 + Math.floor(hash(seed) * 38);
        const warm = Math.floor(hash(seed + 5) * 14);
        ctx.fillStyle = `rgb(${v + warm}, ${v + Math.floor(warm * 0.5)}, ${v + 8})`;
        const x = c * cw + offset + 3;
        const y = r * rh + 3;
        ctx.beginPath();
        ctx.roundRect(x, y, cw - 6, rh - 6, 7);
        ctx.fill();
        // Subtle top bevel highlight
        ctx.strokeStyle = 'rgba(255,240,210,0.14)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  });

  const bumpC = makeCanvas(512, 512, (ctx) => {
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, 512, 512);
    const rows = 12;
    const cols = 8;
    const rh = 512 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const v = 160 + Math.floor(hash(r * 19 + c * 29) * 65);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.beginPath();
        ctx.roundRect(c * cw + offset + 3, r * rh + 3, cw - 6, rh - 6, 7);
        ctx.fill();
      }
    }
  });

  return {
    map: toTex(mapC, rx, ry, true),
    bumpMap: toTex(bumpC, rx, ry, false),
  };
}

/** Architectural pitched roof shingle tiles (warm slate / terracotta / gold-trimmed). */
export function createRoofTileTextures(baseHex = '#4f2c27', edgeHex = '#2a1512', rx = 4, ry = 4) {
  const mapC = makeCanvas(512, 512, (ctx) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    const rows = 16;
    const cols = 12;
    const rh = 512 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const shade = (hash(r * 41 + c * 13) - 0.5) * 28;
        ctx.fillStyle = shade > 0 ? `rgba(255,220,180,${shade / 255})` : `rgba(10,5,5,${-shade / 255})`;
        ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 3);
        ctx.strokeStyle = edgeHex;
        ctx.lineWidth = 2;
        ctx.strokeRect(c * cw + off, r * rh, cw, rh);
      }
    }
  });
  return {
    map: toTex(mapC, rx, ry, true),
    bumpMap: toTex(mapC, rx, ry, false),
  };
}

/** Fibrous gnarled bark texture for Giant Jack vine & tree trunks. */
export function createBarkTextures(rx = 2, ry = 6) {
  const mapC = makeCanvas(512, 512, (ctx) => {
    ctx.fillStyle = '#2d4724';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) {
      const x = (i / 260) * 512;
      ctx.strokeStyle = i % 3 === 0 ? '#182b12' : i % 5 === 0 ? '#4e7238' : '#263d1e';
      ctx.lineWidth = 2 + hash(i * 3.1) * 4;
      ctx.globalAlpha = 0.35 + hash(i * 2.3) * 0.35;
      ctx.beginPath();
      for (let y = 0; y <= 512; y += 16) {
        const xx = x + Math.sin(y * 0.02 + i) * 7;
        if (y === 0) ctx.moveTo(xx, y);
        else ctx.lineTo(xx, y);
      }
      ctx.stroke();
    }
  });
  return {
    map: toTex(mapC, rx, ry, true),
    bumpMap: toTex(mapC, rx, ry, false),
  };
}

/** Carved Shandorian stone wall & masonry texture. */
export function createMasonryTextures(baseHex = '#6b655c', rx = 3, ry = 2) {
  const mapC = makeCanvas(512, 512, (ctx) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    const rows = 8;
    const cols = 5;
    const rh = 512 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const s = (hash(r * 23 + c * 11) - 0.5) * 28;
        ctx.fillStyle = s > 0 ? `rgba(255,245,220,${s / 255})` : `rgba(15,15,20,${-s / 255})`;
        ctx.fillRect(c * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
        ctx.strokeStyle = 'rgba(24,22,20,0.65)';
        ctx.lineWidth = 3;
        ctx.strokeRect(c * cw + off, r * rh, cw, rh);
      }
    }
  });
  return {
    map: toTex(mapC, rx, ry, true),
    bumpMap: toTex(mapC, rx, ry, false),
  };
}

/** Aged Grand Line / Skypiea navigation parchment chart for the collector's desk. */
export function createSeaChartTexture(): THREE.CanvasTexture {
  const c = makeCanvas(1024, 768, (ctx) => {
    const grad = ctx.createRadialGradient(512, 384, 80, 512, 384, 620);
    grad.addColorStop(0, '#ebd3a4');
    grad.addColorStop(0.75, '#cfb07a');
    grad.addColorStop(1, '#8c6639');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 768);

    ctx.strokeStyle = 'rgba(70,42,18,0.22)';
    ctx.lineWidth = 1.5;
    for (let x = 64; x < 1024; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 24);
      ctx.lineTo(x, 744);
      ctx.stroke();
    }
    for (let y = 64; y < 768; y += 96) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(1000, y);
      ctx.stroke();
    }

    const islands = [
      [250, 260, 85],
      [620, 210, 110],
      [740, 520, 95],
      [340, 540, 70],
    ];
    islands.forEach(([ix, iy, ir], idx) => {
      ctx.fillStyle = 'rgba(130,86,44,0.28)';
      ctx.strokeStyle = '#4a2b12';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.2; a += 0.25) {
        const rad = ir * (0.72 + 0.34 * Math.sin(a * 3 + idx * 2.1));
        const px = ix + Math.cos(a) * rad;
        const py = iy + Math.sin(a) * rad * 0.78;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = '#99221d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(150, 620);
    ctx.bezierCurveTo(360, 480, 480, 320, 630, 215);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#a81e18';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(612, 198);
    ctx.lineTo(648, 234);
    ctx.moveTo(648, 198);
    ctx.lineTo(612, 234);
    ctx.stroke();

    const cx = 190;
    const cy = 170;
    ctx.strokeStyle = '#3b210d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const len = i % 2 === 0 ? 54 : 34;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      ctx.stroke();
    }

    ctx.strokeStyle = '#3a200d';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, 984, 728);
  });
  return toTex(c, 1, 1, true);
}

/** Brushed antique brass bump + diffuse patina. */
export function createBrassTextures() {
  const mapC = makeCanvas(512, 512, (ctx) => {
    ctx.fillStyle = '#bd8e3c';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i++) {
      const y = hash(i * 1.9) * 512;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,232,165,0.16)' : 'rgba(55,36,10,0.22)';
      ctx.lineWidth = 1 + hash(i * 4.3) * 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y + (hash(i * 6.1) - 0.5) * 8);
      ctx.stroke();
    }
  });
  return {
    map: toTex(mapC, 1, 1, true),
    bumpMap: toTex(mapC, 1, 1, false),
  };
}

/** Weathered Shandorian ruin stone & golden Poneglyph glyph map. */
export function createPoneglyphTextures() {
  const mapC = makeCanvas(512, 512, (ctx) => {
    ctx.fillStyle = '#151926';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 500; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.09)';
      ctx.fillRect(hash(i * 2.1) * 512, hash(i * 5.7) * 512, 6 + hash(i) * 18, 4 + hash(i * 3.1) * 12);
    }
  });

  const glyphC = makeCanvas(512, 512, (ctx) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#ffcf5c';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 464, 464);

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const gx = 56 + col * 52;
        const gy = 56 + row * 52;
        const seed = row * 8 + col;
        ctx.strokeStyle = '#ffd976';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + 26, gy + (seed % 2 === 0 ? 28 : 0));
        ctx.lineTo(gx + (seed % 3) * 12, gy + 32);
        if (seed % 4 === 0) {
          ctx.moveTo(gx + 8, gy + 14);
          ctx.arc(gx + 16, gy + 16, 9, 0, Math.PI * 1.5);
        }
        ctx.stroke();
      }
    }
  });

  return {
    map: toTex(mapC, 1, 1, true),
    emissiveMap: toTex(glyphC, 1, 1, true),
  };
}

/** Engraved Shandorian Golden Bell band pattern. */
export function createBellTextures() {
  const mapC = makeCanvas(512, 512, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, '#efc048');
    g.addColorStop(0.5, '#cc911e');
    g.addColorStop(1, '#f4d062');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#7c4f08';
    ctx.lineWidth = 8;
    for (const y of [84, 108, 390, 418]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    ctx.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      const cx = 32 + i * 64;
      const cy = 250;
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 1.6);
      ctx.stroke();
    }
  });
  return {
    map: toTex(mapC, 2, 1, true),
    bumpMap: toTex(mapC, 2, 1, false),
  };
}

/**
 * Refined Dark-Glass Devil Fruit Swirl Portal shader (deep cosmic glass contrast, zero blowout).
 */
export function createSwirlPortalMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      varying vec2 vUv;

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        float ang = atan(p.y, p.x);

        float swirl1 = sin(ang * 4.0 - r * 17.0 + uTime * 3.4);
        float swirl2 = cos(ang * 6.0 - r * 26.0 + uTime * 4.8);
        float spiral = smoothstep(0.05, 0.85, swirl1 * 0.65 + swirl2 * 0.35);

        float core = exp(-r * 4.2);
        float edge = smoothstep(1.0, 0.48, r);
        float rim = smoothstep(0.76, 0.92, r) * smoothstep(1.0, 0.91, r);

        vec3 deepBg = vec3(0.06, 0.03, 0.14);
        vec3 violet = vec3(0.45, 0.18, 0.85);
        vec3 gold   = vec3(0.98, 0.72, 0.24);

        vec3 col = mix(deepBg, violet, spiral * 0.75);
        col = mix(col, gold, pow(spiral, 2.2) * 0.85 + core * 0.55);
        col += gold * rim * 1.15;
        col *= uIntensity;

        float alpha = clamp(edge * 0.94 + rim * 0.9, 0.0, 0.98);
        if (r > 0.99) alpha = 0.0;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/** Animated Skypiea White Cloud Sea with Ex-8 twilight indigo troughs & warm sunset crests. */
export function createCloudSeaMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying float vElev;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float w1 = sin(pos.x * 0.28 + uTime * 0.85) * cos(pos.y * 0.26 + uTime * 0.65);
        float w2 = sin(pos.x * 0.62 - uTime * 1.2 + pos.y * 0.45) * 0.45;
        float h = (w1 + w2) * 0.72;
        pos.z += h;
        vElev = h;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vElev;
      varying vec2 vUv;
      void main() {
        float dist = length(vUv - 0.5) * 2.0;
        float k = clamp((vElev + 0.9) / 1.8, 0.0, 1.0);
        vec3 trough = vec3(0.14, 0.22, 0.36);
        vec3 mid    = vec3(0.38, 0.49, 0.66);
        vec3 crest  = vec3(0.95, 0.82, 0.66);
        vec3 col = mix(trough, mid, smoothstep(0.1, 0.65, k));
        col = mix(col, crest, smoothstep(0.65, 1.0, k));
        col = mix(col, vec3(0.08, 0.12, 0.22), smoothstep(0.55, 1.0, dist) * 0.85);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/** Ex-8 Golden-Hour Twilight Sky Dome with starry upper sky & warm amber horizon glow. */
export function createTwilightSkyTexture(): THREE.CanvasTexture {
  const c = makeCanvas(1024, 512, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, '#070b18');
    g.addColorStop(0.32, '#111d38');
    g.addColorStop(0.58, '#233b63');
    g.addColorStop(0.78, '#66758f');
    g.addColorStop(0.92, '#df8f4c');
    g.addColorStop(1.0, '#3a2a38');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle upper-atmosphere stars
    for (let i = 0; i < 220; i++) {
      const sx = hash(i * 4.7) * 1024;
      const sy = hash(i * 9.3) * 210;
      const r = 0.6 + hash(i * 2.1) * 1.4;
      ctx.fillStyle = `rgba(255,245,220,${0.25 + hash(i * 7.1) * 0.65})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return toTex(c, 1, 1, true);
}

/** Lush textured mossy stone & grass ground for Shandora upper sanctuary terraces. */
export function createJungleFloorTexture(): THREE.CanvasTexture {
  const c = makeCanvas(512, 512, (ctx) => {
    ctx.fillStyle = '#243d25';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#182b18' : i % 3 === 1 ? '#325431' : '#3d6338';
      ctx.globalAlpha = 0.28 + hash(i * 2.1) * 0.3;
      ctx.beginPath();
      ctx.arc(hash(i * 1.7) * 512, hash(i * 3.3) * 512, 3 + hash(i * 5.1) * 11, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return toTex(c, 4, 4, true);
}

/** Soft radial sunset/moon halo texture (zero hard circular edge). */
export function createSunHaloTexture(): THREE.CanvasTexture {
  const c = makeCanvas(512, 512, (ctx) => {
    const g = ctx.createRadialGradient(256, 256, 12, 256, 256, 256);
    g.addColorStop(0.0, 'rgba(255, 244, 210, 1.0)');
    g.addColorStop(0.22, 'rgba(255, 212, 138, 0.72)');
    g.addColorStop(0.55, 'rgba(235, 148, 76, 0.22)');
    g.addColorStop(1.0, 'rgba(235, 148, 76, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  });
  return toTex(c, 1, 1, true);
}
