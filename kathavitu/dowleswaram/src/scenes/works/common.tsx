// Shared pieces for the "works" frames (timber railway, closing the last gap): tri-planar materials from any photo
// set, rough stones and dressed blocks as instanced meshes, labourers (with head baskets), country boats, palms.
// Everything placed from seeded random numbers, so frames render the same every time.
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rnd } from "../../../../steel/src/kit";
import { Model } from "../../../../steel/src/models";
import { DT, TexName, triMat } from "../../kit";

export type P3 = [number, number, number];

// tri-planar material from any [colour, normal, roughness] texture set (kit's triMat only takes the kit's own sets)
export function triFrom(set: THREE.Texture[], key: string, scale = 2, tint = "#FFFFFF", normal = 1, extra: THREE.MeshStandardMaterialParameters = {}) {
  return triMat({ [key]: set } as unknown as DT, key as TexName, scale, tint, normal, extra);
}

// an irregular rough stone: an icosahedron pushed about by smooth noise of its own position (so faces never crack),
// one face flattened (a split face), flat-shaded facets
export function rockGeo(seed = 1, detail = 1) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new THREE.Vector3();
  const a = seed * 1.7, b = seed * 2.3;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + 0.22 * Math.sin(v.x * 3.1 + a) * Math.sin(v.y * 2.7 + b) + 0.14 * Math.sin(v.z * 4.3 + a * 2) + 0.08 * Math.sin((v.x + v.y) * 6.1 + b);
    v.multiplyScalar(k); if (v.y > 0.55) v.y = 0.55 + (v.y - 0.55) * 0.15;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// a smoother, more irregular quarried stone: a finer icosahedron with shared vertices (smooth shading; the rock
