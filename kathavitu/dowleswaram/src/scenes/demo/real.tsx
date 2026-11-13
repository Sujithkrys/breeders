// The "why" demos IN REALITY: the Godavari bed at Dowleswaram sliced open where it stands (world.tsx), one sun, one
// sky, the far bank with palmyras in the haze.
//  cut-river: the river and the deep sand under it, a boat on the water;
//  wall-sinks: a plain rough-masonry wall in the river, water running over it, the wall sinking and tipping while the
//    water seeps under it (red) and boils the sand up at its toe;
//  drop-wall / drop-scour: a straight wall in brown flood, the flood falling over it, white water at its foot, then the
//    hole dug under its foot and the wall tipping in;
//  seep-stop / slope-water: the real anicut (section/anicut.tsx, the 1852 section) - seepage dying at the wells; the
//    water sliding down the long slope, the sand below flat;
//  slope-vs-drop: the straight wall and the anicut side by side in the same river, a sand island between them.
// Real metres. Pure functions of t.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { KalA } from "../../../../kaleshwaram/src/env";
import { Plume } from "../../../../steel/src/life";
import { DT, SceneProps, extrudeX, triMat } from "../../kit";
import { masonryMat, strataSand } from "../section/mats";
import { Anicut, AnicutMats, CREST_Y, FRONT, SHAPES, TOE_Y, WELLS, WELL_DEPTH, Z_CREST, Z_TOE, slopeY, topY, useAnicutMats } from "../section/anicut";
import { Blocks, Clip, Course, EdgeLine, GlowLine, P2, P3, faceX, poly } from "../section/parts";
import { Boil, Lace, Roller, SeepD, Sheet, Spray, Surface, WaterBox, WaterFace, ripple, rotAbout, samples, sandAround } from "./kit";
import { Bits, Silt, fall } from "./walls";
import { Apron, DemoAnicut, bedFor, sandTop } from "./apron";
import { Birds, Boat, FarBank, Ground, Light, Shoal, XF, ZR, useSun } from "./world";

const NEAR = 30;     // detailed water / foam from the cut to here; coarse beyond
type Mats = AnicutMats & { rough: THREE.Material; cope: THREE.Material; rubbleCut: THREE.Material };
function useMats(sa: SceneProps["sa"], dt: DT): Mats {
  const M = useAnicutMats(sa, dt, [0, 0, 0], "#D9C3A6");
  return useMemo(() => ({ ...M, sand: strataSand(dt, { wl: -60, key: "demo-real-sand", tint: "#F3E8D2", sat: 0.5, deepK: 0.86 }), rough: triMat(dt, "rubble", 2.2, "#E8D2B0", 1.2), cope: triMat(dt, "cutStone", 1.6, "#EFDCC0", 0.9), rubbleCut: masonryMat(sa.rock.map, { cell: 0.2, joint: 0.03, asp: 2.3, key: "demo-wall-coursed", mortar: "#E9E3D4", pal: ["#B8956A", "#A07E58", "#C9A97C", "#8E7052"], bump: 0.8, jit: 0.55 }) }), [M, dt, sa]);
}

