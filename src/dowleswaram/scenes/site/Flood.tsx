// Floods (1848-50: "floods breached it again and again") and the stone added after each: a stretch of the anicut to
// the 1852 section (19 ft crest, 28 ft ogee slope to the toe, foundations in the sand), finished on the left, its
// unfinished end stepping down in courses of rubble toward the bank.
//  - FloodScene: a brown monsoon flood. A thin sheet runs over the finished crest; through the low unfinished end the
//    river pours deep and fast, tearing dressed blocks off the steps and rolling rough stone down; debris, spray;
//    workers watch from the bank.
//  - TalusScene: after the flood, the river low again. Rough stone is dumped below the apron from head baskets and a
//    country boat, the talus running far downstream (about 5 lakh tons of rough stone over 20 years).
// Levels, step heights, extents and the crowd are illustrative.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../steel/kit";
import { Model } from "../../../steel/models";
import { Sparks } from "../../../steel/fx";
import { Plume } from "../../../steel/life";
import { KalLight } from "../../../kaleshwaram/env";
import { FT, SceneProps, extrudeX, triMat } from "../../kit";
import { Action } from "./people";
import { Palmyras } from "../hero/palms";
import { Blocks, Pole, Rocks, pilePts, rockGeo, rockGeoSmooth, stackBlocks, triFrom } from "../works/common";
import { FoamSheet, Torrent } from "./water";
import { CLOTH, Men, ManP, P3, ShapeWater, TURB, Terrain, ss, useSiteMats } from "./common";

// ---------- the section (z downstream from the upstream face, y up; bed at 0, foundations below) ----------
export const CREST_Y = 12 * FT, CREST_W = 19 * FT, SLOPE_L = 28 * FT, TOE_Y = 0.55, TOE_Z = CREST_W + SLOPE_L, FOOT = -1.6;
const ogee = (s: number) => { const k = s * s * (3 - 2 * s) * 0.55 + s * 0.45; return CREST_Y - (CREST_Y - TOE_Y) * k; };
export const topY = (z: number) => (z < 0 ? FOOT : z <= CREST_W ? CREST_Y : z <= TOE_Z ? ogee((z - CREST_W) / SLOPE_L) : TOE_Y);
function sectionPts(): [number, number][] {
  const p: [number, number][] = [[0, FOOT], [0, CREST_Y], [CREST_W, CREST_Y]];
  for (let i = 1; i <= 24; i++) { const s = i / 24; p.push([CREST_W + SLOPE_L * s, ogee(s)]); }
  p.push([TOE_Z, FOOT]); return p;
}
// the section cut off at height yc (an unfinished course)
function sectionShape(yc = 99) {
  const src = sectionPts(), out: [number, number][] = [];
  for (let i = 0; i < src.length; i++) {
    const a = src[i], b = src[(i + 1) % src.length], ina = a[1] <= yc, inb = b[1] <= yc;
    if (ina) out.push(a);
    if (ina !== inb) { const k = (yc - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * k, yc]); }
  }
  const s = new THREE.Shape(); s.moveTo(out[0][0], out[0][1]); out.slice(1).forEach(([z, y]) => s.lineTo(z, y)); s.closePath(); return s;
}
export const STEPS: [number, number, number][] = [[4, 7, 3.25], [7, 10, 2.55], [10, 13, 1.8], [13, 17, 1.05]];   // [x0, x1, top] of the unfinished end
export const BANK_X = 19.5;
const Wall: React.FC<{ x0: number; x1: number; stone: THREE.Material; rubble: THREE.Material; steps?: boolean }> = ({ x0, x1, stone, rubble, steps = true }) => {
  const full = useMemo(() => extrudeX(sectionShape(), x0, x1), [x0, x1]);
  const st = useMemo(() => STEPS.map(([a, b, y]) => extrudeX(sectionShape(y), a, b)), []);
  return <>
    <mesh geometry={full} material={stone} castShadow receiveShadow />
    {steps ? st.map((g, i) => <mesh key={i} geometry={g} material={rubble} castShadow receiveShadow />) : null}
  </>;
};
const bankH = (x: number, z: number) => 5.4 + 0.15 * Math.sin(z * 0.2) * ss(BANK_X + 2, BANK_X + 6, x) - 7.5 * (1 - ss(BANK_X - 0.5, BANK_X + 3.2, x + 0.25 * Math.sin(z * 0.5)));

