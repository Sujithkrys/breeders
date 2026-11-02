// Toon building blocks for the place dioramas: cached materials, boxes and cylinders, palms, houses, flats, lamps,
// boats, trees, people, wind-driven rain, toon water with rolling crests, and splash bursts. All functions of t.
import React, { useMemo } from "react";
import * as THREE from "three";
import { L1, NOISE, paintMat, rnd, V3 } from "./stage";

const CACHE = new Map<string, THREE.ShaderMaterial>();
export const tm = (c: string, emit = 0) => { const k = `${c}|${emit}`; let m = CACHE.get(k); if (!m) { m = paintMat(c, { emit }); CACHE.set(k, m); } return m; };

export const Box: React.FC<{ p: V3; s: V3; c: string; r?: V3; emit?: number }> = ({ p, s, c, r = [0, 0, 0], emit = 0 }) => (
  <mesh position={p} rotation={r} material={tm(c, emit)}><boxGeometry args={s} /></mesh>
);
export const Cyl: React.FC<{ p: V3; r0: number; r1?: number; h: number; c: string; rot?: V3; seg?: number; emit?: number }> = ({ p, r0, r1, h, c, rot = [0, 0, 0], seg = 20, emit = 0 }) => (
  <mesh position={p} rotation={rot} material={tm(c, emit)}><cylinderGeometry args={[r1 ?? r0, r0, h, seg]} /></mesh>
);
export const Ball: React.FC<{ p: V3; r: number; c: string; s?: V3; emit?: number }> = ({ p, r, c, s = [1, 1, 1], emit = 0 }) => (
  <mesh position={p} scale={s} material={tm(c, emit)}><icosahedronGeometry args={[r, 3]} /></mesh>
);

// a coconut palm: a curved trunk bending away from the wind, a crown of fronds that flutter
export const Palm: React.FC<{ p: V3; h?: number; t: number; wind?: number; seed?: number; dir?: number }> = ({ p, h = 2.4, t, wind = 1, seed = 1, dir = 0 }) => {
  const gust = wind * (0.75 + 0.25 * Math.sin(t * 1.7 + seed * 2.1) + 0.12 * Math.sin(t * 5.3 + seed));
  const segs = 7, pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) { const u = i / segs; pts.push(new THREE.Vector3(-Math.pow(u, 2) * (0.25 + 0.55 * gust) * h * 0.35, u * h, Math.sin(seed * 3) * u * u * 0.15)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 14, 0.07, 8, false), [curve.points.map((v) => v.x.toFixed(3)).join()]);
  const top = pts[segs];
  return (
    <group position={p} rotation={[0, dir, 0]}>
      <mesh geometry={tube} material={tm("#8A6A4C")} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + seed, lee = Math.cos(a) > 0 ? 1 : 0.4;                  // fronds on the lee side stream out
        const flap = Math.sin(t * 9 + i * 1.3 + seed) * 0.12 * gust;
        return (
          <group key={i} position={top} rotation={[0, a, 0]}>
            <group rotation={[0, 0, -0.35 - 0.5 * gust * lee * 0.6 + flap]}>
              <mesh position={[0.55, 0, 0]} rotation={[0, 0, -0.25]} material={tm(i % 2 ? "#3E9A4E" : "#2F8443")} scale={[1, 0.22, 0.38]}><coneGeometry args={[0.32, 1.25, 4]} /></mesh>
            </group>
          </group>
        );
      })}
      <Ball p={[top.x + 0.05, top.y - 0.08, top.z]} r={0.09} c="#6B4A2E" />
      <Ball p={[top.x - 0.06, top.y - 0.1, top.z + 0.06]} r={0.08} c="#7A8A3A" />
    </group>
  );
};

