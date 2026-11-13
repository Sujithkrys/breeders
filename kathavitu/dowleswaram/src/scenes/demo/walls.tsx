// The demo blocks with a plain wall: the river slice (cut-river), a wall sinking and tipping in the sand while water
// seeps under it (wall-sinks), a straight wall with the flood falling over it (drop-wall) and a moment later the scour
// hole dug at its foot with the wall tipping in (drop-scour). World metres, block = BLK. Pure functions of t.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { KalA } from "../../../../kaleshwaram/src/env";
import { Plume } from "../../../../steel/src/life";
import { rnd } from "../../../../steel/src/kit";
import { extrudeX } from "../../kit";
import type { AnicutMats } from "../section/anicut";
import { Blocks, Course, EdgeLine, P2, RubbleFace, inPoly, poly } from "../section/parts";
import { BLK, Boil, Lace, Plinth, Roller, SandSlab, SeepD, Sheet, Spray, WaterBox, WaterFace, ripple, rotAbout, samples, sandAround } from "./kit";

const { z0: Z0, z1: Z1, d: D, bot: BOT } = BLK;

// ---------- shells and pebbles bedded in the sand: on the cut face, and a few lying on the bed ----------
let shellGeo: THREE.BufferGeometry | null = null, pebGeo: THREE.BufferGeometry | null = null;
export const Bits: React.FC<{ region: P2[]; n?: number; seed?: number; bed?: (z: number) => number; onBed?: number }> = ({ region, n = 150, seed = 3, bed, onBed = 30 }) => {
  const key = region.length + ":" + region[Math.floor(region.length / 2)].join();
  const meshes = useMemo(() => {
    shellGeo ??= (() => { const g = new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2); const P = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), r = 1 + 0.06 * Math.sin(a * 14); P.setX(i, P.getX(i) * r); P.setZ(i, P.getZ(i) * r); } g.computeVertexNormals(); return g; })();
    pebGeo ??= new THREE.IcosahedronGeometry(1, 2);
    const R = rnd(seed), zs = region.map((p) => p[0]), ys = region.map((p) => p[1]);
    const za = Math.min(...zs), zb = Math.max(...zs), ya = Math.min(...ys), yb = Math.max(...ys);
    const sm = new THREE.MeshStandardMaterial({ color: "#E4D9C6", roughness: 0.55, metalness: 0, envMapIntensity: 0.7 });
    const pm = new THREE.MeshStandardMaterial({ color: "#8C8174", roughness: 0.6, metalness: 0, envMapIntensity: 0.6 });
    const shells: THREE.Matrix4[] = [], scol: THREE.Color[] = [], pebs: THREE.Matrix4[] = [], pcol: THREE.Color[] = [], o = new THREE.Object3D();
    let tries = 0;
    while (shells.length + pebs.length < n && tries++ < n * 20) {
      const z = za + R() * (zb - za), y = ya + R() * (yb - ya);
      if (!inPoly(region, z, y) || !inPoly(region, z, y + 0.15) || !inPoly(region, z + 0.15, y) || !inPoly(region, z - 0.15, y)) continue;
      // more of them in the gritty layers, near the top
      if (R() > 0.35 + 0.65 * Math.max(0, Math.sin(y * 1.13 + 4.0))) continue;
      if (R() < 0.45) {
        const s = 0.045 + R() * 0.06;
        o.position.set(-0.004, y, z); o.rotation.set(R() * 6.28, 0, Math.PI / 2); o.scale.set(s, s * (0.28 + R() * 0.2), s * (0.7 + R() * 0.25)); o.updateMatrix();
        shells.push(o.matrix.clone()); const c = 0.85 + R() * 0.2; scol.push(new THREE.Color(c, c * (0.93 + R() * 0.05), c * (0.82 + R() * 0.1)));
      } else {
        const s = 0.025 + Math.pow(R(), 2) * 0.09;
        o.position.set(s * 0.15, y, z); o.rotation.set(R() * 6, R() * 6, R() * 6); o.scale.set(s, s * (0.6 + R() * 0.3), s * (0.8 + R() * 0.3)); o.updateMatrix();
        pebs.push(o.matrix.clone()); const c = 0.6 + R() * 0.55, w = R(); pcol.push(new THREE.Color(c * (w > 0.6 ? 1.08 : 0.95), c * 0.97, c * (w < 0.4 ? 0.85 : 0.95)));
      }
    }
    // a few shells lying on the bed
    if (bed) for (let i = 0; i < onBed; i++) {
      const z = Z0 + 0.3 + R() * (Z1 - Z0 - 0.6), x = 0.3 + R() * (D - 0.6), s = 0.05 + R() * 0.05, y = bed(z);
      if (!inPoly(region, z, y - 0.05)) continue;
      o.position.set(x, y + 0.005, z); o.rotation.set(0, R() * 6.28, 0); o.scale.set(s, s * 0.35, s * 0.8); o.updateMatrix();
      shells.push(o.matrix.clone()); const c = 0.85 + R() * 0.2; scol.push(new THREE.Color(c, c * 0.95, c * 0.86));
    }
    const mk = (g: THREE.BufferGeometry, m: THREE.Material, list: THREE.Matrix4[], cols: THREE.Color[]) => { const im = new THREE.InstancedMesh(g, m, Math.max(1, list.length)); im.count = list.length; list.forEach((q, i) => { im.setMatrixAt(i, q); im.setColorAt(i, cols[i]); }); im.castShadow = im.receiveShadow = true; return im; };
    return [mk(shellGeo, sm, shells, scol), mk(pebGeo, pm, pebs, pcol)];
  }, [key, n, seed, onBed]);
  return <>{meshes.map((m, i) => <primitive key={i} object={m} />)}</>;
};

