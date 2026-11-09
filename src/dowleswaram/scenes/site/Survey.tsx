// 1847, before any work: the Godavari in the dry season (refs 52, 54) - a vast pale sandbed with wind-rippled sand
// and tufts of kans grass, a shallow green-grey channel, a scrub lanka and palms on the far bank in the haze. A small
// survey party has set out the line of the anicut across the sand: a level on its tripod, a staff held upright down
// the line, and red-and-white ranging rods running away across the channel to the far side.
// Party size, instruments and rod spacing are illustrative.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../steel/kit";
import { Model } from "../../../steel/models";
import { KalLight } from "../../../kaleshwaram/env";
import { SceneProps } from "../../kit";
import { Palmyras } from "../hero/palms";
import { FlowRibbon } from "./water";
import { Grass, LevelTripod, Men, ManP, RangingRods, ShapeWater, Staff, Terrain, ss, useSiteMats } from "./common";

const W = -0.18;   // channel water level
const cx = (z: number) => -62 + 7 * Math.sin(z * 0.018 + 0.6);
const cx2 = (z: number) => -350 + 12 * Math.sin(z * 0.01);
export function sandH(x: number, z: number) {
  let h = 0.22 * Math.sin(x * 0.045 + z * 0.03) * Math.cos(z * 0.021 - x * 0.012) + 0.12 * Math.sin(x * 0.13 + 1.3) * Math.sin(z * 0.09) + 0.03 * Math.sin(x * 0.9 + z * 0.4);
  h += 0.35 * ss(-30, -45, x) * (1 - ss(-80, -95, x));   // a little rise toward the channel's edge, the bank cut
  const d = Math.abs(x - cx(z)); h = h * ss(9, 15, d) + (-0.65 + 0.06 * Math.sin(z * 0.2)) * (1 - ss(9, 15, d));
  const d2 = Math.abs(x - cx2(z)); h = h * ss(18, 30, d2) + -0.7 * (1 - ss(18, 30, d2));
  h += 1.6 * ss(-400, -440, x);   // the far bank
  return h;
}
const sandCol = (x: number, z: number, y: number) => { const wet = 1 - ss(W + 0.05, W + 0.45, y); const k = 1 - 0.32 * wet; return [k, k * 0.97, k * 0.93]; };