// ---------- a plain wall of rough masonry (rubble in lime, a cut-stone coping), across the river from the cut ----------
export const WALL = { T: 2.0, H: 4.3 };
const COPE = 0.36;
export const RealWall: React.FC<{ M: Mats; T?: number; H?: number; crack?: boolean }> = ({ M, T = WALL.T, H = WALL.H, crack }) => {
  const g = useMemo(() => {
    const body: P2[] = [[0, 0], [T, 0], [T, H - COPE], [0, H - COPE]];
    return { body, bodyG: extrudeX(poly(body), 0.012, XF), face: faceX(poly(body), 0.002), copeFar: extrudeX(poly([[-0.05, H - COPE], [T + 0.05, H - COPE], [T + 0.05, H], [-0.05, H]]), NEAR, XF), courses: [{ z: T / 2, y: H, phi: 0, w: T + 0.1, th: COPE }] as Course[] };
  }, [T, H]);
  return (
    <>
      <mesh geometry={g.bodyG} material={M.rough} castShadow receiveShadow />
      <mesh geometry={g.face} material={M.rubbleCut} receiveShadow />
      <Blocks courses={g.courses} x0={0} x1={NEAR} m={M.cope} seed={6} len={[0.9, 1.4]} />
      <mesh geometry={g.copeFar} material={M.cope} castShadow receiveShadow />
      {crack ? <Crack pts={[[T - 0.25, 0.02], [T - 0.42, 0.45], [T - 0.3, 0.8], [T - 0.55, 1.25], [T - 0.48, 1.6], [T - 0.7, 2.05]]} /> : null}
    </>
  );
};
export function wallPose(heel: P2, a: number, pivot: "heel" | "toe", T = WALL.T, H = WALL.H) {
  const pv: P2 = pivot === "heel" ? heel : [heel[0] + T, heel[1]];
  const c = (p: P2) => rotAbout(pv, a, p);
  return { pv, a, corners: [c(heel), c([heel[0] + T, heel[1]]), c([heel[0] + T, heel[1] + H]), c([heel[0], heel[1] + H])] as P2[] };
}
// a crack opening in the cut face of the masonry (dark, jagged), from the toe upward
const crackM = new THREE.MeshBasicMaterial({ color: "#1E1A16" });
const Crack: React.FC<{ pts: P2[] }> = ({ pts }) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([z, y]) => new THREE.Vector3(-0.012, y, z)), false, "catmullrom", 0), 40, 0.028, 5, false), [pts]);
  return <mesh geometry={g} material={crackM} />;
};
const Placed: React.FC<{ M: Mats; pose: ReturnType<typeof wallPose>; heel: P2; H?: number; crack?: boolean }> = ({ M, pose, heel, H, crack }) => (
  <group position={[0, pose.pv[1], pose.pv[0]]} rotation={[pose.a, 0, 0]}>
    <group position={[0, heel[1] - pose.pv[1], heel[0] - pose.pv[0]]}><RealWall M={M} H={H} crack={crack} /></group>
  </group>
);

