// The formation cloud, illustrated: ~1200 solid toon puffs. Each puff has two homes: a place in a small fair-weather
// cumulus (scattered over the warm sea) and a place in the finished storm (eyewall towers, two spiral rain bands, a
// centre that clears into the eye, a thin cap on top). The story moves them between the two:
// cover → cumulus pop up · conv → drawn in to the low · org → they flow into the storm's shape · rot → it turns
// anticlockwise (inner faster) · grow → towers rise · eye → the centre clears · heat → the towers glow warm ·
// cut → everything nearer than z = cut is sliced off; cut puffs show a flat section colour.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "./stage";

type Puff = { cum: [number, number, number]; cl: number; th: number; r: number; y: number; s: number; kind: number; seed: number };
const N_CLUSTERS = 70;

function build(): Puff[] {
  const r = rnd(911), out: Puff[] = [];
  // cumulus clusters scattered over the slab
  const clusters = Array.from({ length: N_CLUSTERS }, () => { const R = Math.sqrt(r()) * 6.8, a = r() * Math.PI * 2; return [Math.cos(a) * R, -Math.sin(a) * R, 0.55 + r() * 0.5] as const; });
  let ci = 0;
  const add = (th: number, R: number, y: number, s: number, kind: number) => {
    const c = clusters[ci % N_CLUSTERS], k = Math.floor(ci / N_CLUSTERS);
    const a = r() * Math.PI * 2, d = 0.15 + 0.35 * r() * (1 - Math.min(k, 6) / 9);
    out.push({ cum: [c[0] + Math.cos(a) * d * 1.4, 0.75 + Math.min(k, 8) * 0.13 * c[2] + r() * 0.15, c[1] + Math.sin(a) * d * 1.4], cl: ci % N_CLUSTERS, th, r: R, y, s, kind, seed: r() });
    ci++;
  };
  // eyewall: a tall ring of towers
  for (let i = 0; i < 300; i++) { const th = r() * Math.PI * 2, R = 1.25 + (r() - 0.5) * 0.55, h = r(); add(th, R, 0.8 + h * 3.3, 0.42 + 0.3 * r() - h * 0.08, 0); }
  // centre puffs: fill the middle until the eye clears
  for (let i = 0; i < 60; i++) { const th = r() * Math.PI * 2, R = Math.sqrt(r()) * 0.95; add(th, R, 0.9 + r() * 2.2, 0.4 + 0.25 * r(), 1); }
  // two spiral rain bands, wound anticlockwise inward
  for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 300; i++) {
    const u = r(), R = 1.9 + Math.pow(u, 0.8) * 5.4, th = arm * Math.PI - 2.3 * Math.log(R / 1.6) + (r() - 0.5) * 0.45;
    const top = 1.0 + 1.6 * Math.exp(-(R - 1.9) / 2.2);
    add(th, R + (r() - 0.5) * 0.5, 0.75 + r() * (top - 0.75), 0.36 + 0.3 * r() * (1.1 - u * 0.4), 2);
  }
  // a thin cap of cirrus right over the eyewall
  for (let i = 0; i < 110; i++) { const th = r() * Math.PI * 2, R = 1.5 + r() * 1.9; add(th, R, 4.05 + r() * 0.25, 0.5 + 0.3 * r(), 3); }
  return out;
}

