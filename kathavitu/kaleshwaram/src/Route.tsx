// The whole climb on the real land: Copernicus GLO-30 elevation (Copernicus DEM, ESA) under Sentinel-2 cloudless 2016
// imagery (EOX, CC BY 4.0, contains modified Copernicus Sentinel data 2016), lon 78.3-80.9, lat 17.6-19.0. Horizontal
// scale 1 unit = 10 m; heights are stretched EX times (the real rise, 100 m to 618 m over ~220 km, is too gentle to see
// otherwise). The reservoirs built after 2016 (Mallanna Sagar, Kondapochamma Sagar) are added at their real places and
// levels, each ringed by its embankment; the route the water takes is drawn as a line that fills as `u` goes 0 -> 1.
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { KalA, KalLight, RealWater, sunDir } from "./env";

export const EX = 6, S = 0.1;
const LON0 = 78.3, LON1 = 80.9, LAT0 = 17.6, LAT1 = 19.0, LONC = 79.3, LATC = 18.3;
const MX = 105690 * S, MZ = 110574 * S, BASE = 87;
export type RouteA = { tex: THREE.Texture; dem: Float32Array; rows: number; cols: number };
export const rp = (lat: number, lon: number, asl: number): [number, number, number] => [(lon - LONC) * MX, (asl - BASE) * EX * S, -(lat - LATC) * MZ];
export const PLACES = {
  medigadda: [18.7038, 80.0892, 100], annaram: [18.7644, 79.8235, 119], sundilla: [18.7357, 79.611, 130], yellampalli: [18.8458, 79.3681, 148],
  midmanair: [18.3928, 78.9611, 318], mallanna: [17.9636, 78.7384, 557], kondapochamma: [17.7429, 78.6869, 618],
} as const;
type K = keyof typeof PLACES;
export const at = (k: K, dy = 0): [number, number, number] => { const [la, lo, h] = PLACES[k]; return rp(la, lo, h + dy); };

export function useRoute() {
  const [a, setA] = useState<RouteA | null>(null);
  const [h] = useState(() => delayRender("kaleshwaram route", { timeoutInMilliseconds: 180000 }));
  useEffect(() => {
    Promise.all([
      new THREE.TextureLoader().loadAsync(staticFile("kaleshwaram/geo/route_s2.jpg")),
      fetch(staticFile("kaleshwaram/geo/box_dem.f32")).then((r) => r.arrayBuffer()),
      fetch(staticFile("kaleshwaram/geo/box_dem.json")).then((r) => r.json()),
    ]).then(([tex, buf, info]) => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16; setA({ tex, dem: new Float32Array(buf), rows: info.rows, cols: info.cols }); });
  }, []);
  useEffect(() => { if (a) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); }, [a, h]);
  return a;
}
const groundAt = (a: RouteA, lat: number, lon: number) => {
  const r = Math.round(((LAT1 - lat) / (LAT1 - LAT0)) * (a.rows - 1)), c = Math.round(((lon - LON0) / (LON1 - LON0)) * (a.cols - 1));
  return a.dem[Math.max(0, Math.min(a.rows - 1, r)) * a.cols + Math.max(0, Math.min(a.cols - 1, c))];
};

// a reservoir of the project: water at its full level inside an embankment ring (radii in km, east-west and north-south)
const Reservoir: React.FC<{ a: RouteA; ka: KalA; k: K; rx: number; rz: number; t: number; sun: THREE.Vector3; rot?: number }> = ({ ka, k, rx, rz, t, sun, rot = 0 }) => {
  const [la, lo, lvl] = PLACES[k], c = rp(la, lo, lvl);
  const bund = useMemo(() => {
    const shape = new THREE.Shape(), hole = new THREE.Path(), N = 72, w = 0.09;
    for (let i = 0; i <= N; i++) { const q = (i / N) * Math.PI * 2, wob = 1 + 0.08 * Math.sin(q * 3 + 1) + 0.05 * Math.sin(q * 5); const x = Math.cos(q) * rx * 100 * wob, z = Math.sin(q) * rz * 100 * wob; i ? shape.lineTo(x * (1 + w), z * (1 + w)) : shape.moveTo(x * (1 + w), z * (1 + w)); i ? hole.lineTo(x, z) : hole.moveTo(x, z); }
    shape.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(shape, { depth: 60 * S * EX * 0.5, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.computeVertexNormals();
    const water = new THREE.ShapeGeometry(new THREE.Shape(hole.getPoints(N))); water.rotateX(-Math.PI / 2);
    return { g, water };
  }, [rx, rz]);
  const bundM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#B9AE98", roughness: 0.95 }), []);
  const waterM = useMemo(() => { const n = ka.normals.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(30, 30); n.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ color: "#2D5F70", roughness: 0.08, normalMap: n, normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: 1.1 }); }, [ka]);
  waterM.normalMap!.offset.set(t * 0.01, t * 0.006); void sun;
  return (
    <group position={[c[0], c[1], c[2]]} rotation={[0, rot, 0]}>
      <mesh geometry={bund.g} material={bundM} position={[0, 8, 0]} castShadow receiveShadow />
      <mesh geometry={bund.water} material={waterM} position={[0, 0.5, 0]} receiveShadow />
    </group>
  );
};

