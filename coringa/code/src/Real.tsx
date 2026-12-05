// Coringa short — OUR STYLE (Vizag Steel / Kaleshwaram look): real Meshy library models (CC0), Poly Haven skies and
// ground (CC0), matt sky-only water, rigged villagers from Dowleswaram. Same three hook beats as the low-poly test:
// the port on a 1787 morning, the sea rushing in, the drowned town with a handful of survivors.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, getInputProps, Img, staticFile, useCurrentFrame } from "remotion";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import type { DowLook, SceneProps } from "../../dowleswaram/src/kit";
import { KalLight, RealWater, churnTexture, groundMat, useGround, type KalA } from "../../kaleshwaram/src/env";
import { Splash } from "../../kaleshwaram/src/water";
import { Model } from "../../steel/src/models";
import { Labourer, labourerTravel } from "../../dowleswaram/src/people";
import { Cap2 } from "./LowPoly";
import { SubTop } from "./Sub";
import { LCaps } from "./LongCap";
import { Caption, O } from "../../polavaram/src/Test";
import { triMat } from "../../dowleswaram/src/kit";

type V3 = [number, number, number];
const rnd = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// ---------- the storm sky (Poly Haven kloofendal_overcast_puresky, CC0) as a KalA ----------
let stormP: Promise<THREE.Texture> | null = null;
function useStorm(ka: KalA): KalA | null {
  const [sky, setSky] = useState<THREE.Texture | null>(null);
  const [h] = useState(() => delayRender("coringa storm sky", { timeoutInMilliseconds: 180000 }));
  useEffect(() => {
    if (!stormP) stormP = new HDRLoader().loadAsync(staticFile("kaleshwaram/tex/kloofendal_overcast_puresky_2k.hdr")).then((t) => { t.mapping = THREE.EquirectangularReflectionMapping; return t; });
    stormP.then((t) => { setSky(t); requestAnimationFrame(() => continueRender(h)); });
  }, [h]);
  return useMemo(() => (sky ? { sky, sunAz: 0.4, sunEl: 0.9, normals: ka.normals, warm: false } : null), [sky, ka]);
}

// ---------- the town: a lane from the river bank (z = -28) toward the camera, huts both sides, the godown arcade on the bank ----------
const BANK = -28;
type Hut = { p: V3; ry: number; m: string; h: number };
const HUTS: Hut[] = (() => {
  const r = rnd(17), out: Hut[] = [], models = ["cor_hut2", "cor_hut3"];
  for (let i = 0; i < 60 && out.length < 22; i++) {
    const side = i % 2 ? 1 : -1, x = side * (6 + r() * 20), z = BANK + 8 + r() * 40;
    if (out.some((h) => Math.hypot(h.p[0] - x, h.p[2] - z) < 8)) continue;
    if (x > 14 && z < BANK + 24) continue;   // keep the repair yard (ship on the mud) open
    out.push({ p: [x, 0, z], ry: (side > 0 ? -Math.PI / 2 : Math.PI / 2) + (r() - 0.5) * 0.5, m: models[i % 2], h: 4.2 + r() * 0.8 });
  }
  return out;
})();
const PALMS: V3[] = (() => { const r = rnd(23), o: V3[] = []; for (let i = 0; i < 80 && o.length < 24; i++) { const x = (r() - 0.5) * 110, z = BANK + 4 + r() * 70; if (Math.abs(x) < 4) continue; if (x > 14 && x < 44 && z < BANK + 24) continue; if (HUTS.some((h) => Math.hypot(h.p[0] - x, h.p[2] - z) < 5)) continue; o.push([x, 0, z]); } return o; })();
const HOUSE: { p: V3; ry: number; h: number } = { p: [-14, 0, BANK + 26], ry: -0.15, h: 9 };   // moved off the repair-yard path (user preview v3)   // the brick house with the high floor (survivors)

const Town: React.FC<{ sink?: number }> = () => <>
  {HUTS.map((h, i) => <Model key={i} name={h.m} force h={h.h} p={h.p} ry={h.ry} />)}
  {PALMS.map((p, i) => <Model key={i} name={["cor_palm1", "cor_palm2", "cor_palm3"][i % 3]} force h={10 + (i % 4) * 1.6} p={p} ry={i * 1.3} />)}
  <Model name="cor_arcade" force L={34} p={[-22, 0, BANK + 5]} ry={0} />
  <Model name="cor_house" force h={HOUSE.h} p={HOUSE.p} ry={HOUSE.ry} />
</>;

const Ground: React.FC<{ tint?: string }> = ({ tint = "#D9C7A6" }) => {
  const g = useGround();
  const m = useMemo(() => (g ? groundMat(g, "sand", 400, 200, 7, tint) : null), [g, tint]);
  return m ? <mesh material={m} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, BANK + 100]} receiveShadow><planeGeometry args={[400, 200]} /></mesh> : null;
};

// ---------- the surge: a displaced water surface (sky-only reflections) + a foam layer whose alpha follows the crest ----------
const SurgeWater: React.FC<{ ka: KalA; t: number; x0: number; x1: number; z0: number; z1: number; nx: number; level: (x: number, z: number) => number; foam: (x: number, z: number, y: number) => number; color: string; foamRep?: number }> = ({ ka, t, x0, x1, z0, z1, nx, level, foam, color, foamRep = 9 }) => {
  const geo = useMemo(() => {
    const W = x1 - x0, D = z1 - z0, nz = Math.round(nx * D / W), g = new THREE.PlaneGeometry(W, D, nx, nz);
    g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position, col = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = level(x, z); p.setY(i, y); col.set([1, 1, 1, Math.min(1, Math.max(0, foam(x, z, y)))], i * 4); }
    g.setAttribute("color", new THREE.BufferAttribute(col, 4)); g.computeVertexNormals(); return g;
  }, [x0, x1, z0, z1, nx, level, foam]);
  const { water, fm, n1 } = useMemo(() => {
    const n1 = ka.normals.clone(); n1.wrapS = n1.wrapT = THREE.RepeatWrapping; n1.repeat.set((x1 - x0) / 10, (z1 - z0) / 10); n1.needsUpdate = true;
    const water = new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, metalness: 0, normalMap: n1, normalScale: new THREE.Vector2(0.7, 0.7), clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.55, specularIntensity: 0.5 });
    const ch = churnTexture(); ch.repeat.set((x1 - x0) / foamRep, (z1 - z0) / foamRep);
    const fm = new THREE.MeshStandardMaterial({ color: "#EEF1EE", roughness: 0.95, alphaMap: ch, transparent: true, vertexColors: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    return { water, fm, n1 };
  }, [ka, color, x0, x1, z0, z1, foamRep]);
  n1.offset.set(t * 0.01, t * 0.05);
  return <><mesh geometry={geo} material={water} receiveShadow /><mesh geometry={geo} material={fm} /></>;
};

// rain: thin bright streaks, slanted with the wind, in a box in front of the camera
const Rain: React.FC<{ c: V3; n?: number; w?: number; seed?: number }> = ({ c, n = 900, w = 40, seed = 4 }) => {
  const mesh = useMemo(() => {
    const r = rnd(seed), g = new THREE.PlaneGeometry(0.025, 1.4), m = new THREE.MeshBasicMaterial({ color: "#D5DDE2", transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
    const im = new THREE.InstancedMesh(g, m, n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { o.position.set(c[0] + (r() - 0.5) * w, c[1] + r() * 22, c[2] + (r() - 0.5) * w); o.rotation.set(0, r() * 3, 0.3); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    return im;
  }, [c, n, w, seed]);
  return <primitive object={mesh} />;
};

// people: the Dowleswaram labourer rig (dhoti + turban). Running = a fast long-stride walk.
const DHOTI = ["#E9E2D2", "#D8CBB0", "#B5523B", "#E0C27A", "#F1EDE4"];
const Crowd: React.FC<{ n: number; t: number; seed: number; area: [number, number, number, number]; action: "walk" | "carry" | "idle"; ry: number; run?: boolean; s?: number; y?: number }> = ({ n, t, seed, area: [x0, x1, z0, z1], action, ry, run, s = 1, y = 0 }) => {
  const r = rnd(seed);
  return <>{Array.from({ length: n }, (_, i) => <Labourer key={i} action={action} p={[x0 + r() * (x1 - x0), y, z0 + r() * (z1 - z0)]} ry={ry + (r() - 0.5) * 0.5} t={t} phase={r() * 3} seed={seed + i} speed={run ? 2.1 : 1} amp={run ? 1.6 : 1} s={s} prop={action !== "walk"} tint={{ dhoti: DHOTI[i % DHOTI.length] }} />)}</>;
};


// ---------- village women and children (Meshy library, CC0). Most were modelled in a T-pose: the arms are bent in code
// around the shoulder (progressive bend, so the shoulder stays smooth): `arms` = [left, right] angle below the
// horizontal in radians (1.35 = hanging down by the side, -0.9 = raised in fear). Models already in a natural pose are untouched.
const folkCache = new Map<string, Promise<THREE.Group>>();
function loadFolk(name: string) {
  if (!folkCache.has(name)) folkCache.set(name, new GLTFLoader().loadAsync(staticFile(`steel/models/${name}.glb`)).then((gl) => {
    const root = gl.scene; root.updateMatrixWorld(true);
    const out = new THREE.Group(), bb = new THREE.Box3();
    root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const g = m.geometry.clone(); for (const k of ["position", "normal"]) { const at = g.getAttribute(k); if (at && !(at.array instanceof Float32Array)) { const f = new Float32Array(at.count * 3); for (let i = 0; i < at.count; i++) { f[i * 3] = at.getX(i); f[i * 3 + 1] = at.getY(i); f[i * 3 + 2] = at.getZ(i); } g.setAttribute(k, new THREE.BufferAttribute(f, 3)); } } g.applyMatrix4(m.matrixWorld); const mm = new THREE.Mesh(g, m.material); out.add(mm); g.computeBoundingBox(); bb.union(g.boundingBox!); } });
    const c = bb.getCenter(new THREE.Vector3()), H = bb.max.y - bb.min.y;
    out.children.forEach((m) => { const g = (m as THREE.Mesh).geometry; g.translate(-c.x, -bb.min.y, -c.z); g.scale(1 / H, 1 / H, 1 / H); });
    // drop flat base plates some library figures stand on (they read as dark discs on the water)
    out.children.slice().forEach((m) => { const g = (m as THREE.Mesh).geometry; g.computeBoundingBox(); const b2 = g.boundingBox!; if (b2.max.y - b2.min.y < 0.04 && Math.max(b2.max.x - b2.min.x, b2.max.z - b2.min.z) > 0.3) out.remove(m); });
    out.userData.tpose = (bb.max.x - bb.min.x) / H > 0.72;
    return out;
  }));
  return folkCache.get(name)!;
}
function posed(base: THREE.Group, L: number, R: number) {
  const out = new THREE.Group();
  let ya = 0, n = 0;
  if (base.userData.tpose) base.children.forEach((m) => { const p = (m as THREE.Mesh).geometry.attributes.position; for (let i = 0; i < p.count; i += 7) if (Math.abs(p.getX(i)) > 0.34) { ya += p.getY(i); n++; } });
  ya = n ? ya / n : 0.8;
  const xs = 0.13;
  base.children.forEach((m0) => {
    const m = m0 as THREE.Mesh, g = m.geometry.clone();
    if (base.userData.tpose) {
      const p = g.attributes.position, nr = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), ax = Math.abs(x);
        if (ax < xs - 0.03 || y < ya - 0.13) continue;
        const w = ss(xs - 0.03, xs + 0.07, ax), side = x > 0 ? 1 : -1, a = -side * (side > 0 ? R : L) * w;
        const px = side * xs, dx = x - px, dy = y - ya, ca = Math.cos(a), sa = Math.sin(a);
        p.setXY(i, px + dx * ca - dy * sa, ya + dx * sa + dy * ca);
        if (nr) { const nx = nr.getX(i), ny = nr.getY(i); nr.setXY(i, nx * ca - ny * sa, nx * sa + ny * ca); }
      }
      p.needsUpdate = true; if (nr) nr.needsUpdate = true; g.computeBoundingSphere();
    }
    const mm = new THREE.Mesh(g, m.material); mm.castShadow = mm.receiveShadow = true; out.add(mm);
  });
  return out;
}
export const Folk: React.FC<{ name: string; h: number; p: V3; ry?: number; arms?: [number, number]; lean?: number }> = ({ name, h, p, ry = 0, arms = [1.35, 1.35], lean = 0 }) => {
  const [handle] = useState(() => delayRender(`folk ${name}`, { timeoutInMilliseconds: 180000 }));
  const [base, setBase] = useState<THREE.Group | null>(null);
  useEffect(() => { loadFolk(name).then(setBase); }, [name]);
  const obj = useMemo(() => (base ? posed(base, arms[0], arms[1]) : null), [base, arms[0], arms[1]]);
  useEffect(() => { if (obj) requestAnimationFrame(() => continueRender(handle)); }, [obj, handle]);
  return obj ? <group position={p} rotation={[lean, ry, 0]} scale={h}><primitive object={obj} /></group> : null;
};
// ---------- rigged actors (Meshy CC0 -> Mixamo auto-rig -> FBX2glTF): steel/rig/<who>-<clip>.glb, each file = skinned mesh + its clip.
// The clip is posed frame-exact from t (mixer time set directly), so renders are deterministic; feet stand at p, facing ry.
const rigCache = new Map<string, Promise<{ scene: THREE.Group; clip: THREE.AnimationClip | undefined }>>();
const loadRig = (f: string) => {
  if (!rigCache.has(f)) rigCache.set(f, new GLTFLoader().loadAsync(staticFile(f)).then((g) => ({ scene: g.scene, clip: g.animations[0] })));
  return rigCache.get(f)!;
};
export const Actor: React.FC<{ who: string; clip: string; t: number; p: V3; ry?: number; h: number; off?: number; hold?: boolean; inPlace?: boolean }> = ({ who, clip, t, p, ry = 0, h, off = 0, hold, inPlace = true }) => {
  const [handle] = useState(() => delayRender(`actor ${who}-${clip}`, { timeoutInMilliseconds: 180000 }));
  const [rig, setRig] = useState<{ root: THREE.Group; mixer: THREE.AnimationMixer; clip?: THREE.AnimationClip; hips?: THREE.Bone; hip0?: THREE.Vector3 } | null>(null);
  useEffect(() => {
    loadRig(`steel/rig/${who}-${clip}.glb`).then(({ scene, clip: c }) => {
      const inner = SkeletonUtils.clone(scene) as THREE.Group;
      let hips: THREE.Bone | undefined;
      inner.traverse((o) => {
        const m = o as THREE.SkinnedMesh;
        if (m.isMesh) {
          m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
          const uv = m.geometry.getAttribute("uv") as THREE.BufferAttribute | undefined;   // raw 16-bit UVs from a quantized OBJ (see LPG)
          if (uv && !m.geometry.userData.uvFixed) { let big = false; for (let i = 0; i < uv.count && !big; i += 97) big = Math.abs(uv.getX(i)) > 2 || Math.abs(uv.getY(i)) > 2;
            if (big) { for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 65535, 1 - (1 - uv.getY(i)) / 65535); uv.needsUpdate = true; } m.geometry.userData.uvFixed = true; }
          const old = m.material as THREE.MeshStandardMaterial;
          if (old.map) old.map.colorSpace = THREE.SRGBColorSpace;
          m.material = new THREE.MeshStandardMaterial({ map: old.map, color: old.map ? 0xffffff : old.color, roughness: 0.8, metalness: 0, envMapIntensity: 0.6 });
        }
        if ((o as THREE.Bone).isBone && /Hips$/.test(o.name) && !hips) hips = o as THREE.Bone;
      });
      const root = new THREE.Group(); root.add(inner); root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(inner), s = h / Math.max(1e-6, box.max.y - box.min.y);
      inner.scale.multiplyScalar(s); inner.position.y -= box.min.y * s;
      const mixer = new THREE.AnimationMixer(inner);
      let hip0: THREE.Vector3 | undefined;
      if (c && hips) { const a = mixer.clipAction(c); a.play(); a.time = 0; mixer.update(0); hip0 = hips.position.clone(); }
      setRig({ root, mixer, clip: c, hips, hip0 });
    });
  }, [who, clip, h]);
  useEffect(() => { if (rig) requestAnimationFrame(() => continueRender(handle)); }, [rig, handle]);
  if (!rig) return null;
  if (rig.clip) {
    const d = rig.clip.duration, ct = t + off, tt = hold ? Math.min(Math.max(0, ct), d - 1e-3) : ((ct % d) + d) % d;
    rig.mixer.stopAllAction(); const a = rig.mixer.clipAction(rig.clip); a.reset(); a.play(); a.time = tt; rig.mixer.update(0);
    if (inPlace && rig.hips && rig.hip0) { rig.hips.position.x = rig.hip0.x; rig.hips.position.z = rig.hip0.z; }
  }
  return <group position={p} rotation={[0, ry, 0]}><primitive object={rig.root} /></group>;
};
// ---------- code rig (no Mixamo): a static Meshy A-pose figure gets an upper-body skeleton measured from its own mesh
// (torso slab width, arm PCA per side) and position-based skin weights; legs stay on the hips (long coats / dhotis).
// Poses are pure functions of t: "point" (right arm swings up to point ahead, small tremor), "talk" (hand gestures, nods),
// "alarm" (both arms up), "idle" (arms relaxed, breathing).
type CodeRig = { root: THREE.Group; bones: Record<string, THREE.Bone>; arm: Record<"L" | "R", { dir: THREE.Vector3 }> };
const codeRigCache = new Map<string, Promise<{ geos: { g: THREE.BufferGeometry; mat: THREE.Material }[]; J: Record<string, THREE.Vector3> }>>();
function measureRig(name: string) {
  if (!codeRigCache.has(name)) codeRigCache.set(name, loadFolk(name).then((base) => {
    const geos = base.children.map((m) => ({ g: (m as THREE.Mesh).geometry, mat: (m as THREE.Mesh).material as THREE.Material }));
    const P: THREE.Vector3[] = [];
    geos.forEach(({ g }) => { const a = g.attributes.position; for (let i = 0; i < a.count; i += 3) P.push(new THREE.Vector3(a.getX(i), a.getY(i), a.getZ(i))); });
    // torso half-width at chest height (median |x| of the slab, arms excluded by taking the inner 60 %)
    const slab = P.filter((v) => v.y > 0.66 && v.y < 0.7).map((v) => Math.abs(v.x)).sort((a, b) => a - b);
    const tw = slab.length ? slab[Math.floor(slab.length * 0.6)] : 0.12;
    const J: Record<string, THREE.Vector3> = { hips: new THREE.Vector3(0, 0.52, 0), spine: new THREE.Vector3(0, 0.62, 0), chest: new THREE.Vector3(0, 0.72, 0), neck: new THREE.Vector3(0, 0.83, 0), head: new THREE.Vector3(0, 0.88, 0) };
    for (const [L, s] of [["L", 1], ["R", -1]] as const) {
      const pts = P.filter((v) => v.x * s > tw * 1.05 && v.y > 0.38 && v.y < 0.82);
      if (pts.length < 20) { J["sh" + L] = new THREE.Vector3(s * tw, 0.79, 0); J["el" + L] = new THREE.Vector3(s * (tw + 0.08), 0.64, 0); J["ha" + L] = new THREE.Vector3(s * (tw + 0.15), 0.49, 0); continue; }
      const c = pts.reduce((a, v) => a.add(v), new THREE.Vector3()).multiplyScalar(1 / pts.length);
      // principal axis by power iteration on the covariance
      let ax = new THREE.Vector3(s, -1, 0).normalize();
      for (let it = 0; it < 12; it++) { const n = new THREE.Vector3(); pts.forEach((v) => { const d = v.clone().sub(c); n.addScaledVector(d, d.dot(ax)); }); ax = n.normalize(); }
      if (ax.y > 0) ax.negate();   // pointing down the arm
      let tmin = 1e9, tmax = -1e9; pts.forEach((v) => { const t = v.clone().sub(c).dot(ax); tmin = Math.min(tmin, t); tmax = Math.max(tmax, t); });
      const sh = c.clone().addScaledVector(ax, tmin), ha = c.clone().addScaledVector(ax, tmax - 0.06 * (tmax - tmin));
      sh.x = s * Math.max(Math.abs(sh.x), tw * 0.85); sh.y = Math.max(sh.y, 0.74);
      J["sh" + L] = sh; J["ha" + L] = ha; J["el" + L] = sh.clone().lerp(ha, 0.5);
    }
    return { geos, J };
  }));
  return codeRigCache.get(name)!;
}
function buildCodeRig(src: { geos: { g: THREE.BufferGeometry; mat: THREE.Material }[]; J: Record<string, THREE.Vector3> }): CodeRig {
  const J = src.J, bones: Record<string, THREE.Bone> = {};
  const mk = (n: string, at: THREE.Vector3, parent?: string) => { const b = new THREE.Bone(); b.name = n; const pp = parent ? J[parentJ[n]] : new THREE.Vector3(); b.position.copy(at.clone().sub(pp)); if (parent) bones[parent].add(b); bones[n] = b; return b; };
  const parentJ: Record<string, string> = { spine: "hips", chest: "spine", neck: "chest", head: "neck", shL: "chest", elL: "shL", haL: "elL", shR: "chest", elR: "shR", haR: "elR" };
  mk("hips", J.hips); mk("spine", J.spine, "hips"); mk("chest", J.chest, "spine"); mk("neck", J.neck, "chest"); mk("head", J.head, "neck");
  for (const L of ["L", "R"]) { mk("sh" + L, J["sh" + L], "chest"); mk("el" + L, J["el" + L], "sh" + L); mk("ha" + L, J["ha" + L], "el" + L); }
  const order = ["hips", "spine", "chest", "neck", "head", "shL", "elL", "haL", "shR", "elR", "haR"], idx = (n: string) => order.indexOf(n);
  const skel = new THREE.Skeleton(order.map((n) => bones[n]));
  const root = new THREE.Group(); root.add(bones.hips); root.updateMatrixWorld(true); skel.calculateInverses();
  const segT = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a); return p.clone().sub(a).dot(d) / d.lengthSq(); };
  const segD = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) => { const t = Math.min(1, Math.max(0, segT(p, a, b))); return p.distanceTo(a.clone().lerp(b, t)); };
  src.geos.forEach(({ g: g0, mat }) => {
    const g = g0.clone(), pa = g.attributes.position, n = pa.count;
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      v.set(pa.getX(i), pa.getY(i), pa.getZ(i));
      const w: [string, number][] = [];
      // spine chain by height (legs ride on the hips)
      const ky = v.y < 0.57 ? 0 : v.y < 0.67 ? 1 : v.y < 0.8 ? 2 : 3;
      let trunk: [string, number][] = ky === 0 ? [["hips", 1]] : ky === 1 ? [["spine", 1]] : ky === 2 ? [["chest", 1]] : [["neck", 1 - ss(0.84, 0.9, v.y)], ["head", ss(0.84, 0.9, v.y)]];
      let armW = 0, side = "L";
      for (const [L, s] of [["L", 1], ["R", -1]] as const) {
        const sh = J["sh" + L], ha = J["ha" + L], el = J["el" + L];
        if (v.x * s < Math.abs(sh.x) * 0.7) continue;
        const d = segD(v, sh, ha.clone().addScaledVector(ha.clone().sub(el).normalize(), 0.06)), wa = 1 - ss(0.05, 0.09, d);
        const into = ss(Math.abs(sh.x) * 0.75, Math.abs(sh.x) * 1.05, v.x * s);
        if (wa * into > armW) { armW = wa * into; side = L; }
      }
      if (armW > 0.001) {
        const sh = J["sh" + side], el = J["el" + side], ha = J["ha" + side], u = segT(v, sh, ha);
        const fore = ss(0.42, 0.58, u), hand = ss(0.9, 0.98, u);
        const arm: [string, number][] = [["sh" + side, (1 - fore)], ["el" + side, fore * (1 - hand)], ["ha" + side, hand]];
        trunk = trunk.map(([b, x]) => [b, x * (1 - armW)] as [string, number]);
        arm.forEach(([b, x]) => w.push([b, x * armW]));
        void el;
      }
      w.push(...trunk);
      const top = w.filter(([, x]) => x > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4), tot = top.reduce((a, [, x]) => a + x, 0) || 1;
      top.forEach(([b, x], k) => { si[i * 4 + k] = idx(b); sw[i * 4 + k] = x / tot; });
    }
    g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4));
    const sm = new THREE.SkinnedMesh(g, mat); sm.castShadow = sm.receiveShadow = true; sm.frustumCulled = false;
    root.add(sm); sm.bind(skel);
  });
  const arm = { L: { dir: J.haL.clone().sub(J.shL).normalize() }, R: { dir: J.haR.clone().sub(J.shR).normalize() } };
  return { root, bones, arm };
}
// aim an arm: rotate the shoulder so the shoulder->hand line points along `want` (body frame), bend the elbow by `bend`
function aimArm(r: CodeRig, L: "L" | "R", want: THREE.Vector3, bend: number) {
  r.bones["sh" + L].quaternion.setFromUnitVectors(r.arm[L].dir, want.clone().normalize());
  r.bones["el" + L].quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -bend);
}
export const CodeActor: React.FC<{ name: string; pose: "point" | "talk" | "alarm" | "idle"; t: number; p: V3; ry?: number; h: number; seed?: number; keep?: "L" | "R" }> = ({ name, pose, t, p, ry = 0, h, seed = 0, keep }) => {
  const [handle] = useState(() => delayRender(`coderig ${name}`, { timeoutInMilliseconds: 180000 }));
  const [rig, setRig] = useState<CodeRig | null>(null);
  useEffect(() => { measureRig(name).then((src) => setRig(buildCodeRig(src))); }, [name]);
  useEffect(() => { if (rig) requestAnimationFrame(() => continueRender(handle)); }, [rig, handle]);
  if (!rig) return null;
  const b = rig.bones, ph = seed * 1.7, breathe = 0.02 * Math.sin(t * 1.6 + ph);
  b.chest.rotation.set(breathe, 0, 0); b.head.rotation.set(0, 0, 0); b.neck.rotation.set(0, 0, 0); b.spine.rotation.set(0, 0, 0);
  const keepArm = () => { if (keep) { b["sh" + keep].quaternion.identity(); b["el" + keep].quaternion.identity(); } };
  const down = (L: "L" | "R", k: number) => new THREE.Vector3((L === "L" ? 1 : -1) * 0.16, -1, 0.05 + k);
  if (pose === "point") {
    const up = ss(0, 0.6, t), sway = 0.03 * Math.sin(t * 9 + ph);
    aimArm(rig, "R", down("R", 0).lerp(new THREE.Vector3(-0.15, 0.12 + sway, 1), up), 0.12 * up);
    aimArm(rig, "L", down("L", 0.25), 0.5);
    b.head.rotation.set(-0.08 * up, -0.12 * up, 0); b.chest.rotation.set(breathe - 0.05 * up, -0.15 * up, 0);
  } else if (pose === "talk") {
    const g1 = 0.5 + 0.5 * Math.sin(t * 2.3 + ph), g2 = 0.5 + 0.5 * Math.sin(t * 1.7 + 1 + ph);
    aimArm(rig, "R", down("R", 0.55 + 0.35 * g1), 0.9 + 0.4 * g1);
    aimArm(rig, "L", down("L", 0.35 + 0.25 * g2), 0.7 + 0.3 * g2);
    b.head.rotation.set(0.06 * Math.sin(t * 3.1 + ph), 0.1 * Math.sin(t * 0.9 + ph), 0);
  } else if (pose === "alarm") {
    const k = ss(0, 0.4, t), w = 0.1 * Math.sin(t * 7 + ph);
    aimArm(rig, "R", down("R", 0).lerp(new THREE.Vector3(-0.5, 1 + w, 0.35), k), 0.5 * k);
    aimArm(rig, "L", down("L", 0).lerp(new THREE.Vector3(0.5, 1 - w, 0.35), k), 0.5 * k);
    b.head.rotation.set(-0.15 * k, 0, 0);
  } else {
    aimArm(rig, "R", down("R", 0.08), 0.15); aimArm(rig, "L", down("L", 0.08), 0.15);
  }
  keepArm();
  return <group position={p} rotation={[0, ry, 0]} scale={h}><primitive object={rig.root} /></group>;
};
const WOMEN = ["cor_w_young", "cor_w_orange", "cor_w_old"];   // cor_w_white removed (user, 2026-11-24)
const KIDS = ["cor_girl", "cor_boy"];
// a family group: women, a child, sometimes an old woman; `fear` raises some arms
const Family: React.FC<{ at: V3; ry?: number; seed: number; n?: number; fear?: boolean }> = ({ at, ry = 0, seed, n = 3, fear }) => {
  const r = rnd(seed);
  return <group position={at} rotation={[0, ry, 0]}>{Array.from({ length: n }, (_, i) => {
    const kid = i === n - 1, name = kid ? KIDS[seed % 2] : WOMEN[(seed + i) % WOMEN.length];
    const up = fear && !kid && r() > 0.45 ? -0.7 - r() * 0.4 : 1.25 + r() * 0.2;
    return <Folk key={i} name={name} h={kid ? 1.1 + r() * 0.15 : 1.5 + r() * 0.08} p={[(i - (n - 1) / 2) * 0.62, 0, (r() - 0.5) * 0.5]} ry={(r() - 0.5) * 0.8} arms={[up, fear && r() > 0.6 ? -0.8 : up]} />;
  })}</group>;
};


