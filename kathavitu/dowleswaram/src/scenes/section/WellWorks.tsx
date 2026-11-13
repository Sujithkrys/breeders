// The foundation wells as whole 3D objects on the pit floor (no cutaway), for the close shots around the "wells" section:
//  - WellRingScene (wells-ring): one 6 ft brick well ring standing on the sand, a man inside digging the sand out from
//    under it, the spoil hauled up in a basket on a rope over timber sheer legs, a mason adding courses on top as it
//    goes down; the ring is visibly sinking - the sand slumps in a rim around its foot.
//  - WellsRowScene (wells-row): the row of wells along the line of the front wall, some already sunk (tops level,
//    hearted with masonry) and some still sinking, a crew at each, in long perspective.
//  - WellsRiseScene (wells-rise): on the sunk wells the front wall rises - a footing course as wide as the wells, then
//    the wall, racked back; masons lay cut stone in lime, carriers bring stone and mortar.
// Ring thickness, sinking heights, sheer legs and crew sizes are illustrative (not in the sources; never labelled).
// Units: metres; x along the line of wells, z across (+z toward the camera side, the bund and river at -z), y up.
import React, { useMemo } from "react";
import * as THREE from "three";
import { KalLight, RealWater, sunDir } from "../../../../kaleshwaram/src/env";
import { Model } from "../../../../steel/src/models";
import { Plume } from "../../../../steel/src/life";
import { Heap } from "../../../../steel/src/world";
import { SceneProps, triMat } from "../../kit";
import { Labourer, labourerTravel } from "../../people";
import { brickMat, limeMat, masonryMat, stoneMat, strataSand } from "./mats";
import { Basket, Blocks, BrickStack, Course, Fill, P3, Pole } from "./parts";

const FT = 0.3048;
const R0 = 3 * FT, RI = R0 - 0.3, TALL = 3.2;
export const PITCH = 2.15;
const BUND_Z = -13;

// a full ring (extruded annulus) standing on y = 0, h tall
function ringFull(rO: number, rI: number, h: number) {
  const s = new THREE.Shape(); s.absarc(0, 0, rO, 0, Math.PI * 2, false);
  const hole = new THREE.Path(); hole.absarc(0, 0, rI, 0, Math.PI * 2, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 56 }); g.rotateX(-Math.PI / 2); g.computeVertexNormals();
  return g;
}
const ramp = (v: number, a: number, b: number) => Math.max(0, Math.min(1, (v - a) / (b - a)));
// the pit floor (river bed in the dry season) with an earth bund at BUND_Z and the river channel beyond it
function floorH(x: number, z: number) {
  const n = 0.03 * Math.sin(x * 1.3 + z * 0.7) + 0.02 * Math.sin(x * 2.9 - z * 2.1) + 0.04 * Math.sin(x * 0.31 + z * 0.43);
  const up = ramp(z, BUND_Z + 1.5, BUND_Z - 1), down = ramp(z, BUND_Z - 2.5, BUND_Z - 5);
  return n + 1.4 * up * (1 - down) - 1.2 * down;
}

