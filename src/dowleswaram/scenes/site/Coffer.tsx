// Dry season: a temporary bund of sand and earth, faced with grass-and-bamboo mats held by a line of driven stakes and
// a course of sand bags, curves out from the left bank across the channel and back, enclosing a dry work pit. The
// river is held outside it and turned along its face; inside, the pit is dug down below the water and wells are sunk
// in a trench along the line of the anicut, a lever-lift bailing the seepage over the bund.
// Facts: work only in the dry season; temporary bunds of earth, sand bags, mats and stone turned the river aside so
// the masonry could be built in the dry. Bund shape, sizes, levels, the lever-lift and the crowd are illustrative.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../steel/kit";
import { Plume } from "../../../steel/life";
import { KalLight } from "../../../kaleshwaram/env";
import { SceneProps } from "../../kit";
import { Action } from "./people";
import { ringGeo } from "../section/parts";
import { HeadBasket, Pole, Rocks, pilePts } from "../works/common";
import { FlowRibbon, Torrent } from "./water";
import { Bags, CLOTH, Grass, Lanka, Men, ManP, TreeLine, treeBand, P3, Poly2, ShapeWater, TURB, Terrain, densify, matMaterial, sdLine, ss, useSiteMats } from "./common";

export const W = 0.55, TOP = 1.8, HW = 1.3, SLOPE = 1.6, PIT = -0.9, LINE_Z = 25;
// the bund's centre line (it starts and ends on the high left bank, x < -52)
const CTRL: Poly2 = [[-62, -3], [-30, -9.5], [-5, -10.5], [14, -5.5], [24, 8], [27.5, 28], [22, 46], [5, 54.5], [-25, 55.5], [-62, 52]];
export const BUND = densify(CTRL, 0.5);
const LOOP: Poly2 = [...BUND, [-66, 52], [-66, -3]];
function inside(x: number, z: number) {
  let c = false; for (let i = 0, j = LOOP.length - 1; i < LOOP.length; j = i++) { const [xi, zi] = LOOP[i], [xj, zj] = LOOP[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; }
  return c;
}
const OUT = Math.sign(sdLine(BUND, 0, -40));   // the water side of the bund
// the low-water channel: it comes down the bed from upstream, runs into the bund's arc and is turned along its face,
// down the outside of the right leg and on downstream; everywhere else the bed is bare sandbank above the water
export const CH = densify([[-10, -220], [-10, -90], [-7, -38], [2, -25], [18, -16], [32, -3], [39, 16], [41, 40], [39, 70], [37, 120], [40, 230], [60, 320], [265, 395], [282, 470], [286, 650]], 1.0);
const CH_HW = 12, POOL: [number, number, number] = [-2, -22, 12.5];
// a drain cut below the pit floor: from the well trench to a sump at the downstream toe, bailed over the bund
export const DITCH = densify([[-6, LINE_Z + 2.6], [2, 34], [8, 40], [10, 44.2]], 0.5), SUMP: [number, number] = [10, 44.6];
export function cofferH(x: number, z: number) {
  const sd = sdLine(BUND, x, z), d = Math.abs(sd), inn = inside(x, z);
  const ripple = 0.06 * Math.sin(x * 0.4 + z * 0.3) + 0.04 * Math.sin(x * 1.3 - z * 0.7);
  let base: number;
  if (inn) base = PIT + ripple + 0.15 * Math.sin(x * 0.08);
  else {
    const cd = Math.min(Math.abs(sdLine(CH, x, z)) - CH_HW, Math.hypot(x - POOL[0], z - POOL[1]) - POOL[2]);
    const bar = 0.95 + 0.12 * Math.sin(x * 0.05 + z * 0.07) + 0.05 * Math.sin(x * 0.31 - z * 0.23);
    base = -0.6 + (bar + 0.6) * ss(-0.6, 1.6, cd);
  }
  if (inn) {
    const dz = Math.abs(z - LINE_Z); base = base * ss(2.2, 3.6, dz) + (PIT - 0.7) * (1 - ss(2.2, 3.6, dz));
    const dd = Math.abs(sdLine(DITCH, x, z)), ds = Math.hypot(x - SUMP[0], z - SUMP[1]), u = Math.min(1, Math.max(0, (z - LINE_Z) / 20));
    base = Math.min(base, -1.95 - 0.25 * u + 1.2 * ss(0.5, 1.4, dd), -2.4 + 1.6 * ss(1.2, 2.2, ds));
  }
  // the high sandbanks: left bank and the far bar beyond the channel
  const bank = 1.4 + 0.15 * Math.sin(z * 0.11);
  base = base + (bank - base) * ss(-50, -58, x);
  base = base + (1.1 - base) * ss(70, 90, x);
  // the river's true banks, far out on either side
  base = base + (2.6 - base) * Math.max(ss(-232, -250, x), ss(292, 310, x));
  const bund = TOP - Math.max(0, d - HW) / SLOPE + 0.04 * Math.sin(x * 2.1 + z * 1.7);
  return Math.max(base, bund);
}
const col = (x: number, z: number, y: number) => { const wet = y < 0.3 && inside(x, z) ? 0.15 : 1 - ss(0.5, 0.92, y), bank = Math.max(ss(-236, -248, x), ss(296, 308, x)) * 0.75; const k = 1 - 0.38 * wet; return [k * (1 - 0.3 * bank), k * (0.95 - 0.22 * bank), k * (0.88 - 0.36 * bank)]; };
// point at distance d from the bund line (toward the water for d > 0), at arc index i
function off(i: number, d: number): [number, number] {
  const a = BUND[Math.max(0, i - 1)], b = BUND[Math.min(BUND.length - 1, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], L = Math.hypot(tx, tz);
  // left normal of the direction of travel, then flipped to the water side
  const nx = -tz / L, nz = tx / L, s = Math.sign(sdLine(BUND, BUND[i][0] + nx * 3, BUND[i][1] + nz * 3)) === OUT ? 1 : -1;
  return [BUND[i][0] + nx * d * s, BUND[i][1] + nz * d * s];
}
// the signed distance to the bund line sampled once on a 0.5 m grid over the near water (bilinear lookup)
const NX0 = -70, NX1 = 75, NZ0 = -45, NZ1 = 70;
function sdField() {
  const d = 0.5, nx = Math.round((NX1 - NX0) / d) + 1, nz = Math.round((NZ1 - NZ0) / d) + 1, a = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = NX0 + i * d, z = NZ0 + j * d; a[j * nx + i] = inside(x, z) && x > -60 ? -Math.abs(sdLine(BUND, x, z)) * OUT : Math.abs(sdLine(BUND, x, z)) * OUT; }
  return (x: number, z: number) => {
    const fx = Math.min(nx - 1.001, Math.max(0, (x - NX0) / d)), fz = Math.min(nz - 1.001, Math.max(0, (z - NZ0) / d)), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    return (a[j * nx + i] * (1 - u) + a[j * nx + i + 1] * u) * (1 - v) + (a[(j + 1) * nx + i] * (1 - u) + a[(j + 1) * nx + i + 1] * u) * v;
  };
}
const nearest = (x: number, z: number) => { let bi = 0, bd = 1e9; BUND.forEach(([bx, bz], i) => { const dd = Math.hypot(bx - x, bz - z); if (dd < bd) { bd = dd; bi = i; } }); return bi; };

// the mat facing on the water side: strips of matting from the top edge down under the water
const MatFace: React.FC<{ i0: number; i1: number; mat: THREE.Material }> = ({ i0, i1, mat }) => {
  const geo = useMemo(() => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [], R = rnd(3), D = [HW - 0.15, HW + 0.6, HW + 1.4, HW + 2.2, HW + 3.0];
    let v0 = 0;
    for (let i = i0; i < i1; i += 6) {
      const j1 = Math.min(i1, i + 6), base = pos.length / 3, lift = 0.03 + R() * 0.03;
      for (let j = i; j <= j1; j++) {
        D.forEach((d, k) => { const [x, z] = off(j, d + (j === j1 ? 0 : 0)); pos.push(x, cofferH(x, z) + lift + (k === 0 ? 0.05 : 0), z); uv.push((j - i) * 0.5 / 1.2 + v0, d / 1.2); });
      }
      const n = j1 - i, K = D.length;
      for (let a = 0; a < n; a++) for (let k = 0; k < K - 1; k++) { const p = base + a * K + k, q = p + K; idx.push(p, q, p + 1, p + 1, q, q + 1); }
      v0 += 0.37;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }, [i0, i1]);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
};

export const CofferScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const m = useSiteMats(sa, dt);
  const mats = useMemo(() => ({ face: matMaterial(m, [0.55, 0.55], "#E8DCC4"), wet: matMaterial(m, [0.55, 0.55], "#8A7C64", 0.85) }), [m]);
  const N = BUND.length, iChain = nearest(-5, -10.5);
  const stakes = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.05, 0.06, 1.5, 7); g.translate(0, 0.25, 0);
    const im = new THREE.InstancedMesh(g, m.bark, N), o = new THREE.Object3D(), R = rnd(5); let n = 0;
    for (let i = 0; i < N - 4; i += 2) { const [x, z] = off(i, HW - 0.05); o.position.set(x, TOP - 0.2, z); o.rotation.set((R() - 0.5) * 0.15, R() * 6, (R() - 0.5) * 0.15); o.updateMatrix(); im.setMatrixAt(n++, o.matrix); }
    im.count = n; im.castShadow = true; im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); return im;
  }, [m, N]);
  // two courses of sand bags along the water edge of the top, over the upstream arc
  const bags = useMemo(() => { const out: number[][] = []; for (let i = nearest(-16, -10); i < nearest(24, 8); i += 1) { const [x, z] = off(i, HW - 0.45), a = Math.atan2(BUND[i + 1][0] - BUND[i][0], BUND[i + 1][1] - BUND[i][1]); out.push([x, TOP - 0.05, z, a + Math.PI / 2]); if (i % 2) { const [x2, z2] = off(i, HW - 0.5); out.push([x2, TOP + 0.15, z2, a + Math.PI / 2]); } } return out; }, []);
  // the wells sunk in the trench along the anicut line, at different stages; the shear-legs over one
  const wellGeo = useMemo(() => ringGeo(0.92, 0.66, 1, 0, Math.PI * 2, 40), []);
  const wells = useMemo(() => { const R = rnd(9), out: { x: number; top: number }[] = []; for (let x = -48; x < 16; x += 2.4) out.push({ x, top: PIT - 0.55 + R() * 1.0 }); return out; }, []);
  const people = useMemo(() => {
    const R = rnd(17), out: ManP[] = [];
    const tint = () => ({ dhoti: CLOTH[Math.floor(R() * 5)], turban: TURB[Math.floor(R() * TURB.length)] });
    const add = (a: Action, x: number, y: number, z: number, ry: number, ph = R()) => out.push({ a, at: [x, y, z], ry, seed: out.length + 3, phase: ph, tint: tint() });
    // the chain on the bund top: baskets of sand passed along, each man half a beat behind the last
    for (let k = 0; k < 9; k++) {
      const i = iChain - 14 + k * 3, [x, z] = off(i, (k % 2 ? 0.25 : -0.2)), [xo, zo] = off(i, 3);
      add("lift", x, TOP, z, Math.atan2(xo - x, zo - z) + (k % 2 ? 0.5 : -0.5), k * 0.11);
    }
    // carriers bringing sand along the top from the bank, walking back empty
    for (let k = 0; k < 7; k++) { const i = iChain - 24 - k * 5, [x, z] = off(i, -0.4), a = Math.atan2(BUND[i + 1][0] - BUND[i][0], BUND[i + 1][1] - BUND[i][1]); add(k % 2 ? "walk" : "carry", x, TOP, z, k % 2 ? a + Math.PI : a); }
    for (let k = 0; k < 6; k++) { const i = iChain + 18 + k * 6, [x, z] = off(i, -0.3), a = Math.atan2(BUND[i + 1][0] - BUND[i][0], BUND[i + 1][1] - BUND[i][1]); add(k % 2 ? "carry" : "walk", x, TOP, z, k % 2 ? a : a + Math.PI); }
    // driving stakes and laying mats at the water edge
    for (const k of [6, 13]) { const [x, z] = off(iChain + k, HW - 0.6), [xo, zo] = off(iChain + k, 3); add("hammer", x, TOP, z, Math.atan2(xo - x, zo - z)); }
    { const [x, z] = off(iChain + 9, HW - 0.7), [xo, zo] = off(iChain + 9, 3); add("pull", x, TOP, z, Math.atan2(x - xo, z - zo)); }
    // in the pit: diggers at the trench and in the wells, carriers taking the spoil up to the bank, men at the lift
    for (let i = 0; i < 26; i++) { const x = -50 + R() * 66, z = LINE_Z + (R() - 0.5) * 4; add("dig", x, cofferH(x, z), z, R() * 6.3); }
    for (let i = 0; i < 18; i++) { const x = -48 + R() * 60, z = LINE_Z - 6 - R() * 18; add(R() < 0.5 ? "carry" : "walk", x, cofferH(x, z), z, R() < 0.5 ? -Math.PI / 2 + (R() - 0.5) * 0.4 : Math.PI / 2 + (R() - 0.5) * 0.4); }
    for (let i = 0; i < 8; i++) { const x = -45 + R() * 55, z = LINE_Z + 6 + R() * 12; add(R() < 0.5 ? "throw" : "lift", x, cofferH(x, z), z, R() * 6.3); }
    { const x = -48 + 9 * 2.4 + 2.9; out.push({ a: "pull", at: [x, cofferH(x, LINE_Z + 2.1), LINE_Z + 2.1], ry: Math.atan2(-2.6, -1.8), seed: 77 }); }
    return out;
  }, [iChain]);
  // spoil heaps in the pit; rough stone delivered on the bank for the masonry
  const heaps = useMemo(() => [...pilePts([-30, PIT, LINE_Z + 9], 2.2, 1.2, 160, 3, 0.12, 0.28), ...pilePts([-8, PIT, LINE_Z + 11], 2.0, 1.0, 140, 4, 0.12, 0.28), ...pilePts([-60, 1.4, 20], 3, 1.6, 240, 5, 0.14, 0.32)], []);
  // the river: held outside the bund, turned along its face
  // near the bund a real rippled surface (Torrent; inside the bund it drops out of sight under the pit), flat far water
  // around it; foam laps along the water line on the bund face
  const water = useMemo(() => ({ outline: [[-400, -500], [400, -500], [400, 600], [-400, 600]] as Poly2, holes: [[[NX0 + 0.5, NZ0 + 0.5], [NX1 - 0.5, NZ0 + 0.5], [NX1 - 0.5, NZ1 - 0.5], [NX0 + 0.5, NZ1 - 0.5]] as Poly2] }), []);
  const field = useMemo(() => sdField(), []);
  const wProf = (x: number, z: number) => { const s = field(x, z); return s * OUT < -0.2 ? -5 : W - 0.035; };
  const wAmp = (x: number, z: number) => { const d = field(x, z) * OUT; return 0.045 + 0.08 * Math.exp(-Math.pow((d - 3.6) / 2.0, 2)); };
  const wFoam = (x: number, z: number) => { const d = field(x, z) * OUT; return 1.1 * Math.exp(-Math.pow((d - 3.35) / 1.0, 2)) + 0.18 * Math.exp(-Math.pow((d - 5.2) / 1.8, 2)); };
  const flowPath = useMemo(() => CH.filter((_, i) => i % 3 === 0).filter(([, z]) => z > -120 && z < 140), []);
  const facePath = useMemo(() => { const out: Poly2 = []; for (let i = nearest(-10, -10.5); i < nearest(24, 50); i += 4) out.push(off(i, HW + 3.2)); return out; }, []);
  const ditchWater = useMemo(() => { const L: Poly2 = [], R: Poly2 = []; for (let i = 0; i < DITCH.length; i++) { const a = DITCH[Math.max(0, i - 1)], b = DITCH[Math.min(DITCH.length - 1, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz); L.push([DITCH[i][0] - tz / l * 0.35, DITCH[i][1] + tx / l * 0.35]); R.push([DITCH[i][0] + tz / l * 0.35, DITCH[i][1] - tx / l * 0.35]); } return [...L, ...R.reverse()]; }, []);
  const leverAt: [number, number] = [8, 41];
  // trees only on the true banks (and the lankas), 15-25 m
  const banks = useMemo(() => ({ palms: [...treeBand(-262, -500, -262, 600, 50, () => 2.5, 15, 23, 6, 24), ...treeBand(330, -500, 330, 600, 40, () => 2.5, 15, 23, 7, 24)], broad: [...treeBand(-268, -500, -268, 600, 70, () => 2.5, 15, 22, 8, 26), ...treeBand(336, -500, 336, 600, 60, () => 2.5, 15, 22, 9, 26)] }), []);
  const grass = useMemo(() => { const R = rnd(2), out: number[][] = []; for (let i = 0; i < 260; i++) { const x = R() < 0.5 ? -56 - R() * 40 : 78 + R() * 60, z = -80 + R() * 200; out.push([x, cofferH(x, z) - 0.02, z, 0.5 + R() * 0.8]); } return out; }, []);
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, -6, 0, 10]} az={-0.7} span={60} sun={3.8} exposure={0.8} minEl={0.38} env={0.6} />
      <Terrain h={cofferH} x0={-80} x1={60} z0={-72} z1={70} dx={0.35} m={m.sand} col={col} />
      <Terrain h={cofferH} x0={-600} x1={600} z0={-600} z1={-70} dx={3} m={m.sand} col={col} />
      <Terrain h={cofferH} x0={-600} x1={600} z0={68} z1={600} dx={3} m={m.sand} col={col} />
      <Terrain h={cofferH} x0={-600} x1={-78} z0={-72} z1={70} dx={3} m={m.sand} col={col} />
      <Terrain h={cofferH} x0={58} x1={600} z0={-72} z1={70} dx={3} m={m.sand} col={col} />
      <ShapeWater a={ka} y={W} outline={water.outline} holes={water.holes} t={t} color="#6E715A" distortion={1.3} size={1.1} speed={0.9} dir={[0.45, 0.9]} env={0.35} rough={0.42} />
      <Torrent normals={ka.normals} x0={NX0} x1={NX1} z0={NZ0} z1={NZ1} nx={300} nz={250} prof={wProf} amp={wAmp} foam={wFoam} t={t} speed={0.3} scale={0.45} color="#6E715A" foamColor="#EEEBE2" seed={4} rough={0.42} env={0.38} sharp={0.9} shade={0.6} foamK={1} />
      {/* seepage standing in the bottom of the trench */}
      <ShapeWater a={ka} y={PIT - 0.62} outline={[[-52, LINE_Z - 2.6], [18, LINE_Z - 2.6], [18, LINE_Z + 2.6], [-52, LINE_Z + 2.6]]} t={t} color="#4E4C3A" distortion={0.4} size={1.5} speed={0.05} />
      {/* the current turned along the bund face: drifting lines, lace foam against the mats, chop off the arc */}
      <FlowRibbon pts={flowPath} y={W + 0.06} w={19} t={t} speed={1.6} lines={0.55} lace={0.22} seed={2} />
      <FlowRibbon pts={facePath} y={W + 0.065} w={3.4} t={t} speed={1.3} lines={0.45} lace={0.85} seed={5} edgeL={0.7} edgeR={0.7} />
      {/* seepage running down the drain to the sump */}
      <ShapeWater a={ka} y={-1.95} outline={ditchWater} t={t} color="#5E5A44" distortion={0.5} size={2} speed={0.3} />
      <ShapeWater a={ka} y={-2.05} outline={Array.from({ length: 16 }, (_, i) => [SUMP[0] + Math.cos(i / 16 * 6.283) * 1.5, SUMP[1] + Math.sin(i / 16 * 6.283) * 1.5] as [number, number])} t={t} color="#5A5642" distortion={0.4} size={2} speed={0.1} />
      {/* the bund: mats on the water face, stakes along the edge, sand bags on the arc */}
      <MatFace i0={nearest(-16, -10)} i1={nearest(23, 47)} mat={mats.face} />
      <primitive object={stakes} />
      <Bags at={bags} m={m.bag} />
      {/* a mat roll waiting on the top, another half unrolled down the face */}
      {(() => { const i = iChain + 9, [x, z] = off(i, 0.2), a = Math.atan2(BUND[i + 1][0] - BUND[i][0], BUND[i + 1][1] - BUND[i][1]); return <mesh position={[x, TOP + 0.3, z]} rotation={[0, a, Math.PI / 2]} material={mats.face} castShadow><cylinderGeometry args={[0.3, 0.3, 2.6, 18]} /></mesh>; })()}
      {[iChain + 2, iChain + 15].map((i, k) => { const [x, z] = off(i, -0.6); return <HeadBasket key={k} p={[x, TOP, z]} m={m.w} stone={false} tilt={[0.3 * k, 0.1]} />; })}
      {/* wells sinking in the trench; a shear-legs and rope over one */}
      {wells.map((w, i) => <mesh key={i} geometry={wellGeo} material={m.brick} position={[w.x, w.top - 1, LINE_Z]} castShadow receiveShadow />)}
      <group position={[wells[9].x, PIT - 0.4, LINE_Z]}>
        {[0, 2.1, 4.2].map((a, i) => <Pole key={i} a={[Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9]} b={[0, 4.4, 0]} r={0.08} r2={0.06} m={m.bark} />)}
        <Pole a={[0, 4.4, 0]} b={[0, 0.9 + 0.6 * Math.sin(t * 1.2), 0]} r={0.015} m={m.rope} />
        <Pole a={[0, 4.4, 0]} b={[2.6, 1.1, 1.8]} r={0.015} m={m.rope} />
      </group>
      {/* the lever-lift (picottah) bailing seepage from a sump over the bund */}
      <group position={[leverAt[0], PIT, leverAt[1]]}>
        <Pole a={[0, 0, 0]} b={[0, 3.6, 0]} r={0.12} m={m.bark} />
        {(() => { const ang = 0.35 * Math.sin(t * 1.1); const L = 7.5, p0 = new THREE.Vector3(0, 3.6, 0), d = new THREE.Vector3(Math.cos(ang) * 0.5, Math.sin(ang), Math.cos(ang) * 0.86).normalize(); const a = p0.clone().addScaledVector(d, -L * 0.35), b = p0.clone().addScaledVector(d, L * 0.65); return <>
          <Pole a={a.toArray() as P3} b={b.toArray() as P3} r={0.07} m={m.bark} />
          <mesh position={a.toArray()} material={m.rough} castShadow><icosahedronGeometry args={[0.35, 1]} /></mesh>
          <Pole a={b.toArray() as P3} b={[b.x, b.y - 2.2, b.z]} r={0.012} m={m.rope} />
          <mesh position={[b.x, b.y - 2.35, b.z]} material={m.iron} castShadow><cylinderGeometry args={[0.2, 0.15, 0.3, 12]} /></mesh>
        </>; })()}
      </group>
      <Men list={people} t={t} w={m.w} />
      <Rocks pts={heaps} m={m.rough} seed={21} />
      <TreeLine palms={banks.palms} broad={banks.broad} />
      <Lanka c={[-40, 0.55, 185]} rx={70} rz={26} h={1.5} ry={0.15} m={m} seed={3} trees={26} />
      <Lanka c={[30, 0.55, 420]} rx={220} rz={45} h={1.8} ry={-0.05} m={m} seed={4} trees={70} />
      <Lanka c={[-120, 0.55, -170]} rx={50} rz={22} h={1.3} ry={0.4} m={m} seed={5} trees={18} />
      <Grass at={grass} m={m.grass} />
      <Plume p={[-20, 0, LINE_Z]} t={t} n={40} rise={2} spread={30} size={6} life={9} wind={[2, 0, -1]} color="#E6D2B0" opacity={0.06} seed={31} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} material={m.bed}><planeGeometry args={[4000, 4000]} /></mesh>
    </>
  );
};