// ---------- a plain masonry wall: dressed-stone skins, a rubble-in-lime heart, a full-width coping course ----------
// local: z 0..T (heel at 0), y 0..H, x 0..d
export const WALL = { T: 2.0, H: 3.4 };
export const Wall: React.FC<{ M: AnicutMats; T?: number; H?: number; d?: number; seed?: number }> = ({ M, T = WALL.T, H = WALL.H, d = D, seed = 7 }) => {
  const { courses, core, coreG } = useMemo(() => {
    const n = Math.round(H / 0.52), ch = H / n, sk = 0.55, cs: Course[] = [];
    for (let k = 0; k < n - 1; k++) { cs.push({ z: sk / 2, y: (k + 1) * ch, phi: 0, w: sk, th: ch }); cs.push({ z: T - sk / 2, y: (k + 1) * ch, phi: 0, w: sk, th: ch }); }
    cs.push({ z: T / 2, y: H, phi: 0, w: T, th: ch });
    const core: P2[] = [[sk - 0.02, 0.02], [T - sk + 0.02, 0.02], [T - sk + 0.02, H - ch + 0.02], [sk - 0.02, H - ch + 0.02]];
    return { courses: cs, core, coreG: extrudeX(poly(core), 0.01, d - 0.01) };
  }, [T, H, d]);
  return (
    <>
      <Blocks courses={courses} x0={0} x1={d} m={M.stone} seed={seed} len={[0.8, 1.3]} />
      <mesh geometry={coreG} material={M.lime} castShadow receiveShadow />
      <RubbleFace pts={core} h={[0.16, 0.3]} len={[1.0, 2.4]} m={M.rubble} seed={seed + 4} rough={0.15} />
    </>
  );
};
// the wall set in the world: heel at `heel` before tipping, tipped by `a` (+ = top downstream) about its heel or toe
export function wallPose(heel: P2, a: number, pivot: "heel" | "toe", T = WALL.T, H = WALL.H) {
  const pv: P2 = pivot === "heel" ? heel : [heel[0] + T, heel[1]];
  const c = (p: P2) => rotAbout(pv, a, p);
  return { pv, a, corners: [c(heel), c([heel[0] + T, heel[1]]), c([heel[0] + T, heel[1] + H]), c([heel[0], heel[1] + H])] as P2[] };
}
export const PlacedWall: React.FC<{ M: AnicutMats; pose: ReturnType<typeof wallPose>; heel: P2; H?: number }> = ({ M, pose, heel, H }) => (
  <group position={[0, pose.pv[1], pose.pv[0]]} rotation={[pose.a, 0, 0]}>
    <group position={[0, heel[1] - pose.pv[1], heel[0] - pose.pv[0]]}><Wall M={M} H={H} /></group>
  </group>
);

// a falling sheet of water: points of a parabola from (z, y) leaving at speed v, down to yEnd
export const fall = (z: number, y: number, v: number, yEnd: number, n = 22): P2[] => {
  const T = Math.sqrt(Math.max(0.01, (y - yEnd) / 4.9));
  return Array.from({ length: n + 1 }, (_, i) => { const s = (T * i) / n; return [z + v * s, y - 4.9 * s * s] as P2; });
};