export type WellSpec = { x: number; z?: number; top: number; sinking?: boolean; ry?: number; seed: number; mason?: boolean; inY?: number };
function useWellMats(p: SceneProps, wells: WellSpec[], key: string) {
  const { sa, dt } = p;
  return useMemo(() => {
    const holes = wells.filter((w) => w.sinking).slice(0, 6).map((w) => [w.x, w.z ?? 0, RI + 0.004, -9] as [number, number, number, number]);
    return {
      ground: strataSand(dt, { wl: -0.35, key: `ww-ground-${key}`, holes, tint: "#F4DFBE", sat: 0.85, dryLift: 1.05 }),
      sand: strataSand(dt, { wl: -0.35, key: `ww-sand-${key}`, tint: "#F4DFBE", sat: 0.85 }),
      wet: strataSand(dt, { wl: 5, key: `ww-wet-${key}`, tint: "#F4DFBE", sat: 0.85, wetK: 0.75 }),
      brick: brickMat(dt, 0.95),
      hearting: masonryMat(sa.rock.map, { cell: 0.11, joint: 0.02, asp: 1.6, key: "wellfill", seed: 2, mortar: "#CDBFA6", pal: ["#B07A58", "#9C6A4C", "#C08A64", "#A88262"], bump: 0.45 }),
      stone: stoneMat(sa, dt, "#F2D9AE", 2.2, 0.55),
      lime: limeMat(sa, dt, "#E2D8C4"),
      mortar: limeMat(sa, dt, "#C9BCA2"),
      pole: triMat(dt, "bark", 0.5, "#8C7458", 1),
      timber: triMat(dt, "bark", 0.5, "#A08262", 1),
      basket: triMat(dt, "bark", 0.35, "#D6B27A", 0.6),
      rope: new THREE.MeshStandardMaterial({ color: "#A88F68", roughness: 1 }),
    };
  }, [sa, dt, key]);   // eslint-disable-line react-hooks/exhaustive-deps
}
type WM = ReturnType<typeof useWellMats>;
const GEO = {
  ringTall: ringFull(R0, RI, TALL), ringShort: ringFull(R0, RI, 0.3),
  fill: new THREE.CylinderGeometry(RI, RI, 0.3, 40).translate(0, 0.15, 0),
  floor: new THREE.CircleGeometry(RI + 0.01, 40).rotateX(-Math.PI / 2),
  rim: new THREE.LatheGeometry([[R0 - 0.03, -0.06], [R0 - 0.01, 0.16], [R0 + 0.08, 0.17], [R0 + 0.28, 0.1], [R0 + 0.55, 0.035], [R0 + 0.9, -0.03]].map(([x, y]) => new THREE.Vector2(x, y)), 56),
  slump: new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2),
};

const Ground: React.FC<{ m: THREE.Material; x0: number; x1: number; z0?: number; z1?: number }> = ({ m, x0, x1, z0 = -40, z1 = 30 }) => {
  const geo = useMemo(() => {
    const nx = Math.round((x1 - x0) / 0.35), nz = Math.round((z1 - z0) / 0.35);
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, floorH(p.getX(i), p.getZ(i)));
    g.computeVertexNormals(); return g;
  }, [x0, x1, z0, z1]);
  return <mesh geometry={geo} material={m} receiveShadow castShadow />;
};

// one well: sunk (top level with the floor, hearted) or sinking (standing `top` above the floor, a crew working it)
const Well: React.FC<{ w: WellSpec; M: WM; t: number; crew?: boolean }> = ({ w, M, t, crew = true }) => {
  const z = w.z ?? 0;
  if (!w.sinking) return (
    <group position={[w.x, 0, z]}>
      <mesh geometry={GEO.ringShort} material={M.brick} position={[0, -0.16, 0]} castShadow receiveShadow />
      <mesh geometry={GEO.fill} material={M.hearting} position={[0, -0.19, 0]} receiveShadow />
    </group>
  );
  const top = w.top, inY = w.inY ?? Math.min(-0.45, top - 1.75), ry = w.ry ?? 0, s = w.seed;
  // the basket rides the rope: down to the digger, up and out over the rim
  const u = 0.5 - 0.5 * Math.cos(t * 0.75 + s * 1.7);
  const hang = inY + 0.32 + (top + 0.55 - inY - 0.32) * u;
  const apex: P3 = [0, top + 2.15, -0.15];
  const HAUL: P3 = [0.35, 0, -3.3], hRy = Math.atan2(apex[0] - HAUL[0], apex[2] - HAUL[2]);
  const hand: P3 = [HAUL[0] + Math.sin(hRy) * 0.45, 1.05, HAUL[2] + Math.cos(hRy) * 0.45];
  return (
    <group position={[w.x, 0, z]} rotation={[0, ry, 0]}>
      <mesh geometry={GEO.ringTall} material={M.brick} position={[0, top - TALL, 0]} castShadow receiveShadow />
      {/* the sand slumping in around its foot as it goes down */}
      <mesh geometry={GEO.rim} material={M.sand} castShadow receiveShadow />
      {[0.4, 1.9, 3.3, 4.6].map((a, i) => <mesh key={i} geometry={GEO.slump} material={M.sand} position={[Math.cos(a + s) * (R0 + 0.3), 0.02, Math.sin(a + s) * (R0 + 0.3)]} scale={[0.22 + 0.06 * i, 0.07, 0.16]} rotation={[0, a, 0]} castShadow receiveShadow />)}
      {/* inside: wet sand floor, a heap the digger has loosened */}
      <mesh geometry={GEO.floor} material={M.wet} position={[0, inY, 0]} receiveShadow />
      <mesh geometry={GEO.slump} material={M.wet} position={[0.28, inY, 0.22]} scale={[0.3, 0.13, 0.24]} castShadow receiveShadow />
      {crew ? <>
        <Labourer action="dig" p={[-0.1, inY, -0.05]} ry={0.9 + s} t={t} seed={s} phase={s * 0.13} />
        {/* sheer legs, pulley, rope, basket */}
        <Pole a={[-1.35, 0.05, -0.6]} b={apex} r={0.07} m={M.pole} />
        <Pole a={[1.35, 0.05, -0.6]} b={apex} r={0.07} m={M.pole} />
        <Pole a={[-0.45, apex[1] - 0.05, apex[2]]} b={[0.45, apex[1] - 0.05, apex[2]]} r={0.06} m={M.pole} />
        <mesh material={M.timber} position={[apex[0], apex[1] - 0.24, apex[2]]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.13, 0.13, 0.08, 16]} /></mesh>
        <Pole a={[0.0, apex[1] - 0.24, apex[2] + 0.12]} b={[0.05, hang + 0.4, -0.08]} r={0.012} m={M.rope} seg={5} />
        <Pole a={[0.0, apex[1] - 0.24, apex[2] - 0.12]} b={hand} r={0.012} m={M.rope} seg={5} />
        <Basket p={[0.05, hang, -0.08]} m={M.basket} fill={M.wet} r={0.27} />
        <Labourer action="pull" p={HAUL} ry={hRy} t={t} seed={s + 3} prop={false} phase={s * 0.21} />
      </> : null}
      {w.mason ? <>
        {/* a mason adding courses on top as the ring goes down */}
        <Labourer action="lift" p={[0.15, 0, R0 + 0.62]} ry={Math.PI} t={t} seed={s + 5} phase={0.3} tint={{ turban: "#C4682C" }} />
        <BrickStack p={[1.05, 0, R0 + 0.55]} m={M.brick} nx={3} nz={2} ny={6} ry={0.4} seed={s + 2} />
      </> : null}
    </group>
  );
};