// ---------- water spilling over a wall: the sheet over the crest, the falling jet, white water where it lands ----------
type Over = { wy: number; tw: number; v: [number, number]; lip: number; land: number; kind: "river" | "flood"; foam: number };
const Overflow: React.FC<{ ka: KalA; t: number; pose: ReturnType<typeof wallPose>; o: Over; bottom: number }> = ({ ka, t, pose, o, bottom }) => {
  const [heel, , dsTop, usTop] = pose.corners;
  const W = useMemo(() => {
    const upF = fall(dsTop[0], dsTop[1] + o.lip, o.v[0], o.land), loF = fall(dsTop[0] + 0.02, dsTop[1] - 0.02, o.v[1], o.land);
    const mid: P2 = [usTop[0] + 0.5 * (dsTop[0] - usTop[0]), usTop[1] + 0.5 * (dsTop[1] - usTop[1]) + o.lip * 1.3];
    const upper: P2[] = [[usTop[0], o.wy - 0.03], mid, ...upF];
    return { upper, lower: loF, face: [...upper, ...[...loF].reverse(), dsTop, usTop] as P2[], sheet: [[usTop[0] - 0.25, o.wy + 0.004], ...upper] as P2[], land: (upF[upF.length - 1][0] + loF[loF.length - 1][0]) / 2 };
  }, [pose, o]);
  const tint = o.kind === "flood" ? "#8C7656" : "#6E9A8A", fk = o.foam;
  const foamUp = (f: number) => (f < 0.62 ? 0.03 : Math.min(0.8, 0.03 + (f - 0.62) * 2.0)) * fk;
  const drop = useMemo(() => new THREE.MeshStandardMaterial({ color: o.kind === "flood" ? "#E6DDCB" : "#EEF3F0", roughness: 0.3, metalness: 0, envMapIntensity: 0.8, emissive: "#3A3A36" }), [o.kind]);
  const zl = W.land;
  return (
    <>
      <WaterBox a={ka} t={t} z0={-ZR} z1={Math.min(usTop[0], heel[0]) + 0.02} y0={bottom} y1={o.wy} d={XF} kind={o.kind} speed={1} edge={[-40, usTop[0]]} />
      <WaterFace pts={W.face} top={o.wy} bottom={0} opacity={0.74} kind={o.kind} />
      <EdgeLine pts={W.upper.map(([z, y]) => [-0.008, y, z] as P3)} r={0.014} k={1.25} />
      <EdgeLine pts={W.lower.map(([z, y]) => [-0.008, y, z] as P3)} r={0.012} k={1.1} />
      <Sheet prof={W.sheet} x0={0} x1={NEAR} t={t} speed={4.5} tint={tint} opacity={0.8} ripple={0.012} foam={foamUp} dx={0.15} />
      <Sheet prof={W.sheet} x0={NEAR} x1={XF} t={t} speed={4.5} tint={tint} opacity={0.85} ripple={0.012} foam={foamUp} dx={3} />
      <Sheet prof={W.lower} x0={0} x1={NEAR} t={t} speed={4.5} tint={tint} opacity={0.6} ripple={0.01} foam={(f) => Math.min(0.6, f * 0.9) * fk} flip dx={0.15} />
      <WaterBox a={ka} t={t} z0={dsTop[0] - 0.2} z1={ZR} y0={bottom} y1={o.tw} d={XF} kind={o.kind} speed={2.2} edge={[dsTop[0], 60]} />
      <Roller z={zl + 0.1} y={o.tw + 0.02} r={0.5 * fk + 0.1} x0={0} x1={NEAR} t={t} seed={2} opacity={0.6} ry={0.55} />
      <Roller z={zl + 0.1} y={o.tw + 0.02} r={0.5 * fk + 0.1} x0={NEAR} x1={XF} t={t} seed={3} opacity={0.7} ry={0.55} />
      <Boil z={zl + 0.3} y={o.tw} x0={0.05} x1={NEAR} t={t} n={Math.round(520 * fk)} />
      <Lace y={o.tw + 0.012} x0={0.02} x1={XF} z0={zl - 0.3} z1={zl + 16} t={t} speed={2.4} opacity={0.85 * fk} tile={2.2} fadeIn={0.03} fadeOut={0.8} seed={3} />
      <Spray p={[0, o.tw, zl]} x={[0.05, 14]} n={Math.round(320 * fk)} t={t} vz={[-1.6, 3.2]} vy={[1.2, 4.6 * fk]} life={1.0} size={[0.02, 0.06]} m={drop} seed={3} floor={o.tw - 0.05} stretch={1.8} dz={0.8} />
      {[3, 12, 28, 60].map((x, i) => <Plume key={x} p={[x, o.tw + 0.6, zl + 0.6]} t={t} n={50} rise={1.6} spread={3.2 + i} size={4 + i} life={2.8} wind={[0, 0, 0.9]} color="#FFFFFF" opacity={0.04 * fk} seed={9 + i} />)}
    </>
  );
};

// ---------- cut-river ----------
export const RiverBody: React.FC<{ ka: KalA; M: Mats; t: number; boat?: boolean }> = ({ ka, M, t, boat = true }) => {
  const top = useMemo(() => samples(-30, 40, ripple, 0.06), []);
  const region = useMemo(() => [[-12, -14] as P2, ...samples(-12, 22, ripple, 0.2), [22, -14] as P2], []);
  return (
    <>
      <Ground top={top} m={M.sand} />
      <Bits region={region} n={70} seed={4} />
      <WaterBox a={ka} t={t} z0={-ZR} z1={ZR} y0={-2} y1={2.8} d={XF} speed={1.0} edge={[-40, 60]} />
      <Silt t={t} z0={-14} z1={24} y0={0.2} y1={2.6} n={220} />
      {boat ? <Boat p={[42, 2.8, 8.5]} ry={0.3} t={t} seed={2} /> : null}
    </>
  );
};
export const CutRiverScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const M = useMats(sa, dt);
  return <><Light ka={ka} cam={cam} /><FarBank /><RiverBody ka={ka} M={M} t={t} />
    <Shoal c={[80, 2.0, 15]} s={[30, 1.8, 7]} t={t} people={[[-0.55, -0.15, -Math.PI / 2], [-0.5, 0.2, -Math.PI / 2 - 0.5], [-0.46, -0.3, -Math.PI / 2 + 0.4]]} />
    <Birds c={[50, 9, 4]} r={8} t={t} n={7} seed={2} /></>;
};