// ---------- 0. THE HOOK (the eyewitness moment, Parson 1787): the sea has risen to the eaves; families have climbed
// onto their roofs; the big wave is coming in behind them ----------
const HookScene: React.FC<SceneProps> = ({ ka, t }) => {
  const storm = useStorm(ka);
  const WL = 2.1, WZ = BANK - 6;   // flood level; where the incoming wave front is
  const wfront = (x: number) => WZ + 3 * Math.sin(x * 0.05) + 1.5 * Math.sin(x * 0.13 + 2);
  const level = useMemo(() => (x: number, z: number) => {
    const d = z - wfront(x);
    const wave = 4.6 * Math.exp(-((d + 3) ** 2) / 10) * (d < 1 ? 1 : Math.exp(-((d - 1) ** 2) / 1.2));
    return WL + chop(x, z, t, 0.18) + wave + (d < -6 ? 2.2 : 0) * ss(-12, -6, d);
  }, [t]);
  const foam = useMemo(() => (x: number, z: number, y: number) => {
    const d = z - wfront(x);
    return Math.max(ss(5.2, 6.4, y), 0.35 * (Math.sin(x * 0.8 + z * 0.4) * Math.sin(z * 0.6 - x * 0.3) > 0.55 ? 1 : 0) * (1 - ss(-2, 2, d)), ss(-0.5, 1.5, d) * ss(3, 4.5, y) * 0.7);
  }, []);
  if (!storm) return null;
  const roofs: { x: number; z: number; ry: number; m: string }[] = [
    { x: -3.6, z: BANK + 46, ry: 0.4, m: "cor_hut2" }, { x: 4.8, z: BANK + 40, ry: -0.5, m: "cor_hut3" }, { x: -7, z: BANK + 33, ry: 0.2, m: "cor_hut3" },
    { x: 9, z: BANK + 28, ry: -0.2, m: "cor_hut2" }, { x: 0.5, z: BANK + 24, ry: 0.1, m: "cor_hut2" }, { x: -12, z: BANK + 20, ry: 0.6, m: "cor_hut2" }, { x: 14, z: BANK + 16, ry: 0, m: "cor_hut3" },
  ];
  const RH = 4.6;   // hut model height; people stand on the ridge
  return <>
    <KalLight a={storm} at={[0, 0, 0, 0, 2, BANK + 30]} az={2.3} span={60} sun={1.3} exposure={0.6} minEl={0.9} env={0.9} sky={0.55} />
    <Ground tint="#9C9384" />
    {roofs.map((r, i) => <Model key={i} name={r.m} force h={RH} p={[r.x, 0, r.z]} ry={r.ry} />)}
    {PALMS.slice(0, 14).map((p, i) => <Model key={i} name={["cor_palm1", "cor_palm2", "cor_palm3"][i % 3]} force h={10 + (i % 4) * 1.6} p={p} ry={i * 1.3} />)}
    <SurgeWater ka={storm} t={t} x0={-80} x1={80} z0={BANK - 150} z1={BANK + 80} nx={240} level={level} foam={foam} color="#2B3B35" foamRep={7} />
    {/* families on the ridges: women, children, men pulling others up */}
    <Family at={[roofs[0].x, RH - 0.35, roofs[0].z]} ry={0.35} seed={5} n={3} fear />
    <Family at={[roofs[1].x, RH - 0.35, roofs[1].z]} ry={-0.3} seed={6} n={3} fear />
    <Family at={[roofs[2].x, RH - 0.35, roofs[2].z]} ry={0.2} seed={7} n={2} fear />
    <Family at={[roofs[4].x, RH - 0.35, roofs[4].z]} ry={0.1} seed={8} n={3} fear />
    <Labourer action="pull" p={[roofs[0].x + 1.4, RH - 0.35, roofs[0].z + 0.3]} ry={0.4} t={t} seed={2} />
    <Labourer action="lift" p={[roofs[1].x - 1.3, RH - 0.35, roofs[1].z]} ry={Math.PI + 0.4} t={t} seed={5} />
    <Labourer action="pull" p={[roofs[3].x, RH - 0.35, roofs[3].z]} ry={Math.PI - 0.3} t={t} seed={7} />
    {/* boats and thatch torn off, drifting */}
    <group position={[-9, WL - 0.2, BANK + 50]} rotation={[0.1, 0.8, 0.15]}><Model name="kaleshwaram/models/boat" force L={6} /></group>
    <Rain c={[0, 2, BANK + 56]} n={700} w={30} />
  </>;
};


// ---------- THE OPENING 10 s CLIP (one continuous shot). Cause = a cyclone's storm surge (not a tsunami): six days of
// north-east gale, then on 20 May 1787 the wind and a spring tide drove the sea ~15 ft over the low delta. People had
// climbed onto their roofs as the water rose; then the sea "rushed in upon them most furiously, when all the houses at
// the same awful moment gave way" (Parson, 1787). 0-3 s storm + rising water, 3-7 s the surge comes in, ~7 s every hut
// collapses and the people are swept off, 8-10 s only water and thatch.
export const CLIP_SECONDS = 10;
const surgeZ = (t: number) => BANK - 45 + 150 * ss(2.4, 8.8, t);
const wob = (x: number) => 3 * Math.sin(x * 0.05) + 1.5 * Math.sin(x * 0.13 + 2);
const passK = (z: number, t: number) => ss(z - 4, z + 6, surgeZ(t));   // 0 before the front reaches z, 1 once it is past
const CLIP_ROOFS: { x: number; z: number; ry: number; m: string; fam?: number; n?: number; man?: "pull" | "lift" }[] = [
  { x: -3.6, z: BANK + 46, ry: 0.4, m: "cor_hut2", fam: 5, n: 3, man: "pull" }, { x: 4.8, z: BANK + 40, ry: -0.5, m: "cor_hut3", fam: 6, n: 3, man: "lift" },
  { x: -7, z: BANK + 33, ry: 0.2, m: "cor_hut3", fam: 7, n: 2 }, { x: 9, z: BANK + 28, ry: -0.2, m: "cor_hut2", man: "pull" },
  { x: 0.5, z: BANK + 24, ry: 0.1, m: "cor_hut2", fam: 8, n: 3 }, { x: -12, z: BANK + 20, ry: 0.6, m: "cor_hut2", fam: 11, n: 2 }, { x: 14, z: BANK + 16, ry: 0, m: "cor_hut3" },
];
const RainT: React.FC<{ t: number; c: V3 }> = ({ t, c }) => <group position={[0, -((t * 21) % 22), 0]}><Rain c={c} n={600} w={30} seed={4} /><Rain c={[c[0], c[1] + 22, c[2]]} n={600} w={30} seed={5} /></group>;
const ClipScene: React.FC<SceneProps> = ({ ka, t }) => {
  const storm = useStorm(ka);
  const WL = 1.9 + 0.7 * ss(0, 6.5, t), FLOOD = 6.6;
  const level = useMemo(() => (x: number, z: number) => {
    const d = z - (surgeZ(t) + wob(x)), k = 1 - ss(-1.5, 1.2, d);
    return WL + (FLOOD - WL) * k + 2.4 * (1 - ss(7.6, 9.2, t)) * Math.exp(-((d + 1.6) ** 2) / 2.6) + chop(x, z, t, 0.22 + 0.15 * k);
  }, [t]);
  const foam = useMemo(() => (x: number, z: number, y: number) => {
    const d = z - (surgeZ(t) + wob(x)), streak = Math.sin(x * 0.8 + z * 0.4 - t * 2) * Math.sin(z * 0.6 - x * 0.3 + t) > 0.5 ? 1 : 0;
    return Math.max(ss(FLOOD + 1.3, FLOOD + 2.1, y), ss(-0.2, 0.6, d) * (1 - ss(0.8, 1.8, d)) * 0.9, streak * (0.3 + 0.3 * (1 - ss(-30, -2, d))));
  }, [t]);
  if (!storm) return null;
  const RH = 4.6, flash = Math.exp(-(((t - 1.25) / 0.07) ** 2)) + 0.7 * Math.exp(-(((t - 4.6) / 0.06) ** 2));
  return <>
    <KalLight a={storm} at={[0, 0, 0, 0, 2, BANK + 30]} az={2.3} span={60} sun={1.3 + 3 * flash} exposure={0.6 + 0.35 * flash} minEl={0.9} env={0.9} sky={0.55 + 0.6 * flash} />
    <Ground tint="#9C9384" />
    {CLIP_ROOFS.map((r, i) => {
      const u = passK(r.z, t), fall = ss(0.05, 0.55, u), sink = ss(0.15, 0.95, u);
      return <React.Fragment key={i}>
        {/* the hut gives way: roof tilts and drops into the water */}
        <group position={[r.x, -2.8 * sink, r.z + 1.5 * u]} rotation={[0.55 * fall, r.ry, (i % 2 ? -0.4 : 0.4) * fall]}><Model name={r.m} force h={RH} /></group>
        {/* its people are thrown back and swept under */}
        <group position={[r.x, RH - 0.35 - 5.5 * sink, r.z + 5 * u]} rotation={[-1.4 * fall, 0, (i % 2 ? 0.5 : -0.5) * fall]}>
          {r.fam ? <Family at={[0, 0, 0]} ry={0.3 - (i % 3) * 0.25} seed={r.fam} n={r.n} fear /> : null}
          {r.man ? <Labourer action={r.man} p={[1.4, 0, 0.3]} ry={0.4} t={t} seed={i + 2} /> : null}
        </group>
        {/* thatch and timber torn off, riding the flood */}
        {u > 0.5 && r.z < BANK + 42 ? Array.from({ length: 4 }, (_, j) => <mesh key={j} position={[r.x + (j - 1.5) * 1.3, FLOOD + 0.02, r.z + 3 + 5 * u + j * 0.6]} rotation={[0.1, j * 1.3 + i, 0.08]} castShadow><boxGeometry args={[1.1, 0.07, 0.5]} /><meshStandardMaterial color={j % 2 ? "#9C8058" : "#6E5A40"} roughness={1} /></mesh>) : null}
      </React.Fragment>;
    })}
    {PALMS.slice(0, 14).map((p, i) => { const u = passK(p[2], t); return <group key={i} position={p} rotation={[0.3 * u, 0, -0.14 - 0.06 * Math.sin(t * 2.3 + i) - 0.5 * u]}><Model name={["cor_palm1", "cor_palm2", "cor_palm3"][i % 3]} force h={10 + (i % 4) * 1.6} /></group>; })}
    <SurgeWater ka={storm} t={t} x0={-80} x1={80} z0={BANK - 150} z1={BANK + 90} nx={240} level={level} foam={foam} color="#2B3B35" foamRep={7} />
    <group position={[-9, WL - 0.2 + (FLOOD - WL) * passK(BANK + 50, t), BANK + 50 + 8 * passK(BANK + 50, t)]} rotation={[0.1 + 0.6 * passK(BANK + 50, t), 0.8, 0.15]}><Model name="kaleshwaram/models/boat" force L={6} /></group>
    <RainT t={t} c={[0, -4, BANK + 56]} />
  </>;
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clipCam = (t: number) => {
  const push = ss(0, 3.2, t), rise = ss(5.4, 8.0, t), shake = 0.06 * ss(3.5, 6.8, t) * (1 - rise) * Math.sin(t * 41);
  return [lerp(lerp(-1.2, -1.6, push), 2, rise) + shake, lerp(5.4, 13, rise) + shake * 0.7, lerp(lerp(BANK + 57, BANK + 53.5, push), BANK + 68, rise),
    lerp(-4.6, -3, rise), lerp(5.1, 4.2, rise), lerp(BANK + 42, BANK + 34, rise), lerp(46, 52, rise), 0];
};
const ClipCaps: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const beats: [number, number, string, string][] = [[0.15, 2.3, "MAY 1787 · A CYCLONE", "THE SEA ROSE 15 FEET"], [2.45, 4.5, "4,000 PEOPLE...", "NOWHERE TO RUN"], [4.65, 7.6, "OUT OF 4,000...", "ONLY 20 SURVIVED"]];
  const b = beats.find(([a, z]) => t >= a && t < z);
  if (!b) return null;
  const o = Math.min(ss(b[0], b[0] + 0.25, t), 1 - ss(b[1] - 0.2, b[1], t));
  return <div style={{ opacity: o, transform: `translateY(${(1 - ss(b[0], b[0] + 0.3, t)) * 18}px)` }}><Cap2 small={b[2]} big={b[3]} /></div>;
};


// ---------- WIDE version of the opening clip (user, 2026-11-24): a big view of the whole town — ~70 houses, 80+ people —
// the surge moving from the first frame and sweeping across; each house gives way and each person is swept off as the
// front reaches them. Men run in the lanes (animated rig); women and children stand on roofs and in doorways.
const wSurge = (t: number) => BANK - 45 + 33 * t;            // the front: fast from frame 0 (user: 4 s, not 8), ~33 m/s
const wPass = (z: number, t: number) => ss(z - 4, z + 7, wSurge(t));
type WHut = { x: number; z: number; ry: number; m: string; h: number; roof?: number };
const WTOWN: WHut[] = (() => {
  const r = rnd(31), out: WHut[] = [];
  for (let z = BANK + 4; z < BANK + 100; z += 12) for (let x = -64; x <= 64; x += 12.8) {
    if (Math.abs(x) < 6 || Math.abs(x - 33) < 4) continue;      // two lanes
    if (r() < 0.25) continue;
    out.push({ x: x + (r() - 0.5) * 4, z: z + (r() - 0.5) * 3, ry: (r() - 0.5) * 0.6 + (r() < 0.5 ? 0 : Math.PI / 2), m: r() < 0.5 ? "cor_hut2" : "cor_hut3", h: 4.2 + r() * 0.8, roof: r() < 0.35 ? Math.floor(r() * 4) + 1 : 0 });
  }
  return out;
})();
const WPALMS: V3[] = (() => { const r = rnd(37), o: V3[] = []; for (let i = 0; i < 300 && o.length < 70; i++) { const x = (r() - 0.5) * 300, z = BANK + r() * 230; if (Math.abs(x) < 5) continue; if (WTOWN.some((h) => Math.hypot(h.x - x, h.z - z) < 5)) continue; o.push([x, 0, z]); } return o; })();

// the rest of the town beyond the near rows: hundreds of thatched huts out to the horizon (instanced, cheap), each one
// sinking and tipping as the surge front passes it - so a zoomed-out frame is town and water all the way to the edges
const FAR_HUTS: number[][] = (() => { const r = rnd(97), o: number[][] = []; for (let z = BANK - 10; z < BANK + 300; z += 11) for (let x = -300; x <= 300; x += 11) {
  if (Math.abs(x) < 72 && z < BANK + 104) continue; if (Math.abs(x) < 6) continue; if (r() < 0.3) continue;
  o.push([x + (r() - 0.5) * 5, z + (r() - 0.5) * 4, r() * 6, 3.6 + r() * 1.2]); } return o; })();

// the hook camera's pull-back line (from the near family straight back along its view): keep it clear of palms, and keep
// the simple far huts well away from it so they only ever read as a distant town
const nearPath = (x: number, z: number, r: number) => {
  const h = NEAR_FAM, ax = h.x, az = h.z, bx = h.x + 3.2 * 13, bz = h.z + 9 * 13;
  const vx = bx - ax, vz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
  return Math.hypot(x - (ax + vx * k), z - (az + vz * k)) < r;
};
const FarTown: React.FC<{ t: number }> = ({ t }) => {
  // far huts are tiny on screen: light instanced mud walls + thatch roofs (the near rows stay real hut models).
  // (700 copies of the 60k-triangle hut model ran the laptop out of RAM.)
  const { walls, roofs } = useMemo(() => {
    const wg = new THREE.BoxGeometry(4.4, 2.2, 3.6); wg.translate(0, 1.1, 0);
    const rg = new THREE.CylinderGeometry(0, 1, 1.7, 4, 1); rg.rotateY(Math.PI / 4); rg.scale(3.5, 1.35, 3.0); rg.translate(0, 3.05, 0);
    const walls = new THREE.InstancedMesh(wg, new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 1 }), FAR_HUTS.length);
    const roofs = new THREE.InstancedMesh(rg, new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 1 }), FAR_HUTS.length);
    const r = rnd(5), c = new THREE.Color();
    FAR_HUTS.forEach((_, i) => { c.set("#7E6046").offsetHSL(0, 0, (r() - 0.5) * 0.08); walls.setColorAt(i, c); c.set("#9A7E55").offsetHSL((r() - 0.5) * 0.02, 0, (r() - 0.5) * 0.12); roofs.setColorAt(i, c); });
    return { walls, roofs };
  }, []);
  const o = new THREE.Object3D();
  FAR_HUTS.forEach(([x, z, ry, h], i) => {
    const u = wPass(z, t), fall = ss(0.05, 0.55, u), sink = ss(0.15, 0.95, u);
    o.position.set(x, -2.8 * sink, z + 2 * u); o.rotation.set(0.55 * fall, ry, (i % 2 ? -0.45 : 0.45) * fall); o.scale.setScalar(nearPath(x, z, 60) ? 0.0001 : h / 4.2); o.updateMatrix();
    walls.setMatrixAt(i, o.matrix); roofs.setMatrixAt(i, o.matrix);
  });
  walls.instanceMatrix.needsUpdate = roofs.instanceMatrix.needsUpdate = true;
  return <><primitive object={walls} /><primitive object={roofs} /></>;
};

const WideClipScene: React.FC<SceneProps> = ({ ka, t }) => {
  const storm = useStorm(ka);
  const WL = 0.35 + 0.9 * ss(0, 3.5, t), FLOOD = 6.4;
  // a real storm surge, not a wall: the sea level ramps up fast across the town (over ~25 m), and rows of big storm
  // breakers roll in on top of it toward the land, foam only on their crests; a churning edge where it runs over ground
  const swell = (x: number, z: number) => Math.pow(Math.max(0, Math.sin(z * 0.085 - t * 2.7 + Math.sin(x * 0.035) * 1.3 + Math.sin(x * 0.11) * 0.4)), 3);
  const level = useMemo(() => (x: number, z: number) => {
    const d = z - (wSurge(t) + wob(x)), k = 1 - ss(-24, 3, d);
    return WL + (FLOOD - WL) * k + swell(x, z) * (0.5 + 1.7 * k) * (d < 3 ? 1 : 0.3) + chop(x, z, t, 0.2 + 0.15 * k);
  }, [t]);
  const foam = useMemo(() => (x: number, z: number) => {
    const d = z - (wSurge(t) + wob(x)), k = 1 - ss(-24, 3, d), c = swell(x, z);
    const streak = Math.sin(x * 0.35 + z * 0.9 - t * 3) * Math.sin(z * 0.25 - x * 0.08 + t) > 0.55 ? 1 : 0;
    return Math.max(ss(0.55, 0.92, c) * (0.45 + 0.5 * k), ss(-3, 0.5, d) * (1 - ss(0.5, 3.5, d)) * 0.85, streak * (0.2 + 0.3 * k));
  }, [t]);
  if (!storm) return null;
  const r = rnd(41), flash = Math.exp(-(((t - 0.7) / 0.07) ** 2)) + 0.7 * Math.exp(-(((t - 2.9) / 0.06) ** 2));
  // runners in the two lanes, fleeing inland (toward the camera); they are swept when the front catches them
  const runners = Array.from({ length: 44 }, (_, i) => {
    const lane = i % 3 === 0 ? 33 : 0, x = lane + (r() - 0.5) * 7, z0 = BANK + 8 + r() * 80, sp = 3.2 + r() * 1.6;
    const tr = labourerTravel("walk", t, i * 0.7, 2.2, i), z = z0 + tr, u = wPass(z, t);
    return { x, z, u, i, tr, sp };
  });
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, BANK + 50]}><planeGeometry args={[4000, 4000]} /><meshStandardMaterial color="#6E6656" roughness={1} /></mesh>
    <KalLight a={storm} at={[0, 0, 0, 0, 2, BANK + 50]} az={2.3} span={110} sun={1.3 + 3 * flash} exposure={0.6 + 0.35 * flash} minEl={0.9} env={0.9} sky={0.55 + 0.6 * flash} />
    <Ground tint="#9C9384" />
    {WTOWN.map((h, i) => {
      const u = wPass(h.z, t), fall = ss(0.05, 0.55, u), sink = ss(0.15, 0.95, u);
      return <React.Fragment key={i}>
        <group position={[h.x, -2.8 * sink, h.z + 2 * u]} rotation={[0.55 * fall, h.ry, (i % 2 ? -0.45 : 0.45) * fall]}><Model name={h.m} force h={h.h} /></group>
        {h.roof ? <group position={[h.x, h.h - 0.35 - 5.5 * sink, h.z + 5 * u]} rotation={[-1.4 * fall, 0, (i % 2 ? 0.5 : -0.5) * fall]}>
          <Family at={[0, 0, 0]} ry={(i % 5) * 0.4 - 0.8} seed={i + 3} n={h.roof > 2 ? 3 : 2} fear={i % 2 === 0} />
        </group> : null}
        {u > 0.5 ? Array.from({ length: 3 }, (_, j) => <mesh key={j} position={[h.x + (j - 1) * 1.4, FLOOD + 0.02, h.z + 3 + 6 * u + j * 0.6]} rotation={[0.1, j * 1.3 + i, 0.08]}><boxGeometry args={[1.2, 0.07, 0.5]} /><meshStandardMaterial color={j % 2 ? "#9C8058" : "#6E5A40"} roughness={1} /></mesh>) : null}
      </React.Fragment>;
    })}
    {WPALMS.map((p, i) => { if (nearPath(p[0], p[2], 9)) return null; const u = wPass(p[2], t); return <group key={i} position={p} rotation={[0.35 * u, 0, -0.14 - 0.06 * Math.sin(t * 2.3 + i) - 0.5 * u]}><Model name={i < 30 && i % 3 === 2 ? "cor_palm3" : "cor_palm1_lo"} force h={10 + (i % 4) * 1.8} /></group>; })}
    {runners.map(({ x, z, u, i, tr }) => <group key={i} position={[x, -6 * ss(0.15, 0.9, u), z + 6 * u]} rotation={[-1.2 * ss(0, 0.5, u), 0, 0]}><Labourer action="walk" p={[0, 0, -tr]} ry={0} t={t} phase={i * 0.7} seed={i} speed={2.2} amp={1.6} prop={false} tint={{ dhoti: DHOTI[i % DHOTI.length] }} /></group>)}
    {/* women and children in doorways and at the lane edges, frozen, looking at the sea */}
    {Array.from({ length: 10 }, (_, i) => { const x = (i % 2 ? 5.2 : -5.2) + (i % 3) * 0.6, z = BANK + 14 + i * 8, u = wPass(z, t); return <group key={i} position={[x, -6 * ss(0.15, 0.9, u), z + 6 * u]} rotation={[-1.2 * ss(0, 0.5, u), 0, 0]}><Family at={[0, 0, 0]} ry={Math.PI + (i % 3 - 1) * 0.6} seed={20 + i} n={2} /></group>; })}
    <SurgeWater ka={storm} t={t} x0={-320} x1={320} z0={BANK - 260} z1={BANK + 360} nx={300} level={level} foam={foam} color="#2B3B35" foamRep={8} />
    <FarTown t={t} />
    <RainT t={t} c={[0, 8, BANK + 120]} />
  </>;
};
// near -> long (user, 2026-11-24): open close on a roof family (faces), pull back and up to the whole town as the surge sweeps in
const NEAR_FAM = (() => { const h = WTOWN.filter((q) => q.roof).sort((p, q) => q.z - p.z)[0]; return h; })();
export const wideCam = (t: number) => {
  const k = ss(0.4, 3.6, t), h = NEAR_FAM, T = [h.x, h.h + 0.9, h.z], o = [3.2, 0.7, 9], d = lerp(1, 12, k);
  return [T[0] + o[0] * d, T[1] + o[1] * d + 16 * k, T[2] + o[2] * d, T[0], T[1] - 2 * k, T[2] - 6 * k, lerp(40, 48, k), 0];
};


// ---------- THE 1787 PORT (period references: Solvyns' Indian-built two-master with a white deck awning, ships repaired
// beached on the mud (Vizagapatam "mud docks"), boats laden with paddy (1839 report: 60 native vessels in the roads laden
// with paddy), tile + thatch town, palmyras towering over the houses) ----------
const Sack: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => <mesh position={p} rotation={[0, ry, Math.PI / 2]} castShadow receiveShadow><capsuleGeometry args={[0.17, 0.34, 4, 8]} /><meshStandardMaterial color="#9E8458" roughness={1} /></mesh>;
const SackPile: React.FC<{ at: V3; n: number; seed: number; w?: number }> = ({ at, n, seed, w = 2.2 }) => { const r = rnd(seed); return <group position={at}>{Array.from({ length: n }, (_, i) => <Sack key={i} p={[(r() - 0.5) * w, 0.24 + Math.floor(i / 8) * 0.42, (r() - 0.5) * w * 0.6]} ry={r() * 3} />)}</group>; };
// the Indian-built country ship: the library brig with a white cotton awning stretched over the after deck
const CountryShip: React.FC<{ p: V3; ry?: number; roll?: number; L?: number }> = ({ p, ry = 0, roll = 0, L = 28 }) => <group position={p} rotation={[0, ry, roll]}>
  <Model name="cor_brig" force L={L} />
  <mesh position={[-L * 0.18, L * 0.2, 0]} rotation={[0, 0, 0.04]} castShadow><boxGeometry args={[L * 0.36, 0.06, L * 0.2]} /><meshStandardMaterial color="#F1ECE0" roughness={0.95} side={THREE.DoubleSide} /></mesh>
</group>;
const Boat: React.FC<{ p: V3; ry: number; load?: number; seed: number }> = ({ p, ry, load = 10, seed }) => <group position={p} rotation={[0, ry, 0]}>
  <Model name="dowleswaram/models/country_boat" force L={9} />
  <SackPile at={[0, 0.55, 0]} n={load} seed={seed} w={3.2} />