// a walker placed so that at time t he is at `at`, heading `ry`
const walkerAt = (action: "carry" | "walk", at: P3, ry: number, t: number, seed: number, phase = 0) => {
  const d = labourerTravel(action, t, phase, 1, seed);
  return { p: [at[0] - Math.sin(ry) * d, at[1], at[2] - Math.cos(ry) * d] as P3, ry };
};
const Carrier: React.FC<{ at: P3; ry: number; t: number; seed: number; phase?: number; action?: "carry" | "walk" }> = ({ at, ry, t, seed, phase = 0, action = "carry" }) => {
  const c = walkerAt(action, at, ry, t, seed, phase);
  return <Labourer action={action} p={c.p} ry={c.ry} t={t} seed={seed} phase={phase} />;
};

// the temporary sand bund (dry-season works), its stakes, and the low river channel well beyond it
const Bund: React.FC<{ M: WM; ka: SceneProps["ka"]; t: number; az: number; x0: number; x1: number }> = ({ M, ka, t, az, x0, x1 }) => {
  const sun = useMemo(() => sunDir(ka, az, 0.32), [ka, az]);
  const stakes = useMemo(() => {
    const out: P3[] = []; for (let x = x0; x < x1; x += 0.55) out.push([x + Math.sin(x * 7.1) * 0.08, floorH(x, BUND_Z - 1.6), BUND_Z - 1.6 + Math.sin(x * 3.3) * 0.07]);
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.06, 1.3, 7), M.pole, out.length), o = new THREE.Object3D();
    out.forEach((p, i) => { o.position.set(p[0], p[1] + 0.45, p[2]); o.rotation.set(Math.sin(i * 1.7) * 0.08, 0, Math.sin(i * 2.3) * 0.1); o.scale.set(1, 0.8 + 0.4 * Math.abs(Math.sin(i * 5.1)), 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = true; return im;
  }, [M.pole, x0, x1]);
  return <>
    <primitive object={stakes} />
    <RealWater a={ka} y={-0.45} z0={-700} z1={BUND_Z - 7} x0={-400} x1={800} t={t} sun={sun} color="#3A5248" distortion={2} size={0.6} speed={0.8} />
  </>;
};

// ---------- wells-ring ----------
export const WellRingScene: React.FC<SceneProps> = (p) => {
  const { ka, cam, t, L } = p, az = L.az ?? 2.3;
  const W: WellSpec[] = useMemo(() => [
    { x: 0, top: 0.95, sinking: true, ry: -0.35, seed: 1, mason: true, inY: -0.3 },
    { x: -PITCH, top: 0.02, seed: 2 }, { x: -2 * PITCH, top: 0.02, seed: 3 }, { x: PITCH, top: 0.5, sinking: true, ry: 0.2, seed: 4 }, { x: 2 * PITCH, top: 0.02, seed: 5 },
    { x: 3 * PITCH, top: 1.1, sinking: true, ry: -0.1, seed: 6 }, { x: 4 * PITCH, top: 0.02, seed: 7 }, { x: -3 * PITCH, top: 0.02, seed: 8 },
  ], []);
  const M = useWellMats(p, W, "ring");
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={14} minEl={0.34} sun={3.8} exposure={L.exposure ?? 0.84} />
      <Fill cam={cam} k={0.3} />
      <Ground m={M.ground} x0={-40} x1={60} />
      {W.map((w, i) => <Well key={i} w={w} M={M} t={t} crew={i === 0 || i === 3 || i === 5} />)}
      <Heap p={[-2.6, 0, -2.6]} r={1.5} h={0.7} m={M.sand} seed={3} n={300} />
      <Heap p={[3.2, 0, -4.4]} r={1.3} h={0.6} m={M.sand} seed={4} n={260} />
      <BrickStack p={[-1.9, 0, 1.2]} m={M.brick} nx={5} nz={3} ny={8} ry={0.25} seed={9} />
      <Carrier at={[-1.6, 0, -1.6]} ry={-2.2} t={t} seed={12} phase={0.3} />
      <Carrier at={[1.6, 0, -6.5]} ry={1.3} t={t} seed={13} phase={0.6} action="walk" />
      <Labourer action="throw" p={[-3.3, 0, -3.3]} ry={-2.4} t={t} seed={14} phase={0.2} />
      <Plume p={[0, 0.3, -1]} t={t} n={40} rise={2} spread={4} size={1.2} life={8} wind={[0.6, 0, 0.2]} color="#EBCB9E" opacity={0.06} seed={11} />
      <Bund M={M} ka={ka} t={t} az={az} x0={-40} x1={60} />
    </>
  );
};