// a block of flats with rows of windows (some lit), a parapet and rooftop water tanks
export const Flats: React.FC<{ p: V3; w: number; d: number; h: number; c: string; seed?: number; lit?: number }> = ({ p, w, d, h, c, seed = 1, lit = 0.35 }) => {
  const r = rnd(seed * 97 + 3), floors = Math.max(2, Math.floor(h / 0.42)), cols = Math.max(2, Math.floor(w / 0.38));
  const wins: React.ReactNode[] = [];
  for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
    const on = r() < lit, x = -w / 2 + (k + 0.5) * (w / cols), y = 0.28 + f * (h - 0.3) / floors;
    wins.push(<Box key={`f${f}${k}`} p={[x, y, d / 2 + 0.01]} s={[0.16, 0.2, 0.02]} c={on ? "#FFD27A" : "#2E3D63"} emit={on ? 0.8 : 0} />);
    if (k === 0 || r() < 0.5) wins.push(<Box key={`s${f}${k}`} p={[w / 2 + 0.01, y, -d / 2 + (k + 0.5) * (d / cols)]} s={[0.02, 0.2, 0.16]} c={r() < lit ? "#FFD27A" : "#2E3D63"} />);
  }
  return (
    <group position={p}>
      <Box p={[0, h / 2, 0]} s={[w, h, d]} c={c} />
      <Box p={[0, h + 0.04, 0]} s={[w + 0.06, 0.08, d + 0.06]} c="#E9E4DA" />
      {wins}
      <Cyl p={[-w * 0.2, h + 0.2, -d * 0.15]} r0={0.11} h={0.24} c="#2A2D36" />
      {w > 1 ? <Cyl p={[w * 0.22, h + 0.2, d * 0.1]} r0={0.11} h={0.24} c="#2A2D36" /> : null}
    </group>
  );
};

// a tiled-roof village house: walls, a two-slope roof, a door and windows
export const House: React.FC<{ p: V3; ry?: number; w?: number; d?: number; wall?: string; roof?: string }> = ({ p, ry = 0, w = 1.1, d = 0.9, wall = "#F1E3C6", roof = "#C2532F" }) => {
  const roofGeo = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.12, 0); sh.lineTo(d / 2 + 0.12, 0); sh.lineTo(0, 0.48); sh.lineTo(-d / 2 - 0.12, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: w + 0.16, bevelEnabled: false }); g.translate(0, 0, -(w + 0.16) / 2); g.rotateY(Math.PI / 2); return g;
  }, [w, d]);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Box p={[0, 0.3, 0]} s={[w, 0.6, d]} c={wall} />
      <mesh geometry={roofGeo} position={[0, 0.6, 0]} material={tm(roof)} />
      <Box p={[0.15, 0.22, d / 2 + 0.01]} s={[0.22, 0.42, 0.02]} c="#6E4630" />
      <Box p={[-0.28, 0.36, d / 2 + 0.01]} s={[0.2, 0.16, 0.02]} c="#2E3D63" />
      <Box p={[0, 0.03, d / 2 + 0.14]} s={[w * 0.9, 0.06, 0.26]} c="#BFB4A0" />
    </group>
  );
};

export const Lamp: React.FC<{ p: V3; on?: number; side?: number }> = ({ p, on = 1, side = 1 }) => (
  <group position={p}>
    <Cyl p={[0, 0.8, 0]} r0={0.035} r1={0.025} h={1.6} c="#4A5263" />
    <Box p={[0.16 * side, 1.58, 0]} s={[0.34, 0.03, 0.03]} c="#4A5263" />
    <Box p={[0.3 * side, 1.54, 0]} s={[0.16, 0.06, 0.08]} c="#FFE2A0" emit={on} />
  </group>
);

// a simple person (pictogram, rounded)
export const Person: React.FC<{ p: V3; c?: string; ry?: number; s?: number }> = ({ p, c = "#2F5FF5", ry = 0, s = 1 }) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <mesh position={[0, 0.32, 0]} material={tm(c)}><capsuleGeometry args={[0.1, 0.26, 4, 12]} /></mesh>
    <Ball p={[0, 0.62, 0]} r={0.085} c="#C98B62" />
  </group>
);

