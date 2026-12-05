import * as THREE from 'three';
export { createBrassTextures, createDeskWoodTextures } from '../world-in-relic/materials';
export { createAshEmberTexture } from '../repair-watch/materials';
export { createDaylightWindowMaterial, createSunbeamMaterial } from '../repair-ring/materials';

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

function toTex(canvas: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Tamahagane katana steel with straight suguha Hamon temper wave along the cutting edge. */
export function createWadoBladeTextures() {
  const W = 2048;
  const H = 256;

  const mapC = makeCanvas(W, H, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, '#aeb9c7'); // spine (mune)
    g.addColorStop(0.38, '#95a2b2'); // shinogi flat
    g.addColorStop(0.62, '#c8d4e3'); // ji transitions
    g.addColorStop(0.7, '#f7faff'); // misty habuchi / suguha wave top
    g.addColorStop(1.0, '#e8f1fb'); // razor ha cutting edge
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Subtle folded hada wood-grain steel ripples
    for (let i = 0; i < 160; i++) {
      const y = hash(i * 7.1) * H * 0.68;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(50,65,85,0.09)';
      ctx.lineWidth = 1 + hash(i * 11.3) * 1.8;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 32) {
        const yy = y + Math.sin(x * 0.015 + i) * 3.5;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }

    // Crisp undulating suguha-midare hamon border line (iconic Wado Ichimonji glow)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 12) {
      const wave = 172 + Math.sin(x * 0.045) * 6 + Math.sin(x * 0.11) * 3;
      ctx.lineTo(x, wave);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Soft bright crystalline habuchi rim highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.98)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 12) {
      const wave = 172 + Math.sin(x * 0.045) * 6 + Math.sin(x * 0.11) * 3;
      if (x === 0) ctx.moveTo(x, wave);
      else ctx.lineTo(x, wave);
    }
    ctx.stroke();
  });

  const roughC = makeCanvas(W, H, (ctx) => {
    ctx.fillStyle = '#3a3a3a'; // ji is satin-mirror
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#181818'; // tempered hamon edge is mirror-bright
    ctx.fillRect(0, 170, W, H - 170);
  });

  return {
    map: toTex(mapC, true),
    roughnessMap: toTex(roughC, false),
  };
}

