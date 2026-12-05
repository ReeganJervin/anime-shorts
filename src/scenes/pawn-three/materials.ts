import * as THREE from 'three';

const NOISE_GLSL = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

// Deterministic pseudo-random helper for procedural PBR canvases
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

/** Rich procedural woodgrain diffuse + bump textures (no external image assets). */
export function createWoodTextures(baseHex = '#4f2c19', streakHex = '#2a1409', rx = 2, ry = 2) {
  const mapC = makeCanvas(512, 512, (ctx) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 160; i++) {
      const y = (i / 160) * 512;
      const amp = 3 + hash(i * 1.3) * 8;
      const freq = 0.01 + hash(i * 2.1) * 0.025;
      ctx.strokeStyle = i % 3 === 0 ? streakHex : 'rgba(130,78,42,0.22)';
      ctx.lineWidth = 1 + hash(i * 3.7) * 2.8;
      ctx.globalAlpha = 0.14 + hash(i * 4.9) * 0.24;
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 16) {
        const yy = y + Math.sin(x * freq + i) * amp;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // subtle plank seams
    ctx.globalAlpha = 0.38;
    ctx.strokeStyle = '#140905';
    ctx.lineWidth = 3;
    for (let y = 128; y < 512; y += 128) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
  });
  const bumpC = makeCanvas(512, 512, (ctx) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 160; i++) {
      const y = (i / 160) * 512;
      ctx.strokeStyle = i % 2 === 0 ? '#555555' : '#9c9c9c';
      ctx.lineWidth = 1 + hash(i * 3.7) * 2;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y + (hash(i) - 0.5) * 8);
      ctx.stroke();
    }
  });
  return {
    map: toTex(mapC, rx, ry, true),
    bumpMap: toTex(bumpC, rx, ry, false),
  };
}

/** Procedural aged stone masonry for the Tower of Law & shop foundation. */
export function createStoneTextures(rx = 3, ry = 3) {
  const c = makeCanvas(512, 512, (ctx) => {
    ctx.fillStyle = '#383d46';
    ctx.fillRect(0, 0, 512, 512);
    const rows = 8;
    const h = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 4;
      const w = 512 / cols;
      const offset = (r % 2) * (w * 0.5);
      for (let col = -1; col <= cols; col++) {
        const bx = col * w + offset;
        const by = r * h;
        const shade = 48 + Math.floor(hash(r * 13 + col * 7) * 24);
        ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
        ctx.fillRect(bx + 3, by + 3, w - 6, h - 6);
        ctx.strokeStyle = '#1c2028';
        ctx.lineWidth = 3;
        ctx.strokeRect(bx + 2, by + 2, w - 4, h - 4);
      }
    }
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = hash(i) > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(hash(i * 1.1) * 512, hash(i * 2.3) * 512, 4, 4);
    }
  });
  const tex = toTex(c, rx, ry, true);
  return { map: tex, bumpMap: tex };
}

/** Engraved vintage "ANIME PAWN SHOP / 質 PAWN" plaque texture. */
export function createPawnSignTexture() {
  const c = makeCanvas(512, 640, (ctx) => {
    const grd = ctx.createLinearGradient(0, 0, 0, 640);
    grd.addColorStop(0, '#3a2219');
    grd.addColorStop(1, '#22120d');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 512, 640);

    ctx.strokeStyle = '#d6ad55';
    ctx.lineWidth = 14;
    ctx.strokeRect(20, 20, 472, 600);
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.65;
    ctx.strokeRect(38, 38, 436, 564);
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#f0d38a';
    ctx.font = 'bold 280px "Yu Mincho", "MS Mincho", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('質', 256, 270);

    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillStyle = '#f3dfb8';
    ctx.fillText('PAWN SHOP', 256, 485);

    ctx.font = '24px monospace';
    ctx.fillStyle = '#d6ad55';
    ctx.fillText('EVERY LEGEND HAS A PRICE', 256, 545);
  });
  return toTex(c, 1, 1, true);
}

