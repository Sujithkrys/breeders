// Dry season, the enclosure and its dewatering (Orr 1848, Walch p.43: "large temporary dams above, and ... drainage
// canals below the site of the work"; dams of sand and clay faced with grass rollers; water baled by hand with
// swing-baskets swung by two men; no pumps). A closed ring of temporary dam stands in the middle of the river bed:
// the low-water channel is turned along its outside, a second arm passes its far side; inside, the trapped pool is
// half drained (lower than the river outside, wet sand and puddles showing), a drainage canal is cut away downstream
// through the sandbank, and two-man swing-basket teams lift the last water over the crest in two stages.
// Ring shape, sizes, levels, the bench-and-trough lift and the crowd are illustrative.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../steel/kit";
import { Plume } from "../../../steel/life";
import { KalLight } from "../../../kaleshwaram/env";
import { SceneProps } from "../../kit";
import { Action } from "./people";
import { HeadBasket, Pole, Rocks, pilePts } from "../works/common";
import { FlowRibbon, Torrent } from "./water";
import { Sparks } from "../../../steel/fx";
import { Bags, CLOTH, Grass, Lanka, Men, ManP, TreeLine, treeBand, P3, Poly2, ShapeWater, TURB, Terrain, densify, matMaterial, sdLine, ss, useSiteMats } from "./common";