</group>;
const PortScene: React.FC<SceneProps & { shot: "dive" | "rice" | "mud" }> = ({ ka, t, shot }) => {
  const day = ka.day ?? ka;
  const r = rnd(51);
  return <>
    <KalLight a={day} at={[0, 0, 0, 0, 2, BANK]} az={2.0} span={110} sun={3.6} exposure={0.82} minEl={0.6} env={0.7} />
    <Ground />
    {/* the mud bank: a darker wet strip between the town and the river */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, BANK + 3]} receiveShadow><planeGeometry args={[400, 8]} /><meshStandardMaterial color="#5E5442" roughness={0.6} /></mesh>
    <RealWater a={day} y={-0.5} z0={-400} z1={BANK - 1} t={t} sun={new THREE.Vector3(0, 1, 0)} color="#4C5A46" />
    <Town />
    {/* ships in the river: country ships at anchor, boats laden with paddy at the bank */}
    <CountryShip p={[-12, -1.7, BANK - 26]} ry={0.12} />
    <CountryShip p={[24, -1.6, BANK - 34]} ry={-0.25} L={24} />
    <group position={[52, -1.2, BANK - 22]} rotation={[0, 2.9, 0]}><Model name="cor_pinnace" force L={18} /></group>
    {[[-8, BANK - 5, 0.3], [-2, BANK - 6.5, -0.15], [5, BANK - 5.5, 0.1], [12, BANK - 7, -0.3]].map(([x, z, ry], i) => <Boat key={i} p={[x, -0.55, z]} ry={ry} load={8 + (i % 3) * 3} seed={60 + i} />)}
    {/* paddy sacks stacked at the godown and on the bank */}
    <SackPile at={[-14, 0, BANK + 7]} n={34} seed={3} w={6} /><SackPile at={[-4, 0, BANK + 4]} n={18} seed={4} w={3.5} />
    {/* a ship hauled out on the mud for repair, shored up with timber props, men at work under her */}
    <group position={[34, -0.2, BANK + 1.5]} rotation={[0, -0.35, 0.22]}><Model name="cor_pinnace" force L={20} /></group>
    {[-6, -2, 2, 6].map((dx, i) => <mesh key={i} position={[34 + dx, 1.6, BANK + 4.6]} rotation={[0.45, 0, 0]} castShadow><cylinderGeometry args={[0.12, 0.14, 4.6, 6]} /><meshStandardMaterial color="#6B5034" roughness={1} /></mesh>)}
    <Labourer action="hammer" p={[31, 0, BANK + 5.5]} ry={Math.PI + 0.3} t={t} seed={3} />
    <Labourer action="hammer" p={[37, 0, BANK + 5.8]} ry={Math.PI - 0.2} t={t} seed={8} />
    <Labourer action="carry" p={[34.5, 0, BANK + 8]} ry={Math.PI} t={t} seed={5} />
    {/* porters carrying head-loads of paddy from the godown down to the boats, others walking back */}
    {Array.from({ length: 12 }, (_, i) => <Labourer key={i} action="carry" p={[-12 + (i % 6) * 2.2 + r(), 0, BANK + 6 + Math.floor(i / 6) * 3 + r()]} ry={Math.PI + (r() - 0.5) * 0.5} t={t} phase={i} seed={i + 20} />)}
    {Array.from({ length: 8 }, (_, i) => <Labourer key={i} action="walk" p={[-10 + i * 2.5, 0, BANK + 14 + r() * 4]} ry={(r() - 0.5) * 0.6} t={t} phase={i * 0.5} seed={i + 40} prop={false} />)}
    <Family at={[-1.5, 0, BANK + 18]} ry={0.4} seed={1} n={3} /><Family at={[6, 0, BANK + 12]} ry={-0.6} seed={2} n={2} />
    {shot === "dive" ? <Rain c={[0, 200, 0]} n={1} /> : null}
  </>;
};
const PortDive: React.FC<SceneProps> = (p) => <PortScene {...p} shot="dive" />;
const PortRice: React.FC<SceneProps> = (p) => <PortScene {...p} shot="rice" />;
const PortMud: React.FC<SceneProps> = (p) => <PortScene {...p} shot="mud" />;

// ---------- 1. the port, a morning in May 1787 ----------
const BeforeScene: React.FC<SceneProps> = ({ ka, t }) => {
  const day = ka.day ?? ka;
  return <>
    <KalLight a={day} at={[0, 0, 0, 0, 2, BANK + 20]} az={2.1} span={90} sun={3.6} exposure={0.8} minEl={0.7} env={0.7} />
    <Ground />
    <RealWater a={day} y={-0.5} z0={-400} z1={BANK} t={t} sun={new THREE.Vector3(0, 1, 0)} color="#4A5A45" />
    <Town />
    <Model name="cor_brig" force L={30} p={[-8, -1.6, BANK - 22]} ry={0.15} />
    <Model name="cor_pinnace" force L={20} p={[26, -1.2, BANK - 16]} ry={-0.3} />
    <Crowd n={12} t={t} seed={3} area={[-4, 4, BANK + 10, BANK + 44]} action="walk" ry={Math.PI} />
    <Crowd n={6} t={t} seed={41} area={[-4, 4, BANK + 12, BANK + 40]} action="carry" ry={0} />
    <Family at={[-2.2, 0, BANK + 44]} ry={0.3} seed={1} n={3} />
    <Family at={[2.6, 0, BANK + 36]} ry={-0.4} seed={2} n={2} />
    <Family at={[-1.0, 0, BANK + 30]} ry={2.8} seed={3} n={3} />
  </>;
};

// ---------- 2. the sea comes in ----------
const ZF = BANK + 30;   // where the front is (z)
const front = (x: number) => ZF + 2.5 * Math.sin(x * 0.06) + 1.5 * Math.sin(x * 0.15 + 1);
const chop = (x: number, z: number, t: number, a: number) => a * (Math.sin(x * 0.31 + t * 1.3) + Math.sin(z * 0.43 - t * 1.1) + 0.6 * Math.sin((x + z) * 0.7 + t * 2));
const SurgeScene: React.FC<SceneProps> = ({ ka, t }) => {
  const storm = useStorm(ka);
  const level = useMemo(() => (x: number, z: number) => {
    const d = z - front(x);
    if (d > 2) return -0.6;
    return 2.9 + 2.6 * Math.exp(-((d + 2.0) ** 2) / 3.6) + chop(x, z, t, 0.25) - ss(-0.4, 1.6, d) * 4.9;
  }, [t]);
  const foam = useMemo(() => (x: number, z: number, y: number) => {
    const d = z - front(x);
    return Math.max(ss(4.6, 5.0, y) * ss(-4.5, -2.2, d), ss(0.4, 1.3, d) * (1 - ss(0.4, 1.6, y)) * 0.9, 0.35 * ss(-80, -10, d) * (Math.sin(x * 0.7 + z * 0.3) * Math.sin(z * 0.5 - x * 0.2) > 0.5 ? 1 : 0));
  }, []);
  if (!storm) return null;
  return <>
    <KalLight a={storm} at={[0, 0, 0, 0, 2, ZF]} az={2.4} span={90} sun={1.2} exposure={0.62} minEl={0.9} env={0.9} sky={0.6} />
    <Ground tint="#BFB6A6" />
    <Town />
    <SurgeWater ka={storm} t={t} x0={-70} x1={70} z0={BANK - 120} z1={ZF + 4} nx={260} level={level} foam={foam} color="#22352F" foamRep={6} />
    {[-14, -5, 7, 16].map((x, i) => <Splash key={i} p={[x, 3.2, front(x) - 1.2]} r={2.4 + (i % 2)} t={t + i} seed={i + 3} mist={1.2} />)}
    {/* a brig carried in by the sea, heeled over on the crest */}
    <group position={[-17, 3.6, ZF - 10]} rotation={[0.18, -0.9, -0.22]}><Model name="cor_brig" force L={26} /></group>
    <Crowd n={9} t={t} seed={7} area={[-4, 4, ZF + 6, ZF + 24]} action="walk" ry={0} run />
    <Family at={[-5.5, 0, ZF + 14]} ry={0.4} seed={9} n={3} fear />
    <Family at={[6, 0, ZF + 18]} ry={-0.5} seed={10} n={3} fear />
    <Rain c={[0, 0, ZF + 18]} />
  </>;
};

// ---------- 3. after: everything under water; survivors on the high brick house ----------
const AfterScene: React.FC<SceneProps> = ({ ka, t }) => {
  const storm = useStorm(ka);
  if (!storm) return null;
  const top = HOUSE.p[1] + HOUSE.h * 0.93;   // survivors stand on the roof/terrace line of the house model (tuned on the sheet)
  return <>
    <KalLight a={storm} at={[0, 0, 0, HOUSE.p[0], 3, HOUSE.p[2]]} az={2.2} span={90} sun={1.6} exposure={0.7} minEl={0.9} env={0.9} sky={0.7} />
    <Ground tint="#A99F8E" />
    <Town />
    <RealWater a={storm} y={2.8} z0={-400} z1={400} t={t} sun={new THREE.Vector3(0, 1, 0)} color="#5B5A44" />
    <group position={[-26, 1.2, BANK + 26]} rotation={[0, 0.9, 1.15]}><Model name="cor_brig" force L={26} /></group>
    <Crowd n={7} t={t} seed={13} area={[HOUSE.p[0] - 3.5, HOUSE.p[0] + 2.5, HOUSE.p[2] - 1.5, HOUSE.p[2] + 2]} action="idle" ry={0.6} y={top} />
    <Family at={[HOUSE.p[0] + 1.5, top, HOUSE.p[2] + 1.2]} ry={0.5} seed={4} n={3} fear />
    <group position={[0, top - 0.02, 0]} />
  </>;
};

// ---------- model check: every downloaded model side by side, to read sizes and facing ----------
const ModelsScene: React.FC<SceneProps> = ({ ka }) => {
  const day = ka.day ?? ka;
  const names = ["cor_brig", "cor_pinnace", "cor_palm1", "cor_palm2", "cor_palm3", "cor_hut2", "cor_hut3", "cor_arcade", "cor_house"];
  return <>
    <KalLight a={day} at={[0, 0, 0, 0, 2, 0]} az={2.1} span={120} sun={3.4} exposure={0.8} minEl={0.7} env={0.7} />
    <Ground />
    {names.map((n, i) => <Model key={n} name={n} force h={i < 2 ? undefined : 8} L={i < 2 ? 24 : undefined} p={[(i % 5) * 26 - 52, 0, i < 5 ? -20 : 14]} />)}
  </>;
};


// ---------- people check: the village women and children side by side, close, for the user to approve ----------
export const PEOPLE = ["cor_w_young", "cor_w_white", "cor_w_blue", "cor_w_orange", "cor_w_old", "cor_girl", "cor_boy"];
const PEOPLE_H: Record<string, number> = { cor_w_young: 1.55, cor_w_white: 1.55, cor_w_blue: 1.55, cor_w_orange: 1.55, cor_w_old: 1.5, cor_girl: 1.2, cor_boy: 1.25 };
const PeopleScene: React.FC<SceneProps> = ({ ka }) => {
  const day = ka.day ?? ka;
  return <>
    <KalLight a={day} at={[0, 0, 0, 0, 1, 0]} az={1.6} span={20} sun={3.2} exposure={0.85} minEl={0.6} env={0.8} />
    <Ground />
    {PEOPLE.map((n, i) => <Folk key={n} name={n} h={PEOPLE_H[n]} p={i < 4 ? [(i - 1.5) * 0.85, 0, -1.6] : [(i - 5) * 0.85, 0, 0.6]} ry={0} />)}
  </>;
};


// the port glide (8.5 s): from the dive's end high over the river, down to the rice porters, along the bank to the ship on the mud
const PORT_KEYS: [number, number[]][] = [[0, [14, 48, BANK + 46, 0, 0, BANK - 14, 52]], [3.4, [3.5, 2.4, BANK + 15, -5, 1.2, BANK - 6, 50]], [5.4, [10, 2.6, BANK - 2.5, 22, 2.0, BANK + 2, 50]], [7.0, [22, 2.1, BANK + 11, 31, 1.5, BANK + 4.5, 46]], [8.5, [28.6, 1.65, BANK + 9.4, 32.2, 1.3, BANK + 5.0, 36]]];
export const portCam = (t: number) => {
  let i = 0; while (i < PORT_KEYS.length - 2 && t > PORT_KEYS[i + 1][0]) i++;
  const [ta, A] = PORT_KEYS[i], [tb, B] = PORT_KEYS[i + 1], k = ss(ta, tb, t);
  return [...A.map((v, j) => v + (B[j] - v) * k), 0];
};
const PortCaps: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const beats: [number, number, string, string][] = [[0.3, 3.3, "CORINGA, 1787", "A BUSY SEA PORT"], [3.6, 5.8, "CLOTH AND RICE", "SHIPPED FROM HERE"], [6.0, 8.6, "SHIPS FROM ALL OVER THE BAY", "REPAIRED HERE"]];
  const b = beats.find(([a, z]) => t >= a && t < z); if (!b) return null;
  return <div style={{ opacity: Math.min(ss(b[0], b[0] + 0.25, t), 1 - ss(b[1] - 0.2, b[1], t)) }}><Cap2 small={b[2]} big={b[3]} /></div>;
};


// ---------- BATCH 3: the cyclone hits the same port (lines 4-7), one place, the weather changing around the camera ----------
// phase: "arrive" (6 days of NE gale: black sky, palms bent, boats hauled up), "rise" (20 May morning: water in the lanes,
// families pulled up onto roofs), "surge" (the sea rushing down a lane, low), "fall" (huts giving way together)
type Phase = "arrive" | "rise" | "surge" | "fall";
const LANE: Hut[] = HUTS.filter((h) => h.p[0] > 0 && h.p[0] < 16 && h.p[2] > BANK + 10).sort((a, b) => b.p[2] - a.p[2]);
const L0 = LANE[0] ?? HUTS[0];
const StormPort: React.FC<SceneProps & { ph: Phase; windK?: number }> = ({ ka, t, ph, windK }) => {
  const storm = useStorm(ka);
  const WL = ph === "arrive" ? -0.5 : ph === "rise" ? 0.9 : 2.2;
  const front = BANK + 30;
  const level = useMemo(() => (x: number, z: number) => {
    if (ph !== "surge") return WL + chop(x, z, t, ph === "arrive" ? 0.05 : 0.12);
    const d = z - (front + wob(x) * 0.5), k = 1 - ss(-1, 1.2, d);
    return 0.4 + (3.2 - 0.4) * k + 1.4 * Math.exp(-((d + 1.2) ** 2) / 1.8) + chop(x, z, t, 0.2);
  }, [t, ph]);
  const foam = useMemo(() => (x: number, z: number, y: number) => {
    const st = Math.sin(x * 0.8 + z * 0.5 - t * 3) * Math.sin(z * 0.7 - x * 0.2 + t) > 0.5 ? 1 : 0;
    if (ph !== "surge") return st * (ph === "arrive" ? 0 : 0.35);
    const d = z - (front + wob(x) * 0.5);
    return Math.max(ss(3.9, 4.5, y), ss(-0.3, 0.5, d) * (1 - ss(0.6, 1.5, d)), st * 0.45);
  }, [t, ph]);
  if (!storm) return null;
  const r = rnd(71), gust = windK ?? (ph === "arrive" ? 0.35 : 0.5), flash = Math.exp(-(((t - 1.5) / 0.07) ** 2));
  const fallK = ph === "fall" ? ss(0.4, 1.6, t) : 0;
  return <>
    <KalLight a={storm} at={[0, 0, 0, 0, 2, BANK + 10]} az={2.3} span={90} sun={1.2 + 3 * flash} exposure={0.58 + 0.3 * flash} minEl={0.9} env={0.9} sky={0.5 + 0.5 * flash} />
    <Ground tint="#9C9384" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, BANK + 3]} receiveShadow><planeGeometry args={[400, 8]} /><meshStandardMaterial color="#4F473A" roughness={0.5} /></mesh>
    {ph === "arrive" ? <RealWater a={storm} y={-0.5} z0={-400} z1={BANK - 1} t={t * 3} sun={new THREE.Vector3(0, 1, 0)} color="#3A4640" distortion={4} size={0.8} speed={4} /> : null}
    {ph !== "arrive" ? <SurgeWater ka={storm} t={t} x0={-70} x1={70} z0={BANK - 120} z1={BANK + 80} nx={ph === "surge" ? 260 : 160} level={level} foam={foam} color="#33433C" foamRep={7} /> : null}
    {/* huts: in "fall" three near ones go down together */}
    {HUTS.map((h, i) => { const near = ph === "fall" && LANE.slice(0, 3).includes(h); return <group key={i} position={[h.p[0], -2.4 * (near ? fallK : 0), h.p[2]]} rotation={[0.6 * (near ? fallK : 0), h.ry, (i % 2 ? -0.5 : 0.5) * (near ? fallK : 0)]}><Model name={h.m} force h={h.h} /></group>; })}
    {PALMS.map((p, i) => <group key={i} position={p} rotation={[0, 0, -gust - 0.08 * Math.sin(t * 2.6 + i)]}><Model name={["cor_palm1", "cor_palm2", "cor_palm3"][i % 3]} force h={10 + (i % 4) * 1.6} /></group>)}
    <Model name="cor_arcade" force L={34} p={[-22, 0, BANK + 5]} ry={0} />
    <Model name="cor_house" force h={HOUSE.h} p={HOUSE.p} ry={HOUSE.ry} />
    {/* ships rolling at anchor in the gale */}
    <group position={[-12, -1.7, BANK - 26]} rotation={[0.06 * Math.sin(t * 1.7), 0.12, 0.12 * Math.sin(t * 1.3)]}><CountryShip p={[0, 0, 0]} /></group>
    <group position={[24, -1.6, BANK - 34]} rotation={[0.05 * Math.sin(t * 1.5 + 1), -0.25, 0.14 * Math.sin(t * 1.2 + 2)]}><CountryShip p={[0, 0, 0]} L={24} /></group>
    {ph === "arrive" ? <>
      {/* men hauling the boats up the bank against the wind */}
      {[[-8, BANK + 2], [-1, BANK + 1.5], [6, BANK + 2.5]].map(([x, z], i) => <React.Fragment key={i}>
        <group position={[x, 0, z]} rotation={[0, 0.3 * (i - 1), 0]}><Model name="dowleswaram/models/country_boat" force L={9} /></group>
        {[0, 1, 2].map((j) => <Labourer key={j} action="pull" p={[x - 1.5 + j * 1.5, 0, z + 5.5 + j * 0.4]} ry={Math.PI} t={t} seed={i * 3 + j} />)}
      </React.Fragment>)}
      <Family at={[-3, 0, BANK + 16]} ry={0.2} seed={11} n={3} />
    </> : null}
    {ph === "rise" ? <>
      {/* families climbing onto the roofs: men on the ridge lifting, women and children below in the water */}
      {LANE.slice(0, 4).map((h, i) => <React.Fragment key={i}>
        <Folk name={i % 2 ? "cor_w_old" : "cor_w_young"} h={1.52} p={[h.p[0] - 0.6, h.h - 0.45, h.p[2] - 0.2]} ry={-1.0} arms={[1.3, -0.6]} />
        <Family at={[h.p[0] - 4.2, 0, h.p[2] + 1.5]} ry={-1.2} seed={30 + i} n={i % 2 ? 2 : 3} fear />
        <Folk name={i % 2 ? "cor_w_orange" : "cor_w_young"} h={1.52} p={[h.p[0] + 0.9, h.h - 0.45, h.p[2] + 0.4]} ry={-1.3} arms={[-0.7, 1.3]} />
      </React.Fragment>)}
    </> : null}
    {ph === "surge" ? Array.from({ length: 10 }, (_, i) => { const x = -3 + r() * 6, z = BANK + 34 + r() * 14; return <Labourer key={i} action="walk" p={[x, 0.4, z]} ry={(r() - 0.5) * 0.5} t={t} phase={i} seed={i + 50} speed={2.2} amp={1.6} prop={false} />; }) : null}
    {ph === "fall" ? LANE.slice(0, 3).map((h, i) => <group key={i} position={[h.p[0], h.h - 0.35 - 4 * ss(0.5, 1.6, t), h.p[2] + 3 * fallK]} rotation={[-1.3 * ss(0.3, 0.9, t), 0, (i % 2 ? 0.5 : -0.5) * fallK]}><Family at={[0, 0, 0]} ry={0.3} seed={40 + i} n={2} fear /></group>) : null}
    <Rain c={[0, 0, BANK + 30]} n={ph === "arrive" ? 600 : 900} w={40} />
  </>;
};
const StormArrive: React.FC<SceneProps> = (p) => <StormPort {...p} ph="arrive" />;
const StormRise: React.FC<SceneProps> = (p) => <StormPort {...p} ph="rise" />;
const StormSurge: React.FC<SceneProps> = (p) => <StormPort {...p} ph="surge" />;
const StormFall: React.FC<SceneProps> = (p) => <StormPort {...p} ph="fall" />;


// ---------- BATCH 4 (lines 8-9): the survivors, the eyewitness letter, the 1802 dock ----------
// the letter: William Parson, Ingeram, 7 June 1787 (Annual Register for 1788, pp. 238-241) - his own words
let letterTex: THREE.CanvasTexture | null = null;
function makeLetter() {
  if (letterTex) return letterTex;
  const c = document.createElement("canvas"); c.width = 1024; c.height = 1400; const g = c.getContext("2d")!;
  g.fillStyle = "#E8DBBA"; g.fillRect(0, 0, 1024, 1400);
  const r = rnd(5); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,90,40,${0.02 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1400, 20 + r() * 120, 10 + r() * 80, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "#3A2614"; g.font = "44px 'Segoe Script', 'Lucida Handwriting', cursive";
  const lines = ["Ingeram, 7th June 1787", "", "...I think the sea must have", "risen fifteen feet above", "its natural level...", "", "At Coringa, out of four", "thousand inhabitants,", "it is said, not more than", "twenty were saved.", "", "                    W. Parson"];
  lines.forEach((l, i) => g.fillText(l, 90, 150 + i * 92));
  g.strokeStyle = "rgba(170,40,20,0.75)"; g.lineWidth = 5; g.beginPath(); g.moveTo(90, 150 + 8 * 92 + 18); g.lineTo(700, 150 + 8 * 92 + 18); g.moveTo(90, 150 + 9 * 92 + 18); g.lineTo(520, 150 + 9 * 92 + 18); g.stroke();
  letterTex = new THREE.CanvasTexture(c); letterTex.colorSpace = THREE.SRGBColorSpace; letterTex.anisotropy = 8; return letterTex;
}
const LetterScene: React.FC<SceneProps> = ({ ka, dt, t }) => {
  const storm = useStorm(ka);
  const wood = useMemo(() => triMat(dt, "planks", 1.6, "#8A6A4A"), [dt]);
  const tex = useMemo(() => makeLetter(), []);
  if (!storm) return null;
  const flick = 1 + 0.08 * Math.sin(t * 23) + 0.05 * Math.sin(t * 37);
  return <>
    <KalLight a={storm} at={[0, 0, 0, 0, 0.8, 0]} az={2.6} span={6} sun={0.9} exposure={0.62} minEl={0.9} env={0.5} sky={0.4} />
    <mesh material={wood} position={[0, 0.74, 0]} receiveShadow castShadow><boxGeometry args={[1.8, 0.06, 1.0]} /></mesh>
    <mesh position={[0.05, 0.772, 0.05]} rotation={[-Math.PI / 2, 0, 0.08]} receiveShadow><planeGeometry args={[0.42, 0.575]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
    {/* inkpot, quill, candle */}
    <mesh position={[0.42, 0.81, -0.12]} castShadow><cylinderGeometry args={[0.035, 0.04, 0.07, 16]} /><meshStandardMaterial color="#1E2124" roughness={0.2} /></mesh>
    <mesh position={[0.36, 0.86, -0.06]} rotation={[0.2, 0, 0.9]} castShadow><coneGeometry args={[0.012, 0.32, 6]} /><meshStandardMaterial color="#EDE6D8" roughness={0.8} /></mesh>
    <mesh position={[-0.5, 0.86, -0.2]} castShadow><cylinderGeometry args={[0.028, 0.03, 0.18, 16]} /><meshStandardMaterial color="#EFE7D2" roughness={0.6} /></mesh>
    <mesh position={[-0.5, 0.975, -0.2]}><sphereGeometry args={[0.014, 10, 10]} /><meshBasicMaterial color="#FFC46B" /></mesh>
    <pointLight position={[-0.5, 1.02, -0.2]} intensity={1.8 * flick} distance={2.2} color="#FFB45E" />
    {/* the window behind: grey storm light, rain */}
    <mesh position={[0, 1.35, -0.75]}><planeGeometry args={[1.4, 1.0]} /><meshBasicMaterial color="#9AA3A8" /></mesh>
    <mesh material={wood} position={[0, 1.35, -0.77]}><boxGeometry args={[1.7, 1.3, 0.02]} /></mesh>
  </>;
};

// Roebuck's dock (Morris 1878 p.55): 155 ft long, 51 ft wide at the bottom, 76 ft at the top, gate 48 ft, drained by
// two steam-engines. Metres: 47.2 long, 15.5 / 23.2 wide, ~4.6 deep. Brick-lined basin, wooden gates on the river.
const DockScene: React.FC<SceneProps> = ({ ka, dt, t }) => {
  const day = ka.day ?? ka;
  const brick = useMemo(() => triMat(dt, "brick", 2.2, "#C8A890"), [dt]);
  const sand = useMemo(() => triMat(dt, "wetSand", 6, "#C9B48F"), [dt]);
  const plank = useMemo(() => triMat(dt, "planks", 1.8, "#7A5A3C"), [dt]);
  const brickD = useMemo(() => { const m = brick.clone(); m.onBeforeCompile = brick.onBeforeCompile; m.side = THREE.DoubleSide; return m; }, [brick]);
  const sandD = useMemo(() => { const m = triMat(dt, "riverbed", 4, "#7C6C55"); m.side = THREE.DoubleSide; return m; }, [dt]);
  const coping = useMemo(() => triMat(dt, "cutStone", 1.5, "#D8CDB8"), [dt]);
  const D = 4.6, L = 47.2, hb = 7.75, ht = 11.6, z0 = BANK, z1 = BANK + L;
  const wall = (pts: number[][]) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g; };
  const geos = useMemo(() => [
    wall([[-hb, -D, z0], [-hb, -D, z1], [-ht, 0, z1], [-ht, 0, z0]]),
    wall([[hb, -D, z1], [hb, -D, z0], [ht, 0, z0], [ht, 0, z1]]),
    wall([[-hb, -D, z1], [hb, -D, z1], [ht, 0, z1 + 3.9], [-ht, 0, z1 + 3.9]]),
    wall([[-hb, -D, z0], [hb, -D, z0], [hb, -D, z1], [-hb, -D, z1]]),
  ], []);
  const puff = (i: number) => { const k = ((t * 0.35 + i / 7) % 1); return <mesh key={i} position={[17 + k * 4, 15 + k * 9, BANK + 12 - k * 2]}><sphereGeometry args={[0.8 + k * 2.4, 12, 10]} /><meshStandardMaterial color="#8C8C88" transparent opacity={0.55 * (1 - k)} depthWrite={false} /></mesh>; };
  return <>
    <KalLight a={day} at={[0, 0, 0, 0, -2, BANK + 20]} az={2.0} span={70} sun={3.6} exposure={0.82} minEl={0.6} env={0.7} />
    {/* land around the basin (boxes, so the basin is a real hole) */}
    {[[-150, -ht, BANK, BANK + 200], [ht, 150, BANK, BANK + 200], [-ht, ht, z1 + 3.9, BANK + 200]].map(([xa, xb, za, zb], i) => <mesh key={i} material={sand} position={[(xa + xb) / 2, -3, (za + zb) / 2]} receiveShadow><boxGeometry args={[xb - xa, 6, zb - za]} /></mesh>)}
    {geos.map((g, i) => <mesh key={i} geometry={g} material={i === 3 ? sandD : brickD} receiveShadow castShadow />)}
    {/* dressed-stone coping along the top of the basin */}
    {[-1, 1].map((k) => <mesh key={k} material={coping} position={[k * (ht + 0.5), 0.15, (z0 + z1) / 2 + 2]} castShadow receiveShadow><boxGeometry args={[1.0, 0.3, L + 4]} /></mesh>)}
    <mesh material={coping} position={[0, 0.15, z1 + 4.4]} castShadow receiveShadow><boxGeometry args={[2 * ht + 2, 0.3, 1.0]} /></mesh>
    <RealWater a={day} y={-0.6} z0={-400} z1={BANK - 0.5} t={t} sun={new THREE.Vector3(0, 1, 0)} color="#4C5A46" />
    {/* the two gate leaves at the river end, closed */}
    {[-1, 1].map((k) => <mesh key={k} material={plank} position={[k * 5.8, -1.9, BANK - 0.4]} rotation={[0, k * 0.12, 0]} castShadow><boxGeometry args={[11.8, 5.6, 0.5]} /></mesh>)}
    {/* the ship in the dock on keel blocks, men at work on the floor */}
    {[-10, -4, 2, 8].map((dz, i) => <mesh key={i} material={plank} position={[0, -D + 0.3, BANK + 24 + dz]}><boxGeometry args={[1.6, 0.6, 0.8]} /></mesh>)}
    <group position={[0, -D + 0.55, BANK + 23]} rotation={[0, Math.PI / 2, 0]}><Model name="cor_pinnace" force L={24} /></group>
    {[[-4, BANK + 14], [4.5, BANK + 19], [-4.5, BANK + 28], [4, BANK + 33]].map(([x, z], i) => <Labourer key={i} action={i % 2 ? "hammer" : "carry"} p={[x, -D, z]} ry={x < 0 ? 1.5 : -1.5} t={t} seed={i + 3} />)}
    {Array.from({ length: 6 }, (_, i) => <Labourer key={i} action={i % 3 ? "carry" : "walk"} p={[-14 + (i % 3) * 1.6, 0, BANK + 8 + i * 5]} ry={Math.PI / 2} t={t} phase={i} seed={i + 30} />)}
    {/* the steam-engine house that drains the dock: brick block, tall stack, smoke */}
    <mesh material={brick} position={[17, 2.5, BANK + 12]} castShadow receiveShadow><boxGeometry args={[7, 5, 6]} /></mesh>
    <mesh material={plank} position={[17, 5.6, BANK + 12]} rotation={[0, 0, 0]} castShadow><boxGeometry args={[7.6, 0.3, 6.6]} /></mesh>
    <mesh material={brick} position={[19.5, 8, BANK + 12]} castShadow><cylinderGeometry args={[0.55, 0.8, 16, 14]} /></mesh>
    {Array.from({ length: 7 }, (_, i) => puff(i))}
    <mesh position={[12.2, -1.6, BANK + 12]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.35, 0.35, 5, 10]} /><meshStandardMaterial color="#2C2C2A" roughness={0.5} metalness={0.3} /></mesh>
    {PALMS.slice(0, 8).map((p, i) => <Model key={i} name={["cor_palm1", "cor_palm2", "cor_palm3"][i % 3]} force h={11 + (i % 3) * 1.6} p={[p[0] < 0 ? p[0] - 14 : p[0] + 14, 0, p[2] + 10]} ry={i} />)}
  </>;
};