// things carried along in the flow: each runs a lap of `len` metres downstream every `per` s
type Drift = { x: number; z0: number; len: number; per: number; ph: number; y: (z: number) => number; s: number; kind: number };
const Tumble: React.FC<{ items: Drift[]; t: number; m: THREE.Material; geo: THREE.BufferGeometry; box?: boolean }> = ({ items, t, m, geo, box }) => {
  const im = useMemo(() => { const r = new THREE.InstancedMesh(geo, m, items.length); r.castShadow = true; r.frustumCulled = false; return r; }, [items.length, m, geo]);
  const o = new THREE.Object3D();
  items.forEach((d, i) => {
    const u = ((t + d.ph) / d.per) % 1, z = d.z0 + u * d.len, sp = (t + d.ph) * (box ? 1.6 : 3.2) / d.s;
    o.position.set(d.x + 0.4 * Math.sin(u * 7 + i), d.y(z) + 0.15 * Math.abs(Math.sin(u * 19 + i)), z);
    o.rotation.set(sp + i, 0.4 * Math.sin(sp * 0.7 + i), 0.3 * sp + i * 0.7);
    if (box) o.scale.set(d.s * 1.4, d.s * 0.7, d.s); else o.scale.set(d.s, d.s * 0.8, d.s * 1.1);
    o.updateMatrix(); im.setMatrixAt(i, o.matrix);
  });
  im.instanceMatrix.needsUpdate = true;
  return <primitive object={im} />;
};
const boxGeo = new THREE.BoxGeometry(1, 1, 1, 2, 2, 2);

