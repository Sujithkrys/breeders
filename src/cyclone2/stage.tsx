// Cyclone Arnab v2: the stage every 3D shot is painted on. The scene renders over warm paper (a backdrop that is a
// function of view direction, so it stays put while the camera moves), then a watercolour pass repaints the frame:
// a slow boil on twos, pigment spread, darker pigment pooled where tones change, broken ink on hard edges, wash
// blooms, paper grain and granulation, darks lifted to blue-violet (never black).
import { useFrame, useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import * as THREE from "three";

export const VW = 1080, VH = 1920;
export type V3 = [number, number, number];
export type CamCfg = { pos: V3; target: V3; fov: number; up?: V3 };

export const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*noise(p); p = p*2.03 + 1.7; a *= .5; } return v; }`;

// The illustrated look (clear like a technical illustration): the scene is rendered once for colour and once as
// normals + depth; ink lines are drawn wherever depth jumps or the surface turns sharply, at a constant width, then a
// faint paper grain. Things on layer 1 (sky, vapour, rain, soft shadows) get no outline.
const INKPASS = {
  uniforms: { tDiffuse: { value: null }, tN: { value: null }, tD: { value: null }, uRes: { value: new THREE.Vector2(VW, VH) }, uNear: { value: 0.05 }, uFar: { value: 2000 }, uW: { value: 1 }, uInk: { value: 1 }, uTime: { value: 0 }, uFadeN: { value: 1e5 }, uFadeF: { value: 2e5 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tN; uniform sampler2D tD; uniform vec2 uRes; uniform float uNear; uniform float uFar; uniform float uW; uniform float uInk; uniform float uTime; uniform float uFadeN; uniform float uFadeF; varying vec2 vUv;
${NOISE}
float lin(vec2 uv){ float z = texture2D(tD, uv).r * 2.0 - 1.0; return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }
vec3 nrm(vec2 uv){ return texture2D(tN, uv).rgb * 2.0 - 1.0; }
float edgeAt(vec2 uv, vec2 o){
  float d0 = lin(uv); vec3 n0 = nrm(uv);
  float e = 0.0;
  vec2 offs[4]; offs[0] = vec2(o.x, 0.0); offs[1] = vec2(-o.x, 0.0); offs[2] = vec2(0.0, o.y); offs[3] = vec2(0.0, -o.y);
  for (int i = 0; i < 4; i++){
    vec2 q = uv + offs[i];
    float d = lin(q); vec3 n = nrm(q);
    float dz = abs(d - d0) / min(d, d0);
    e = max(e, smoothstep(0.012, 0.03, dz));
    float hasN = step(0.01, length(texture2D(tN, q).rgb)) * step(0.01, length(texture2D(tN, uv).rgb));
    e = max(e, smoothstep(0.82, 0.6, dot(n, n0)) * hasN);
    e = max(e, abs(step(0.01, length(texture2D(tN, q).rgb)) - step(0.01, length(texture2D(tN, uv).rgb))));
  }
  return e;
}
void main(){
  vec2 px = 1.0 / uRes;
  vec3 c = texture2D(tDiffuse, vUv).rgb;
  vec2 o = px * uW;
  float e = edgeAt(vUv, o) * 0.7 + edgeAt(vUv, o * 0.5) * 0.3;
  e *= 1.0 - 0.85 * smoothstep(uFadeN, uFadeF, lin(vUv));   // far things: lighter ink, so a distant city reads as haze
  vec3 inkC = vec3(0.10, 0.11, 0.18);
  c = mix(c, inkC, clamp(e, 0.0, 1.0) * 0.9 * uInk);
  float g = noise(vUv * uRes * 0.5) * 0.5 + noise(vUv * uRes * 0.13) * 0.5;
  c *= 0.975 + 0.04 * g;
  gl_FragColor = vec4(c, 1.0);
}`,
};