// ---------- wall-sinks ----------
const SINK = { heel: [3.0, -1.2] as P2, a: 0.085 };
const sinkBed = (z: number) => ripple(z) - 0.3 * Math.exp(-(((z - 2.35) / 0.7) ** 2)) + 0.62 * Math.exp(-(((z - 6.2) / 0.9) ** 2)) - 0.15 * Math.exp(-(((z - 6.25) / 0.22) ** 2));
const DANGER: [number, number, number] = [2.6, 0.62, 0.16];
const SINK_SEEP = [
  { pts: [[-6, -0.24], [-1.0, -0.64], [1.8, -1.16], [3.8, -1.4], [5.2, -1.12], [6.0, -0.4], [6.25, 0.4]] as P2[], n: 15, speed: 1.1 },
  { pts: [[-6, -1.2], [-0.8, -1.6], [2.6, -1.96], [4.8, -1.88], [5.85, -1.2], [6.2, -0.4], [6.28, 0.35]] as P2[], n: 16, speed: 1.15, phase: 0.33 },
  { pts: [[-6, -2.16], [0.0, -2.4], [3.6, -2.48], [5.5, -2.08], [6.2, -1.12], [6.3, 0.3]] as P2[], n: 16, speed: 1.2, phase: 0.66 },
  { pts: [[0.6, -0.12], [2.1, -0.52], [2.8, -1.12], [4.4, -1.14], [5.6, -0.68], [6.15, 0.3]] as P2[], n: 9, speed: 1.0, phase: 0.15 },
];
export const SinkBody: React.FC<{ ka: KalA; M: Mats; t: number }> = ({ ka, M, t }) => {
  const pose = useMemo(() => wallPose(SINK.heel, SINK.a, "toe"), []);
  const top = useMemo(() => sandAround(sinkBed, pose.corners, -30, 40), [pose]);
  const region = useMemo(() => [[-12, -14] as P2, ...top.filter(([z]) => z > -12 && z < 22), [22, -14] as P2], [top]);
  const o = useMemo<Over>(() => ({ wy: Math.max(pose.corners[2][1], pose.corners[3][1]) + 0.22, tw: 0.7, v: [1.6, 1.2], lip: 0.2, land: 0.5, kind: "river", foam: 0.45 }), [pose]);
  const grain = useMemo(() => new THREE.MeshStandardMaterial({ color: "#C9A77A", roughness: 0.9 }), []);
  return (
    <>
      <Ground top={top} m={M.sand} />
      <Bits region={region} n={60} seed={5} />
      <Placed M={M} pose={pose} heel={SINK.heel} crack />
      <Overflow ka={ka} t={t} pose={pose} o={o} bottom={-2} />
      <SeepD paths={SINK_SEEP} t={t} color={DANGER} size={0.5} fade={0.1} track={0.3} />
      <Plume p={[1.5, 0.4, 6.25]} t={t} n={40} rise={0.6} spread={0.7} size={2.4} life={2.5} wind={[0, 0, 0.3]} color="#CDB08A" opacity={0.4} seed={4} />
      <Spray p={[0, 0.3, 6.25]} x={[-0.02, 4]} n={80} t={t} vz={[-0.3, 0.5]} vy={[0.5, 1.2]} life={0.9} size={[0.015, 0.035]} m={grain} seed={6} floor={0.2} cols={["#C9A77A", "#A88A62", "#E0C79C"]} />
    </>
  );
};
export const WallSinksScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const M = useMats(sa, dt);
  return <><Light ka={ka} cam={cam} /><FarBank /><SinkBody ka={ka} M={M} t={t} />
    <Boat p={[40, 0.7, 10]} ry={0.25} t={t} seed={4} />
    <Shoal c={[85, 0.0, 17]} s={[30, 1.9, 7]} t={t} people={[[-0.55, -0.15, -Math.PI / 2], [-0.5, 0.2, -Math.PI / 2 - 0.5], [-0.46, -0.3, -Math.PI / 2 + 0.4]]} />
    <Birds c={[45, 9, 2]} r={8} t={t} n={6} seed={5} /></>;
};