// ---------- the flood ----------
const POND = CREST_Y + 0.28, TAIL = 1.45;
export const FloodScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t, L }) => {
  const m = useSiteMats(sa, dt);
  const close = L.id === "flood-stones";
  const notchY = (z: number) => z < -1 ? POND - 0.1 * ss(-8, -1, z) : z < CREST_W ? 2.85 - 0.25 * (z / CREST_W) : z < TOE_Z ? 2.6 - 1.0 * ss(CREST_W, TOE_Z, z) : TAIL + 0.15 * Math.exp(-(z - TOE_Z) / 4);
  const blocks = useMemo(() => [...stackBlocks([5.4, 3.25, 2.4], 2, 2, 1, 0.9, 0.5, 0.6, 3, 0.25), ...stackBlocks([1.5, CREST_Y, 3.0], 1, 3, 1, 0.9, 0.5, 0.6, 4, 0.05)], []);
  const tumbling = useMemo(() => {
    const R = rnd(4), b: Drift[] = [], r: Drift[] = [];
    for (let i = 0; i < 9; i++) b.push({ x: 8 + R() * 9, z0: 1 + R() * 3, len: 22, per: 3 + R() * 2, ph: R() * 5, y: (z) => notchY(z) - 0.35, s: 0.45 + R() * 0.25, kind: 0 });
    for (let i = 0; i < 46; i++) r.push({ x: 6 + R() * 12, z0: 2 + R() * 6, len: 26, per: 2.2 + R() * 2, ph: R() * 5, y: ((dy) => (z: number) => notchY(z) - 0.2 - dy)(R() * 0.1), s: 0.18 + R() * 0.28, kind: 1 });
    return { b, r };
  }, []);
  const debris = useMemo(() => { const R = rnd(8); return Array.from({ length: 10 }, () => ({ x: -30 + R() * 48, z0: -40 + R() * 10, per: 14 + R() * 8, ph: R() * 20, L: 2 + R() * 4, ry: R() * 3 })); }, []);
  const people = useMemo(() => {
    const R = rnd(31), out: ManP[] = [];
    const spots: [number, number, number, Action][] = [[22.3, 2.2, -1.75, "idle"], [23.6, 3.4, -1.4, "idle"], [21.9, 4.6, -1.95, "idle"], [24.8, 4.9, -1.6, "idle"], [23.1, 1.2, -2.1, "idle"], [26.2, 2.6, -1.3, "walk"], [25.6, 6.4, -1.7, "idle"], [27.5, 4.0, -1.2, "idle"]];
    spots.forEach(([x, z, ry, a], i) => out.push({ a, at: [x, bankH(x, z), z], ry, seed: 40 + i, phase: R(), tint: { dhoti: CLOTH[i % 5], turban: TURB[(i + 1) % TURB.length] } }));
    return out;
  }, []);
  const apron = useMemo(() => { const R = rnd(9), out: number[][] = []; for (let i = 0; i < 1600; i++) { const x = -60 + R() * 78, z = TOE_Z + R() * 18; out.push([x, TOE_Y - 0.3 + R() * 0.5 * (1 - (z - TOE_Z) / 18), z, 0.3 + R() * 0.35]); } return out; }, []);
  const bankRocks = useMemo(() => { const R = rnd(12), out: number[][] = []; for (let i = 0; i < 500; i++) { const z = -30 + R() * 70, x = BANK_X - 0.6 + R() * 3.4; out.push([x, bankH(x, z) - 0.1, z, 0.25 + R() * 0.35]); } return out; }, []);
  const palms = useMemo(() => { const R = rnd(4), out: [number, number, number, number][] = []; for (let i = 0; i < 30; i++) out.push([32 + R() * 70, 5.3, -60 + R() * 140, 11 + R() * 6]); for (let i = 0; i < 40; i++) out.push([-500 - R() * 300, 3, -300 + R() * 600, 12 + R() * 6]); return out; }, []);
  const brown = "#6E5234", brown2 = "#76593A", foamC = "#DCCFB8";
  // the flood surface: a thin sheet over the finished crest and slope, the deep torrent through the unfinished end
  // (x > 4), a hydraulic jump where the slope water meets the high tail
  const jumpZ = CREST_W + SLOPE_L * 0.72;
  const sheetY = (z: number) => z < 0 ? POND - 0.06 * ss(-10, 0, z) : z <= CREST_W ? CREST_Y + 0.26 - 0.06 * (z / CREST_W) : Math.max(topY(z) + 0.2, TAIL + 0.25 * Math.exp(-Math.pow((z - jumpZ - 1) / 2.5, 2)));
  const nk = (x: number) => ss(3.6, 6.5, x);
  const prof = (x: number, z: number) => sheetY(z) * (1 - nk(x)) + notchY(z) * nk(x);
  const amp = (x: number, z: number) => { const n = nk(x), s0 = z < -2 ? 0.06 : z < CREST_W ? 0.05 : 0.07 + 0.3 * Math.exp(-Math.pow((z - jumpZ - 0.5) / 3, 2)) + 0.12 * ss(jumpZ, jumpZ + 4, z) * Math.exp(-(z - jumpZ - 4) / 14); return 0.75 * (s0 * (1 - n) + n * (z < -3 ? 0.12 : 0.3 * (1 - 0.5 * ss(TOE_Z + 4, 38, z)))); };
  const foam = (x: number, z: number) => { const n = nk(x), s0 = z < -1 ? 0.0 : z < CREST_W - 0.6 ? 0.12 : z < jumpZ - 1 ? 0.45 : 0.95 * Math.exp(-Math.max(0, z - jumpZ - 2) / 9) + 0.15; const e = Math.exp(-Math.pow((x - 5) / 1.2, 2)) * ss(-2, 1, z); return Math.min(1, s0 * (1 - n) + n * (z < -3 ? 0.15 : 0.95 * Math.exp(-Math.max(0, z - TOE_Z - 4) / 12) + 0.2) + e); };
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, 6, 2, 8]} az={close ? 1.07 : -0.24} span={40} sun={2.4} exposure={0.82} minEl={0.4} env={0.75} sky={0.7} />
      {/* the anicut: finished stretch to the left, the unfinished end stepping down to the bank */}
      <Wall x0={-160} x1={4} stone={m.stoneWet} rubble={m.rubble} />
      <Blocks b={blocks} m={m.stoneWet} />
      <Rocks pts={apron} m={m.roughWet} seed={7} geo={rockGeoSmooth(3, 2)} />
      {/* the bank the men watch from: sand over a stone-pitched face */}
      <Terrain h={bankH} x0={BANK_X - 3} x1={120} z0={-80} z1={80} dx={0.4} m={m.sand} col={() => [0.82, 0.78, 0.72]} />
      <Rocks pts={bankRocks} m={m.roughDark} seed={9} />
      {/* the flood: the river held high upstream, a thin fast sheet over the finished crest, the torrent through the
          unfinished end, the tail churning below */}
      <ShapeWater a={ka} y={POND} outline={[[-900, -900], [BANK_X + 1, -900], [BANK_X + 1, -9.4], [-900, -9.4]]} t={t} color={brown} distortion={3} size={1.6} speed={3} rough={0.75} env={0.12} />
      <ShapeWater a={ka} y={TAIL} outline={[[-900, 39.4], [BANK_X + 1, 39.4], [BANK_X + 1, 900], [-900, 900]]} t={t} color={brown2} distortion={3} size={1.4} speed={3} rough={0.75} env={0.12} />
      <Torrent normals={ka.normals} x0={-62} x1={BANK_X + 0.5} z0={-10} z1={40} nx={close ? 260 : 180} nz={close ? 300 : 220} prof={prof} amp={close ? (x: number, z: number) => amp(x, z) * 0.45 : amp} foam={foam} t={t} speed={3.2} scale={close ? 0.28 : 0.45} color={brown} foamColor={foamC} seed={1} rough={0.32} env={0.3} shade={0.8} foamK={close ? 0.38 : 0.7} />
      <Torrent normals={ka.normals} x0={-260} x1={-61.5} z0={-10} z1={40} nx={100} nz={120} prof={prof} amp={amp} foam={foam} t={t} speed={3.2} scale={0.5} color={brown} foamColor={foamC} seed={2} rough={0.4} env={0.28} shade={0.6} foamK={0.7} />
      <Torrent normals={ka.normals} x0={-900} x1={-259.5} z0={-10} z1={40} nx={80} nz={60} prof={prof} amp={amp} foam={foam} t={t} speed={3.2} scale={0.5} color={brown} foamColor={foamC} seed={3} rough={0.4} env={0.28} shade={0.6} foamK={0.7} />
      {/* spray where the torrent hits the steps and the tail */}
      {[[9.5, 3.4, 2], [12, 2.7, 6], [15, 2.4, 10], [11, 1.9, TOE_Z + 1], [5.5, 3.6, 3.5], [16.5, 1.8, TOE_Z + 2]].map((q, i) => <Sparks key={i} p={q as P3} dir={[0.1, 1, 0.8]} t={t + i * 0.41} n={close ? 260 : 160} speed={2.8} spread={1.1} life={0.9} size={close ? 0.03 : 0.05} seed={i + 5} color="#EDE3D2" />)}
      <Plume p={[11, 2.2, 12]} t={t} n={40} rise={2.5} spread={8} size={3} life={4} wind={[0, 0.4, 2.5]} color="#E2D8C8" opacity={0.12} seed={3} />
      {/* blocks torn off the steps, rough stone rolling down through the torrent */}
      <Tumble items={tumbling.b} t={t} m={m.stoneWet} geo={boxGeo} box />
      <Tumble items={tumbling.r} t={t} m={m.roughWet} geo={rockGeo(4, 1)} />
      {/* debris: logs and branches riding the flood */}
      {debris.map((d, i) => { const u = ((t + d.ph) / d.per) % 1, z = d.z0 + u * 90, y = z < 0 ? POND : z < TOE_Z ? topY(z) + 0.2 : TAIL; return <Pole key={i} a={[d.x, y + 0.05, z]} b={[d.x + Math.cos(d.ry) * d.L, y + 0.05, z + Math.sin(d.ry) * d.L]} r={0.12} m={m.bark} />; })}
      <Men list={people} t={t} w={m.w} />
      <Palmyras at={palms} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} material={m.bed}><planeGeometry args={[4000, 4000]} /></mesh>
    </>
  );
};

