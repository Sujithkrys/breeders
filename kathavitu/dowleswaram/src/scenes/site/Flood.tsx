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
import { rnd } from "../../../../steel/src/kit";
import { Sparks } from "../../../../steel/src/fx";
import { Plume } from "../../../../steel/src/life";
import { KalLight } from "../../../../kaleshwaram/src/env";
import { FT, SceneProps, extrudeX, triMat } from "../../kit";
import { Action } from "./people";
import { Palmyras } from "../hero/palms";
import { Blocks, Pole, Rocks, pilePts, rockGeo, rockGeoSmooth, stackBlocks, triFrom } from "../works/common";
import { Torrent } from "./water";
import { CLOTH, Lanka, Men, ManP, masonryMat, P3, ShapeWater, TURB, Terrain, ss, useSiteMats } from "./common";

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
export const STEPS: [number, number, number][] = [[4, 7, 3.45], [7, 10, 2.95], [10, 13, 2.35], [13, 17, 1.6]];   // [x0, x1, top] of the unfinished end
export const BANK_X = 19.5;
// wet darkening by height (below `wl` the stone has had water over it); 1 = dry
function wetColours(g: THREE.BufferGeometry, wl: number) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = 0.5 + 0.5 * ss(wl - 0.3, wl + 0.35, p.getY(i)); c.set([k, k * 0.97, k * 0.93], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g;
}
// the extrusions carry two material groups: 0 = the end caps (the broken ends: rubble in lime), 1 = the coursed faces
const Wall: React.FC<{ x0: number; x1: number; stone: THREE.Material; rubble: THREE.Material; steps?: boolean; wl?: number }> = ({ x0, x1, stone, rubble, steps = true, wl = -9 }) => {
  const full = useMemo(() => wetColours(extrudeX(sectionShape(), x0, x1), wl), [x0, x1, wl]);
  const st = useMemo(() => STEPS.map(([a, b, y]) => wetColours(extrudeX(sectionShape(y), a, b), wl)), [wl]);
  return <>
    <mesh geometry={full} material={[rubble, stone]} castShadow receiveShadow />
    {steps ? st.map((g, i) => <mesh key={i} geometry={g} material={[rubble, stone]} castShadow receiveShadow />) : null}
  </>;
};
// the bank: dry on top, dark and wet below the flood line
const bankCol = (x: number, z: number, y: number) => { const k = 0.9 - 0.4 * (1 - ss(4.0, 4.6, y)); return [k, k * 0.95, k * 0.88]; };
const bankH = (x: number, z: number) => 7.0 + 0.15 * Math.sin(z * 0.2) * ss(BANK_X + 3, BANK_X + 7, x) - 9.1 * (1 - ss(BANK_X - 0.5, BANK_X + 4.0, x + 0.25 * Math.sin(z * 0.5)));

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
  const notchY = (z: number) => z < 0.5 ? POND - (POND - 2.35) * ss(-5, 0.5, z) : z < CREST_W ? 2.35 - 0.2 * (z / CREST_W) : z < TOE_Z ? 2.15 - 0.6 * ss(CREST_W, TOE_Z, z) : TAIL + 0.1 * Math.exp(-(z - TOE_Z) / 4);
  // the course being laid on each step when the flood came: dressed blocks along the step tops, some knocked askew
  const blocks = useMemo(() => {
    const R = rnd(13), out: number[][] = [];
    STEPS.slice(0, 2).forEach(([a, b, y], si) => { for (let x = a + 0.55; x < b - 0.4; x += 0.98) for (const z of [0.6]) { if (R() < 0.55) continue; const sk = R() < 0.3 ? (R() - 0.5) * 0.8 : (R() - 0.5) * 0.06; out.push([x + (R() - 0.5) * 0.1, y, z + (R() - 0.5) * 0.15 + (sk !== 0 && Math.abs(sk) > 0.1 ? R() * 1.2 : 0), 0.9, 0.48, 0.62, sk]); } void si; });
    return [...out, ...stackBlocks([1.5, CREST_Y, 3.0], 1, 3, 1, 0.9, 0.5, 0.6, 4, 0.05)];
  }, []);
  // blocks going over the step edges: each tips about its downhill edge, falls, and the next one follows
  const topple = useMemo(() => [[7, 2.2, 0.0], [10, 1.6, 0.9], [13, 3.0, 1.7], [7, 4.2, 2.4], [10, 3.6, 0.4]].map(([xe, z, ph]) => ({ xe, z, ph, y: STEPS.find((s) => s[1] === xe)![2] })), []);
  const tumbling = useMemo(() => {
    const R = rnd(4), b: Drift[] = [], r: Drift[] = [];
    for (let i = 0; i < 9; i++) b.push({ x: 10.5 + R() * 6.5, z0: 8.5 + R() * 3, len: 20, per: 3 + R() * 2, ph: R() * 5, y: (z) => notchY(z) - 0.35, s: 0.45 + R() * 0.25, kind: 0 });
    for (let i = 0; i < 46; i++) r.push({ x: 10 + R() * 8, z0: 8 + R() * 5, len: 24, per: 2.2 + R() * 2, ph: R() * 5, y: ((dy) => (z: number) => notchY(z) - 0.2 - dy)(R() * 0.1), s: 0.18 + R() * 0.28, kind: 1 });
    return { b, r };
  }, []);
  const debris = useMemo(() => { const R = rnd(8); return Array.from({ length: 10 }, () => ({ x: -30 + R() * 48, z0: -40 + R() * 10, per: 14 + R() * 8, ph: R() * 20, L: 2 + R() * 4, ry: R() * 3 })); }, []);
  const people = useMemo(() => {
    const R = rnd(31), out: ManP[] = [];
    // watching, not working: standing, squatting on their heels, one walking up; two more further back
    const spots: [number, number, number, Action, number][] = [[27.2, 2.0, -1.75, "idle", 1.0], [28.4, 3.4, -1.2, "hammer", 0.98], [27.0, 4.5, -2.1, "idle", 0.94], [29.4, 4.8, -1.45, "idle", 1.04], [28.0, 0.9, -2.3, "idle", 0.97], [30.6, 2.2, -1.1, "walk", 1.0], [29.6, 1.4, -1.6, "hammer", 0.95], [31.8, 3.9, -1.7, "idle", 1.02], [32.3, 1.8, -1.9, "idle", 0.92]];
    spots.forEach(([x, z, ry, a, s], i) => out.push({ a, at: [x, bankH(x, z), z], ry, s, seed: 40 + i, phase: R(), prop: a === "hammer" ? false : undefined, tint: { dhoti: CLOTH[i % 5], turban: TURB[(i + 1) % TURB.length] } }));
    return out;
  }, []);
  const apron = useMemo(() => { const R = rnd(9), out: number[][] = []; for (let i = 0; i < 1600; i++) { const x = -60 + R() * 78, z = TOE_Z + R() * 18; out.push([x, TOE_Y - 0.3 + R() * 0.5 * (1 - (z - TOE_Z) / 18), z, 0.3 + R() * 0.35]); } return out; }, []);
  const bankRocks = useMemo(() => { const R = rnd(12), out: number[][] = []; for (let i = 0; i < 500; i++) { const z = -30 + R() * 70, x = BANK_X - 0.6 + R() * 3.4; out.push([x, bankH(x, z) - 0.1, z, 0.25 + R() * 0.35]); } return out; }, []);
  const palms = useMemo(() => { const R = rnd(4), out: [number, number, number, number][] = []; for (let i = 0; i < 30; i++) out.push([36 + R() * 70, 7.0, -60 + R() * 140, 15 + R() * 8]); return out; }, []);
  const mason = useMemo(() => ({ wall: masonryMat(dt, "cutStone", 1.5, "#E2C49C", true), block: masonryMat(dt, "cutStone", 1.5, "#E8CCA6"), end: masonryMat(dt, "rubble", 1.1, "#E6D6BE", true, 1.3) }), [dt]);
  const brown = "#7A5A3A", brown2 = "#7A5A3A", foamC = "#D8C8AC";
  // the flood surface: a thin sheet over the finished crest and slope, the deep torrent through the unfinished end
  // (x > 4), a hydraulic jump where the slope water meets the high tail
  const jumpZ = CREST_W + SLOPE_L * 0.72;
  const sheetY = (z: number) => z < 0 ? POND - 0.06 * ss(-10, 0, z) : z <= CREST_W ? CREST_Y + 0.26 - 0.06 * (z / CREST_W) : Math.max(topY(z) + 0.2, TAIL + 0.25 * Math.exp(-Math.pow((z - jumpZ - 1) / 2.5, 2)));
  const nk = (x: number) => ss(3.0, 4.3, x);
  const prof = (x: number, z: number) => sheetY(z) * (1 - nk(x)) + notchY(z) * nk(x);
  const amp = (x: number, z: number) => { const n = nk(x), s0 = z < -2 ? 0.06 : z < CREST_W ? 0.05 : 0.07 + 0.3 * Math.exp(-Math.pow((z - jumpZ - 0.5) / 3, 2)) + 0.12 * ss(jumpZ, jumpZ + 4, z) * Math.exp(-(z - jumpZ - 4) / 14); return 0.75 * (s0 * (1 - n) + n * (z < -3 ? 0.12 : 0.3 * (1 - 0.5 * ss(TOE_Z + 4, 38, z)))); };
  const foam = (x: number, z: number) => { const n = nk(x), s0 = z < -1 ? 0.0 : z < CREST_W - 0.6 ? 0.12 : z < jumpZ - 1 ? 0.45 : 0.95 * Math.exp(-Math.max(0, z - jumpZ - 2) / 9) + 0.15; const e = (Math.exp(-Math.pow((x - 4.6) / 1.0, 2)) + 0.8 * Math.exp(-Math.pow((x - 7.3) / 0.9, 2)) + 0.8 * Math.exp(-Math.pow((x - 10.3) / 0.9, 2)) + 0.6 * Math.exp(-Math.pow((x - 13.3) / 0.9, 2))) * ss(-2, 0.5, z) * (1 - 0.6 * ss(TOE_Z, TOE_Z + 8, z)); return Math.min(1, s0 * (1 - n) + n * (z < -3 ? 0.15 : 0.95 * Math.exp(-Math.max(0, z - TOE_Z - 4) / 12) + 0.2) + e); };
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, 6, 2, 8]} az={close ? -0.81 : -0.24} span={40} sun={2.4} exposure={0.82} minEl={0.85} env={0.8} sky={0.7} />
      {/* the anicut: finished stretch to the left, the unfinished end stepping down to the bank */}
      <Wall x0={-160} x1={4} stone={mason.wall} rubble={mason.end} wl={2.75} />
      <Blocks b={blocks} m={mason.block} />
      <Rocks pts={apron} m={m.roughWet} seed={7} geo={rockGeoSmooth(3, 2)} />
      {/* the bank the men watch from: sand over a stone-pitched face */}
      <Terrain h={bankH} x0={BANK_X - 3} x1={120} z0={-80} z1={80} dx={0.4} m={m.sand} col={bankCol} />
      <Rocks pts={bankRocks} m={m.roughDark} seed={9} />
      {/* the flood: the river held high upstream, a thin fast sheet over the finished crest, the torrent through the
          unfinished end, the tail churning below */}
      <ShapeWater a={ka} y={POND} outline={[[-900, -900], [BANK_X + 1, -900], [BANK_X + 1, -9.4], [-900, -9.4]]} t={t} color={brown} distortion={3} size={1.6} speed={3} rough={0.75} env={0.12} />
      <ShapeWater a={ka} y={TAIL} outline={[[-900, 39.4], [BANK_X + 1, 39.4], [BANK_X + 1, 900], [-900, 900]]} t={t} color={brown2} distortion={3} size={1.4} speed={3} rough={0.75} env={0.12} />
      <Torrent normals={ka.normals} x0={-62} x1={BANK_X + 0.5} z0={-10} z1={40} nx={close ? 260 : 180} nz={close ? 300 : 220} prof={prof} amp={close ? (x: number, z: number) => amp(x, z) * 0.7 : amp} foam={foam} t={t} speed={3.2} scale={close ? 0.36 : 0.45} color={brown} foamColor={foamC} seed={1} rough={0.55} env={0.12} shade={0.8} foamK={close ? 0.55 : 0.7} />
      <Torrent normals={ka.normals} x0={-260} x1={-61.5} z0={-10} z1={40} nx={100} nz={120} prof={prof} amp={amp} foam={foam} t={t} speed={3.2} scale={0.5} color={brown} foamColor={foamC} seed={2} rough={0.55} env={0.12} shade={0.6} foamK={0.7} />
      <Torrent normals={ka.normals} x0={-900} x1={-259.5} z0={-10} z1={40} nx={80} nz={60} prof={prof} amp={amp} foam={foam} t={t} speed={3.2} scale={0.5} color={brown} foamColor={foamC} seed={3} rough={0.55} env={0.12} shade={0.6} foamK={0.7} />
      {/* spray where the torrent hits the steps and the tail */}
      {[[7.2, 3.2, 1.5], [10.2, 2.8, 2.5], [13.2, 2.4, 3.5], [7.2, 3.0, 5], [10.2, 2.6, 7], [13.2, 2.2, 9], [11, 1.9, TOE_Z + 1], [4.6, 3.8, 1.2], [16.5, 1.8, TOE_Z + 2]].map((q, i) => <Sparks key={i} p={q as P3} dir={[0.1, 1, 0.8]} t={t + i * 0.41} n={close ? 260 : 160} speed={2.8} spread={1.1} life={0.9} size={close ? 0.03 : 0.05} seed={i + 5} color="#EDE3D2" />)}
      <Plume p={[11, 2.2, 12]} t={t} n={40} rise={2.5} spread={8} size={3} life={4} wind={[0, 0.4, 2.5]} color="#E2D8C8" opacity={0.12} seed={3} />
      {/* blocks torn off the steps, rough stone rolling down through the torrent */}
      <Tumble items={tumbling.b} t={t} m={m.stoneWet} geo={boxGeo} box />
      {topple.map((q, i) => { const u = ((t * 0.35 + q.ph) % 1), th = (Math.PI / 2) * ss(0, 0.8, u), drop = 1.2 * ss(0.7, 1, u); return (
        <group key={i} position={[q.xe, q.y - drop, q.z]} rotation={[0, 0, -th]}>
          <mesh position={[-0.45, 0.24, 0]} material={mason.block} castShadow><boxGeometry args={[0.9, 0.48, 0.62]} /></mesh>
        </group>); })}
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
const T_TAIL = 0.0, T_POND = CREST_Y - 0.35;   // dry season after 1852: the river low below the apron
const BOATS: [number, number][] = [[8, 46.5], [-20, 41.5]];
// a long, low, flat wooden cargo boat of the river (~25 t): pointed ends, low sides, the stone loaded on its deck
const BOAT = { L: 12, B: 2.9, D: 1.05, draft: 0.5 };
const StoneBoat: React.FC<{ m: THREE.Material }> = ({ m }) => {
  const geo = useMemo(() => {
    const { L, B } = BOAT, s = new THREE.Shape();
    s.moveTo(-L / 2, 0); s.quadraticCurveTo(-L / 2 + 1.2, B / 2, -L / 2 + 3, B / 2); s.lineTo(L / 2 - 3, B / 2); s.quadraticCurveTo(L / 2 - 1.2, B / 2, L / 2, 0);
    s.quadraticCurveTo(L / 2 - 1.2, -B / 2, L / 2 - 3, -B / 2); s.lineTo(-L / 2 + 3, -B / 2); s.quadraticCurveTo(-L / 2 + 1.2, -B / 2, -L / 2, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: BOAT.D, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2, curveSegments: 10 });
    g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g;
  }, []);
  const rim = useMemo(() => { const g = new THREE.TorusGeometry(1, 0.06, 6, 48); g.rotateX(Math.PI / 2); return g; }, []);
  return <>
    <mesh geometry={geo} material={m} castShadow receiveShadow />
    <mesh geometry={rim} material={m} position={[0, BOAT.D + 0.1, 0]} scale={[BOAT.L / 2 - 0.4, 1, BOAT.B / 2 - 0.1]} castShadow />
  </>;
};   // wooden country boats tipping rough stone over the apron's outer edge
// the loose-boulder apron below the toe, ~75 ft (23 m) long, its outer edge sinking into the scour holes
const APRON_LEN = 23;
const talusTop = (x: number, z: number) => { const u = (z - TOE_Z) / APRON_LEN; return u < 0 ? TOE_Y : u > 1.15 ? -0.9 : TOE_Y * Math.pow(Math.max(0, 1 - u), 0.8) + 0.25 - 0.62 * Math.min(1, u) + 0.18 * Math.sin(x * 0.21 + z * 0.33) * (1 - Math.min(1, u)) - 0.5 * ss(1, 1.15, u); };
export const TalusScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const m = useSiteMats(sa, dt);
  const talus = useMemo(() => {
    const R = rnd(21), near: number[][] = [], far: number[][] = [];
    for (let i = 0; i < 9000; i++) {
      const x = -45 + R() * 64, z = TOE_Z - 0.3 + Math.pow(R(), 1.05) * (APRON_LEN + 2), s = 0.28 + R() * R() * 0.5, y = talusTop(x, z) - s * 0.35 + R() * 0.12;
      if (y < T_TAIL - 0.45) continue;
      near.push([x, y, z, s]);
    }
    for (let i = 0; i < 9000; i++) {
      const x = -300 + R() * 256, z = TOE_Z - 0.3 + Math.pow(R(), 1.05) * (APRON_LEN + 2), s = 0.3 + R() * R() * 0.5, y = talusTop(x, z) - s * 0.35 + R() * 0.12;
      if (y < T_TAIL - 0.45) continue;
      far.push([x, y, z, s]);
    }
    return { near, far };
  }, []);
  const fresh = useMemo(() => [...pilePts([2, talusTop(2, 25), 25], 2.0, 0.7, 170, 3, 0.18, 0.36), ...pilePts([-7, talusTop(-7, 27), 27], 1.8, 0.6, 150, 4, 0.18, 0.34)], []);
  const boatLoad = useMemo(() => pilePts([0, 0, 0], 1.1, 0.55, 90, 9, 0.14, 0.26, 3.2), []);
  const people = useMemo(() => {
    const R = rnd(41), out: ManP[] = [];
    const tint = () => ({ dhoti: CLOTH[Math.floor(R() * 5)], turban: TURB[Math.floor(R() * TURB.length)] });
    const add = (a: Action, x: number, y: number, z: number, ry: number) => out.push({ a, at: [x, y, z], ry, seed: out.length + 60, phase: R(), tint: tint() });
    // a few men bring stone along the bare crest; an irregular gang on the apron tips and throws it down the outer edge
    for (const [x, z, a, ry] of [[-21, 1.9, "carry", Math.PI / 2], [-12.5, 2.3, "carry", Math.PI / 2 + 0.05], [-7, 4.0, "walk", -Math.PI / 2], [1.5, 1.7, "carry", Math.PI / 2 - 0.05], [9, 3.6, "walk", -Math.PI / 2 + 0.1]] as [number, number, Action, number][]) add(a, x, CREST_Y, z, ry);
    for (const [x, z, a, ry] of [[2.5, 23.2, "throw", 0.1], [-1.2, 26.5, "throw", -0.35], [5.4, 27.0, "lift", 0.6], [-6.8, 24.4, "idle", 2.4], [-9.5, 27.8, "throw", 0.25], [0.8, 19.8, "carry", 0.2], [-4, 18.6, "walk", Math.PI + 0.3]] as [number, number, Action, number][]) add(a, x, talusTop(x, z) + 0.15, z, ry);
    return out;
  }, []);
  const flying = useMemo(() => {
    const R = rnd(3), out: { from: P3; to: P3; per: number; ph: number }[] = [];
    for (const [x, z] of [[2.5, 23.2], [-1.2, 26.5], [-9.5, 27.8]]) out.push({ from: [x, talusTop(x, z) + 1.6, z + 0.6], to: [x + (R() - 0.5), talusTop(x, z + 4), z + 4.5], per: 2.6, ph: R() * 2 });
    for (const [bx, bz] of BOATS) out.push({ from: [bx - 1.2, 1.8, bz - 1.3], to: [bx - 1.5, -0.2, bz - 4.6], per: 1.5, ph: 0.3 }, { from: [bx + 1.4, 1.8, bz - 1.3], to: [bx + 1.8, -0.2, bz - 4.4], per: 1.7, ph: 1.0 });
    return out;
  }, []);
  const crew = useMemo<ManP[]>(() => ([[-2.8, 0.5, "lift"], [-1.2, -0.55, "throw"], [1.4, -0.55, "throw"], [4.4, 0.2, "idle"]] as [number, number, Action][]).map(([x, z, a], k) => ({ a, at: [x, BOAT.D, z], ry: Math.PI + (k % 2 ? 0.2 : -0.3), seed: 90 + k, phase: k * 0.3 })), []);
  const ROCK = useMemo(() => [rockGeoSmooth(1, 2), rockGeoSmooth(5, 2), rockGeo(2, 1)], []);
  const palms = useMemo(() => { const R = rnd(4), out: [number, number, number, number][] = []; for (let i = 0; i < 40; i++) out.push([32 + R() * 80, 6.1, -60 + R() * 160, 15 + R() * 8]); return out; }, []);
  const stoneGeo = ROCK[2];
  const tm = useMemo(() => { const rs = [sa.rock.map, sa.rock.normalMap, sa.rock.roughnessMap]; return { base: triMat(dt, "rubble", 1.4, "#8E877C", 1.2, { vertexColors: true }), stone: triFrom(rs, "rock", 0.9, "#9E978C", 1.2), fresh: triFrom(rs, "rock", 0.9, "#B4AA9C", 1.2), wall: masonryMat(dt, "cutStone", 0.8, "#DCC09A", false, 0.6), hull: triMat(dt, "planks", 1.0, "#7A5E44", 1.1) }; }, [sa, dt]);
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, -4, 1, 26]} az={1.06} span={48} sun={3.8} exposure={0.8} minEl={0.36} env={0.6} />
      <Wall x0={-200} x1={BANK_X + 4} stone={tm.wall} rubble={m.rubble} steps={false} />
      <Terrain h={(x, z) => bankH(x - 4, z) - 0.9} x0={BANK_X + 1} x1={140} z0={-80} z1={120} dx={0.5} m={m.sand} col={() => [0.95, 0.92, 0.86]} />
      <ShapeWater a={ka} y={T_POND} outline={[[-900, -900], [BANK_X + 5, -900], [BANK_X + 5, -0.1], [-900, -0.1]]} t={t} color="#5A6A6E" distortion={1.2} size={1} speed={0.6} />
      <ShapeWater a={ka} y={T_TAIL} outline={[[-900, TOE_Z], [BANK_X + 5, TOE_Z], [BANK_X + 5, 900], [-900, 900]]} t={t} color="#667474" distortion={1.4} size={1.2} speed={0.9} env={0.35} rough={0.42} />
      {/* the talus: a bank of rough stone below the toe, its loose top stones, the fresh heaps just dumped */}
      <Terrain h={(x, z) => (z < TOE_Z - 0.4 ? -2 : talusTop(x, z) - 0.12)} x0={-60} x1={BANK_X + 3} z0={TOE_Z - 0.6} z1={78} dx={0.4} m={tm.base} />
      <Terrain h={(x, z) => (z < TOE_Z - 0.4 ? -2 : talusTop(x, z) - 0.12)} x0={-400} x1={-59.6} z0={TOE_Z - 0.6} z1={78} dx={1.5} m={tm.base} />
      <Rocks pts={talus.near} m={tm.stone} seed={5} geo={ROCK[2]} />
      <Rocks pts={talus.far} m={tm.stone} seed={6} geo={ROCK[2]} />
      <Rocks pts={fresh} m={tm.fresh} seed={7} geo={ROCK[1]} />
      {/* the far side of the held-back pool: a lanka under trees */}
      <Lanka c={[-260, T_POND - 0.6, -420]} rx={420} rz={55} h={2.4} ry={0.05} m={m} seed={8} trees={110} />
      <Men list={people} t={t} w={m.w} />
      {flying.map((w, i) => { const K = 3; return Array.from({ length: K }, (_, k) => { const u = ((t + w.ph + k * 0.13) % w.per) / 0.8; if (u > 1) return null; const p: P3 = [w.from[0] + (w.to[0] - w.from[0]) * u, w.from[1] + (w.to[1] - w.from[1]) * u + 1.2 * u * (1 - u), w.from[2] + (w.to[2] - w.from[2]) * u]; return <mesh key={`${i}-${k}`} geometry={stoneGeo} material={m.rough} position={p} rotation={[t * 3 + k, t * 2 + i, 0]} scale={[0.16, 0.13, 0.18]} castShadow />; }); })}
      {/* a country boat laden with rough stone, its crew heaving it over the side onto the talus */}
      {BOATS.map(([bx, bz], bi) => (
        <group key={bi} position={[bx, T_TAIL - BOAT.draft, bz]} rotation={[0, bi * 0.08, 0]}>
          <StoneBoat m={tm.hull} />
          <group position={[0.4, BOAT.D, 0]} rotation={[0, Math.PI / 2, 0]}><Rocks pts={boatLoad} m={m.rough} seed={50 + bi} geo={ROCK[1]} /></group>
          <Men list={crew} t={t + bi * 0.7} w={m.w} />
          <Pole a={[-4.6, BOAT.D, 0.7]} b={[-6.0, 6.2, 1.5]} r={0.045} m={m.planks} />
        </group>))}
      <Plume p={[4, 0.8, 24]} t={t} n={40} rise={2} spread={14} size={3} life={6} wind={[1, 0.2, 1]} color="#E6D6BC" opacity={0.1} seed={12} />
      <Palmyras at={palms} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} material={m.bed}><planeGeometry args={[4000, 4000]} /></mesh>
    </>
  );
};
