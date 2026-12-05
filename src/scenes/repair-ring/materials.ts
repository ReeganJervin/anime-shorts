import * as THREE from 'three';
export { createBrassTextures, createDeskWoodTextures } from '../world-in-relic/materials';
export { createAshEmberTexture } from '../repair-watch/materials';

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

/** Sunlit daytime workshop window shader: radiant azure morning sky, clouds, sun glare & blossom bokeh. */
export function createDaylightWindowMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunBoost: { value: 0 },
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
      uniform float uTime;
      uniform float uSunBoost;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        // Rich sunny daytime sky gradient visible through lower & upper panes
        vec3 horizon = vec3(0.78, 0.9, 0.99);
        vec3 zenith = vec3(0.24, 0.58, 0.95);
        vec3 col = mix(horizon, zenith, smoothstep(0.0, 0.75, vUv.y));

        // Soft sunlit clouds drifting gently
        float c1 = noise(vec2(vUv.x * 3.4 - uTime * 0.015, vUv.y * 4.5));
        float c2 = noise(vec2(vUv.x * 6.8 - uTime * 0.024, vUv.y * 8.0 + 3.1));
        float cloud = smoothstep(0.46, 0.8, c1 * 0.65 + c2 * 0.35);
        col = mix(col, vec3(1.0, 0.99, 0.97), cloud * 0.78);

        // Radiant morning sun bloom in upper left window corner
        vec2 sunPos = vec2(0.24, 0.68);
        float d = length(vUv - sunPos);
        float sunCore = exp(-10.0 * d);
        float sunHalo = exp(-3.2 * d);
        col += vec3(1.0, 0.95, 0.8) * sunCore * (0.85 + uSunBoost * 0.45);
        col += vec3(1.0, 0.88, 0.66) * sunHalo * (0.36 + uSunBoost * 0.28);

        // Warm cherry-blossom & sun-bokeh dots outside frosted pane
        float b1 = exp(-24.0 * length(vUv - vec2(0.76, 0.42)));
        float b2 = exp(-30.0 * length(vUv - vec2(0.66, 0.65)));
        float b3 = exp(-26.0 * length(vUv - vec2(0.84, 0.25)));
        col += vec3(1.0, 0.84, 0.88) * (b1 * 0.35 + b2 * 0.28 + b3 * 0.3);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthWrite: false,
  });
}

/** Volumetric morning sunbeam plane slanting into the sunlit repair workshop. */
export function createSunbeamMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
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
      varying vec2 vUv;
      uniform float uIntensity;
      void main() {
        float beamX = sin(vUv.x * 3.14159);
        float ray1 = 0.75 + 0.25 * sin(vUv.x * 18.0);
        float fadeY = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
        float alpha = pow(beamX, 1.6) * fadeY * ray1 * 0.14 * uIntensity;
        gl_FragColor = vec4(vec3(1.0, 0.94, 0.78), alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/** Inner bore engraving for Yuta & Rika's silver ring (flipped X so BackSide reads left-to-right). */
export function createRingEngravingTextures() {
  const W = 1024;
  const H = 256;

  const drawPass = (ctx: CanvasRenderingContext2D, isBump: boolean) => {
    ctx.fillStyle = isBump ? '#8c8c8c' : '#e4ebf2';
    ctx.fillRect(0, 0, W, H);

    // Fine circumferential brushed-platinum streaks
    for (let y = 0; y < H; y += 3) {
      ctx.strokeStyle = isBump
        ? (y % 6 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(20,20,20,0.08)')
        : (y % 6 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(130,145,165,0.16)');
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Flip horizontally so cylinder inner BackSide reads cleanly left-to-right
    ctx.save();
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const label = '✦  Yuta & Rika  ✦';
    ctx.font = 'italic 700 34px Georgia, "Times New Roman", serif';
    if (!isBump) {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2.5;
      ctx.strokeText(label, W * 0.5, H * 0.52, 290);
    }
    ctx.fillStyle = isBump ? '#181818' : '#1b222e';
    ctx.fillText(label, W * 0.5, H * 0.5, 290);
    ctx.restore();
  };

  const map = toTex(makeCanvas(W, H, (ctx) => drawPass(ctx, false)), true);
  map.wrapS = THREE.RepeatWrapping;
  const bumpMap = toTex(makeCanvas(W, H, (ctx) => drawPass(ctx, true)), false);
  bumpMap.wrapS = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/** Swirling JJK dark-violet cursed energy shell that purifies into morning gold light. */
export function createRingCurseShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uStrength: { value: 1.0 },
      uPurify: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      uniform float uTime;
      uniform float uStrength;
      uniform float uPurify;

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
        if (uStrength < 0.01) discard;
        float rim = 1.0 - abs(vNormal.z);
        vec2 flow = vec2(vUv.x * 6.0 - uTime * 1.4, vUv.y * 4.0 + uTime * 2.1);
        float wisp = noise(flow) * 0.6 + noise(flow * 2.2 - uTime) * 0.4;
        float streak = smoothstep(0.36, 0.85, wisp) * (0.45 + 0.55 * rim);

        vec3 curseCol = mix(vec3(0.32, 0.08, 0.68), vec3(0.82, 0.28, 0.96), streak);
        vec3 goldCol = mix(vec3(1.0, 0.86, 0.42), vec3(1.0, 0.98, 0.88), streak);
        vec3 col = mix(curseCol, goldCol, uPurify);

        float alpha = streak * uStrength * (0.85 - uPurify * 0.25);
        if (alpha < 0.02) discard;
        gl_FragColor = vec4(col * 1.35, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/** Sunlit cream Repair Ticket No. 003 for Yuta & Rika's Promise Ring. */
export function createRingTicketTexture(): THREE.CanvasTexture {
  const c = makeCanvas(512, 768, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 512, 768);
    g.addColorStop(0, '#fbf5e6');
    g.addColorStop(1, '#ede0c4');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 768);

    // Subtle tea/sunlight paper grain
    for (let i = 0; i < 16; i++) {
      const x = 35 + hash(i * 11.3) * 440;
      const y = 60 + hash(i * 17.7) * 650;
      const r = 10 + hash(i * 23.1) * 24;
      ctx.fillStyle = 'rgba(140, 108, 60, 0.05)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#3b2818';
    ctx.beginPath();
    ctx.arc(52, 48, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#24180f';
    ctx.textAlign = 'center';
    ctx.font = '700 28px Georgia, serif';
    ctx.fillText('ANIME REPAIR SHOP', 256, 118);
    ctx.font = '400 20px "Courier New", monospace';
    ctx.fillText('REPAIR TICKET  No. 003', 256, 152);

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
    ctx.fillText('Silver Promise Ring', 48, 286);
    ctx.fillText('Bent & Cursed', 48, 386);
    ctx.fillText('Yuta Okkotsu', 48, 486);

    ctx.fillStyle = '#7e22ce';
    ctx.font = 'italic 700 31px Georgia, serif';
    ctx.fillText('For Rika.', 48, 586);

    ctx.save();
    ctx.translate(345, 668);
    ctx.rotate(-0.16);
    ctx.strokeStyle = '#b3161c';
    ctx.lineWidth = 5;
    ctx.strokeRect(-118, -32, 236, 64);
    ctx.fillStyle = '#b3161c';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('PROMISE KEPT', 0, 2);
    ctx.restore();
  });
  return toTex(c, true);
}