// normal map gives the grain), several octaves of positional noise and two split faces cut flat
export function rockGeoSmooth(seed = 1, detail = 2) {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("normal"); g.deleteAttribute("uv"); g = mergeVertices(g);
  const p = g.attributes.position, v = new THREE.Vector3(), a = seed * 1.7, b = seed * 2.3;
  const cuts = [new THREE.Vector3(Math.sin(a), 0.6, Math.cos(a)).normalize(), new THREE.Vector3(-Math.cos(b), -0.3, Math.sin(b)).normalize()];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + 0.2 * Math.sin(v.x * 2.3 + a) * Math.sin(v.y * 2.1 + b) + 0.1 * Math.sin(v.z * 4.7 + a * 2) * Math.cos(v.x * 3.9) + 0.05 * Math.sin((v.x + v.y - v.z) * 9.1 + b);
    v.multiplyScalar(k);
    cuts.forEach((n, j) => { const d = v.dot(n), lim = 0.62 + 0.1 * j; if (d > lim) v.addScaledVector(n, -(d - lim) * 0.9); });
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// many rough stones: [x, y, z, size]; each gets its own seeded turn and squash
export const Rocks: React.FC<{ pts: number[][]; m: THREE.Material; seed?: number; geo?: THREE.BufferGeometry; flat?: number }> = ({ pts, m, seed = 1, geo, flat = 0.7 }) => {
  const mesh = useMemo(() => {
    const g = geo ?? rockGeo(seed % 5 + 1), R = rnd(seed * 7 + 3), o = new THREE.Object3D(), im = new THREE.InstancedMesh(g, m, pts.length);
    pts.forEach(([x, y, z, s], i) => {
      o.position.set(x, y, z); o.rotation.set((R() - 0.5) * 0.9, R() * 6.3, (R() - 0.5) * 0.9);
      o.scale.set(s * (0.8 + R() * 0.5), s * flat * (0.7 + R() * 0.5), s * (0.8 + R() * 0.5)); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    });
    im.castShadow = im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
    return im;
  }, [pts, m, seed, geo, flat]);
  return <primitive object={mesh} />;
};

// a pile of rough stones on the ground: centre, radius, height (a cone of stones, densest at the bottom)
export function pilePts(c: P3, r: number, h: number, n: number, seed: number, s0 = 0.18, s1 = 0.34, long = 1) {
  const R = rnd(seed), out: number[][] = [];
  for (let i = 0; i < n; i++) {
    const t = Math.pow(R(), 0.55), a = R() * Math.PI * 2, rr = r * t, s = s0 + R() * (s1 - s0);
    out.push([c[0] + Math.cos(a) * rr, c[1] + h * (1 - t) * (0.85 + R() * 0.2) + s * 0.25, c[2] + Math.sin(a) * rr * long, s]);
  }
  return out;
}

// dressed (cut) blocks: [x, y, z, w, h, d, ry] (y = bottom of the block)
const blockGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.035);
export const Blocks: React.FC<{ b: number[][]; m: THREE.Material }> = ({ b, m }) => {
  const mesh = useMemo(() => {
    const o = new THREE.Object3D(), im = new THREE.InstancedMesh(blockGeo, m, b.length);
    b.forEach(([x, y, z, w, h, d, ry], i) => { o.position.set(x, y + h / 2, z); o.rotation.set(0, ry ?? 0, 0); o.scale.set(w, h, d); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = im.receiveShadow = true; im.computeBoundingSphere();
    return im;
  }, [b, m]);
  return <primitive object={mesh} />;
};
// a neat stack of dressed blocks: rows x cols x layers, block size w x h x d, small gaps, slight seeded jitter
export function stackBlocks(c: P3, rows: number, cols: number, layers: number, w: number, h: number, d: number, seed: number, ry = 0) {
  const R = rnd(seed), out: number[][] = [], cs = Math.cos(ry), sn = Math.sin(ry);
  for (let l = 0; l < layers; l++) for (let i = 0; i < rows; i++) for (let j = 0; j < cols - (l % 2 && cols > 1 ? 0 : 0); j++) {
    if (l === layers - 1 && R() < 0.3) continue;
    const lx = (j - (cols - 1) / 2) * (w + 0.05) + (R() - 0.5) * 0.05, lz = (i - (rows - 1) / 2) * (d + 0.05) + (R() - 0.5) * 0.05;
    out.push([c[0] + lx * cs + lz * sn, c[1] + l * (h + 0.01), c[2] - lx * sn + lz * cs, w * (0.94 + R() * 0.1), h * (0.95 + R() * 0.08), d * (0.94 + R() * 0.1), ry + (R() - 0.5) * 0.06]);
  }
  return out;
}

// ---------- people ----------
// 1840s labourers: the turbaned, dhoti-clad farmer model (until period worker models arrive), with a few cloth tints
const TINTS = ["#FFFFFF", "#E9DCCB", "#D6C2AA", "#F2E6DA", "#C9B39A"];
export const PERSON = "kaleshwaram/models/farmer1";
export const Lab: React.FC<{ p: P3; ry?: number; tint?: number; load?: "basket" | "stone" | null; mats?: WorkMats; h?: number }> = ({ p, ry = 0, tint = 0, load = null, mats, h = 1.66 }) => (
  <>
    <Model name={PERSON} force h={h} p={p} ry={ry} tint={TINTS[tint % TINTS.length]} />
    {load && mats ? <HeadBasket p={[p[0], p[1] + h * 1.02, p[2]]} m={mats} stone={load === "stone"} /> : null}
  </>
);

// period labourers (Meshy, kathavitu/dowleswaram/public/models; all face +Z): walking with a head-load basket, digging with a
// mamoty, squatting to dress a block, leaning to push. h = the model's own height in its pose (bounding box).
export type WorkerKind = "basket" | "dig" | "chisel" | "push";
const WK_H: Record<WorkerKind, number> = { basket: 1.86, dig: 1.42, chisel: 1.12, push: 1.36 };
const WK_TINT = ["#FFFFFF", "#EDE2D6", "#DCCBB8", "#F6EEE6", "#D2BFA8"];
export const Worker: React.FC<{ k: WorkerKind; p: P3; ry?: number; tint?: number; s?: number }> = ({ k, p, ry = 0, tint = 0, s = 1 }) =>
  <Model name={`dowleswaram/models/worker_${k}`} force h={WK_H[k] * s} p={p} ry={ry} tint={WK_TINT[Math.abs(tint) % WK_TINT.length]} />;

// a shallow woven basket (bamboo) with stones in it; on a head, on the ground, or flying
export type WorkMats = { basket: THREE.Material; rock: THREE.Material };
const basketGeo = (() => { const g = new THREE.CylinderGeometry(0.3, 0.17, 0.17, 18, 1, true); g.translate(0, 0.085, 0); return g; })();
const basketBase = new THREE.CircleGeometry(0.17, 18).rotateX(-Math.PI / 2);
const basketRim = new THREE.TorusGeometry(0.3, 0.018, 6, 24).rotateX(Math.PI / 2).translate(0, 0.17, 0);
export const HeadBasket: React.FC<{ p: P3; m: WorkMats; stone?: boolean; tilt?: [number, number] }> = ({ p, m, stone = true, tilt = [0, 0] }) => {
  const pts = useMemo(() => pilePts([0, 0.06, 0], 0.22, 0.14, 9, Math.round(p[0] * 13 + p[2] * 7) + 50, 0.06, 0.1), [p[0], p[2]]);
  return (
    <group position={p} rotation={[tilt[0], 0, tilt[1]]}>
      <mesh geometry={basketGeo} material={m.basket} castShadow receiveShadow />
      <mesh geometry={basketBase} material={m.basket} position={[0, 0.005, 0]} />
      <mesh geometry={basketRim} material={m.basket} castShadow />
      {stone ? <Rocks pts={pts} m={m.rock} seed={3} /> : null}
    </group>
  );
};

// a basketry texture: woven strips, drawn once
let weaveTx: THREE.Texture | null = null;
export function weaveTexture() {
  if (weaveTx) return weaveTx;
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = "#8C6A3E"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) {
    const on = ((x + y) / 16) % 2 === 0; g.fillStyle = on ? "#C9A46A" : "#B38D55";
    if (on) g.fillRect(x + 1, y + 3, 14, 10); else g.fillRect(x + 3, y + 1, 10, 14);
  }
  weaveTx = new THREE.CanvasTexture(c); weaveTx.wrapS = weaveTx.wrapT = THREE.RepeatWrapping; weaveTx.repeat.set(6, 1); weaveTx.colorSpace = THREE.SRGBColorSpace;
  return weaveTx;
}

// a round pole (timber, rope) from a to b
export const Pole: React.FC<{ a: P3; b: P3; r: number; m: THREE.Material; r2?: number }> = ({ a, b, r, m, r2 }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} material={m} castShadow receiveShadow><cylinderGeometry args={[r2 ?? r, r, len, 8]} /></mesh>;
};

