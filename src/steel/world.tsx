// The plant world, as it really is: dry red-earth ground with concrete aprons and asphalt roads, tree-lined, green
// hills behind, late-afternoon sun. Building blocks for every shot: lighting, ground, roads, trees, hills, rail track,
// open halls (for the shops), sheds, chimneys, conveyor galleries, pipe racks, lamp masts, heaps of material.
// Metres, y up, the camera normally looks towards −z.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { SA, SM, rnd, worldUV } from "./kit";
import { HAVE, Model, useModel } from "./models";

export type P3 = [number, number, number];
export const B: React.FC<{ s: P3; p: P3; m: THREE.Material; rot?: P3; uv?: number; shadow?: boolean }> = ({ s, p, m, rot, uv = 4, shadow = true }) => {
  const g = useMemo(() => worldUV(new THREE.BoxGeometry(s[0], s[1], s[2]), uv), [s[0], s[1], s[2], uv]);
  return <mesh geometry={g} position={p} rotation={rot} material={m} castShadow={shadow} receiveShadow />;
};
export const Cyl: React.FC<{ r: number; h: number; p: P3; m: THREE.Material; axis?: "x" | "y" | "z"; seg?: number; r2?: number; uv?: number; shadow?: boolean }> = ({ r, h, p, m, axis = "y", seg = 24, r2, uv = 4, shadow = true }) => {
  const g = useMemo(() => { const g = new THREE.CylinderGeometry(r, r2 ?? r, h, seg); if (axis === "x") g.rotateZ(Math.PI / 2); if (axis === "z") g.rotateX(Math.PI / 2); return worldUV(g, uv); }, [r, r2, h, seg, axis, uv]);
  return <mesh geometry={g} position={p} material={m} castShadow={shadow} receiveShadow />;
};
// a beam between two points (box of section w×w)
export const Beam: React.FC<{ a: P3; b: P3; w?: number; m: THREE.Material }> = ({ a, b, w = 0.3, m }) => {
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), mid = A.clone().add(Bv).multiplyScalar(0.5);
  return <mesh position={mid.toArray() as P3} quaternion={q} material={m} castShadow><boxGeometry args={[w, len, w]} /></mesh>;
};
// a pipe along a list of points
export const Pipe: React.FC<{ pts: P3[]; r: number; m: THREE.Material; seg?: number }> = ({ pts, r, m, seg = 14 }) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.05), Math.max(12, pts.length * 10), r, seg, false), [pts, r, seg]);
  return <mesh geometry={g} material={m} castShadow receiveShadow />;
};