// ---------- BATCH 5 (lines 10, 14): the night of 16 November 1839 ----------
// Hope Island lighthouse (built c.1816; keeper W. L. Pascal): the island under water by 8 pm, the sea "burst open the
// door", water ~2 ft inside, the lantern top wrenched off; at daybreak five corpses on the island (Pascal's log).
const Lighthouse: React.FC<{ dt: SceneProps["dt"]; lit: boolean; door: number }> = ({ dt, lit, door }) => {
  const plaster = useMemo(() => triMat(dt, "rubble", 2.5, "#E8E2D6"), [dt]);
  return <group>
    <mesh material={plaster} position={[0, 9, 0]} castShadow receiveShadow><cylinderGeometry args={[2.0, 3.0, 18, 28]} /></mesh>
    <mesh position={[0, 18.3, 0]} castShadow><cylinderGeometry args={[2.6, 2.6, 0.35, 28]} /><meshStandardMaterial color="#3A3D3E" roughness={0.6} metalness={0.4} /></mesh>
    <mesh position={[0, 19.6, 0]}><cylinderGeometry args={[1.4, 1.4, 2.2, 16]} /><meshStandardMaterial color={lit ? "#FFE7A8" : "#9FB1B8"} emissive={lit ? "#FFD27A" : "#000000"} emissiveIntensity={lit ? 3 : 0} transparent opacity={0.85} /></mesh>
    <mesh position={[0, 21.1, 0]} castShadow><coneGeometry args={[1.8, 1.4, 16]} /><meshStandardMaterial color="#2E3133" roughness={0.6} metalness={0.4} /></mesh>
    {lit ? <pointLight position={[0, 19.6, 0]} intensity={60} distance={70} color="#FFD58A" /> : null}
    {/* the door, burst open */}
    <mesh position={[0, 1.2, 3.0]}><boxGeometry args={[1.4, 2.4, 0.15]} /><meshStandardMaterial color="#0E0F10" /></mesh>
    <group position={[-0.7, 1.2, 3.05]} rotation={[0, -1.4 * door, 0]}><mesh position={[0.7, 0, 0]} castShadow><boxGeometry args={[1.4, 2.4, 0.12]} /><meshStandardMaterial color="#5A4330" roughness={0.9} /></mesh></group>
  </group>;
};
const NightScene: React.FC<SceneProps & { dawn?: boolean }> = ({ ka, dt, t, dawn }) => {
  const storm = useStorm(ka);
  const level = useMemo(() => (x: number, z: number) => (dawn ? 0.3 : 0.9) + chop(x, z, t, dawn ? 0.08 : 0.55) + (dawn ? 0 : 1.4 * Math.max(0, Math.sin(x * 0.07 + z * 0.11 - t * 2.4)) ** 6), [t, dawn]);
  const foam = useMemo(() => (x: number, z: number, y: number) => dawn ? 0.15 * (Math.sin(x * 0.9 + z * 0.4) > 0.8 ? 1 : 0) : Math.max(ss(1.6, 2.4, y), Math.sin(x * 0.8 + z * 0.4 - t * 3) * Math.sin(z * 0.6 - x * 0.2 + t) > 0.45 ? 0.6 : 0, Math.hypot(x, z - 0) < 5 ? 0.7 : 0), [t, dawn]);
  if (!storm) return null;
  const flash = dawn ? 0 : Math.exp(-(((t - 1.0) / 0.06) ** 2)) + 0.6 * Math.exp(-(((t - 1.25) / 0.05) ** 2));
  const a = dawn ? ka : storm;
  return <>
    <KalLight a={a} at={[0, 0, 0, 0, 2, 0]} az={dawn ? 3.6 : 2.3} span={60} sun={dawn ? 2.2 : 0.4 + 5 * flash} exposure={dawn ? 0.62 : 0.55 + 0.35 * flash} minEl={dawn ? 0.2 : 0.9} env={dawn ? 0.7 : 0.7} sky={dawn ? 0.8 : 0.42 + 0.6 * flash} />
    {dawn ? null : <hemisphereLight args={["#8C98A4", "#3A3C40", 0.35]} />}
    {/* the island: a low sand bank, the keeper's house gone (only its plinth), the tower */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.15, 0]} receiveShadow><circleGeometry args={[26, 40]} /><meshStandardMaterial color="#B9A98A" roughness={1} /></mesh>
    <mesh position={[9, 0.35, 4]} receiveShadow><boxGeometry args={[7, 0.5, 5]} /><meshStandardMaterial color="#9C8E78" roughness={1} /></mesh>
    <Lighthouse dt={dt} lit={!dawn} door={dawn ? 1 : 0.7 + 0.3 * Math.sin(t * 6)} />
    <SurgeWater ka={a} t={t} x0={-90} x1={90} z0={-140} z1={70} nx={180} level={level} foam={foam} color={dawn ? "#5B6658" : "#34423F"} foamRep={6} />
    {dawn ? <>{[[6, 9], [-8, 7], [12, -6]].map(([x, z], i) => <mesh key={i} position={[x, 0.45, z]} rotation={[0, i * 1.7, 0.1]} castShadow><boxGeometry args={[2.4, 0.15, 0.6]} /><meshStandardMaterial color="#6E5A40" roughness={1} /></mesh>)}
      {/* the morning after: five people lying still on the island (Pascal's log: five corpses at daybreak) - arms down, seen from a distance */}
      {[[-4.2, 11.5, 0.3, "m"], [-2, 13.8, -0.5, "w"], [0.4, 11.8, 1.2, "m"], [2.6, 14, 0.1, "w"], [4.6, 11.6, -1.0, "m"]].map(([x, z, ry, k], j) => <group key={"b" + j} position={[x as number, 0.5, z as number]} rotation={[0, ry as number, 0]}>
        {k === "m" ? <group rotation={[-Math.PI / 2, 0, 0]}><Labourer action="idle" p={[0, 0, 0]} t={0} seed={j + 11} prop={false} tint={{ dhoti: "#D8CDB8", turban: null }} /></group>
          : <Folk name={j % 2 ? "cor_w_orange" : "cor_w_young"} h={1.5} p={[0, 0, 0]} lean={-Math.PI / 2} arms={[1.35, 1.35]} />}
      </group>)}</> : null}
    {dawn ? null : <Rain c={[0, -2, 18]} n={900} w={36} />}
  </>;
};
const Night1839: React.FC<SceneProps> = (p) => <NightScene {...p} />;
const Dawn1839: React.FC<SceneProps> = (p) => <NightScene {...p} dawn />;
// ships thrown miles inland: a country ship lying on her side among the palms, the morning after
const JungleScene: React.FC<SceneProps> = ({ ka, t }) => {
  const r = rnd(81), q = rnd(82);
  return <>
    <KalLight a={ka.day ?? ka} at={[0, 0, 0, 0, 2, 0]} az={2.2} span={70} sun={3.0} exposure={0.7} minEl={0.5} env={0.7} sky={0.8} />
    <Ground tint="#6E5E48" />
    {/* the grove: palms all round and behind the ship, a few snapped by it */}
    {Array.from({ length: 40 }, (_, i) => { const a = q() * 6.28, d = 7 + q() * 45, x = Math.cos(a) * d, z = Math.sin(a) * d - 14; if (z > 12 && Math.abs(x) < 9) return null; return <group key={"g" + i} position={[x, 0, z]} rotation={[0, 0, (q() - 0.5) * 0.4]}><Model name={i % 3 ? "cor_palm1_lo" : "cor_palm2"} force h={9 + q() * 5} /></group>; })}
    {Array.from({ length: 14 }, (_, i) => <mesh key={"d" + i} position={[-8 + q() * 16, 0.12, 4 + q() * 10]} rotation={[0, q() * 6, 0.1]} castShadow><boxGeometry args={[1 + q() * 1.5, 0.12, 0.4]} /><meshStandardMaterial color={i % 2 ? "#6E5A40" : "#8E7552"} roughness={1} /></mesh>)}
    <group position={[0, 1.2, 0]} rotation={[0.1, 0.7, 1.05]}><CountryShip p={[0, 0, 0]} L={26} /></group>
    {Array.from({ length: 22 }, (_, i) => { const a = r() * 6.28, d = 9 + r() * 40; return <group key={i} position={[Math.cos(a) * d, 0, Math.sin(a) * d - 6]} rotation={[0, 0, (r() - 0.5) * 0.5]}><Model name={["cor_palm1", "cor_palm2", "cor_palm3"][i % 3]} force h={9 + r() * 5} /></group>; })}
    {Array.from({ length: 4 }, (_, i) => <Labourer key={i} action="walk" p={[-6 + i * 3.2, 0, 16 + r() * 3]} ry={Math.PI + (r() - 0.5)} t={t} seed={i + 70} speed={0.5} prop={false} />)}
    <Family at={[5, 0, 15]} ry={Math.PI - 0.5} seed={7} n={2} />
  </>;
};


// instanced copies of a library model (loaded once through loadFolk: centred, feet at 0, height 1)
const Instanced: React.FC<{ name: string; mats: number[][]; noShadow?: boolean; cols?: number[][] }> = ({ name, mats, noShadow, cols }) => {
  const [handle] = useState(() => delayRender(`inst ${name}`, { timeoutInMilliseconds: 180000 }));
  const [base, setBase] = useState<THREE.Group | null>(null);
  useEffect(() => { loadFolk(name).then(setBase); }, [name]);
  const meshes = useMemo(() => {
    if (!base) return null;
    return base.children.map((c) => { const m = c as THREE.Mesh, im = new THREE.InstancedMesh(m.geometry, m.material, mats.length); im.castShadow = !noShadow; im.receiveShadow = !noShadow; return im; });
  }, [base, mats.length, noShadow]);
  useEffect(() => { if (meshes) requestAnimationFrame(() => continueRender(handle)); }, [meshes, handle]);
  if (!meshes) return null;
  const M = new THREE.Matrix4();
  meshes.forEach((im) => { const C = new THREE.Color(); mats.forEach((a, i) => { M.fromArray(a); im.setMatrixAt(i, M); if (cols) im.setColorAt(i, C.setRGB(cols[i][0], cols[i][1], cols[i][2])); }); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; });
  return <>{meshes.map((im, i) => <primitive key={i} object={im} />)}</>;
};
const matOf = (x: number, y: number, z: number, ry: number, s: number, rx = 0, rz = 0) => { const o = new THREE.Object3D(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); o.updateMatrix(); return o.matrix.toArray(); };
// a mangrove forest on the tidal flats where Coringa stood, cut by winding creeks (for the drone shot)
const MANGROVE: number[][] = (() => { const r = rnd(123), o: number[][] = [];
  for (let i = 0; i < 3000 && o.length < 900; i++) { const x = (r() - 0.5) * 320, z = -60 + r() * 220;
    const creek = Math.abs(Math.sin(x * 0.025) * 30 + 20 - z) < 7 || Math.abs(Math.sin(z * 0.03 + 1) * 40 - x) < 6; if (creek) continue;
    o.push(matOf(x, 0, z, r() * 6, 4.5 + r() * 3.5)); } return o; })();

// ---------- BATCH 6 (line 11): the silted bay; trade moved to Kakinada (port on the horizon, today) ----------
const SiltScene: React.FC<SceneProps & { old?: boolean }> = ({ ka, dt, t, old }) => {
  const day = ka.day ?? ka;
  const mud = useMemo(() => triMat(dt, "riverbed", 5, "#8E8068"), [dt]);
  return <>
    <KalLight a={day} at={[0, 0, 0, 0, 0, -60]} az={2.0} span={150} sun={3.4} exposure={0.8} minEl={0.5} env={0.7} />
    <mesh material={mud} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 40]} receiveShadow><planeGeometry args={[400, 160]} /></mesh>
    <RealWater a={day} y={-0.05} z0={-1500} z1={-40} t={t} sun={new THREE.Vector3(0, 1, 0)} color="#5A6B5E" />
    {/* the old dock's brick edges poking out of the silt */}
    {[[-6, 30], [6, 30], [-6, 52], [6, 52]].map(([x, z], i) => <mesh key={i} material={triMat(dt, "brick", 2, "#B89A84")} position={[x, 0.2, z - 10]} castShadow><boxGeometry args={[0.8, 0.5, 18]} /></mesh>)}
    <group position={[-10, 0.1, 8]} rotation={[0.04, 0.9, 0.08]}><Model name="dowleswaram/models/country_boat" force L={8} /></group>
    <Labourer action="pull" p={[-6, 0, 12]} ry={Math.PI + 0.5} t={t} seed={3} />
    {/* Kakinada port today across the bay: cranes, a bulk carrier, a stack */}
    {old ? <group position={[-60, -1.6, -420]} rotation={[0, 0.3, 0.02]}><CountryShip p={[0, 0, 0]} L={30} /></group> : <>{[-120, -70, -20, 30].map((x, i) => <Model key={i} name="crane" force h={48} p={[x, 0, -620]} ry={Math.PI / 2} />)}
    <Model name="ship" force L={190} p={[-40, -1, -560]} ry={0.1} />
    <Model name="stack" force h={70} p={[90, 0, -700]} /></>}
    {Array.from({ length: 10 }, (_, i) => <Model key={i} name={["tree2", "tree3", "tree4"][i % 3]} h={2.2 + (i % 3) * 0.6} p={[-60 + i * 12, 0, -20 - (i % 2) * 6]} />)}
  </>;
};

// ---------- BATCH 7 (line 12): the question, the end card ----------
const EndScene: React.FC<SceneProps> = ({ ka, t }) => {
  const storm = useStorm(ka);
  if (!storm) return null;
  return <>
    <KalLight a={storm} at={[0, 0, 0, 0, 0, -40]} az={2.3} span={120} sun={0.6} exposure={0.3} minEl={0.9} env={0.5} sky={0.3} />
    <RealWater a={storm} y={0} z0={-2000} z1={60} t={t * 2} sun={new THREE.Vector3(0, 1, 0)} color="#111A1E" distortion={4} size={0.6} speed={3} />
  </>;
};
const EndCard: React.FC = () => <div style={{ position: "absolute", inset: 0, fontFamily: "Inter, Geist, sans-serif", textAlign: "center", color: "#fff" }}>
  <div style={{ position: "absolute", left: 0, right: 0, top: 520, fontSize: 44, fontWeight: 800, letterSpacing: 2, opacity: 0.9 }}>THE INTERNET SAYS</div>
  <div style={{ position: "absolute", left: 0, right: 0, top: 590, fontSize: 190, fontWeight: 900, color: "#FF5A1F", letterSpacing: -4, textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>3,00,000?</div>
  <svg width={1080} height={180} style={{ position: "absolute", left: 0, top: 860 }}>{[0, 1, 2].map((i) => <path key={i} d={`M${240 + i * 220},150 C${280 + i * 220},40 ${360 + i * 220},20 ${400 + i * 220},90 C${380 + i * 220},70 ${350 + i * 220},80 ${340 + i * 220},150 Z`} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.9} />)}</svg>
  <div style={{ position: "absolute", left: 0, right: 0, top: 1070, fontSize: 52, fontWeight: 800 }}>WHAT REALLY HAPPENED?</div>
  <div style={{ position: "absolute", left: 0, right: 0, top: 1140, fontSize: 40, fontWeight: 600, opacity: 0.85 }}>THE THREE WAVES?</div>
  <div style={{ position: "absolute", left: 140, right: 140, top: 1300, padding: "26px 0", borderRadius: 24, background: "#FF5A1F", fontSize: 50, fontWeight: 900 }}>FULL STORY → LONG VIDEO</div>
</div>;


// a country ship carried off the river by the surge and flung into the palm grove (1839: "every vessel in the river,
// and miles up, are on shore and in the jungle")
const ThrowScene: React.FC<SceneProps> = ({ ka, t }) => {
  const storm = useStorm(ka);
  const F = BANK + 24;
  const level = useMemo(() => (x: number, z: number) => { const d = z - (F + wob(x) * 0.6), k = 1 - ss(-1.2, 1.4, d); return 0.2 + 3.6 * k + 2.2 * Math.exp(-((d + 1.6) ** 2) / 2.4) + chop(x, z, t, 0.3); }, [t]);
  const foam = useMemo(() => (x: number, z: number, y: number) => { const d = z - (F + wob(x) * 0.6); return Math.max(ss(5.0, 5.8, y), ss(-0.3, 0.6, d) * (1 - ss(0.6, 1.6, d)), (Math.sin(x * 0.8 + z * 0.5 - t * 3) * Math.sin(z * 0.7 - x * 0.2 + t) > 0.5 ? 0.5 : 0)); }, [t]);
  if (!storm) return null;
  const r = rnd(91);
  return <>
    <KalLight a={storm} at={[0, 0, 0, 0, 3, F]} az={2.3} span={80} sun={1.4} exposure={0.62} minEl={0.9} env={0.9} sky={0.6} />
    <Ground tint="#9C9384" />
    <SurgeWater ka={storm} t={t} x0={-70} x1={70} z0={BANK - 120} z1={F + 30} nx={240} level={level} foam={foam} color="#30413B" foamRep={7} />
    {/* the grove: palms bent by the gale, some already snapped by the ship */}
    {Array.from({ length: 26 }, (_, i) => { const x = -36 + r() * 72, z = F + 9 + r() * 30, snap = Math.abs(x + 4) < 7 && z < F + 14; return <group key={i} position={[x, 0, z]} rotation={[snap ? 1.1 : 0.1, 0, snap ? 0.4 : -0.3 - 0.1 * r()]}><Model name={["cor_palm1", "cor_palm2", "cor_palm3"][i % 3]} force h={10 + r() * 4} /></group>; })}
    {/* the ship riding the crest, bow-first into the trees, heeled over */}
    <group position={[-2, 4.6, F + 1]} rotation={[0.22, -1.1, 0.3]}><CountryShip p={[0, 0, 0]} L={26} /></group>
    {[-10, 4, 12].map((x, i) => <Splash key={i} p={[x, 4.6, F - 0.6]} r={2.6} t={t + i} seed={i + 9} mist={1.3} />)}
    <Rain c={[0, 0, F + 30]} n={700} w={40} />
  </>;
};
// the ending: Kakinada today at sunrise - mangroves where Coringa stood, the port on the horizon
const TodayScene: React.FC<SceneProps> = ({ ka, dt, t }) => {
  const mud = useMemo(() => triMat(dt, "wetSand", 5, "#7A6E58"), [dt]);
  return <>
    <KalLight a={ka} at={[0, 0, 0, 0, 0, -80]} az={3.3} span={150} sun={2.6} exposure={0.7} minEl={0.18} env={0.8} sky={0.9} />
    <mesh material={mud} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 40]} receiveShadow><planeGeometry args={[400, 160]} /></mesh>
    <RealWater a={ka} y={-0.05} z0={-1500} z1={-30} t={t} sun={new THREE.Vector3(0, 1, 0)} color="#556A62" />
    <Instanced name="tree4" mats={MANGROVE} noShadow />
    {[-120, -70, -20, 30].map((x, i) => <Model key={i} name="crane" force h={48} p={[x, 0, -620]} ry={Math.PI / 2} />)}
    <Model name="ship" force L={190} p={[-40, -1, -560]} ry={0.1} />
    <group position={[8, 0.1, 10]} rotation={[0, 0.6, 0.05]}><Model name="dowleswaram/models/country_boat" force L={8} /></group>
    <Labourer action="pull" p={[12, 0, 13]} ry={Math.PI + 0.6} t={t} seed={5} />
  </>;
};
// long video: the mangroves at high tide (Coringa sanctuary today: trees standing in tidal water, creeks to the sea)
const TodayWet: React.FC<SceneProps> = (p) => <><TodayScene {...p} /><RealWater a={p.ka} y={0.35} z0={-40} z1={140} x0={-220} x1={220} t={p.t} sun={new THREE.Vector3(0, 1, 0)} color="#4C5A4A" /></>;
// long video: Coringa today = a dense mangrove forest to the horizon (no open water, no port). Jittered grid that widens
// with distance (only what the camera sees), ~2,100 instanced tree4 (6k tris each, no shadows), each a slightly different green.
const DENSE = (() => { const r = rnd(321), m: number[][] = [], c: number[][] = [];
  for (let z = 175, row = 0; z > -900; row++) { const sp = 4.4 + (175 - z) * 0.03, hw = 50 + (175 - z) * 0.62;
    for (let x = -hw + (row % 2) * sp * 0.5; x < hw; x += sp * (0.7 + r() * 0.6)) {
      const clump = 0.5 + 0.5 * Math.sin(x * 0.045 + Math.sin(z * 0.03) * 2) * Math.sin(z * 0.05 + x * 0.01);   // patches of taller trees
      const s = (6.2 + r() * 3.4 + clump * 2.6) * (1 + (175 - z) * 0.0012);
      m.push(matOf(x + (r() - 0.5) * sp, -0.4 - r() * 1.2, z + (r() - 0.5) * sp, r() * 6.28, s, (r() - 0.5) * 0.16, (r() - 0.5) * 0.16));
      const g = 0.62 + r() * 0.38 + clump * 0.12, y = r(); c.push([g * (0.8 + y * 0.22), g * (0.96 + clump * 0.06), g * (0.7 + (1 - y) * 0.18)]); }
    z -= sp * (0.6 + r() * 0.3); }
  return { m, c }; })();