// ---------- drop-wall / drop-scour: brown flood over a straight wall ----------
// The jet leaves the crest and lands a little downstream of the foot; the scour hole is dug just downstream of where it
// lands, and as it deepens its upstream side eats back under the foot so the wall tips in.
const DROP = { heel: [3.0, -0.65] as P2 };
const dropBed = (land: number) => (z: number) => ripple(z) - 0.16 * Math.exp(-(((z - land - 0.3) / 0.6) ** 2));
const scourBed = (c: number) => (z: number) => ripple(z) * (1 - Math.exp(-(((z - c) / 2.2) ** 2))) - 3.0 * Math.exp(-(((z - c) / (z < c ? 2.25 : 2.0)) ** 2)) + 0.55 * Math.exp(-(((z - c - 3.4) / 1.0) ** 2));
export const DropBody: React.FC<{ ka: KalA; M: Mats; t: number; scour?: boolean; H?: number; wy?: number; tw?: number; heel?: P2 }> = ({ ka, M, t, scour, H = WALL.H, wy = 4.55, tw = 0.6, heel = DROP.heel }) => {
  const pose = useMemo(() => wallPose(heel, scour ? 0.15 : 0, "heel", WALL.T, H), [scour, H, heel]);
  const v: [number, number] = [2.0, 1.4], lip = 0.5;
  // where the jet lands (mean of the upper and lower nappe), and the hole just downstream of it
  const { land, bed, holeC, o } = useMemo(() => {
    const ds = pose.corners[2], yEnd = scour ? tw - 1.6 : tw - 0.22;
    const tU = Math.sqrt((ds[1] + lip - yEnd) / 4.9), tL = Math.sqrt((ds[1] - yEnd) / 4.9);
    const land = (ds[0] + v[0] * tU + ds[0] + v[1] * tL) / 2, holeC = land + 0.45;
    return { land, holeC, bed: scour ? scourBed(holeC) : dropBed(land), o: { wy, tw, v, lip, land: yEnd, kind: "flood", foam: 1 } as Over };
  }, [pose, scour, wy, tw]);
  const top = useMemo(() => sandAround(bed, pose.corners, heel[0] - 33, heel[0] + 37), [pose, bed]);
  const region = useMemo(() => [[heel[0] - 15, -14] as P2, ...top.filter(([z]) => z > heel[0] - 15 && z < heel[0] + 19), [heel[0] + 19, -14] as P2], [top]);
  const grain = useMemo(() => new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.85 }), []);
  const holeY = scour ? bed(holeC) : 0;
  void land;
  return (
    <>
      <Ground top={top} m={M.sand} />
      <Bits region={region} n={60} seed={6} />
      <Placed M={M} pose={pose} heel={heel} H={H} />
      <Overflow ka={ka} t={t} pose={pose} o={o} bottom={scour ? -3.6 : -1.2} />
      <Silt t={t * 2.5} z0={heel[0] - 15} z1={heel[0] - 0.4} y0={0.25} y1={wy - 0.3} n={260} />
      {scour ? (
        <>
          <Spray p={[0, holeY + 0.4, holeC]} x={[-0.03, 10]} n={360} t={t} vz={[0.6, 3.4]} vy={[3.6, 7.2]} life={1.5} size={[0.02, 0.065]} m={grain} seed={8} floor={holeY - 0.2} dz={1.6} cols={["#C9A77A", "#A88A62", "#E0C79C", "#8E7656"]} />
          <Plume p={[2, holeY + 0.8, holeC + 0.2]} t={t} n={60} rise={1.4} spread={2.2} size={4} life={2.5} wind={[0, 0, 0.6]} color="#B99A70" opacity={0.32} seed={12} />
        </>
      ) : null}
    </>
  );
};
export const DropWallScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const M = useMats(sa, dt);
  return <><Light ka={ka} cam={cam} /><FarBank /><DropBody ka={ka} M={M} t={t} /><FloodLife t={t} /></>;
};
export const DropScourScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const M = useMats(sa, dt);
  return <><Light ka={ka} cam={cam} /><FarBank /><DropBody ka={ka} M={M} t={t} scour /><FloodLife t={t} /></>;
};