const VS = `attribute vec4 aInfo; varying vec3 vN; varying vec3 vW; varying vec4 vInfo;
#include <clipping_planes_pars_vertex>
void main(){
  vInfo = aInfo;
  mat4 m = modelMatrix * instanceMatrix;
  vN = normalize(mat3(m) * normal);
  vec4 w = m * vec4(position, 1.0); vW = w.xyz;
  vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
  #include <clipping_planes_vertex>
}`;
const FS = `uniform vec3 uSun; uniform float uTime; uniform float uHeat; uniform float uFlash; varying vec3 vN; varying vec3 vW; varying vec4 vInfo;
#include <clipping_planes_pars_fragment>
void main(){
  #include <clipping_planes_fragment>
  if (!gl_FrontFacing){ gl_FragColor = vec4(vec3(0.80, 0.84, 0.95), 1.0);
    #include <colorspace_fragment>
    return; }                                                   // the section through a sliced puff
  vec3 n = normalize(vN);
  float d = dot(n, normalize(uSun));
  float t1 = smoothstep(-0.18, -0.1, d), t2 = smoothstep(0.38, 0.46, d);
  float hgt = clamp(vW.y / 4.2, 0.0, 1.0);
  vec3 lite = vec3(1.0, 0.985, 0.95), mid = mix(vec3(0.80, 0.86, 0.95), vec3(0.88, 0.89, 0.97), hgt), shade = mix(vec3(0.50, 0.60, 0.78), vec3(0.60, 0.58, 0.82), hgt);
  vec3 col = mix(mix(shade, mid, t1), lite, t2);
  // heat released inside the towers: the core puffs glow warm, in a slow pulse rising up the tower
  float heat = uHeat * vInfo.x * (0.7 + 0.3 * sin(uTime * 3.0 - vW.y * 1.6 + vInfo.y * 6.0));
  col = mix(col, mix(vec3(1.0, 0.45, 0.16), vec3(1.0, 0.72, 0.36), t2), clamp(heat * 1.3, 0.0, 0.92));
  col += vec3(0.6, 0.65, 0.9) * uFlash * vInfo.z;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export type PuffState = { t: number; cover: number; conv: number; org: number; rot: number; grow: number; eye: number; heat: number; flash: number; cut: number };
const sm = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

export const PuffCloud: React.FC<PuffState> = ({ t, cover, conv, org, rot, grow, eye, heat, flash, cut }) => {
  const puffs = useMemo(build, []);
  const { mesh, mat, info } = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 3);
    const info = new Float32Array(puffs.length * 4);
    const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, clipping: true,
      uniforms: { uSun: { value: new THREE.Vector3(-0.55, 0.75, 0.42) }, uTime: { value: 0 }, uHeat: { value: 0 }, uFlash: { value: 0 } } });
    m.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 9)];
    const im = new THREE.InstancedMesh(g, m, puffs.length);
    g.setAttribute("aInfo", new THREE.InstancedBufferAttribute(info, 4));
    im.frustumCulled = false;
    return { mesh: im, mat: m, info };
  }, [puffs]);
  mat.uniforms.uTime.value = t; mat.uniforms.uHeat.value = heat; mat.uniforms.uFlash.value = flash;
  mat.clippingPlanes![0].constant = cut;
  const o = new THREE.Object3D();
  const shown = cover * N_CLUSTERS;
  puffs.forEach((p, i) => {
    // cumulus home: drawn in and turned with the inflow
    const cx = p.cum[0], cz = p.cum[2], cr = Math.hypot(cx, cz), ca = Math.atan2(-cz, cx) + conv * 0.5 * (1 - cr / 9);
    const crr = cr * (1 - 0.42 * conv);
    const cum = new THREE.Vector3(Math.cos(ca) * crr, p.cum[1], -Math.sin(ca) * crr);
    const level = Math.floor(i / N_CLUSTERS);                                  // the n-th puff of its cluster
    const cumK = sm((shown - p.cl) * 0.8) * (level < 4 ? 0.72 : 0) * sm((cover * 9 - level * 0.9));
    // storm home: turned, raised, eye cleared
    const R = p.kind === 0 ? p.r + eye * 0.25 : p.r;
    const a = p.th + rot * 1.5 / (0.6 + R * 0.45);
    const y = 0.7 + (p.y - 0.7) * (p.kind === 3 ? 1 : 0.25 + 0.75 * grow);
    const st = new THREE.Vector3(Math.cos(a) * R, p.kind === 3 ? 0.7 + (p.y - 0.7) * grow : y, -Math.sin(a) * R);
    let stK = p.kind === 1 ? 1 - eye : p.kind === 3 ? sm((grow - 0.75) * 5) : 1;
    if (p.kind === 0 || p.kind === 1) stK *= sm((y - 0.7) / 0.4 + 1);
    // flow from one home to the other, each puff on its own beat
    const k = sm((org - p.seed * 0.35) / 0.65);
    const pos = cum.lerp(st, k);
    const sc = p.s * ((1 - k) * cumK * 0.95 + k * stK * 1.18);
    o.position.copy(pos); o.scale.set(sc, sc * (p.kind === 3 ? 0.42 : 0.92), sc); o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    const coreR = Math.hypot(pos.x, pos.z);
    info[i * 4] = Math.exp(-Math.pow((coreR - 1.3) / 1.0, 2)) * sm((pos.y - 0.8) / 1.2) * (p.kind === 3 ? 0.3 : 1);
    info[i * 4 + 1] = p.seed;
    info[i * 4 + 2] = Math.exp(-Math.pow((coreR - 1.3) / 0.6, 2)) * (1 - sm((pos.y - 1) / 3));
  });
  mesh.instanceMatrix.needsUpdate = true;
  (mesh.geometry.getAttribute("aInfo") as THREE.InstancedBufferAttribute).needsUpdate = true;
  if (cover <= 0 && org <= 0) return null;
  return <primitive object={mesh} />;
};

// rain under the eyewall and the bands: falling dashes (no outline)
export const RainShafts: React.FC<{ t: number; amt: number; rot: number; cut: number }> = ({ t, amt, rot, cut }) => {
  const { geo, mat } = useMemo(() => {
    const n = 1600, r = rnd(77), seed = new Float32Array(n * 4), pos = new Float32Array(n * 2 * 3), side = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const ring = r() < 0.45, R = ring ? 1.25 + (r() - 0.5) * 0.6 : 1.9 + Math.pow(r(), 0.8) * 5.2, arm = r() < 0.5 ? 0 : Math.PI;
      const th = ring ? r() * Math.PI * 2 : arm - 2.3 * Math.log(R / 1.6) + (r() - 0.5) * 0.4;
      seed.set([R, th, r(), r()], i * 4);
      side[i * 2] = 0; side[i * 2 + 1] = 1;
    }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0, 1, 0]), 3));
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4));
    g.instanceCount = n;
    void pos; void side;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 aSeed; uniform float uTime; uniform float uRot; uniform float uCut; varying float vA;
        void main(){ float R = aSeed.x, th = aSeed.y + uRot * 1.5 / (0.6 + R * 0.45);
          float f = fract(aSeed.z + uTime * (1.2 + aSeed.w * 0.6)); float y = 0.75 - f * 0.75 + position.y * 0.16;
          vec3 p = vec3(cos(th) * R + (aSeed.w - 0.5) * 0.3, y, -sin(th) * R + (aSeed.z - 0.5) * 0.3);
          vA = step(p.z, uCut) * smoothstep(0.0, 0.1, y);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform float uAmt; varying float vA; void main(){ gl_FragColor = vec4(0.55, 0.68, 0.95, vA * uAmt * 0.85); }`,
      uniforms: { uTime: { value: 0 }, uRot: { value: 0 }, uAmt: { value: 0 }, uCut: { value: 9 } } });
    return { geo: g, mat: m };
  }, []);
  mat.uniforms.uTime.value = t; mat.uniforms.uRot.value = rot; mat.uniforms.uAmt.value = amt; mat.uniforms.uCut.value = cut;
  if (amt <= 0) return null;
  return <lineSegments geometry={geo} material={mat} frustumCulled={false} ref={(o) => { if (o) o.layers.set(1); }} />;
};
