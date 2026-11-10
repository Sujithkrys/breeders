// 1847, before any work: the Godavari in the dry season (refs 52, 54) - a vast pale sandbed with wind-rippled sand
// and tufts of kans grass, a shallow green-grey channel, a scrub lanka and palms on the far bank in the haze. A small
// survey party has set out the line of the anicut across the sand: a level on its tripod, a staff held upright down
// the line, and red-and-white ranging rods running away across the channel to the far side.
// Party size, instruments and rod spacing are illustrative.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../steel/kit";
import { KalLight } from "../../../kaleshwaram/env";
import { SceneProps } from "../../kit";
import { Palmyras } from "../hero/palms";
import { FlowRibbon } from "./water";
import { Grass, Grove, LevelTripod, Men, ManP, kOf, RangingRods, ShapeWater, Staff, Terrain, ss, useSiteMats } from "./common";

const W = -0.18;   // channel water level
const RIV = 0.45, FARB = 1.6;   // the river outside the temporary dam; the far bank
const cx = (z: number) => -34 + 4 * Math.sin(z * 0.018 + 0.6);   // the live channel, 25-45 m out
const lankaK = (x: number) => ss(-47, -56, x) * (1 - ss(-124, -134, x));   // the lanka beyond it
const cx2 = (z: number) => -350 + 12 * Math.sin(z * 0.01);
export function sandH(x: number, z: number) {
  let h = 0.22 * Math.sin(x * 0.045 + z * 0.03) * Math.cos(z * 0.021 - x * 0.012) + 0.12 * Math.sin(x * 0.13 + 1.3) * Math.sin(z * 0.09) + 0.03 * Math.sin(x * 0.9 + z * 0.4);
  h += 0.3 * ss(-10, -20, x) * (1 - ss(-24, -27, x));   // a little rise toward the channel's edge, the bank cut
  const d = Math.abs(x - cx(z)); h = h * ss(9, 15, d) + (-0.65 + 0.06 * Math.sin(z * 0.2)) * (1 - ss(9, 15, d));
  const d2 = Math.abs(x - cx2(z)); h = h * ss(18, 30, d2) + -0.7 * (1 - ss(18, 30, d2));
  h += lankaK(x) * (1.0 + 0.2 * Math.sin(z * 0.03));
  h += 1.6 * ss(-400, -440, x);   // the far bank
  return h;
}
const sandCol = (x: number, z: number, y: number) => { const wet = 1 - ss(W + 0.05, W + 0.45, y); const k = 1 - 0.32 * wet, g = Math.max(lankaK(x), ss(-405, -425, x)) * 0.85; return [k * (1 - 0.42 * g), k * (0.97 - 0.36 * g), k * (0.93 - 0.5 * g)]; };

