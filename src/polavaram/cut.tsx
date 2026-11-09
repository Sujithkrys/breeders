// The riverbed cut open, like the reference bridge video: a block of ground between the cofferdams (metres; river
// flows towards +z, the cut face is at x = +40). Sand in three bands down to rock, the upstream cofferdam with the
// river held behind it. mode "seep": water finds its way under through the sand (blue arrows); "wall": the trench
// cutter builds the diaphragm wall (the block is cut at the wall line to show the panels); "dam": the earth-and-rock
// dam rising in layers on top of the finished wall, trucks and a roller on the top layer.
import React, { useMemo } from "react";
import * as THREE from "three";
import { box, extrudeZY, TexSet } from "./kit";
import { TrenchCutter, vm } from "./vehicles";
import { DumpTruck2 as DumpTruck, Roller2 as Roller } from "./machines";

const X0 = -40, X1 = 40, Z0 = -95, Z1 = 95, ROCK = -72;
const BANDS: [number, number, string][] = [[-6, 0, "#C9B48D"], [-34, -6, "#B8A07A"], [ROCK, -34, "#9C8462"]];
export type CutMode = "seep" | "wall" | "done" | "crack" | "dam";

export const Cutaway: React.FC<{ mode: CutMode; t: { concrete: TexSet; rock: TexSet; sand: TexSet; water: THREE.Texture }; u?: number }> = ({ mode, t, u = 1 }) => {
  const zMax = mode === "wall" || mode === "done" || mode === "crack" ? 0.6 : Z1;          // in "wall" the downstream half is removed to show the wall's face
  const mats = useMemo(() => ({
    bands: BANDS.map(([, , c]) => new THREE.MeshStandardMaterial({ ...t.sand, color: c })),
    rock: new THREE.MeshStandardMaterial({ ...t.rock, color: "#8E8578" }),
    concrete: new THREE.MeshStandardMaterial({ ...t.concrete, color: "#D9D6CF" }),
    coffer: new THREE.MeshStandardMaterial({ ...t.rock, color: "#A79C8A" }),
    water: new THREE.MeshStandardMaterial({ color: "#3E7F8E", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.72, normalMap: t.water }),
    slurry: new THREE.MeshStandardMaterial({ color: "#6E5A3E", roughness: 0.3, transparent: true, opacity: 0.8 }),
    arrow: new THREE.MeshStandardMaterial({ color: "#47B4FF", emissive: "#1C7FD8", emissiveIntensity: 0.9, roughness: 0.4 }),
    core: new THREE.MeshStandardMaterial({ ...t.sand, color: "#8A5E3C" }),
    filter: new THREE.MeshStandardMaterial({ ...t.sand, color: "#D8C7A2" }),
    rockfill: new THREE.MeshStandardMaterial({ ...t.rock, color: "#A49B8E" }),
    old: new THREE.MeshStandardMaterial({ ...t.concrete, color: "#9C978C" }),
  }), [t]);
  const g = useMemo(() => {
    const bands = BANDS.map(([y0, y1]) => box(X1 - X0, y1 - y0, zMax - Z0, 0, (y0 + y1) / 2, (Z0 + zMax) / 2, 6));
    const rock = box(X1 - X0, 24, zMax - Z0, 0, ROCK - 12, (Z0 + zMax) / 2, 8);
    // upstream cofferdam (cut in section) and the river behind it
    const coffer = extrudeZY([[-92, 0], [-58, 0], [-70, 18], [-80, 18]], X0, X1, 6);
    const water = box(X1 - X0, 16, 13, 0, 8, -88.5, 20);
    return { bands, rock, coffer, water };
  }, [zMax]);
  return (
    <>
      {g.bands.map((b, k) => <mesh key={k} geometry={b} material={mats.bands[k]} receiveShadow castShadow />)}
      <mesh geometry={g.rock} material={mats.rock} receiveShadow castShadow />
      <mesh geometry={g.coffer} material={mats.coffer} receiveShadow castShadow />
      <mesh geometry={g.water} material={mats.water} />
      {mode === "seep" ? <Seepage m={mats.arrow} u={u} /> : null}
      {mode === "wall" ? <WallWork concrete={mats.concrete} slurry={mats.slurry} u={u} /> : null}
      {mode === "done" ? <WallPanels from={X0} to={X0 + (X1 - X0) * Math.min(1, 0.15 + u)} m={mats.concrete} /> : null}
      {mode === "crack" ? <><WallPanels from={X0} to={0} m={mats.old} damaged={u > 0.15} /><WallPanels from={0} to={Math.min(X1, X1 * Math.max(0.01, (u - 0.35) / 0.55))} m={mats.concrete} /></> : null}
      {mode === "dam" ? <DamLayers m={mats} u={u} /> : null}
    </>
  );
};
// water pushing under through the sand: arrows drawn on the cut face, deeper ones longer and fainter
const Seepage: React.FC<{ m: THREE.Material; u: number }> = ({ m, u }) => {
  const arrows = useMemo(() => [-8, -18, -30, -44].map((d, k) => {
    const pts = [new THREE.Vector3(X1 + 0.3, -1, -64), new THREE.Vector3(X1 + 0.3, d, -30), new THREE.Vector3(X1 + 0.3, d, 25), new THREE.Vector3(X1 + 0.3, -1, 62 + k * 6)];
    const curve = new THREE.CatmullRomCurve3(pts), tube = new THREE.TubeGeometry(curve, 80, 0.9 - k * 0.12, 10, false);
    const end = curve.getPoint(1), dir = curve.getTangent(1);
    return { tube, end, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), r: 2.4 - k * 0.3 };
  }), []);
  return (
    <>
      {arrows.map((a, k) => (
        <group key={k}>
          <mesh geometry={a.tube} material={m} onUpdate={(me) => { const g = me.geometry as THREE.BufferGeometry; g.setDrawRange(0, Math.floor((g.index ? g.index.count : 0) * Math.min(1, u * 1.3 - k * 0.06))); }} />
          {u * 1.3 - k * 0.06 >= 1 ? <mesh position={a.end.toArray()} quaternion={a.q} material={m}><coneGeometry args={[a.r, a.r * 2.2, 16]} /></mesh> : null}
        </group>
      ))}
      {/* the water coming up on the downstream side */}
      {[0, 1, 2].map((k) => <mesh key={k} position={[X1 - 6 - k * 9, 0.3, 60 + k * 5]} rotation={[-Math.PI / 2, 0, 0]} material={m}><circleGeometry args={[2.2 - k * 0.4, 24]} /></mesh>)}
    </>
  );
};
// diaphragm wall: finished concrete panels, the open trench full of slurry with the cutter frame deep inside it
const PANEL = 8, TRENCH: [number, number] = [16, 24];
const WallWork: React.FC<{ concrete: THREE.Material; slurry: THREE.Material; u: number }> = ({ concrete, slurry, u }) => {
  const panels = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    for (let x = X0; x < TRENCH[0] - 0.01; x += PANEL) gs.push(box(PANEL - 0.12, -ROCK + 5, 1.3, x + PANEL / 2, (ROCK - 5) / 2, 0, 4));
    return gs;
  }, []);
  return (
    <>
      {panels.map((p, k) => <mesh key={k} geometry={p} material={concrete} castShadow receiveShadow />)}
      <mesh position={[(TRENCH[0] + TRENCH[1]) / 2, -(8 + 58 * u) / 2, 0]} material={slurry}><boxGeometry args={[TRENCH[1] - TRENCH[0], 8 + 58 * u, 1.32]} /></mesh>
      <TrenchCutter p={[(TRENCH[0] + TRENCH[1]) / 2, 0, -3.2]} depth={6 + 56 * u} />
      <mesh position={[(TRENCH[0] + TRENCH[1]) / 2, 0.15, 0]} material={vm().yellow}><boxGeometry args={[TRENCH[1] - TRENCH[0] + 2, 0.3, 3]} /></mesh>
    </>
  );
};
// finished wall panels from x = from to x = to; `damaged`: dark cracks and a scoured hole near the top
const WallPanels: React.FC<{ from: number; to: number; m: THREE.Material; damaged?: boolean }> = ({ from, to, m, damaged }) => {
  const g = useMemo(() => {
    const ps: THREE.BufferGeometry[] = [];
    for (let x = from; x < to - 0.01; x += PANEL) ps.push(box(Math.min(PANEL, to - x) - 0.12, -ROCK + 5, 1.3, x + Math.min(PANEL, to - x) / 2, (ROCK - 5) / 2, 0, 4));
    return ps;
  }, [from, to]);
  const cracks = useMemo(() => {
    if (!damaged) return [];
    let seed = 13; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const out: { p: [number, number, number]; a: number; l: number }[] = [];
    for (let k = 0; k < 4; k++) { let x = from + 4 + r() * (to - from - 8), y = -2 - r() * 6; for (let s = 0; s < 7; s++) { const a = -1.2 + r() * 0.9, l = 2 + r() * 3; out.push({ p: [x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2, 0.68], a, l }); x += Math.cos(a) * l; y += Math.sin(a) * l; } }
    return out;
  }, [damaged, from, to]);
  return (
    <>
      {g.map((p, k) => <mesh key={k} geometry={p} material={m} castShadow receiveShadow />)}
      {cracks.map((c, k) => <mesh key={k} position={c.p} rotation={[0, 0, c.a]}><boxGeometry args={[c.l, 0.22, 0.04]} /><meshBasicMaterial color="#1E1B17" /></mesh>)}
      {damaged ? <mesh position={[(from + to) / 2 - 6, -4, 0.66]}><circleGeometry args={[4.2, 9]} /><meshStandardMaterial color="#4A3B2A" roughness={1} /></mesh> : null}
    </>
  );
};
// the earth-and-rock dam in section, on the wall: clay core, filters, rockfill; built up to the current layer
// the dam rises one compacted layer at a time (pora meedha pora): six layers of ~4.3 m across the shot
const DamLayers: React.FC<{ m: { core: THREE.Material; filter: THREE.Material; rockfill: THREE.Material; concrete: THREE.Material }; u: number }> = ({ m, u }) => {
  const H = 4.3 * (1 + Math.min(5, Math.floor(u * 6)) + Math.min(1, (u * 6) % 1 * 1.4) * (u < 0.999 ? 1 : 0)) ;
  const g = useMemo(() => {
    const trap = (top: number, bottom: number, y0: number, y1: number): [number, number][] => [[-bottom / 2, y0], [bottom / 2, y0], [top / 2, y1], [-top / 2, y1]];
    return {
      rock: extrudeZY(trap(60, 190, 0, H), X0, X1, 6),
      filter: extrudeZY(trap(30, 60, 0.05, H + 0.05), X0, X1 + 0.05, 4),
      core: extrudeZY(trap(16, 34, 0.1, H + 0.1), X0, X1 + 0.1, 4),
    };
  }, [H]);
  const wall = useMemo(() => { const w = new THREE.BoxGeometry(X1 - X0, -ROCK + 5, 1.3); w.translate(0, (ROCK - 5) / 2, 0); return w; }, []);
  return (
    <>
      <mesh geometry={g.rock} material={m.rockfill} castShadow receiveShadow />
      <mesh geometry={g.filter} material={m.filter} castShadow receiveShadow />
      <mesh geometry={g.core} material={m.core} castShadow receiveShadow />
      <mesh geometry={wall} material={m.concrete} />
      <DumpTruck p={[-14, H + 0.1, -8]} ry={Math.PI / 2} tip={0.8} />
      <DumpTruck p={[10, H + 0.1, 14]} ry={-Math.PI / 2} />
      <Roller p={[22, H + 0.1, -2]} ry={Math.PI / 2} />
      <Roller p={[-2, H + 0.1, 6]} ry={-Math.PI / 2 + 0.1} />
    </>
  );
};
