// Medigadda (Lakshmi) barrage on the Godavari, built from real-looking parts: the weathered concrete pier and the
// rusted radial gate are Meshy models made from photographic references (86 piers and 85 gates, instanced), the
// stop-log gantry and the control building likewise; the road deck, parapets, lamps, sill, hoist cylinders and the
// water are built here. The pond is held upstream, chosen gates are lifted with water tearing under them, white water
// and mist below, sand bars downstream, the bank with trees, traffic on the deck, men on the piers.
// `sink` lowers and tilts the piers of block 7 (what happened in October 2023); `pond` sets the upstream level.
// Metres; x along the barrage, +z downstream, the gate sill at y = 0.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Assets, foamTexture } from "../../polavaram/src/Test";
import { SA, makeMats, rnd } from "../../steel/src/kit";
import { B, Cyl, Hills, Trees, row } from "../../steel/src/world";
import { HAVE, Model, Person, useModel } from "../../steel/src/models";
import { Plume, Walker } from "../../steel/src/life";
import { Sparks } from "../../steel/src/fx";
import { Sign } from "../../steel/src/labels";
import { KalA, KalLight, RealWater, churnTexture, groundMat, sunDir, useGround } from "./env";
import { Rapids } from "./water";
import { RealA, toLocal } from "../../polavaram/src/realsite";
import { AXIS, BARRAGE_LL } from "./Scenes";

// the real land around Medigadda (Copernicus DEM + Sentinel-2) turned into the barrage's own frame: true heights (no
// exaggeration), the river at the tail-water level, stretched a little so the real banks meet our 1.87 km barrage;
// within ~1.4 km of the barrage it is pressed under the water so the built banks and river bed own the near ground
export const FarLand: React.FC<{ a: RealA }> = ({ a }) => {
  // (heights in metres above the tail water; the land is real, the barrage strip is cleared)
  const geo = useMemo(() => {
    const { rows, cols, lon0, lon1, lat0, lat1, m_per_deg_lat, m_per_deg_lon } = a.info;
    const W = (lon1 - lon0) * m_per_deg_lon, H = (lat1 - lat0) * m_per_deg_lat;
    const g = new THREE.PlaneGeometry(W, H, cols - 1, rows - 1); g.rotateX(-Math.PI / 2);
    const c = toLocal(a, BARRAGE_LL[0], BARRAGE_LL[1]), S = (BAYS * PITCH) / 1632, ca = Math.cos(-AXIS), sa = Math.sin(-AXIS);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const wx = p.getX(i) - c.x, wz = p.getZ(i) - c.z;
      const x = (wx * ca + wz * sa) * S, z = (-wx * sa + wz * ca) * S;
      let y = a.dem[i] - 89 + TAIL;
      const d = Math.hypot(Math.max(0, Math.abs(x) - X_END), z), k = Math.min(1, Math.max(0, (d - 1100) / 900));
      y = (TAIL - 4) + (y - (TAIL - 4)) * k * k * (3 - 2 * k);
      p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals(); return g;
  }, [a]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: a.tex, roughness: 0.95, color: "#F2EEE6" }), [a]);
  return <mesh geometry={geo} material={mat} receiveShadow />;
};

const KM = "kaleshwaram/models/";
for (const n of ["pier", "gate", "gantry", "controlroom", "motor", "impeller", "charminar", "pylon", "bay", "pumphouse", "outfall", "portal", "engineer1", "engineer2", "excavator", "suv", "transformer", "boat", "bird"]) HAVE[KM + n] = true;
export const PITCH = 22, BAYS = 85, X_END = (BAYS * PITCH) / 2, PIER_H = 27, PIER_Y = -5, DECK = PIER_Y + PIER_H + 0.6, GATE_W = 15.2;
export const POND = 12, TAIL = 1.5;
export const pierX = (i: number) => X_END - i * PITCH;                 // pier i (0..85), counted from the near bank
export const bayX = (b: number) => X_END - PITCH / 2 - b * PITCH;      // bay b (0..84)
// block 7 of the real barrage: piers 16 to 21 went down
export const SUNK = [16, 17, 18, 19, 20, 21];
const sinkOf = (i: number, sink: number) => { const k = SUNK.indexOf(i); return k < 0 ? 0 : sink * [0.45, 0.8, 1, 1, 0.75, 0.4][k]; };