export const Route: React.FC<{ a: RouteA; ka: KalA; cam: number[]; t: number; u?: number; az?: number; ruler?: number }> = ({ a, ka, cam, t, u = 0, az = 1.0, ruler = 0 }) => {
  const sun = sunDir(ka, az, 0.5);
  const land = useMemo(() => {
    const step = 2, rows = Math.floor((a.rows - 1) / step) + 1, cols = Math.floor((a.cols - 1) / step) + 1;
    const W = (LON1 - LON0) * MX, D = (LAT1 - LAT0) * MZ;
    const g = new THREE.PlaneGeometry(W, D, cols - 1, rows - 1); g.rotateX(-Math.PI / 2); g.translate(((LON0 + LON1) / 2 - LONC) * MX, 0, -((LAT0 + LAT1) / 2 - LATC) * MZ);
    const p = g.attributes.position;
    // a soft 5x5 average first, so lone rocky hills do not turn into spikes once the height is stretched
    const v5 = (r0: number, c0: number) => { let sum = 0, n = 0; for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const rr = Math.min(a.rows - 1, Math.max(0, r0 + dr)), cc = Math.min(a.cols - 1, Math.max(0, c0 + dc)); sum += Math.max(a.dem[rr * a.cols + cc], 60); n++; } return sum / n; };
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) p.setY(r * cols + c, (v5(r * step, c * step) - BASE) * EX * S);
    g.computeVertexNormals();
    return g;
  }, [a]);
  const landM = useMemo(() => new THREE.MeshStandardMaterial({ map: a.tex, roughness: 0.96, color: "#F4EFE6" }), [a]);
  // the water's way: barrages up the Godavari, then south-west over the plateau to the top reservoir
  const path = useMemo(() => {
    const ks: K[] = ["medigadda", "annaram", "sundilla", "yellampalli", "midmanair", "mallanna", "kondapochamma"];
    const pts: THREE.Vector3[] = [];
    ks.forEach((k, i) => {
      if (i === 0) return;
      const [la0, lo0] = PLACES[ks[i - 1]], [la1, lo1] = PLACES[k];
      for (let j = i === 1 ? 0 : 1; j <= 24; j++) { const f = j / 24, la = la0 + (la1 - la0) * f, lo = lo0 + (lo1 - lo0) * f; const q = rp(la, lo, Math.max(groundAt(a, la, lo), 60)); pts.push(new THREE.Vector3(q[0], q[1] + 30, q[2])); }
    });
    return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.2);
  }, [a]);
  const tube = useMemo(() => new THREE.TubeGeometry(path, 600, 55, 8, false), [path]);
  const lineM = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, uniforms: { uU: { value: 0 }, uT: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform float uU, uT; varying vec2 vUv; void main(){ if (vUv.x > uU) discard; float pulse = 0.75 + 0.25 * sin((vUv.x * 60.0 - uT * 3.0)); gl_FragColor = vec4(vec3(0.45, 0.85, 1.0) * pulse * 1.4, 0.95); }",
  }), []);
  lineM.uniforms.uU.value = u; lineM.uniforms.uT.value = t;
  // the height ruler: two thin level planes' edges are too busy - a single upright bar from the river level to 618 m
  const r0 = at("medigadda"), r1 = at("kondapochamma");
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={30000} sun={2.6} exposure={0.9} minEl={0.6} />
      <mesh geometry={land} material={landM} receiveShadow />
      {/* the Godavari pools held by the three barrages (real 2016 imagery shows the river bed; the pools are drawn at their levels) */}
      <Reservoir a={a} ka={ka} k="mallanna" rx={4.6} rz={4.0} t={t} sun={sun} rot={0.3} />
      <Reservoir a={a} ka={ka} k="kondapochamma" rx={2.6} rz={2.9} t={t} sun={sun} rot={-0.2} />
      {u > 0 ? <mesh geometry={tube} material={lineM} renderOrder={5} /> : null}
      {ruler > 0 ? <>
        <mesh position={[r1[0] - 600, (r0[1] + r1[1]) / 2 * ruler, r1[2] + 400]}><boxGeometry args={[40, Math.max(1, (r1[1] - r0[1]) * ruler), 40]} /><meshBasicMaterial color="#FFFFFF" toneMapped={false} /></mesh>
      </> : null}
      <RealWater a={ka} y={-30 * EX * S} z0={-120000} z1={120000} t={t} sun={sun} color="#3A5E66" distortion={0.5} size={0.05} speed={0.2} />
    </>
  );
};