// a fishing boat: a hull extruded from a side profile, a cabin, a mast with a flag
export const Boat: React.FC<{ p: V3; ry?: number; hull?: string; stripe?: string; t: number; seed?: number; s?: number }> = ({ p, ry = 0, hull = "#2F6FD6", stripe = "#F2C230", t, seed = 1, s = 1 }) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-1, 0.42); sh.lineTo(-0.85, 0.05); sh.quadraticCurveTo(-0.6, -0.12, 0.2, -0.12); sh.quadraticCurveTo(0.85, -0.1, 1.15, 0.5); sh.lineTo(-1, 0.42);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.56, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -0.28); return g;
  }, []);
  const bob = Math.sin(t * 2.1 + seed * 2) * 0.04, roll = Math.sin(t * 1.6 + seed) * 0.08;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[roll, ry, Math.sin(t * 1.3 + seed) * 0.04]} scale={s}>
      <mesh geometry={geo} material={tm(hull)} />
      <Box p={[0.05, 0.36, 0]} s={[2.0, 0.07, 0.58]} c={stripe} />
      <Box p={[-0.45, 0.62, 0]} s={[0.5, 0.42, 0.42]} c="#F4F1EA" />
      <Box p={[-0.45, 0.86, 0]} s={[0.58, 0.05, 0.5]} c={hull} />
      <Box p={[-0.2, 0.66, 0.215]} s={[0.12, 0.12, 0.01]} c="#2E3D63" />
      <Cyl p={[0.45, 0.95, 0]} r0={0.025} h={1.1} c="#6B4A2E" />
    </group>
  );
};

// a rounded tree whose crown sways in the wind
export const Tree: React.FC<{ p: V3; t: number; s?: number; wind?: number; seed?: number }> = ({ p, t, s = 1, wind = 1, seed = 1 }) => {
  const lean = (0.12 + 0.1 * Math.sin(t * 2.3 + seed)) * wind;
  return (
    <group position={p} scale={s}>
      <Cyl p={[0, 0.6, 0]} r0={0.12} r1={0.08} h={1.2} c="#7A5638" />
      <group position={[0, 1.1, 0]} rotation={[0, 0, -lean]}>
        {[[0, 0.5, 0, 0.62], [-0.45, 0.25, 0.1, 0.45], [0.45, 0.3, -0.1, 0.48], [0.1, 0.85, 0.15, 0.45], [-0.2, 0.55, -0.35, 0.42]].map(([x, y, z, r], i) =>
          <Ball key={i} p={[x, y, z]} r={r} c={i % 2 ? "#3F9B55" : "#2F8648"} />)}
      </group>
    </group>
  );
};