const MangroveDense: React.FC<SceneProps> = ({ ka, dt }) => {
  const mud = useMemo(() => triMat(dt, "wetSand", 6, "#2C3522"), [dt]);
  return <>
    <KalLight a={ka.day ?? ka} at={[0, 0, 0, 0, 0, -200]} az={2.6} span={300} sun={3.0} exposure={0.74} minEl={0.45} env={0.8} sky={0.9} />
    <mesh material={mud} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, -300]}><planeGeometry args={[2400, 1600]} /></mesh>
    <Instanced name="tree4" mats={DENSE.m} cols={DENSE.c} noShadow />
  </>;
};
const EndCard2: React.FC = () => <div style={{ position: "absolute", inset: 0, fontFamily: "Inter, Geist, sans-serif", textAlign: "center", color: "#fff" }}>
  <div style={{ position: "absolute", left: 0, right: 0, top: 640, fontSize: 46, fontWeight: 800, letterSpacing: 4, opacity: 0.85 }}>KORANGI · 1787 / 1839</div>
  <div style={{ position: "absolute", left: 0, right: 0, top: 710, fontSize: 120, fontWeight: 900, letterSpacing: -2, textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>Poortthi katha</div>
  <div style={{ position: "absolute", left: 170, right: 170, top: 900, padding: "24px 0", borderRadius: 24, background: "#FF5A1F", fontSize: 54, fontWeight: 900 }}>Long video lo →</div>
</div>;
const ThrowLook: React.FC<SceneProps> = (p) => <ThrowScene {...p} />;


// inside the Hope Island lighthouse that night: the sea ~2 ft deep inside, the door burst open, things floating
const LighthouseInside: React.FC<SceneProps> = ({ ka, dt, t }) => {
  const storm = useStorm(ka);
  const plaster = useMemo(() => { const m = triMat(dt, "rubble", 1.6, "#DCD5C6"); m.side = THREE.BackSide; return m; }, [dt]);
  const wood = useMemo(() => triMat(dt, "planks", 1.2, "#6B5034"), [dt]);
  if (!storm) return null;
  return <>
    <KalLight a={storm} at={[0, 0, 0, 0, 1, 0]} az={2.3} span={8} sun={0.6} exposure={0.5} minEl={0.9} env={0.4} sky={0.3} />
    <mesh material={plaster} position={[0, 4, 0]}><cylinderGeometry args={[2.4, 2.4, 8, 32, 1, true]} /></mesh>
    <mesh position={[0, 8, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[2.4, 32]} /><meshStandardMaterial color="#3A3632" side={THREE.DoubleSide} /></mesh>
    {Array.from({ length: 14 }, (_, i) => <mesh key={i} material={wood} position={[Math.cos(i * 0.45) * 1.7, 0.4 + i * 0.42, Math.sin(i * 0.45) * 1.7]} rotation={[0, -i * 0.45, 0]} castShadow><boxGeometry args={[1.2, 0.12, 0.45]} /></mesh>)}
    <SurgeWater ka={storm} t={t} x0={-2.6} x1={2.6} z0={-2.6} z1={2.6} nx={40} level={(x: number, z: number) => 0.62 + chop(x, z, t, 0.03)} foam={(x: number, z: number) => (z > 1.6 ? 0.6 : Math.sin(x * 6 + z * 5 + t * 3) > 0.85 ? 0.4 : 0)} color="#3E4A45" foamRep={1.2} />
    {/* the burst door: grey storm light pouring in */}
    <mesh position={[0, 1.2, 2.39]}><planeGeometry args={[1.2, 2.3]} /><meshBasicMaterial color="#C9D0D4" /></mesh>
    <pointLight position={[0, 1.4, 1.8]} intensity={6} distance={7} color="#C8D2DA" />
    {[[0.6, 0.66, 0.4], [-0.9, 0.66, -0.3]].map(([x, y, z], i) => <mesh key={i} material={wood} position={[x, y, z]} rotation={[0, i * 1.3, 0.05]}><boxGeometry args={[0.9, 0.08, 0.3]} /></mesh>)}
  </>;
};
// the open sea with storm clouds gathering far out (the closing questions)
const EndSea: React.FC<SceneProps> = ({ ka, t }) => {
  const storm = useStorm(ka);
  if (!storm) return null;
  return <>
    <KalLight a={storm} at={[0, 0, 0, 0, 0, -60]} az={2.3} span={150} sun={0.9} exposure={0.48} minEl={0.9} env={0.6} sky={0.75} />
    <RealWater a={storm} y={0} z0={-3000} z1={80} t={t * 2} sun={new THREE.Vector3(0, 1, 0)} color="#24343A" distortion={3.5} size={0.6} speed={2.5} />
  </>;
};


const EndCard3: React.FC = () => <div style={{ position: "absolute", inset: 0, fontFamily: "Inter, Geist, sans-serif", textAlign: "center", color: "#fff", background: "linear-gradient(rgba(0,0,0,0) 22%, rgba(8,10,12,0.55) 34%, rgba(8,10,12,0.55) 52%, rgba(0,0,0,0) 62%)" }}>
  <div style={{ position: "absolute", left: 90, right: 90, top: 640, fontSize: 48, fontWeight: 800, letterSpacing: 3, color: "#FF5A1F" }}>KORANGI · 1787 / 1839</div>
  <div style={{ position: "absolute", left: 90, right: 90, top: 712, fontSize: 112, fontWeight: 900, letterSpacing: -2, whiteSpace: "nowrap", textShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>Poortthi katha</div>
  <div style={{ position: "absolute", left: 90, right: 90, top: 880, fontSize: 52, fontWeight: 700, whiteSpace: "nowrap" }}>Repu saayantram · <span style={{ color: "#FF5A1F" }}>YouTube</span> lo</div>
</div>;


const WideCaps: React.FC = () => {
  const f = useCurrentFrame(), ts = (getInputProps() as { ts?: number[] }).ts, t = ts ? ts[Math.min(f, ts.length - 1)] : f / 30, k = (a: number, b: number) => Math.min(ss(a, a + 0.25, t), 1 - ss(b - 0.25, b, t));
  return <>
    {t < 3.2 ? <div style={{ opacity: k(0.1, 3.2) }}><SubTop top="MAY 1787 · KORANGI" /></div> : null}
    {t < 3.6 ? <div style={{ opacity: k(0.3, 3.6) }}><SubTop sub="Naalugu vela mandilo…" /></div> : <div style={{ opacity: k(3.6, 7.5) }}><SubTop sub="*iravai mandhe* migilaaru." /></div>}
  </>;
};


// Kakinada deep-water port today (daytime): a long quay with gantry cranes, two bulk carriers alongside, a tug
const PortTodayScene: React.FC<SceneProps> = ({ ka, t }) => {
  const day = ka.day ?? ka;
  return <>
    <KalLight a={day} at={[0, 0, 0, -30, 0, -600]} az={2.0} span={300} sun={3.4} exposure={0.78} minEl={0.6} env={0.7} />
    <RealWater a={day} y={0} z0={-3000} z1={400} t={t} sun={new THREE.Vector3(0, 1, 0)} color="#4E6A66" />
    <mesh position={[-20, 3, -650]} receiveShadow castShadow><boxGeometry args={[700, 6, 60]} /><meshStandardMaterial color="#9E9A92" roughness={0.9} /></mesh>
    {[-200, -140, -80, -20, 40, 100].map((x, i) => <Model key={i} name="crane" force h={52} p={[x, 6, -640]} ry={Math.PI / 2} />)}
    <Model name="ship" force L={200} p={[-110, -1, -600]} ry={0.02} />
    <Model name="ship" force L={170} p={[90, -1, -598]} ry={-0.02} />
    <Model name="stack" force h={70} p={[200, 6, -680]} />
    <group position={[-30 + 4 * t, 0, -520]}><Model name="b_tug" force L={30} ry={Math.PI / 2} /></group>
  </>;
};

export const CORINGA_RE_LOOKS: DowLook[] = [
  // LONG video 16:9 test frames (render with the DowLookWide composition)
  { id: "lv-port", Scene: PortDive, cam: [30, 46, BANK + 78, -4, 0, BANK - 14, 34, 0], t: 2, sky: "day", haze: [200, 1300], hazeColor: "#E1DCD2", glow: 0.05, overlay: <LCaps title={["CORINGA", "1787"]} sub="కోరంగి… ఒకప్పుడు తూర్పు తీరంలోనే పెద్ద ఓడరేవు." /> },
  { id: "lv-today", Scene: MangroveDense, cam: [0, 46, 200, 0, 2, -30, 34, 0], t: 2, sky: "day", haze: [260, 1300], hazeColor: "#AEB9BE", glow: 0.06, overlay: <LCaps title={["CORINGA", "TODAY"]} sub="ఇప్పుడు? ఇదంతా మడ అడవి." /> },
  { id: "lv-surge", Scene: WideClipScene, cam: wideCam(1.2).map((v, i) => (i === 6 ? v * 0.62 : v)), t: 1.2, haze: [80, 520], hazeColor: "#7A8286", glow: 0.03, overlay: <LCaps top="20 మే 1787" sub="అసలు ఇంత పెద్ద రేవు… *ఎలా మాయమైంది?*" /> },
  { id: "f01", Scene: WideClipScene, cam: [NEAR_FAM.x + 1.3, NEAR_FAM.h + 1.25, NEAR_FAM.z + 3.6, NEAR_FAM.x, NEAR_FAM.h + 0.95, NEAR_FAM.z, 38, 0], t: 0.15, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop top="MAY 1787 · KORANGI" sub="Naalugu vela mandilo…" /> },
  { id: "f02", Scene: WideClipScene, cam: wideCam(0.5), camFn: wideCam, t: 0.5, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop sub="Naalugu vela mandilo…" /> },
  { id: "f03", Scene: WideClipScene, cam: wideCam(2.0), camFn: wideCam, t: 2.0, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop sub="*iravai mandhe* migilaaru." /> },
  { id: "f04", Scene: WideClipScene, cam: wideCam(4.2), camFn: wideCam, t: 4.2, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop sub="*iravai mandhe* migilaaru." /> },
  { id: "f08", Scene: PortDive, cam: [14, 48, BANK + 46, 0, 0, BANK - 14, 52, 0], t: 2, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, overlay: <SubTop top="KORANGI · 1787" sub="Okappudu Korangi *pedda revu*." /> },
  { id: "f09", Scene: PortRice, cam: [33.6, 1.3, BANK + 7.4, 31, 1.2, BANK + 5.1, 36, 0], t: 2.3, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, overlay: <SubTop sub="*Pedda odalu* baagu chese chotu…" /> },
  { id: "f10", Scene: PortMud, cam: [28.6, 1.65, BANK + 9.4, 32.2, 1.3, BANK + 5.0, 36, 0], t: 2, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, overlay: <SubTop sub="…*idhokkate*." /> },
  { id: "f11", Scene: PortRice, cam: [3.5, 2.4, BANK + 15, -5, 1.2, BANK - 6, 50, 0], t: 2, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, overlay: <SubTop sub="Injaram *battalu*… *vadla basthaalu*…" /> },
  { id: "f12", Scene: PortRice, cam: [-5.5, 1.9, BANK - 1.2, -8, 0.7, BANK - 5.4, 42, 0], t: 2, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, overlay: <SubTop sub="…ee *revu nunche* odallo vellevi." /> },
  { id: "f13", Scene: PortRice, cam: [1.5, 1.7, BANK + 1.8, -4, 1.5, BANK + 8, 46, 0], t: 2, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, overlay: <SubTop sub="…ee *revu nunche* odallo vellevi." /> },
  { id: "f14", Scene: PortRice, cam: [2, 1.7, BANK + 30, 0, 1.4, BANK + 14, 46, 0], t: 2, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, overlay: <SubTop top="4,000 PEOPLE" /> },
  { id: "f15", Scene: StormArrive, cam: [8, 3.0, BANK + 6, -6, 2.6, BANK - 24, 54, 0], t: 1, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop top="MAY 1787" sub="1787 May… *thufaanu gaali*…" /> },
  { id: "f16", Scene: StormArrive, cam: [10, 2.2, BANK - 2, 24, 3, BANK - 34, 46, 0], t: 1.3, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop sub="…*aaru rojulu* aagakunda veechindhi." /> },
  { id: "f17", Scene: StormArrive, cam: [-4, 2, BANK - 1, -12, 3, BANK - 26, 40, 0], t: 1.6, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop sub="…*aaru rojulu* aagakunda veechindhi." /> },
  { id: "f18", Scene: StormArrive, cam: [10.5, 1.5, BANK + 11.5, 6, 1.0, BANK + 7, 44, 0], t: 1, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop sub="…*aaru rojulu* aagakunda veechindhi." /> },
  { id: "f19", Scene: StormRise, cam: [0.5, 3.4, L0.p[2] + 9, L0.p[0], 3.0, L0.p[2] - 1, 46, 0], t: 1, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop top="20 MAY · 9 AM" sub="May 20… *samudhram perigindhi*." /> },
  { id: "f20", Scene: StormRise, cam: [L0.p[0] - 10, 1.6, L0.p[2] + 8, L0.p[0], 1.0, L0.p[2], 46, 0], t: 1, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop sub="May 20… *samudhram perigindhi*." /> },
  { id: "f21", Scene: StormRise, cam: [L0.p[0] - 3.5, 4.6, L0.p[2] + 4, L0.p[0], 4.3, L0.p[2], 42, 0], t: 1, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop sub="Janam *paikappula meedhaki* ekkaaru." /> },
  { id: "f22", Scene: StormRise, cam: [L0.p[0] - 9, 2.5, L0.p[2] + 6, L0.p[0], 2.4, L0.p[2], 46, 0], t: 1, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, tags: [{ t: "15 FT · 4.6 M", at: [L0.p[0] - 2.5, 4.6, L0.p[2] + 2.5], k: "big" }], overlay: <SubTop top="11 AM" sub="Padakondu gantalaki… *15 adugulu*." /> },
  { id: "f23", Scene: StormSurge, cam: [0.5, 2.0, BANK + 62, -1, 2.8, BANK + 24, 58, 0], t: 1, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop sub="Samudhram *ooru meedhaki* dhoosukochindhi." /> },
  { id: "f24", Scene: StormFall, cam: [L0.p[0] - 4, 3.5, L0.p[2] + 7, L0.p[0], 2.5, L0.p[2], 46, 0], t: 0.6, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop sub="Anni illu… *okesaari*…" /> },
  { id: "f25", Scene: StormFall, cam: [-1, 7.5, L0.p[2] + 20, L0.p[0] * 0.7, 2.0, L0.p[2] - 6, 52, 0], t: 0.8, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop sub="…*koolipoyaayi*." /> },
  { id: "f26", Scene: AfterScene, cam: [HOUSE.p[0] + 12, 6.5, HOUSE.p[2] + 30, HOUSE.p[0] + 2, 3.2, HOUSE.p[2] + 10, 48, 0], t: 1, haze: [80, 500], hazeColor: "#A3A7A6", glow: 0.03, overlay: <SubTop top="20 MAY 1787" sub="Akkade unna oka *aanglEyudu* raasaadu…" /> },
  { id: "f27", Scene: LetterScene, cam: [-0.02, 1.95, 0.78, 0.02, 0.77, -0.02, 40, 0], t: 1, glow: 0.12, overlay: <SubTop top="INGERAM · 7 JUNE 1787" sub="…*iravai mandhe* bathikaarani." /> },
  { id: "f28", Scene: AfterScene, cam: [HOUSE.p[0] + 16, 13, HOUSE.p[2] + 20, HOUSE.p[0] - 1, 7, HOUSE.p[2], 50, 0], t: 1, haze: [80, 500], hazeColor: "#A3A7A6", glow: 0.03, overlay: <SubTop sub="Naalugu vela mandilo… *iravai mandhe*." /> },
  { id: "f29", Scene: DockScene, cam: [9, 8.5, BANK - 16, -1, -3, BANK + 22, 52, 0], t: 2, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, overlay: <SubTop top="1802" sub="Korangi *malli lechindhi*." /> },
  { id: "f30", Scene: DockScene, cam: [0.01, 62, BANK + 24, 0, -4, BANK + 23.6, 50, 0], t: 2, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, tags: [{ t: "155 FT", at: [13.5, 0, BANK + 23], k: "big" }, { t: "76 FT", at: [0, 0, BANK + 50], k: "big" }], overlay: <SubTop top="ROEBUCK DOCK · 1802" sub="1802 lo *kottha dock* kattaaru…" /> },
  { id: "f31", Scene: DockScene, cam: [10, 3, BANK + 24, 17, 6, BANK + 12, 48, 0], t: 2, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, overlay: <SubTop top="STEAM PUMPS" sub="…*odalu malli* vachaayi." /> },
  { id: "f32", Scene: DockScene, cam: [-6, -2.6, BANK + 8, -2, -2.8, BANK + 16, 50, 0], t: 2, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, overlay: <SubTop sub="…*odalu malli* vachaayi." /> },
  { id: "f33", Scene: Night1839, cam: [7, 3.2, 30, -1, 9, 0, 50, 0], t: 1.6, haze: [40, 320], hazeColor: "#4E585D", glow: 0.1, overlay: <SubTop top="16 NOV 1839" sub="Kaani 1839, *November 16* raathri…" /> },
  { id: "f34", Scene: Night1839, cam: [5.5, 3.6, 12, 0, 1.6, 3, 46, 0], t: 1.0, haze: [40, 320], hazeColor: "#4E585D", glow: 0.1, overlay: <SubTop top="HOPE ISLAND" sub="Lighthouse *thalupu baddhalaindhi*." /> },
  { id: "f35", Scene: LighthouseInside, cam: [-1.2, 1.5, -1.4, 0.2, 1.0, 1.8, 62, 0], t: 1, glow: 0.08, overlay: <SubTop sub="Lighthouse *thalupu baddhalaindhi*." /> },
  { id: "f36", Scene: Dawn1839, cam: [5, 6.5, 30, 0, 3.0, 4, 48, 0], t: 2, haze: [60, 500], hazeColor: "#C7B8A6", glow: 0.06, overlay: <SubTop top="17 NOV · DAWN" sub="Thellaaresariki… *aidhu shavaalu*." /> },
  { id: "f37", Scene: ThrowLook, cam: [26, 5.5, (BANK + 24) + 14, -2, 4.6, (BANK + 24) + 1, 50, 0], t: 1, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <SubTop sub="Odalni *maila dhooram* visiresindhi." /> },
  { id: "f38", Scene: JungleScene, cam: [8, 4.5, 40, -1, 3.5, 0, 50, 0], t: 2, haze: [60, 500], hazeColor: "#C7B8A6", glow: 0.06, overlay: <SubTop sub="…*adavilloki*." /> },
  { id: "f39", Scene: SiltScene, cam: [4, 5, 40, -6, 2, -60, 46, 0], t: 2, sky: "day", haze: [200, 1600], hazeColor: "#CFD7DC", glow: 0.04, overlay: <SubTop sub="Korangi *malli levaledhu*." /> },
  { id: "f40", Scene: SiltScene, cam: [-4, 1.5, 16, -10, 0.6, 8, 44, 0], t: 2, sky: "day", haze: [200, 1600], hazeColor: "#CFD7DC", glow: 0.04, overlay: <SubTop sub="*Isuka* revuni moosesindhi…" /> },
  { id: "f41", Scene: SiltScene, cam: [4, 1.4, 34, 6, 0.2, 20, 44, 0], t: 2, sky: "day", haze: [200, 1600], hazeColor: "#CFD7DC", glow: 0.04, overlay: <SubTop sub="…vyaapaaram *Kakinada ki* maaripoyindhi." /> },
  { id: "f42", Scene: PortTodayScene, cam: [-20, 24, -330, -40, 14, -620, 46, 0], t: 2, haze: [400, 3000], hazeColor: "#CFD7DC", glow: 0.06, overlay: <SubTop top="KAKINADA · TODAY" sub="Ee roju *Kakinada port*… Korangi koolipoyaake edhigindhi." /> },
  { id: "f43a", Scene: PortDive, cam: [24, 42, BANK + 64, -4, 0, BANK - 12, 52, 0], t: 2, sky: "day", haze: [180, 1200], hazeColor: "#E1DCD2", glow: 0.05, overlay: <SubTop top="KORANGI · 1787" /> },
  { id: "f43", Scene: TodayScene, cam: [10, 85, 120, 0, 0, 30, 48, 0], t: 2, haze: [220, 1800], hazeColor: "#E3CDB4", glow: 0.06, overlay: <SubTop sub="Aa ooru… ippudu *mada adavulu*." /> },
  { id: "f44", Scene: WideClipScene, cam: wideCam(6.5), camFn: wideCam, t: 6.5, haze: [80, 520], hazeColor: "#7A8286", glow: 0.04, overlay: <SubTop sub="Asalu… *deshamlone athipedda* vinaashanam idhenaa?" /> },
  { id: "f45", Scene: AfterScene, cam: [HOUSE.p[0] + 9, 8.5, HOUSE.p[2] + 12, HOUSE.p[0], 6.5, HOUSE.p[2], 46, 0], t: 3, haze: [80, 500], hazeColor: "#A3A7A6", glow: 0.04, overlay: <SubTop sub="*Entha mandhi* chanipoyaaru?" /> },
  { id: "f46", Scene: PortDive, cam: [-30, 34, BANK + 70, 2, 0, BANK - 10, 54, 0], t: 2, sky: "day", haze: [180, 1200], hazeColor: "#E1DCD2", glow: 0.05, overlay: <EndCard3 /> },
  { id: "hk-0", Scene: WideClipScene, cam: wideCam(0.3), camFn: wideCam, t: 0.3, haze: [80, 520], hazeColor: "#7A8286", glow: 0.03, label: "MAY 1787 · CORINGA", cap: <>Naalugu vela mandilo…</> },
  { id: "hk-1", Scene: WideClipScene, cam: wideCam(2.0), camFn: wideCam, t: 2.0, haze: [80, 520], hazeColor: "#7A8286", glow: 0.03, cap: <>Naalugu vela mandilo… <O>iravai mandhe</O></> },
  { id: "hk-2", Scene: WideClipScene, cam: wideCam(4.2), camFn: wideCam, t: 4.2, haze: [80, 520], hazeColor: "#7A8286", glow: 0.03, cap: <><O>iravai mandhe</O> migilaaru.</> },
  { id: "b5-throw", Scene: ThrowLook, cam: [14, 3.4, BANK + 62, -4, 4.4, BANK + 20, 52, 0], t: 1, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, cap: <>Odalni <O>maila dhooram</O> adavilloki visiresindhi.</> },
  { id: "b7-today", Scene: TodayScene, cam: [4, 6, 40, -6, 2, -80, 46, 0], t: 2, haze: [220, 1800], hazeColor: "#E3CDB4", glow: 0.06, label: "2025 · KAKINADA", cap: <>Montha thufaanu… <O>76 vela mandhini</O> mundhe tharalinchaaru.</> },
  { id: "b5-night", Scene: Night1839, cam: [7, 3.2, 30, -1, 9, 0, 50, 0], t: 1.6, haze: [40, 300], hazeColor: "#0B1014", glow: 0.15, label: "16 NOV 1839", cap: <>Kaani 1839 lo… <O>samudhram malli vachindhi</O>.</> },
  { id: "b5-door", Scene: Night1839, cam: [5.5, 3.6, 12, 0, 1.6, 3, 46, 0], t: 1.0, haze: [30, 200], hazeColor: "#0B1014", glow: 0.15, label: "HOPE ISLAND LIGHTHOUSE", cap: <>Lighthouse <O>thalupu baddhalaindhi</O>.</> },
  { id: "b5-dawn", Scene: Dawn1839, cam: [10, 4, 34, 0, 5, 0, 50, 0], t: 2, haze: [60, 500], hazeColor: "#C7B8A6", glow: 0.06, cap: <>Thellaaresariki… aa dheevi meedha <O>aidhu shavaalu</O>.</> },
  { id: "b5-jungle", Scene: JungleScene, cam: [8, 4.5, 40, -1, 3.5, 0, 50, 0], t: 2, haze: [60, 500], hazeColor: "#C7B8A6", glow: 0.06, label: "THE MORNING AFTER", cap: <>Odalu… <O>adavilo</O> padi unnaayi.</> },
  { id: "b6-silt", Scene: SiltScene, cam: [4, 5, 40, -6, 2, -60, 46, 0], t: 2, sky: "day", haze: [200, 1600], hazeColor: "#CFD7DC", glow: 0.04, cap: <>Korangi <O>malli levaledhu</O>… vyaapaaram Kakinada ki maaripoyindhi.</> },
  { id: "b7-end", Scene: EndScene, cam: [0, 30, 30, 0, 0, -10, 50, 0], t: 2, haze: [60, 600], hazeColor: "#0E1418", glow: 0.04, overlay: <EndCard2 /> },
  { id: "b4-survivors", Scene: AfterScene, cam: [HOUSE.p[0] + 16, 13, HOUSE.p[2] + 20, HOUSE.p[0] - 1, 7, HOUSE.p[2], 50, 0], t: 1, haze: [80, 500], hazeColor: "#A3A7A6", glow: 0.03, cap: <>Naalugu vela mandilo… <O>iravai mandhe</O> bathikaaru.</> },
  { id: "b4-letter", Scene: LetterScene, cam: [-0.02, 1.95, 0.78, 0.02, 0.77, -0.02, 40, 0], t: 1, glow: 0.12, label: "INGERAM · 7 JUNE 1787", cap: <>Akkade unna oka aanglEyudu <O>raasaadu</O>.</> },
  { id: "b4-dock", Scene: DockScene, cam: [9, 8.5, BANK - 16, -1, -3, BANK + 22, 52, 0], t: 2, sky: "day", haze: [150, 900], hazeColor: "#D9DEE0", glow: 0.04, label: "1802", cap: <>Korangi malli lechindhi… <O>kottha dock</O> kattaaru.</> },
  { id: "st-arrive", Scene: StormArrive, cam: [2, 3.4, BANK + 22, -4, 2.6, BANK - 20, 54, 0], t: 1, haze: [60, 420], hazeColor: "#6E777B", glow: 0.03, label: "MAY 1787", cap: <>Thufaanu gaali… <O>aaru rojulu</O> aagakunda veechindhi.</> },
  { id: "st-rise", Scene: StormRise, cam: [0.5, 3.4, L0.p[2] + 9, L0.p[0], 3.0, L0.p[2] - 1, 46, 0], t: 1, haze: [50, 360], hazeColor: "#6E777B", glow: 0.03, label: "20 MAY · 9 AM", cap: <>Samudhram perigindhi… janam <O>paikappula meedhaki</O> ekkaaru.</> },
  { id: "st-surge", Scene: StormSurge, cam: [0.5, 2.0, BANK + 62, -1, 2.8, BANK + 24, 58, 0], t: 1, haze: [40, 300], hazeColor: "#6E777B", glow: 0.03, label: "11 AM", cap: <>Samudhram <O>padhihenu adugulu</O> lechi dhoosukochindhi.</> },
  { id: "st-fall", Scene: StormFall, cam: [-1, 7.5, L0.p[2] + 20, L0.p[0] * 0.7, 2.0, L0.p[2] - 6, 52, 0], t: 0.8, haze: [50, 360], hazeColor: "#6E777B", glow: 0.03, cap: <>Anni illu… <O>okesaari</O> koolipoyaayi.</> },
  { id: "re-port-move", Scene: PortRice, cam: portCam(0), camFn: portCam, t: 0, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, overlay: <PortCaps /> },
  { id: "re-port-dive", Scene: PortDive, cam: [14, 48, BANK + 46, 0, 0, BANK - 14, 52, 0], t: 2, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, label: "CORINGA · 1787", cap: <>Okappudu Korangi <O>pedda revu</O>.</> },
  { id: "re-port-rice", Scene: PortRice, cam: [3.5, 2.4, BANK + 15, -5, 1.2, BANK - 6, 50, 0], t: 2, sky: "day", haze: [120, 900], hazeColor: "#D9DEE0", glow: 0.04, cap: <>Injaram battalu… <O>vadla basthaalu</O>… ee revu nunche.</> },
  { id: "re-port-mud", Scene: PortMud, cam: [28.6, 1.65, BANK + 9.4, 32.2, 1.3, BANK + 5.0, 36, 0], t: 2, sky: "day", haze: [120, 900], hazeColor: "#D9DEE0", glow: 0.04, cap: <>Pedda odalni <O>ikkade baagu chesevaallu</O>.</> },
  { id: "re-wide", Scene: WideClipScene, cam: wideCam(0), camFn: wideCam, t: 0, haze: [80, 520], hazeColor: "#7A8286", glow: 0.03, overlay: <WideCaps /> },
  { id: "re-clip", Scene: ClipScene, cam: clipCam(0), camFn: clipCam, t: 0, haze: [60, 380], hazeColor: "#7A8286", glow: 0.03, overlay: <ClipCaps /> },
  { id: "re-hook", Scene: HookScene, cam: [-1.2, 5.6, BANK + 54, -4.6, 5.2, BANK + 42, 46, 0], t: 1, haze: [60, 380], hazeColor: "#7A8286", glow: 0.03, overlay: <Cap2 small="4,000 PEOPLE..." big="ONLY 20 SURVIVED" /> },
  { id: "re-people", Scene: PeopleScene, cam: [0, 1.5, 6.2, 0, 0.9, -0.5, 42, 0], t: 1, sky: "day" },
  { id: "re-models", Scene: ModelsScene, cam: [0, 60, 110, 0, 0, -4, 50, 0], t: 1, sky: "day" },
  { id: "re-before", Scene: BeforeScene, cam: [3, 2.6, BANK + 52, -4, 3.2, BANK - 12, 52, 0], t: 2, sky: "day", haze: [120, 900], hazeColor: "#D9DEE0", glow: 0.04, overlay: <Cap2 small="CORINGA PORT, 1787" big="4,000 PEOPLE" /> },
  { id: "re-surge", Scene: SurgeScene, cam: [2.5, 2.4, ZF + 34, -3, 3.8, ZF - 14, 58, 0], t: 1, haze: [50, 300], hazeColor: "#7F878B", glow: 0.03, overlay: <Cap2 small="ONE MORNING..." big="THE SEA CAME IN!" /> },
  { id: "re-after", Scene: AfterScene, cam: [HOUSE.p[0] + 16, 13, HOUSE.p[2] + 20, HOUSE.p[0] - 1, 7, HOUSE.p[2], 50, 0], t: 1, haze: [80, 500], hazeColor: "#A3A7A6", glow: 0.03, overlay: <Cap2 small="OUT OF 4,000..." big="ONLY 20 SURVIVED" /> },
];

// Injaram cloth yard (long video): white longcloth drying on bamboo lines, a few dyed pieces (indigo, chay-root red),
// stacked cloth bales, porters carrying bundles, huts and palms behind
const ClothYard: React.FC<SceneProps> = ({ ka, t }) => {
  const r = rnd(511), day = ka.day ?? ka;
  const cloths: { x: number; z: number; c: string; w: number; h: number; ph: number }[] = [];
  for (const z of [-7, -3, 1, 5]) for (let x = -12; x <= 12; x += 1.25) { const u = r();
    cloths.push({ x: x + (r() - 0.5) * 0.15, z, c: u < 0.1 ? "#2E3D6B" : u < 0.16 ? "#8A3B2A" : u < 0.5 ? "#EDE7DA" : "#F4F1E8", w: 1.0 + r() * 0.12, h: 2.2 + r() * 0.5, ph: r() * 6 }); }
  return <>
    <KalLight a={day} at={[0, 0, 0, 0, 1, 0]} az={2.3} span={40} sun={3.2} exposure={0.74} minEl={0.5} env={0.7} sky={0.8} />
    <Ground tint="#B8A27E" />
    {[-7, -3, 1, 5].map((z) => <group key={z}>
      {[-12.6, -6.3, 0, 6.3, 12.6].map((x) => <mesh key={x} position={[x, 1.55, z]} castShadow><cylinderGeometry args={[0.06, 0.07, 3.1, 8]} /><meshStandardMaterial color="#7A6440" roughness={0.9} /></mesh>)}
      <mesh position={[0, 3.0, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.015, 0.015, 25.4, 4]} /><meshStandardMaterial color="#5A4A34" /></mesh>
    </group>)}
    {cloths.map((c, i) => <mesh key={i} geometry={foldGeo(c.w, c.h, c.ph)} position={[c.x, 3.0 - c.h / 2, c.z]} rotation={[0.05 * Math.sin(t * 1.3 + c.ph), 0, 0.02 * Math.sin(t * 1.7 + c.ph)]} castShadow receiveShadow>
      <meshStandardMaterial color={c.c} roughness={0.92} side={THREE.DoubleSide} /></mesh>)}
    {Array.from({ length: 0 }, (_, i) => { const lv = Math.floor(i / 7), k = i % 7; return <group key={"b" + i} position={[8 + (k % 4) * 1.05 + lv * 0.4, 0.34 + lv * 0.62, 10 + Math.floor(k / 4) * 0.8]} rotation={[0, 0, Math.PI / 2]}>
      <mesh castShadow receiveShadow scale={[1, 1, 1]}><capsuleGeometry args={[0.33, 0.45, 4, 10]} /><meshStandardMaterial color={["#D8CBAE", "#CFC1A2", "#E0D5BC"][i % 3]} roughness={1} /></mesh>
      {[-0.22, 0.22].map((q) => <mesh key={q} position={[0, q, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.335, 0.025, 6, 16]} /><meshStandardMaterial color="#6E5A40" /></mesh>)}</group>; })}
    {Array.from({ length: 7 }, (_, i) => <Model key={"h" + i} name="cor_hut2_lo" force h={4.2} p={[-20 + i * 6.5 + r() * 2, 0, -20 - r() * 6]} ry={r() * 0.6} />)}
    {Array.from({ length: 14 }, (_, i) => <Model key={"p" + i} name="cor_palm1_lo" force h={11 + r() * 5} p={[-26 + i * 4 + r() * 2, 0, -14 - r() * 18]} />)}
    <Labourer action="carry" p={[-5, 0, 9]} ry={0.4} t={t} seed={3} />
    <Labourer action="carry" p={[3, 0, 11]} ry={-0.3} t={t} seed={7} />
    <Labourer action="carry" p={[6.5, 0, 8.5]} ry={1.2} t={t} seed={11} />
  </>;
};

// 19 May 1787: ships driven ashore in the gale - one heeled over on the beach in the surf, its foremast snapped
const StormWreck: React.FC<SceneProps> = (p) => <>
  <StormPort {...p} ph="arrive" />
  <group position={[14, -0.6, BANK - 1]} rotation={[0.08, 1.15, 0.5]}><CountryShip p={[0, 0, 0]} L={24} /></group>
  <group position={[40, -0.9, BANK - 4]} rotation={[0, -0.6, -0.42]}><CountryShip p={[0, 0, 0]} L={20} /></group>
  {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[6 + i * 1.6, 0.08, BANK + 1 + (i % 3)]} rotation={[0, i * 0.7, 0.05]} castShadow><boxGeometry args={[1.4 + (i % 2), 0.12, 0.35]} /><meshStandardMaterial color="#5E4A34" roughness={1} /></mesh>)}
</>;

// the research: the letter with old log books and gazetteers stacked beside it, one open
const LetterBooks: React.FC<SceneProps> = (p) => <>
  <LetterScene {...p} />
  {[["#5A3A22", 0.06], ["#3E2A1C", 0.05], ["#6B4A2E", 0.07], ["#2F2A24", 0.05]].map(([c, h], i, a) => { const y = 0.77 + a.slice(0, i).reduce((q, b) => q + (b[1] as number), 0) + (h as number) / 2;
    return <group key={i} position={[-0.52, y, -0.12]} rotation={[0, 0.15 * (i % 2 ? 1 : -1) + 0.1, 0]}>
      <mesh castShadow receiveShadow><boxGeometry args={[0.3, h as number, 0.4]} /><meshStandardMaterial color={c as string} roughness={0.8} /></mesh>
      <mesh position={[0.005, 0, 0]}><boxGeometry args={[0.29, (h as number) * 0.8, 0.405]} /><meshStandardMaterial color="#D8CBA8" roughness={1} /></mesh></group>; })}
  {[-1, 1].map((sd) => <mesh key={sd} position={[0.5 + sd * 0.16, 0.775, -0.2]} rotation={[-Math.PI / 2, 0, sd * 0.06]} receiveShadow><planeGeometry args={[0.31, 0.42]} /><meshStandardMaterial color="#E4D6B4" roughness={1} /></mesh>)}
</>;

// hanging cloth: vertical folds (deeper near the bottom), a little sag at the top between the pegs, a curled hem
const FOLDS = new Map<string, THREE.BufferGeometry>();
const foldGeo = (w: number, h: number, ph: number) => {
  const key = `${w.toFixed(2)}_${h.toFixed(2)}_${ph.toFixed(2)}`; if (FOLDS.has(key)) return FOLDS.get(key)!;
  const g = new THREE.PlaneGeometry(w, h, 24, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), d = 0.5 - y / h;   // d: 0 top .. 1 bottom
    p.setZ(i, (0.035 + 0.06 * d) * Math.sin(x * 14 + ph) + 0.025 * Math.sin(x * 31 + ph * 2) * d + 0.05 * d * d * Math.sin(ph));
    p.setY(i, y - 0.04 * Math.sin(Math.PI * (x / w + 0.5)) * (1 - d)); }
  g.computeVertexNormals(); FOLDS.set(key, g); return g;
};
// gale days before the surge: palms bent hard, spray streaking in off the sea
const StormWindy: React.FC<SceneProps> = (p) => {
  const r = rnd(97), t = p.t;
  return <>
    <StormPort {...p} ph="arrive" windK={0.62} />
    {Array.from({ length: 160 }, (_, i) => { const x0 = (r() - 0.5) * 120, y = 0.6 + r() * 7, z = BANK - 30 + r() * 60, sp = 14 + r() * 10, ph = r();
      const x = ((x0 + 60 + (t + ph * 9) * sp) % 120) - 60;
      return <mesh key={i} position={[x, y, z]} rotation={[0, 0, -0.12]}><boxGeometry args={[1.6 + r() * 2.2, 0.025, 0.025]} /><meshBasicMaterial color="#E9EEF0" transparent opacity={0.35 + r() * 0.3} /></mesh>; })}
  </>;
};

// ================= LONG VIDEO · BATCH 1 (16:9, DowLookWide) =================
// existing short frames reframed for 16:9 (narrower vertical fov), with long-video captions
const wideOf = (src: string, id: string, ov: React.ReactNode, patch: Partial<DowLook> = {}, fk = 0.68): DowLook => {
  const L = CORINGA_RE_LOOKS.find((l) => l.id === src)!;
  return { ...L, id, cam: L.cam.map((v, i) => (i === 6 ? v * fk : v)), overlay: ov, ...patch };
};
// "the internet says": the three famous numbers over the drowned town, darkened
const Claims: React.FC = () => {
  const EN = "'Inter Tight', Inter, sans-serif", TEL = "'Noto Sans Telugu', Inter, sans-serif";
  const cols: [string, string][] = [["3,00,000", "మంది చనిపోయారు"], ["20,000", "ఓడలు మునిగాయి"], ["40 FT", "ఎత్తైన అల"]];
  return <>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(6,8,10,0.55), rgba(6,8,10,0.8))" }} />
    <div style={{ position: "absolute", left: 120, right: 120, top: 340, display: "flex", justifyContent: "space-between" }}>
      {cols.map(([n, l], i) => <div key={i} style={{ textAlign: "center" }}>
        <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 118, color: "#E8262E", letterSpacing: 1, textShadow: "0 6px 30px rgba(0,0,0,0.5)" }}>{n}</div>
        <div style={{ fontFamily: TEL, fontWeight: 700, fontSize: 48, color: "#fff", marginTop: 4 }}>{l}</div>
      </div>)}
    </div>
  </>;
};
CORINGA_RE_LOOKS.push(
  { id: "lv-claims", Scene: WideClipScene, cam: wideCam(3.2).map((v, i) => (i === 6 ? v * 0.62 : v)), t: 3.2, haze: [80, 520], hazeColor: "#7A8286", glow: 0.03,
    overlay: <><Claims /><LCaps top="INTERNET SAYS" sub="ఇంటర్నెట్ లో వెతికితే ఒకటే మాట…" /></> },
  wideOf("f27", "lv-letters", <LCaps top="INJERAM · 7 JUNE 1787" sub="కానీ ఆ రోజుల్లో ఇక్కడే ఉన్నవాళ్లు రాసిన ఉత్తరాలు… *వేరే కథ* చెప్తున్నాయి." />, { cam: [-0.18, 1.32, 0.62, 0.04, 0.76, -0.04, 34, 0] }),
  wideOf("f27", "lv-letters2", <LCaps sub="ఆ ఉత్తరాలు, ఓడల లాగ్ బుక్కులు, పాత గెజిటీర్లు — అన్నీ వెతికాం." />, { cam: [0.32, 1.02, 0.42, -0.05, 0.77, -0.08, 30, 0] }),
  wideOf("f27", "lv-books", <LCaps sub="ఈ రోజు అసలు నిజం చూద్దాం." />, { Scene: LetterBooks, cam: [-0.95, 1.2, 0.75, -0.3, 0.8, -0.12, 34, 0] }),
  { id: "lv-bay", Scene: PortDive, cam: [34, 30, BANK + 95, -6, 0, BANK - 50, 34, 0], t: 2, sky: "day", haze: [250, 1500], hazeColor: "#DCE0E0", glow: 0.04,
    overlay: <LCaps top="CORINGA BAY" sub="బయట అలలు ఎంత ఎగిసినా, ఈ బే లోపల నీళ్లు ప్రశాంతం." /> },
  wideOf("f08", "lv-anchor", <LCaps sub="అన్ని దేశాల ఓడలు ఇక్కడే లంగరు వేసేవి." />, { cam: [70, 7, BANK - 95, 8, 5, BANK - 25, 30, 0] }),
  { id: "lv-cloth", Scene: ClothYard, cam: [-1, 2.1, 17, -2, 1.9, 0, 34, 0], t: 2, sky: "day", haze: [120, 800], hazeColor: "#DCDDD8", glow: 0.04,
    overlay: <LCaps top="INJERAM CLOTH · 1727" sub="పక్కనే ఇంజరంలో నేసిన బట్ట గురించి 1727 లో ఒక స్కాటిష్ ఓడ కెప్టెన్ రాశాడు —" /> },
  { id: "lv-bales", Scene: ClothYard, cam: [9, 1.7, 8.5, -6, 2.2, -2.5, 32, 0], t: 2, sky: "day", haze: [120, 800], hazeColor: "#DCDDD8", glow: 0.04,
    overlay: <LCaps sub="తర్వాతి కాలంలో, ఈ జిల్లా బట్టల కోసం కంపెనీ ఏటా దాదాపు *ఏడు లక్షల రూపాయలు* ఖర్చు పెట్టేది." /> },
  wideOf("f11", "lv-porters", <LCaps sub="కూలీలు…" />),
  wideOf("f12", "lv-rice", <LCaps sub="బియ్యం బస్తాలు మోసే కూలీలు…" />),
  wideOf("f13", "lv-rice2", <LCaps sub="కూలీలు…" />),
  { id: "lv-houses", Scene: PortDive, cam: [10, 9, BANK + 60, -10, 4, BANK + 20, 34, 0], t: 2, sky: "day", haze: [150, 1000], hazeColor: "#D9DEE0", glow: 0.04, overlay: <LCaps sub="తాటాకు ఇళ్లు, ఆకాశాన్ని తాకే తాటి చెట్లు…" /> },
  wideOf("f09", "lv-wright", <LCaps top="SHIP REPAIR" sub="ఒడ్డున నావికులు, పడవ వాళ్లు…" />),
  wideOf("f10", "lv-mud", <LCaps sub="ఒడ్డున నావికులు, పడవ వాళ్లు…" />),
  wideOf("f14", "lv-town", <LCaps top="4,000 PEOPLE" sub="దాదాపు నాలుగు వేల మంది జనం." />),
  wideOf("f15", "lv-may", <LCaps top="MAY 1787" sub="1787 మే నెల. ఆ కాలంలో మామూలుగా రాని ఈశాన్య గాలి మొదలైంది." />, { Scene: StormWindy, cam: [8, 3.2, BANK + 12, -4, 4.2, BANK - 24, 42, 0] }),
  wideOf("f16", "lv-wind", <LCaps sub="ఒక రోజు… రెండు రోజులు… నాలుగు రోజులు… గాలి రోజు రోజుకీ బలం పెంచుకుంది." />, { Scene: StormWindy, cam: [12, 1.6, BANK - 12, -6, 5.5, BANK + 22, 38, 0], t: 2.2 }),
  wideOf("f17", "lv-wind2", <LCaps top="19 MAY 1787" sub="మే 19 కి అది తుఫాన్ అయ్యింది." />),
  { id: "lv-wreck", Scene: StormWreck, cam: [30, 2.6, BANK + 14, 14, 2.2, BANK - 3, 34, 0], t: 1.2, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <LCaps top="JAGANNAIKPURAM" sub="లంగరు వేసిన మూడు ఓడలు ఒడ్డుకు కొట్టుకొచ్చి ముక్కలయ్యాయి." /> },
  { id: "lv-may2", Scene: StormArrive, cam: [-6, 2.4, BANK + 30, 2, 5, BANK - 10, 40, 0], t: 1.4, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <LCaps top="MAY 1787" sub="ఆ కాలంలో ఎప్పుడూ రాని ఈశాన్య గాలి మొదలైంది." /> },
  { id: "lv-eve", Scene: StormArrive, cam: [12, 11, BANK + 62, -4, 3, BANK + 8, 36, 0], t: 1, haze: [80, 600], hazeColor: "#8E9599", glow: 0.03, overlay: <LCaps sub="కానీ ఊళ్లో ఎవరికీ…" /> },
  wideOf("f18", "lv-unaware", <LCaps sub="రేపు ఏం రాబోతుందో *తెలియదు.*" />, { cam: [-5, 1.9, BANK + 23, -1, 1.6, BANK + 2, 34, 0] }),
);

