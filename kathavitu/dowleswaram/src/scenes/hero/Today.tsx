// TODAY (2026): the Sir Arthur Cotton Barrage (1970s-early 80s), a little upstream of where Cotton's 1852 anicut ran
// (refs 32, 34, 35, 36). One Meshy-generated barrage bay (kathavitu/dowleswaram/public/models/barrage_bay.glb, from a ChatGPT
// reference of one bay) is split into its two useful parts: the weathered concrete pier (instanced along the flow, one
// per pier) and the grey riveted gate-hoist girder with its motor housing (instanced across every bay, on concrete
// columns over the upstream half of the piers). Code adds the steel vertical-lift gates in the vents (a few raised and
// spilling), the road deck downstream with red-and-white railings and lamps, the hoist rails and the yellow gantry
// crane (portal legs on wheeled bogies, platform, winch house, ropes, hook block), stains and the wet band.
// Physics: the pool is held high upstream of the gates; below the barrage the river is low over sand flats and stones.
// The old 1852 anicut is NOT shown (surviving remains are unverified); a tag notes the barrage was built a little upstream of it.
// Pier spacing, heights and the distance to the old line are illustrative.
import React, { useMemo } from "react";
import * as THREE from "three";
import { KalLight, RealWater, groundMat, sunDir, useGround } from "../../../../kaleshwaram/src/env";
import { HAVE, useModel } from "../../../../steel/src/models";
import { rnd } from "../../../../steel/src/kit";
import { SceneProps, triMat } from "../../kit";
import { Labourer } from "../../people";
import { Rocks, triFrom } from "../works/common";
import { Matt } from "./water";
import { ToeFoam } from "./Flow";
import { Palmyras } from "./palms";
import { Birds } from "./birds";

const BAY = "dowleswaram/models/barrage_bay";
HAVE[BAY] = true;

export const BZ = -30;               // barrage centre line (z); +z is downstream
const PL = 26, PW = 4.2;             // pier length (z, nose to tail) and width (x)
export const STEP = 22;              // pier spacing (x)
const PH = 12;                       // pier top
const COLH = 5.5;                    // hoist columns above the pier top (upstream half)
const HIGH = 9.5;                    // the pool held behind the gates
const LOW = 1.1;                     // below the barrage at low water
export const X0 = 30;                // first pier (at the near bank)
const N = 176;                       // piers -> 175 vents
const NM = 70;                       // the nearest piers/bays use the Meshy parts, the rest (in the haze) code boxes
const OPEN = [3, 4, 11, 19];         // gates raised, spilling
const ZG = BZ - 7;                   // gate plane / hoist girder (upstream half)
const ZD0 = BZ + 1, ZD1 = BZ + 11;   // road deck (downstream half)
export const px = (i: number) => X0 - i * STEP;

// weathered concrete (drawn once): grey with blotches, rain streaks, a dark wet band at the foot, algae
let concTx: THREE.Texture | null = null;
function concreteTexture(wet = 0.3) {
  if (concTx) return concTx;
  const W = 256, H = 512, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
  const r = rnd(41);
  g.fillStyle = "#A29E94"; g.fillRect(0, 0, W, H);
  g.filter = "blur(6px)";
  for (let i = 0; i < 160; i++) { const v = 120 + r() * 60; g.fillStyle = `rgba(${v},${v - 3},${v - 8},0.35)`; g.beginPath(); g.ellipse(r() * W, r() * H, 8 + r() * 30, 8 + r() * 40, 0, 0, 6.3); g.fill(); }
  g.filter = "blur(1.5px)";
  for (let i = 0; i < 160; i++) { const x = r() * W, len = 40 + r() * 300, a = 0.08 + r() * 0.32; g.fillStyle = `rgba(40,38,34,${a})`; g.fillRect(x, 0, 1 + r() * 4, len); }
  g.filter = "none";
  const wy = H * (1 - wet), gr = g.createLinearGradient(0, wy - 30, 0, H);
  gr.addColorStop(0, "rgba(46,44,38,0)"); gr.addColorStop(0.15, "rgba(46,44,38,0.7)"); gr.addColorStop(0.7, "rgba(40,40,32,0.85)"); gr.addColorStop(1, "rgba(38,52,30,0.95)");
  g.fillStyle = gr; g.fillRect(0, wy - 30, W, H - wy + 30);
  g.filter = "blur(3px)";
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${60 + r() * 30},${90 + r() * 40},${40 + r() * 20},${0.3 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * W, H - r() * H * 0.16, 6 + r() * 16, 3 + r() * 8, 0, 0, 6.3); g.fill(); }
  g.filter = "none";
  concTx = new THREE.CanvasTexture(c); concTx.colorSpace = THREE.SRGBColorSpace; concTx.anisotropy = 8; return concTx;
}