// ---------- after the flood: more stone ----------
const T_TAIL = 0.35, T_POND = CREST_Y - 0.35;
const talusTop = (x: number, z: number) => { const u = (z - TOE_Z) / 55; return u < 0 ? TOE_Y : Math.max(-0.4, 1.0 * Math.pow(1 - Math.min(1, u), 1.2) + 0.25 * Math.sin(x * 0.21 + z * 0.13) * (1 - u) - 0.3 * u); };
export const TalusScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const m = useSiteMats(sa, dt);
  const talus = useMemo(() => {
    const R = rnd(21), near: number[][] = [], far: number[][] = [];
    for (let i = 0; i < 9000; i++) {
      const x = -40 + R() * 59, z = TOE_Z - 0.3 + Math.pow(R(), 1.1) * 40, s = 0.2 + R() * R() * 0.45, y = talusTop(x, z) - s * 0.35 + R() * 0.12;
      if (y < T_TAIL - 0.45) continue;
      near.push([x, y, z, s]);
    }
    for (let i = 0; i < 9000; i++) {
      const x = -260 + R() * 220, z = TOE_Z - 0.3 + Math.pow(R(), 1.1) * 50, s = 0.25 + R() * R() * 0.5, y = talusTop(x, z) - s * 0.35 + R() * 0.12;
      if (y < T_TAIL - 0.45) continue;
      far.push([x, y, z, s]);
    }
    return { near, far };
  }, []);
  const fresh = useMemo(() => [...pilePts([4.5, talusTop(4.5, 27), 27], 2.2, 0.8, 200, 3, 0.18, 0.36), ...pilePts([-8, talusTop(-8, 27.5), 27.5], 2.0, 0.7, 170, 4, 0.18, 0.34), ...pilePts([-20, talusTop(-20, 28), 28], 2.4, 0.8, 190, 5, 0.18, 0.36)], []);
  const boatLoad = useMemo(() => pilePts([0, 0, 0], 1.4, 0.6, 110, 9, 0.14, 0.28, 0.4), []);
  const people = useMemo(() => {
    const R = rnd(41), out: ManP[] = [];
    const tint = () => ({ dhoti: CLOTH[Math.floor(R() * 5)], turban: TURB[Math.floor(R() * TURB.length)] });
    const add = (a: Action, x: number, y: number, z: number, ry: number) => out.push({ a, at: [x, y, z], ry, seed: out.length + 60, phase: R(), tint: tint() });
    // carriers along the crest bringing stone, and back
    for (let i = 0; i < 12; i++) add(i % 3 === 2 ? "walk" : "carry", -26 + i * 3.3 + R(), CREST_Y, i % 3 === 2 ? 4.1 : 1.8, i % 3 === 2 ? -Math.PI / 2 : Math.PI / 2);
    // on the slope and the talus: throwing stone down, lifting baskets, carrying out along the talus
    for (const [x, z, a] of [[5.5, 22.5, "throw"], [3, 24.8, "throw"], [8.2, 25.6, "lift"], [-1.5, 23.5, "throw"], [-5, 26, "lift"], [-9, 24.2, "throw"], [-14, 25.5, "throw"], [-19, 23, "lift"], [-24, 26, "throw"]] as [number, number, Action][]) add(a, x, talusTop(x, z) + 0.12, z, (R() - 0.5) * 0.6);
    for (const [x, z, a] of [[7, 18.4, "carry"], [1.5, 19.2, "carry"], [4, 17.2, "walk"], [-3.5, 18.6, "carry"], [-8, 17.6, "walk"], [-11, 19.5, "carry"]] as [number, number, Action][]) add(a, x, talusTop(x, z) + 0.12, z, a === "walk" ? Math.PI + 0.2 : 0.15);
    for (let i = 0; i < 8; i++) { const x = -20 + i * 4.5, z = TOE_Z - 1.5; add(i % 2 ? "throw" : "lift", x, topY(z), z, 0); }
    return out;
  }, []);
  const flying = useMemo(() => {
    const R = rnd(3), out: { from: P3; to: P3; per: number; ph: number }[] = [];
    for (const [x, z] of [[5.5, 22.5], [3, 24.8], [-1.5, 23.5], [-9, 24.2], [-14, 25.5], [-24, 26]]) out.push({ from: [x, talusTop(x, z) + 1.6, z + 0.6], to: [x + (R() - 0.5), talusTop(x, z + 4), z + 4.5], per: 2.6, ph: R() * 2 });
    out.push({ from: [-13.2, 1.8, 41.4], to: [-13.5, 0.4, 38.2], per: 1.5, ph: 0.3 }, { from: [-10.6, 1.8, 41.4], to: [-10.2, 0.4, 38.0], per: 1.7, ph: 1.0 });
    return out;
  }, []);
  const crew = useMemo<ManP[]>(() => ([[-3, 0.6, "lift"], [-1.2, -0.7, "throw"], [1.4, -0.7, "throw"], [3.2, 0.6, "idle"]] as [number, number, Action][]).map(([x, z, a], k) => ({ a, at: [x, 0.78, z], ry: Math.PI + (k % 2 ? 0.2 : -0.3), seed: 90 + k, phase: k * 0.3 })), []);
  const ROCK = useMemo(() => [rockGeoSmooth(1, 2), rockGeoSmooth(5, 2), rockGeo(2, 1)], []);
  const palms = useMemo(() => { const R = rnd(4), out: [number, number, number, number][] = []; for (let i = 0; i < 40; i++) out.push([30 + R() * 80, 4.5, -60 + R() * 160, 11 + R() * 6]); for (let i = 0; i < 40; i++) out.push([-500 - R() * 300, 2.5, -300 + R() * 600, 12 + R() * 6]); return out; }, []);
  const stoneGeo = ROCK[2];
  const tm = useMemo(() => { const rs = [sa.rock.map, sa.rock.normalMap, sa.rock.roughnessMap]; return { base: triMat(dt, "rubble", 1.4, "#8E877C", 1.2, { vertexColors: true }), stone: triFrom(rs, "rock", 0.9, "#9E978C", 1.2), fresh: triFrom(rs, "rock", 0.9, "#B4AA9C", 1.2) }; }, [sa, dt]);
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, -2, 1, 26]} az={-0.5} span={45} sun={3.8} exposure={0.8} minEl={0.36} env={0.6} />
      <Wall x0={-200} x1={BANK_X + 4} stone={m.stone} rubble={m.rubble} steps={false} />
      <Terrain h={(x, z) => bankH(x - 4, z) - 0.9} x0={BANK_X + 1} x1={140} z0={-80} z1={120} dx={0.5} m={m.sand} col={() => [0.95, 0.92, 0.86]} />
      <ShapeWater a={ka} y={T_POND} outline={[[-900, -900], [BANK_X + 5, -900], [BANK_X + 5, -0.1], [-900, -0.1]]} t={t} color="#58583F" distortion={1.2} size={1} speed={0.6} />
      <ShapeWater a={ka} y={T_TAIL} outline={[[-900, TOE_Z], [BANK_X + 5, TOE_Z], [BANK_X + 5, 900], [-900, 900]]} t={t} color="#666850" distortion={1.4} size={1.2} speed={0.9} env={0.35} rough={0.42} />
      {/* the talus: a bank of rough stone below the toe, its loose top stones, the fresh heaps just dumped */}
      <Terrain h={(x, z) => (z < TOE_Z - 0.4 ? -2 : talusTop(x, z) - 0.12)} x0={-60} x1={BANK_X + 3} z0={TOE_Z - 0.6} z1={78} dx={0.4} m={tm.base} />
      <Terrain h={(x, z) => (z < TOE_Z - 0.4 ? -2 : talusTop(x, z) - 0.12)} x0={-400} x1={-59.6} z0={TOE_Z - 0.6} z1={78} dx={1.5} m={tm.base} />
      <Rocks pts={talus.near} m={tm.stone} seed={5} geo={ROCK[2]} />
      <Rocks pts={talus.far} m={tm.stone} seed={6} geo={ROCK[2]} />
      <Rocks pts={fresh} m={tm.fresh} seed={7} geo={ROCK[1]} />
      {[[2, T_TAIL + 0.03, 50, 40, 20, 1], [-30, T_TAIL + 0.03, 60, 60, 24, 2]].map(([x, y, z, w, d, k]) => <FoamSheet key={k} p={[x, y, z]} w={w} d={d} t={t} speed={1.2} opacity={0.3} seed={k} />)}
      <Men list={people} t={t} w={m.w} />
      {flying.map((w, i) => { const K = 3; return Array.from({ length: K }, (_, k) => { const u = ((t + w.ph + k * 0.13) % w.per) / 0.8; if (u > 1) return null; const p: P3 = [w.from[0] + (w.to[0] - w.from[0]) * u, w.from[1] + (w.to[1] - w.from[1]) * u + 1.2 * u * (1 - u), w.from[2] + (w.to[2] - w.from[2]) * u]; return <mesh key={`${i}-${k}`} geometry={stoneGeo} material={m.rough} position={p} rotation={[t * 3 + k, t * 2 + i, 0]} scale={[0.16, 0.13, 0.18]} castShadow />; }); })}
      {/* a country boat laden with rough stone, its crew heaving it over the side onto the talus */}
      <group position={[-12, T_TAIL - 0.55, 42.2]} rotation={[0, 0.06, 0]}>
        <Model name="dowleswaram/models/country_boat" force L={11} />
        <group position={[0.5, 0.75, 0]}><Rocks pts={boatLoad} m={m.rough} seed={50} geo={ROCK[1]} /></group>
        <Men list={crew} t={t} w={m.w} />
        <Pole a={[-4.8, 0.6, 0.8]} b={[-6.2, 6, 1.6]} r={0.045} m={m.planks} />
      </group>
      <Plume p={[4, 0.8, 24]} t={t} n={40} rise={2} spread={14} size={3} life={6} wind={[1, 0.2, 1]} color="#E6D6BC" opacity={0.1} seed={12} />
      <Palmyras at={palms} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} material={m.bed}><planeGeometry args={[4000, 4000]} /></mesh>
    </>
  );
};
