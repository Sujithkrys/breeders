// The real forearm bones (Meshy, from a ChatGPT reference): radius + ulna in one textured mesh. At load the mesh is split
// into its two bones (connected pieces), the radius is told apart (it is the one wider at the wrist end), and the radius
// is broken near the wrist along a jagged line (triangles sorted to either side) - two pieces that can move apart.
// Model space after load: the bones stand along y, elbow end at +y, wrist end at -y, centred; lengths in model units.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export type RealBones = {
  radA: THREE.BufferGeometry; radB: THREE.BufferGeometry; ulna: THREE.BufferGeometry; radius: THREE.BufferGeometry;
  cap: THREE.BufferGeometry; map: THREE.Texture | null; len: number; yTop: number; yBot: number; yBreak: number; rBreak: number; cBreak: THREE.Vector3; axis: THREE.Vector3;
};
let cache: Promise<RealBones> | null = null;
const jagF = (a: number) => Math.sin(a * 3 + 0.4) + 0.5 * Math.sin(a * 7 + 1.7) + 0.25 * Math.sin(a * 13);

const build = async (): Promise<RealBones> => {
  const g = await new GLTFLoader().loadAsync(staticFile("steel/models/fx_bones.glb"));
  let mesh: THREE.Mesh | null = null; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && !mesh) mesh = o as THREE.Mesh; });
  const m = mesh! as THREE.Mesh, src = (m.geometry as THREE.BufferGeometry).clone(); src.applyMatrix4(m.matrixWorld);
  const map = ((m.material as THREE.MeshStandardMaterial).map ?? null);
  const pos = src.attributes.position, uv = src.attributes.uv, idx = src.index!;
  const n = pos.count, P = new Float32Array(n * 3), U = uv ? new Float32Array(n * 2) : null;
  for (let i = 0; i < n; i++) { P[i * 3] = pos.getX(i); P[i * 3 + 1] = pos.getY(i); P[i * 3 + 2] = pos.getZ(i); if (U) { U[i * 2] = uv.getX(i); U[i * 2 + 1] = uv.getY(i); } }
  // weld by position, then union-find over triangles -> connected pieces
  const key = (i: number) => `${Math.round(P[i * 3] * 2000)},${Math.round(P[i * 3 + 1] * 2000)},${Math.round(P[i * 3 + 2] * 2000)}`;
  const weld = new Int32Array(n), seen = new Map<string, number>();
  for (let i = 0; i < n; i++) { const k = key(i); if (!seen.has(k)) seen.set(k, i); weld[i] = seen.get(k)!; }
  const par = new Int32Array(n).map((_, i) => i), find = (a: number): number => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const I: number[] = []; for (let t = 0; t < idx.count; t++) I.push(idx.getX(t));
  for (let t = 0; t < I.length; t += 3) { const a = find(weld[I[t]]), b = find(weld[I[t + 1]]), c = find(weld[I[t + 2]]); par[b] = a; par[find(c)] = a; }
  const groups = new Map<number, number[]>(); for (let t = 0; t < I.length; t += 3) { const r = find(weld[I[t]]); if (!groups.has(r)) groups.set(r, []); groups.get(r)!.push(I[t], I[t + 1], I[t + 2]); }
  let parts = [...groups.values()].sort((a, b) => b.length - a.length).slice(0, 2);
  if (parts.length < 2 || parts[1].length < parts[0].length * 0.15) {
    // fused into one mesh: split by position - in each height slice find the widest empty gap across the side-by-side axis
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) { x0 = Math.min(x0, P[i * 3]); x1 = Math.max(x1, P[i * 3]); y0 = Math.min(y0, P[i * 3 + 1]); y1 = Math.max(y1, P[i * 3 + 1]); z0 = Math.min(z0, P[i * 3 + 2]); z1 = Math.max(z1, P[i * 3 + 2]); }
    const ax = x1 - x0 >= z1 - z0 ? 0 : 2, NB = 48, div: (number | null)[] = Array(NB).fill(null), lo = ax ? z0 : x0, span = ax ? z1 - z0 : x1 - x0;
    const bins: number[][] = Array.from({ length: NB }, () => []);
    for (let i = 0; i < n; i++) { const b = Math.min(NB - 1, Math.floor(((P[i * 3 + 1] - y0) / (y1 - y0)) * NB)); bins[b].push(P[i * 3 + ax]); }
    bins.forEach((v, b) => { v.sort((p, q) => p - q); let best = 0, at: number | null = null; for (let k = 1; k < v.length; k++) { const gap = v[k] - v[k - 1]; if (gap > best && v[k - 1] > lo + span * 0.15 && v[k] < lo + span * 0.85) { best = gap; at = (v[k] + v[k - 1]) / 2; } } if (best > span * 0.04) div[b] = at; });
    for (let b = 0; b < NB; b++) if (div[b] === null) { let pi = b - 1, ni = b + 1; while (pi >= 0 && div[pi] === null) pi--; while (ni < NB && div[ni] === null) ni++; div[b] = pi < 0 ? div[ni] ?? lo + span / 2 : ni >= NB ? div[pi] : div[pi]! + ((div[ni]! - div[pi]!) * (b - pi)) / (ni - pi); }
    const L: number[] = [], Rr: number[] = [];
    for (let t = 0; t < I.length; t += 3) { let c = 0, cy = 0; for (let k = 0; k < 3; k++) { c += P[I[t + k] * 3 + ax]; cy += P[I[t + k] * 3 + 1]; } c /= 3; cy /= 3; const b = Math.min(NB - 1, Math.max(0, Math.floor(((cy - y0) / (y1 - y0)) * NB))); (c < div[b]! ? L : Rr).push(I[t], I[t + 1], I[t + 2]); }
    parts = [L, Rr];
  }
  // centre + measure
  const bb = new THREE.Box3().setFromBufferAttribute(new THREE.BufferAttribute(P, 3)), c0 = bb.getCenter(new THREE.Vector3());
  for (let i = 0; i < n; i++) { P[i * 3] -= c0.x; P[i * 3 + 1] -= c0.y; P[i * 3 + 2] -= c0.z; }
  const yTop = bb.max.y - c0.y, yBot = bb.min.y - c0.y, len = yTop - yBot;
  const make = (tri: number[]) => { const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.BufferAttribute(P, 3)); if (U) gg.setAttribute("uv", new THREE.BufferAttribute(U, 2)); gg.setIndex(tri); gg.computeVertexNormals(); return gg; };
  // the radius is the piece that is wider near the wrist (low y)
  const wristWidth = (tri: number[]) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const i of tri) { const y = P[i * 3 + 1]; if (y < yBot + len * 0.08) { x0 = Math.min(x0, P[i * 3]); x1 = Math.max(x1, P[i * 3]); z0 = Math.min(z0, P[i * 3 + 2]); z1 = Math.max(z1, P[i * 3 + 2]); } } return (x1 - x0) * (z1 - z0); };
  const [rad, ul] = wristWidth(parts[0]) > wristWidth(parts[1]) ? [parts[0], parts[1]] : [parts[1], parts[0]];
  // the break: about a fifth of the way up from the wrist; its centre and size from the radius cross-section there
  const yBreak = yBot + len * 0.2; const cB = new THREE.Vector3(); let cn = 0, rr = 0;
  for (const i of rad) { const y = P[i * 3 + 1]; if (Math.abs(y - yBreak) < len * 0.01) { cB.x += P[i * 3]; cB.z += P[i * 3 + 2]; cn++; } }
  cB.multiplyScalar(1 / Math.max(1, cn)); cB.y = yBreak;
  for (const i of rad) { const y = P[i * 3 + 1]; if (Math.abs(y - yBreak) < len * 0.01) rr = Math.max(rr, Math.hypot(P[i * 3] - cB.x, P[i * 3 + 2] - cB.z)); }
  // the radius's own direction through the break (elbow-ward): from the centre of a slice below it to one above it
  const cent = (ya: number, yb: number) => { const c = new THREE.Vector3(); let k = 0; for (const i of rad) { const y = P[i * 3 + 1]; if (y > ya && y < yb) { c.x += P[i * 3]; c.y += y; c.z += P[i * 3 + 2]; k++; } } return c.multiplyScalar(1 / Math.max(1, k)); };
  const axis = cent(yBreak + len * 0.06, yBreak + len * 0.22).sub(cent(yBreak - len * 0.12, yBreak - len * 0.03)).normalize();
  // sort the radius triangles to either side of a jagged line round the bone
  const A: number[] = [], B: number[] = [];
  for (let t = 0; t < rad.length; t += 3) {
    let cx = 0, cy = 0, cz = 0; for (let k = 0; k < 3; k++) { const i = rad[t + k]; cx += P[i * 3]; cy += P[i * 3 + 1]; cz += P[i * 3 + 2]; }
    cx /= 3; cy /= 3; cz /= 3; const a = Math.atan2(cz - cB.z, cx - cB.x);
    (cy > yBreak + rr * 0.32 * jagF(a) ? A : B).push(rad[t], rad[t + 1], rad[t + 2]);
  }
  // the broken face (model space): a ragged disc of spongy bone that follows the same jagged line
  const cap = new THREE.BufferGeometry(), cp: number[] = [], ci: number[] = [], SEG = 64, RING = 6;
  cp.push(cB.x, yBreak + rr * 0.32 * 0, cB.z);
  for (let k = 1; k <= RING; k++) for (let j = 0; j < SEG; j++) { const a = (j / SEG) * Math.PI * 2, f = k / RING, rad2 = rr * 0.97 * f; cp.push(cB.x + Math.cos(a) * rad2, yBreak + rr * 0.32 * jagF(a) * Math.min(1, f * 1.15), cB.z + Math.sin(a) * rad2); }
  for (let j = 0; j < SEG; j++) ci.push(0, 1 + j, 1 + ((j + 1) % SEG));
  for (let k = 1; k < RING; k++) for (let j = 0; j < SEG; j++) { const a = 1 + (k - 1) * SEG + j, b = 1 + (k - 1) * SEG + ((j + 1) % SEG), c = a + SEG, d = b + SEG; ci.push(a, c, b, b, c, d); }
  cap.setAttribute("position", new THREE.Float32BufferAttribute(cp, 3)); cap.setIndex(ci); cap.computeVertexNormals();
  return { radA: make(A), radB: make(B), ulna: make(ul), radius: make(rad), cap, map, len, yTop, yBot, yBreak, rBreak: rr, cBreak: cB, axis };
};

