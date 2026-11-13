// The foundation: the dry-season works in the river bed, cut open along the line of the front wall.
// "The sinking of wells for the foundation of the annicut was commenced" (Walch p.34): a foundation pit dug down to
// the deep bed in layered river sand, and on the line of the front wall a row of brick wells 6 ft across, each sunk
// 6 ft below the deep bed (Baird Smith 1853). The nearest is still sinking - a man inside digs the sand out from under
// its curb and the baskets go up on a rope over timber sheer legs; the next ones are sunk with their tops level; further
// on the front wall's first courses rise on them: a 1 ft footing course as wide as the wells, then the 4 ft wall.
// An earth bund keeps the river out behind. The cut is the plane z = 0 (the wells' centre line); ground kept: z < 0.
// Pit depth, ring thickness and the well hearting are illustrative (not in the sources; never labelled).
import React, { useMemo } from "react";
import * as THREE from "three";
import { KalLight, RealWater, sunDir } from "../../../../kaleshwaram/src/env";
import { Model } from "../../../../steel/src/models";
import { Plume } from "../../../../steel/src/life";
import { Heap } from "../../../../steel/src/world";
import { SceneProps, triMat } from "../../kit";
import { Action, Labourer, labourerTravel } from "../../people";
import { brickMat, limeMat, masonryMat, stoneMat, strataSand } from "./mats";
import { Basket, Blocks, BrickStack, Course, EdgeLine, Fill, P2, P3, Pole, faceZ, poly, ringGeo } from "./parts";

const FT = 0.3048;
export const F = -1.6;            // pit floor = the deep bed = tops of the finished wells (pit depth illustrative)
const WLW = F - 0.15;             // groundwater line (dry season): just below the pit floor
const R0 = 3 * FT, RI = 3 * FT - 0.3;   // wells 6 ft across (ring thickness illustrative)
const DEPTH = 6 * FT;             // sunk 6 ft below the deep bed
export const XS = Array.from({ length: 22 }, (_, i) => i * 2.15);
const SINK = { top: F + 0.75, bot: F + 0.75 - DEPTH, sand: F + 0.75 - DEPTH + 0.28 };
const WALL0 = 6.0, COURSE = 1 * FT, NCOURSE = 6, PIT_END = 50;

// the ground: river bed (sand bank) at y = 0 with the foundation pit, the bund (cofferdam) and the river channel beyond
const ramp = (v: number, a: number, b: number) => Math.max(0, Math.min(1, (v - a) / (b - a)));
export function groundH(x: number, z: number) {
  const dz = F * ramp(z, -4.0, -1.5), dx = F * Math.min(ramp(x, -4.0, -1.5), 1 - ramp(x, PIT_END, PIT_END + 2.5));
  let h = Math.max(dz, dx);
  if (z < -7.8) { const up = ramp(z, -7.8, -10), down = ramp(z, -11.5, -14); h = 1.25 * up * (1 - down) - 1.0 * down; }
  const n = 0.035 * Math.sin(x * 1.3 + z * 0.7) + 0.025 * Math.sin(x * 2.9 - z * 2.1) + 0.05 * Math.sin(x * 0.31 + z * 0.43);
  return h + (h > -0.05 || z < -7.8 ? n : n * 0.4);
}

const Ground: React.FC<{ m: THREE.Material }> = ({ m }) => {
  const geo = useMemo(() => {
    const x0 = -40, x1 = 170, z0 = -60, z1 = 0, nx = 420, nz = 160;
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, groundH(p.getX(i), Math.min(0, p.getZ(i))));
    g.computeVertexNormals(); return g;
  }, []);
  return <mesh geometry={geo} material={m} receiveShadow castShadow />;
};

// the section face at z = 0: the ground's profile along the cut, notched where the wells are
function cutShape() {
  const pts: P2[] = [[-40, -40], [170, -40]];
  const top = (x: number) => groundH(x, 0);
  const notches = XS.map((x, i) => ({ a: x - R0, b: x + R0, bot: i === 0 ? SINK.bot : F - DEPTH, sink: i === 0 }));
  let x = 170;
  const stepTo = (xe: number) => { while (x - 0.25 > xe) { x -= 0.25; pts.push([x, top(x)]); } x = xe; pts.push([x, top(x)]); };
  pts.push([170, top(170)]);
  for (const n of [...notches].reverse()) {
    stepTo(n.b);
    pts.push([n.b, n.bot]);
    if (n.sink) { pts.push([n.b - (R0 - RI), n.bot], [n.b - (R0 - RI), SINK.sand], [n.a + (R0 - RI), SINK.sand], [n.a + (R0 - RI), n.bot]); }
    pts.push([n.a, n.bot]); x = n.a; pts.push([x, top(x)]);
  }
  stepTo(-40);
  return poly(pts);
}