/** Animated battle-nick & salt tarnish veil along the steel edge that polishes off smoothly on the whetstone. */
export function createSteelTarnishMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPolish: { value: 0 }, // 0 = nicked & sea-salt tarnished, 1 = spotless mirror steel
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uPolish;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        float grit = noise(vUv * vec2(26.0, 8.0)) * 0.65 + noise(vUv * vec2(75.0, 18.0)) * 0.35;
        // Battle nicks near cutting edge (vUv.y near 0 or 1 depending on mesh UV)
        float nicks = smoothstep(0.66, 0.9, sin(vUv.x * 48.0 + grit * 4.0) * sin(vUv.x * 19.0));
        float sweep = smoothstep(uPolish * 1.25 - 0.25, uPolish * 1.25, vUv.x * 0.75 + grit * 0.25);
        float alpha = (grit * 0.32 + nicks * 0.34) * sweep * (1.0 - uPolish * 0.96);
        if (alpha < 0.02) discard;

        vec3 rustCol = mix(vec3(0.18, 0.2, 0.24), vec3(0.34, 0.28, 0.24), grit);
        gl_FragColor = vec4(rustCol, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

/** White diamond tsuka-ito silk wrap over samegawa ray-skin, WITH deep frayed Santoryu teeth bite marks! */
export function createTsukaWrapTextures() {
  const W = 1024;
  const H = 512;

  const drawWrap = (ctx: CanvasRenderingContext2D, isBump: boolean) => {
    // Pale ivory-white ray-skin base (samegawa nodules)
    ctx.fillStyle = isBump ? '#525252' : '#d8d4c8';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) {
      const x = hash(i * 13.7) * W;
      const y = hash(i * 23.1) * H;
      const r = 3 + hash(i * 5.3) * 5;
      ctx.fillStyle = isBump ? '#787878' : '#e8e3d6';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Seamless crossing white silk hineri-maki diamond ribbons around cylinder circumference (exact divisor of 1024)
    const pitch = W / 12;
    ctx.lineWidth = 30;
    ctx.lineCap = 'round';
    for (let x = -H; x < W + H; x += pitch) {
      ctx.strokeStyle = isBump ? '#dcdcdc' : '#f4f2eb';
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + H, H);
      ctx.stroke();

      ctx.strokeStyle = isBump ? '#989898' : '#c6c2b6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 14, 0);
      ctx.lineTo(x + H + 14, H);
      ctx.stroke();
      ctx.lineWidth = 30;

      ctx.strokeStyle = isBump ? '#ebebeb' : '#faf8f2';
      ctx.beginPath();
      ctx.moveTo(x + H, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    // SENTIMENTAL KEY DETAIL: Deep worn 20-year Santoryu jaw/teeth indentations along visible front (u=0/1) & top (u=0.75) center (v=0.36..0.64)
    const biteU = [0, W * 0.75, W];
    const biteRows = [H * 0.4, H * 0.5, H * 0.6];
    const teethDx = [-42, -16, 16, 42];
    for (const bu of biteU) {
      for (const ry of biteRows) {
        for (const dx of teethDx) {
          const cx = bu + dx;
          const cy = ry + Math.sin(dx * 0.04) * 7;
          const rad = 16;
          const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
          if (isBump) {
            g.addColorStop(0, '#0e0e0e');
            g.addColorStop(0.68, '#363636');
            g.addColorStop(1, 'rgba(120,120,120,0)');
          } else {
            g.addColorStop(0, 'rgba(44, 38, 32, 0.76)');
            g.addColorStop(0.55, 'rgba(92, 82, 72, 0.46)');
            g.addColorStop(1, 'rgba(160, 150, 138, 0)');
          }
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rad * 0.9, rad * 1.15, 0.08, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    if (!isBump) {
      ctx.strokeStyle = 'rgba(235, 228, 214, 0.62)';
      ctx.lineWidth = 1.6;
      for (let f = 0; f < 36; f++) {
        const bu = f % 2 === 0 ? 0 : W * 0.75;
        const fx = bu + (hash(f * 3.1) - 0.5) * 95;
        const fy = H * 0.5 + (hash(f * 7.7) - 0.5) * 110;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + (hash(f * 9.3) - 0.5) * 16, fy + (hash(f * 11.1) - 0.5) * 16);
        ctx.stroke();
      }
    }
  };

  return {
    map: toTex(makeCanvas(W, H, (ctx) => drawWrap(ctx, false)), true),
    bumpMap: toTex(makeCanvas(W, H, (ctx) => drawWrap(ctx, true)), false),
  };
}

/** Wet Japanese Awasedo sharpening whetstone with water-sheen darkening down the center. */
export function createWhetstoneTextures() {
  const S = 512;
  const mapC = makeCanvas(S, S, (ctx) => {
    ctx.fillStyle = '#c9bca4';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 1400; i++) {
      const x = hash(i * 3.7) * S;
      const y = hash(i * 9.1) * S;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(65, 58, 48, 0.24)' : 'rgba(245, 238, 220, 0.22)';
      ctx.fillRect(x, y, 2.5, 2.5);
    }
    // Wet honing slurry pool in center
    const wg = ctx.createRadialGradient(S * 0.5, S * 0.5, 24, S * 0.5, S * 0.5, 220);
    wg.addColorStop(0, 'rgba(68, 72, 78, 0.52)');
    wg.addColorStop(0.65, 'rgba(104, 102, 95, 0.28)');
    wg.addColorStop(1, 'rgba(120, 114, 100, 0)');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, S, S);
  });

  const roughC = makeCanvas(S, S, (ctx) => {
    ctx.fillStyle = '#dcdcdc';
    ctx.fillRect(0, 0, S, S);
    const wg = ctx.createRadialGradient(S * 0.5, S * 0.5, 20, S * 0.5, S * 0.5, 220);
    wg.addColorStop(0, '#222222'); // wet center shines sleek in sunlight
    wg.addColorStop(1, '#c8c8c8');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, S, S);
  });

  return {
    map: toTex(mapC, true),
    roughnessMap: toTex(roughC, false),
  };
}

/** Sunlit cream Repair Ticket No. 004 for Zoro's Wado Ichimonji. */
export function createWadoTicketTexture(): THREE.CanvasTexture {
  const c = makeCanvas(512, 768, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 512, 768);
    g.addColorStop(0, '#fbf5e6');
    g.addColorStop(1, '#ede0c4');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 768);

    ctx.fillStyle = '#3b2818';
    ctx.beginPath();
    ctx.arc(52, 48, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#24180f';
    ctx.textAlign = 'center';
    ctx.font = '700 28px Georgia, serif';
    ctx.fillText('ANIME REPAIR SHOP', 256, 118);
    ctx.font = '400 20px "Courier New", monospace';
    ctx.fillText('REPAIR TICKET  No. 004', 256, 152);

    ctx.strokeStyle = 'rgba(43, 29, 18, 0.35)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(42, 180);
    ctx.lineTo(470, 180);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'left';
    ctx.font = '400 22px "Courier New", monospace';
    ctx.fillText('ITEM:', 42, 240);
    ctx.fillText('DAMAGE:', 42, 340);
    ctx.fillText('OWNER:', 42, 440);
    ctx.fillText('NOTE:', 42, 540);

    ctx.fillStyle = '#1e2c48';
    ctx.font = 'italic 700 33px Georgia, serif';
    ctx.fillText('Wado Ichimonji', 48, 286);
    ctx.fillText('Chipped Edge & Hilt', 48, 386);
    ctx.fillText('Roronoa Zoro', 48, 486);

    ctx.fillStyle = '#b3161c';
    ctx.font = 'italic 700 30px Georgia, serif';
    ctx.fillText('Leave handle untouched.', 48, 586);

    ctx.save();
    ctx.translate(345, 668);
    ctx.rotate(-0.15);
    ctx.strokeStyle = '#157f3e';
    ctx.lineWidth = 5;
    ctx.strokeRect(-118, -32, 236, 64);
    ctx.fillStyle = '#157f3e';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('OATH KEPT', 0, 2);
    ctx.restore();
  });
  return toTex(c, true);
}