// wind-driven rain: dashes falling through a box (drawn, never outlined)
export const RainField: React.FC<{ t: number; amt: number; c: V3; size: V3; wind?: number; n?: number }> = ({ t, amt, c, size, wind = 0.5, n = 2600 }) => {
  const { geo, mat } = useMemo(() => {
    const r = rnd(5151), seed = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) seed.set([r(), r(), r(), r()], i * 4);
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0, 1, 0]), 3));
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4)); g.instanceCount = n;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 aSeed; uniform float uTime; uniform vec3 uC; uniform vec3 uS; uniform float uWind; uniform float uAmt; varying float vA;
        void main(){ float f = fract(aSeed.z + uTime * (0.9 + aSeed.w * 0.5));
          float y = uS.y * (1.0 - f) + position.y * 0.28;
          vec3 p = uC + vec3((aSeed.x - 0.5) * uS.x - (position.y * 0.28 + uS.y * (1.0 - f)) * uWind, y, (aSeed.y - 0.5) * uS.z);
          vA = step(aSeed.w, uAmt) * smoothstep(0.0, 0.08, f) * smoothstep(1.0, 0.9, f);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(0.82, 0.9, 1.0, vA * 0.7); }`,
      uniforms: { uTime: { value: 0 }, uC: { value: new THREE.Vector3() }, uS: { value: new THREE.Vector3() }, uWind: { value: 0.5 }, uAmt: { value: 1 } } });
    return { geo: g, mat: m };
  }, [n]);
  mat.uniforms.uTime.value = t; mat.uniforms.uC.value.set(...c); mat.uniforms.uS.value.set(...size); mat.uniforms.uWind.value = wind; mat.uniforms.uAmt.value = amt;
  if (amt <= 0) return null;
  return <lineSegments ref={L1} geometry={geo} material={mat} frustumCulled={false} />;
};

// toon water: a flat-shaded surface with crests rolling toward the shore (−x), foam on the crests and at the shore
const wVS = `uniform float uTime; uniform float uAmp; uniform float uShore; varying vec3 vW; varying float vH;
float crest(vec3 w, float t){ float ph = w.x * 2.1 + t * 2.4 + sin(w.z * 0.9) * 0.6; return pow(0.5 + 0.5 * sin(ph), 4.0); }
void main(){ vec4 w = modelMatrix * vec4(position, 1.0);
  float h = crest(w.xyz, uTime) * uAmp * smoothstep(uShore - 0.2, uShore + 0.8, w.x) + sin(w.z * 2.0 + uTime * 1.3) * 0.02;
  w.y += h; vH = h; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const wFS = `uniform float uTime; uniform float uAmp; uniform float uShore; uniform vec3 uA; uniform vec3 uB; varying vec3 vW; varying float vH;
${NOISE}
void main(){
  float k = vH / max(uAmp, 0.01);
  vec3 col = mix(uA, uB, step(0.35, k));
  float foam = step(0.86, k) * step(0.55, noise(vW.xz * vec2(3.0, 6.0) + uTime));
  float shore = smoothstep(uShore + 0.5, uShore, vW.x) * step(0.4, noise(vW.xz * 5.0 + vec2(uTime * 2.0, 0.0)));
  col = mix(col, vec3(0.95, 0.98, 1.0), clamp(foam + shore, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
export const ToonSea: React.FC<{ t: number; x0: number; x1: number; z0: number; z1: number; level: number; amp?: number; shore?: number; a?: string; b?: string; floor?: number }> = ({ t, x0, x1, z0, z1, level, amp = 0.25, shore, a = "#1C8FB0", b = "#2FB2C6", floor = -1.6 }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: wVS, fragmentShader: wFS, uniforms: { uTime: { value: 0 }, uAmp: { value: 0.25 }, uShore: { value: 0 }, uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(b) } } }), [a, b]);
  mat.uniforms.uTime.value = t; mat.uniforms.uAmp.value = amp; mat.uniforms.uShore.value = shore ?? x0;
  const w = x1 - x0, d = z1 - z0, depth = level - floor;
  return (
    <group>
      <mesh material={mat} position={[(x0 + x1) / 2, level, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, d, Math.ceil(w * 14), Math.ceil(d * 6)]} /></mesh>
      <Box p={[(x0 + x1) / 2, floor + depth / 2, z1 - 0.005]} s={[w, depth, 0.01]} c="#176F96" />
      <Box p={[x1 - 0.005, floor + depth / 2, (z0 + z1) / 2]} s={[0.01, depth, d]} c="#14628A" />
    </group>
  );
};

// a burst of white spray: puffs thrown up and falling back, one burst every `period` seconds
export const Splash: React.FC<{ t: number; at: V3; along: number; period?: number; k?: number; n?: number; up?: number; push?: number }> = ({ t, at, along, period = 1.6, k = 1, n = 180, up = 2.4, push = -1.2 }) => {
  const { mesh, seeds } = useMemo(() => {
    const r = rnd(808), sd = Array.from({ length: n }, () => [r(), r(), r(), r()]);
    const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), tm("#F4F8FF"), n); im.frustumCulled = false; im.layers.set(1);   // soft spray: no outline
    return { mesh: im, seeds: sd };
  }, [n]);
  const o = new THREE.Object3D();
  seeds.forEach(([a, b, c, d], i) => {
    const ph = (t / period + b) % 1, tau = ph * 1.1;
    const vy = up * (0.6 + 0.6 * c), vx = push * (0.4 + 0.8 * d);
    const x = at[0] + vx * tau, y = at[1] + vy * tau - 4.9 * tau * tau * 0.55, z = at[2] + (a - 0.5) * along;
    const sc = k * 0.17 * (0.5 + c) * Math.sin(Math.PI * Math.min(1, ph * 1.15)) * (y > at[1] - 0.3 ? 1 : 0);
    o.position.set(x, y, z); o.scale.setScalar(Math.max(0, sc)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return k > 0 ? <primitive object={mesh} /> : null;
};

// a diorama base: a slab of ground with a soil side
export const Slab: React.FC<{ x0: number; x1: number; z0: number; z1: number; top: string; y?: number; depth?: number; side?: string }> = ({ x0, x1, z0, z1, top, y = 0, depth = 1.6, side = "#8C6446" }) => (
  <group>
    <Box p={[(x0 + x1) / 2, y - 0.04, (z0 + z1) / 2]} s={[x1 - x0, 0.08, z1 - z0]} c={top} />
    <Box p={[(x0 + x1) / 2, y - 0.08 - (depth - 0.08) / 2, (z0 + z1) / 2]} s={[x1 - x0, depth - 0.08, z1 - z0]} c={side} />
  </group>
);
