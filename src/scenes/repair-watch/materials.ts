import * as THREE from 'three';
export { createBrassTextures, createDeskWoodTextures } from '../world-in-relic/materials';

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

/** Brushed silver exterior hunter-case lid embossed with the State Alchemist crest. */
export function createFlamelSealTextures() {
  const S = 1024;
  const C = S / 2;

  const drawSilverBase = (ctx: CanvasRenderingContext2D, isBump: boolean) => {
    const grad = ctx.createRadialGradient(C - 70, C - 80, 40, C, C, 512);
    if (isBump) {
      grad.addColorStop(0, '#929292');
      grad.addColorStop(1, '#787878');
    } else {
      grad.addColorStop(0, '#eef3f8');
      grad.addColorStop(0.55, '#c8d1db');
      grad.addColorStop(1, '#8c96a3');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);

    // Fine circular lathe brush lines
    for (let r = 24; r < 500; r += 3.5) {
      ctx.strokeStyle = isBump
        ? (r % 7 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(20,20,20,0.08)')
        : (r % 7 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(30,40,55,0.1)');
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(C, C, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Outer engraved double border & guilloche ticks
    ctx.strokeStyle = isBump ? '#454545' : '#4a5360';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(C, C, 446, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = isBump ? '#d8d8d8' : '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(C, C, 428, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const r0 = 398;
      const r1 = 414;
      ctx.strokeStyle = isBump ? '#c8c8c8' : '#dde4ec';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0);
      ctx.lineTo(C + Math.cos(a) * r1, C + Math.sin(a) * r1);
      ctx.stroke();
    }

    // Inner circular medallion recess
    ctx.strokeStyle = isBump ? '#3a3a3a' : '#48505c';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(C, C, 290, 0, Math.PI * 2);
    ctx.stroke();

    // State Alchemist Flamel / Serpent-Cross Emblem
    ctx.save();
    ctx.translate(C, C);
    ctx.strokeStyle = isBump ? '#ececec' : '#f4f7fb';
    ctx.fillStyle = isBump ? '#dcdcdc' : '#e6ecf2';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Central cross-staff
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(0, -210);
    ctx.lineTo(0, 210);
    ctx.moveTo(-125, -55);
    ctx.lineTo(125, -55);
    ctx.stroke();

    // Spread wings
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 18, -75);
      ctx.quadraticCurveTo(dir * 130, -170, dir * 235, -135);
      ctx.quadraticCurveTo(dir * 180, -70, dir * 135, -35);
      ctx.quadraticCurveTo(dir * 185, -18, dir * 205, 8);
      ctx.quadraticCurveTo(dir * 115, 22, dir * 20, -20);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = isBump ? '#505050' : '#586270';
      ctx.stroke();
    }

    // Intertwined serpents coiled up the staff
    ctx.strokeStyle = isBump ? '#f2f2f2' : '#f8fafc';
    ctx.lineWidth = 13;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 18, 185);
      ctx.bezierCurveTo(dir * 95, 130, -dir * 85, 70, dir * 70, 5);
      ctx.bezierCurveTo(dir * 110, -25, -dir * 35, -80, dir * 32, -138);
      ctx.stroke();
    }

    // Top crown & dragon head triangle
    ctx.fillStyle = isBump ? '#f0f0f0' : '#f5f8fc';
    ctx.beginPath();
    ctx.moveTo(-48, -165);
    ctx.lineTo(-26, -220);
    ctx.lineTo(0, -190);
    ctx.lineTo(26, -220);
    ctx.lineTo(48, -165);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Subtle rain & soot blemishes around the rim
    if (!isBump) {
      for (let i = 0; i < 85; i++) {
        const a = hash(i * 7.1) * Math.PI * 2;
        const r = 240 + hash(i * 13.7) * 240;
        const sz = 4 + hash(i * 19.3) * 18;
        ctx.fillStyle = `rgba(18, 16, 15, ${0.08 + hash(i * 3.3) * 0.16})`;
        ctx.beginPath();
        ctx.arc(C + Math.cos(a) * r, C + Math.sin(a) * r, sz, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  return {
    map: toTex(makeCanvas(S, S, (ctx) => drawSilverBase(ctx, false)), true),
    bumpMap: toTex(makeCanvas(S, S, (ctx) => drawSilverBase(ctx, true)), false),
  };
}

/** Inner silver lid etched deeply by hand: "Don't forget 3.Oct.11". */
export function createEngravedLidTextures() {
  const S = 1024;
  const C = S / 2;

  const mapC = makeCanvas(S, S, (ctx) => {
    const grad = ctx.createRadialGradient(C, C - 40, 30, C, C, 512);
    grad.addColorStop(0, '#dde4ec');
    grad.addColorStop(0.6, '#b7c2ce');
    grad.addColorStop(1, '#6f7884');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);

    // Subtle spun metal polish rings
    for (let r = 20; r < 500; r += 4) {
      ctx.strokeStyle = r % 8 === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(20,25,35,0.09)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(C, C, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Inner rim lip shadow
    ctx.strokeStyle = 'rgba(25,28,36,0.55)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(C, C, 442, 0, Math.PI * 2);
    ctx.stroke();

    // Smoke / burn tint around edge (stays subtle even after wiping ash)
    for (let i = 0; i < 65; i++) {
      const a = hash(i * 5.9) * Math.PI * 2;
      const r = 345 + hash(i * 11.1) * 120;
      const rad = 24 + hash(i * 17.7) * 42;
      const sg = ctx.createRadialGradient(C + Math.cos(a) * r, C + Math.sin(a) * r, 2, C + Math.cos(a) * r, C + Math.sin(a) * r, rad);
      sg.addColorStop(0, 'rgba(20,18,16,0.34)');
      sg.addColorStop(1, 'rgba(20,18,16,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(C + Math.cos(a) * r, C + Math.sin(a) * r, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hand-scratched steel engraving: crisp highlight ridge + dark etched trench
    const drawTextPass = (dx: number, dy: number, color: string, lw: number) => {
      ctx.save();
      ctx.translate(C + dx, C + dy);
      ctx.rotate(-0.045);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';

      ctx.font = 'italic 700 66px Georgia, "Times New Roman", serif';
      if (lw > 0) {
        ctx.strokeStyle = color;
        ctx.lineWidth = lw;
        ctx.strokeText("Don't forget", 0, -48);
      } else {
        ctx.fillStyle = color;
        ctx.fillText("Don't forget", 0, -48);
      }

      ctx.font = 'italic 700 92px Georgia, "Times New Roman", serif';
      if (lw > 0) {
        ctx.strokeStyle = color;
        ctx.lineWidth = lw;
        ctx.strokeText('3.Oct.11', 4, 56);
      } else {
        ctx.fillStyle = color;
        ctx.fillText('3.Oct.11', 4, 56);
      }
      ctx.restore();
    };

    // Specular burin edge highlight slightly offset + dark carved inner stroke
    drawTextPass(2, 3, 'rgba(255,255,255,0.85)', 5);
    drawTextPass(0, 0, '#161a21', 0);

    // Extra raw knife-point micro scratches near the underline
    ctx.save();
    ctx.translate(C, C);
    ctx.rotate(-0.045);
    ctx.strokeStyle = 'rgba(24,28,36,0.72)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-175, 114);
    ctx.quadraticCurveTo(0, 108, 182, 118);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-175, 117);
    ctx.quadraticCurveTo(0, 111, 182, 121);
    ctx.stroke();
    ctx.restore();
  });

  const bumpC = makeCanvas(S, S, (ctx) => {
    ctx.fillStyle = '#8e8e8e';
    ctx.fillRect(0, 0, S, S);
    ctx.save();
    ctx.translate(C, C);
    ctx.rotate(-0.045);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#181818';
    ctx.font = 'italic 700 66px Georgia, "Times New Roman", serif';
    ctx.fillText("Don't forget", 0, -48);
    ctx.font = 'italic 700 92px Georgia, "Times New Roman", serif';
    ctx.fillText('3.Oct.11', 4, 56);
    ctx.strokeStyle = '#202020';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-175, 114);
    ctx.quadraticCurveTo(0, 108, 182, 118);
    ctx.stroke();
    ctx.restore();
  });

  return {
    map: toTex(mapC, true),
    bumpMap: toTex(bumpC, false),
  };
}

/** Ivory-enamel skeletonized pocket watch chapter ring with Roman numerals & transparent core. */
export function createWatchDialTextures() {
  const S = 1024;
  const C = S / 2;
  const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

  const mapC = makeCanvas(S, S, (ctx) => {
    ctx.clearRect(0, 0, S, S);

    // Outer enamel ring disc
    const g = ctx.createRadialGradient(C, C, 280, C, C, 498);
    g.addColorStop(0, '#dfd4ba');
    g.addColorStop(0.5, '#f2ead4');
    g.addColorStop(1, '#cfc2a6');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(C, C, 496, 0, Math.PI * 2);
    ctx.fill();

    // Inner brass bezel trim ring before transparent skeleton center
    ctx.strokeStyle = '#9e7c3e';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(C, C, 314, 0, Math.PI * 2);
    ctx.stroke();

    // Railway minute track
    ctx.strokeStyle = '#221c18';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(C, C, 476, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(C, C, 456, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const major = i % 5 === 0;
      ctx.strokeStyle = '#1b1714';
      ctx.lineWidth = major ? 5 : 2.2;
      ctx.beginPath();
      ctx.moveTo(C + Math.cos(a) * 456, C + Math.sin(a) * 456);
      ctx.lineTo(C + Math.cos(a) * 476, C + Math.sin(a) * 476);
      ctx.stroke();
    }

    // Crisp Roman numerals
    ctx.fillStyle = '#191512';
    ctx.font = '700 58px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r = 388;
      ctx.save();
      ctx.translate(C + Math.cos(a) * r, C + Math.sin(a) * r);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillText(romans[i], 0, 0);
      ctx.restore();
    }

    // Punch transparent center aperture exposing golden gear train underneath
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(C, C, 306, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  });

  const tex = toTex(mapC, true);
  return tex;
}

/** Handwritten aged paper repair ticket No. 002 resting next to the watch. */
export function createRepairTicketTexture(): THREE.CanvasTexture {
  const c = makeCanvas(512, 768, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 512, 768);
    g.addColorStop(0, '#f3e7ce');
    g.addColorStop(1, '#e1cea6');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 768);

    // Subtle rain drop stains
    for (let i = 0; i < 14; i++) {
      const x = 40 + hash(i * 11.3) * 432;
      const y = 60 + hash(i * 17.7) * 650;
      const r = 12 + hash(i * 23.1) * 32;
      ctx.fillStyle = 'rgba(110, 80, 42, 0.08)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Punched hole at top left
    ctx.fillStyle = '#312013';
    ctx.beginPath();
    ctx.arc(52, 48, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2b1d12';
    ctx.textAlign = 'center';
    ctx.font = '700 28px Georgia, serif';
    ctx.fillText('ANIME REPAIR SHOP', 256, 118);
    ctx.font = '400 20px "Courier New", monospace';
    ctx.fillText('REPAIR TICKET  No. 002', 256, 152);

    ctx.strokeStyle = 'rgba(43, 29, 18, 0.4)';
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

    ctx.fillStyle = '#1d2b4a';
    ctx.font = 'italic 700 34px Georgia, serif';
    ctx.fillText('Silver Pocket Watch', 48, 286);
    ctx.fillText('Welded by Alchemy', 48, 386);
    ctx.fillText('Edward Elric', 48, 486);

    ctx.fillStyle = '#9c1c20';
    ctx.font = 'italic 700 32px Georgia, serif';
    ctx.fillText('Do not turn forward.', 48, 586);

    // Red stamp border
    ctx.save();
    ctx.translate(345, 668);
    ctx.rotate(-0.18);
    ctx.strokeStyle = '#b3161c';
    ctx.lineWidth = 5;
    ctx.strokeRect(-118, -32, 236, 64);
    ctx.fillStyle = '#b3161c';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('STATE ALCHEMIST', 0, 2);
    ctx.restore();
  });
  return toTex(c, true);
}

/** Midnight pouring-rain window glass shader with storm lightning & hearth firelight bokeh. */
export function createRainWindowMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uFire: { value: 0 },
      uLightning: { value: 0 },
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
      uniform float uFire;
      uniform float uLightning;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float rainDropLayer(vec2 uv, float scale, float speed) {
        vec2 st = uv * scale;
        st.y += uTime * speed;
        vec2 id = floor(st);
        vec2 gv = fract(st) - 0.5;
        float n = hash21(id);
        float dropX = (n - 0.5) * 0.6;
        float dropY = sin(uTime * 1.4 + n * 6.283) * 0.16;
        float d = length((gv - vec2(dropX, dropY)) * vec2(1.0, 0.55));
        float drop = smoothstep(0.16, 0.03, d) * step(0.42, n);
        float trail = smoothstep(0.08, 0.01, abs(gv.x - dropX)) * smoothstep(0.0, 0.45, gv.y - dropY) * smoothstep(0.48, 0.05, gv.y - dropY) * step(0.55, n);
        return drop + trail * 0.5;
      }

      void main() {
        vec3 stormCol = mix(vec3(0.02, 0.038, 0.082), vec3(0.065, 0.105, 0.19), smoothstep(0.0, 1.0, vUv.y));
        vec3 fireSky = mix(vec3(0.16, 0.05, 0.018), vec3(0.06, 0.035, 0.06), smoothstep(0.0, 1.0, vUv.y));
        vec3 col = mix(stormCol, fireSky, uFire * 0.78);
        col += vec3(0.55, 0.75, 1.0) * uLightning * (0.45 + 0.55 * vUv.y);

        // Distant blurred midnight streetlamps outside
        float b1 = exp(-12.0 * length(vUv - vec2(0.24, 0.52)));
        float b2 = exp(-16.0 * length(vUv - vec2(0.76, 0.44)));
        float b3 = exp(-22.0 * length(vUv - vec2(0.54, 0.62)));
        col += vec3(1.0, 0.62, 0.25) * (b1 * 0.45 + b2 * 0.35);
        col += vec3(0.45, 0.72, 1.0) * b3 * 0.25;

        // Fire horizon glow ripple on wet glass during flashback
        float hearth = exp(-3.5 * vUv.y) * (0.7 + 0.3 * sin(uTime * 6.5 + vUv.x * 5.0));
        col += vec3(1.0, 0.42, 0.12) * hearth * uFire * 0.45;

        // Slanted rain streaks
        vec2 ruv = vec2(vUv.x + vUv.y * 0.16, vUv.y);
        float sMask = smoothstep(0.92, 1.0, sin(ruv.x * 75.0 + uTime * 2.0 + sin(ruv.y * 12.0 - uTime * 18.0)));
        col += mix(vec3(0.42, 0.64, 0.92), vec3(1.0, 0.65, 0.35), uFire * 0.6) * sMask * 0.16;

        // Sliding window condensation droplets catching warm light
        float drops = rainDropLayer(vUv, 9.0, 0.42) + rainDropLayer(vUv + 0.37, 15.0, 0.68) * 0.7;
        col += mix(vec3(0.88, 0.76, 0.62), vec3(1.0, 0.68, 0.38), uFire) * drops * 0.62;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthWrite: false,
  });
}

/** Glowing FMA-style transmutation circle etched dynamically onto the sealed lid. */
export function createAlchemySealMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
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
      uniform float uIntensity;

      float ring(float r, float radius, float width) {
        return smoothstep(width, 0.0, abs(r - radius));
      }

      float hexDist(vec2 p, float rot) {
        float c = cos(rot), s = sin(rot);
        p = mat2(c, -s, s, c) * p;
        p = abs(p);
        return max(p.x * 0.866025 + p.y * 0.5, p.y);
      }

      void main() {
        if (uIntensity < 0.01) discard;
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 0.98) discard;
        float a = atan(p.y, p.x);

        float c1 = ring(r, 0.88, 0.025);
        float c2 = ring(r, 0.72, 0.018);
        float c3 = ring(r, 0.38, 0.014);

        // Rotating hexagram + triangle transmutation array
        float h1 = abs(hexDist(p, uTime * 0.35) - 0.52);
        float h2 = abs(hexDist(p, -uTime * 0.35 + 0.52359) - 0.52);
        float hex = smoothstep(0.02, 0.002, h1) + smoothstep(0.02, 0.002, h2);

        // Outer alchemy runes ticks
        float ticks = smoothstep(0.65, 0.9, sin(a * 24.0 - uTime * 1.4)) * ring(r, 0.8, 0.045);

        // Crackling lightning arc when breaking open
        float arc = sin(a * 9.0 + uTime * 18.0 + sin(r * 25.0)) * 0.5 + 0.5;
        float rimGlow = exp(-12.0 * abs(r - 0.9)) * (0.4 + 0.6 * arc);

        float shape = clamp(c1 + c2 + c3 + hex * 0.8 + ticks * 0.65 + rimGlow * 0.75, 0.0, 1.0);
        // Keep Flamel emblem subtly readable inside the core
        float coreSoften = mix(0.62, 1.0, smoothstep(0.0, 0.55, r));
        vec3 col = mix(vec3(0.16, 0.76, 1.0), vec3(0.84, 0.97, 1.0), shape);
        float alpha = shape * uIntensity * coreSoften;
        if (alpha < 0.02) discard;
        gl_FragColor = vec4(col * 1.05, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/** Expanding golden oil ripple wave spreading across gears during lubrication. */
export function createOilWaveMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uProgress: { value: 0 },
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
      uniform float uProgress;
      void main() {
        if (uProgress <= 0.01 || uProgress >= 0.99) discard;
        float r = length(vUv - 0.5) * 2.0;
        float front = uProgress * 1.02;
        float wave = smoothstep(0.075, 0.0, abs(r - front));
        float tail = smoothstep(0.18, 0.0, front - r) * step(r, front) * 0.14;
        float alpha = clamp(wave * 0.52 + tail, 0.0, 0.58) * smoothstep(0.98, 0.76, r);
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(vec3(1.0, 0.84, 0.36) * 1.25, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/** Soot-wipe shader over the inner engraved silver lid: dissolves cleanly to reveal "3.Oct.11". */
export function createSootWipeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uWipe: { value: 0 },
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
      uniform float uWipe;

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
        float dist = length(vUv - 0.5) * 2.0;
        if (dist > 0.96) discard;

        float n = noise(vUv * 8.0) * 0.55 + noise(vUv * 22.0) * 0.3 + noise(vUv * 48.0) * 0.15;
        float sweep = (vUv.x * 0.55 + (1.0 - vUv.y) * 0.45);
        float cleared = smoothstep(uWipe * 1.45 - 0.38, uWipe * 1.45, sweep + n * 0.16);
        float alpha = cleared * (0.86 + n * 0.12) * smoothstep(0.98, 0.78, dist);
        if (alpha < 0.02) discard;

        vec3 sootColor = mix(vec3(0.04, 0.035, 0.035), vec3(0.14, 0.11, 0.09), n);
        gl_FragColor = vec4(sootColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

/** Soft orange glowing memory ember texture. */
export function createAshEmberTexture(): THREE.CanvasTexture {
  const c = makeCanvas(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0, 'rgba(255, 240, 190, 1.0)');
    g.addColorStop(0.28, 'rgba(255, 130, 38, 0.92)');
    g.addColorStop(0.65, 'rgba(180, 40, 10, 0.32)');
    g.addColorStop(1, 'rgba(80, 12, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });
  return toTex(c, true);
}