// in flood: no boats; people only watch from a high dry bank downstream; birds
const FloodLife: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Shoal c={[85, -0.3, 19]} s={[30, 2.4, 7]} t={t} people={[[-0.55, -0.15, -Math.PI / 2], [-0.5, 0.2, -Math.PI / 2 - 0.5], [-0.46, -0.3, -Math.PI / 2 + 0.4]]} />
    <Birds c={[45, 9, 2]} r={9} t={t} n={6} seed={7} />
  </>
);

// ---------- the real anicut ----------
const UPF = -FRONT.foot - 0.05, DNF = WELLS.rear + WELLS.r + 0.05;
// seepage comes in from the upstream pool and runs downstream through the sand: the shallow streams die against the
// front wells, the deep ones pass under them and die against the rear wells - none gets out below the work
const STOP_SEEP = [
  { pts: [[-10, -0.4], [-6, -0.5], [-2.5, -0.6], [UPF, -0.65]] as P2[], n: 7, speed: 0.75 },
  { pts: [[-10, -1.5], [-6, -1.45], [-2.5, -1.35], [UPF, -1.3]] as P2[], n: 7, speed: 0.8, phase: 0.4 },
  { pts: [[-10, -3.0], [-6, -2.9], [-2.0, -2.5], [0.1, -WELL_DEPTH - 0.08]] as P2[], n: 7, speed: 0.8, phase: 0.2 },
  { pts: [[-10, -4.4], [-4, -4.3], [2, -3.6], [8, -3.2], [11.6, -2.6], [13.0, -WELL_DEPTH - 0.1]] as P2[], n: 14, speed: 0.95, phase: 0.6 },
  { pts: [[-10, -6.0], [-3, -5.8], [4, -5.0], [10, -4.0], [12.8, -2.8], [13.7, -WELL_DEPTH - 0.1]] as P2[], n: 15, speed: 1.0, phase: 0.1 },
];
const EDGE_BED = bedFor("edge"), SEEP_SAND = sandTop(EDGE_BED);
const BLUE: [number, number, number] = [0.45, 1.5, 2.8];
export const SeepStopBody: React.FC<{ ka: KalA; sa: SceneProps["sa"]; dt: DT; M: Mats; t: number; sun: THREE.Vector3 }> = ({ ka, sa, dt, M, t, sun }) => {
  void dt; void sun;
  const k = 0.75 + 0.15 * Math.sin(t * 2.2);
  (M.locked.userData.u.uGlow.value as THREE.Color).setRGB(0.9 * k, 0.48 * k, 0.14 * k);
  const outline = useMemo(() => SHAPES.locked.map(([z, y]) => [-0.03, y, z] as P3), []);
  const WY = CREST_Y - 0.45, TW = 1.9;   // the river held up ~1.3 m above the water below the dam
  return (
    <>
      <DemoAnicut M={M} fill={M.sand} />
      <Ground top={SEEP_SAND} m={M.sand} />
      <Apron s="edge" bed={EDGE_BED} sa={sa} M={M} />
      <WaterBox a={ka} t={t} z0={-ZR} z1={0.1} y0={-1} y1={WY} d={XF} speed={0.6} edge={[-40, 0]} />
      <WaterBox a={ka} t={t} z0={Z_TOE - 0.2} z1={ZR} y0={-1} y1={TW} d={XF} speed={0.6} edge={[Z_TOE, 60]} />
      <GlowLine pts={[...outline, outline[0]]} r={0.045} color={[2.4, 1.3, 0.45]} />
      <SeepD paths={STOP_SEEP} t={t} color={BLUE} size={1.15} fade={0.3} track={0.35} />
      <GlowLine pts={[[-0.04, FRONT.foot, UPF + 0.03], [-0.04, -WELL_DEPTH, UPF + 0.03]]} r={0.04} color={[0.25, 0.85, 1.6]} />
      <GlowLine pts={[[-0.04, 0, DNF - 0.03], [-0.04, -WELL_DEPTH, DNF - 0.03]]} r={0.04} color={[0.25, 0.85, 1.6]} />
      <Boat p={[70, WY, -2.6]} ry={0.15} t={t} seed={3} />
    </>
  );
};
export const SeepStopScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const M = useMats(sa, dt), sun = useSun(ka);
  return <><Light ka={ka} cam={cam} span={40} /><FarBank /><SeepStopBody ka={ka} sa={sa} dt={dt} M={M} t={t} sun={sun} />
    <Shoal c={[95, 1.0, 26]} s={[35, 2.4, 8]} t={t} people={[[-0.55, -0.15, -Math.PI / 2], [-0.5, 0.2, -Math.PI / 2 - 0.5], [-0.46, -0.3, -Math.PI / 2 + 0.4]]} />
    <Birds c={[60, 9, 6]} r={9} t={t} n={7} seed={9} /></>;
};