/** World Government crest flag texture for the Enies Lobby fly-through climax. */
export function createWgFlagTexture() {
  const c = makeCanvas(512, 320, (ctx) => {
    ctx.fillStyle = '#e7e1d4';
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = '#181920';
    ctx.lineWidth = 14;
    // Crossbars
    ctx.beginPath();
    ctx.moveTo(110, 160);
    ctx.lineTo(402, 160);
    ctx.moveTo(256, 44);
    ctx.lineTo(256, 276);
    ctx.stroke();
    // 5 connected rings
    const pts = [
      [256, 160],
      [168, 160],
      [344, 160],
      [256, 84],
      [256, 236],
    ];
    for (const [x, y] of pts) {
      ctx.fillStyle = '#181920';
      ctx.beginPath();
      ctx.arc(x, y, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e7e1d4';
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return toTex(c, 1, 1, true);
}

/** Animated storm-tossed ocean GLSL material for Enies Lobby diorama. */
export function createStormOceanMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uGlow: { value: 0.4 },
    },
    vertexShader: /* glsl */ `
      ${NOISE_GLSL}
      uniform float uTime;
      varying float vH;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w1 = snoise(vec3(p.x * 0.14 + uTime * 0.45, p.z * 0.14 - uTime * 0.3, uTime * 0.2));
        float w2 = snoise(vec3(p.x * 0.42 - uTime * 0.7, p.z * 0.42 + uTime * 0.5, uTime * 0.4)) * 0.4;
        float wave = (w1 + w2) * 0.65;
        p.y += wave;
        vH = wave;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uGlow;
      varying float vH;
      varying vec2 vUv;
      void main() {
        float crest = smoothstep(0.2, 0.85, vH);
        vec3 deep = vec3(0.03, 0.08, 0.16);
        vec3 mid = vec3(0.08, 0.22, 0.34);
        vec3 foam = vec3(0.55, 0.72, 0.82);
        vec3 fireReflect = vec3(1.1, 0.42, 0.09) * uGlow * crest;
        vec3 col = mix(deep, mid, clamp(vH + 0.5, 0.0, 1.0)) + foam * pow(crest, 2.2) * 0.55 + fireReflect;
        // Vignette fade near outer ring
        float d = length(vUv - 0.5) * 2.0;
        col *= 1.0 - smoothstep(0.65, 1.05, d);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/** Rain-streaked glass window shader for cool exterior contrast in the shop. */
export function createRainWindowMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uLightning: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uLightning;
      varying vec2 vUv;
      float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec2 st = vUv * vec2(16.0, 4.0);
        vec2 id = floor(st);
        float rnd = hash2(id);
        float dropY = fract(st.y - uTime * (1.2 + rnd * 1.4) + rnd * 7.0);
        float streak = smoothstep(0.22, 0.0, abs(fract(st.x) - 0.5)) * smoothstep(0.0, 0.35, dropY) * smoothstep(0.95, 0.4, dropY);
        vec3 night = mix(vec3(0.04, 0.08, 0.17), vec3(0.11, 0.22, 0.38), vUv.y);
        night += vec3(0.32, 0.55, 0.95) * uLightning * 0.85;
        vec3 col = night + vec3(0.45, 0.72, 0.98) * streak * 0.7;
        gl_FragColor = vec4(col, 0.92);
      }
    `,
    transparent: true,
  });
}

/** Fiery golden-orange flame orb shader for Sogeking's Fire Bird Star shot. */
export function createFireBirdMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      ${NOISE_GLSL}
      uniform float uTime;
      varying vec3 vN;
      varying vec3 vV;
      varying vec3 vPos;
      void main() {
        float n = snoise(normal * 2.5 + vec3(0.0, 0.0, -uTime * 4.0));
        vec3 p = position + normal * n * 0.14;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        vPos = normal;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      ${NOISE_GLSL}
      uniform float uTime;
      uniform float uIntensity;
      varying vec3 vN;
      varying vec3 vV;
      varying vec3 vPos;
      void main() {
        float n = snoise(vPos * 3.0 - vec3(0.0, uTime * 3.0, uTime * 5.0)) * 0.5 + 0.5;
        float facing = max(dot(normalize(vN), normalize(vV)), 0.0);
        float heat = clamp(facing * 0.7 + n * 0.65, 0.0, 1.0);
        vec3 col = mix(vec3(0.95, 0.18, 0.03), vec3(2.8, 1.1, 0.18), smoothstep(0.15, 0.65, heat));
        col = mix(col, vec3(5.5, 4.0, 2.0), smoothstep(0.65, 1.0, heat));
        gl_FragColor = vec4(col * uIntensity, 0.95);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