// a vertical streak/wet-band overlay for the Meshy piers (alpha only: dark at the waterline, green at the foot)
let bandTx: THREE.Texture | null = null;
function bandTexture() {
  if (bandTx) return bandTx;
  const W = 512, H = 128, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!, r = rnd(77);
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "rgba(30,30,24,0)"); gr.addColorStop(0.35, "rgba(30,30,24,0.55)"); gr.addColorStop(0.8, "rgba(34,44,26,0.8)"); gr.addColorStop(1, "rgba(40,58,30,0.9)");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "destination-out"; g.filter = "blur(4px)";
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`; g.beginPath(); g.ellipse(r() * W, r() * H * 0.45, 10 + r() * 30, 6 + r() * 14, 0, 0, 6.3); g.fill(); }
  g.globalCompositeOperation = "source-over"; g.filter = "blur(1px)";
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(30,30,24,${0.2 + r() * 0.4})`; g.fillRect(r() * W, 0, 1 + r() * 3, 10 + r() * 40); }
  g.filter = "none";
  bandTx = new THREE.CanvasTexture(c); bandTx.colorSpace = THREE.SRGBColorSpace; return bandTx;
}

// copy an attribute to plain floats (the GLB is quantized: normalized int16 positions)
function toFloat(a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, items: number) {
  const out = new Float32Array(a.count * items);
  for (let i = 0; i < a.count; i++) { out[i * items] = a.getX(i); if (items > 1) out[i * items + 1] = a.getY(i); if (items > 2) out[i * items + 2] = a.getZ(i); }
  return new THREE.BufferAttribute(out, items);
}
// the triangles of the loaded bay whose centroid passes `keep`, re-centred (x, z centre 0, base y 0); returns geo + size
function part(g: THREE.Group, keep: (x: number, y: number, z: number) => boolean) {
  g.updateMatrixWorld(true);
  let src: THREE.Mesh | null = null; g.traverse((o) => { if (!src && (o as THREE.Mesh).isMesh) src = o as THREE.Mesh; });
  const me = src! as THREE.Mesh, geo0 = me.geometry, M = me.matrixWorld, NM3 = new THREE.Matrix3().getNormalMatrix(M);
  const P = toFloat(geo0.attributes.position, 3), Nn = geo0.attributes.normal ? toFloat(geo0.attributes.normal, 3) : null, UV = geo0.attributes.uv ? toFloat(geo0.attributes.uv, 2) : null;
  const v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); P.setXYZ(i, v.x, v.y, v.z); if (Nn) { v.fromBufferAttribute(Nn, i).applyMatrix3(NM3).normalize(); Nn.setXYZ(i, v.x, v.y, v.z); } }
  const idx = geo0.index ? Array.from(geo0.index.array) : Array.from({ length: P.count }, (_, i) => i);
  const keepIdx: number[] = [];
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t], b = idx[t + 1], c = idx[t + 2];
    const cx = (P.getX(a) + P.getX(b) + P.getX(c)) / 3, cy = (P.getY(a) + P.getY(b) + P.getY(c)) / 3, cz = (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3;
    if (keep(cx, cy, cz)) keepIdx.push(a, b, c);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", P); if (Nn) geo.setAttribute("normal", Nn); if (UV) geo.setAttribute("uv", UV); geo.setIndex(keepIdx);
  // bounds of the kept triangles only
  const bb = new THREE.Box3(); for (const i of keepIdx) bb.expandByPoint(v.fromBufferAttribute(P, i));
  const c = bb.getCenter(new THREE.Vector3()); geo.translate(-c.x, -bb.min.y, -c.z);
  if (!Nn) geo.computeVertexNormals();
  return { geo, size: bb.getSize(new THREE.Vector3()) };
}