export const SurveyScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const m = useSiteMats(sa, dt);
  const rods = useMemo(() => { const R = rnd(7), out: [number, number, number][] = []; for (let x = -6; x > -430; x -= 10) out.push([x, Math.max(sandH(x, 0), -0.6), (R() - 0.5) * 0.12]); return out; }, []);
  const grass = useMemo(() => {
    const R = rnd(21), out: number[][] = [];
    for (let i = 0; i < 900; i++) {
      // clumps, thicker toward the channel edges and the far side, sparse on the open sand
      const x = 25 - Math.pow(R(), 0.8) * 420, z = (R() - 0.5) * 220, edge = Math.abs(Math.abs(x - cx(z)) - 16);
      if (R() > 0.12 + 0.8 * Math.exp(-edge / 6) && x > -330) continue;
      if (Math.abs(z) < 1.5 && x > -40) continue;
      const y = sandH(x, z); if (y < W + 0.05) continue;
      for (let k = 0; k < 1 + Math.floor(R() * 4); k++) out.push([x + (R() - 0.5) * 1.6, y - 0.03, z + (R() - 0.5) * 1.6, 0.35 + R() * 0.7]);
    }
    for (const [x, z, h] of [[1.6, -3.3, 0.7], [2.2, -3.0, 0.5], [0.4, -3.9, 0.8], [2.8, 0.2, 0.45], [-0.6, 1.9, 0.6], [1.0, 1.4, 0.4]]) out.push([x, sandH(x, z) - 0.03, z, h]);
    return out;
  }, []);
  const palms = useMemo(() => { const R = rnd(5), out: [number, number, number, number][] = []; for (let i = 0; i < 70; i++) out.push([-430 - R() * 120, 1.4, -260 + R() * 520, 11 + R() * 7]); for (let i = 0; i < 9; i++) out.push([-320 - R() * 20, -0.2, -60 + R() * 120, 9 + R() * 4]); return out; }, []);
  const trees = useMemo(() => { const R = rnd(9); return Array.from({ length: 26 }, (_, i) => ({ x: -440 - R() * 90, z: -250 + i * 20 + R() * 10, h: 9 + R() * 6, k: i % 3 ? "tree4" : "tree3" })); }, []);
  const scrub = useMemo(() => { const R = rnd(31), out: number[][] = []; for (let i = 0; i < 700; i++) { const z = (R() - 0.5) * 300, x = cx2(z) + 26 + R() * 30; out.push([x, sandH(x, z), z, 1.2 + R() * 1.6]); } return out; }, []);
  const party = useMemo<ManP[]>(() => [
    { a: "idle", at: [-1.45, sandH(-1.45, 0.15), 0.15], ry: -Math.PI / 2 - 0.1, seed: 10, tint: { turban: "#F0EAE0" } },
    { a: "idle", at: [-3.7, sandH(-3.7, 0.95), 0.95], ry: -2.3, seed: 3, phase: 0.4, tint: { turban: "#D8CFC0", dhoti: "#F2E8DA" } },
    { a: "idle", at: [-15.2, sandH(-15.2, 0.45), 0.45], ry: Math.PI / 2 + 0.25, seed: 4, phase: 0.2 },
    { a: "walk", at: [-7.5, sandH(-7.5, -1.6), -1.6], ry: -Math.PI / 2 - 0.08, seed: 6, phase: 0.3, tint: { turban: "#8E2A22" } },
    { a: "idle", at: [-25.6, sandH(-25.6, -0.5), -0.5], ry: Math.PI / 2 + 0.6, seed: 8, phase: 0.7 },
  ], []);
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, -6, 0, 0]} az={0.95} span={30} sun={3.6} exposure={0.8} minEl={0.3} env={0.6} />
      <Terrain h={sandH} x0={-112} x1={40} z0={-70} z1={70} dx={0.35} m={m.sand} col={sandCol} />
      <Terrain h={sandH} x0={-620} x1={-108} z0={-500} z1={500} dx={2} m={m.sand} col={sandCol} />
      <Terrain h={sandH} x0={-108} x1={60} z0={-500} z1={-69} dx={2} m={m.sand} col={sandCol} />
      <Terrain h={sandH} x0={-108} x1={60} z0={69} z1={500} dx={2} m={m.sand} col={sandCol} />
      {/* the channels: shallow, green-grey, drifting downstream (+z) */}
      <ShapeWater a={ka} y={W} outline={[[-100, -500], [-25, -500], [-25, 500], [-100, 500]]} t={t} color="#5C6450" distortion={1.0} size={1.2} speed={0.5} />
      <ShapeWater a={ka} y={W} outline={[[-400, -500], [-300, -500], [-300, 500], [-400, 500]]} t={t} color="#5C6450" distortion={0.8} size={0.8} speed={0.5} />
      <FlowRibbon pts={Array.from({ length: 12 }, (_, i) => { const z = -60 + i * 11; return [cx(z) + 2, z] as [number, number]; })} y={W + 0.01} w={9} t={t} speed={0.8} lines={0.22} lace={0.0} />
      <Grass at={grass} m={m.grass} />
      <Grass at={scrub} m={m.grass} />
      <RangingRods at={rods} m={m} h={2.4} />
      {/* the survey party: the level and its observer, a man with the field book, the staff down the line, a man
          walking out with rods */}
      <LevelTripod p={[-2.2, sandH(-2.2, 0), 0.05]} ry={0} m={m} />
      <Staff p={[-15.2, sandH(-15.2, 0.05), 0.05]} ry={Math.PI / 2} m={m} />
      <Men list={party} t={t} w={m.w} />
      {/* a bundle of spare rods on the sand by the level */}
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-2.9 + i * 0.03, sandH(-2.9, 1.5) + 0.03 + (i % 2) * 0.04, 1.5]} rotation={[0, 0.5 + i * 0.03, Math.PI / 2]} material={m.rod} castShadow><cylinderGeometry args={[0.022, 0.022, 2.4, 8]} /></mesh>)}
      {/* the far side: a scrub lanka, palms and trees on the bank in the haze */}
      <Palmyras at={palms} />
      {trees.map((q, i) => <Model key={i} name={q.k} force h={q.h} p={[q.x, sandH(q.x, q.z) - 0.2, q.z]} ry={i * 1.7} />)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} material={m.bed}><planeGeometry args={[4000, 4000]} /></mesh>
    </>
  );
};
void THREE;