export const SurveyScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const m = useSiteMats(sa, dt);
  const bundM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#C9B48E", roughness: 1 }), []);
  const rods = useMemo(() => { const R = rnd(7), out: [number, number, number][] = []; for (let x = -6; x > -25; x -= 10) out.push([x, Math.max(sandH(x, 0), -0.6), (R() - 0.5) * 0.12]); return out; }, []);
  const grass = useMemo(() => {
    const R = rnd(21), out: number[][] = [];
    for (let i = 0; i < 900; i++) {
      // clumps, thicker toward the channel edges and the far side, sparse on the open sand
      const x = 25 - Math.pow(R(), 0.8) * 420, z = (R() - 0.5) * 220, edge = Math.abs(Math.abs(x - cx(z)) - 16);
      if (R() > 0.12 + 0.8 * Math.exp(-edge / 6) && x > -330) continue;
      if (Math.abs(z) < 1.5 && x > -40) continue;
      if (x < -24 || Math.abs(z) > 58) continue;   // only inside the temporary dam
      const y = sandH(x, z); if (y < W + 0.05) continue;
      for (let k = 0; k < 1 + Math.floor(R() * 4); k++) out.push([x + (R() - 0.5) * 1.6, y - 0.03, z + (R() - 0.5) * 1.6, 0.35 + R() * 0.7]);
    }
    for (const [x, z, h] of [[1.6, -3.3, 0.7], [2.2, -3.0, 0.5], [0.4, -3.9, 0.8], [2.8, 0.2, 0.45], [-0.6, 1.9, 0.6], [1.0, 1.4, 0.4]]) out.push([x, sandH(x, z) - 0.03, z, h]);
    return out;
  }, []);
  const palms = useMemo(() => { const R = rnd(5), out: [number, number, number, number][] = []; for (let i = 0; i < 70; i++) out.push([-590 - R() * 110, FARB, -300 + R() * 600, 15 + R() * 8]); return out; }, []);
  const broad = useMemo(() => { const R = rnd(9), out: [number, number, number, number][] = []; for (let i = 0; i < 40; i++) out.push([-600 - R() * 100, FARB, -300 + i * 15 + R() * 10, 15 + R() * 7]); return out; }, []);
  const party = useMemo<ManP[]>(() => [
    // the observer at the eyepiece, looking straight down the telescope (his head turned square to it at the look's moment)
    { a: "idle", at: [-1.72, sandH(-1.72, 0.08), 0.08], ry: -Math.PI / 2, seed: 10, phase: 0.0769 - kOf(10) * 0.37, s: 0.97, tint: { turban: "#F0EAE0" } },
    { a: "idle", at: [-4.5, sandH(-4.5, -1.0), -1.0], ry: 1.2, seed: 3, phase: 0.4, tint: { turban: "#D8CFC0", dhoti: "#F2E8DA" } },
    { a: "idle", at: [-15.2, sandH(-15.2, 0.45), 0.45], ry: Math.PI / 2 + 0.25, seed: 4, phase: 0.2 },
    { a: "walk", at: [-7.5, sandH(-7.5, -1.6), -1.6], ry: -Math.PI / 2 - 0.08, seed: 6, phase: 0.3, tint: { turban: "#8E2A22" } },
    { a: "idle", at: [-21.5, sandH(-21.5, -0.5), -0.5], ry: Math.PI / 2 + 0.6, seed: 8, phase: 0.7 },
  ], []);
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, -6, 0, 0]} az={0.95} span={30} sun={3.6} exposure={0.8} minEl={0.3} env={0.6} />
      {/* 1847: the work starts inside a temporary sand dam in the middle of the river; the river held outside it */}
      <Terrain h={sandH} x0={-26} x1={40} z0={-60} z1={60} dx={0.35} m={m.sand} col={sandCol} />
      <Terrain h={() => FARB} x0={-760} x1={-560} z0={-600} z1={600} dx={4} m={m.sand} col={sandCol} />
      <ShapeWater a={ka} y={RIV} outline={[[-700, -600], [-27, -600], [-27, 600], [-700, 600]]} t={t} color="#5C6D72" distortion={1.1} size={1.2} speed={0.7} env={0.8} rough={0.24} />
      <ShapeWater a={ka} y={RIV} outline={[[-27, -600], [400, -600], [400, -61], [-27, -61]]} t={t} color="#5C6D72" distortion={1.1} size={1.2} speed={0.7} env={0.8} rough={0.24} />
      <ShapeWater a={ka} y={RIV} outline={[[-27, 61], [400, 61], [400, 600], [-27, 600]]} t={t} color="#5C6D72" distortion={1.1} size={1.2} speed={0.7} env={0.8} rough={0.24} />
      {[[-27.5, 0, 3.2, 63], [7, -61.5, 35, 3.2], [7, 61.5, 35, 3.2]].map(([x, z, sx, sz], i) => <mesh key={i} position={[x, -0.25, z]} scale={[sx, 1.15, sz]} material={bundM} castShadow receiveShadow><sphereGeometry args={[1, 32, 12]} /></mesh>)}
      <Grass at={grass} m={m.grass} />
      <RangingRods at={rods} m={m} h={2.4} />
      {/* the survey party: the level and its observer, a man with the field book, the staff down the line, a man
          walking out with rods */}
      <LevelTripod p={[-2.2, sandH(-2.2, 0), 0.05]} ry={0} m={m} />
      <Staff p={[-15.2, sandH(-15.2, 0.05), 0.05]} ry={Math.PI / 2} m={m} />
      <Men list={party} t={t} w={m.w} />
      {/* the station peg the level stands over, the measuring chain laid out from it down the line, its iron arrows */}
      <Chain m={m} />
      {/* a bundle of spare rods on the sand by the level */}
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-2.9 + i * 0.03, sandH(-2.9, 1.5) + 0.03 + (i % 2) * 0.04, 1.5]} rotation={[0, 0.5 + i * 0.03, Math.PI / 2]} material={m.rod} castShadow><cylinderGeometry args={[0.022, 0.022, 2.4, 8]} /></mesh>)}
      {/* the far side: a scrub lanka, palms and trees on the bank in the haze */}
      <Palmyras at={palms} />
      <Grove at={broad} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} material={m.bed}><planeGeometry args={[4000, 4000]} /></mesh>
    </>
  );
};