// ---------- wells-row ----------
export const WellsRowScene: React.FC<SceneProps> = (p) => {
  const { ka, cam, t, L } = p, az = L.az ?? 2.0;
  const W: WellSpec[] = useMemo(() => {
    const sink: Record<number, [number, number]> = { 1: [0.55, 0.15], 3: [1.0, -0.2], 4: [0.7, 0.25], 6: [1.2, -0.1], 8: [0.45, 0.2], 10: [0.95, -0.15] };
    return Array.from({ length: 20 }, (_, i) => sink[i] ? { x: i * PITCH, top: sink[i][0], ry: sink[i][1], sinking: true, seed: 20 + i, mason: i === 3 } : { x: i * PITCH, top: 0.02, seed: 20 + i });
  }, []);
  const M = useWellMats(p, W, "row");
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={26} minEl={0.3} sun={3.8} exposure={L.exposure ?? 0.82} />
      <Fill cam={cam} k={0.3} />
      <Ground m={M.ground} x0={-30} x1={80} />
      {W.map((w, i) => <Well key={i} w={w} M={M} t={t} />)}
      {/* spoil going off in head baskets, tipped on heaps behind */}
      {[[3.0, 2.6, 1.5, 0.1], [7.2, 2.9, -1.6, 0.5], [11.5, 2.4, -1.6, 0.8], [16, 2.8, 1.5, 0.35], [8.5, -5.8, -1.5, 0.2], [20, -5.5, 1.6, 0.65]].map(([x, z, r, ph], i) => <Carrier key={i} at={[x, 0, z]} ry={r} t={t} seed={60 + i} phase={ph} />)}
      <Heap p={[3, 0, -7.2]} r={1.9} h={0.9} m={M.sand} seed={5} n={350} />
      <Heap p={[13, 0, -7.6]} r={2.2} h={1.0} m={M.sand} seed={6} n={380} />
      <Heap p={[24, 0, -7.0]} r={1.8} h={0.8} m={M.sand} seed={7} n={320} />
      <Labourer action="throw" p={[4.6, 0, -6.4]} ry={-2.6} t={t} seed={70} phase={0.15} />
      <BrickStack p={[2.2, 0, 2.2]} m={M.brick} nx={5} nz={3} ny={8} ry={0.15} seed={11} />
      <BrickStack p={[12.6, 0, 2.4]} m={M.brick} nx={5} nz={3} ny={7} ry={-0.2} seed={12} />
      <Plume p={[8, 0.4, -2]} t={t} n={60} rise={2.5} spread={12} size={2} life={9} wind={[0.8, 0, 0.2]} color="#EBCB9E" opacity={0.06} seed={12} />
      <Bund M={M} ka={ka} t={t} az={az} x0={-30} x1={80} />
      <Model name="dowleswaram/models/country_boat" force L={9} p={[30, -0.5, -34]} ry={0.35} />
    </>
  );
};