// ---------- 1. the river slice: water over a deep body of layered sand, shells, no rock ----------
export const RiverBlock: React.FC<{ ka: KalA; M: AnicutMats; sand: THREE.Material; t: number }> = ({ ka, sand, t }) => {
  const top = useMemo(() => samples(Z0, Z1, ripple, 0.06), []);
  const region = useMemo(() => [[Z0, BOT] as P2, ...top, [Z1, BOT] as P2], [top]);
  return (
    <>
      <Plinth z0={Z0} z1={Z1} d={D} y={BOT} />
      <SandSlab top={top} bot={BOT} d={D} m={sand} />
      <Bits region={region} n={60} seed={4} bed={ripple} onBed={40} />
      <WaterBox a={ka} t={t} z0={Z0} z1={Z1} y0={-0.5} y1={2.8} d={D} end speed={1.2} />
      <Lace y={2.812} x0={0.05} x1={D - 0.05} z0={Z0 + 0.1} z1={Z1 - 0.1} t={t} speed={0.8} opacity={0.32} tile={3.5} fadeIn={0.5} fadeOut={0.5} seed={2} />
      <Silt t={t} z0={Z0} z1={Z1} y0={0.2} y1={2.8} />
    </>
  );
};
// fine silt drifting downstream in the water body (just behind the cut face)
export const Silt: React.FC<{ t: number; z0: number; z1: number; y0: number; y1: number; n?: number; x?: number }> = ({ t, z0, z1, y0, y1, n = 160, x = 0.12 }) => {
  const { im, prm } = useMemo(() => {
    const R = rnd(29), m = new THREE.MeshBasicMaterial({ color: "#D9CBB0", transparent: true, opacity: 0.55, depthWrite: false });
    const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), m, n); im.renderOrder = 2; im.frustumCulled = false;
    return { im, prm: Array.from({ length: n }, () => ({ z: R(), y: y0 + R() * (y1 - y0), x: x + R() * 0.6, s: 0.012 + R() * 0.02, v: 0.25 + R() * 0.35, w: R() * 6 })) };
  }, [n, y0, y1, x]);
  const o = new THREE.Object3D();
  prm.forEach((q, i) => { const z = z0 + ((((q.z + (t * q.v) / (z1 - z0)) % 1) + 1) % 1) * (z1 - z0); o.position.set(q.x, q.y + 0.08 * Math.sin(t * 0.9 + q.w), z); o.scale.setScalar(q.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.instanceMatrix.needsUpdate = true;
  return <primitive object={im} />;
};

// ---------- 2. a wall on sand: it sinks and tips, the sand heaves at its toe, water seeps under it ----------
const SINK = { heel: [3.0, -1.2] as P2, a: 0.09, WY: 1.55, TW: 0.5 };
const sinkBed = (z: number) => ripple(z) - 0.3 * Math.exp(-(((z - 2.35) / 0.7) ** 2)) + 0.58 * Math.exp(-(((z - 6.15) / 0.85) ** 2)) - 0.14 * Math.exp(-(((z - 6.2) / 0.22) ** 2));
const DANGER: [number, number, number] = [2.6, 0.62, 0.16];
const SINK_SEEP = [
  { pts: [[Z0 + 0.2, -0.25], [0.8, -0.8], [2.4, -1.5], [4.0, -1.85], [5.3, -1.45], [6.0, -0.5], [6.2, 0.35]] as P2[], n: 13, speed: 1.1 },
  { pts: [[Z0 + 0.2, -1.6], [1.0, -2.2], [3.0, -2.7], [4.8, -2.6], [5.8, -1.7], [6.15, -0.6], [6.22, 0.3]] as P2[], n: 14, speed: 1.15, phase: 0.33 },
  { pts: [[Z0 + 0.2, -3.0], [1.2, -3.6], [3.8, -3.8], [5.5, -3.1], [6.15, -1.7], [6.25, 0.25]] as P2[], n: 15, speed: 1.2, phase: 0.66 },
  { pts: [[1.2, -0.15], [2.3, -0.7], [2.9, -1.4], [4.4, -1.45], [5.6, -0.9], [6.1, 0.3]] as P2[], n: 9, speed: 1.0, phase: 0.15 },
];
export const SinkBlock: React.FC<{ ka: KalA; M: AnicutMats; sand: THREE.Material; t: number }> = ({ ka, M, sand, t }) => {
  const pose = useMemo(() => wallPose(SINK.heel, SINK.a, "toe"), []);
  const top = useMemo(() => sandAround(sinkBed, pose.corners, Z0, Z1), [pose]);
  const region = useMemo(() => [[Z0, BOT] as P2, ...top, [Z1, BOT] as P2], [top]);
  const [, toe, dsTop, usTop] = pose.corners;
  const grain = useMemo(() => new THREE.MeshStandardMaterial({ color: "#C9A77A", roughness: 0.9 }), []);
  return (
    <>
      <Plinth z0={Z0} z1={Z1} d={D} y={BOT} />
      <SandSlab top={top} bot={BOT} d={D} m={sand} />
      <Bits region={region} n={60} seed={5} bed={sinkBed} onBed={25} />
      <PlacedWall M={M} pose={pose} heel={SINK.heel} />
      <WaterBox a={ka} t={t} z0={Z0} z1={(usTop[0] + pose.corners[0][0]) / 2 + 0.3} y0={-1.6} y1={SINK.WY} d={D} end speed={0.7} />
      <WaterBox a={ka} t={t} z0={(toe[0] + dsTop[0]) / 2 - 0.3} z1={Z1} y0={-0.6} y1={SINK.TW} d={D} speed={0.5} />
      <SeepD paths={SINK_SEEP} t={t} color={DANGER} size={0.5} fade={0.1} track={0.3} />
      {/* the sand boiling up through the heave at the toe */}
      <Plume p={[2.5, 0.25, 6.2]} t={t} n={40} rise={0.6} spread={0.6} size={2.2} life={2.5} wind={[0, 0, 0.25]} color="#CDB08A" opacity={0.35} seed={4} />
      <Spray p={[0, 0.3, 6.2]} x={[0.2, D - 0.3]} n={70} t={t} vz={[-0.3, 0.5]} vy={[0.5, 1.2]} life={0.9} size={[0.015, 0.035]} m={grain} seed={6} floor={0.2} cols={["#C9A77A", "#A88A62", "#E0C79C"]} />
    </>
  );
};

// ---------- 4/5. the flood over a straight wall: a falling jet, white water at the foot; later the scour hole ----------
const DROP = { heel: [3.0, -0.8] as P2, H: 4.4, WY: 4.35, TW: 0.35 };
const dropBed = (z: number) => ripple(z) - 0.16 * Math.exp(-(((z - 6.9) / 0.6) ** 2));
const scourBed = (z: number) => ripple(z) * (1 - Math.exp(-(((z - 6.0) / 1.7) ** 2))) - 2.5 * Math.exp(-(((z - 6.0) / 1.4) ** 2)) + 0.5 * Math.exp(-(((z - 8.9) / 0.95) ** 2));
export const DropBlock: React.FC<{ ka: KalA; M: AnicutMats; sand: THREE.Material; t: number; scour?: boolean }> = ({ ka, M, sand, t, scour }) => {
  const bed = scour ? scourBed : dropBed;
  const pose = useMemo(() => wallPose(DROP.heel, scour ? 0.15 : 0, "heel", WALL.T, DROP.H), [scour]);
  const top = useMemo(() => sandAround(bed, pose.corners, Z0, Z1), [pose, bed]);
  const region = useMemo(() => [[Z0, BOT] as P2, ...top, [Z1, BOT] as P2], [top]);
  const [heel, , dsTop, usTop] = pose.corners;
  // the overflow and the falling jet
  const W = useMemo(() => {
    const yEnd = scour ? -0.9 : DROP.TW - 0.22;
    const upF = fall(dsTop[0], dsTop[1] + 0.48, 2.9, yEnd), loF = fall(dsTop[0] + 0.02, dsTop[1] - 0.02, 2.2, yEnd);
    const mid: P2 = [usTop[0] + 0.5 * (dsTop[0] - usTop[0]), usTop[1] + 0.5 * (dsTop[1] - usTop[1]) + 0.64];
    const upper: P2[] = [[usTop[0], DROP.WY - 0.04], mid, ...upF];
    const face: P2[] = [...upper, ...[...loF].reverse(), dsTop, usTop];
    const sheetUp: P2[] = [[usTop[0] - 0.25, DROP.WY + 0.004], ...upper];
    return { upper, face, sheetUp, lower: loF, land: upF[upF.length - 1][0] * 0.5 + loF[loF.length - 1][0] * 0.5 };
  }, [pose, scour]);
  const drop = useMemo(() => new THREE.MeshStandardMaterial({ color: "#EEF3F0", roughness: 0.25, metalness: 0, envMapIntensity: 0.9, emissive: "#3A403E" }), []);
  const grain = useMemo(() => new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.85 }), []);
  const zl = W.land, holeY = scour ? scourBed(6.0) : 0;
  return (
    <>
      <Plinth z0={Z0} z1={Z1} d={D} y={BOT} />
      <SandSlab top={top} bot={BOT} d={D} m={sand} />
      <Bits region={region} n={60} seed={6} bed={bed} onBed={20} />
      <PlacedWall M={M} pose={pose} heel={DROP.heel} H={DROP.H} />
      {/* the river held up behind the wall, spilling over it */}
      <WaterBox a={ka} t={t} z0={Z0} z1={Math.min(usTop[0], heel[0]) + 0.02} y0={-1.0} y1={DROP.WY} d={D} end speed={1.0} />
      <WaterFace pts={W.face} top={DROP.WY} bottom={0} opacity={0.72} />
      <EdgeLine pts={W.upper.map(([z, y]) => [-0.008, y, z] as [number, number, number])} r={0.014} k={1.25} />
      <EdgeLine pts={W.lower.map(([z, y]) => [-0.008, y, z] as [number, number, number])} r={0.012} k={1.1} />
      <Sheet prof={W.sheetUp} x0={0} x1={D} t={t} speed={4.5} tint="#6E9A8A" opacity={0.72} ripple={0.012} foam={(f) => (f < 0.62 ? 0.04 : Math.min(0.75, 0.04 + (f - 0.62) * 1.9))} />
      <Sheet prof={W.lower} x0={0} x1={D} t={t} speed={4.5} tint="#6E9A8A" opacity={0.55} ripple={0.01} foam={(f) => Math.min(0.6, f * 0.9)} flip />
      {/* the shallow river below, white where the jet lands */}
      <WaterBox a={ka} t={t} z0={dsTop[0] - 0.2} z1={Z1} y0={scour ? -3.2 : -0.6} y1={DROP.TW} d={D} speed={2.2} opacity={scour ? 0.6 : 0.8} />
      <Roller z={zl + 0.1} y={DROP.TW + 0.02} r={0.55} x0={0} x1={D} t={t} seed={2} opacity={0.6} ry={0.55} />
      <Boil z={zl + 0.3} y={DROP.TW} x0={0.05} x1={D - 0.05} t={t} />
      <Lace y={DROP.TW + 0.012} x0={0.02} x1={D - 0.02} z0={zl - 0.3} z1={Z1 - 0.05} t={t} speed={2.4} opacity={0.9} tile={2.2} fadeIn={0.04} fadeOut={0.75} seed={3} />
      <Spray p={[0, DROP.TW, zl]} x={[0.05, D - 0.05]} n={260} t={t} vz={[-1.6, 3.2]} vy={[1.2, 4.6]} life={1.0} size={[0.02, 0.06]} m={drop} seed={3} floor={DROP.TW - 0.05} stretch={1.8} dz={0.8} />
      <Plume p={[2.5, DROP.TW + 0.6, zl + 0.6]} t={t} n={70} rise={1.6} spread={3.2} size={4} life={2.8} wind={[0, 0, 0.9]} color="#FFFFFF" opacity={0.18} seed={9} />
      {scour ? (
        <>
          {/* sand torn out of the hole and thrown downstream */}
          <Spray p={[0, holeY + 0.4, 6.0]} x={[-0.03, D - 0.1]} n={320} t={t} vz={[0.4, 3.4]} vy={[3.6, 7.2]} life={1.5} size={[0.02, 0.065]} m={grain} seed={8} floor={holeY - 0.2} dz={1.6} cols={["#C9A77A", "#A88A62", "#E0C79C", "#8E7656"]} />
          <Plume p={[2.5, holeY + 0.8, 6.2]} t={t} n={60} rise={1.4} spread={2.2} size={4} life={2.5} wind={[0, 0, 0.6]} color="#B99A70" opacity={0.3} seed={12} />
        </>
      ) : null}
    </>
  );
};
