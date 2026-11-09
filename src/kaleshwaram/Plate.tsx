// A photo plate brought to life: the still is laid on a sheet that is pushed towards the camera by its depth map (so a
// drifting camera gets real parallax), water runs along a painted motion map, calm water ripples and glints, mist
// rises where water lands, and a few birds cross the sky. Everything is a function of the shot clock t.
import { useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";

export const PW = 1080;                       // the plate is 1080 units wide, centred on the origin
export type PlateA = { name: string; img: THREE.Texture; depth: THREE.Texture; flow: THREE.Texture; w: number; h: number; ph: number };

export function usePlate(name: string | null) {
  const [a, setA] = useState<PlateA | null>(null);
  const [h] = useState(() => delayRender("plate", { timeoutInMilliseconds: 240000 }));
  useEffect(() => {
    if (!name) { continueRender(h); return; }
    if (a && a.name === name) return;
    const hh = delayRender("plate " + name, { timeoutInMilliseconds: 240000 });
    const L = new THREE.TextureLoader(), f = (s: string) => L.loadAsync(staticFile(`kaleshwaram/plates/${name}${s}`));
    Promise.all([f(".jpg"), f("_depth.png"), f("_flow.png")]).then(([img, depth, flow]) => {
      for (const tx of [img, depth, flow]) { tx.colorSpace = THREE.NoColorSpace; tx.minFilter = THREE.LinearFilter; tx.magFilter = THREE.LinearFilter; tx.generateMipmaps = false; tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping; }
      const w = (img.image as HTMLImageElement).width, hgt = (img.image as HTMLImageElement).height;
      setA({ name, img, depth, flow, w, h: hgt, ph: (PW * hgt) / w });
      continueRender(hh); continueRender(h);
    });
  }, [name]);
  return a && a.name === name ? a : null;
}

// plate pixels (in the size the picture was read at, "view") to a point in the plate world
export const pp = (a: { w: number; h: number; ph: number } | null, view: number, x: number, y: number, z = 0): [number, number, number] =>
  a ? [(x / view - 0.5) * PW, (0.5 - (y * (a.w / view)) / a.h) * a.ph, z] : [0, 0, 0];

const NOISE = `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }`;

export type Mist = { at: [number, number]; r?: number; n?: number; drift?: [number, number]; size?: number; k?: number };

export const PlateScene: React.FC<{ a: PlateA; t: number; amp?: number; view?: number; mist?: Mist[]; birds?: number; ripple?: number; period?: number; glint?: number }> = ({ a, t, amp = 220, view = 562, mist = [], birds = 5, ripple = 1, period = 1.15, glint = 1 }) => {
  const dpr = useThree((s) => s.viewport.dpr), sh = useThree((s) => s.size.height);
  const px = (dpr * sh) / 1920;
  const geo = useMemo(() => new THREE.PlaneGeometry(PW, a.ph, 216, Math.round((216 * a.h) / a.w)), [a]);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uImg: { value: a.img }, uDepth: { value: a.depth }, uFlow: { value: a.flow }, uAmp: { value: amp }, uT: { value: 0 }, uPeriod: { value: period }, uRipple: { value: ripple }, uGlint: { value: glint }, uSize: { value: new THREE.Vector2(a.w, a.h) } },
    vertexShader: `uniform sampler2D uDepth; uniform float uAmp; varying vec2 vUv; varying float vD;
      void main(){ vUv = uv; vD = texture2D(uDepth, uv).r; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(0., 0., vD * uAmp), 1.); }`,
    fragmentShader: `uniform sampler2D uImg, uFlow; uniform float uT, uPeriod, uRipple, uGlint; uniform vec2 uSize; varying vec2 vUv; varying float vD; ${NOISE}
      void main(){
        vec3 fl = texture2D(uFlow, vUv).rgb;
        vec2 push = (fl.rg - 0.5) * 2.0 * 32.0; push = vec2(push.x, -push.y) / uSize;      // image px (y down) to uv
        float mag = clamp(length(fl.rg - 0.5) * 4.0, 0., 1.), rip = fl.b * uRipple;
        // calm water: small travelling ripples, finer in the distance
        float near = clamp(vD, 0., 1.), fq = mix(520., 150., near), am = mix(0.5, 2.0, near);
        vec2 rp = vec2(sin(vUv.y * fq + uT * 2.3 + vnoise(vUv * 40.) * 6.0), cos(vUv.x * fq * 0.6 - uT * 1.7 + vnoise(vUv * 31. + 9.) * 6.0)) * am / uSize * rip * (1. - mag);
        // running water: two copies of the picture slide along the flow and cross-fade, so it never jumps
        float p1 = fract(uT / uPeriod), p2 = fract(uT / uPeriod + 0.5);
        vec3 c1 = texture2D(uImg, vUv + rp - push * (p1 - 0.5) * 2.0).rgb, c2 = texture2D(uImg, vUv + rp - push * (p2 - 0.5) * 2.0).rgb;
        vec3 col = mix(c2, c1, 1.0 - abs(2.0 * p1 - 1.0));
        // churn in the white water, and sun glints on the calm water
        vec2 q = vUv * uSize;
        float ch = vnoise(q * 0.22 - (fl.rg - 0.5) * uT * 420.0) * 0.6 + vnoise(q * 0.5 - (fl.rg - 0.5) * uT * 700.0) * 0.4;
        col *= 1.0 + (ch - 0.5) * 0.3 * mag;
        float g = pow(vnoise(q * vec2(0.7, 1.1) * mix(1.2, 0.45, near) + vec2(uT * 1.6, uT * 0.9)), 16.0) * smoothstep(0.35, 0.8, vnoise(q * 0.03 + uT * 0.15));
        float lum = dot(col, vec3(0.3, 0.6, 0.1));
        col += vec3(1.0, 0.96, 0.86) * g * 0.9 * rip * uGlint * (1. - mag) * smoothstep(0.25, 0.6, near) * smoothstep(0.75, 0.45, lum);
        gl_FragColor = vec4(col, 1.);
      }`,
  }), [a]);
  mat.uniforms.uT.value = t; mat.uniforms.uAmp.value = amp; mat.uniforms.uRipple.value = ripple; mat.uniforms.uPeriod.value = period; mat.uniforms.uGlint.value = glint;

  // mist: soft sprites born at each emitter, drifting and fading
  const mistGeo = useMemo(() => {
    const pos: number[] = [], seed: number[] = [], par: number[] = [];
    let s = 7; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (const m of mist) {
      const p = pp(a, view, m.at[0], m.at[1]);
      const dep = 0.62;                      // roughly where the white water sits in depth
      for (let i = 0; i < (m.n ?? 26); i++) { pos.push(p[0], p[1], dep * amp + 8); seed.push(R(), R(), R(), R()); par.push(((m.r ?? 30) * PW) / view, ((m.drift?.[0] ?? 40) * PW) / view, ((m.drift?.[1] ?? -34) * PW) / view, ((m.size ?? 60) * PW) / view * (m.k ?? 1)); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 4)); g.setAttribute("aPar", new THREE.Float32BufferAttribute(par, 4));
    return g;
  }, [a, mist.length]);
  const mistMat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: { uT: { value: 0 }, uPx: { value: 1 } },
    vertexShader: `attribute vec4 aSeed, aPar; uniform float uT, uPx; varying float vA;
      void main(){ float life = 2.6 + aSeed.x * 1.8, age = fract(uT / life + aSeed.y);
        vec3 p = position + vec3((aSeed.z - 0.5) * 2.0 * aPar.x + aPar.y * age, (aSeed.w - 0.5) * aPar.x * 0.6 - aPar.z * age, 0.);
        vA = sin(age * 3.14159) * (0.5 + 0.5 * aSeed.x);
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = aPar.w * (0.55 + age * 1.2) * uPx * (2450.0 / -mv.z); }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float k = smoothstep(1.0, 0.0, d); gl_FragColor = vec4(1.0, 0.985, 0.95, k * k * vA * 0.16); }`,
  }), []);
  mistMat.uniforms.uT.value = t; mistMat.uniforms.uPx.value = px;

  // birds: tiny dark flapping "v"s far away in the sky
  const birdGeo = useMemo(() => {
    const pos: number[] = [], seed: number[] = [];
    let s = 91; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < birds; i++) { pos.push(-500 + R() * 240 + i * 22, a.ph * (0.34 + R() * 0.09), 4); seed.push(R(), R(), 0.7 + R() * 0.6, R()); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 4));
    return g;
  }, [a, birds]);
  const birdMat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: { uT: { value: 0 }, uPx: { value: 1 } },
    vertexShader: `attribute vec4 aSeed; uniform float uT, uPx; varying float vF;
      void main(){ vec3 p = position + vec3(uT * (11.0 + aSeed.x * 6.0), sin(uT * 0.7 + aSeed.y * 6.0) * 5.0 + uT * 1.5, 0.);
        vF = sin(uT * (8.0 + aSeed.x * 3.0) + aSeed.w * 6.28);
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = 15.0 * aSeed.z * uPx * (2450.0 / -mv.z); }`,
    fragmentShader: `varying float vF; void main(){ vec2 p = (gl_PointCoord - 0.5) * 2.0; p.y = -p.y;
      float wing = abs(p.x) * (0.15 + 0.5 * vF) - 0.05; float d = abs(p.y - wing); float k = smoothstep(0.2, 0.06, d) * smoothstep(1.0, 0.8, abs(p.x));
      gl_FragColor = vec4(0.13, 0.13, 0.15, k * 0.75); }`,
  }), []);
  birdMat.uniforms.uT.value = t; birdMat.uniforms.uPx.value = px;

  return (
    <group>
      <mesh geometry={geo} material={mat} frustumCulled={false} />
      {birds ? <points geometry={birdGeo} material={birdMat} frustumCulled={false} renderOrder={5} /> : null}
      {mist.length ? <points geometry={mistGeo} material={mistMat} frustumCulled={false} renderOrder={6} /> : null}
    </group>
  );
};