export const Post: React.FC<{ strength: number; ink: number; fade?: [number, number]; normalMat?: THREE.Material }> = ({ ink, fade, normalMat }) => {
  const { gl, scene, camera, size } = useThree();
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const { composer, pass, rt, nmat } = useMemo(() => {
    const c = new EffectComposer(gl);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new OutputPass());
    const p = new ShaderPass(INKPASS);
    c.addPass(p);
    const r = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    r.depthTexture = new THREE.DepthTexture(4, 4);
    return { composer: c, pass: p, rt: r, nmat: new THREE.MeshNormalMaterial({ side: THREE.DoubleSide }) };
  }, [gl, scene, camera]);
  useEffect(() => {
    const pr = gl.getPixelRatio();
    composer.setPixelRatio(pr); composer.setSize(size.width, size.height); rt.setSize(size.width * pr, size.height * pr);
  }, [composer, gl, size, rt]);
  useFrame(() => {
    const pr = gl.getPixelRatio(), cam = camera as THREE.PerspectiveCamera;
    const W = Math.round(size.width * pr), H = Math.round(size.height * pr);
    if (rt.width !== W || rt.height !== H) { rt.setSize(W, H); composer.setPixelRatio(pr); composer.setSize(size.width, size.height); }
    // normals + depth of outlined things only (layer 0)
    const bg = scene.background, mask = cam.layers.mask;
    scene.overrideMaterial = normalMat ?? nmat; scene.background = null; cam.layers.set(0);
    gl.setRenderTarget(rt); gl.setClearColor(0x000000, 0); gl.clear(); gl.render(scene, cam);
    gl.setRenderTarget(null); scene.overrideMaterial = null; scene.background = bg; cam.layers.mask = mask;
    const u = pass.uniforms;
    u.tN.value = rt.texture; u.tD.value = rt.depthTexture; u.uNear.value = cam.near; u.uFar.value = cam.far;
    u.uRes.value.set(size.width * pr, size.height * pr); u.uW.value = 1.6 * (size.width * pr) / 1080; u.uInk.value = ink; u.uTime.value = frame / fps; u.uFadeN.value = fade?.[0] ?? 1e5; u.uFadeF.value = fade?.[1] ?? 2e5;
    composer.render();
  }, 1);
  return null;
};

const GL: React.FC<{ exposure: number }> = ({ exposure }) => {
  const { gl } = useThree();
  useMemo(() => { gl.toneMapping = THREE.NoToneMapping; gl.toneMappingExposure = exposure; gl.localClippingEnabled = true; }, [gl, exposure]);
  return null;
};
export const Cam: React.FC<CamCfg> = ({ pos, target, fov, up = [0, 1, 0] }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.fov = fov; c.near = 0.5; c.far = 400; c.up.set(...up); c.layers.enableAll();
  c.position.set(...pos); c.lookAt(...target); c.updateProjectionMatrix();
  return null;
};
export const Stage: React.FC<{ children: React.ReactNode; paint?: number; ink?: number; exposure?: number }> = ({ children, paint = 1, ink = 1, exposure = 1 }) => (
  <ThreeCanvas width={VW} height={VH} gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
    <GL exposure={exposure} />
    {children}
    {paint > 0 ? <Post strength={paint} ink={ink} /> : null}
  </ThreeCanvas>
);

// world point → screen pixels, for DOM labels pinned to 3D
export function project(cam: CamCfg, p: V3): [number, number, boolean] {
  const c = new THREE.PerspectiveCamera(cam.fov, VW / VH, 0.5, 400);
  c.up.set(...(cam.up ?? [0, 1, 0])); c.position.set(...cam.pos); c.lookAt(...cam.target); c.updateMatrixWorld(); c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x + 1) / 2 * VW, (1 - v.y) / 2 * VH, v.z < 1];
}

