// The 1847 peak: "about 4,000 were collected in a short time... amounting to 10,000, before the setting in of the
// monsoon" (Cotton, Aug 1847; men, women and children). A high wide view over the dry riverbed swarming with people:
// a foundation trench along the line of the anicut with wells being sunk in it, files of head-load carriers bringing
// stone from the heaps and walking back, diggers, stone-dressers, bullock carts, the labour huts and lime kilns
// smoking beyond. Layout and numbers on screen are illustrative (the crowd is a few hundred, standing for thousands).
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";
import { Model } from "../../../../steel/src/models";
import { Plume } from "../../../../steel/src/life";
import { KalLight } from "../../../../kaleshwaram/src/env";
import { SceneProps } from "../../kit";
import { Action } from "./people";
import { FlowRibbon } from "./water";
import { ringGeo } from "../section/parts";
import { Blocks, Rocks, pilePts, stackBlocks, HeadBasket } from "../works/common";
import { CLOTH, Grass, Hut, LimeKiln, Men, ManP, ShapeWater, TreeLine, TURB, Terrain, ss, useSiteMats } from "./common";

const TR = { z0: -2.6, z1: 2.6, y: -1.3 };
const HEAPX = [-86, -74, -62, -50, -38, -26, -14, -2, 10, 22, 34, 46];   // the foundation trench along the anicut line
export function crowdH(x: number, z: number) {
  let h = 0.18 * Math.sin(x * 0.05 + z * 0.04) * Math.cos(z * 0.03 - x * 0.02) + 0.08 * Math.sin(x * 0.17) * Math.sin(z * 0.13);
  const d = Math.abs(z) - 2.6;
  const trench = 1 - ss(0, 1.6, d), spoil = Math.exp(-Math.pow((d - 3.4) / 1.6, 2)) * 0.7 * (0.8 + 0.2 * Math.sin(x * 0.7));
  h = h * (1 - trench) + TR.y * trench + spoil;
  // a live channel across the bed beyond the works, and the river bank with the labour lines above it
  const dc = Math.abs(z - chZ(x));
  h = h * ss(6, 9.5, dc) + (-0.95 + 0.05 * Math.sin(x * 0.2)) * (1 - ss(6, 9.5, dc));
  h += 2.4 * ss(-78, -88, z + 2 * Math.sin(x * 0.03));
  return h;
}
export const chZ = (x: number) => -65 + 3 * Math.sin(x * 0.02 + 1);
const CW = -0.3;   // the channel's water level
const col = (x: number, z: number, y: number) => { const wet = Math.max(1 - ss(-1.0, 0.0, y) * (Math.abs(z) < 12 ? 1 : 0), Math.abs(z) < 12 ? 0 : 1 - ss(CW + 0.02, CW + 0.22, y)), bank = ss(-80, -90, z) * 0.7; const tr = ss(-0.2, 0.6, y) * Math.exp(-Math.pow((Math.abs(z) - 6) / 2, 2)); const k = 1 - 0.3 * wet - 0.08 * tr; return [k * (1 - 0.3 * bank), k * (0.96 - 0.22 * bank), k * (0.9 - 0.38 * bank)]; };