// first courses of the front wall (half, cut at z = 0): a 1 ft footing course as wide as the wells, then the 4 ft wall,
// racked back toward the near end; sandstone in lime
const WALL_COURSES: (Course & { from: number })[] = Array.from({ length: NCOURSE }, (_, k) => {
  const w = k === 0 ? R0 : 2 * FT;
  return { z: -w / 2, y: F + 0.02 + (k + 1) * COURSE, phi: 0, w, th: COURSE - 0.025, from: WALL0 + k * 0.62 };
});
const WALL_ONE = WALL_COURSES.map((c) => [c]);

const EDGE_A: P3[] = Array.from({ length: 49 }, (_, i) => { const x = -10 + i * 0.18; return [x, groundH(x, 0) + 0.006, 0.006] as P3; });
const PUDDLES: [number, number, number][] = [[1.1, -1.2, 0.22], [3.2, -0.6, 0.18], [5.3, -1.25, 0.2], [-1.1, -1.1, 0.16]];

// a walker placed so that at time t he is at `at`, heading `ry`
const walkerAt = (action: Action, at: P3, ry: number, t: number, seed: number, phase = 0): { p: P3; ry: number } => {
  const d = labourerTravel(action, t, phase, 1, seed);
  return { p: [at[0] - Math.sin(ry) * d, at[1], at[2] - Math.cos(ry) * d], ry };
};