const curve = (z0: number, z1: number, n: number, f: (z: number) => number, dy = 0): P2[] => Array.from({ length: n + 1 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / n; return [z, f(z) + dy]; });
const arc = (pts: P2[]) => { const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return s; };
const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const W6 = { WY: CREST_Y + 0.8, TW: 1.0 };
export const SlopeBody: React.FC<{ ka: KalA; sa: SceneProps["sa"]; dt: DT; M: Mats; t: number; sun: THREE.Vector3 }> = ({ ka, sa, dt, M, t, sun }) => {
  (M.locked.userData.u.uGlow.value as THREE.Color).setRGB(0, 0, 0);
  const S = useMemo(() => {
    const prof: P2[] = [[-0.6, W6.WY + 0.006], [0.5, W6.WY - 0.12], [Z_CREST * 0.5, CREST_Y + 0.58], [Z_CREST, CREST_Y + 0.44],
      ...curve(Z_CREST + 0.5, Z_TOE, 18, (z) => slopeY(z) + 0.3 - 0.1 * ((z - Z_CREST) / (Z_TOE - Z_CREST))), [Z_TOE + 0.7, W6.TW + 0.2], [Z_TOE + 2.0, W6.TW + 0.06], [60, W6.TW]];
    const s = arc(prof), L = s[s.length - 1];
    const at = (z: number) => { let i = prof.findIndex((p) => p[0] >= z); i = Math.max(1, i); const f = (z - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0] || 1); return s[i - 1] + (s[i] - s[i - 1]) * f; };
    const face: P2[] = [...prof.filter((p) => p[0] >= 0 && p[0] <= Z_TOE), [Z_TOE, TOE_Y - 0.4], ...curve(Z_TOE, 0.2, 30, topY, -0.4)];
    return { prof, L, sCrest: at(Z_CREST), sToe: at(Z_TOE), face };
  }, []);
  const ridges = (f: number) => { const s = f * S.L; return 0.035 * ss(S.sCrest - 0.3, S.sCrest + 1.5, s) * (1 - ss(S.sToe - 0.6, S.sToe + 0.2, s)); };
  const jump = (s: number) => 0.34 * Math.exp(-(((s - S.sToe - 1.1) / 0.55) ** 2)) + 0.16 * Math.exp(-(((s - S.sToe - 2.5) / 0.5) ** 2)) + 0.07 * Math.exp(-(((s - S.sToe - 3.8) / 0.5) ** 2));
  const foam = (f: number) => { const s = f * S.L; return 0.06 * ss(S.sCrest, S.sCrest + 3, s) + 0.85 * ss(S.sToe - 0.8, S.sToe + 0.6, s) * (1 - 0.6 * ss(S.sToe + 2, S.sToe + 8, s)); };
  const drop = useMemo(() => new THREE.MeshStandardMaterial({ color: "#EEF3F0", roughness: 0.25, metalness: 0, envMapIntensity: 0.9, emissive: "#3A403E" }), []);
  const zj = Z_TOE + 0.95;
  return (
    <>
      <Anicut sa={sa} dt={dt} ka={ka} t={t} mats={M} sun={sun} X1={XF} XB={40} XR={30} water={false} />
      <WaterBox a={ka} t={t} z0={-ZR} z1={0.15} y0={-1} y1={W6.WY} d={XF} speed={1.1} edge={[-40, 0]} />
      <WaterFace pts={S.face} top={W6.WY} bottom={TOE_Y} opacity={0.7} />
      <EdgeLine pts={S.prof.filter((p) => p[0] >= 0.1 && p[0] < 40).map(([z, y]) => [-0.008, y, z] as P3)} r={0.016} k={1.25} />
      <Sheet prof={S.prof} x0={0} x1={NEAR} t={t} speed={4.2} tint="#4E7A6A" opacity={0.85} ripple={0.008} ridges={ridges} jump={jump} foam={foam} dx={0.08} />
      <Sheet prof={S.prof} x0={NEAR} x1={XF} t={t} speed={4.2} tint="#4E7A6A" opacity={0.88} ripple={0.008} jump={jump} foam={foam} dx={2.5} />
      <WaterBox a={ka} t={t} z0={Z_TOE - 0.2} z1={ZR} y0={-1} y1={W6.TW} d={XF} speed={2.0} top={false} edge={[60, 61]} />
      <Surface a={ka} t={t} y={W6.TW - 0.01} z0={60} z1={ZR} d={XF} color="#3E6255" speed={1.4} />
      <Roller z={zj} y={W6.TW + 0.12} r={0.42} x0={0} x1={NEAR} t={t} seed={4} opacity={0.6} ry={0.6} />
      <Roller z={zj} y={W6.TW + 0.12} r={0.42} x0={NEAR} x1={XF} t={t} seed={5} opacity={0.7} ry={0.6} />
      <Lace y={W6.TW + 0.1} x0={0.02} x1={XF} z0={Z_TOE + 0.4} z1={Z_TOE + 22} t={t} speed={2.0} opacity={0.7} tile={2.6} fadeIn={0.03} fadeOut={0.8} seed={5} />
      <Spray p={[0, W6.TW + 0.2, Z_TOE + 0.8]} x={[0.05, 12]} n={160} t={t} vz={[-0.4, 2.0]} vy={[0.8, 2.4]} life={0.7} size={[0.02, 0.05]} m={drop} seed={4} floor={W6.TW} stretch={1.6} dz={0.6} />
      {[4, 20, 60].map((x, i) => <Plume key={x} p={[x, W6.TW + 0.5, Z_TOE + 1.4]} t={t} n={40} rise={1} spread={3 + i} size={3 + i} life={2.6} wind={[0, 0, 0.8]} color="#FFFFFF" opacity={0.1} seed={7 + i} />)}
    </>
  );
};
export const SlopeWaterScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const M = useMats(sa, dt), sun = useSun(ka);
  return <><Light ka={ka} cam={cam} span={40} /><FarBank /><SlopeBody ka={ka} sa={sa} dt={dt} M={M} t={t} sun={sun} />
    <Shoal c={[95, -0.4, 27]} s={[35, 2.4, 8]} t={t} people={[[-0.55, -0.15, -Math.PI / 2], [-0.5, 0.2, -Math.PI / 2 - 0.5], [-0.46, -0.3, -Math.PI / 2 + 0.4]]} />
    <Birds c={[60, 9, 6]} r={9} t={t} n={7} seed={11} /></>;
};