function inst(geo: THREE.BufferGeometry, mat: THREE.Material, at: (i: number, o: THREE.Object3D) => boolean | void, n: number, shadow = true) {
  const im = new THREE.InstancedMesh(geo, mat, n), o = new THREE.Object3D(); let k = 0;
  for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); if (at(i, o) === false) continue; o.updateMatrix(); im.setMatrixAt(k++, o.matrix); }
  im.count = k; im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false; return im;
}

// the Meshy parts: the pier (concrete wall, its own deck/railing cut off) and the hoist girder with its motor housing
const MeshyBarrage: React.FC = () => {
  const g = useModel(BAY);
  const meshes = useMemo(() => {
    if (!g) return [];
    let mat0: THREE.MeshStandardMaterial | null = null; g.traverse((o) => { if (!mat0 && (o as THREE.Mesh).isMesh) mat0 = (o as THREE.Mesh).material as THREE.MeshStandardMaterial; });
    const S = (g.userData.size as THREE.Vector3), yB = (y: number) => (y / S.y) * 0.565 - 0.283;   // normalised -> source model units
    const conc = (mat0! as THREE.MeshStandardMaterial).clone(); conc.metalness = 0; conc.metalnessMap = null; conc.roughness = 0.92; conc.envMapIntensity = 0.5; conc.color.set("#E2DCD2");
    const steel = (mat0! as THREE.MeshStandardMaterial).clone(); steel.metalness = 0.2; steel.metalnessMap = null; steel.roughness = 0.6; steel.envMapIntensity = 0.6;
    const k = 0.593 / S.z;   // source units per normalised unit (the model is uniformly scaled)
    const A = part(g, (x, y, z) => z * k < -0.03 && yB(y) < 0.066);
    const B = part(g, (x, y, z) => z * k > 0.1 && yB(y) > 0.088);
    // pier: model x (nose at -x) -> world z (upstream at -z)
    const pier = inst(A.geo, conc, (i, o) => { if (i >= NM) return false; o.position.set(px(i), -0.4, BZ); o.rotation.y = -Math.PI / 2; o.scale.set(PL / A.size.x, (PH + 0.4) / A.size.y, PW / A.size.z); }, NM);
    const s = (STEP + 1.5) / B.size.x;
    const hoist = inst(B.geo, steel, (j, o) => { if (j >= NM - 1) return false; o.position.set(px(j) - STEP / 2, PH + COLH, ZG); o.scale.set(s, s, s * 0.9); }, NM);
    return [pier, hoist];
  }, [g]);
  return <>{meshes.map((im, i) => <primitive key={i} object={im} />)}</>;
};