// ---------- wells-rise ----------
const A = 3 * PITCH, COURSE = 1 * FT, NC = 7;
const RISE: (Course & { from: number })[] = Array.from({ length: NC }, (_, k) => {
  const w = k === 0 ? 2 * R0 : 4 * FT;
  return { z: 0, y: 0.15 + (k + 1) * COURSE, phi: 0, w, th: COURSE - 0.025, from: A + (k === 0 ? 0 : 0.3) };
});
const RISE_ONE = RISE.map((c) => [c]);
// the rear wall: a 4 ft wall on its own row of wells, a few courses up so far, starting further along
const REAR_Z = -9.5, REAR: (Course & { from: number })[] = Array.from({ length: 4 }, (_, k) => ({ z: REAR_Z, y: 0.15 + (k + 1) * COURSE, phi: 0, w: k === 0 ? 2 * R0 : 4 * FT, th: COURSE - 0.025, from: 4 * PITCH + (k === 0 ? 0 : 0.3) }));
const REAR_ONE = REAR.map((c) => [c]);
export const WellsRiseScene: React.FC<SceneProps> = (p) => {
  const { ka, cam, t, L } = p, az = L.az ?? 2.5;
  // two rows of sunk wells: the front wall's row (z = 0) and the rear wall's row behind it (spacing illustrative)
  const W: WellSpec[] = useMemo(() => [...Array.from({ length: 24 }, (_, i) => ({ x: i * PITCH, top: 0.02, seed: 40 + i })), ...Array.from({ length: 24 }, (_, i) => ({ x: i * PITCH, z: REAR_Z, top: 0.02, seed: 70 + i }))], []);
  const M = useWellMats(p, W, "rise");
  const X1 = 60;
  // the block in the mason's hands goes down onto its lime bed
  const lay = 0.5 - 0.5 * Math.cos(t * 1.1);
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={16} minEl={0.32} sun={3.8} exposure={L.exposure ?? 0.84} />
      <Fill cam={cam} k={0.3} />
      <Ground m={M.ground} x0={-30} x1={90} />
      {W.map((w, i) => <Well key={i} w={w} M={M} t={t} crew={false} />)}
      {/* the wall rising on the wells: lime beds and the stone courses, racked back toward the camera */}
      {RISE.map((c, k) => (
        <group key={k}>
          <mesh material={M.lime} position={[(c.from + X1) / 2, c.y - COURSE + 0.012, c.z]} receiveShadow><boxGeometry args={[X1 - c.from, 0.03, c.w - 0.03]} /></mesh>
          <mesh material={M.lime} position={[(c.from + X1) / 2 + 0.02, c.y - COURSE / 2, c.z]} receiveShadow><boxGeometry args={[X1 - c.from - 0.04, COURSE - 0.07, c.w - 0.08]} /></mesh>
          <Blocks courses={RISE_ONE[k]} x0={c.from} x1={X1} m={M.stone} seed={60 + k} len={[0.45, 0.9]} gap={0.035} />
        </group>
      ))}
      {/* the rear wall on its row of wells */}
      {REAR.map((c, k) => (
        <group key={`r${k}`}>
          <mesh material={M.lime} position={[(c.from + X1) / 2 + 0.02, c.y - COURSE / 2, c.z]} receiveShadow><boxGeometry args={[X1 - c.from - 0.04, COURSE - 0.05, c.w - 0.08]} /></mesh>
          <Blocks courses={REAR_ONE[k]} x0={c.from} x1={X1} m={M.stone} seed={80 + k} len={[0.45, 0.9]} gap={0.035} />
        </group>
      ))}
      <Labourer action="lift" p={[REAR[1].from - 0.5, 0, REAR_Z + 1.3]} ry={Math.PI} t={t} seed={51} phase={0.35} />
      <Labourer action="hammer" p={[REAR[1].from + 1.6, 0, REAR_Z + 1.5]} ry={2.9} t={t} seed={52} phase={0.7} />
      {/* fresh lime spread ahead of the next course; a block being lowered onto it */}
      <mesh material={M.mortar} position={[RISE[2].from - 0.45, RISE[1].y + 0.012, 0]} receiveShadow><boxGeometry args={[0.9, 0.035, RISE[2].w - 0.1]} /></mesh>
      <mesh material={M.stone} position={[RISE[2].from - 0.42, RISE[1].y + 0.04 + COURSE / 2 + 0.06 * lay, 0.05]} rotation={[0, 0.05 * lay, 0]} castShadow receiveShadow><boxGeometry args={[0.62, COURSE - 0.03, RISE[2].w - 0.12]} /></mesh>
      {/* masons: laying, dressing, spreading lime; on the wall top further on */}
      <Labourer action="lift" p={[RISE[2].from - 0.45, 0, 1.25]} ry={Math.PI} t={t} seed={41} phase={0.1} />
      <Labourer action="hammer" p={[A - 1.6, 0, 2.2]} ry={2.4} t={t} seed={42} phase={0.3} />
      <mesh material={M.stone} position={[A - 1.6 + Math.sin(2.4) * 0.62, 0.22, 2.2 + Math.cos(2.4) * 0.62]} rotation={[0, 2.4, 0]} castShadow receiveShadow><boxGeometry args={[0.75, 0.42, 0.5]} /></mesh>
      {/* a timber platform beside the wall for the upper courses */}
      {[[A + 2.0, 1.15], [A + 4.6, 1.15], [A + 2.0, 1.85], [A + 4.6, 1.85]].map(([x, z], i) => <Pole key={i} a={[x, 0, z]} b={[x, 1.05, z]} r={0.05} m={M.pole} />)}
      <mesh material={M.timber} position={[A + 3.3, 1.08, 1.5]} castShadow receiveShadow><boxGeometry args={[2.9, 0.07, 0.85]} /></mesh>
      <Labourer action="lift" p={[A + 3.0, 1.12, 1.45]} ry={Math.PI} t={t} seed={44} phase={0.6} />
      <Labourer action="hammer" p={[A + 4.2, 1.12, 1.6]} ry={-2.6} t={t} seed={45} phase={0.15} />
      <Basket p={[A + 3.9, 1.12, 1.75]} m={M.basket} fill={M.mortar} r={0.24} />
      {/* mortar baskets, a mortar heap, waiting blocks, a carrier bringing stone and one bringing lime */}
      <Basket p={[A + 1.0, 0, 1.4]} m={M.basket} fill={M.mortar} r={0.3} />
            <Blocks courses={[{ z: 2.6, y: 0.45, phi: 0, w: 0.6, th: 0.42 }, { z: 2.6, y: 0.88, phi: 0, w: 0.6, th: 0.42 }]} x0={A + 3.6} x1={A + 6.4} m={M.stone} seed={71} len={[0.7, 1.0]} gap={0.05} />
      <Carrier at={[A + 3.0, 0, -2.6]} ry={-1.6} t={t} seed={46} phase={0.4} />
      <Carrier at={[A + 8.0, 0, -2.9]} ry={1.6} t={t} seed={47} phase={0.75} />
      <Labourer action="dig" p={[A - 2.8, 0, 3.4]} ry={-0.6} t={t} seed={48} phase={0.2} />
      <Plume p={[A + 2, 0.4, 0.8]} t={t} n={40} rise={2} spread={5} size={1.2} life={8} wind={[0.6, 0, 0.2]} color="#EFE2CC" opacity={0.06} seed={13} />
      <Bund M={M} ka={ka} t={t} az={az} x0={-30} x1={90} />
    </>
  );
};
