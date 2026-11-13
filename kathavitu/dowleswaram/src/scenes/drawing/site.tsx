// The exploded anicut over the REAL site (exploded-apart / exploded-labelled): the Godavari bed in the dry season
// (same world as the survey shot: pale wind-rippled sand, the shallow low-water channel, kans grass, palmyras and trees
// on the far bank in the haze). One 9 m length of the anicut floats apart, layer by layer, over the damp footprint where it stands.
// Metres; x along the anicut, z downstream, y up from the deep bed.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";
import { Model } from "../../../../steel/src/models";
import { KalLight } from "../../../../kaleshwaram/src/env";
import { SceneProps, triMat } from "../../kit";
import { Palmyras } from "../hero/palms";
import { useAnicutMats } from "../section/anicut";
import { limeMat, masonryMat, stoneMat } from "../section/mats";
import { Grass, ShapeWater, Terrain, ss, useSiteMats } from "../site/common";
import { FlowRibbon } from "../site/water";
import { AnicutPiece, Offsets, TALUS_END, dressedStone } from "./piece";

const W = -0.18;                                                  // the low-water channel's level
const cx = (z: number) => -62 + 7 * Math.sin(z * 0.018 + 0.6);
const cx2 = (z: number) => -350 + 12 * Math.sin(z * 0.01);
// the sand bed (as the survey shot), kept flat and level where the anicut stands
function sandH(x: number, z: number) {
  let h = 0.22 * Math.sin(x * 0.045 + z * 0.03) * Math.cos(z * 0.021 - x * 0.012) + 0.12 * Math.sin(x * 0.13 + 1.3) * Math.sin(z * 0.09) + 0.03 * Math.sin(x * 0.9 + z * 0.4);
  h += 0.35 * ss(-30, -45, x) * (1 - ss(-80, -95, x));
  const d = Math.abs(x - cx(z)); h = h * ss(9, 15, d) + (-0.65 + 0.06 * Math.sin(z * 0.2)) * (1 - ss(9, 15, d));
  const d2 = Math.abs(x - cx2(z)); h = h * ss(18, 30, d2) + -0.7 * (1 - ss(18, 30, d2));
  h += 1.6 * ss(-400, -440, x);
  const near = (1 - ss(4, 14, Math.max(-3 - z, z - 26, 0))) * (1 - ss(-42, -47, x)) * (1 - ss(26, 34, x));
  return h * (1 - near) - 0.02 * near;
}
const sandCol = (_x: number, _z: number, y: number) => { const wet = 1 - ss(W + 0.05, W + 0.45, y); const k = 1 - 0.32 * wet; return [k, k * 0.97, k * 0.93]; };

export const GAP = { x0: -20, len: 9 };                            // the lifted length
// layer offsets (e = 1 fully apart, 0 = assembled in place): the whole length lifted out of the ground and every layer
// separated by a clear gap of air, bottom to top: wells, sand core, rubble body (front wall, skin, toe wall), and the
// cut-stone covering as one piece in its true profile (19 ft crest + 28 ft S-curved slope); the loose boulders downstream
export const siteOffsets = (e: number): Offsets => ({
  wells: [0, 2.5 * e, 0], sand: [0, 4.9 * e, 0], body: [0, 7.9 * e, 0],
  crest: [0, 8.9 * e, 0], slope: [0, 8.9 * e, 0], talus: [0, 0.8 * e, 3.0 * e],
});