export const WellsScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t, L }) => {
  const sun = useMemo(() => sunDir(ka, L.az ?? 2.6, 0.32), [ka, L.az]);
  const M = useMemo(() => ({
    sand: strataSand(dt, { wl: WLW, key: "w-sand", holes: [[XS[0], 0, RI, SINK.sand + 0.05]], dryLift: 1.1, sat: 0.85, tint: "#F6E2C2", wetK: 0.55, deepK: 0.95 }),
    inner: strataSand(dt, { wl: WLW, key: "w-inner", sat: 0.85, tint: "#F6E2C2" }),
    brick: brickMat(dt, 0.95),
    conc: masonryMat(sa.rock.map, { cell: 0.11, joint: 0.02, asp: 1.6, key: "wellfill", seed: 2, mortar: "#CDBFA6", pal: ["#B07A58", "#9C6A4C", "#C08A64", "#A88262"], bump: 0.45 }),
    stone: stoneMat(sa, dt, "#F2D9AE", 2.2, 0.55),
    timber: triMat(dt, "bark", 0.5, "#A08262", 1),
    pole: triMat(dt, "bark", 0.5, "#8C7458", 1),
    basket: triMat(dt, "bark", 0.35, "#D6B27A", 0.6),
    rope: new THREE.MeshStandardMaterial({ color: "#A88F68", roughness: 1 }),
    mortar: limeMat(sa, dt, "#E2D8C4"),
    puddle: new THREE.MeshPhysicalMaterial({ color: "#2E3A33", roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1 }),
    wetfill: strataSand(dt, { wl: 5, key: "w-wet", sat: 0.85, tint: "#F6E2C2" }),
  }), [sa, dt]);
  const G = useMemo(() => ({
    cut: faceZ(cutShape(), 0),
    ring: ringGeo(R0, RI, DEPTH - 0.2, 0, Math.PI), fill: ringGeo(RI, 0, DEPTH - 0.02, 0, Math.PI), sinkFill: ringGeo(RI, 0, SINK.sand - SINK.bot - 0.02, 0, Math.PI), curb: ringGeo(R0 + 0.02, RI - 0.07, 0.2, 0, Math.PI),
    inner: ringGeo(RI, 0, 0.02, 0, Math.PI), puddle: ringGeo(0.3, 0, 0.01, 0.3, Math.PI - 0.2),
  }), []);
  const stakes = useMemo(() => { const out: P3[] = []; for (let x = -30; x < 120; x += 0.55) out.push([x + Math.sin(x * 7.1) * 0.08, groundH(x, -11.3), -11.3 + Math.sin(x * 3.3) * 0.07]); return out; }, []);
  const stakeMesh = useMemo(() => {
    const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.06, 1.3, 7), M.pole, stakes.length), o = new THREE.Object3D();
    stakes.forEach((p, i) => { o.position.set(p[0], p[1] + 0.45, p[2]); o.rotation.set(Math.sin(i * 1.7) * 0.08, 0, Math.sin(i * 2.3) * 0.1); o.scale.set(1, 0.8 + 0.4 * Math.abs(Math.sin(i * 5.1)), 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = true; return im;
  }, [stakes, M.pole]);
  // sheer legs over the sinking well; the basket rises and falls on its rope
  const apex: P3 = [0.05, SINK.top + 1.95, -0.35];
  const hang = SINK.top - 0.55 + 0.35 * Math.sin(t * 0.9);
  const HAUL: P3 = [2.35, F, -1.05], haulRy = Math.atan2(apex[0] - HAUL[0], apex[2] - HAUL[2]);
  const hand: P3 = [HAUL[0] + Math.sin(haulRy) * 0.45, F + 1.05, HAUL[2] + Math.cos(haulRy) * 0.45];
  const c1 = walkerAt("carry", [3.4, groundH(3.4, -5.0), -5.0], Math.PI / 2 + 0.15, t, 3, 0.6);
  const c2 = walkerAt("walk", [7.5, groundH(7.5, -5.6), -5.6], -Math.PI / 2 + 0.1, t, 2, 0.2);
  const c3 = walkerAt("carry", [12, groundH(12, -10.6), -10.6], Math.PI / 2, t, 5, 0.37);
  return (
    <>
      <KalLight a={ka} at={cam} az={L.az ?? 2.6} span={18} minEl={0.32} sun={3.8} exposure={L.exposure ?? 0.82} />
      <Fill cam={cam} k={0.6} color="#C8D2E6" />
      <EdgeLine pts={EDGE_A} />
      <Plume p={[3, F - 0.6, -1.5]} t={t} n={60} rise={3} spread={7} size={1.6} life={9} wind={[0.8, 0, 0.2]} color="#EBCB9E" opacity={0.07} seed={11} />
      <Ground m={M.sand} />
      <mesh geometry={G.cut} material={M.sand} receiveShadow />
      {/* the wells: the nearest still sinking on its curb; the rest sunk 6 ft below the deep bed, tops level */}
      {XS.map((x, i) => {
        if (i === 0) return (
          <group key={i} position={[x, SINK.bot, 0]}>
            <mesh geometry={G.curb} material={M.timber} castShadow receiveShadow />
            <mesh geometry={G.ring} material={M.brick} position={[0, 0.2, 0]} castShadow receiveShadow />
            <mesh geometry={G.inner} material={M.inner} position={[0, SINK.sand - SINK.bot - 0.02, 0]} receiveShadow />
            <mesh geometry={G.sinkFill} material={M.inner} receiveShadow />
            <mesh material={M.wetfill} position={[0.32, SINK.sand - SINK.bot + 0.06, -0.32]} scale={[0.28, 0.14, 0.22]} castShadow receiveShadow><sphereGeometry args={[1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
            <mesh geometry={G.puddle} material={M.puddle} position={[-0.15, SINK.sand - SINK.bot + 0.005, 0]} />
          </group>
        );
        return (
          <group key={i} position={[x, F - DEPTH + 0.02, 0]}>
            <mesh geometry={G.curb} material={M.timber} castShadow receiveShadow />
            <mesh geometry={G.ring} material={M.brick} position={[0, 0.2, 0]} castShadow receiveShadow />
            <mesh geometry={G.fill} material={M.conc} receiveShadow />
          </group>
        );
      })}
      {/* the front wall's first courses on the finished wells (lime beds and joints) */}
      {WALL_COURSES.map((c, k) => (
        <group key={k}>
          <mesh material={M.mortar} position={[(c.from + PIT_END) / 2, c.y - COURSE + 0.012, c.z]} receiveShadow><boxGeometry args={[PIT_END - c.from, 0.025, c.w - 0.04]} /></mesh>
          <mesh material={M.mortar} position={[(c.from + PIT_END) / 2 + 0.02, c.y - COURSE / 2, c.z - 0.02]} receiveShadow><boxGeometry args={[PIT_END - c.from - 0.04, COURSE - 0.07, c.w - 0.06]} /></mesh>
          <Blocks courses={WALL_ONE[k]} x0={c.from} x1={PIT_END} m={M.stone} seed={20 + k} len={[0.35, 0.8]} gap={0.05} />
        </group>
      ))}
      {PUDDLES.map(([x, z, r], i) => <mesh key={i} material={M.puddle} position={[x, F + 0.012, z]} rotation={[-Math.PI / 2, 0, i * 1.3]} scale={[r, r * 0.55, 1]}><circleGeometry args={[1, 24]} /></mesh>)}
      {/* sheer legs, pulley, rope, basket */}
      <Pole a={[-1.15, F, -1.45]} b={apex} r={0.07} m={M.pole} />
      <Pole a={[1.25, F, -1.45]} b={apex} r={0.07} m={M.pole} />
      <Pole a={[-0.45, apex[1] - 0.05, apex[2]]} b={[0.55, apex[1] - 0.05, apex[2]]} r={0.06} m={M.pole} />
      <mesh material={M.timber} position={[apex[0], apex[1] - 0.25, apex[2]]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.13, 0.13, 0.08, 16]} /></mesh>
      <Pole a={[apex[0] + 0.12, apex[1] - 0.25, apex[2]]} b={[0.1, hang + 0.42, -0.2]} r={0.012} m={M.rope} seg={5} />
      <Pole a={[apex[0] - 0.12, apex[1] - 0.25, apex[2]]} b={hand} r={0.012} m={M.rope} seg={5} />
      <Basket p={[0.1, hang, -0.2]} m={M.basket} fill={M.wetfill} r={0.27} />
      <Basket p={[-0.3, SINK.sand, -0.35]} m={M.basket} fill={M.wetfill} r={0.25} rot={[0.1, 0.4, 0]} />
      {/* labourers: digging inside the well and on the floor, hauling the rope, carrying spoil, tipping it, dressing stone */}
      <Labourer action="dig" p={[0.05, SINK.sand, -0.22]} ry={-1.0} t={t} seed={1} />
      <Labourer action="dig" p={[-1.7, F, -0.8]} ry={1.9} t={t} seed={7} phase={0.45} tint={{ turban: "#B8873A" }} />
      <Labourer action="pull" p={HAUL} ry={haulRy} t={t} seed={8} prop={false} />
      <Labourer action="lift" p={[1.25, F, -1.3]} ry={-0.6} t={t} seed={9} phase={0.05} />
      <Labourer action="carry" p={c1.p} ry={c1.ry} t={t} seed={3} phase={0.6} />
      <Labourer action="walk" p={c2.p} ry={c2.ry} t={t} seed={2} phase={0.2} />
      <Labourer action="carry" p={c3.p} ry={c3.ry} t={t} seed={5} phase={0.37} />
      <Labourer action="throw" p={[-0.2, groundH(-0.2, -6.4), -6.4]} ry={-2.6} t={t} seed={4} phase={0.15} />
      <Labourer action="hammer" p={[9.2, groundH(9.2, -5.4), -5.4]} ry={0.4} t={t} seed={6} />
      <mesh material={M.stone} position={[9.2 + Math.sin(0.4) * 0.62, groundH(9.2, -5.4) + 0.25, -5.4 + Math.cos(0.4) * 0.62]} rotation={[0, 0.4, 0]} castShadow receiveShadow><boxGeometry args={[0.8, 0.5, 0.55]} /></mesh>
      <Labourer action="idle" p={[20, groundH(20, -10.7), -10.7]} ry={-1.2} t={t} seed={10} tint={{ turban: "#EADCC4" }} />
      {/* spoil heaps, bricks */}
      <Heap p={[-0.6, groundH(-0.6, -7.4), -7.4]} r={2.2} h={1.0} m={M.inner} seed={3} n={500} />
      <Heap p={[5.5, groundH(5.5, -7.2), -7.2]} r={1.6} h={0.75} m={M.inner} seed={5} n={350} />
      <BrickStack p={[3.25, F, -1.25]} m={M.brick} nx={3} nz={2} ny={7} ry={0.1} />
      <BrickStack p={[2.6, groundH(2.6, -6.8), -6.8]} m={M.brick} nx={6} nz={4} ny={10} ry={0.3} seed={7} />
      <BrickStack p={[-2.8, groundH(-2.8, -6.6), -6.6]} m={M.brick} nx={5} nz={4} ny={9} ry={-0.2} seed={9} />
      {/* the bund's stakes, the river beyond */}
      <primitive object={stakeMesh} />
      <Model name="dowleswaram/models/country_boat" force L={9} p={[44, -0.5, -34]} ry={0.35} />
      <Model name="dowleswaram/models/country_boat" force L={8} p={[85, -0.5, -55]} ry={-0.2} />
      <RealWater a={ka} y={-0.4} z0={-700} z1={-16.5} x0={-400} x1={800} t={t} sun={sun} color="#3A5248" distortion={2} size={0.6} speed={0.8} />
    </>
  );
};