// a surveyor's chain (100 links of iron wire, ~20 cm each, brass tallies every ten) lying slack on the sand from the
// station peg down the line, two iron arrows stuck in the sand by the peg and one lying
const Chain: React.FC<{ m: ReturnType<typeof useSiteMats> }> = ({ m }) => {
  const im = useMemo(() => {
    const g = new THREE.TorusGeometry(0.075, 0.006, 5, 10); g.scale(1, 0.32, 1);
    const n = 70, r = new THREE.InstancedMesh(g, m.iron, n), o = new THREE.Object3D();
    let x = 0.55, z = 0.32;
    for (let i = 0; i < n; i++) {
      const a = Math.PI + 0.12 * Math.sin(i * 0.21) + 0.05 * Math.sin(i * 0.9), nx = x + Math.cos(a) * 0.2, nz = z + Math.sin(a) * 0.2 - 0.004;
      o.position.set((x + nx) / 2, sandH((x + nx) / 2, (z + nz) / 2) + 0.012, (z + nz) / 2); o.rotation.set(0, -a, (i % 2) * 0.5); o.updateMatrix(); r.setMatrixAt(i, o.matrix); x = nx; z = nz;
    }
    r.castShadow = true; r.instanceMatrix.needsUpdate = true; r.computeBoundingSphere(); return r;
  }, [m]);
  const peg = (x: number, z: number, h: number) => <mesh position={[x, sandH(x, z) + h / 2 - 0.12, z]} material={m.planks} castShadow><boxGeometry args={[0.05, h, 0.05]} /></mesh>;
  const arrow = (x: number, z: number, rx: number, rz: number) => (
    <group position={[x, sandH(x, z), z]} rotation={[rx, 0, rz]}>
      <mesh position={[0, 0.17, 0]} material={m.iron} castShadow><cylinderGeometry args={[0.005, 0.004, 0.42, 6]} /></mesh>
      <mesh position={[0, 0.4, 0]} material={m.iron} castShadow><torusGeometry args={[0.03, 0.005, 5, 12]} /></mesh>
    </group>
  );
  return <>
    <primitive object={im} />
    {peg(0.62, 0.33, 0.22)}
    {peg(-2.2, 0.05, 0.16)}
    {[1, 2, 3, 4, 5, 6].map((k) => { const x = 0.55 - k * 2.0; return <mesh key={k} position={[x, sandH(x, 0.3) + 0.015, 0.32 - 0.02 * k]} rotation={[-Math.PI / 2, 0, 0.3]} material={m.brass}><planeGeometry args={[0.035, 0.05]} /></mesh>; })}
    {arrow(0.95, 0.55, 0.12, -0.1)}{arrow(1.05, 0.6, -0.08, 0.15)}
    <group position={[1.3, sandH(1.3, 0.1) + 0.01, 0.1]} rotation={[0, 0.7, Math.PI / 2]}><mesh material={m.iron} castShadow><cylinderGeometry args={[0.005, 0.004, 0.42, 6]} /></mesh></group>
  </>;
};