export const CrowdScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const m = useSiteMats(sa, dt);
  const wellGeo = useMemo(() => ringGeo(0.92, 0.66, 1, 0, Math.PI * 2, 40), []);
  const wells = useMemo(() => { const R = rnd(4), out: { x: number; top: number }[] = []; for (let x = -96; x < 60; x += 2.3) out.push({ x, top: TR.y + 0.15 + R() * 0.9 }); return out; }, []);
  // only what the camera sees is populated (the portrait frame is a narrow wedge): a test against the look's frustum
  const seen = useMemo(() => {
    const c = new THREE.PerspectiveCamera(cam[6], 1080 / 1920, 0.1, 5000); c.position.set(cam[0], cam[1], cam[2]); c.lookAt(cam[3], cam[4], cam[5]); c.updateMatrixWorld(); c.updateProjectionMatrix();
    const v = new THREE.Vector3();
    return (x: number, y: number, z: number, mg = 1.06) => { v.set(x, y + 0.9, z).project(c); return Math.abs(v.x) < mg && Math.abs(v.y) < mg && v.z < 1; };
  }, [cam]);
  const people = useMemo(() => {
    const R = rnd(11), out: ManP[] = [];
    const tint = () => ({ dhoti: CLOTH[Math.floor(R() * CLOTH.length)], turban: TURB[Math.floor(R() * TURB.length)] });
    const add = (a: Action, x: number, z: number, ry: number, s = 1) => { if (!seen(x, crowdH(x, z), z)) return; out.push({ a, at: [x, crowdH(x, z), z], ry, seed: out.length + 1, phase: R(), s: s * (R() < 0.12 ? 0.78 : 0.94 + R() * 0.1), tint: tint() }); };
    // files of carriers between the stone heaps upstream and the trench: loaded toward it, empty back
    for (const fx of HEAPX) {
      for (let i = 0; i < 10; i++) add("carry", fx + (R() - 0.5) * 0.5, -25 + i * 2.0 + R() * 0.6, (R() - 0.5) * 0.12);
      for (let i = 0; i < 8; i++) add("walk", fx + 1.6 + (R() - 0.5) * 0.5, -6 - i * 2.4 - R() * 0.8, Math.PI + (R() - 0.5) * 0.12);
    }
    // files carrying spoil out of the trench downstream
    for (let fx = -86; fx < 60; fx += 11) { for (let i = 0; i < 8; i++) add("carry", fx + (R() - 0.5) * 0.4, 7 + i * 2.1, (R() - 0.5) * 0.1); for (let i = 0; i < 6; i++) add("walk", fx - 1.4, 23 - i * 2.6, Math.PI); }
    // diggers in the trench and in the wells, on the spoil banks
    for (let i = 0; i < 160; i++) { const x = -90 + R() * 150, z = (R() - 0.5) * 4.2; add("dig", x, z, R() * 6.3); }
    for (let i = 0; i < 70; i++) { const x = -90 + R() * 150, z = (R() < 0.5 ? -1 : 1) * (5 + R() * 2.5); add(R() < 0.5 ? "dig" : "throw", x, z, z > 0 ? Math.PI : 0); }
    // at the heaps: filling and lifting baskets; dressing stone at the block stacks
    for (const fx of HEAPX) for (let k = 0; k < 5; k++) add(k % 2 ? "lift" : "throw", fx + 3 + (R() - 0.5) * 7, -29 + (R() - 0.5) * 5, R() * 6.3);
    for (let i = 0; i < 50; i++) add("hammer", -90 + R() * 150, -37 - R() * 6, R() * 6.3);
    // the field beyond: more files coming and going toward the huts and quarry road
    for (let i = 0; i < 140; i++) { const back = R() < 0.5; add(back ? "walk" : "carry", -110 + R() * 150, -42 - R() * 12, back ? Math.PI + (R() - 0.5) * 0.4 : (R() - 0.5) * 0.4); }
    return out.slice(0, 300);
  }, [seen]);
  const heaps = useMemo(() => HEAPX.flatMap((x, i) => pilePts([x + 3, crowdH(x + 3, -29), -29], 2.6, 1.4, 240, 40 + i, 0.14, 0.32)), []);
  const blocks = useMemo(() => [-62, -40, -18, 4, 26].flatMap((x, i) => stackBlocks([x, crowdH(x, -40), -40], 2, 3, 2, 0.9, 0.5, 0.6, 20 + i, 0.1 * i)), []);
  // the labour lines beyond: rows of huts, kilns, palms (along the view, 110-170 m out)
  const huts = useMemo(() => { const R = rnd(8), out: [number, number, number, number][] = []; for (let i = 0; i < 110 && out.length < 60; i++) { const d = 150 + R() * 55, l = (R() - 0.5) * (d * 0.42), x = cam[0] - 0.606 * d + 0.795 * l, z = cam[2] - 0.795 * d - 0.606 * l; if (z > -88) continue; out.push([x, crowdH(x, z) - 0.1, z, 1.4 + R() * 0.6]); } return out; }, [cam]);
  const palms = useMemo(() => { const R = rnd(14), out: [number, number, number, number][] = []; for (let i = 0; i < 34; i++) { const d = 200 + R() * 120, l = (R() - 0.5) * (d * 0.5), x = cam[0] - 0.606 * d + 0.795 * l, z = cam[2] - 0.795 * d - 0.606 * l; out.push([x, crowdH(x, z), z, 15 + R() * 8]); } return out; }, [cam]);
  const broad = useMemo(() => { const R = rnd(15), out: [number, number, number, number][] = []; for (let i = 0; i < 40; i++) { const d = 205 + R() * 140, l = (R() - 0.5) * (d * 0.5), x = cam[0] - 0.606 * d + 0.795 * l, z = cam[2] - 0.795 * d - 0.606 * l; out.push([x, crowdH(x, z), z, 15 + R() * 7]); } return out; }, [cam]);
  const grass = useMemo(() => { const R = rnd(3), out: number[][] = []; for (let i = 0; i < 300; i++) { const x = -120 + R() * 200, z = 30 + R() * 60; out.push([x, crowdH(x, z) - 0.02, z, 0.5 + R() * 0.7]); } return out; }, []);
  const chips = useMemo(() => { const R = rnd(5), out: number[][] = []; for (let i = 0; i < 1400; i++) { const x = -70 + R() * 120, z = -34 + R() * 26; out.push([x, crowdH(x, z), z, 0.04 + R() * R() * 0.12]); } return out; }, []);
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, -12, 0, -22]} az={-0.55} span={70} sun={3.6} exposure={0.72} minEl={0.42} env={0.6} />
      <Terrain h={crowdH} x0={-95} x1={75} z0={-82} z1={45} dx={0.45} m={m.sand} col={col} />
      <Terrain h={crowdH} x0={-700} x1={700} z0={-700} z1={-80} dx={2} m={m.sand} col={col} />
      <ShapeWater a={ka} y={CW} outline={[[-700, -80], [700, -80], [700, -50], [-700, -50]]} t={t} color="#5E6E70" distortion={1.2} size={1.1} speed={0.8} dir={[1, 0.2]} env={0.4} rough={0.4} />
      <FlowRibbon pts={Array.from({ length: 30 }, (_, i) => { const x = -200 + i * 14; return [x, chZ(x)] as [number, number]; })} y={CW + 0.01} w={11} t={t} speed={1.2} lines={0.4} lace={0.1} />
      <Terrain h={crowdH} x0={-700} x1={700} z0={43} z1={700} dx={4} m={m.sand} col={col} />
      <Terrain h={crowdH} x0={-700} x1={-93} z0={-82} z1={45} dx={4} m={m.sand} col={col} />
      <Terrain h={crowdH} x0={73} x1={700} z0={-82} z1={45} dx={4} m={m.sand} col={col} />
      {/* wells being sunk in the trench: brick rings at different heights */}
      {wells.map((w, i) => <mesh key={i} geometry={wellGeo} material={m.brick} position={[w.x, w.top - 1, (i % 3 - 1) * 0.3]} castShadow receiveShadow />)}
      <Rocks pts={heaps} m={m.rough} seed={12} />
      <Rocks pts={chips} m={m.rough} seed={13} flat={0.55} />
      <Blocks b={blocks} m={m.stone} />
      {[-40, -20, 5, 25].map((x, i) => <HeadBasket key={i} p={[x, crowdH(x, -6.5), -6.5]} m={m.w} stone={i % 2 === 0} tilt={[0.3 * (i % 2), 0.2]} />)}
      <Men list={people} t={t} w={m.w} />
      {/* bullock carts bringing stone and lime in along the field */}
      {([[-20, -31, Math.PI / 2], [-30, -47, -0.3], [-12, -52, 0.2], [-44, -50, -Math.PI / 2], [-4, -36, 2.5]] as number[][]).map(([x, z, r], i) => <Model key={i} name="dowleswaram/models/bullock_cart" force L={5.2} p={[x, crowdH(x, z), z]} ry={r} />)}
      {/* the labour huts and lime kilns beyond, smoking; palms */}
      {huts.map(([x, y, z, r], i) => <Hut key={i} p={[x, y, z]} r={r} ry={i * 1.3} m={m} />)}
      <LimeKiln p={[-40, crowdH(-40, -96), -96]} m={m} t={t} seed={1} />
      <LimeKiln p={[-66, crowdH(-66, -92), -92]} m={m} t={t} seed={2} />
      <LimeKiln p={[-28, crowdH(-28, -114), -114]} m={m} t={t} seed={3} />
      <TreeLine palms={palms} broad={broad} />
      <Grass at={grass} m={m.grass} />
      {/* dust over the field, kicked up by thousands of feet */}
      <Plume p={[-10, 0.3, -12]} t={t} n={90} rise={3} spread={60} size={9} life={9} wind={[3, 0, -1]} color="#E6D2B0" opacity={0.08} seed={81} />
      <Plume p={[-20, 0.3, -32]} t={t + 3} n={60} rise={4} spread={50} size={10} life={10} wind={[3, 0, -1]} color="#E6D2B0" opacity={0.07} seed={82} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} material={m.bed}><planeGeometry args={[4000, 4000]} /></mesh>
    </>
  );
};
void THREE;