// ---------- slope-vs-drop: the same river, the straight wall upstream and the sloped anicut below it ----------
// (one river, so the levels step down with the flow: the pool above the straight wall, the reach between the two -
// which is the anicut's pool - and the tail below the anicut)
export const VS = { heel: [-13, -0.65] as P2, H: 6.6, wy: 6.9, split: -3.5 };
const KEEP_L = new THREE.Plane(new THREE.Vector3(0, 0, -1), VS.split), KEEP_R = new THREE.Plane(new THREE.Vector3(0, 0, 1), -VS.split);
export const SlopeVsDropScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const ML = useMats(sa, dt), MR = useMats(sa, dt), sun = useSun(ka);
  return (
    <>
      <Light ka={ka} cam={cam} span={50} /><FarBank />
      <Clip plane={KEEP_L}><DropBody ka={ka} M={ML} t={t} scour H={VS.H} wy={VS.wy} tw={W6.WY} heel={VS.heel} /></Clip>
      <Clip plane={KEEP_R}><SlopeBody ka={ka} sa={sa} dt={dt} M={MR} t={t + 0.3} sun={sun} /></Clip>
      <Shoal c={[95, -0.4, 30]} s={[40, 2.2, 9]} t={t} people={[[-0.55, -0.15, -Math.PI / 2], [-0.5, 0.2, -Math.PI / 2 - 0.5], [-0.46, -0.3, -Math.PI / 2 + 0.4]]} />
      <Birds c={[70, 9, 6]} r={9} t={t} n={7} seed={3} />
    </>
  );
};