export function useRealBones(): RealBones | null {
  const [h] = useState(() => delayRender("real bones", { timeoutInMilliseconds: 120000 }));
  const [b, setB] = useState<RealBones | null>(null);
  useEffect(() => { (cache ??= build()).then((x) => { setB(x); continueRender(h); }); }, [h]);
  return b;
}

// ---------- the real bones inside a forearm (forearm bone's own space: elbow at the origin, the wrist at `len`) ----------
// crack: 0 = in line (set / healed), 1 = the wrist piece of the radius pushed back and tilted (broken)
export const RealForearm: React.FC<{ RB: RealBones; len: THREE.Vector3; crack: number; mat: THREE.Material; cap: THREE.Material; healed?: boolean; reg?: (m: THREE.Mesh | null) => void; plate?: number; steel?: THREE.Material }> = ({ RB, len, crack, mat, cap, healed, reg, plate = 0, steel }) => {
  const L = len.length(), s = L / RB.len, q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), len.clone().normalize()), [len]);
  const cB = RB.cBreak, w = RB.rBreak;
  // model space: elbow +y, wrist -y -> turn end for end (x pi) so the wrist runs along +y, elbow end at the origin
  return <group quaternion={q}><group scale={s} rotation={[Math.PI, 0, 0]} position={[0, 0, 0]}><group position={[0, -RB.yTop, 0]}>
    <mesh ref={reg} geometry={RB.ulna} material={mat} />
    {healed ? <mesh ref={reg} geometry={RB.radius} material={mat} /> : <>
      <mesh ref={reg} geometry={RB.radA} material={mat} />
      <group position={[cB.x, cB.y, cB.z]}><group position={[w * 0.9 * crack, -w * 0.5 * crack, w * 0.7 * crack]} rotation={[0.35 * crack, 0, -0.18 * crack]}><group position={[-cB.x, -cB.y, -cB.z]}>
        <mesh ref={reg} geometry={RB.radB} material={mat} /><mesh ref={reg} geometry={RB.cap} material={cap} />
      </group></group></group>
    </>}
    {plate > 0.01 && steel ? <PlateScrews RB={RB} k={plate} steel={steel} /> : null}
  </group></group></group>;
};
const PlateScrews: React.FC<{ RB: RealBones; k: number; steel: THREE.Material }> = ({ RB, k, steel }) => {
  const a = RB.axis, side = useMemo(() => new THREE.Vector3(1, 0, 0).sub(a.clone().multiplyScalar(a.x)).normalize(), [a]);
  const q = useMemo(() => { const m = new THREE.Matrix4().makeBasis(side, a, new THREE.Vector3().crossVectors(side, a)); return new THREE.Quaternion().setFromRotationMatrix(m); }, [a, side]);
  const w = RB.rBreak, L = RB.len * 0.3, off = w * 1.08 + w * 2.5 * (1 - Math.min(1, k * 1.6));
  return <group position={RB.cBreak.clone().addScaledVector(side, off)} quaternion={q}>
    <mesh material={steel}><boxGeometry args={[w * 0.18, L, w * 0.9]} /></mesh>
    {[-0.4, -0.25, -0.1, 0.1, 0.25, 0.4].map((f, i) => { const kk = Math.max(0, Math.min(1, k * 3 - 1.2 - i * 0.12)); return <group key={f} position={[-w * 0.2 * kk + w * 0.5 * (1 - kk), f * L, 0]} rotation={[0, kk * 12 + i, Math.PI / 2]}>
      <mesh material={steel} position={[0, w * 0.12, 0]}><cylinderGeometry args={[w * 0.17, w * 0.17, w * 0.1, 14]} /></mesh>
      <mesh material={steel} position={[0, -w * 0.9, 0]}><cylinderGeometry args={[w * 0.07, w * 0.05, w * 1.9, 8]} /></mesh></group>; })}
  </group>;
};

// ---------- the X-ray picture made from the real bones (rendered into a texture every frame) ----------
export const xrayBoneMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
  vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); float k = 0.05 + 0.42 * pow(f, 2.2); gl_FragColor = vec4(vec3(0.86, 0.92, 1.0) * k, 1.0); }`,
});