// ---------- lighting: late afternoon. `k` scales the sun (interiors use less), `inside` adds neutral fill ----------
export const Day: React.FC<{ a: SA; at: number[]; span?: number; sunK?: number; fog?: [number, number]; env?: number; exposure?: number; dir?: P3; sky?: number }> = ({ a, at, span = 120, sunK = 1, fog = [300, 2600], env = 0.85, exposure = 1.0, dir = [-0.55, 0.5, 0.67], sky = 1 }) => {
  const { scene, gl } = useThree();
  useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; }, [gl]);
  gl.toneMappingExposure = exposure;
  scene.environment = a.sky; scene.environmentIntensity = env * (0.3 + 0.7 * sky); scene.background = a.sky; scene.backgroundIntensity = 0.1 + 0.9 * sky * sky;
  scene.fog = new THREE.Fog("#B9B3AC", fog[0], fog[1]);
  const sun = useMemo(() => {
    const d = new THREE.DirectionalLight("#FFD3A0", 3.0 * sunK), sc = d.shadow.camera;
    d.castShadow = true; d.shadow.mapSize.set(2048, 2048); sc.left = -span; sc.right = span; sc.top = span; sc.bottom = -span; sc.near = 1; sc.far = span * 6;
    d.shadow.bias = -0.0004; d.shadow.normalBias = span / 500;
    return d;
  }, [span, sunK]);
  const v = new THREE.Vector3(...dir).normalize().multiplyScalar(span * 2.5);
  sun.position.set(at[3] + v.x, at[4] + v.y, at[5] + v.z); sun.target.position.set(at[3], at[4], at[5]); sun.target.updateMatrixWorld();
  return (
    <>
      <primitive object={sun} /><primitive object={sun.target} />
      <hemisphereLight args={["#BFD0E6", "#8A7460", 0.75]} intensity={0.75 * (0.3 + 0.7 * sky)} />
    </>
  );
};
// ---------- ground: red earth everywhere, optional concrete apron and roads ----------
const flat = (() => { const c = new Map<number, THREE.BufferGeometry>(); return (size: number) => { if (!c.has(size)) { const g = new THREE.PlaneGeometry(size, size); g.rotateX(-Math.PI / 2); c.set(size, worldUV(g, 6)); } return c.get(size)!; }; })();
export const Ground: React.FC<{ m: SM; size?: number; apron?: [number, number, number, number]; y?: number; grass?: boolean }> = ({ m, size = 4000, apron, y = 0, grass }) => (
  <>
    <mesh geometry={flat(size)} position={[0, y, 0]} material={grass ? m.grass : m.earth} receiveShadow />
    {apron ? <B s={[apron[2], 0.3, apron[3]]} p={[apron[0], y + 0.02, apron[1]]} m={m.concrete} uv={6} shadow={false} /> : null}
  </>
);
// an asphalt road along x or z with a centre line and kerbs
export const Road: React.FC<{ m: SM; from: [number, number]; to: [number, number]; w?: number }> = ({ m, from, to, w = 9 }) => {
  const dx = to[0] - from[0], dz = to[1] - from[1], len = Math.hypot(dx, dz), a = Math.atan2(dx, dz);
  return (
    <group position={[(from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2]} rotation={[0, a, 0]}>
      <B s={[w, 0.12, len]} p={[0, 0.07, 0]} m={m.asphalt} uv={5} shadow={false} />
      {Array.from({ length: Math.floor(len / 8) }, (_, i) => <B key={i} s={[0.18, 0.02, 3.2]} p={[0, 0.14, -len / 2 + 4 + i * 8]} m={m.white} shadow={false} />)}
      {[-1, 1].map((s) => <B key={s} s={[0.3, 0.28, len]} p={[s * (w / 2 + 0.15), 0.14, 0]} m={m.concrete} uv={3} />)}
    </group>
  );
};
// trees: instanced trunks and crowns of six uneven blobs in three dark greens
const blob = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (!g) { g = new THREE.IcosahedronGeometry(1, 3); const p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + 0.16 * Math.sin(v.x * 5.1 + v.y * 3.3) * Math.cos(v.z * 4.7 + v.y * 2.1) + 0.08 * Math.sin(v.x * 11 + v.z * 9); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y * 0.85, v.z); } g.computeVertexNormals(); } return g; }; })();
const TREE_KINDS = ["tree1", "tree2", "tree3"];
// trees: the library models (tree1 / tree2 / tree3, instanced) for the `near` trees closest to `focus`, where they are
// seen properly; the light code trees (trunk + six uneven blobs in three greens) for the rest, far away
export const Trees: React.FC<{ m: SM; at: [number, number][]; h?: number; seed?: number; focus?: [number, number]; near?: number }> = ({ m, at, h = 9, seed = 3, focus = [0, 0], near = 14 }) => {
  const g1 = useModel("tree1"), g2 = useModel("tree2"), g3 = useModel("tree3");
  const want = TREE_KINDS.filter((k) => HAVE[k]).length;
  const { nearAt, farAt } = useMemo(() => {
    if (!want) return { nearAt: [] as [number, number][], farAt: at };
    const order = at.map((_, i) => i).sort((i, j) => Math.hypot(at[i][0] - focus[0], at[i][1] - focus[1]) - Math.hypot(at[j][0] - focus[0], at[j][1] - focus[1]));
    const pick = new Set(order.slice(0, near));
    return { nearAt: at.filter((_, i) => pick.has(i)), farAt: at.filter((_, i) => !pick.has(i)) };
  }, [at, want, near, focus[0], focus[1]]);
  const real = useMemo(() => {
    const gs = [g1, g2, g3].filter(Boolean) as THREE.Group[];
    if (!want || gs.length < want) return [];
    const R = rnd(seed + 17), o = new THREE.Object3D(), out: THREE.InstancedMesh[] = [], broad = gs.slice(0, Math.max(1, gs.length - (HAVE.tree3 ? 1 : 0)));
    // mostly the broadleaf trees; about one in six is the palm
    const pick = nearAt.map(() => (HAVE.tree3 && gs.length > 1 && R() < 0.16 ? gs.length - 1 : Math.floor(R() * broad.length))), sc = nearAt.map(() => 0.8 + R() * 0.45), yaw = nearAt.map(() => R() * 6.28);
    gs.forEach((g, gi) => {
      const idx = nearAt.map((_, i) => i).filter((i) => pick[i] === gi); if (!idx.length) return;
      const size = g.userData.size as THREE.Vector3; g.updateMatrixWorld(true);
      g.traverse((ob) => {
        const me = ob as THREE.Mesh; if (!me.isMesh) return;
        const im = new THREE.InstancedMesh(me.geometry, me.material, idx.length);
        idx.forEach((i, j) => { o.position.set(nearAt[i][0], 0, nearAt[i][1]); o.rotation.set(0, yaw[i], 0); o.scale.setScalar((h * 1.2 * sc[i]) / size.y); o.updateMatrix(); im.setMatrixAt(j, o.matrix.clone().multiply(me.matrixWorld)); });
        im.castShadow = im.receiveShadow = true; im.frustumCulled = false; out.push(im);
      });
    });
    return out;
  }, [g1, g2, g3, nearAt, h, seed, want]);
  const parts = useMemo(() => {
    const at = farAt;
    if (!at.length) return [];
    const R = rnd(seed), o = new THREE.Object3D(), n = at.length, K = 6;
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.3, 1, 8), m.trunk, n);
    const crowns = [m.leaf, m.leaf2, m.leaf3].map((mat) => new THREE.InstancedMesh(blob(), mat, n * 2));
    at.forEach(([x, z], i) => {
      const hh = h * (0.7 + R() * 0.6), th = hh * 0.42;
      o.position.set(x, th / 2, z); o.rotation.set(0, R() * 6, 0); o.scale.set(1.2, th, 1.2); o.updateMatrix(); trunks.setMatrixAt(i, o.matrix);
      for (let k = 0; k < K; k++) {
        const a = R() * 6.28, rr = k === 0 ? 0 : hh * (0.14 + R() * 0.16), yy = th + hh * (0.12 + R() * 0.34);
        o.position.set(x + Math.cos(a) * rr, yy, z + Math.sin(a) * rr); o.rotation.set(R() * 3, R() * 6, R() * 3); o.scale.setScalar(hh * (0.2 + R() * 0.13)); o.updateMatrix();
        crowns[k % 3].setMatrixAt(i * 2 + Math.floor(k / 3), o.matrix);
      }
    });
    for (const k of [trunks, ...crowns]) { k.castShadow = true; k.receiveShadow = true; }
    return [trunks, ...crowns];
  }, [farAt, h, seed, m]);
  return <>{[...real, ...parts].map((p, i) => <primitive key={i} object={p} />)}</>;
};
export const row = (x0: number, z0: number, x1: number, z1: number, n: number): [number, number][] => Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), z0 + ((z1 - z0) * i) / (n - 1)]);
// green hills on the horizon (the Yarada / Gangavaram ranges): a ring of noisy ridges beyond `r`
export const Hills: React.FC<{ m: SM; r?: number; h?: number; seed?: number; from?: number; to?: number }> = ({ m, r = 900, h = 160, seed = 4, from = Math.PI * 0.9, to = Math.PI * 2.1 }) => {
  const geo = useMemo(() => {
    const R = rnd(seed), n = 90, rows = 10, pos: number[] = [], idx: number[] = [];
    const ph = Array.from({ length: 6 }, () => R() * 6), amp = Array.from({ length: 6 }, () => 0.4 + R() * 0.6);
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) {
      const a = from + ((to - from) * i) / n, v = j / rows, rr = r + v * r * 0.9;
      let e = 0; for (let k = 0; k < 6; k++) e += amp[k] * Math.sin(a * (2 + k * 1.7) + ph[k]);
      const y = Math.max(0, (0.55 + 0.45 * e / 3)) * h * Math.sin(v * Math.PI) * (0.7 + 0.3 * Math.sin(a * 9 + v * 4));
      pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr);
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const col: number[] = []; for (let i = 0; i < pos.length; i += 3) { const k = 0.8 + 0.4 * R() + 0.25 * Math.sin(pos[i] * 0.02 + pos[i + 2] * 0.017); col.push(0.62 * k, 0.72 * k, 0.5 * k); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }, [r, h, seed, from, to]);
  return <mesh geometry={geo} material={m.hill} receiveShadow />;
};
// a lamp mast (street / yard light)
export const LampMast: React.FC<{ p: P3; h?: number; m: SM; power?: number; ry?: number; on?: boolean }> = ({ p, h = 14, m, power = 1, ry = 0, on = false }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl r={0.16} h={h} p={[0, h / 2, 0]} m={m.steel} seg={10} />
    <B s={[2.6, 0.12, 0.12]} p={[0, h, 0]} m={m.steel} />
    {[-1.2, 1.2].map((x) => <B key={x} s={[0.5, 0.18, 0.24]} p={[x, h - 0.1, 0]} m={on ? m.lamp : m.white} shadow={false} />)}
    {on ? <pointLight position={[0, h - 0.4, 0]} color="#FFB24A" intensity={90 * power} distance={60} decay={2} /> : null}
  </group>
);
// two rails on sleepers along z (z0..z1) on a ballast bed
export const Track: React.FC<{ x: number; z0: number; z1: number; m: SM }> = ({ x, z0, z1, m }) => {
  const len = z1 - z0, zc = (z0 + z1) / 2;
  const sleepers = useMemo(() => {
    const n = Math.floor(len / 0.7), mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(2.5, 0.16, 0.24), m.concrete, n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { o.position.set(x, 0.3, z0 + i * 0.7); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }
    mesh.receiveShadow = true; return mesh;
  }, [x, z0, z1, m]);
  return (
    <group>
      <B s={[4.2, 0.5, len]} p={[x, 0.0, zc]} m={m.gravel} uv={3} shadow={false} />
      {[-0.72, 0.72].map((dx) => <B key={dx} s={[0.08, 0.16, len]} p={[x + dx, 0.46, zc]} m={m.steel} />)}
      <primitive object={sleepers} />
    </group>
  );
};
export const RAIL_Y = 0.54;   // top of rail
// a closed corrugated shed with a ridge roof (background buildings)
export const Shed: React.FC<{ p: P3; w: number; h: number; d: number; m: SM; ry?: number; red?: boolean }> = ({ p, w, h, d, m, ry = 0, red }) => {
  const roof = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.5, 0); s.lineTo(0, w * 0.16); s.lineTo(w / 2 + 0.5, 0); s.lineTo(-w / 2 - 0.5, 0); const g = new THREE.ExtrudeGeometry(s, { depth: d + 1, bevelEnabled: false }); g.translate(0, h, -d / 2 - 0.5); return worldUV(g, 3); }, [w, h, d]);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B s={[w, h, d]} p={[0, h / 2, 0]} m={red ? m.corrRed : m.corr} uv={3} />
      <mesh geometry={roof} material={m.corr} castShadow receiveShadow />
      <B s={[w * 0.2, h * 0.55, 0.3]} p={[0, h * 0.275, d / 2 + 0.05]} m={m.darkSteel} />
    </group>
  );
};
// an open hall for the shops: floor slab, two rows of columns with crane beams, roof trusses and a corrugated roof,
// a back wall and upper side cladding; open towards +z (the camera). Lights hang from the trusses.
export const Hall: React.FC<{ m: SM; w: number; d: number; h: number; p?: P3; lamps?: number; back?: boolean }> = ({ m, w, d, h, p = [0, 0, 0], lamps = 3, back = true }) => {
  const bays = Math.max(2, Math.round(d / 12)), zs = Array.from({ length: bays + 1 }, (_, i) => -d / 2 + (d * i) / bays);
  const roof = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-w / 2 - 1, 0); s.lineTo(0, w * 0.12); s.lineTo(w / 2 + 1, 0); s.lineTo(w / 2 + 1, -0.25); s.lineTo(0, w * 0.12 - 0.25); s.lineTo(-w / 2 - 1, -0.25); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, h, -d / 2); return worldUV(g, 3); }, [w, h, d]);
  return (
    <group position={p}>
      <B s={[w + 4, 0.4, d + 4]} p={[0, 0.02, 0]} m={m.concrete} uv={6} shadow={false} />
      {zs.map((z) => [-1, 1].map((s) => <B key={`${z}${s}`} s={[0.9, h, 0.9]} p={[s * w / 2, h / 2, z]} m={m.rustDark} uv={2} />))}
      {[-1, 1].map((s) => <B key={s} s={[0.8, 1.4, d]} p={[s * (w / 2 - 0.9), h - 4.5, 0]} m={m.yellow} uv={3} />)}
      {zs.map((z) => <group key={z}><Beam a={[-w / 2, h, z]} b={[0, h + w * 0.12, z]} w={0.4} m={m.rustDark} /><Beam a={[w / 2, h, z]} b={[0, h + w * 0.12, z]} w={0.4} m={m.rustDark} /><Beam a={[-w / 2, h - 1.2, z]} b={[w / 2, h - 1.2, z]} w={0.35} m={m.rustDark} /></group>)}
      <mesh geometry={roof} material={m.corr} castShadow receiveShadow />
      {back ? <B s={[w, h, 0.3]} p={[0, h / 2, -d / 2]} m={m.corr} uv={3} /> : null}
      {[-1, 1].map((s) => <B key={s} s={[0.3, h * 0.45, d]} p={[s * (w / 2 + 0.5), h * 0.775, 0]} m={m.corr} uv={3} />)}
      {Array.from({ length: lamps }, (_, i) => -d / 2 + ((i + 0.5) * d) / lamps).map((z) => <group key={z}><B s={[1.4, 0.25, 0.6]} p={[0, h - 1.5, z]} m={m.lampWhite} shadow={false} /><pointLight position={[0, h - 2.5, z]} color="#FFEBD0" intensity={h * h * 2.2} distance={h * 4} decay={2} /></group>)}
    </group>
  );
};
// a chimney: the library model when present, else a tapered concrete stack with bands
export const Chimney: React.FC<{ p: P3; h: number; r: number; m: SM }> = ({ p, h, r, m }) => (
  <group position={p}>
    <Cyl r={r * 0.7} r2={r} h={h} p={[0, h / 2, 0]} m={m.concrete} seg={28} uv={6} />
    {[0.86, 0.9, 0.94].map((k, i) => <Cyl key={k} r={r * (1 - 0.3 * k) + 0.06} h={h * 0.035} p={[0, h * k, 0]} m={i === 1 ? m.white : m.red} seg={28} />)}
  </group>
);
// an elevated conveyor gallery on trestles
export const Gallery: React.FC<{ from: P3; to: P3; m: SM; w?: number }> = ({ from, to, m, w = 3.2 }) => {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize()), mid = a.clone().add(b).multiplyScalar(0.5);
  const legs: P3[] = []; for (let t = 0.08; t < 0.97; t += 14 / len) { const p = a.clone().addScaledVector(d, t); legs.push([p.x, p.y, p.z]); }
  return (
    <group>
      <group position={mid.toArray() as P3} quaternion={q}><B s={[w, w * 0.85, len]} p={[0, 0, 0]} m={m.corr} uv={3} /><B s={[w + 0.3, 0.3, len]} p={[0, -w * 0.45, 0]} m={m.darkSteel} /></group>
      {legs.map((p, i) => p[1] > 2 ? <group key={i}><Beam a={[p[0] - 1.6, 0, p[2]]} b={[p[0] - 0.8, p[1] - w * 0.45, p[2]]} w={0.3} m={m.rustDark} /><Beam a={[p[0] + 1.6, 0, p[2]]} b={[p[0] + 0.8, p[1] - w * 0.45, p[2]]} w={0.3} m={m.rustDark} /><Beam a={[p[0] - 1.2, p[1] * 0.5, p[2]]} b={[p[0] + 1.2, p[1] * 0.5, p[2]]} w={0.2} m={m.rustDark} /></group> : null)}
    </group>
  );
};
// a pipe rack: three pipes on portal frames along x
export const PipeRack: React.FC<{ p: P3; len: number; m: SM; ry?: number }> = ({ p, len, m, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-1.4, 0, 1.4].map((z, i) => <Cyl key={z} r={0.5 - i * 0.08} h={len} p={[0, 6.2, z]} m={i === 1 ? m.rust : m.sheet} axis="x" seg={16} />)}
    {Array.from({ length: Math.floor(len / 10) + 1 }, (_, i) => -len / 2 + i * 10).map((x) => <group key={x}>{[-2, 2].map((z) => <B key={z} s={[0.3, 6.6, 0.3]} p={[x, 3.3, z]} m={m.rustDark} />)}<B s={[0.3, 0.3, 4.6]} p={[x, 5.5, 0]} m={m.rustDark} /></group>)}
  </group>
);
// a heap of material: a mound with instanced chunks over it
export const Heap: React.FC<{ p: P3; r: number; h: number; m: THREE.Material; seed?: number; n?: number; long?: number }> = ({ p, r, h, m, seed = 1, n = 2600, long = 1 }) => {
  const mound = useMemo(() => { const g = new THREE.ConeGeometry(r, h, 48, 6); g.scale(1, 1, long); return worldUV(g, 3); }, [r, h, long]);
  const inst = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 1), mesh = new THREE.InstancedMesh(g, m, n), R = rnd(seed), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const t = Math.pow(R(), 0.6), a = R() * Math.PI * 2, rr = r * t, y = h * (1 - t) * 0.98;
      o.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr * long); o.rotation.set(R() * 3, R() * 3, R() * 3); const s = 0.3 + R() * 0.45; o.scale.set(s, s * 0.8, s); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    }
    mesh.castShadow = mesh.receiveShadow = true; return mesh;
  }, [r, h, m, seed, n, long]);
  return <group position={p}><mesh geometry={mound} position={[0, h / 2, 0]} material={m} castShadow receiveShadow /><primitive object={inst} /></group>;
};
// the plant skyline for backgrounds: sheds, stacks, a gas holder, galleries
export const Skyline: React.FC<{ m: SM; z?: number; span?: number }> = ({ m, z = -260, span = 700 }) => {
  const items = useMemo(() => { const R = rnd(7); return Array.from({ length: Math.round(span / 50) }, (_, i) => ({ x: -span / 2 + i * 50 + (R() - 0.5) * 16, w: 26 + R() * 26, h: 14 + R() * 20, d: 40 + R() * 40, red: R() > 0.75 })); }, [span]);
  return (
    <group>
      {items.map((s, i) => <Shed key={i} p={[s.x, 0, z - s.d / 2]} w={s.w} h={s.h} d={s.d} m={m} red={s.red} />)}
      {[-0.36, -0.1, 0.2, 0.42].map((k, i) => <Model key={k} name="stack" h={80 + i * 14} p={[k * span, 0, z - 90 - i * 12]} fallback={<Chimney p={[k * span, 0, z - 90 - i * 12]} h={80 + i * 14} r={3.6} m={m} />} />)}
      <Cyl r={22} h={38} p={[span * 0.3, 19, z - 120]} m={m.sheet} seg={40} uv={6} />
      <Gallery from={[-span * 0.45, 8, z - 20]} to={[-span * 0.15, 46, z - 60]} m={m} />
    </group>
  );
};

// a height ruler: a white staff with a tick at every floor (3 m) and a long tick every 10 floors
export const Ruler: React.FC<{ p: P3; h: number; m: SM }> = ({ p, h, m }) => (
  <group position={p}>
    <B s={[0.5, h, 0.5]} p={[0, h / 2, 0]} m={m.white} shadow={false} />
    {Array.from({ length: Math.floor(h / 3) + 1 }, (_, i) => <B key={i} s={[i % 10 === 0 ? 7 : 2.2, i % 10 === 0 ? 0.5 : 0.22, 0.4]} p={[(i % 10 === 0 ? 3.5 : 1.1), i * 3, 0]} m={i % 10 === 0 ? m.red : m.white} shadow={false} />)}
  </group>
);