export const ExplodedSiteScene: React.FC<SceneProps & { e: number }> = ({ sa, ka, dt, t, e, L }) => {
  const m = useSiteMats(sa, dt);
  const M0 = useAnicutMats(sa, dt, [0, 0, 0], "#FFE6C4", { wetK: 0.1, deepK: 1, key: "drws" });
  const M = useMemo(() => ({ ...M0, stone: dressedStone(sa, dt, "#F6E4C4", 0.55, 1.6), rock: stoneMat(sa, dt, "#C2AE90", 1.3, 0.6), lime: limeMat(sa, dt, "#F2EEE6") }), [M0, sa, dt]);
  const rubble = useMemo(() => masonryMat(sa.rock.map, { cell: 0.3, joint: 0.028, asp: 1.8, key: "drw-rubble", seed: 5, mortar: "#B4A890", pal: ["#A58C6E", "#8F7B64", "#B39B7B", "#857B6E"], bump: 0.85, jit: 0.9 }), [sa]);
  const damp = useMemo(() => triMat(dt, "wetSand", 2.2, "#8E7C66", 0.8, { roughness: 0.7 }), [dt]);
  const grass = useMemo(() => {
    const R = rnd(21), out: number[][] = [];
    for (let i = 0; i < 900; i++) {
      const x = 25 - Math.pow(R(), 0.8) * 420, z = (R() - 0.5) * 220, edge = Math.abs(Math.abs(x - cx(z)) - 16);
      if (R() > 0.12 + 0.8 * Math.exp(-edge / 6) && x > -330) continue;
      if (x > -48 && x < 34 && z > -8 && z < 32) continue;
      const y = sandH(x, z); if (y < W + 0.05) continue;
      for (let k = 0; k < 1 + Math.floor(R() * 4); k++) out.push([x + (R() - 0.5) * 1.6, y - 0.03, z + (R() - 0.5) * 1.6, 0.35 + R() * 0.7]);
    }
    return out;
  }, []);
  const palms = useMemo(() => { const R = rnd(5), out: [number, number, number, number][] = []; for (let i = 0; i < 70; i++) out.push([-430 - R() * 120, 1.4, -260 + R() * 520, 11 + R() * 7]); for (let i = 0; i < 90; i++) out.push([-425 - R() * 140, 1.4, -860 + R() * 600, 11 + R() * 8]); for (let i = 0; i < 9; i++) out.push([-320 - R() * 20, -0.2, -60 + R() * 120, 9 + R() * 4]); return out; }, []);
  const trees = useMemo(() => { const R = rnd(9); return Array.from({ length: 40 }, (_, i) => ({ x: -440 - R() * 90, z: -800 + i * 26 + R() * 10, h: 9 + R() * 6, k: i % 3 ? "tree4" : "tree3" })); }, []);
  const off = siteOffsets(e);
  // bright dry sand throws warm light back up under the floating layers
  const bounce = useMemo(() => { const d = new THREE.DirectionalLight("#EBD6B4", 0.9); d.position.set(-15, -30, 40); d.target.position.set(-15, 6, 6); return d; }, []);
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, -15, 3, 8]} az={L.az ?? 0.95} span={40} sun={3.6} exposure={L.exposure ?? 0.8} minEl={0.34} env={0.6} />
      <primitive object={bounce} /><primitive object={bounce.target} />
      <Terrain h={sandH} x0={-112} x1={40} z0={-70} z1={70} dx={0.35} m={m.sand} col={sandCol} />
      <Terrain h={sandH} x0={-620} x1={-108} z0={-900} z1={500} dx={2} m={m.sand} col={sandCol} />
      <Terrain h={sandH} x0={-108} x1={60} z0={-900} z1={-69} dx={2} m={m.sand} col={sandCol} />
      <Terrain h={sandH} x0={-108} x1={60} z0={69} z1={500} dx={2} m={m.sand} col={sandCol} />
      <ShapeWater a={ka} y={W} outline={[[-100, -900], [-25, -900], [-25, 500], [-100, 500]]} t={t} color="#5C6450" distortion={1.0} size={1.2} speed={0.5} />
      <ShapeWater a={ka} y={W} outline={[[-400, -900], [-300, -900], [-300, 500], [-400, 500]]} t={t} color="#5C6450" distortion={0.8} size={0.8} speed={0.5} />
      <FlowRibbon pts={Array.from({ length: 12 }, (_, i) => { const z = -60 + i * 11; return [cx(z) + 2, z] as [number, number]; })} y={W + 0.01} w={9} t={t} speed={0.8} lines={0.22} lace={0.0} />
      <Grass at={grass} m={m.grass} />
      <Palmyras at={palms} />
      {trees.map((q, i) => <Model key={i} name={q.k} force h={q.h} p={[q.x, sandH(q.x, q.z) - 0.2, q.z]} ry={i * 1.7} />)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} material={m.bed}><planeGeometry args={[4000, 4000]} /></mesh>
      {/* the anicut on its line either side of the gap (its wells and sand are below the bed) */}
      {/* the damp footprint where the lifted length stands */}
      <mesh material={damp} position={[GAP.x0 + GAP.len / 2, 0.015, (TALUS_END - 0.6) / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[GAP.len + 0.6, TALUS_END + 0.6]} /></mesh>
      <group position={[GAP.x0, 0, 0]}><AnicutPiece M={M} body={rubble} len={GAP.len} off={off} nRocks={330} seed={2} /></group>
    </>
  );
};