// ---------- palms (toddy / palmyra) and round trees for the skyline ----------
export const Palm: React.FC<{ p: P3; h: number; trunk: THREE.Material; leaf: THREE.Material; seed?: number; lean?: number }> = ({ p, h, trunk, leaf, seed = 1, lean = 0.04 }) => {
  const R = useMemo(() => rnd(seed), [seed]);
  const fronds = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ a: (i / 16) * Math.PI * 2 + R() * 0.3, e: -0.7 + R() * 1.4, l: 1.6 + R() * 0.8 })), [R]);
  return (
    <group position={p} rotation={[lean, 0, lean * 0.6]}>
      <mesh position={[0, h / 2, 0]} material={trunk} castShadow><cylinderGeometry args={[0.2, 0.3, h, 8]} /></mesh>
      {fronds.map((f, i) => (
        <group key={i} position={[0, h, 0]} rotation={[0, f.a, 0]}>
          <mesh material={leaf} rotation={[0, 0, f.e + Math.PI / 2]} scale={[1, 1, 0.22]} position={[Math.cos(f.e) * f.l * 0.5, Math.sin(f.e) * f.l * 0.5, 0]} castShadow>
            <coneGeometry args={[f.l * 0.45, f.l, 7, 1]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
export const RoundTree: React.FC<{ p: P3; h: number; trunk: THREE.Material; leaf: THREE.Material; seed?: number }> = ({ p, h, trunk, leaf, seed = 1 }) => {
  const blobs = useMemo(() => { const R = rnd(seed); return Array.from({ length: 9 }, () => [(R() - 0.5) * h * 0.55, h * (0.62 + R() * 0.3), (R() - 0.5) * h * 0.55, h * (0.2 + R() * 0.12)]); }, [seed, h]);
  return (
    <group position={p}>
      <mesh position={[0, h * 0.3, 0]} material={trunk} castShadow><cylinderGeometry args={[h * 0.03, h * 0.05, h * 0.6, 7]} /></mesh>
      {blobs.map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} material={leaf} castShadow scale={[r, r * 0.8, r]}><icosahedronGeometry args={[1, 1]} /></mesh>)}
    </group>
  );
};
