import * as THREE from 'three';

// Ashima simplex noise (public domain).
const NOISE = /* glsl */ `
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
}`;

export type Palette = [THREE.Color, THREE.Color, THREE.Color];
export const FIRE: Palette = [new THREE.Color(0.35, 0.03, 0.0), new THREE.Color(3.2, 0.95, 0.12), new THREE.Color(7, 4.6, 2.2)];
export const VOID: Palette = [new THREE.Color(0.12, 0.0, 0.22), new THREE.Color(1.5, 0.25, 3.4), new THREE.Color(4.5, 3.2, 7)];
export const BLOOD: Palette = [new THREE.Color(0.3, 0.0, 0.03), new THREE.Color(3.4, 0.35, 0.25), new THREE.Color(6, 3.5, 2.5)];

/** turbulent energy sphere (fireballs, explosions, gravity shell). Additive. */
export const energyMaterial = (pal: Palette) =>
  new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHeat: { value: 0.6 },
      uAlpha: { value: 1 },
      uDisp: { value: 0.15 },
      uFreq: { value: 2.2 },
      c0: { value: pal[0] },
      c1: { value: pal[1] },
      c2: { value: pal[2] },
    },
    vertexShader: /* glsl */ `
      ${NOISE}
      uniform float uTime; uniform float uDisp; uniform float uFreq;
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){
        float n = snoise(normal*uFreq + vec3(0.0, -uTime*2.2, uTime*0.7));
        vec3 p = position + normal*n*uDisp;
        vec4 mv = modelViewMatrix*vec4(p,1.0);
        vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vP = normal*uFreq*1.6;
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform float uTime; uniform float uHeat; uniform float uAlpha;
      uniform vec3 c0; uniform vec3 c1; uniform vec3 c2;
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){
        float n = snoise(vP + vec3(0.0,-uTime*3.0,0.0))*0.5+0.5;
        n += 0.5*(snoise(vP*2.3 + vec3(uTime,-uTime*4.0,0.0))*0.5+0.5);
        n /= 1.5;
        float facing = max(dot(normalize(vN), normalize(vV)), 0.0);
        float heat = clamp(facing*0.75 + n*0.65 + uHeat - 0.75, 0.0, 1.0);
        vec3 col = mix(c0, c1, smoothstep(0.0, 0.55, heat));
        col = mix(col, c2, smoothstep(0.6, 1.0, heat));
        float a = uAlpha * smoothstep(0.0, 0.35, facing + n*0.25);
        gl_FragColor = vec4(col*a, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

/** soft dark smoke ball. Normal blending. */
export const smokeMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uAlpha: { value: 0.6 }, uColor: { value: new THREE.Color(0.05, 0.04, 0.05) } },
    vertexShader: /* glsl */ `
      ${NOISE}
      uniform float uTime; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){
        float n = snoise(normal*1.6 + vec3(0.0,-uTime*0.6,0.0));
        vec3 p = position + normal*n*0.22;
        vec4 mv = modelViewMatrix*vec4(p,1.0);
        vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vP = normal*2.0;
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform float uTime; uniform float uAlpha; uniform vec3 uColor;
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){
        float facing = max(dot(normalize(vN), normalize(vV)), 0.0);
        float n = snoise(vP + vec3(0.0,-uTime*0.8,uTime*0.3))*0.5+0.5;
        float a = uAlpha * smoothstep(0.05, 0.7, facing) * (0.55 + n*0.6);
        gl_FragColor = vec4(uColor*(0.7+n*0.6), a);
      }`,
    transparent: true,
    depthWrite: false,
  });

/** rim glow shell. Additive. */
export const fresnelMaterial = (color: THREE.Color, power = 2.5) =>
  new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color }, uPower: { value: power }, uIntensity: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uPower; uniform float uIntensity; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower); gl_FragColor = vec4(uColor*f*uIntensity, 1.0); }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

/** HDR additive flat colour (rings, beams, runes). */
export const glowMaterial = (color: THREE.Color, side: THREE.Side = THREE.DoubleSide) =>
  new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side, toneMapped: false });

/** a radial-gradient canvas texture (sprites, glows) */
export const radialTexture = (stops: [number, string][], size = 256) => {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [o, col] of stops) grad.addColorStop(o, col);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};