// the yellow gantry crane on the hoist rails (ref 36): two portal frames of tapered box legs on wheeled bogies,
// knee braces, a cross girder platform with an overhang, handrails, the winch house, a rope drum, ropes and hook block
const Gantry: React.FC<{ y: number; t: number }> = ({ y, t }) => {
  const m = useMemo(() => ({
    yel: new THREE.MeshStandardMaterial({ color: "#C9A43C", roughness: 0.62, metalness: 0.15 }),
    dirty: new THREE.MeshStandardMaterial({ color: "#8E7A3E", roughness: 0.8, metalness: 0.1 }),
    dark: new THREE.MeshStandardMaterial({ color: "#2C2A26", roughness: 0.55, metalness: 0.5 }),
    win: new THREE.MeshStandardMaterial({ color: "#3A4246", roughness: 0.3, metalness: 0.2 }),
  }), []);
  const leg = useMemo(() => { const gg = new THREE.CylinderGeometry(0.55, 0.32, 1, 4, 1); gg.rotateY(Math.PI / 4); gg.scale(1.4, 1, 1); return gg; }, []);
  const H = 9, LX = 3.6, LZ = 2.7, hook = 3.2 + 0.4 * Math.sin(t * 0.6);
  const rail = (dx: number, dz: number) => [dx, dz] as const;
  const legs = [rail(-LX, -LZ), rail(LX, -LZ), rail(-LX, LZ), rail(LX, LZ)];
  const posts: [number, number][] = [];
  for (let x = -7; x <= 6; x += 1.6) { posts.push([x, -3.9], [x, 3.9]); }
  return (
    <group position={[0, y, 0]}>
      {/* bogies with wheels on the rails */}
      {[-LZ, LZ].map((z) => <group key={z}>
        <mesh position={[0, 0.75, z]} material={m.yel} castShadow><boxGeometry args={[2 * LX + 2.2, 0.8, 0.9]} /></mesh>
        {[-LX - 0.7, -LX + 0.7, LX - 0.7, LX + 0.7].map((x) => <mesh key={x} position={[x, 0.4, z]} rotation={[Math.PI / 2, 0, 0]} material={m.dark} castShadow><cylinderGeometry args={[0.4, 0.4, 0.3, 16]} /></mesh>)}
      </group>)}
      {/* tapered legs, wider at the top */}
      {legs.map(([x, z], i) => <mesh key={i} geometry={leg} position={[x, 1.15 + (H - 1.15) / 2, z]} scale={[1, H - 1.15, 1]} rotation={[x > 0 ? 0 : 0, 0, (x > 0 ? 1 : -1) * 0.04]} material={m.yel} castShadow />)}
      {/* knee braces and the low tie between the leg pairs */}
      {[-LX, LX].map((x) => <group key={x}>
        <mesh position={[x, 4.2, 0]} material={m.yel} castShadow><boxGeometry args={[0.45, 0.5, 2 * LZ]} /></mesh>
      </group>)}
      {[-LZ, LZ].map((z) => <mesh key={z} position={[0, H - 1.6, z]} rotation={[0, 0, 0]} material={m.yel} castShadow><boxGeometry args={[2 * LX, 0.6, 0.5]} /></mesh>)}
      {/* the cross girder / platform, overhanging on one side */}
      <mesh position={[-0.5, H + 0.6, 0]} material={m.yel} castShadow receiveShadow><boxGeometry args={[14, 1.4, 8]} /></mesh>
      <mesh position={[-0.5, H - 0.15, 0]} material={m.dirty}><boxGeometry args={[13.8, 0.12, 7.8]} /></mesh>
      {/* winch house and rope drum */}
      <mesh position={[2.2, H + 2.9, -0.3]} material={m.yel} castShadow><boxGeometry args={[4.6, 3.2, 4.6]} /></mesh>
      <mesh position={[2.2, H + 2.9, 2.0]} material={m.win}><boxGeometry args={[1.6, 1.0, 0.06]} /></mesh>
      <mesh position={[4.52, H + 2.4, -0.3]} material={m.dark}><boxGeometry args={[0.06, 2.0, 0.9]} /></mesh>
      <mesh position={[-2.6, H + 1.9, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.dark} castShadow><cylinderGeometry args={[0.7, 0.7, 2.8, 20]} /></mesh>
      {/* handrails round the platform */}
      {posts.map(([x, z], i) => <mesh key={i} position={[x, H + 1.85, z]} material={m.yel}><boxGeometry args={[0.08, 1.1, 0.08]} /></mesh>)}
      {[-3.9, 3.9].map((z) => <mesh key={z} position={[-0.5, H + 2.4, z]} material={m.yel}><boxGeometry args={[13.6, 0.08, 0.08]} /></mesh>)}
      {[-7.2, 6.2].map((x) => <mesh key={x} position={[x, H + 2.4, 0]} material={m.yel}><boxGeometry args={[0.08, 0.08, 7.8]} /></mesh>)}
      {/* ropes and hook block between the legs */}
      {[-0.35, 0.35].map((dx) => [-0.3, 0.3].map((dz) => <mesh key={`${dx}${dz}`} position={[dx, (H + hook) / 2, dz]} material={m.dark}><boxGeometry args={[0.05, H - hook, 0.05]} /></mesh>))}
      <mesh position={[0, hook - 0.5, 0]} material={m.yel} castShadow><boxGeometry args={[1.3, 1.1, 0.6]} /></mesh>
      <mesh position={[0, hook - 1.35, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.dark}><torusGeometry args={[0.32, 0.09, 8, 16, Math.PI * 1.4]} /></mesh>
      {/* ladder on one leg */}
      {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[LX + 0.75, 1.6 + i * 0.55, LZ]} material={m.yel}><boxGeometry args={[0.5, 0.05, 0.05]} /></mesh>)}
      {[-0.25, 0.25].map((d) => <mesh key={d} position={[LX + 0.75 + d, 5.2, LZ]} material={m.yel}><boxGeometry args={[0.05, 7.4, 0.05]} /></mesh>)}
    </group>
  );
};