export const W = 0.55, TOP = 1.8, HW = 1.3, SLOPE = 1.6, PIN = -0.9;   // river level outside; the pool inside, drawn down
// the dam's centre line: a closed ring round a stretch of the bed
const CTRL: Poly2 = [[-62, -3], [-30, -9.5], [-5, -10.5], [14, -5.5], [24, 8], [27.5, 28], [22, 46], [5, 54.5], [-25, 55.5], [-58, 52], [-74, 36], [-77, 18], [-72, 4]];
export const BUND = densify(CTRL, 0.5, true);
const LOOP: Poly2 = BUND;
function inside(x: number, z: number) {
  let c = false; for (let i = 0, j = LOOP.length - 1; i < LOOP.length; j = i++) { const [xi, zi] = LOOP[i], [xj, zj] = LOOP[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; }
  return c;
}
const OUT = Math.sign(sdLine(BUND, 0, -40));   // the water side of the bund
// the low-water channel: it comes down the bed from upstream, runs into the bund's arc and is turned along its face,
// down the outside of the right leg and on downstream; everywhere else the bed is bare sandbank above the water
export const CH = densify([[-10, -220], [-10, -90], [-7, -38], [2, -25], [18, -16], [32, -3], [39, 16], [41, 40], [39, 70], [37, 120], [40, 230], [60, 320], [265, 395], [282, 470], [286, 650]], 1.0);
const CH_HW = 12, POOL: [number, number, number] = [-12, -25, 22];
// the second arm, past the far side of the ring
export const CH2 = densify([[-14, -36], [-50, -30], [-82, -10], [-93, 20], [-90, 60], [-80, 120], [-74, 240]], 1.0);
const CH2_HW = 10;
// the drainage canal: from the low corner of the pool, through the downstream dam, away down the sandbank
export const CANAL = densify([[13, 38], [15, 44], [16, 49.5], [17, 58], [17, 100], [13, 170], [8, 260]], 0.5);
// the inside: the floor falls toward the downstream right corner, where the last of the pool lies
const floorIn = (x: number, z: number) => -0.5 - 0.85 * ss(8, 44, z) * ss(-35, 12, x) + 0.07 * Math.sin(x * 0.9 + z * 0.4) + 0.05 * Math.sin(x * 0.37 - z * 1.1) + 0.04 * Math.sin(x * 1.7);
const tangentAt = (i: number) => { const N = BUND.length, a = BUND[(i - 1 + N) % N], b = BUND[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as [number, number]; };
export function cofferH(x: number, z: number) {
  const sd = sdLine(BUND, x, z), d = Math.abs(sd), inn = inside(x, z);
  const ripple = 0.06 * Math.sin(x * 0.4 + z * 0.3) + 0.04 * Math.sin(x * 1.3 - z * 0.7);
  let base: number;
  if (inn) base = floorIn(x, z) + ripple * 0.3;
  else {
    const cd = Math.min(Math.abs(sdLine(CH, x, z)) - CH_HW, Math.abs(sdLine(CH2, x, z)) - CH2_HW, Math.hypot(x - POOL[0], z - POOL[1]) - POOL[2]);
    const bar = 0.95 + 0.12 * Math.sin(x * 0.05 + z * 0.07) + 0.05 * Math.sin(x * 0.31 - z * 0.23);
    base = -0.6 + (bar + 0.6) * ss(-0.6, 1.6, cd);
  }
  base = base + (1.1 - base) * ss(70, 90, x);
  // the river's true banks, far out on either side
  base = base + (2.6 - base) * Math.max(ss(-232, -250, x), ss(292, 310, x));
  const bund = TOP - Math.max(0, d - HW) / SLOPE + 0.04 * Math.sin(x * 2.1 + z * 1.7);
  let h = Math.max(base, bund);
  // the baling benches cut into the inner slope
  if (inn) for (const st of STATIONS) { const al = Math.abs((x - st.c[0]) * st.t[0] + (z - st.c[1]) * st.t[1]); if (al < 2.9 && d > 1.9 && d < 4.8) h = Math.min(h, 0.45 + 0.6 * (1 - ss(1.9, 2.15, d)) + 2 * ss(2.5, 2.9, al)); }
  // the drainage canal, cut through the dam and the sandbank beyond
  if (z > 36) { const dc = Math.abs(sdLine(CANAL, x, z)); if (dc < 3) h = Math.min(h, -1.35 + 2.6 * ss(0.9, 2.4, dc)); }
  return h;
}
const col = (x: number, z: number, y: number) => { const wet = y < 0.2 && inside(x, z) ? 0.75 - 0.45 * ss(-0.75, -0.45, y) : 1 - ss(0.5, 0.92, y), bank = Math.max(ss(-236, -248, x), ss(296, 308, x)) * 0.75; const k = 1 - 0.38 * wet; return [k * (1 - 0.3 * bank), k * (0.95 - 0.22 * bank), k * (0.88 - 0.36 * bank)]; };
// point at distance d from the bund line (toward the water for d > 0), at arc index i
function off(i: number, d: number): [number, number] {
  const N = BUND.length; i = ((i % N) + N) % N;
  const a = BUND[(i - 1 + N) % N], b = BUND[(i + 1) % N], tx = b[0] - a[0], tz = b[1] - a[1], L = Math.hypot(tx, tz);
  // left normal of the direction of travel, then flipped to the water side
  const nx = -tz / L, nz = tx / L, s = Math.sign(sdLine(BUND, BUND[i][0] + nx * 3, BUND[i][1] + nz * 3)) === OUT ? 1 : -1;
  return [BUND[i][0] + nx * d * s, BUND[i][1] + nz * d * s];
}
// the signed distance to the bund line sampled once on a 0.5 m grid over the near water (bilinear lookup)
const NX0 = -100, NX1 = 75, NZ0 = -45, NZ1 = 70;
function sdField() {
  const d = 0.5, nx = Math.round((NX1 - NX0) / d) + 1, nz = Math.round((NZ1 - NZ0) / d) + 1, a = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = NX0 + i * d, z = NZ0 + j * d; a[j * nx + i] = inside(x, z) ? -Math.abs(sdLine(BUND, x, z)) * OUT : Math.abs(sdLine(BUND, x, z)) * OUT; }
  return (x: number, z: number) => {
    const fx = Math.min(nx - 1.001, Math.max(0, (x - NX0) / d)), fz = Math.min(nz - 1.001, Math.max(0, (z - NZ0) / d)), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    return (a[j * nx + i] * (1 - u) + a[j * nx + i + 1] * u) * (1 - v) + (a[(j + 1) * nx + i] * (1 - u) + a[(j + 1) * nx + i + 1] * u) * v;
  };
}
const nearest = (x: number, z: number) => { let bi = 0, bd = 1e9; BUND.forEach(([bx, bz], i) => { const dd = Math.hypot(bx - x, bz - z); if (dd < bd) { bd = dd; bi = i; } }); return bi; };
// two baling stations on the inner face of the right leg; at each, a lower team lifts from the pool into a timber
// trough on a bench cut into the slope, an upper team lifts from the trough over the crest into the river outside
type Station = { i: number; c: [number, number]; t: [number, number]; n: [number, number] };
const STATIONS: Station[] = [nearest(26.4, 33), nearest(25.0, 40.5)].map((i) => { const c = BUND[i], t = tangentAt(i), p = off(i, -1), n: [number, number] = [p[0] - c[0], p[1] - c[1]]; return { i, c, t, n }; });
type Team = { men: [P3, P3]; ry: [number, number]; a: P3; b: P3; ph: number; pour: [number, number] };
const at = (st: Station, d: number, along: number): [number, number] => [st.c[0] + st.n[0] * d + st.t[0] * along, st.c[1] + st.n[1] * d + st.t[1] * along];
const TEAMS: Team[] = STATIONS.flatMap((st, si) => {
  const mk = (dMen: number, yMen: number | null, da: number, ya: number, db: number, yb: number, ph: number): Team => {
    const p1 = at(st, dMen, 1.25), p2 = at(st, dMen, -1.25), A = at(st, da, 0), B = at(st, db, 0);
    return { men: [[p1[0], yMen ?? cofferH(p1[0], p1[1]), p1[1]], [p2[0], yMen ?? cofferH(p2[0], p2[1]), p2[1]]], ry: [Math.atan2(-st.t[0], -st.t[1]), Math.atan2(st.t[0], st.t[1])], a: [A[0], ya, A[1]], b: [B[0], yb, B[1]], ph, pour: [-st.n[0], -st.n[1]] };
  };
  return [mk(5.35, null, 6.7, PIN - 0.05, 4.0, 0.78, 0.35 + si * 0.4), mk(3.05, 0.45, 4.0, 0.62, -0.7, 2.4, 0.8 + si * 0.25)];
});
// the swing basket's place on its arc: 0 = scooping at a, 1 = flinging at b
const swingS = (t: number, ph: number) => 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 2.3 + ph * 6.283);
const SwingTeams: React.FC<{ t: number; m: ReturnType<typeof useSiteMats> }> = ({ t, m }) => {
  const basket = useMemo(() => { const g = new THREE.CylinderGeometry(0.34, 0.2, 0.3, 18, 1, true); g.translate(0, 0.15, 0); return g; }, []);
  const water = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6A6C58", roughness: 0.25, envMapIntensity: 0.6 }), []);
  return <>{TEAMS.map((tm, k) => {
    const s = swingS(t, tm.ph), P = new THREE.Vector3(...tm.a).lerp(new THREE.Vector3(...tm.b), s); P.y += 0.6 * Math.sin(Math.PI * s);
    const tilt = 1.7 * ss(0.72, 1, s), full = s < 0.8, axis = new THREE.Vector3(-tm.pour[1], 0, tm.pour[0]);
    const q = new THREE.Quaternion().setFromAxisAngle(axis, -tilt);
    const rim = (side: number): P3 => { const dx = tm.men[side][0] - P.x, dz = tm.men[side][2] - P.z, l = Math.hypot(dx, dz); return [P.x + (dx / l) * 0.3, P.y + 0.28, P.z + (dz / l) * 0.3]; };
    const hand = (side: number, o: number): P3 => { const mp = tm.men[side], f = [Math.sin(tm.ry[side]), Math.cos(tm.ry[side])]; return [mp[0] + f[0] * 0.38 + f[1] * o, mp[1] + 1.02, mp[2] + f[1] * 0.38 - f[0] * o]; };
    return (
      <group key={k}>
        <group position={P} quaternion={q}>
          <mesh geometry={basket} material={m.w.basket} castShadow />
          {full ? <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]} material={water}><circleGeometry args={[0.3, 16]} /></mesh> : null}
        </group>
        {[0, 1].map((side) => [-0.14, 0.14].map((o) => <Pole key={`${side}${o}`} a={hand(side, o)} b={rim(side)} r={0.011} m={m.rope} />))}
        {s > 0.74 ? <Sparks p={[P.x + tm.pour[0] * 0.3, P.y + 0.2, P.z + tm.pour[1] * 0.3]} dir={[tm.pour[0], 0.25, tm.pour[1]]} t={t + k * 0.3} n={220} speed={1.7} spread={0.3} life={0.75} size={0.045} seed={k + 40} color="#C4CABA" /> : null}
      </group>
    );
  })}</>;
};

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
    // the swing-basket teams (two men to a basket, facing each other, hauling on its ropes)
    TEAMS.forEach((tm, k) => tm.men.forEach((p, j) => out.push({ a: "pull", at: p, ry: tm.ry[j], seed: 120 + k * 2 + j, phase: tm.ph + j * 0.5, prop: false, tint: tint() })));
    // diggers deepening the drainage canal from its banks; carriers taking the spoil off
    for (let k = 0; k < 6; k++) { const z = 60 + k * 4.5, sx = k % 2 ? 2.7 : -2.7, x = 17 + sx; add("dig", x, cofferH(x, z), z, sx > 0 ? -Math.PI / 2 : Math.PI / 2); }
    for (let k = 0; k < 5; k++) { const z = 62 + k * 5, x = 22 + (k % 2) * 1.6; add(k % 2 ? "walk" : "carry", x, cofferH(x, z), z, k % 2 ? Math.PI : 0); }
    // on the drained upper floor: men carrying sand up to raise the dam
    for (let i = 0; i < 9; i++) { const x = -50 + R() * 40, z = 6 + R() * 16; add(R() < 0.5 ? "carry" : "walk", x, cofferH(x, z), z, R() * 6.3); }
    return out;
  }, [iChain]);
  // spoil from the canal heaped on its banks
  const spoil = useMemo(() => [64, 70, 76].flatMap((z, k) => { const x = 17 + (k % 2 ? 4.2 : -4.2); return pilePts([x, cofferH(x, z), z], 1.6, 0.7, 70, 3 + k, 0.08, 0.16); }), []);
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
  const canalWater = useMemo(() => { const L: Poly2 = [], R: Poly2 = [], C = CANAL.filter(([, z]) => z > 40); for (let i = 0; i < C.length; i++) { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz); L.push([C[i][0] - tz / l * 1.2, C[i][1] + tx / l * 1.2]); R.push([C[i][0] + tz / l * 1.2, C[i][1] - tx / l * 1.2]); } return [...L, ...R.reverse()]; }, []);
  const troughs = useMemo(() => STATIONS.map((st) => { const p = at(st, 4.0, 0); return { p: [p[0], 0.45, p[1]] as P3, ry: Math.atan2(st.t[0], st.t[1]) }; }), []);
  const flowPath2 = useMemo(() => CH2.filter((_, i) => i % 3 === 0).filter(([, z]) => z > -40 && z < 200), []);
  // trees only on the true banks (and the lankas), 15-25 m
  const banks = useMemo(() => ({ palms: [...treeBand(-262, -500, -262, 600, 50, () => 2.5, 15, 23, 6, 24), ...treeBand(330, -500, 330, 600, 40, () => 2.5, 15, 23, 7, 24)], broad: [...treeBand(-268, -500, -268, 600, 70, () => 2.5, 15, 22, 8, 26), ...treeBand(336, -500, 336, 600, 60, () => 2.5, 15, 22, 9, 26)] }), []);
  const grass = useMemo(() => { const R = rnd(2), out: number[][] = []; for (let i = 0; i < 400; i++) { const x = R() < 0.5 ? -110 - R() * 60 : 62 + R() * 60, z = -80 + R() * 200, y = cofferH(x, z); if (y < W + 0.2) continue; out.push([x, y - 0.02, z, 0.5 + R() * 0.8]); } return out; }, []);
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, -6, 0, 10]} az={-0.7} span={60} sun={3.8} exposure={0.8} minEl={0.38} env={0.6} />
      <Terrain h={cofferH} x0={-80} x1={60} z0={-72} z1={70} dx={0.35} m={m.sand} col={col} />
      <Terrain h={cofferH} x0={-600} x1={600} z0={-600} z1={-70} dx={3} m={m.sand} col={col} />
      <Terrain h={cofferH} x0={-600} x1={600} z0={68} z1={600} dx={3} m={m.sand} col={col} />
      <Terrain h={cofferH} x0={-600} x1={-78} z0={-72} z1={70} dx={3} m={m.sand} col={col} />
      <Terrain h={cofferH} x0={58} x1={600} z0={-72} z1={70} dx={3} m={m.sand} col={col} />
      {/* the river all round the temporary dam (only the dam ring and the lanka stand above it) */}
      <ShapeWater a={ka} y={1.05} outline={[[-600, -600], [600, -600], [600, 600], [-600, 600]]} holes={[LOOP]} t={t} color="#5C6D72" distortion={1.1} size={1.2} speed={0.9} dir={[0.45, 0.9]} env={0.8} rough={0.24} />
      <ShapeWater a={ka} y={W} outline={water.outline} holes={water.holes} t={t} color="#6C7A78" distortion={1.3} size={1.1} speed={0.9} dir={[0.45, 0.9]} env={0.35} rough={0.42} />
      <Torrent normals={ka.normals} x0={NX0} x1={NX1} z0={NZ0} z1={NZ1} nx={340} nz={250} prof={wProf} amp={wAmp} foam={wFoam} t={t} speed={0.3} scale={0.45} color="#6C7A78" foamColor="#EEEBE2" seed={4} rough={0.42} env={0.38} sharp={0.9} shade={0.6} foamK={1} />
      {/* inside the ring: the trapped pool drawn down below the river, puddles on the wet floor */}
      <ShapeWater a={ka} y={PIN} outline={LOOP} t={t} color="#5E6C6E" distortion={0.5} size={1.6} speed={0.15} env={0.45} rough={0.3} />
      {/* the drainage canal carrying it away downstream */}
      <ShapeWater a={ka} y={-1.0} outline={canalWater} t={t} color="#5E6C6E" distortion={0.9} size={1.8} speed={1.2} env={0.45} rough={0.32} />
      <FlowRibbon pts={CANAL.filter(([, z], i) => z > 40 && i % 4 === 0)} y={-0.99} w={2.2} t={t} speed={1.4} lines={0.5} lace={0.2} seed={7} />
      {/* timber lining where the canal passes through the dam */}
      {[-1.3, 1.3].map((o) => <mesh key={o} position={[16.2 + o, -0.2, 49.6]} rotation={[0, 0.17, 0]} material={m.planks} castShadow receiveShadow><boxGeometry args={[0.12, 2.4, 6]} /></mesh>)}
      {/* the baling benches: a timber trough on each, and the swing-basket teams */}
      {troughs.map((tr, k) => <group key={k} position={tr.p} rotation={[0, tr.ry, 0]}>
        <mesh position={[0, 0.18, 0]} material={m.planks} castShadow receiveShadow><boxGeometry args={[0.95, 0.36, 1.5]} /></mesh>
        <mesh position={[0, 0.33, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.8, 1.35]} /><meshStandardMaterial color="#6A6C58" roughness={0.25} /></mesh>
      </group>)}
      <SwingTeams t={t} m={m} />
      {/* the current turned along the bund face: drifting lines, lace foam against the mats, chop off the arc */}
      <FlowRibbon pts={flowPath} y={W + 0.06} w={19} t={t} speed={1.6} lines={0.55} lace={0.22} seed={2} />
      <FlowRibbon pts={flowPath2} y={W + 0.06} w={15} t={t} speed={1.4} lines={0.45} lace={0.15} seed={3} />
      <FlowRibbon pts={facePath} y={W + 0.065} w={3.4} t={t} speed={1.3} lines={0.45} lace={0.85} seed={5} edgeL={0.7} edgeR={0.7} />
      {/* the bund: mats on the water face, stakes along the edge, sand bags on the arc */}
      <MatFace i0={0} i1={N - 2} mat={mats.face} />
      <primitive object={stakes} />
      <Bags at={bags} m={m.bag} />
      {/* a mat roll waiting on the top, another half unrolled down the face */}
      {(() => { const i = iChain + 9, [x, z] = off(i, 0.2), a = Math.atan2(BUND[i + 1][0] - BUND[i][0], BUND[i + 1][1] - BUND[i][1]); return <mesh position={[x, TOP + 0.3, z]} rotation={[0, a, Math.PI / 2]} material={mats.face} castShadow><cylinderGeometry args={[0.3, 0.3, 2.6, 18]} /></mesh>; })()}
      {[iChain + 2, iChain + 15].map((i, k) => { const [x, z] = off(i, -0.6); return <HeadBasket key={k} p={[x, TOP, z]} m={m.w} stone={false} tilt={[0.3 * k, 0.1]} />; })}
      <Men list={people} t={t} w={m.w} />
      <Rocks pts={spoil} m={m.mud} seed={21} flat={0.5} />
      <TreeLine palms={banks.palms} broad={banks.broad} />
      <Lanka c={[-40, 0.55, 185]} rx={70} rz={26} h={1.5} ry={0.15} m={m} seed={3} trees={26} />
      <Lanka c={[30, 0.55, 420]} rx={220} rz={45} h={1.8} ry={-0.05} m={m} seed={4} trees={70} />
      <Lanka c={[-120, 0.55, -170]} rx={50} rz={22} h={1.3} ry={0.4} m={m} seed={5} trees={18} />
      <Grass at={grass} m={m.grass} />
      <Plume p={[-20, 0, 20]} t={t} n={40} rise={2} spread={30} size={6} life={9} wind={[2, 0, -1]} color="#E6D2B0" opacity={0.06} seed={31} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} material={m.bed}><planeGeometry args={[4000, 4000]} /></mesh>
    </>
  );
};