// ================= LONG VIDEO · BATCH 2 (20 May 1787) =================
// Topping's notebook, 1790: the 94-year-old Banian who told him the word for a sea flood (Morris 1878, pp. 52-53)
let noteTex: THREE.CanvasTexture | null = null;
function makeNote() {
  if (noteTex) return noteTex;
  const c = document.createElement("canvas"); c.width = 1024; c.height = 1400; const g = c.getContext("2d")!;
  g.fillStyle = "#E6D8B4"; g.fillRect(0, 0, 1024, 1400);
  const r = rnd(9); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,90,40,${0.02 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1400, 20 + r() * 120, 10 + r() * 80, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "#3A2614"; g.font = "44px 'Segoe Script', 'Lucida Handwriting', cursive";
  ["Coringa, 1790", "", "Gollapoondi Nagy Chitty,", "a Banian, aged 94 years,", "remembers a flood of the sea", "in his youth...", "", "Such an inundation", "the natives call -"].forEach((l, i) => g.fillText(l, 90, 150 + i * 92));
  g.font = "bold 96px 'Segoe Script', 'Lucida Handwriting', cursive"; g.fillStyle = "#5A1C12"; g.fillText("Uppena", 230, 150 + 10 * 92 + 30);
  g.strokeStyle = "rgba(170,40,20,0.8)"; g.lineWidth = 6; g.beginPath(); g.moveTo(220, 150 + 10 * 92 + 55); g.lineTo(640, 150 + 10 * 92 + 55); g.stroke();
  noteTex = new THREE.CanvasTexture(c); noteTex.colorSpace = THREE.SRGBColorSpace; noteTex.anisotropy = 8; return noteTex;
}
const NoteScene: React.FC<SceneProps> = ({ ka, dt, t }) => {
  const storm = useStorm(ka);
  const wood = useMemo(() => triMat(dt, "planks", 1.6, "#8A6A4A"), [dt]);
  const tex = useMemo(() => makeNote(), []);
  if (!storm) return null;
  const flick = 1 + 0.08 * Math.sin(t * 23) + 0.05 * Math.sin(t * 37);
  return <>
    <KalLight a={storm} at={[0, 0, 0, 0, 0.8, 0]} az={2.6} span={6} sun={0.9} exposure={0.62} minEl={0.9} env={0.5} sky={0.4} />
    <mesh material={wood} position={[0, 0.74, 0]} receiveShadow castShadow><boxGeometry args={[1.8, 0.06, 1.0]} /></mesh>
    <mesh position={[0.05, 0.772, 0.05]} rotation={[-Math.PI / 2, 0, 0.08]} receiveShadow><planeGeometry args={[0.42, 0.575]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
    {/* inkpot, quill, candle */}
    <mesh position={[0.42, 0.81, -0.12]} castShadow><cylinderGeometry args={[0.035, 0.04, 0.07, 16]} /><meshStandardMaterial color="#1E2124" roughness={0.2} /></mesh>
    <mesh position={[0.36, 0.86, -0.06]} rotation={[0.2, 0, 0.9]} castShadow><coneGeometry args={[0.012, 0.32, 6]} /><meshStandardMaterial color="#EDE6D8" roughness={0.8} /></mesh>
    <mesh position={[-0.5, 0.86, -0.2]} castShadow><cylinderGeometry args={[0.028, 0.03, 0.18, 16]} /><meshStandardMaterial color="#EFE7D2" roughness={0.6} /></mesh>
    <mesh position={[-0.5, 0.975, -0.2]}><sphereGeometry args={[0.014, 10, 10]} /><meshBasicMaterial color="#FFC46B" /></mesh>
    <pointLight position={[-0.5, 1.02, -0.2]} intensity={1.8 * flick} distance={2.2} color="#FFB45E" />
    {/* the window behind: grey storm light, rain */}
    <mesh position={[0, 1.35, -0.75]}><planeGeometry args={[1.4, 1.0]} /><meshBasicMaterial color="#9AA3A8" /></mesh>
    <mesh material={wood} position={[0, 1.35, -0.77]}><boxGeometry args={[1.7, 1.3, 0.02]} /></mesh>
  </>;
};

// after the water went back (1-2 pm): a drained plain of mud, debris and wrecked roofs; the brick house and a few palms
// stand, the brig lies on land; a brick well choked with salt water, two women at it
const WELL: V3 = [HOUSE.p[0] + 10, 0, HOUSE.p[2] + 14];
const RuinScene: React.FC<SceneProps> = ({ ka, t }) => {
  const storm = useStorm(ka);
  if (!storm) return null;
  const r = rnd(404);
  return <>
    <KalLight a={storm} at={[0, 0, 0, HOUSE.p[0], 2, HOUSE.p[2]]} az={2.2} span={90} sun={1.9} exposure={0.8} minEl={0.9} env={1.0} sky={0.7} />
    <Ground tint="#9A8A6C" />
    <RealWater a={storm} y={-0.6} z0={-400} z1={BANK - 2} t={t} sun={new THREE.Vector3(0, 1, 0)} color="#4A5650" />
    {Array.from({ length: 0 }, (_, i) => <mesh key={"pd" + i} rotation={[-Math.PI / 2, 0, 0]} position={[-40 + r() * 80, 0.03, BANK + 6 + r() * 60]}><circleGeometry args={[1.5 + r() * 4, 24]} /><meshStandardMaterial color="#5A5446" roughness={0.85} metalness={0} /></mesh>)}
    {Array.from({ length: 150 }, (_, i) => { const x = -45 + r() * 90, z = BANK + 4 + r() * 70; if (Math.hypot(x - WELL[0], z - WELL[2]) < 3) return null;
      return <mesh key={"db" + i} position={[x, 0.08 + r() * 0.15, z]} rotation={[r() * 0.3, r() * 6.28, r() * 0.3]} castShadow receiveShadow>
        <boxGeometry args={i % 3 ? [1 + r() * 2.5, 0.1, 0.18] : [1.5 + r() * 2, 0.15, 1 + r() * 1.5]} /><meshStandardMaterial color={i % 3 ? "#5E4A34" : "#8A7452"} roughness={1} /></mesh>; })}
    {HUTS.slice(0, 18).map((h, i) => <group key={"po" + i} position={h.p}>{[[-1.4, -1.1], [1.4, -1.1], [-1.4, 1.1], [1.4, 1.1]].map(([dx, dz], j) => (i + j) % 3 ? <mesh key={j} position={[dx, 0.5 + ((i + j) % 2) * 0.3, dz]} rotation={[0.1 * j, 0, 0.15 * (j - 1.5)]} castShadow><cylinderGeometry args={[0.07, 0.09, 1 + ((i * 7 + j) % 3) * 0.4, 6]} /><meshStandardMaterial color="#4E3E2C" roughness={1} /></mesh> : null)}</group>)}
    {PALMS.slice(0, 16).map((p, i) => <group key={"pl" + i} position={p} rotation={[0, 0, (i % 4 === 0 ? 1.2 : 0.12) * (i % 2 ? 1 : -1)]}><Model name={["cor_palm1", "cor_palm2", "cor_palm3"][i % 3]} force h={10 + (i % 4) * 1.6} /></group>)}
    <Model name="cor_house" force h={HOUSE.h} p={HOUSE.p} ry={HOUSE.ry} />
    <group position={[-26, 0.3, BANK + 26]} rotation={[0, 0.9, 1.15]}><Model name="cor_brig" force L={26} /></group>
    <group position={WELL}>
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow><cylinderGeometry args={[0.85, 0.92, 0.7, 10, 1, true]} /><meshStandardMaterial color="#6A5546" roughness={1} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.86, 0.11, 6, 10]} /><meshStandardMaterial color="#5E4A3C" roughness={1} /></mesh>
      <mesh position={[0, 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.8, 20]} /><meshStandardMaterial color="#2E3530" roughness={0.3} /></mesh>
      {[0, 1, 2, 3].map((k) => <mesh key={k} position={[Math.cos(k * 1.7) * 1.3, 0.12, Math.sin(k * 1.7) * 1.3]} rotation={[0, k, 0.2]} castShadow><boxGeometry args={[0.5, 0.18, 0.25]} /><meshStandardMaterial color="#6E5040" roughness={1} /></mesh>)}
    </group>
    <Family at={[WELL[0] + 1.8, 0, WELL[2] + 0.6]} ry={-1.2} seed={21} n={2} />
  </>;
};
// 11 am, Injaram: villagers run to William Parson's veranda crying that the sea is coming - seen from the veranda
// (his point of view: white pillars and a railing in the foreground, people running toward us, the sea churning behind)
const RunScene: React.FC<SceneProps> = (p) => {
  const t = p.t, r = rnd(612);
  const runners = Array.from({ length: 14 }, (_, i) => ({ x: -16 + r() * 22, z: BANK + 6 + r() * 20, ry: (r() - 0.5) * 0.5, seed: 40 + i, ph: r() }));
  return <>
    <StormWindy {...p} />
    {runners.map((q, i) => <Labourer key={i} action="walk" p={[q.x, 0, q.z + ((t * 2.2 + q.ph * 3) % 4)]} ry={q.ry} t={t} speed={2.6} seed={q.seed} phase={q.ph} tint={{ turban: i % 3 ? "#B8452E" : null }} />)}
    <Family at={[-7, 0, BANK + 24]} ry={0.2} seed={31} n={3} fear />
    <Family at={[2, 0, BANK + 19]} ry={-0.3} seed={37} n={2} fear />
    {/* the veranda: two chunam pillars, a balustrade, the beam above */}
    {[-9.4, -2.6].map((x) => <mesh key={x} position={[x, 1.8, BANK + 33]} castShadow><cylinderGeometry args={[0.32, 0.36, 3.6, 20]} /><meshStandardMaterial color="#E9E3D6" roughness={0.85} /></mesh>)}
    <mesh position={[-6, 3.75, BANK + 33]}><boxGeometry args={[8.6, 0.5, 0.7]} /><meshStandardMaterial color="#DCD4C4" roughness={0.9} /></mesh>
    <mesh position={[-6, 0.95, BANK + 33]}><boxGeometry args={[6.4, 0.12, 0.3]} /><meshStandardMaterial color="#E4DDCF" roughness={0.9} /></mesh>
    {Array.from({ length: 13 }, (_, i) => <mesh key={"bl" + i} position={[-8.9 + i * 0.48, 0.47, BANK + 33]}><cylinderGeometry args={[0.06, 0.08, 0.84, 8]} /><meshStandardMaterial color="#E4DDCF" roughness={0.9} /></mesh>)}
    <mesh position={[-6, 0.0, BANK + 34.5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[10, 4]} /><meshStandardMaterial color="#B9AE9A" roughness={0.9} /></mesh>
    <CodeActor name="cor_parson" pose="point" t={t - 0.2} h={1.78} p={[-5.6, 0.0, BANK + 33.9]} ry={Math.PI} />
  </>;
};

const BEAMS: V3 = [HOUSE.p[0] + 17, 0, HOUSE.p[2] + 4];
const BeamsScene: React.FC<SceneProps> = (p) => {
  const wood = "#4E3B28";
  const posts: [number, number, number][] = [[-2, -1.6, 0.05], [2, -1.6, -0.08], [-2, 1.6, 0.1], [2, 1.6, -0.04]];
  return <>
    <AfterScene {...p} />
    <group position={BEAMS} rotation={[0, 0.5, 0.04]}>
      {posts.map(([x, z, tl], i) => <mesh key={i} position={[x, 2.75, z]} rotation={[tl, 0, tl * 0.6]} castShadow><cylinderGeometry args={[0.14, 0.17, 5.5, 8]} /><meshStandardMaterial color={wood} roughness={1} /></mesh>)}
      {[-1.6, 1.6].map((z) => <mesh key={"b" + z} position={[0, 4.5, z]} rotation={[0, 0, 0.04]} castShadow><boxGeometry args={[4.6, 0.26, 0.26]} /><meshStandardMaterial color={wood} roughness={1} /></mesh>)}
      {[-2, 0, 2].map((x) => <mesh key={"c" + x} position={[x, 4.62, 0]} castShadow><boxGeometry args={[0.22, 0.22, 3.6]} /><meshStandardMaterial color={wood} roughness={1} /></mesh>)}
      {[0, 1, 2].map((k) => <mesh key={"th" + k} position={[1.2 - k * 0.9, 4.75, 0.9 - k * 0.6]} rotation={[0.3, k, 0.2]} castShadow><boxGeometry args={[1.2, 0.08, 0.8]} /><meshStandardMaterial color="#8A7452" roughness={1} /></mesh>)}
      <Family at={[-0.4, 4.6, -1.6]} ry={0.3} seed={51} n={2} fear />
      <Family at={[1.2, 4.75, 0]} ry={-0.4} seed={57} n={1} fear />
    </group>
  </>;
};

const ToldScene: React.FC<SceneProps> = (p) => <>
  <ClothYard {...p} />
  <CodeActor name="cor_oldman" pose="talk" t={p.t} h={1.62} p={[-2.2, 0, 12.4]} ry={1.25} seed={3} keep="L" />
  <CodeActor name="cor_parson" pose="idle" t={p.t} h={1.78} p={[-0.6, 0, 12.9]} ry={-1.9} />
  <mesh position={[-0.95, 1.05, 12.7]} rotation={[0.3, -1.9, 0.2]}><boxGeometry args={[0.2, 0.02, 0.28]} /><meshStandardMaterial color="#E4D6B4" roughness={1} /></mesh>
</>;

// numbers frame (no boxes): big red numbers, a white Telugu line under each, over a darkened scene
const Numbers: React.FC<{ cols: [string, string][]; top?: number; size?: number }> = ({ cols, top = 330, size = 118 }) => {
  const EN = "'Inter Tight', Inter, sans-serif", TEL = "'Noto Sans Telugu', Inter, sans-serif";
  return <>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(6,8,10,0.5), rgba(6,8,10,0.8))" }} />
    <div style={{ position: "absolute", left: 160, right: 160, top, display: "flex", justifyContent: cols.length > 1 ? "space-around" : "center", alignItems: "flex-start" }}>
      {cols.map(([n, l], i) => <div key={i} style={{ textAlign: "center" }}>
        <div style={{ fontFamily: /[ఀ-౿]/.test(n) ? TEL : EN, fontWeight: 800, fontSize: size, color: "#E8262E", letterSpacing: 1, textShadow: "0 6px 30px rgba(0,0,0,0.5)" }}>{n}</div>
        <div style={{ fontFamily: TEL, fontWeight: 700, fontSize: 46, color: "#fff", marginTop: 4 }}>{l}</div></div>)}
    </div>
  </>;
};
// eyewitness line as type only: dark scrim, the Telugu line big, who/when small in red
const Quote: React.FC<{ q: React.ReactNode; who: string }> = ({ q, who }) => <>
  <div style={{ position: "absolute", inset: 0, background: "rgba(6,8,10,0.62)" }} />
  <div style={{ position: "absolute", left: 180, right: 180, top: 300, textAlign: "center", fontFamily: "'Noto Sans Telugu', Inter, sans-serif", fontWeight: 800, fontSize: 66, lineHeight: 1.45, color: "#fff", textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>{q}</div>
  <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: "'Inter Tight', Inter, sans-serif", fontWeight: 800, fontSize: 34, letterSpacing: 6, color: "#E8262E" }}>{who}</div>
</>;
// new moon: a dark disc with a thin lit rim over the night-grey sea
const NewMoon: React.FC = () => <>
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(6,9,14,0.7), rgba(6,9,14,0.25) 60%, rgba(6,9,14,0.55))" }} />
  <div style={{ position: "absolute", left: 960 - 130, top: 210, width: 260, height: 260, borderRadius: 130, background: "radial-gradient(circle at 42% 40%, #2A2E34, #15181C 70%)", boxShadow: "0 0 0 3px rgba(230,236,245,0.55), 0 0 60px 8px rgba(200,215,235,0.18)" }} />