// warm paper with soft painted washes, as a dome around the camera (depends only on direction, so it never slides)
const paperFS = `uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; varying vec3 vP;
${NOISE}
void main(){
  vec3 d = normalize(vP);
  vec2 q = vec2(atan(d.z, d.x) * 1.6, d.y * 3.2);
  float w1 = fbm(q * 1.3 + 4.0), w2 = fbm(q * 2.6 + 11.0), w3 = fbm(q * 5.0 + 2.0);
  float y = d.y + (w1 - 0.5) * 0.18;                                     // a painted, uneven horizon
  vec3 col = mix(uB, uA, smoothstep(-0.02, 0.62, y));                    // sky: horizon glow up to the zenith colour
  col = mix(col, uC, smoothstep(0.0, -0.5, y));                         // below the horizon: deep water colour
  col *= 0.96 + 0.06 * w2;
  gl_FragColor = vec4(col, 1.0);
}`;
export const Paper: React.FC<{ a?: string; b?: string; c?: string }> = ({ a = "#2E6FC0", b = "#F4B183", c = "#1C4E7A" }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: paperFS,
    side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uC: { value: new THREE.Color() } } }), []);
  mat.uniforms.uA.value.set(a); mat.uniforms.uB.value.set(b); mat.uniforms.uC.value.set(c);
  const { camera } = useThree();
  return <mesh ref={L1} material={mat} position={camera.position.clone()} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[380, 48, 32]} /></mesh>;
};
// put an object on layer 1 only: drawn, but never outlined
export const L1 = (o: THREE.Object3D | null) => { if (o) o.layers.set(1); };
export const mixHex = (x: string, y: string, k: number) => "#" + new THREE.Color(x).lerp(new THREE.Color(y), Math.max(0, Math.min(1, k))).getHexString();

// a painted material for solid 3D things: soft-banded light from one sun, shadows shifted cool, lights shifted warm,
// pigment pooled at the silhouette, and a little granulation in world space so it sticks to the object
const pmVS = `varying vec3 vN; varying vec3 vW; varying vec2 vUv;
#include <clipping_planes_pars_vertex>
void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
  #include <clipping_planes_vertex>
}`;
const pmFS = `uniform vec3 uCol; uniform vec3 uSun; uniform float uOpacity; uniform float uEmit; varying vec3 vN; varying vec3 vW; varying vec2 vUv;
#include <clipping_planes_pars_fragment>
void main(){
  #include <clipping_planes_fragment>
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  float d = dot(n, normalize(uSun));
  // three flat tones (toon): shade, mid, light, with a thin soft step so edges stay clean
  float t1 = smoothstep(-0.12, -0.06, d), t2 = smoothstep(0.42, 0.48, d);
  vec3 shade = uCol * vec3(0.62, 0.66, 0.9) * 0.78, mid = uCol, lite = min(uCol * vec3(1.12, 1.08, 1.0) + 0.06, vec3(1.0));
  vec3 col = mix(mix(shade, mid, t1), lite, t2);
  col = mix(col, uCol * 1.15 + 0.05, uEmit);
  gl_FragColor = vec4(col, uOpacity);
  #include <colorspace_fragment>
}`;
export const SUN: V3 = [-0.55, 0.75, 0.42];
export function paintMat(col: string, o: { opacity?: number; emit?: number; sun?: V3; side?: THREE.Side; clip?: THREE.Plane[] } = {}) {
  const m = new THREE.ShaderMaterial({ vertexShader: pmVS, fragmentShader: pmFS, transparent: (o.opacity ?? 1) < 1, side: o.side ?? THREE.FrontSide, clipping: !!o.clip,
    uniforms: { uCol: { value: new THREE.Color(col) }, uSun: { value: new THREE.Vector3(...(o.sun ?? SUN)).normalize() }, uOpacity: { value: o.opacity ?? 1 }, uEmit: { value: o.emit ?? 0 } } });
  if (o.clip) m.clippingPlanes = o.clip;
  return m;
}

// ---------- time helpers ----------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
export const ramp = (s: number, a: number, b: number) => sm((s - a) / (b - a));
export const outE = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const rampOut = (s: number, a: number, b: number) => outE((s - a) / (b - a));
// keyed values: [[time, v0, v1, ...], ...] eased between keys (ease-in-out), held outside
export function keyed(keys: number[][], s: number): number[] {
  if (s <= keys[0][0]) return keys[0].slice(1);
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, b] = [keys[i], keys[i + 1]];
    if (s <= b[0]) { const k = sm((s - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k); }
  }
  return keys[keys.length - 1].slice(1);
}
export const rnd = (seed: number) => { let x = seed; return () => ((x = (x * 16807) % 2147483647) / 2147483647); };