export const TodayScene: React.FC<SceneProps> = ({ sa, ka, dt, t, L }) => {
  const aerial = L?.id === "delta-wide" || L?.id === "hook-barrage";   // the last shot from the air: no low-water flats or loose stones
  const az = 0.6, sun = sunDir(ka, az, 0.2), gr = useGround();
  const m = useMemo(() => {
    const rockSet = [sa.rock.map, sa.rock.normalMap, sa.rock.roughnessMap];
    return {
      concrete: new THREE.MeshStandardMaterial({ map: concreteTexture(), color: "#E4E0D8", roughness: 0.93 }),
      deck: new THREE.MeshStandardMaterial({ map: concreteTexture(), color: "#D6D2CA", roughness: 0.9 }),
      band: new THREE.MeshStandardMaterial({ map: bandTexture(), transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      asphalt: new THREE.MeshStandardMaterial({ color: "#46443F", roughness: 0.95 }),
      steel: new THREE.MeshStandardMaterial({ color: "#8E9AA2", roughness: 0.6, metalness: 0.25 }),
      gate: new THREE.MeshStandardMaterial({ color: "#4C5458", roughness: 0.65, metalness: 0.3 }),
      rust: new THREE.MeshStandardMaterial({ color: "#5E4A3C", roughness: 0.8, metalness: 0.2 }),
      red: new THREE.MeshStandardMaterial({ color: "#A8483C", roughness: 0.75 }),
      white: new THREE.MeshStandardMaterial({ color: "#DDD6C8", roughness: 0.75 }),
      rock: triFrom(rockSet, "rock", 1.2, "#3E3934", 1.2),
      sand: triMat(dt, "wetSand", 4, "#CDBFA2", 0.8),
      shore: gr ? groundMat(gr, "grass", 1200, 1200, 9, "#C6BC98") : new THREE.MeshStandardMaterial({ color: "#8C8456", roughness: 1 }),
    };
  }, [sa, dt, gr]);
  const DY = PH + 1.2;   // road deck top
  const parts = useMemo(() => {
    // far piers (in the haze): code body + round nose; caps, hoist columns, gates, deck, railings for every bay
    const body = new THREE.BoxGeometry(PW, PH + 0.4, PL - PW); body.translate(0, (PH + 0.4) / 2 - 0.4, 0);
    const nose = new THREE.CylinderGeometry(PW / 2, PW / 2, PH + 0.4, 20, 1, false, Math.PI, Math.PI); nose.translate(0, (PH + 0.4) / 2 - 0.4, -(PL - PW) / 2);
    const cap = new THREE.BoxGeometry(PW + 0.3, 0.5, PL - 1); cap.translate(0, PH + 0.25, 0);
    const col = new THREE.BoxGeometry(PW - 0.2, COLH, 5); col.translate(0, PH + COLH / 2, ZG - BZ);
    const band = new THREE.BoxGeometry(PW + 0.08, 3.2, PL - 6); band.translate(0, LOW - 0.6 + 1.6, 3);
    const P = (o: THREE.Object3D, i: number) => { o.position.set(px(i), 0, BZ); };
    const gate = new THREE.BoxGeometry(STEP - PW - 0.2, 1, 0.6), rib = new THREE.BoxGeometry(STEP - PW - 0.2, 0.22, 0.4), groove = new THREE.BoxGeometry(0.35, HIGH + 6, 0.9);
    const gTop = (i: number) => HIGH + 0.8 + (OPEN.includes(i) ? 2.2 : 0), gBot = (i: number) => (OPEN.includes(i) ? 2.2 : 0);
    const cross = new THREE.BoxGeometry(PW - 0.4, 1.0, ZD1 - ZD0 + 1), beam = new THREE.BoxGeometry(STEP, 1.1, 0.7), slab = new THREE.BoxGeometry(STEP, 0.45, ZD1 - ZD0 + 1.6), road = new THREE.BoxGeometry(STEP, 0.06, ZD1 - ZD0 - 1.2);
    const post = new THREE.BoxGeometry(0.24, 1.05, 0.24), rail = new THREE.BoxGeometry(STEP, 0.16, 0.18), lamp = new THREE.CylinderGeometry(0.07, 0.09, 7, 8), arm = new THREE.BoxGeometry(0.08, 0.08, 1.6);
    const railB = new THREE.BoxGeometry(STEP, 0.25, 0.3);
    const PER = Math.floor(STEP / 2.2);
    return [
      inst(body, m.concrete, (i, o) => { if (i < NM) return false; P(o, i); }, N), inst(nose, m.concrete, (i, o) => { if (i < NM) return false; P(o, i); }, N),
      inst(cap, m.deck, (i, o) => P(o, i), N), inst(col, m.concrete, (i, o) => P(o, i), N), inst(band, m.band, (i, o) => P(o, i), NM, false),
      inst(gate, m.gate, (i, o) => { if (i >= N - 1) return false; o.position.set(px(i) - STEP / 2, (gTop(i) + gBot(i)) / 2, ZG + 2.2); o.scale.set(1, gTop(i) - gBot(i), 1); }, N),
      inst(rib, m.rust, (k, o) => { const g = Math.floor(k / 7), j = k % 7; if (g >= N - 1) return false; o.position.set(px(g) - STEP / 2, gBot(g) + 0.6 + j * ((gTop(g) - gBot(g) - 1.0) / 6), ZG + 2.6); }, N * 7, false),
      inst(groove, m.steel, (k, o) => { const i = Math.floor(k / 2), s = k % 2 ? 1 : -1; o.position.set(px(i) + s * (PW / 2 + 0.1), (HIGH + 6) / 2, ZG + 2.2); }, N * 2, false),
      inst(cross, m.concrete, (i, o) => { o.position.set(px(i), PH - 0.3, (ZD0 + ZD1) / 2); }, N),
      ...[ZD0 + 0.6, ZD1 - 0.6].map((z) => inst(beam, m.deck, (i, o) => { if (i >= N - 1) return false; o.position.set(px(i) - STEP / 2, PH + 0.5, z); }, N)),
      inst(slab, m.deck, (i, o) => { if (i >= N - 1) return false; o.position.set(px(i) - STEP / 2, DY - 0.2, (ZD0 + ZD1) / 2); }, N),
      inst(road, m.asphalt, (i, o) => { if (i >= N - 1) return false; o.position.set(px(i) - STEP / 2, DY + 0.04, (ZD0 + ZD1) / 2); }, N, false),
      ...[ZD0 - 0.1, ZD1 + 0.1].flatMap((z) => [
        inst(post, m.white, (k, o) => { const i = Math.floor(k / PER), j = k % PER; if (i >= N - 1) return false; o.position.set(px(i) - j * 2.2 - 0.3, DY + 0.5, z); }, N * PER),
        inst(post, m.red, (k, o) => { const i = Math.floor(k / PER), j = k % PER; if (i >= N - 1) return false; o.position.set(px(i) - j * 2.2 - 0.3, DY + 0.75, z); o.scale.set(1.04, 0.3, 1.04); }, N * PER, false),
        inst(rail, m.white, (i, o) => { if (i >= N - 1) return false; o.position.set(px(i) - STEP / 2, DY + 1.0, z); }, N),
        inst(rail, m.red, (i, o) => { if (i >= N - 1) return false; o.position.set(px(i) - STEP / 2, DY + 0.55, z); o.scale.set(1, 0.7, 0.9); }, N, false),
      ]),
      inst(lamp, m.white, (i, o) => { if (i % 2 || i >= N - 1) return false; o.position.set(px(i), DY + 3.5, ZD1 + 0.3); }, N),
      inst(arm, m.white, (i, o) => { if (i % 2 || i >= N - 1) return false; o.position.set(px(i), DY + 6.9, ZD1 - 0.4); }, N, false),
      // hoist rails along the girder line (the crane runs on them) and the far hoist girders (code) beyond the Meshy ones
      ...[ZG - 2.7, ZG + 2.7].map((z) => inst(railB, m.steel, (i, o) => { if (i >= N - 1) return false; o.position.set(px(i) - STEP / 2, PH + COLH + 4.35, z); }, N, false)),
      inst(new THREE.BoxGeometry(STEP, 3.4, 2.4), m.steel, (i, o) => { if (i < NM - 1 || i >= N - 1) return false; o.position.set(px(i) - STEP / 2, PH + COLH + 1.7, ZG); }, N),
    ];
  }, [m, DY]);
  const stones = useMemo(() => { const R = rnd(3), out: number[][] = []; for (let i = 0; i < 900; i++) { const cx = 20 - Math.pow(R(), 0.7) * 700, cz = BZ + 20 + Math.pow(R(), 1.2) * 110; out.push([cx + (R() - 0.5) * 8, LOW - 0.15, cz, 0.4 + R() * R() * 1.6]); } return out; }, []);
  const palms = useMemo(() => { const R = rnd(9); return Array.from({ length: 70 }, (_, i) => [X0 + 40 + R() * 120, 5.5, -420 + i * 9 + R() * 6, 12 + R() * 7] as [number, number, number, number]); }, []);
  const farPalms = useMemo(() => { const R = rnd(11); return Array.from({ length: 140 }, (_, i) => [-200 - i * 14 - R() * 10, HIGH + 1, -800 - R() * 80, 12 + R() * 6] as [number, number, number, number]); }, []);
  // (no gantry crane: it read as a stray yellow building)
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, -60, 6, -30]} az={az} span={160} sun={4.2} exposure={0.72} minEl={0.2} sky={0.6} env={0.55} />
      <directionalLight color="#FFA860" intensity={2.4} position={[sun.x * 100, Math.max(sun.y, 0.2) * 100, sun.z * 100]} />
      <MeshyBarrage />
      {parts.map((im, i) => <primitive key={i} object={im} />)}
      {/* water: the pool held high behind the gates, low below the barrage; white spill under the raised gates */}
      <Matt env={0.12} rough={0.5}>
        <RealWater a={ka} y={HIGH} x0={-4200} x1={X0 + 2} z0={-3000} z1={ZG + 2.2} t={t} sun={sun} color="#5E5B38" distortion={0.8} size={0.6} speed={0.3} />
        <RealWater a={ka} y={LOW} x0={-4200} x1={X0 + 2} z0={ZG + 2.2} z1={3000} t={t} sun={sun} color="#5E644E" distortion={1.3} size={1.1} speed={1} />
      </Matt>
      {OPEN.map((i) => <ToeFoam key={i} x0={px(i) - STEP + PW / 2 + 0.3} x1={px(i) - PW / 2 - 0.3} dx={0.5} t={t + i} za={ZG + 2.8} zl={ZG + 4} len={26} y={LOW + 0.05} heave={0.7} seed={i} tile={3} />)}
      {/* low-water sand flats and dark stones below the barrage, the near bank with palms, the far shore */}
      {aerial ? null : [[-260, 150, 260, 50, 0.12], [-600, 190, 300, 70, -0.08], [-140, 60, 120, 22, 0.1], [-60, 26, 36, 7, 0.05], [-330, 40, 90, 14, -0.06]].map(([x, z, w, d, r], i) => <mesh key={i} position={[x, LOW - 0.75, z]} rotation={[0, r, 0]} scale={[w, 0.95, d]} material={m.sand} receiveShadow><sphereGeometry args={[1, 40, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
      {aerial ? null : <Rocks pts={stones} m={m.rock} seed={7} flat={0.55} />}
      <mesh position={[X0 + 4 + 1000, 5, 0]} material={m.shore} receiveShadow><boxGeometry args={[2000, 1, 6000]} /></mesh>
      <mesh position={[-1500, HIGH - 1, -900]} scale={[2600, 3, 120]} material={m.shore}><sphereGeometry args={[1, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Palmyras at={palms} />
      <Palmyras at={farPalms} />
      {/* life: people on the road, birds over the river */}
      <Labourer action="walk" p={[px(1) - 6, DY, ZD0 + 3]} ry={-Math.PI / 2} t={t} seed={3} />
      <Labourer action="idle" p={[px(2) + 4, DY, ZD1 - 1]} ry={0.3} t={t} seed={5} />
      <Labourer action="walk" p={[px(3) - 2, DY, ZD0 + 5]} ry={Math.PI / 2} t={t} seed={7} />
      <Birds c={[-40, 30, BZ + 20]} r={22} t={t} n={10} seed={5} />
      <Birds c={[-10, 10, BZ + 55]} r={10} t={t} n={6} seed={8} />
    </>
  );
};