</>;
const ChartImg: React.FC<{ src: string }> = ({ src }) => <div style={{ position: "absolute", inset: 0, background: "#1A1712" }}>
  <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "sepia(0.25) contrast(1.05)" }} />
  <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%), linear-gradient(rgba(0,0,0,0) 70%, rgba(0,0,0,0.55))" }} />
</div>;
CORINGA_RE_LOOKS.push(
  wideOf("f19", "b2-title", <LCaps title={["20 MAY", "1787"]} sub="మే 20 ఉదయం." />, { cam: [-2, 4.5, L0.p[2] + 22, L0.p[0], 2.5, L0.p[2] - 10, 40, 0] }),
  { id: "b2-hurricane", Scene: StormWindy, cam: [PALMS[2][0] + 7, 1.3, PALMS[2][2] + 9, PALMS[2][0] - 1, 7.5, PALMS[2][2] - 2, 44, 0], t: 3, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <LCaps top="20 MAY 1787" sub="గాలి పూర్తి హరికేన్ లా మారింది." /> },
  wideOf("f19", "b2-9am", <LCaps top="KAKINADA · 9 AM · +6 FT" sub="కాకినాడ దగ్గర, ఉదయం 9 గంటలకే సముద్రం మామూలు పోటు కంటే ఆరు అడుగులు పైకి వచ్చేసింది." />),
  wideOf("f20", "b2-9am2", <LCaps sub="కాకినాడ దగ్గర, ఉదయం 9 గంటలకే సముద్రం మామూలు పోటు కంటే ఆరు అడుగులు పైకి వచ్చేసింది." />),
  wideOf("f19", "b2-10am", <><Quote q={<>"ఐదు నిమిషాల్లో, ఒక ఇంటి నుంచి ఇంకో ఇంటికి వెళ్లలేనంతగా నీళ్లు వచ్చేశాయి."</>} who="HENRY BUCHAN · 24 MAY 1787" /><LCaps top="10 AM · INJERAM" sub="అని ఇంజరం నుంచి రాశాడు హెన్రీ బుకాన్." /></>),
  { id: "b2-run", Scene: RunScene, cam: [-6, 2.0, BANK + 36, -4, 2.2, BANK + 6, 40, 0], t: 1.2, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <LCaps top="11 AM · INJERAM" sub="దాదాపు అదే సమయానికి, ఇంజరంలో విలియం పార్సన్ ఇంటి దగ్గరికి జనం పరిగెత్తుకుంటూ వచ్చారు —" /> },
  { id: "b2-parson", Scene: RunScene, cam: [-6.6, 1.75, BANK + 28.5, -5.7, 1.95, BANK + 34, 32, 0], t: 1.4, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <LCaps top="WILLIAM PARSON · INJERAM" sub="దాదాపు అదే సమయానికి, ఇంజరంలో విలియం పార్సన్ ఇంటి దగ్గరికి జనం పరిగెత్తుకుంటూ వచ్చారు —" /> },
  { id: "b2-run2", Scene: RunScene, cam: [-5, 1.6, BANK + 29, -6, 1.5, BANK + 14, 34, 0], t: 1.6, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <LCaps sub="*'సముద్రం వచ్చేస్తోంది!'*" /> },
  { id: "b2-11am", Scene: WideClipScene, cam: wideCam(0.25).map((v, i) => (i === 6 ? v * 0.7 : v)), t: 0.25, haze: [80, 520], hazeColor: "#7A8286", glow: 0.03, overlay: <LCaps sub="బెంగాల్ నదిలో వచ్చే పోటు అల లాగా, సముద్రం చాలా వేగంగా దూసుకొస్తోంది." /> },
  { id: "b2-bore", Scene: WideClipScene, cam: wideCam(0.9).map((v, i) => (i === 6 ? v * 0.62 : v)), t: 0.9, haze: [80, 520], hazeColor: "#7A8286", glow: 0.03, overlay: <LCaps sub="బెంగాల్ నదిలో వచ్చే పోటు అల లాగా, సముద్రం చాలా వేగంగా దూసుకొస్తోంది." /> },
  wideOf("f22", "b2-noon", <LCaps top="12 NOON · 12–15 FT" sub="మధ్యాహ్నానికి సముద్రం పన్నెండు నుంచి పదిహేను అడుగులు పెరిగింది." />),
  wideOf("f21", "b2-roofs", <LCaps sub="కోరంగి జనం తమ తాటాకు ఇళ్ల పైకప్పుల మీదకి ఎక్కారు." />, { cam: [L0.p[0] - 6, 6.5, L0.p[2] + 9, L0.p[0], 4.0, L0.p[2], 36, 0] }),
  wideOf("f01", "b2-family", <LCaps sub="నీళ్లు తగ్గుతాయని ఎదురు చూశారు." />, {}, 0.8),
  wideOf("f24", "b2-collapse", <LCaps sub="కానీ పార్సన్ రాసిన ఒక్క లైన్ — 'ఇళ్లన్నీ *ఒకే క్షణంలో* కూలిపోయాయి.'" />, { cam: [L0.p[0] - 9, 5, L0.p[2] + 13, L0.p[0], 2.2, L0.p[2], 38, 0] }),
  wideOf("f25", "b2-collapse2", <LCaps sub="'ఇళ్లన్నీ *ఒకే క్షణంలో* కూలిపోయాయి.'" />),
  wideOf("f26", "b2-4000", <><Numbers cols={[["4,000", "మందిలో…"], ["20", "మంది మాత్రమే"]]} /><LCaps top="CORINGA · 20 MAY 1787" sub="నాలుగు వేల మందిలో… బ్రతికింది *ఇరవై మంది* అని విన్నాను అని రాశాడు పార్సన్." /></>),
  wideOf("f27", "b2-letter", <LCaps top="H. BUCHAN · 24 MAY 1787" sub="బుకాన్ అనే ఇంకొకాయన, *వంద మంది* అని రాశాడు." />, { cam: [0.3, 1.0, 0.4, 0.0, 0.77, -0.02, 30, 0] }),
  wideOf("f26", "b2-terrace", <LCaps sub="బ్రతికిన వాళ్లు ఒక ఇంటి టెర్రస్ మీద…" />),
  { id: "b2-beams", Scene: BeamsScene, cam: [BEAMS[0] + 6, 5.4, BEAMS[2] + 10, BEAMS[0], 4.4, BEAMS[2], 36, 0], t: 1, haze: [80, 500], hazeColor: "#A3A7A6", glow: 0.03, overlay: <LCaps sub="…ఇంకో ఇంటి దూలాల మీద వేలాడుతూ దొరికారు." /> },
  wideOf("f28", "b2-terrace2", <LCaps sub="బ్రతికిన వాళ్లు ఒక ఇంటి టెర్రస్ మీద, ఇంకో ఇంటి దూలాల మీద వేలాడుతూ దొరికారు." />),
  { id: "b2-receded", Scene: RuinScene, cam: [HOUSE.p[0] + 34, 15, HOUSE.p[2] + 52, HOUSE.p[0] - 4, 1, HOUSE.p[2] - 4, 34, 0], t: 2, haze: [80, 500], hazeColor: "#A3A7A6", glow: 0.03, overlay: <LCaps top="1–3 PM" sub="మూడింటికి గాలి దక్షిణం వైపు తిరిగాక… సముద్రం వెనక్కి వెళ్లింది. వెనకాల… *ఏమీ మిగల్లేదు.*" /> },
  { id: "b2-toll", Scene: RuinScene, cam: [-6, 2.2, BANK + 46, -24, 2, BANK + 24, 34, 0], t: 2, haze: [80, 500], hazeColor: "#A3A7A6", glow: 0.03, overlay: <><Numbers cols={[["10–20 వేలు", "డెల్టా మొత్తం"], ["1 లక్ష", "పశువులు"]]} size={96} /><LCaps sub="జగన్నాయకపురం కూడా ధ్వంసమైంది. డెల్టా మొత్తం మీద పది నుంచి ఇరవై వేల మంది పోయారని చెప్పుకున్నారు." /></> },
  { id: "b2-well", Scene: RuinScene, cam: [WELL[0] - 3.5, 2.0, WELL[2] + 5.5, WELL[0] + 0.6, 0.7, WELL[2], 34, 0], t: 2, haze: [80, 500], hazeColor: "#A3A7A6", glow: 0.03, overlay: <LCaps sub="బావుల్లో ఉప్పు నీళ్లు. బ్రతికిన వాళ్లు ఆకలితో చనిపోతున్నారని రాశాడు రెసిడెంట్." /> },
  wideOf("f11", "b2-rice", <LCaps top="MADRAS · 500 BAGS OF RICE" sub="మద్రాస్ నుంచి ఐదు వందల బస్తాల బియ్యం వచ్చింది." />),
  { id: "b2-why", Scene: RuinScene, cam: [HOUSE.p[0] + 8, 1.5, HOUSE.p[2] + 22, HOUSE.p[0] - 6, 3, HOUSE.p[2] - 2, 36, 0], t: 2, haze: [80, 500], hazeColor: "#A3A7A6", glow: 0.03, overlay: <LCaps sub="అసలు ఇది ఎందుకు జరిగింది? మద్రాస్ లో చాలామంది భూకంపం అనుకున్నారు." /> },
  { id: "b2-topping", Scene: LetterScene, cam: [0, 1.6, 0.6, 0, 0.77, 0, 34, 0], t: 1, overlay: <><ChartImg src="long/topping.jpg" /><LCaps top="MICHAEL TOPPING · SURVEY OF CORINGA BAY · 1789" sub="కానీ మూడేళ్ల తర్వాత, 1790 లో, మైఖేల్ టాపింగ్ అనే సర్వేయర్ మూడు కారణాలు చెప్పాడు." /></> },
  { id: "b2-moon", Scene: StormArrive, cam: [6, 3, BANK - 2, 0, 9, BANK - 80, 40, 0], t: 1, haze: [50, 380], hazeColor: "#4E585D", glow: 0.03, overlay: <><NewMoon /><LCaps top="3 · NEW MOON" sub="మూడు — అమావాస్య. నెలలోనే పెద్ద పోటు." /></> },
  { id: "b2-calmbay", Scene: PortDive, cam: [34, 30, BANK + 95, -6, 0, BANK - 50, 34, 0], t: 2, sky: "day", haze: [250, 1500], hazeColor: "#DCE0E0", glow: 0.04, overlay: <LCaps sub="ఓడల్ని కాపాడిన అదే బే…" /> },
  { id: "b2-samebay", Scene: WideClipScene, cam: wideCam(4.2).map((v, i) => (i === 6 ? v * 0.7 : v)), t: 4.2, haze: [80, 520], hazeColor: "#7A8286", glow: 0.03, overlay: <LCaps sub="…ఆ రోజు *మనుషుల్ని ముంచేసింది.*" /> },
  { id: "b2-told", Scene: ToldScene, cam: [0.8, 1.55, 16.2, -1.4, 1.35, 12.6, 34, 0], t: 2, sky: "day", haze: [120, 800], hazeColor: "#DCDDD8", glow: 0.04, overlay: <LCaps top="CORINGA · 1790" sub="అక్కడ 94 ఏళ్ల ఒక వృద్ధుడు టాపింగ్ కి ఒక మాట చెప్పాడు —" /> },
  { id: "b2-uppena", Scene: NoteScene, cam: [0.02, 1.4, 0.82, 0.05, 0.77, 0.16, 34, 0], t: 1, glow: 0.12, overlay: <LCaps top="GOLLAPOONDI NAGY CHITTY · AGE 94" sub="ఇలా సముద్రం ఊరి మీదకి రావడాన్ని మేము *'ఉప్పెన'* అంటాం." /> },
);

const InlandBoat: React.FC<SceneProps> = (p) => <>
  <JungleScene {...p} />
  <group position={[-9, 0, -6]}>
    <mesh position={[0, 1.6, 0]} castShadow receiveShadow><boxGeometry args={[3.2, 3.2, 3.2]} /><meshStandardMaterial color="#E8E2D4" roughness={0.9} /></mesh>
    {[0, 1, 2, 3].map((k) => <mesh key={k} position={[0, 3.6 + k * 0.7, 0]} castShadow><boxGeometry args={[2.8 - k * 0.6, 0.7, 2.8 - k * 0.6]} /><meshStandardMaterial color="#EDE7DA" roughness={0.9} /></mesh>)}
    <mesh position={[0, 6.6, 0]}><sphereGeometry args={[0.35, 12, 12]} /><meshStandardMaterial color="#D8C9A0" /></mesh>
    <mesh position={[0, 1.0, 1.62]}><planeGeometry args={[0.9, 1.8]} /><meshStandardMaterial color="#2E2A26" /></mesh>
  </group>
</>;

// ================= LONG VIDEO · BATCH 3 (Coringa rises again · the 1789 legend · 1832 · 16 Nov 1839) =================
// Hope Island at dusk, c.1816: the new flagstaff lighthouse lit over a calm sea
const LighthouseDusk: React.FC<SceneProps> = ({ ka, dt, t }) => {
  const day = ka.day ?? ka;
  return <>
    <KalLight a={day} at={[0, 0, 0, 0, 2, 0]} az={4.3} span={60} sun={2.0} exposure={0.62} minEl={0.12} env={0.6} sky={0.8} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.15, 0]} receiveShadow><circleGeometry args={[26, 40]} /><meshStandardMaterial color="#C9B48E" roughness={1} /></mesh>
    <mesh position={[9, 1.6, 4]} castShadow receiveShadow><boxGeometry args={[7, 3, 5]} /><meshStandardMaterial color="#E2D8C4" roughness={0.9} /></mesh>
    <mesh position={[9, 3.4, 4]} castShadow><boxGeometry args={[7.6, 0.4, 5.6]} /><meshStandardMaterial color="#8A6E4E" roughness={0.9} /></mesh>
    <Lighthouse dt={dt} lit door={0} />
    {[[-14, -6], [-18, 4], [16, -9], [-10, 12]].map(([x, z], i) => <Model key={i} name={["cor_palm1", "cor_palm2", "cor_palm3"][i % 3]} force h={10 + i} p={[x, 0, z]} />)}
    <RealWater a={day} y={0} z0={-800} z1={400} t={t} sun={new THREE.Vector3(0, 1, 0)} color="#4E6A70" />
  </>;
};
// open sea: a Coringa-built ship under sail, heeling a little, another hull down on the horizon
const SailScene: React.FC<SceneProps> = ({ ka, t }) => {
  const day = ka.day ?? ka;
  return <>
    <KalLight a={day} at={[0, 0, 0, 0, 4, 0]} az={2.1} span={120} sun={3.2} exposure={0.76} minEl={0.5} env={0.7} sky={0.9} />
    <RealWater a={day} y={0} z0={-2000} z1={600} t={t} sun={new THREE.Vector3(0, 1, 0)} color="#3F6670" />
    <group position={[0, -1.6, 0]} rotation={[0.03 * Math.sin(t * 1.1), 0.5, 0.1 + 0.03 * Math.sin(t * 0.9)]}><CountryShip p={[0, 0, 0]} L={30} /></group>
    <group position={[-160, -1.6, -420]} rotation={[0, -0.3, 0.06]}><CountryShip p={[0, 0, 0]} L={30} /></group>
  </>;
};
// a beach outside the town: calm water, palms, a ship at anchor. mode "legend": 1830, an old man tells the French captain
// Laplace the town's story; mode "topping": December 1789, the surveyor alone on the shore in a hard wind - and a calm surf
const BeachScene: React.FC<SceneProps & { mode: "legend" | "topping" }> = ({ ka, t, mode }) => {
  const day = ka.day ?? ka, r = rnd(733), windy = mode === "topping";
  return <>
    <KalLight a={day} at={[0, 0, 0, 0, 1, 0]} az={windy ? 2.6 : 2.0} span={60} sun={windy ? 2.2 : 3.2} exposure={windy ? 0.66 : 0.76} minEl={0.45} env={0.7} sky={0.85} />
    <Ground tint="#D2BE98" />
    <RealWater a={day} y={-0.25} z0={-1500} z1={-2} t={t} sun={new THREE.Vector3(0, 1, 0)} color={windy ? "#4E6466" : "#4A6E70"} />
    {Array.from({ length: 16 }, (_, i) => <group key={i} position={[-40 + i * 5.5 + r() * 2, 0, 14 + r() * 16]} rotation={[0, 0, windy ? -0.35 - 0.06 * Math.sin(t * 2.3 + i) : 0.05 * (r() - 0.5)]}><Model name={["cor_palm1", "cor_palm2", "cor_palm3"][i % 3]} force h={10 + (i % 4) * 1.6} /></group>)}
    <group position={[-24, -1.7, -70]} rotation={[0, 0.4, 0.04 * Math.sin(t)]}><CountryShip p={[0, 0, 0]} L={30} /></group>
    {Array.from({ length: 3 }, (_, i) => <group key={"b" + i} position={[8 + i * 4, 0.05, 5 + (i % 2)]} rotation={[0, 0.3 * i - 0.4, 0]}><Model name="dowleswaram/models/country_boat" force L={8} /></group>)}
    {mode === "legend" ? <>
      <CodeActor name="cor_oldman" pose="talk" t={t} h={1.62} p={[-1.2, 0, 4.2]} ry={1.9} seed={5} keep="L" />
      <CodeActor name="cor_parson" pose="idle" t={t} h={1.78} p={[0.6, 0, 3.6]} ry={-1.25} />
      <Family at={[-3.2, 0, 6.2]} ry={1.4} seed={61} n={3} />
    </> : <CodeActor name="cor_parson" pose="idle" t={t} h={1.78} p={[0, 0, 2.5]} ry={Math.PI} />}
  </>;
};
const BeachLegend: React.FC<SceneProps> = (p) => <BeachScene {...p} mode="legend" />;
const BeachTopping: React.FC<SceneProps> = (p) => <BeachScene {...p} mode="topping" />;
// the 1789 legend is drawn as a legend: an old-print sepia over the drowned town (not presented as record)
const LegendGrade: React.FC = () => <>
  <div style={{ position: "absolute", inset: 0, background: "#8A6A3E", mixBlendMode: "color", opacity: 0.85 }} />
  <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(30,20,8,0) 45%, rgba(30,20,8,0.7) 100%)" }} />