// every sub-mesh of a loaded model, instanced with the given matrices (rebuilt when they change)
const Instances: React.FC<{ name: string; mats: THREE.Matrix4[]; h?: number; L?: number; stretch?: [number, number, number]; yaw?: number; lift?: number }> = ({ name, mats, h, L, stretch = [1, 1, 1], yaw = 0, lift = 0 }) => {
  const g = useModel(KM + name);
  const meshes = useMemo(() => {
    if (!g) return [];
    g.updateMatrixWorld(true);
    const out: { im: THREE.InstancedMesh; local: THREE.Matrix4 }[] = [];
    g.traverse((o) => { const me = o as THREE.Mesh; if (!me.isMesh) return; const im = new THREE.InstancedMesh(me.geometry, me.material, Math.max(1, mats.length)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; out.push({ im, local: me.matrixWorld.clone() }); });
    return out;
  }, [g, mats.length]);
  if (!g) return null;
  const size = g.userData.size as THREE.Vector3, k = L ? L / Math.max(size.x, size.z) : (h ?? 1) / size.y;
  const pre = new THREE.Matrix4().makeTranslation(0, lift, 0).multiply(new THREE.Matrix4().makeRotationY(yaw)).multiply(new THREE.Matrix4().makeScale(k * stretch[0], k * stretch[1], k * stretch[2]));
  for (const { im, local } of meshes) { mats.forEach((mt, i) => im.setMatrixAt(i, mt.clone().multiply(pre).multiply(local))); im.count = mats.length; im.instanceMatrix.needsUpdate = true; }
  return <>{meshes.map(({ im }, i) => <primitive key={i} object={im} />)}</>;
};

// Parts cut out of the Meshy bay model (made from a reference of one real-looking barrage bay): its curved steel gate
// and the steel hoist bridge with the hoist house, rope drums and railings. In the model (base at y = 0, centred) the
// piers stand at x = -0.07 and 0.295, the gate fills x 0.01..0.23 between y 0.13 and 0.45, the bridge is above 0.55.
const BAY_PIERS: [number, number][] = [[-0.13, -0.01], [0.23, 0.36]];
function cutModel(g: THREE.Group, keep: (x: number, y: number, z: number) => boolean) {
  g.updateMatrixWorld(true);
  const out: { geo: THREE.BufferGeometry; mat: THREE.Material }[] = [];
  g.traverse((o) => {
    const me = o as THREE.Mesh; if (!me.isMesh) return;
    const src = me.geometry, pa = src.attributes.position, na = src.attributes.normal, ua = src.attributes.uv, ix = src.index;
    const M = me.matrixWorld, N = new THREE.Matrix3().getNormalMatrix(M), v = new THREE.Vector3(), n = new THREE.Vector3();
    const P: number[] = [], NN: number[] = [], U: number[] = [];
    const tri = ix ? ix.count / 3 : pa.count / 3, id = (k: number) => (ix ? ix.getX(k) : k);
    const w = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    for (let t = 0; t < tri; t++) {
      for (let c = 0; c < 3; c++) w[c].fromBufferAttribute(pa, id(t * 3 + c)).applyMatrix4(M);
      const cx = (w[0].x + w[1].x + w[2].x) / 3, cy = (w[0].y + w[1].y + w[2].y) / 3, cz = (w[0].z + w[1].z + w[2].z) / 3;
      if (!keep(cx, cy, cz)) continue;
      for (let c = 0; c < 3; c++) {
        const k = id(t * 3 + c); v.copy(w[c]); P.push(v.x, v.y, v.z);
        if (na) { n.fromBufferAttribute(na, k).applyMatrix3(N).normalize(); NN.push(n.x, n.y, n.z); }
        if (ua) U.push(ua.getX(k), ua.getY(k));
      }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    if (NN.length) geo.setAttribute("normal", new THREE.Float32BufferAttribute(NN, 3)); else geo.computeVertexNormals();
    if (U.length) geo.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
    out.push({ geo, mat: me.material as THREE.Material });
  });
  return out;
}
const inPier = (x: number) => BAY_PIERS.some(([a, b]) => x > a && x < b);
const BayParts: React.FC<{ open: number[]; lift: number; sink: number }> = ({ open, lift, sink }) => {
  const g = useModel(KM + "bay");
  const parts = useMemo(() => {
    if (!g) return null;
    const gate = cutModel(g, (x, y) => x > 0.0 && x < 0.24 && y > 0.1 && y < 0.5);
    const top = cutModel(g, (x, y) => y > 0.52 && x > -0.07 && x < 0.295 && !(inPier(x) && y < 0.55));
    const mk = (list: { geo: THREE.BufferGeometry; mat: THREE.Material }[]) => list.map(({ geo, mat }) => { const im = new THREE.InstancedMesh(geo, mat, BAYS); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im; });
    for (const g2 of gate) { const mt = (g2.mat as THREE.MeshStandardMaterial).clone(); mt.color.set("#8E9AA3"); mt.roughness = 0.85; mt.metalness = 0.1; mt.envMapIntensity = 0.5; g2.mat = mt; }
    return { gate: mk(gate), top: mk(top) };
  }, [g]);
  if (!parts) return null;
  // gate: 0.22 model units -> the 15.2 m opening, 0.32 -> 11.5 m high, standing on the sill; open ones slide up
  const gk = GATE_W / 0.22, gy = 11.5 / 0.32;
  // bridge: one pier pitch per bay (0.365 units -> 22 m), sitting on the pier tops over the gate line
  const tk = PITCH / 0.365;
  for (let b = 0; b < BAYS; b++) {
    const s = (sinkOf(b, sink) + sinkOf(b + 1, sink)) / 2, up = open.includes(b) ? 9.5 * lift : 0;
    const mg = new THREE.Matrix4().makeTranslation(bayX(b), -s + up, -1.2).multiply(new THREE.Matrix4().makeScale(gk, gy, gk * 0.9)).multiply(new THREE.Matrix4().makeTranslation(-0.12, -0.13, -0.02));
    const mt = new THREE.Matrix4().makeTranslation(bayX(b), PIER_Y + PIER_H - s, -4).multiply(new THREE.Matrix4().makeScale(tk, tk * 0.8, tk * 0.9)).multiply(new THREE.Matrix4().makeTranslation(-0.1125, -0.56, -0.1));
    parts.gate.forEach((im) => im.setMatrixAt(b, mg)); parts.top.forEach((im) => im.setMatrixAt(b, mt));
  }
  [...parts.gate, ...parts.top].forEach((im) => (im.instanceMatrix.needsUpdate = true));
  return <>{[...parts.gate, ...parts.top].map((im, i) => <primitive key={i} object={im} />)}</>;
};

// a river staff gauge: a white enamel board with black E marks every 10 cm and red level numbers each metre; the pond
// surface (y = POND) reads RL 100 m. `y0`/`y1` are its ends in barrage metres.
function gaugeTexture(y0: number, y1: number) {
  const H = 2048, W = 256, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!; g.fillStyle = "#F4F1E8"; g.fillRect(0, 0, W, H);
  const py = (y: number) => H - ((y - y0) / (y1 - y0)) * H, rl = (y: number) => 100 + (y - POND);
  for (let y = Math.ceil(y0 * 10) / 10; y <= y1; y += 0.1) {
    const k = Math.round((y - POND) * 10), yy = py(y);
    g.fillStyle = Math.abs(k) % 10 === 0 ? "#C4231B" : "#141414";
    if (k % 2 === 0) g.fillRect(Math.abs(k) % 10 < 5 ? 26 : 120, yy - (H / ((y1 - y0) * 10)), 70, H / ((y1 - y0) * 10));
    if (k % 10 === 0) { g.font = "bold 92px Arial"; g.fillStyle = "#C4231B"; g.fillText(String(Math.round(rl(y))), 130, yy - 14); }
  }
  g.fillStyle = "#141414"; g.fillRect(0, 0, 8, H); g.fillRect(W - 8, 0, 8, H);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// a crack network drawn once: each stroke's brightness says how early it appears (1 = first), so a material's
// alphaTest can grow the cracks from their roots outwards
let crackTx: THREE.Texture | null = null;
function crackTexture() {
  if (crackTx) return crackTx;
  const W = 1024, H = 640, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!; g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.lineCap = "round"; g.lineJoin = "round";
  let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const walk = (x: number, y: number, ang: number, len: number, o0: number, o1: number, w: number, depth: number) => {
    const n = Math.round(len / 9); let px = x, py = y;
    for (let k = 0; k < n; k++) {
      const o = o0 + ((o1 - o0) * k) / n; ang += (r() - 0.5) * 0.7;
      const nx = px + Math.cos(ang) * 9, ny = py + Math.sin(ang) * 9, v = Math.round(255 * (1 - 0.9 * o));
      g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = Math.max(1.2, w * (1 - (k / n) * 0.6)); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
      if (depth < 3 && r() < 0.06) walk(nx, ny, ang + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7), len * (0.25 + r() * 0.3), o, Math.min(1, o + (o1 - o0) * 0.5), w * 0.6, depth + 1);
      px = nx; py = ny;
    }
  };
  // two main cracks rise from the waterline (bottom of the panel) diagonally, a third runs down from the top
  walk(W * 0.3, H, -1.25, 760, 0, 0.85, 6.5, 0); walk(W * 0.68, H, -1.9, 620, 0.1, 0.95, 5.5, 0); walk(W * 0.52, 0, 1.4, 420, 0.3, 1, 4.5, 0);
  crackTx = new THREE.CanvasTexture(c); return crackTx;
}
// concrete chunks and a puff of dust falling off the sinking block, `t` seconds after the bang (pure function of t)
const Debris: React.FC<{ t: number; x0: number; x1: number; y: number }> = ({ t, x0, x1, y }) => {
  const parts = useMemo(() => { const R = rnd(31); return Array.from({ length: 70 }, () => ({ x: x1 + R() * (x0 - x1), z: 11 + R() * 10, vx: (R() - 0.5) * 3, vz: 1 + R() * 4, vy: R() * 2.5, s: 0.15 + R() * R() * 0.7, d: R() * 0.35, r: R() * 6 })); }, [x0, x1]);
  const geo = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8E8A82", roughness: 0.95 }), []);
  return <>
    {parts.map((p, i) => { const tt = t - p.d; if (tt < 0) return null; const py = y - 0.4 + p.vy * tt - 4.9 * tt * tt; if (py < TAIL - 0.5) return null;
      return <mesh key={i} geometry={geo} material={mat} position={[p.x + p.vx * tt, py, p.z + p.vz * tt]} rotation={[p.r + tt * 3, tt * 2, 0]} scale={p.s} castShadow />; })}
    <Plume p={[(x0 + x1) / 2, y - 3, 18]} t={2 + t} n={60} rise={5} spread={(x0 - x1) * 0.7} size={7} life={3.5} wind={[0, -0.6, 3]} color="#B8AE9E" opacity={0.32 * Math.max(0, Math.min(1, t / 0.3)) * Math.max(0, 1 - t / 4)} seed={12} />
  </>;
};

export const Barrage: React.FC<{ pa: Assets; sa: SA; ka: KalA; cam: number[]; t: number; open?: number[]; lift?: number; az?: number; flip?: boolean; pond?: number; sink?: number; pierYaw?: number; exposure?: number; span?: number; refLine?: boolean; site?: RealA | null; bays?: boolean; gauge?: boolean; crew?: boolean; works?: boolean; cracks?: number; bang?: number }> = ({ pa, sa, ka, cam, t, open = [3, 4, 5, 6], lift = 1, az = 0.9, flip, pond = POND, sink = 0, pierYaw = -Math.PI / 2, exposure, span = 200, refLine, site, bays = true, gauge, crew, works, cracks = 0, bang = -1 }) => {
  void pa;
  const m = useMemo(() => makeMats(sa), [sa]);
  const sun = sunDir(ka, az, 0.24);
  const gr = useGround();
  const bankM = useMemo(() => (gr ? groundMat(gr, "grass", 800, 700, 9, "#E8E4D8") : m.grass), [gr, m]);
  const yardM = useMemo(() => (gr ? groundMat(gr, "gravel", 36, 32, 4) : m.gravel), [gr, m]);
  const deckM = useMemo(() => { const c = (m.concrete as THREE.MeshStandardMaterial).clone(); c.color.set("#8D8A84"); return c; }, [m]);
  // piers: each at its place, the sunk ones lower and leaning downstream
  const pierM = useMemo(() => Array.from({ length: BAYS + 1 }, (_, i) => { const s = sinkOf(i, sink); return new THREE.Matrix4().makeTranslation(pierX(i), PIER_Y - s, 0).multiply(new THREE.Matrix4().makeRotationX(s * 0.012)); }), [sink]);
  // gates: closed ones stand on the sill; open ones are swung up about their trunnions (pivot 6 m up, 3.2 m downstream)
  const gateM = useMemo(() => Array.from({ length: BAYS }, (_, b) => {
    const phi = open.includes(b) ? 0.62 * lift : 0, s = (sinkOf(b, sink) + sinkOf(b + 1, sink)) / 2;
    return new THREE.Matrix4().makeTranslation(bayX(b), -s, -1).multiply(new THREE.Matrix4().makeTranslation(0, 6, 3.2)).multiply(new THREE.Matrix4().makeRotationX(-phi)).multiply(new THREE.Matrix4().makeTranslation(0, -6, -3.2));
  }), [open.join(","), lift, sink]);
  // the road deck in one span per bay, so the spans over the sunk piers sag with them
  const deck = useMemo(() => Array.from({ length: BAYS }, (_, b) => { const s0 = sinkOf(b, sink), s1 = sinkOf(b + 1, sink); return { x: bayX(b), y: -(s0 + s1) / 2, rz: Math.atan2(s0 - s1, PITCH) }; }), [sink]);
  const foam = useMemo(() => {
    const mk = (rep: [number, number], churn = false) => { const tx = churn ? churnTexture() : foamTexture(); tx.repeat.set(rep[0], rep[1]); return new THREE.MeshBasicMaterial({ color: "#E9E6DC", alphaMap: tx, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }); };
    const fan = (z0: number, z1: number, w0: number, w1: number, pow: number, peak: number) => {
      const NXs = 10, NZs = 26, pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
      for (let j = 0; j <= NZs; j++) for (let i = 0; i <= NXs; i++) {
        const v = j / NZs, u = i / NXs, w = w0 + (w1 - w0) * v;
        pos.push((u * 2 - 1) * w, 0, z0 + (z1 - z0) * v); uv.push(u, v);
        col.push(1, 1, 1, peak * Math.min(1, Math.min(u, 1 - u) / 0.2) * Math.pow(1 - v, pow));
      }
      for (let j = 0; j < NZs; j++) for (let i = 0; i < NXs; i++) { const a0 = j * (NXs + 1) + i, b0 = a0 + 1, c0 = a0 + NXs + 1, d0 = c0 + 1; idx.push(a0, c0, b0, b0, c0, d0); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
    };
    return { streaks: mk([1, 0.7]), boil: mk([1.1, 2.2], true), wake: mk([0.6, 1.4], true), gStreaks: fan(-2, 88, 7.2, 12, 1.6, 0.7), gBoil: fan(-1, 46, 7.2, 12, 1.4, 1.3), gWake: fan(19.5, 95, 1.6, 7.5, 1.3, 0.75), gCollar: fan(-23, -14, 1.2, 4.2, 0.8, 0.6) };
  }, []);
  foam.streaks.alphaMap!.offset.y = t * 0.24; foam.boil.alphaMap!.offset.y = t * 0.16; foam.wake.alphaMap!.offset.y = t * 0.3;
  const crackM = useMemo(() => new THREE.MeshBasicMaterial({ color: "#17120E", alphaMap: crackTexture(), alphaTest: 0.5, transparent: false, side: THREE.DoubleSide }), []);
  crackM.alphaTest = 1 - 0.92 * Math.max(0.001, Math.min(1, cracks));
  const flowing = pond < TAIL + 1.5;   // run-of-river: the pond is down and the river runs through the open bays
  const nearPiers = Array.from({ length: BAYS + 1 }, (_, i) => i).filter((i) => Math.abs(pierX(i) - cam[0]) < 520);
  const bars = useMemo(() => { const R = rnd(21); return Array.from({ length: 18 }, () => ({ x: -800 + R() * 1700, z: 260 + R() * 1200, w: 70 + R() * 220, d: 30 + R() * 90, r: R() * 0.6 })); }, []);
  // sand bars: pale, wet-looking at the edges (a soft radial fade), never saturated orange
  const barM = useMemo(() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, "#fff"); gr.addColorStop(0.6, "#ccc"); gr.addColorStop(1, "#000"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.MeshStandardMaterial({ color: "#B9AD92", roughness: 1, alphaMap: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }); }, []);
  const L = BAYS * PITCH, gx = pierX(2) + PITCH / 2;
  const gaugeM = useMemo(() => (gauge ? new THREE.MeshStandardMaterial({ map: gaugeTexture(POND - 7, POND + 5), roughness: 0.45 }) : null), [gauge]);
  const sheetM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4B5257", roughness: 0.55, metalness: 0.6 }), []);
  const SXm = (pierX(15) + pierX(22)) / 2, SW = pierX(15) - pierX(22);
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={span} flip={flip} exposure={exposure} />
      <Instances name="pier" mats={pierM} h={PIER_H} yaw={pierYaw} stretch={[1, 1, 1.25]} />
      {bays ? <BayParts open={open} lift={lift} sink={sink} /> : <Instances name="gate" mats={gateM} L={GATE_W} />}
      {/* the sill between the piers and the apron below it */}
      <B s={[L, 6, 34]} p={[0, -3, 4]} m={deckM} uv={6} />
      <B s={[L, 3, 70]} p={[0, -2.2, 55]} m={deckM} uv={6} shadow={false} />
      {/* road deck on the downstream half of the pier tops: slab, parapets, asphalt, lamp posts; hoist cylinders to each gate */}
      {deck.map((d, b) => <group key={b} position={[d.x, d.y, 0]} rotation={[0, 0, d.rz]}>
        <B s={[PITCH + 0.05, 1.1, 9.4]} p={[0, DECK - 0.55, 16]} m={deckM} uv={5} />
        <B s={[PITCH + 0.05, 0.05, 7.4]} p={[0, DECK + 0.03, 16]} m={m.asphalt} uv={5} shadow={false} />
        {[11.6, 20.4].map((z) => <B key={z} s={[PITCH + 0.05, 1.0, 0.32]} p={[0, DECK + 0.5, z]} m={deckM} uv={3} />)}
        <B s={[3, 0.02, 0.16]} p={[0, DECK + 0.07, 16]} m={m.white} shadow={false} />
        {b % 2 === 0 ? <group position={[0, DECK, 20.4]}><Cyl r={0.1} h={8} p={[0, 4.5, 0]} m={m.steel} seg={8} /><B s={[0.14, 0.14, 2.2]} p={[0, 8.5, -1]} m={m.steel} /><B s={[0.5, 0.16, 0.8]} p={[0, 8.42, -2]} m={m.lampWhite} shadow={false} /></group> : null}
        {bays ? null : [-1, 1].map((k) => <mesh key={k} position={[k * (GATE_W / 2 - 0.5), 15.5, -2]} rotation={[0.28, 0, 0]} material={m.yellowWorn} castShadow><cylinderGeometry args={[0.22, 0.22, 9, 12]} /></mesh>)}
        {d.y !== 0 ? [-6, 2, 7].map((x, i) => <mesh key={i} position={[x, DECK + 0.08, 16]} rotation={[-Math.PI / 2, 0, 0.4 * (i - 1)]}><planeGeometry args={[0.35, 7.6]} /><meshBasicMaterial color="#120E0A" /></mesh>) : null}
      </group>)}
      {/* where the deck used to run over the sunk block: a red line at the old level */}
      {refLine ? <mesh position={[(pierX(13) + pierX(24)) / 2, DECK + 1.1, 20.9]}><boxGeometry args={[pierX(13) - pierX(24), 0.24, 0.24]} /><meshBasicMaterial color="#FF2A1F" toneMapped={false} /></mesh> : null}
      {/* a staff gauge fixed to the side of pier 2, upstream, where the pond level is read */}
      {gaugeM ? <group position={[pierX(2) - 1.95, 0, -9]}>
        <mesh position={[0, POND - 1, 0]} rotation={[0, -Math.PI / 2, 0]} material={gaugeM} castShadow><planeGeometry args={[0.5, 12]} /></mesh>
        {[-6, -1, 4].map((y) => <B key={y} s={[0.12, 0.12, 0.5]} p={[0.05, POND + y, 0]} m={m.steel} shadow={false} />)}
      </group> : null}
      {/* engineers on the broken deck: the inspection team */}
      {crew ? [[0, -3.2, 2.6], [1.1, -2.1, -2.2], [-2.2, 1.4, 0.4], [3.4, -0.6, -1.4]].map(([dx, dz, ry], i) => { const s = sinkOf(18, sink) * 0.95; return <Model key={i} name={`${KM}${i % 2 ? "engineer1" : "engineer2"}`} force h={1.75} p={[pierX(18) + 4 + dx * 1.6, DECK - s + 0.06, 15 + dz]} ry={ry} />; }) : null}
      {/* the repair works: a steel sheet-pile ring round block 7 with the river kept out, machines on the exposed bed */}
      {works ? <>
        {[-30, 34].map((z) => <B key={z} s={[SW + 30, 9, 0.6]} p={[SXm, TAIL + 1.5, z]} m={sheetM} uv={2} />)}
        {[-1, 1].map((k) => <B key={k} s={[0.6, 9, 64]} p={[SXm + k * (SW / 2 + 15), TAIL + 1.5, 2]} m={sheetM} uv={2} />)}
        <B s={[SW + 29, 0.4, 63]} p={[SXm, TAIL + 0.3, 2]} m={m.sandbar} uv={8} shadow={false} />
        <Model name={`${KM}excavator`} force L={10} p={[SXm - 9, TAIL + 0.5, 20]} ry={0.6} />
        <Model name={`${KM}excavator`} force L={10} p={[SXm + 8, TAIL + 0.5, 9]} ry={-2.2} />
        <Model name="truck" L={7.5} along p={[SXm + 40, TAIL + 0.5, 26]} ry={-1.2} />
        {[[-3, 24], [-1.5, 25.5], [4, 23], [12, 27]].map(([dx, z], i) => <Model key={i} name={`${KM}${i % 2 ? "engineer1" : "engineer2"}`} force h={1.75} p={[SXm + dx, TAIL + 0.5, z]} ry={i * 1.3} />)}
      </> : null}
      {/* the stop-log gantry on the upstream pier tops, the control building on the bank */}
      <Model name={`${KM}gantry`} force h={13} p={[gx, PIER_Y + PIER_H, -14]} />
      {/* water: the pond held upstream, the river below */}
      <RealWater a={ka} y={pond} z0={-3001} z1={-3.2} t={t} sun={sun} color={ka.warm ? "#2E3A2E" : "#3A4636"} distortion={1.2} size={0.5} speed={0.35} />
      <RealWater a={ka} y={TAIL} z0={2} z1={3002} t={t} sun={sun} color={ka.warm ? "#3A4532" : "#4A5238"} distortion={2.4} size={0.3} speed={1.3} />
      {lift > 0.05 && pond > TAIL + 2 ? open.filter((b) => Math.abs(bayX(b) - cam[0]) < 700).map((b) => <React.Fragment key={b}>
        <mesh position={[bayX(b), TAIL + 0.22, 0]} geometry={foam.gBoil} material={foam.boil} renderOrder={4} />
        {Math.abs(bayX(b) - cam[0]) < 300 ? <>
          {/* water tearing out under the lifted gate: a heaving white-water surface running downstream, fine spray off it */}
          <Rapids pts={[[bayX(b), TAIL + 0.3, 0.2], [bayX(b), TAIL + 0.35, 12], [bayX(b), TAIL + 0.25, 34], [bayX(b), TAIL + 0.1, 70]]} w0={GATE_W - 0.4} w1={PITCH - 1} t={t} hump={1.9 * lift} speed={11} seed={b} />
          {[-5, 0, 5].map((dx, k) => <Sparks key={k} p={[bayX(b) + dx, TAIL + 1.4, 4]} dir={[0, 0.35, 1]} t={t + k * 0.37 + b} n={1400} speed={9} spread={0.35} life={1.2} size={0.1} seed={b * 7 + k} color="#F4F6F2" />)}
        </> : [-6, -3, 0, 3, 6].map((dx, k) => <Sparks key={k} p={[bayX(b) + dx, TAIL + 0.9, 1.2]} dir={[0, 0.22, 1]} t={t + k * 0.37 + b} n={1200} speed={13} spread={0.16} life={1.5} size={0.3} seed={b * 7 + k} color="#F4F6F2" />)}
        <Plume p={[bayX(b), TAIL + 1, 8]} t={t + b} n={70} rise={9} spread={12} size={3.2} life={2.6} wind={[-2, 0, 12]} color="#FFF6E8" opacity={0.15} seed={b} />
      </React.Fragment>) : null}
      {/* white water peeling off every pier: a wake trailing from its downstream end, a collar round its nose when the river runs */}
      {nearPiers.map((i) => { const s = sinkOf(i, sink); return <React.Fragment key={i}>
        {flowing || open.length ? <mesh position={[pierX(i) - 0.45, TAIL + 0.16, 0]} geometry={foam.gWake} material={foam.wake} renderOrder={3} /> : null}
        {flowing ? <mesh position={[pierX(i) - 0.45, pond + 0.12, 0]} geometry={foam.gCollar} material={foam.streaks} renderOrder={3} /> : null}
        {cracks > 0 && SUNK.includes(i) ? <group position={[pierX(i), PIER_Y - s, 0]} rotation={[s * 0.012, 0, 0]}>
          <mesh position={[1.3, 15, 3 + (i % 3) * 2]} rotation={[0, Math.PI / 2, 0]} material={crackM}><planeGeometry args={[30, 18]} /></mesh>
          <mesh position={[-2.2, 15, 1 + (i % 2) * 3]} rotation={[0, -Math.PI / 2, 0]} scale={[-1, 1, 1]} material={crackM}><planeGeometry args={[30, 18]} /></mesh>
        </group> : null}
      </React.Fragment>; })}
      {/* the bang: chunks of concrete and dust fall from the block as it drops */}
      {bang >= 0 && bang < 4 ? <Debris t={bang} x0={pierX(16)} x1={pierX(21)} y={DECK - sink} /> : null}
      {bars.map((s, i) => <mesh key={i} position={[s.x, TAIL + 0.3, s.z]} rotation={[-Math.PI / 2, 0, s.r]} scale={[s.w, s.d, 1]} material={barM} receiveShadow><circleGeometry args={[1, 28]} /></mesh>)}
      {/* the near bank: abutment, approach road, riprap, control building, trees, a parked tipper */}
      <B s={[800, 62, 700]} p={[X_END + 411, DECK - 31.2, 40]} m={m.earth} uv={9} />
      <B s={[40, 60, 260]} p={[X_END + 16, DECK - 34, 60]} m={m.rock} uv={6} rot={[0, 0, 0.2]} />
      <B s={[800, 0.3, 7.4]} p={[X_END + 411, DECK - 0.1, 16]} m={m.asphalt} uv={5} shadow={false} />
      <mesh position={[X_END + 411, DECK - 0.16, 40]} rotation={[-Math.PI / 2, 0, 0]} material={bankM} receiveShadow><planeGeometry args={[800, 700]} /></mesh>
      <mesh position={[X_END + 36, DECK - 0.1, 40]} rotation={[-Math.PI / 2, 0, 0]} material={yardM} receiveShadow><planeGeometry args={[36, 32]} /></mesh>
      {[[X_END + 36, 24.2, 36, 0.3], [X_END + 36, 55.8, 36, 0.3], [X_END + 54, 40, 0.3, 32]].map(([x, z, w, d], i) => <B key={i} s={[w, 0.9, d]} p={[x, DECK + 0.3, z]} m={m.concrete} uv={3} />)}
      <B s={[0.3, 0.9, 10]} p={[X_END + 18, DECK + 0.3, 29]} m={m.concrete} uv={3} /><B s={[0.3, 0.9, 10]} p={[X_END + 18, DECK + 0.3, 51]} m={m.concrete} uv={3} />
      {[26.6, 33.4].map((z) => <Cyl key={z} r={0.09} h={3.6} p={[X_END + 15, DECK + 1.7, z]} m={m.steel} seg={8} />)}
      <B s={[0.1, 1.9, 7.4]} p={[X_END + 15.06, DECK + 3.2, 30]} m={m.navy} />
      <Sign text="LAKSHMI BARRAGE" p={[X_END + 14.98, DECK + 3.55, 30]} ry={-Math.PI / 2} h={0.62} color="#F4F4F2" />
      <Sign text="MEDIGADDA · KALESHWARAM PROJECT" p={[X_END + 14.98, DECK + 2.75, 30]} ry={-Math.PI / 2} h={0.34} color="#F4F4F2" />
      <Model name={`${KM}controlroom`} force h={9} p={[X_END + 34, DECK - 0.15, 38]} ry={-Math.PI / 2} />
      <Trees m={m} at={[...row(X_END + 24, -30, X_END + 320, -60, 9), ...row(X_END + 60, 70, X_END + 330, 90, 8), ...row(X_END + 30, 150, X_END + 300, 190, 8), ...row(X_END + 60, -130, X_END + 320, -170, 7)]} h={13} seed={4} focus={[X_END + 40, 40]} near={16} />
      <Model name="truck" L={7.5} along p={[X_END + 60, DECK - 0.1, 11]} ry={-0.3} />
      {/* the far bank and the hills around */}
      <B s={[900, 62, 800]} p={[-X_END - 461, DECK - 31.2, 40]} m={m.earth} uv={9} />
      {site ? <FarLand a={site} /> : <><Hills m={m} r={2700} h={250} from={0} to={Math.PI * 2} seed={6} /><Hills m={m} r={1700} h={90} from={Math.PI * 0.55} to={Math.PI * 1.45} seed={9} /></>}
      {/* life on the river: a fisherman's boat drifting below the barrage, egrets on the bank and a sand bar */}
      <group position={[pierX(8) - ((t * 0.6) % 60), TAIL + 0.05, 150]} rotation={[0, 0.4 + 0.03 * Math.sin(t * 0.7), 0.02 * Math.sin(t * 1.3)]}>
        <Model name={`${KM}boat`} force L={5.5} p={[0, -0.25, 0]} ry={0} />
        <Person who="man2" p={[0.6, 0.05, 0]} ry={1.4} />
      </group>
      {[[pierX(10), 118, 0.5], [pierX(10) + 2.4, 121, 2.2], [pierX(11) - 1, 126, -1], [pierX(14), 132, 1.2], [pierX(14) + 3, 128, 3], [pierX(6), 112, -0.5]].map(([x, z, ry], i) => <Model key={i} name={`${KM}bird`} force h={0.95} p={[x, TAIL - 0.22, z]} ry={ry} />)}
      {/* life on the deck: a tipper crossing, men on the road and the pier tops */}
      <Model name="truck" L={7.5} along p={[pierX(1) - ((t * 9) % 500), DECK + 0.06, 17.6]} ry={-Math.PI / 2} />
      <Person who="worker2" p={[pierX(1) - 3, DECK + 0.06, 13.2]} ry={2.8} /><Person who="man2" p={[pierX(1) - 4.2, DECK + 0.06, 13.6]} ry={2.4} />
      <Person who="worker1" p={[pierX(3) + 1, PIER_Y + PIER_H - 0.4, -6]} ry={-2.4} />
      <Walker who="worker3" from={[pierX(0) - 4, DECK + 0.06, 14.2]} to={[pierX(3), DECK + 0.06, 14.2]} t={t} />
    </>
  );
};