</>;
// Samalkot, night of 16 Nov 1839: the sepoy guard lying on the treasure chests (Rs 1,50,000) so the wind can't take them
const TreasureScene: React.FC<SceneProps> = ({ ka, t }) => {
  const storm = useStorm(ka);
  if (!storm) return null;
  const r = rnd(321);
  const bags = Array.from({ length: 16 }, (_, i) => [-2.4 + (i % 4) * 1.1 + (r() - 0.5) * 0.3, 0.32, -1.2 + Math.floor(i / 4) * 0.8 + (r() - 0.5) * 0.2, r() * 3]);
  return <>
    <KalLight a={storm} at={[0, 0, 0, 0, 0.5, 0]} az={2.4} span={30} sun={0.5} exposure={0.52} minEl={0.9} env={0.45} sky={0.4} />
    <Ground tint="#5A5448" />
    {bags.map(([x, y, z, ry], i) => <mesh key={i} position={[x, y, z]} rotation={[0.1, ry, Math.PI / 2 + 0.15]} castShadow receiveShadow><capsuleGeometry args={[0.3, 0.38, 4, 10]} /><meshStandardMaterial color={["#B7A58A", "#A8977C", "#C2B293"][i % 3]} roughness={1} /></mesh>)}
    {[[-1.8, -0.6, 0.1], [0.4, 0.2, -0.15], [-0.6, 1.1, 0.05]].map(([x, z, ry], i) => <group key={"s" + i} position={[x, 0.66, z]} rotation={[0, Math.PI / 2 + ry, 0]}>
      <group rotation={[-Math.PI / 2, 0, 0]}><Labourer action="idle" p={[0, -0.85, 0]} t={0} seed={i + 21} prop={false} tint={{ dhoti: "#E4DCCB", turban: "#B8452E" }} /></group></group>)}
    {[[-14, -18], [12, -22], [22, -6], [-24, 4]].map(([x, z], i) => <group key={"p" + i} position={[x, 0, z]} rotation={[0, 0, -0.45 - 0.05 * Math.sin(t * 2.5 + i)]}><Model name={["cor_palm1", "cor_palm2", "cor_palm3"][i % 3]} force h={10 + i} /></group>)}
    <Rain c={[0, -2, 4]} n={700} w={24} />
  </>;
};
// Collector George A. Smith, Rajahmundry, Nov 1839 (Piddington 1840, pp. 404-405) - his words
let colTex: THREE.CanvasTexture | null = null;
function makeCollector() {
  if (colTex) return colTex;
  const c = document.createElement("canvas"); c.width = 1024; c.height = 1400; const g = c.getContext("2d")!;
  g.fillStyle = "#E9DDBE"; g.fillRect(0, 0, 1024, 1400);
  const r = rnd(13); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,90,40,${0.02 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1400, 20 + r() * 120, 10 + r() * 80, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "#2E2014"; g.font = "42px 'Segoe Script', 'Lucida Handwriting', cursive";
  ["Rajahmundry, November 1839", "", "...the storm of the 16th...", "", "a very heavy loss of life,", "I fear, at least, to an", "extent of five thousand;", "including those from the", "number of vessels wrecked.", "", "        G. A. Smith, Collector"].forEach((l, i) => g.fillText(l, 90, 150 + i * 92));
  g.strokeStyle = "rgba(170,40,20,0.8)"; g.lineWidth = 5; g.beginPath(); g.moveTo(90, 150 + 6 * 92 + 18); g.lineTo(620, 150 + 6 * 92 + 18); g.stroke();
  colTex = new THREE.CanvasTexture(c); colTex.colorSpace = THREE.SRGBColorSpace; colTex.anisotropy = 8; return colTex;
}
const CollectorScene: React.FC<SceneProps> = ({ ka, dt, t }) => {
  const storm = useStorm(ka);
  const wood = useMemo(() => triMat(dt, "planks", 1.6, "#8A6A4A"), [dt]);
  const tex = useMemo(() => makeCollector(), []);
  if (!storm) return null;
  const flick = 1 + 0.08 * Math.sin(t * 23) + 0.05 * Math.sin(t * 37);
  return <>
    <KalLight a={storm} at={[0, 0, 0, 0, 0.8, 0]} az={2.6} span={6} sun={0.9} exposure={0.62} minEl={0.9} env={0.5} sky={0.4} />
    <mesh material={wood} position={[0, 0.74, 0]} receiveShadow castShadow><boxGeometry args={[1.8, 0.06, 1.0]} /></mesh>
    <mesh position={[0.05, 0.772, 0.05]} rotation={[-Math.PI / 2, 0, 0.08]} receiveShadow><planeGeometry args={[0.42, 0.575]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
    {/* inkpot, quill, candle */}
    <mesh position={[0.42, 0.81, -0.12]} castShadow><cylinderGeometry args={[0.035, 0.04, 0.07, 16]} /><meshStandardMaterial color="#1E2124" roughness={0.2} /></mesh>
    <mesh position={[0.36, 0.86, -0.06]} rotation={[0.2, 0, 0.9]} castShadow><coneGeometry args={[0.012, 0.32, 6]} /><meshStandardMaterial color="#EDE6D8" roughness={0.8} /></mesh>
    <mesh position={[-0.5, 0.86, -0.2]} castShadow><cylinderGeometry args={[0.028, 0.03, 0.18, 16]} /><meshStandardMaterial color="#EFE7D2" roughness={0.6} /></mesh>
    <mesh position={[-0.5, 0.975, -0.2]}><sphereGeometry args={[0.014, 10, 10]} /><meshBasicMaterial color="#FFC46B" /></mesh>
    <pointLight position={[-0.5, 1.02, -0.2]} intensity={1.8 * flick} distance={2.2} color="#FFB45E" />
    {/* the window behind: grey storm light, rain */}
    <mesh position={[0, 1.35, -0.75]}><planeGeometry args={[1.4, 1.0]} /><meshBasicMaterial color="#9AA3A8" /></mesh>
    <mesh material={wood} position={[0, 1.35, -0.77]}><boxGeometry args={[1.7, 1.3, 0.02]} /></mesh>
  </>;
};

const LH = (dx: number, dy: number, dz: number, tx: number, ty: number, tz: number, fov: number) => [dx, dy, dz, tx, ty, tz, fov, 0];
CORINGA_RE_LOOKS.push(
  { id: "b3-alive", Scene: PortDive, cam: [44, 26, BANK + 70, -6, 2, BANK - 20, 32, 0], t: 2, sky: "day", haze: [250, 1500], hazeColor: "#DCE0E0", glow: 0.04, overlay: <LCaps top="CORINGA · 1802" sub="అంత జరిగినా… కోరంగి *చచ్చిపోలేదు.*" /> },
  wideOf("f29", "b3-dock", <LCaps top="ROEBUCK'S DOCK · 1802" sub="1802 లో ఎబెనెజర్ రోబక్ అనే ఒక బ్రిటిష్ కాంట్రాక్టర్…" />),
  wideOf("f30", "b3-dock-top", <LCaps top="155 FT DOCK" sub="…ఇక్కడ 155 అడుగుల డాక్ కట్టాడు." />, { tags: [{ t: "155 FT", at: [13.5, 0, BANK + 23], k: "big" }] }, 0.8),
  wideOf("f31", "b3-steam", <LCaps top="STEAM PUMPS" sub="రెండు ఆవిరి ఇంజన్లతో నీళ్లు తోడేసే డాక్." />),
  wideOf("f32", "b3-dockin", <LCaps sub="రెండు ఆవిరి ఇంజన్లతో నీళ్లు తోడేసే డాక్." />),
  { id: "b3-lighthouse", Scene: LighthouseDusk, cam: LH(26, 4, 34, 0, 11, 0, 38), t: 2, sky: "day", haze: [200, 1400], hazeColor: "#D8C8B8", glow: 0.1, overlay: <LCaps top="HOPE ISLAND LIGHT · c.1816" sub="1816 ప్రాంతంలో హోప్ ఐలండ్ మీద ఒక లైట్ వెలిగింది." /> },
  { id: "b3-sail", Scene: SailScene, cam: [34, 5, 46, 0, 7, 0, 36, 0], t: 2, sky: "day", haze: [400, 2600], hazeColor: "#CFD7DC", glow: 0.04, overlay: <LCaps sub="ఇక్కడ కట్టిన ఓడలు సముద్రాలు దాటి వెళ్లాయి." /> },
  { id: "b3-laplace", Scene: BeachLegend, cam: [-24, 3, -38, -24, 6, -70, 30, 0], t: 2, sky: "day", haze: [250, 1500], hazeColor: "#DCE0E0", glow: 0.04, overlay: <LCaps top="LA FAVORITE · CAPTAIN LAPLACE · 1830" sub="1830 లో లాప్లాస్ అనే ఫ్రెంచ్ కెప్టెన్ ఇక్కడికి వచ్చాడు." /> },
  { id: "b3-told", Scene: BeachLegend, cam: [1.4, 1.6, 9.0, -0.6, 1.35, 4.0, 34, 0], t: 2, sky: "day", haze: [250, 1500], hazeColor: "#DCE0E0", glow: 0.04, overlay: <LCaps sub="ఆయన రాసిన పుస్తకంలో, ఈ ఊరి గురించి ఒక కథ ఉంది —" /> },
  { id: "b3-legend", Scene: WideClipScene, cam: wideCam(5.5).map((v, i) => (i === 6 ? v * 0.7 : v)), t: 5.5, haze: [80, 520], hazeColor: "#7A8286", glow: 0.03, overlay: <><LegendGrade /><LCaps top="THE LEGEND · DECEMBER 1789" sub="1789 డిసెంబర్ లో మూడు రాక్షస అలలు వచ్చాయి." /></> },
  { id: "b3-legend2", Scene: WideClipScene, cam: wideCam(1.6).map((v, i) => (i === 6 ? v * 0.66 : v)), t: 1.6, haze: [80, 520], hazeColor: "#7A8286", glow: 0.03, overlay: <><LegendGrade /><LCaps top="THE LEGEND" sub="మూడో అల ఊరిని మింగేసింది. ఇరవై వేల మంది పోయారు." /></> },
  { id: "b3-books", Scene: LetterBooks, cam: [-0.95, 1.2, 0.75, -0.3, 0.8, -0.12, 34, 0], t: 1, glow: 0.12, overlay: <><Numbers cols={[["1789", "డిసెంబర్"], ["3", "అలలు"], ["20,000", "మంది"]]} size={104} /><LCaps top="BOOKS · WEBSITES" sub="ఈ 'మూడు అలల' కథ ఈరోజుకీ పుస్తకాల్లో, ఇంటర్నెట్ లో ఉంది." /></> },
  { id: "b3-topping", Scene: BeachTopping, cam: [3.5, 1.7, 7.5, -2, 1.2, -8, 38, 0], t: 2, sky: "day", haze: [250, 1500], hazeColor: "#C8CED0", glow: 0.03, overlay: <LCaps top="MICHAEL TOPPING · DECEMBER 1789" sub="కానీ ట్విస్ట్ — 1789 డిసెంబర్ లో, పది రోజుల పెద్ద గాలి మధ్యలో, టాపింగ్ *ఇదే బీచ్* మీద నడిచాడు." /> },
  { id: "b3-thames", Scene: BeachTopping, cam: [0.6, 1.5, 4.2, 0, 0.4, -12, 40, 0], t: 2, sky: "day", haze: [250, 1500], hazeColor: "#C8CED0", glow: 0.03, overlay: <><Quote q={<>"లండన్ థేమ్స్ నది ఒడ్డున ఉన్నంత కూడా అలలు లేవు."</>} who="MICHAEL TOPPING · 1790" /><LCaps sub="పెద్ద గాలి వీస్తున్నా… అని రాశాడు." /></> },
  { id: "b3-1787", Scene: WideClipScene, cam: wideCam(2.6).map((v, i) => (i === 6 ? v * 0.7 : v)), t: 2.6, haze: [80, 520], hazeColor: "#7A8286", glow: 0.03, overlay: <><Numbers cols={[["1787", "నిజం"], ["1789", "తప్పు తేదీ"]]} /><LCaps sub="అంటే ఆ మూడు అలల కథ… దాదాపు కచ్చితంగా *1787 ఉప్పెనే.*" /></> },
  { id: "b3-43", Scene: BeachLegend, cam: [-4, 2.2, 12, 0, 1.2, 2, 36, 0], t: 3, sky: "day", haze: [250, 1500], hazeColor: "#DCE0E0", glow: 0.04, overlay: <><Numbers cols={[["43", "ఏళ్ల తర్వాత"]]} size={150} /><LCaps sub="43 ఏళ్ల తర్వాత, తప్పు నెలతో, తప్పు సంవత్సరంతో గుర్తుంచుకున్నారు." /></> },
  { id: "b3-1832", Scene: StormWreck, cam: [30, 2.6, BANK + 14, 14, 2.2, BANK - 3, 34, 0], t: 1.6, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <LCaps top="MAY 1832" sub="1832 మే లో సముద్రం మళ్లీ వచ్చింది. ఓడలు పొలాల్లోకి కొట్టుకుపోయాయి." /> },
  wideOf("f10", "b3-stocks", <LCaps top="MAY 1832" sub="కడుతున్న ఒక కొత్త ఓడని నది లాక్కెళ్లిపోయింది." />),
  wideOf("f33", "b3-title", <LCaps title={["16 NOV", "1839"]} sub="ఆ తర్వాత… 1839 నవంబర్ 16 రాత్రి." />, {}, 0.8),
  wideOf("f34", "b3-2pm", <LCaps top="HOPE ISLAND · 2 PM" sub="లైట్ హౌస్ కీపర్ విలియం పాస్కల్ రాసుకున్నాడు — మధ్యాహ్నం రెండింటికి నది పెరుగుతోంది." />),
  wideOf("f33", "b3-8pm", <LCaps top="8 PM" sub="రాత్రి ఎనిమిదికి దీవి మొత్తం *నీళ్లలో.*" />, { cam: [18, 9, 38, 0, 6, 0, 38, 0] }),
  wideOf("f35", "b3-inside", <LCaps sub="లైట్ హౌస్ లోపలికే రెండు అడుగుల నీళ్లు. తలుపు బద్దలైంది." />, {}, 0.75),
  wideOf("f33", "b3-lantern", <LCaps sub="లాంతరు పైభాగం ఎగిరిపోయింది." />, { cam: [7, 14, 14, 0, 19.5, 0, 34, 0] }),
  wideOf("f33", "b3-hell", <LCaps top="10 PM – 4 AM" sub="రాత్రి పది నుంచి తెల్లవారుజామున నాలుగు వరకు… *అసలైన నరకం.*" />, { cam: [40, 6, 52, 0, 8, 0, 40, 0] }),
  { id: "b3-treasure", Scene: TreasureScene, cam: [3.6, 2.2, 4.4, -0.6, 0.5, 0, 40, 0], t: 1, haze: [30, 200], hazeColor: "#3E464A", glow: 0.06, overlay: <LCaps top="SAMALKOT · RS 1,50,000 · 16 NOV 1839" sub="ఖజానా బయట మైదానంలో… కాపలా సిపాయిలు పాక్కుంటూ వచ్చి *డబ్బు సంచుల మీద* పడుకున్నారు." /> },
  wideOf("f36", "b3-dawn", <LCaps top="17 NOV 1839 · DAWN" sub="తెల్లారాక — దీవి మీద *ఐదు శవాలు.*" />),
  wideOf("f38", "b3-jungle", <LCaps sub="'నదిలో ఉన్న ప్రతి ఓడ… ఒడ్డున, *అడవిలో* పడి ఉంది' అని అక్కడి నుంచి ఒకాయన రాశాడు." />),
  wideOf("f38", "b3-inland", <LCaps top="4–5 MILES INLAND" sub="ఒక చిన్న వ్యాపార పడవ నాలుగైదు మైళ్ల లోపల, ఒక గుడి పక్కన నేల మీద దొరికింది." />, { Scene: InlandBoat, cam: [-2, 2.4, 26, -4, 3, -2, 38, 0] }),
  { id: "b3-60", Scene: StormWreck, cam: [44, 3.4, BANK + 20, 20, 1.5, BANK - 6, 36, 0], t: 2.4, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <><Numbers cols={[["60", "వడ్ల పడవలు"], ["7", "ఓడలే మిగిలాయి"]]} /><LCaps sub="వడ్లు నింపిన అరవై పడవలు కనిపించకుండా పోయాయి. బయట ఓడల్లో ఏడు తప్ప అన్నీ ధ్వంసం." /></> },
  { id: "b3-collector", Scene: CollectorScene, cam: [0.3, 1.02, 0.42, -0.02, 0.77, -0.06, 30, 0], t: 1, glow: 0.12, overlay: <LCaps top="COLLECTOR G. A. SMITH · RAJAHMUNDRY" sub="కలెక్టర్ జార్జ్ స్మిత్ అంచనా — కనీసం *ఐదు వేల మంది.*" /> },
  wideOf("f36", "b3-toll", <><Numbers cols={[["5,000+", "కలెక్టర్"], ["6–7 వేలు", "తర్వాతి రిపోర్టులు"], ["10–20 వేలు", "పుకార్లు"]]} size={92} /><LCaps sub="తర్వాతి రిపోర్టులు ఆరు, ఏడు వేలు అన్నాయి. పుకార్లు పది వేలు, ఇరవై వేలు అన్నాయి." /></>, { cam: [-12, 4, 26, 2, 2, 6, 38, 0] }),
);

// ================= LONG VIDEO · BATCH 4 (the "3 lakh" myth · silt · Kakinada · mangroves · Montha · end) =================
// printed page helper: an aged sheet with a serif-free typeset text (headline, body lines, one red-underlined line)
function pageTex(head: string[], body: string[], mark: number[], seed: number, tint = "#E7DCC0") {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 1400; const g = c.getContext("2d")!;
  g.fillStyle = tint; g.fillRect(0, 0, 1024, 1400);
  const r = rnd(seed); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(110,80,30,${0.02 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1400, 20 + r() * 130, 10 + r() * 90, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "#231A10"; g.textAlign = "center";
  head.forEach((l, i) => { g.font = i ? "600 34px Georgia, 'Times New Roman'" : "bold 58px Georgia, 'Times New Roman'"; g.fillText(l, 512, 130 + i * 62); });
  g.strokeStyle = "#231A10"; g.lineWidth = 2; g.beginPath(); g.moveTo(90, 130 + head.length * 62 - 20); g.lineTo(934, 130 + head.length * 62 - 20); g.stroke();
  g.textAlign = "left"; g.font = "38px Georgia, 'Times New Roman'";
  const y0 = 130 + head.length * 62 + 50;
  body.forEach((l, i) => g.fillText(l, 100, y0 + i * 60));
  g.strokeStyle = "rgba(190,30,20,0.85)"; g.lineWidth = 5;
  mark.forEach((i) => { const w = g.measureText(body[i]).width; g.beginPath(); g.moveTo(100, y0 + i * 60 + 14); g.lineTo(100 + w, y0 + i * 60 + 14); g.stroke(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
let magTex: THREE.CanvasTexture | null = null, bookTex: THREE.CanvasTexture | null = null;
// The London Magazine, June 1738, on the Calcutta/Hooghly storm of October 1737 (via Bilham) - its own words
const makeMag = () => (magTex ??= pageTex(["THE LONDON MAGAZINE", "June 1738  ·  News from Bengal"], ["...a most violent Hurricane in the Ganges...", "", "It is computed that 20,000 Ships, Barks,", "Sloops, Boats, Canoes &c. have been", "cast away...", "", "300,000 souls are said to have perished.", "", "The Water rose forty Feet higher than", "usual in the Ganges."], [2, 6, 8], 17));
// a 1976 disaster compilation's list entry (wording as quoted in the research report)
const makeBook = () => (bookTex ??= pageTex(["A 1976 DISASTER BOOK", "list entries (recreated)"], ["1737  Bay of Bengal, India  300,000", "  Cyclone created monstrous storm wave", "  of 40 ft., 20,000 ships destroyed.", "", "1839  Coringa, India  300,000", "  Cyclone caused 40-ft. wave which", "  destroyed 20,000 vessels and most", "  of the city."], [4, 5, 6, 7], 23, "#EFE8D6"));
const PageScene: React.FC<SceneProps & { which: "mag" | "book" }> = ({ ka, dt, t, which }) => {
  const day = ka.day ?? ka;
  const wood = useMemo(() => triMat(dt, "planks", 1.6, "#7A5A3C"), [dt]);
  const tex = useMemo(() => (which === "mag" ? makeMag() : makeBook()), [which]);
  const flick = 1 + 0.06 * Math.sin(t * 21);
  return <>
    <KalLight a={day} at={[0, 0, 0, 0, 0.8, 0]} az={2.6} span={6} sun={0.8} exposure={0.6} minEl={0.9} env={0.45} sky={0.35} />
    <mesh material={wood} position={[0, 0.74, 0]} receiveShadow castShadow><boxGeometry args={[1.8, 0.06, 1.0]} /></mesh>
    <mesh position={[0.02, 0.772, 0.04]} rotation={[-Math.PI / 2, 0, -0.05]} receiveShadow><planeGeometry args={[0.44, 0.6]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
    <mesh position={[-0.5, 0.86, -0.2]} castShadow><cylinderGeometry args={[0.028, 0.03, 0.18, 16]} /><meshStandardMaterial color="#EFE7D2" roughness={0.6} /></mesh>
    <mesh position={[-0.5, 0.975, -0.2]}><sphereGeometry args={[0.014, 10, 10]} /><meshBasicMaterial color="#FFC46B" /></mesh>
    <pointLight position={[-0.5, 1.02, -0.2]} intensity={1.6 * flick} distance={2.2} color="#FFB45E" />
  </>;
};
const MagScene: React.FC<SceneProps> = (p) => <PageScene {...p} which="mag" />;
const BookScene: React.FC<SceneProps> = (p) => <PageScene {...p} which="book" />;
// how the numbers travelled: a chain of dated steps, type only (no logos, no copied pages)
const Chain: React.FC<{ n: number }> = ({ n }) => {
  const EN = "'Inter Tight', Inter, sans-serif", TEL = "'Noto Sans Telugu', Inter, sans-serif";
  const steps: [string, string][] = [["1738", "లండన్ పత్రిక · కలకత్తా తుఫాన్"], ["1976", "అమెరికన్ డిజాస్టర్ పుస్తకం"], ["2007", "వికీపీడియా · నవంబర్ 25"], ["2014", "NOAA బ్లాగ్"]];
  return <>
    <div style={{ position: "absolute", inset: 0, background: "rgba(6,8,10,0.7)" }} />
    <div style={{ position: "absolute", left: 130, right: 130, top: 330, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      {steps.map(([y, l], i) => <React.Fragment key={y}>
        <div style={{ width: 300, textAlign: "center", opacity: i < n ? 1 : 0.22 }}>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 104, color: "#E8262E" }}>{y}</div>
          <div style={{ fontFamily: TEL, fontWeight: 700, fontSize: 36, color: "#fff", marginTop: 6, lineHeight: 1.35 }}>{l}</div>
        </div>
        {i < 3 ? <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 80, color: "#fff", opacity: i + 1 < n ? 0.9 : 0.2, marginTop: 6 }}>→</div> : null}
      </React.Fragment>)}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: EN, fontWeight: 800, fontSize: 40, letterSpacing: 6, color: "rgba(255,255,255,0.85)" }}>3,00,000  ·  20,000 SHIPS  ·  40 FT</div>
  </>;
};
// 1902: the Hope Island light left standing far inland, unlit, its door open, new land and mangroves all round
const InlandLight: React.FC<SceneProps> = (p) => <>
  <MangroveDense {...p} />
  <group position={[0, 0, 40]}><Lighthouse dt={p.dt} lit={false} door={1} /></group>
</>;
// a modern cyclone shelter (concrete, two storeys on pillars), families walking to it in the rain
const ShelterScene: React.FC<SceneProps> = (p) => {
  const t = p.t, r = rnd(901);
  return <>
    {(() => { const storm = p.ka; return <KalLight a={storm} at={[0, 0, 0, -4, 3, BANK + 40]} az={2.4} span={70} sun={1.3} exposure={0.62} minEl={0.9} env={0.8} sky={0.6} />; })()}
    <Ground tint="#7E7564" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4, 0.02, BANK + 20]} receiveShadow><planeGeometry args={[6, 60]} /><meshStandardMaterial color="#4E4C48" roughness={0.6} /></mesh>
    {[[-24, BANK + 30], [16, BANK + 34], [-20, BANK + 50], [20, BANK + 56], [-30, BANK + 14]].map(([x, z], i) => <group key={"tp" + i} position={[x, 0, z]} rotation={[0, 0, -0.35 - 0.05 * Math.sin(t * 2.3 + i)]}><Model name={["cor_palm1", "cor_palm2", "cor_palm3"][i % 3]} force h={10 + i} /></group>)}
    <Rain c={[-4, -2, BANK + 26]} n={900} w={40} />
    <group position={[-4, 0, BANK + 40]}>
      {[[-7, -3], [7, -3], [-7, 3], [7, 3], [0, -3], [0, 3]].map(([x, z], i) => <mesh key={i} position={[x, 1.6, z]} castShadow><boxGeometry args={[0.6, 3.2, 0.6]} /><meshStandardMaterial color="#D8D4CA" roughness={0.9} /></mesh>)}
      <mesh position={[0, 3.4, 0]} castShadow receiveShadow><boxGeometry args={[15.2, 0.4, 7.2]} /><meshStandardMaterial color="#CFCBC0" roughness={0.9} /></mesh>
      <mesh position={[0, 5.2, 0]} castShadow receiveShadow><boxGeometry args={[15, 3.2, 7]} /><meshStandardMaterial color="#E9E2CF" roughness={0.85} /></mesh>
      {[-5, -1.7, 1.7, 5].map((x) => <mesh key={x} position={[x, 5.3, 3.52]}><planeGeometry args={[1.6, 1.2]} /><meshStandardMaterial color="#3E5360" roughness={0.3} /></mesh>)}
      <mesh position={[0, 7.0, 0]}><boxGeometry args={[15.4, 0.35, 7.4]} /><meshStandardMaterial color="#BDB6A6" roughness={0.9} /></mesh>
      <mesh position={[8.5, 1.8, 2.5]} rotation={[0, 0, -0.5]}><boxGeometry args={[4.2, 0.25, 1.6]} /><meshStandardMaterial color="#C9C4B8" roughness={0.9} /></mesh>
    </group>
    {Array.from({ length: 10 }, (_, i) => <Labourer key={i} action="walk" p={[-8 + r() * 8, 0, BANK + 14 + ((t * 1.1 + i * 1.7) % 18)]} ry={(r() - 0.5) * 0.3} t={t} speed={1.3} seed={80 + i} phase={r()} prop={i % 3 === 0} />)}
    <Family at={[-1, 0, BANK + 30]} ry={0.2} seed={44} n={3} />
  </>;
};
const SiltOld: React.FC<SceneProps> = (p) => <SiltScene {...p} old />;
const EndCard4: React.FC = () => <div style={{ position: "absolute", inset: 0, textAlign: "center" }}>
  <div style={{ position: "absolute", inset: 0, background: "rgba(6,8,10,0.45)" }} />
  <div style={{ position: "absolute", left: 0, right: 0, top: 250, fontFamily: "'Inter Tight', Inter, sans-serif", fontWeight: 800, fontSize: 210, letterSpacing: 18, paddingLeft: 18, color: "#E8262E", textShadow: "0 6px 40px rgba(0,0,0,0.55)" }}>CORINGA</div>
  <div style={{ position: "absolute", left: 0, right: 0, top: 480, fontFamily: "'Inter Tight', Inter, sans-serif", fontWeight: 700, fontSize: 64, letterSpacing: 24, paddingLeft: 24, color: "#fff" }}>1787 · 1839</div>
</div>;
CORINGA_RE_LOOKS.push(
  { id: "b4-claims", Scene: WideClipScene, cam: wideCam(3.2).map((v, i) => (i === 6 ? v * 0.62 : v)), t: 3.2, haze: [80, 520], hazeColor: "#7A8286", glow: 0.03, overlay: <><Claims /><LCaps top="INTERNET SAYS" sub="మరి ఇంటర్నెట్ లో ఉన్న ఆ *మూడు లక్షలు* ఎక్కడి నుంచి వచ్చింది?" /></> },
  { id: "b4-twist", Scene: LetterBooks, cam: [-0.95, 1.2, 0.75, -0.3, 0.8, -0.12, 34, 0], t: 1, glow: 0.12, overlay: <LCaps sub="ఇదే ఈ కథలో *అతిపెద్ద ట్విస్ట్.*" /> },
  { id: "b4-mag", Scene: MagScene, cam: [0.02, 1.32, 0.5, 0.02, 0.77, 0.04, 34, 0], t: 1, glow: 0.12, overlay: <LCaps top="THE LONDON MAGAZINE · JUNE 1738" sub="1738 లో లండన్ లోని ఒక పత్రిక, 1737 కలకత్తా తుఫాన్ గురించి రాసింది —" /> },
  { id: "b4-mag2", Scene: MagScene, cam: [0.16, 1.02, 0.34, 0.0, 0.77, 0.06, 30, 0], t: 1, glow: 0.12, overlay: <LCaps sub="ఇరవై వేల ఓడలు, పడవలు కొట్టుకుపోయాయట. మూడు లక్షల మంది చనిపోయారట. గంగలో నీళ్లు నలభై అడుగులు పెరిగాయట." /> },
  { id: "b4-pop", Scene: MagScene, cam: [0.02, 1.32, 0.5, 0.02, 0.77, 0.04, 34, 0], t: 1, glow: 0.12, overlay: <><Numbers cols={[["10–20 వేలు", "అప్పటి కలకత్తా జనాభా"], ["~3,000", "కంపెనీ లెక్క · మరణాలు"]]} size={150} /><LCaps sub="అప్పుడు కలకత్తా ఒక చిన్న పట్టణం — పది, ఇరవై వేల మంది ఉండేవాళ్లు." /></> },
  { id: "b4-pop2", Scene: MagScene, cam: [0.16, 1.02, 0.34, 0.0, 0.77, 0.06, 30, 0], t: 1, glow: 0.12, overlay: <><Numbers cols={[["~3,000", "కంపెనీ లెక్క · మరణాలు"]]} size={150} /><LCaps sub="కంపెనీ లెక్క ప్రకారం చనిపోయింది *దాదాపు మూడు వేల మంది.*" /></> },
  { id: "b4-book", Scene: BookScene, cam: [0.02, 1.3, 0.5, 0.02, 0.77, 0.04, 34, 0], t: 1, glow: 0.12, overlay: <LCaps top="1976" sub="1976 లో ఒక అమెరికన్ డిజాస్టర్ పుస్తకం… ఆ నంబర్లని *కోరంగి పక్కన* రాసింది." /> },
  { id: "b4-chain2", Scene: LetterBooks, cam: [-0.95, 1.2, 0.75, -0.3, 0.8, -0.12, 34, 0], t: 1, glow: 0.12, overlay: <><Chain n={3} /><LCaps sub="2007 లో వికీపీడియాలోకి వచ్చింది — తేదీ కూడా తప్పుగా, నవంబర్ 25." /></> },
  { id: "b4-chain3", Scene: LetterBooks, cam: [-0.95, 1.2, 0.75, -0.3, 0.8, -0.12, 34, 0], t: 1, glow: 0.12, overlay: <><Chain n={4} /><LCaps sub="2014 లో అమెరికా ప్రభుత్వ సంస్థ NOAA కి చెందిన ఒక ల్యాబ్ బ్లాగ్ కూడా అదే రాసింది." /></> },
  { id: "b4-rumour", Scene: LetterBooks, cam: [-0.95, 1.2, 0.75, -0.3, 0.8, -0.12, 34, 0], t: 1, glow: 0.12, overlay: <><Chain n={4} /><LCaps sub="అలా ఒక పాత లండన్ పుకారు… *మన కోరంగి చరిత్ర* అయిపోయింది." /></> },
  { id: "b4-truth", Scene: RuinScene, cam: [HOUSE.p[0] + 34, 15, HOUSE.p[2] + 52, HOUSE.p[0] - 4, 1, HOUSE.p[2] - 4, 34, 0], t: 2, haze: [80, 500], hazeColor: "#A3A7A6", glow: 0.03, overlay: <LCaps sub="మూడు లక్షలు కాదు. కానీ ఒక్క ఉదయంలో ఒక ఊరు మొత్తం తుడిచిపెట్టుకుపోవడం —" /> },
  { id: "b4-truth2", Scene: RuinScene, cam: [WELL[0] - 3.5, 2.0, WELL[2] + 5.5, WELL[0] + 0.6, 0.7, WELL[2], 34, 0], t: 2, haze: [80, 500], hazeColor: "#A3A7A6", glow: 0.03, overlay: <LCaps sub="ఆ నిజం ఏ పుకారు కంటే *భయంకరమైనది.*" /> },
  wideOf("f39", "b4-silt", <LCaps sub="మరి కోరంగిని నిజంగా చంపింది ఏంటి? ఒక్క తుఫాన్ కాదు." />, { Scene: SiltOld }),
  wideOf("f40", "b4-silt2", <LCaps top="GODAVARI SILT" sub="ముఖ్యంగా… *గోదావరి తెచ్చిన మట్టి.*" />, { Scene: SiltOld }),
  wideOf("f41", "b4-silt3", <LCaps top="~1 FT EVERY 10 YEARS" sub="అదే మట్టి నెమ్మదిగా బే ని నింపేసింది. పదేళ్లకి ఒక అడుగు లోతు తగ్గుతోందని అప్పట్లో రాశారు." />, { Scene: SiltOld }),
  { id: "b4-trade", Scene: SiltOld, cam: [4, 5, 40, -6, 2, -60, 34, 0], t: 2, sky: "day", haze: [200, 1600], hazeColor: "#CFD7DC", glow: 0.04, overlay: <><Numbers cols={[["Rs 8,22,000", "1877–78"], ["Rs 33,000", "1884–85"]]} /><LCaps sub="1877–78 లో ఎనిమిది లక్షల రూపాయల సముద్ర వ్యాపారం. 1884–85 కి, ముప్పై మూడు వేలు." /></> },
  { id: "b4-zero", Scene: SiltOld, cam: [-4, 1.5, 16, -10, 0.6, 8, 34, 0], t: 2, sky: "day", haze: [200, 1600], hazeColor: "#CFD7DC", glow: 0.04, overlay: <><Numbers cols={[["0", "ఓడలు · 1900–01"]]} size={170} /><LCaps sub="1900–01 సంవత్సరంలో… ఒక్క ఓడ కూడా కోరంగికి *రాలేదు.*" /></> },
  { id: "b4-inland", Scene: InlandLight, cam: [14, 34, 170, 0, 12, 40, 34, 0], t: 2, sky: "day", haze: [160, 900], hazeColor: "#D9DDD2", glow: 0.04, overlay: <LCaps top="HOPE ISLAND LIGHT · 1902" sub="డెల్టా నేల పెరిగి, లైట్ హౌస్ సముద్రానికి మైళ్ల దూరంలో ఉండిపోయింది. 1902 లో దాన్ని వదిలేశారు." /> },
  wideOf("f42", "b4-kakinada", <LCaps title={["KAKINADA", "TODAY"]} sub="కోరంగి పడిపోతుంటే, పక్కనే ఉన్న కాకినాడ ఆ స్థానాన్ని తీసుకుంది." />, {}, 0.75),
  { id: "b4-mangrove", Scene: MangroveDense, cam: [0, 46, 200, 0, 2, -30, 34, 0], t: 2, sky: "day", haze: [260, 1300], hazeColor: "#AEB9BE", glow: 0.06, overlay: <LCaps title={["CORINGA", "TODAY"]} sub="పాత రేవు పక్కనే ఉన్న ఈ మడ అడవులు… ఇప్పుడు కోరంగి వన్యప్రాణి అభయారణ్యం." /> },
  { id: "b4-mangrove2", Scene: MangroveDense, cam: [30, 12, 150, -10, 6, 20, 34, 0], t: 2, sky: "day", haze: [260, 1300], hazeColor: "#AEB9BE", glow: 0.06, overlay: <LCaps top="CORINGA WILDLIFE SANCTUARY · SINCE 1978" sub="తూర్పు తీరంలోని *అతిపెద్ద మడ అడవుల్లో* ఇదొకటి." /> },
  { id: "b4-shelter", Scene: ShelterScene, cam: [6, 4, BANK + 4, -4, 4, BANK + 40, 40, 0], t: 2, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <LCaps top="CYCLONE SHELTER · 2025" sub="ఈసారి రాష్ట్రమంతా దాదాపు *రెండు లక్షల మందిని* ముందే షెల్టర్లకి తరలించారు." /> },
  { id: "b4-shelter2", Scene: ShelterScene, cam: [-18, 2.5, BANK + 16, -4, 4.5, BANK + 40, 38, 0], t: 3, haze: [50, 380], hazeColor: "#6E777B", glow: 0.03, overlay: <><Numbers cols={[["~2 లక్షలు", "తరలింపు"], ["3", "ప్రాణ నష్టం"]]} /><LCaps sub="చనిపోయింది ముగ్గురు. ప్రాణ నష్టం… వేళ్ల మీద లెక్కపెట్టేంత." /></> },
  { id: "b4-changed", Scene: MangroveDense, cam: [0, 24, 170, 0, 6, 0, 34, 0], t: 2, sky: "day", haze: [160, 900], hazeColor: "#B7BFC2", glow: 0.04, overlay: <LCaps sub="సముద్రం మారలేదు. మారింది మనం — హెచ్చరికలు, తరలింపు, *ఈ మడ అడవులు.*" /> },
  wideOf("f01", "b4-1787", <LCaps top="CORINGA · 1787" sub="1787 లో కోరంగి ప్రజలకి హెచ్చరికలు లేవు, షెల్టర్లు లేవు." />, {}, 0.8),
  wideOf("f02", "b4-hope", <LCaps sub="వాళ్లకి ఉన్నది తాటాకు పైకప్పులు… *సముద్రం తగ్గుతుందనే ఆశ.*" />, { cam: wideCam(1.0).map((v, i) => (i === 6 ? v * 0.66 : v)), camFn: undefined }),
  { id: "b4-end", Scene: PortDive, cam: [30, 46, BANK + 78, -4, 0, BANK - 14, 34, 0], t: 2, sky: "day", haze: [200, 1300], hazeColor: "#E1DCD2", glow: 0.05, overlay: <><EndCard4 /><LCaps sub="మన కాకినాడ పక్కనే జరిగిన ఈ కథ మీకు ఇంతకు ముందు తెలుసా? *కామెంట్ లో చెప్పండి.*" /></> },
);
