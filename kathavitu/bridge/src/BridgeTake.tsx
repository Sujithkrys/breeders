// The sea bridge film as ONE single take: one world, one clock (T = film seconds), one fixed top camera (the intro
// angle, a little wide) that only pushes in gently for the piles and the cofferdam. Nothing is ever swapped.
// The site, after the survey: ONE big rectangular platform, about 10 m back from the piles, and ONE machine on it -
// a big crawler crane that does every lift. A supply ship moors behind the platform and carries the casings, cages,
// the drill head, the bentonite plant, the concrete pump and the bearings; the crane lifts each off when it is needed.
import React from "react";
import * as THREE from "three";
import { sunDir } from "../../kaleshwaram/src/env";
import { DowLook, SceneProps } from "../../dowleswaram/src/kit";
import { Model, Person } from "../../steel/src/models";
import { Tg } from "../../steel/src/Frames";
import {
  Bars, Bearing, Bridge, Buoy, Bx, CAP_TOP, CASING_BOT, CBOT, CTOP, CX, CZB, CZF, Cage, ClimbForm, Cofferdam, Cyl, DAY, DECK_Y, FZ,
  Mats, PX, PZ, Pier, Pile, PilesBelow, PumpOut, R, SEAL_T, SEG, SPAN, Sea, SeaPlane, Seg, Segment, Stones, Trestle, Tube, V3,
  VibroHammer, WALL, boomSegs, useMats,
} from "./BridgeLooks";

// ---------- time helpers ----------
const cl = (x: number) => Math.max(0, Math.min(1, x));
const r = (T: number, a: number, b: number) => cl((T - a) / (b - a));
const sm = (k: number) => k * k * (3 - 2 * k);
const sr = (T: number, a: number, b: number) => sm(r(T, a, b));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const track = (keys: number[][], T: number): number[] => {
  if (T <= keys[0][0]) return keys[0].slice(1);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (T <= b[0]) { const k = sm(cl((T - a[0]) / Math.max(1e-4, b[0] - a[0]))); return a.slice(1).map((v, j) => mix(v, b[j + 1], k)); }
  }
  return keys[keys.length - 1].slice(1);
};

// ---------- the voice's sentence starts (vo-v6 with pauses) ----------
export const S = [0, 4.6, 9.12, 15.7, 21.4, 27.63, 31.92, 36.2, 41.24, 49.48, 56.77, 62.03, 70.17, 75.52, 82.75, 91.36, 97.53, 102.32, 104.74];

// ---------- layout (world metres; the bridge runs along x, the new pier stands at x = 0, z = 0) ----------
const DY = 4.5;                                              // platform deck
const PLAT = { x0: -40, x1: 40, z0: -50, z1: -14 };          // ONE platform, 80 x 36 m, its front 10 m back from the piles
const SHIP_Z = -56, SHIP_L = 64, SD = -1.6 + 0.116 * (SHIP_L / 1.9);   // the supply ship moored behind it, and its deck height
const PILES: [number, number][] = [[-6.6, -3.3], [0, -3.3], [6.6, -3.3], [6.6, 3.3], [0, 3.3], [-6.6, 3.3]];
const K = 28, REACH = 0.8 * K, TIP = DY + 1.124 * K;          // the crawler crane: hook radius and boom-tip height
// where the crane stands to put its hook on a pile: straight behind it if it can, else back and to the left
const station = ([px, pz]: [number, number]): [number, number] => { const cz = Math.min(pz - REACH * 0.7, -21); const dz = pz - cz; return [px - Math.sqrt(Math.max(0, REACH * REACH - dz * dz)), cz]; };
// what is on the ship's deck (world x, z) - the crane stands REACH in front of it to lift it off
const ON_SHIP = { casings: [-8, SHIP_Z - 2], cages: [-8, SHIP_Z + 2.5], rcd: [3, SHIP_Z - 2.5], pallet: [3, SHIP_Z + 2.5], plant: [9, SHIP_Z], pump: [9, SHIP_Z + 3.5] };
const pickAt = ([x, z]: number[]): [number, number] => [x, z + REACH];

// ---------- the schedule ----------
const SHIP_IN = [8.8, 10.2], SHIP_OUT = [74.4, 76.8];   // the ship brings the crane and the materials; takes the crane away after the bearings
const PLAT_T = [10.4, 13.6];                                 // the platform grows from the ship toward the site
const CAS = PILES.map((_, i) => (i === 0 ? { pick: 15.8, place: 17.3, drive: [17.5, 18.7] } : { pick: 18.75 + (i - 1) * 0.52, place: 19.0 + (i - 1) * 0.52, drive: [19.02 + (i - 1) * 0.52, 19.22 + (i - 1) * 0.52] }));
const RCD = { pick: 21.0, back: [30.9, 31.6] };              // the drill head: lifted onto each casing in turn, then back to the ship
const DRILL = PILES.map((_, i) => (i === 0 ? [22.2, 25.8] : [26.15 + (i - 1) * 0.94, 26.85 + (i - 1) * 0.94]));
const CAGE = PILES.map((_, i) => (i === 0 ? [32.7, 33.8] : [34.75 + (i - 1) * 0.32, 34.97 + (i - 1) * 0.32]));
const CONC = PILES.map((_, i) => (i === 0 ? [33.8, 34.65] : [34.97 + (i - 1) * 0.32, 35.07 + (i - 1) * 0.32]));
const CUT = PILES.map((_, i) => 36.6 + i * 0.2);
const BOX = { barge: [38.6, 40.6], lift: [41.0, 42.0], carry: [42.0, 44.6], lower: [45.6, 48.6], seal: [49.6, 52.2], pump: [52.4, 55.6] };
const BOX_AT: [number, number] = [54, -30];                  // the box barge, moored off the platform's right end
const CAPP = [57.0, 60.6], PIERR = [62.2, 67.6], HEAD = [67.6, 68.8];
const FLOOD = [63.0, 63.6], WCUT = [63.8, 65.6], ARMOUR = [65.8, 69.4];
const PALLET = [70.2, 71.6], BEAR = [72.0, 72.5, 73.0, 73.5];
const GLAUNCH = [74.4, 76.0];
const NSEG = 13, NOSE = 23;                                   // the gantry hoists at its nose (world x -27): the barge parks under it
const LIFT = [76.1, 78.6, 79.15, 80.7, 81.25, 81.8, 83.35, 83.9, 84.45, 86.05, 86.6, 87.15, 88.6];
const LIFTD = (i: number) => (i === 0 ? 2.4 : 0.5);
const TRIPS = [[0, 3], [3, 6], [6, 9], [9, 12], [12, 13]];
const BARGE_AWAY = [[79.7, 80.6], [82.35, 83.25], [85.05, 85.95], [87.7, 88.5]];
const GLUE = [82.4, 83.3], STRESS = [89.2, 90.2], LOWER = [90.2, 90.9], SPAN1 = 90.9;
const ADV = [91.6, 93.6], P50 = [91.6, 94.4], SPAN2 = 95.6, P100 = [93.8, 96.4];
const PAVE = [97.6, 99.8], LOAD = [100.2, 101.8];

// ---------- the crawler crane: keys [t, cx, cz, ground y, aim x, aim z, hook y] (ground = ship deck while on board) ----------
const CR: number[][] = (() => {
  const k: number[][] = [];
  const at = (t: number, cx: number, cz: number, gy: number, ax: number, az: number, hy: number) => k.push([t, cx, cz, gy, ax, az, hy]);
  const lift = (from: number[], t0: number, t1: number, hy0: number) => { const [px, pz] = pickAt(from); at(t0, px, pz, DY, from[0], from[1], SD + hy0); at(t1, px, pz, DY, from[0], from[1], TIP - 2); };
  // on the ship's deck; builds the first bay from the ship, drives on, then builds the platform toward the site
  at(0, 0, SHIP_Z, SD, 0, SHIP_Z - 20, 12); at(10.2, 0, SHIP_Z, SD, 0, SHIP_Z + 12, TIP - 8);
  at(10.9, 0, SHIP_Z, SD, 0, -40, TIP - 8); at(11.3, 0, -44, DY, 0, -30, TIP - 8);
  at(13.6, 0, -24, DY, 0, -10, TIP - 8); at(14.6, 0, -30, DY, 10, -10, 12);
  // the casings: lift one off the ship, carry it to the station, slew over the pile, lower; the vibro hammer drives it
  PILES.forEach((p, i) => {
    const c = CAS[i], [sx, sz] = station(p), [qx, qz] = pickAt(ON_SHIP.casings);
    at(c.pick - (i ? 0.1 : 0.5), qx, qz, DY, ON_SHIP.casings[0], ON_SHIP.casings[1], SD + 3);
    at(c.pick + (i ? 0.06 : 0.4), qx, qz, DY, ON_SHIP.casings[0], ON_SHIP.casings[1], TIP - 1.5);
    at(c.place - (i ? 0.06 : 0.5), sx, sz, DY, sx + 6, sz + 10, TIP - 1.5);
    at(c.place, sx, sz, DY, p[0], p[1], TIP - 1.5);
    at(c.drive[0], sx, sz, DY, p[0], p[1], TIP - 3.5);
    at(c.drive[1], sx, sz, DY, p[0], p[1], DY + 1.5 + 3.2);
  });
  // the drill head: off the ship, onto each casing in turn (held on the hook while it drills), back to the ship
  lift(ON_SHIP.rcd, RCD.pick - 0.4, RCD.pick, 2);
  PILES.forEach((p, i) => { const [a, b] = DRILL[i], [sx, sz] = station(p); at(a - (i ? 0.22 : 0.6), sx, sz, DY, p[0], p[1], DY + 9); at(a, sx, sz, DY, p[0], p[1], DY + 1.5 + 3.4); at(b, sx, sz, DY, p[0], p[1], DY + 1.5 + 3.4); at(b + 0.12, sx, sz, DY, p[0], p[1], DY + 9); });
  { const [px, pz] = pickAt(ON_SHIP.rcd); at(RCD.back[0] + 0.3, px, pz, DY, ON_SHIP.rcd[0], ON_SHIP.rcd[1], TIP - 2); at(RCD.back[1], px, pz, DY, ON_SHIP.rcd[0], ON_SHIP.rcd[1], SD + 2); }
  // the cages, the same way
  PILES.forEach((p, i) => {
    const [a, b] = CAGE[i], [sx, sz] = station(p), [qx, qz] = pickAt(ON_SHIP.cages);
    at(a - (i ? 0.2 : 0.8), qx, qz, DY, ON_SHIP.cages[0], ON_SHIP.cages[1], SD + 3);
    at(a - (i ? 0.12 : 0.45), qx, qz, DY, ON_SHIP.cages[0], ON_SHIP.cages[1], TIP - 1.5);
    at(a - (i ? 0.04 : 0.12), sx, sz, DY, p[0], p[1], TIP - 1.5); at(a, sx, sz, DY, p[0], p[1], TIP - 1.5); at(b, sx, sz, DY, p[0], p[1], DY + 3);
  });
  at(36.4, -26, -36, DY, -26, -60, 14);
  // the cofferdam: lift the box off its barge, walk it over the platform, slew it over the piles, lower it
  { const [bx, bz] = BOX_AT, cx = bx - REACH; at(BOX.lift[0] - 0.8, cx, bz, DY, bx, bz, 13 + CTOP + 0.6); at(BOX.lift[0], cx, bz, DY, bx, bz, 10.5 + CTOP + 0.6); at(BOX.lift[1], cx, bz, DY, bx, bz, TIP - 1.2);
    at(BOX.carry[1], 0, -REACH, DY, 0, 0, TIP - 1.2); at(BOX.lower[0], 0, -REACH, DY, 0, 0, TIP - 1.2); at(BOX.lower[1], 0, -REACH, DY, 0, 0, CTOP + 0.6); at(BOX.lower[1] + 0.4, 0, -REACH, DY, 0, 0, 14); }
  at(50.0, -26, -36, DY, -26, -60, 14);
  // the bearings: a pallet off the ship onto the pier head (the workers slide each bearing onto its plinth)
  lift(ON_SHIP.pallet, 69.4, PALLET[0], 1.5);
  at(70.9, 0, -REACH, DY, 0, 0, TIP - 2); at(PALLET[1], 0, -REACH, DY, 0, 0, DECK_Y - 3.6 + 1.7); at(72.2, 0, -REACH, DY, 0, 0, TIP - 2);
  // the job is done: back onto the ship, which takes it away
  at(73.2, 0, -44, DY, 0, -60, 12); at(73.9, 0, SHIP_Z, SD, 0, SHIP_Z - 20, 12); at(200, 0, SHIP_Z, SD, 0, SHIP_Z - 20, 12);
  return k.sort((a, b) => a[0] - b[0]);
})();
const craneAt = (T: number) => {
  const [cx, cz, gy, ax, az, hy] = track(CR, T), ry = Math.atan2(az - cz, -(ax - cx));
  return { cx, cz, gy, ry, hook: [cx - REACH * Math.cos(ry), hy, cz + REACH * Math.sin(ry)] as V3, tip: gy + 1.124 * K };
};
const shipX = (T: number) => 150 * (1 - sr(T, SHIP_IN[0], SHIP_IN[1])) + 170 * sr(T, SHIP_OUT[0], SHIP_OUT[1]);
const onShip = (T: number) => T < 11.0 || T > 73.8;            // the crane rides the ship

// ---------- the scene ----------
export const TakeScene: React.FC<SceneProps> = ({ ka, sa, t: T }) => {
  const m = useMats(sa), az = 0.6, sun = sunDir(ka, az, 0.75);
  const sx = shipX(T), crane = craneAt(T), cox = onShip(T) ? sx : 0;
  const casIdx = CAS.findIndex((c, i) => T >= c.pick + (i ? 0.06 : 0.4) && T < c.drive[1]);
  const rcdOn = T >= RCD.pick && T < RCD.back[1];
  const cageIdx = CAGE.findIndex(([a, b], i) => T >= a - (i ? 0.12 : 0.45) && T < b);
  const pallet = T >= PALLET[0] && T < PALLET[1];
  const legOn = T >= 10.2 && T < 13.6;

  // ---- the cofferdam ----
  const onBarge = 10.5;
  const boxHung = T >= BOX.lift[0] && T < BOX.lower[1];
  const boxY = T < BOX.lift[0] ? onBarge : T < BOX.lower[1] ? crane.hook[1] - CTOP - 0.6 : 0;
  const bargeX = 90 * (1 - sr(T, BOX.barge[0], BOX.barge[1])) + 90 * sr(T, 42.6, 44.4);
  const boxPos: [number, number] = T < BOX.lift[0] ? [BOX_AT[0] + bargeX, BOX_AT[1]] : T < BOX.lower[1] ? [crane.hook[0], crane.hook[2]] : [0, 0];
  const boxLanded = T >= BOX.lower[1];
  const sealTop = T < BOX.seal[0] ? CBOT + 0.3 : mix(CBOT + 0.3, SEAL_T, r(T, BOX.seal[0], BOX.seal[1]));
  const level = T < BOX.pump[0] ? -0.05 : T < FLOOD[0] ? Math.max(SEAL_T + 0.05, mix(-0.05, SEAL_T + 0.05, sr(T, BOX.pump[0], BOX.pump[1]))) : mix(SEAL_T + 0.05, -0.05, sr(T, FLOOD[0], FLOOD[1]));
  const dry = boxLanded && level < -1 && T < FLOOD[1];
  const capTop = T < CAPP[0] ? null : mix(SEAL_T + 0.1, CAP_TOP, r(T, CAPP[0], CAPP[1]));
  const wallTop = T < WCUT[0] ? CTOP : mix(CTOP, -0.7, r(T, WCUT[0], WCUT[1]));
  const pierTop = T < PIERR[0] ? null : mix(CAP_TOP + 0.5, DECK_Y - 7, r(T, PIERR[0], PIERR[1]));

  // ---- the deck ----
  const to = T < SPAN1 ? -SPAN : T < SPAN2 ? 0 : SPAN;
  const gX = T < ADV[0] ? -SPAN - 90 * (1 - sr(T, GLAUNCH[0], GLAUNCH[1])) : -SPAN + SPAN * sr(T, ADV[0], ADV[1]);
  const hungN = LIFT.filter((t0, i) => T >= t0 + LIFTD(i)).length;
  const curSeg = LIFT.findIndex((t0, i) => T >= t0 && T < t0 + LIFTD(i));
  const tr = Math.max(0, TRIPS.findIndex(([, b]) => hungN < b)), [ta, tb] = TRIPS[tr];
  const onBoard = tb - ta - LIFT.filter((t0, i) => i >= ta && i < tb && T >= t0 + 0.15).length;
  const awayK = BARGE_AWAY.reduce((s, [a, b]) => s + sr(T, a, (a + b) / 2) - sr(T, (a + b) / 2, b), 0);
  const bargeZ = 90 * (1 - sr(T, 73.8, 75.9)) + 90 * awayK + 90 * sr(T, 89.2, 90.4);

  // the platform: grows from the ship toward the site; taken down again (from the front) at the end
  const pz1 = T < PLAT_T[0] ? null : mix(-44, PLAT.z1, sr(T, PLAT_T[0] + 0.5, PLAT_T[1])) - 6 * (1 - sr(T, PLAT_T[0], PLAT_T[0] + 0.5)) - (PLAT.z1 - PLAT.z0) * sr(T, 92.0, 93.8) * 0.999;

  return <>
    {DAY(ka, az, [0, -4, 0, -10, -2, 0], 180, 0.62)}
    <Sea ka={ka} t={T} sun={sun} rects={dry ? [[-4000, 4000, -4000, -8], [-4000, 4000, 8, 4000], [-4000, -12, -8, 8], [12, 4000, -8, 8]] : undefined} />
    <Bridge m={m} t={T} from={-1500} to={to} lamps={false} />
    <Survey m={m} T={T} />

    {pz1 !== null && pz1 > PLAT.z0 + 0.5 ? <Trestle m={m} x0={PLAT.x0} x1={PLAT.x1} z0={PLAT.z0} z1={pz1} y={DY} /> : null}
    {T >= SHIP_IN[0] && T < SHIP_OUT[1] ? <Ship m={m} T={T} x={sx} /> : null}

    {/* ---- the crane and what hangs on its hook ---- */}
    {T >= SHIP_IN[0] && T < SHIP_OUT[1] ? <>
      <Model name="b_crawler" h={2 * K} p={[crane.cx + cox, crane.gy, crane.cz]} ry={crane.ry} />
      {(() => {
        const [hx, hy, hz] = crane.hook, x = hx + cox;
        const load = casIdx >= 0 && T < CAS[casIdx].drive[0] ? <group position={[0, -3.2, 0]}><VibroHammer m={m} /><Cyl r={R + 0.03} y0={-12} y1={0} mat={m.casing} seg={40} /></group>
          : casIdx >= 0 ? <group position={[0, -3.2, 0]}><VibroHammer m={m} /></group>
          : rcdOn ? <RcdUnit m={m} T={T} drilling={DRILL.some(([a, b]) => T >= a && T < b)} />
          : cageIdx >= 0 ? <group position={[0, -0.6, 0]}><Bars segs={[0, 1, 2, 3].map((q) => [[0, 0.5, 0], [Math.cos(q * 1.57 + 0.78) * 0.8, -1.2, Math.sin(q * 1.57 + 0.78) * 0.8]] as Seg)} r={0.025} mat={m.rope} /><Cage m={m} bot={-13.2} top={-1.2} /></group>
          : pallet ? <group position={[0, -1.7, 0]}><Bars segs={[[[0, 1.6, 0], [-0.9, 0.3, -0.9]], [[0, 1.6, 0], [0.9, 0.3, 0.9]]]} r={0.02} mat={m.rope} /><Bx a={[-1.1, 0, -1.1]} b={[1.1, 0.15, 1.1]} mat={m.trunk} size={1} />{[[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]].map(([a, b], q) => <group key={q} position={[a, 0.15, b]} scale={0.7}><Bearing m={m} p={[0, 0, 0]} /></group>)}</group>
          : legOn ? <group position={[0, -2.5, 0]}><Cyl r={0.45} y0={-9} y1={0} mat={m.casing} seg={20} /></group> : null;
        return <><Bars segs={[[[x, crane.tip, hz], [x, hy + 0.9, hz]]]} r={0.04} mat={m.rope} />
          <group position={[x, hy, hz]}><Bx a={[-0.4, 0.2, -0.35]} b={[0.4, 0.9, 0.35]} mat={m.paint} size={1} />{load}</group></>;
      })()}
    </> : null}
    <SiteHoses m={m} T={T} sx={sx} />

    {/* ---- the six piles + the sound test ---- */}
    <group position={[0, 0, FZ]}>
      {PILES.map((_, i) => <PileTake key={i} m={m} T={T} i={i} hookY={casIdx === i ? crane.hook[1] : null} />)}
      {T >= 38.0 && T < 40.9 ? (() => { const [px, pz] = PILES[0], u = T - 38.0; return <group position={[px, 0, pz - FZ]}>
        {[0, 1, 2].map((q) => <mesh key={q} material={m.signal} position={[0, 1.3, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.2 + ((u * 0.8 + q * 0.33) % 1) * 0.9, 0.25 + ((u * 0.8 + q * 0.33) % 1) * 0.9, 32]} /></mesh>)}
        <Tube pts={[[0.5, 1.4, -0.5], [1, 3, -4], [2, DY + 0.3, -11.5]]} r={0.03} mat={m.hose} />
        <Person who="worker2" p={[2.6, DY, -15.4]} ry={-2.6} /></group>; })() : null}
    </group>

    {/* ---- the cofferdam: on its barge, lifted by the crane, walked over, lowered over the piles, sealed, pumped; walls cut later ---- */}
    {T >= BOX.barge[0] ? <group position={[boxPos[0], 0, boxPos[1]]}>
      <group position={[0, 0, FZ]}>
        {!boxLanded ? <group position={[0, boxY, 0]}><BoxShell m={m} top={CTOP} /></group>
          : T < FLOOD[1] ? <>
            <Cofferdam m={m} t={T} bare={!(T >= CAPP[0] - 1.5)} pour={capTop ?? undefined} sealTop={sealTop} />
            <PilesBelow m={m} />
            <group position={[0, level - 0.04, 0]}><SeaPlane ka={ka} t={T} rect={[-CX + WALL, CX - WALL, CZB + WALL, CZF - WALL]} /></group>
            {capTop !== null && capTop >= CAP_TOP - 0.01 ? <Bx a={[-CX + WALL, SEAL_T, CZB + WALL]} b={[CX - WALL, CAP_TOP, CZF - WALL]} mat={m.concFresh} size={3} /> : null}
          </> : <BoxShell m={m} top={wallTop} floor={false} />}
        {boxHung ? <Hang m={m} y={boxY} hook={crane.hook[1]} /> : null}
      </group>
    </group> : null}
    {T >= BOX.barge[0] && T < 44.4 ? <Bx a={[BOX_AT[0] - 14 + bargeX, -1.2, BOX_AT[1] - 10]} b={[BOX_AT[0] + 14 + bargeX, 1.5, BOX_AT[1] + 10]} mat={m.rustDark} size={3} /> : null}
    {T >= BOX.seal[0] - 0.4 && T < BOX.seal[1] + 0.3 ? [-3.3, 3.3].map((x) => <group key={x}><Cyl r={0.15} y0={sealTop - 0.4} y1={CTOP + 3} x={x} z={FZ - 4} mat={m.steel} seg={14} /><mesh material={m.paint} position={[x, CTOP + 3.6, FZ - 4]}><cylinderGeometry args={[0.8, 0.16, 1.2, 24, 1, true]} /></mesh><Tube pts={[[x, CTOP + 4.3, FZ - 4], [x * 0.7, CTOP + 5.2, -9], [x * 0.5, DY + 1.4, -16]]} r={0.14} mat={m.hose} /></group>) : null}
    {T >= BOX.pump[0] - 0.3 && T < BOX.pump[1] + 0.6 ? <PumpOut m={m} t={T} /> : null}

    {/* ---- the new pier: climbs in its formwork; the head; bearings slid onto their plinths; rock armour ---- */}
    {pierTop !== null && T < SPAN1 ? <Pier m={m} x={0} top={pierTop} head={T >= HEAD[0]} t={T} foam={false} bearings={0} /> : null}
    {pierTop !== null && T < HEAD[1] ? <group position={[0, pierTop, 0]}><ClimbForm m={m} /></group> : null}
    {T >= ARMOUR[0] ? <Stones m={m} n={Math.round(150 * r(T, ARMOUR[0], ARMOUR[1]))} c={[0, 0, 0]} r0={3.4} r1={9.5} y={-0.6} h={1.6} s={[0.4, 0.9]} seed={5} /> : null}
    {T >= ARMOUR[0] - 0.8 && T < ARMOUR[1] + 1.4 ? <RockBarge m={m} T={T} /> : null}
    {T >= PALLET[1] && T < SPAN1 ? <>
      {[[-1.2, -2.2], [1.2, -2.2], [-1.2, 2.2], [1.2, 2.2]].map(([bx, bz], q) => { const k = sr(T, BEAR[q] - 0.45, BEAR[q]), px = [-0.55, 0.55, -0.55, 0.55][q], pz = [-0.55, -0.55, 0.55, 0.55][q]; return <group key={q} position={[mix(px, bx, k), DECK_Y - 3.6 + 0.15 * (1 - k), mix(pz, bz, k)]} scale={mix(0.7, 1, k)}><Bearing m={m} p={[0, 0, 0]} /></group>; })}
      {T < 74.5 ? <><Bx a={[-1.1, DECK_Y - 3.6, -1.1]} b={[1.1, DECK_Y - 3.45, 1.1]} mat={m.trunk} size={1} /><Person who="worker2" p={[-1.8, DECK_Y - 3.6, 0.6]} ry={-2.2} /><Person who="worker4" p={[1.6, DECK_Y - 3.6, 3.4]} ry={2.6} /></> : null}
    </> : null}

    {/* ---- the deck ---- */}
    {T >= GLAUNCH[0] && T < SPAN2 + 0.6 ? <GantryTake m={m} T={T} x={gX} hungN={T < SPAN1 ? hungN : 0} cur={curSeg} /> : null}
    {T >= 73.8 && T < 90.4 ? <SegBarge m={m} z={bargeZ} n={Math.max(0, onBoard)} /> : null}
    {T >= GLUE[0] && T < LOWER[0] ? <JointWork m={m} T={T} /> : null}
    {T >= P50[0] ? <NextPier m={m} T={T} x={SPAN} span={P50} /> : null}
    {T >= P100[0] ? <NextPier m={m} T={T} x={2 * SPAN} span={P100} /> : null}
    {T >= 93.6 && T < SPAN2 ? Array.from({ length: Math.round(NSEG * r(T, 93.6, 95.4)) }, (_, i) => <Segment key={i} m={m} x={2.5 + SEG / 2 + i * SEG} y={DECK_Y} />) : null}

    {/* ---- road, then the load test (the lorries on the other carriageway, after the paver has gone) ---- */}
    {T >= PAVE[0] ? <Paving m={m} T={T} /> : null}
    {T >= LOAD[0] ? [0, 1, 2, 3].flatMap((i) => [1.8, 5.4].map((z) => <Model key={`${i}${z}`} name="truck" L={10} p={[-40 + i * 11 - 120 * (1 - sr(T, LOAD[0], LOAD[1])), DECK_Y + 0.08, z]} ry={Math.PI} />)) : null}
  </>;
};

// ---------- pieces ----------
// the supply ship: casings, cages, the drill head, the bearing pallet, the bentonite plant and the concrete pump on its deck
const Ship: React.FC<{ m: Mats; T: number; x: number }> = ({ m, T, x }) => {
  const nCas = 6 - CAS.filter((c, i) => T >= c.pick + (i ? 0.06 : 0.4)).length, nCage = 6 - CAGE.filter(([a], i) => T >= a - (i ? 0.12 : 0.45)).length;
  const rcdHome = T < RCD.pick || T >= RCD.back[1], palletHome = T < PALLET[0];
  return <group position={[x, 0, 0]}>
    <Model name="b_barge" L={SHIP_L} p={[-16, -1.6, SHIP_Z]} ry={0} />
    {Array.from({ length: nCas }, (_, q) => <mesh key={`c${q}`} material={m.casing} position={[ON_SHIP.casings[0], SD + R + Math.floor(q / 2) * 2 * R, ON_SHIP.casings[1] + (q % 2 ? -1.2 : 1.2)]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[R, R, 12, 32, 1, true]} /></mesh>)}
    {Array.from({ length: nCage }, (_, q) => <group key={`g${q}`} position={[ON_SHIP.cages[0], SD + 1 + Math.floor(q / 2) * 1.8, ON_SHIP.cages[1] + (q % 2 ? -1 : 1)]} rotation={[0, 0, Math.PI / 2]}><Cage m={m} bot={-6} top={6} sonic={false} /></group>)}
    {rcdHome ? <group position={[ON_SHIP.rcd[0], SD, ON_SHIP.rcd[1]]}><RcdUnit m={m} T={T} drilling={false} base /></group> : null}
    {palletHome ? <group position={[ON_SHIP.pallet[0], SD, ON_SHIP.pallet[1]]}><Bx a={[-1.1, 0, -1.1]} b={[1.1, 0.15, 1.1]} mat={m.trunk} size={1} />{[[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]].map(([a, b], q) => <group key={q} position={[a, 0.15, b]} scale={0.7}><Bearing m={m} p={[0, 0, 0]} /></group>)}</group> : null}
    {[-1.6, 1.6].map((dz) => <group key={dz}><Cyl r={1.2} y0={SD + 2} y1={SD + 7.5} x={ON_SHIP.plant[0]} z={ON_SHIP.plant[1] - 1 + dz} mat={m.paintWhite} seg={24} /><mesh material={m.paintWhite} position={[ON_SHIP.plant[0], SD + 1.2, ON_SHIP.plant[1] - 1 + dz]}><coneGeometry args={[1.2, 1.6, 24]} /></mesh></group>)}
    <Bx a={[ON_SHIP.pump[0] - 2.4, SD, ON_SHIP.pump[1] - 1.1]} b={[ON_SHIP.pump[0] + 2.4, SD + 2.0, ON_SHIP.pump[1] + 1.1]} mat={m.paintRed} size={1.5} />
  </group>;
};
// the reverse-circulation drill head: a frame that sits on the casing top, a rotary table, the drill pipe (turning while it drills)
const RcdUnit: React.FC<{ m: Mats; T: number; drilling: boolean; base?: boolean }> = ({ m, T, drilling, base }) => {
  const y = base ? 0 : -3.6, a = drilling ? T * 3.2 : 0;
  return <group position={[0, y, 0]}>
    {!base ? <Bars segs={[[[0, 3.5, 0], [-1.6, 2.6, -1.6]], [[0, 3.5, 0], [1.6, 2.6, 1.6]], [[0, 3.5, 0], [-1.6, 2.6, 1.6]], [[0, 3.5, 0], [1.6, 2.6, -1.6]]]} r={0.025} mat={m.rope} /> : null}
    <Bx a={[-1.8, 0, -1.8]} b={[1.8, 0.35, 1.8]} mat={m.paint} size={1} />
    {[[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].map(([x, z], q) => <Bars key={q} segs={[[[x, 0.35, z], [x * 0.6, 2.6, z * 0.6]]]} r={0.09} mat={m.paint} />)}
    <Bx a={[-1.1, 2.4, -1.1]} b={[1.1, 2.7, 1.1]} mat={m.paint} size={1} />
    <group rotation={[0, a, 0]}><Cyl r={0.9} y0={0.35} y1={1.2} mat={m.darkSteel} seg={20} /><Bx a={[-0.15, 0.4, -1.0]} b={[0.15, 1.15, 1.0]} mat={m.paintRed} size={1} /></group>
    <Cyl r={0.22} y0={base ? 0.35 : -1.5} y1={2.4} mat={m.steel} seg={12} />
    <Bx a={[0.9, 1.2, -0.6]} b={[2.0, 2.2, 0.6]} mat={m.paintRed} size={1} />
  </group>;
};
// hoses from the ship: bentonite to the bore being drilled, concrete to the tremie, the spoil line back
const SiteHoses: React.FC<{ m: Mats; T: number; sx: number }> = ({ m, T, sx }) => {
  const di = DRILL.findIndex(([a, b]) => T >= a + 0.3 && T < b), ci = CONC.findIndex(([a, b]) => T >= a && T < b + 0.1);
  const hose = (px: number, pz: number, from: V3, dx: number) => <Tube pts={[from, [from[0] * 0.6 + dx, DY + 0.5, -46], [px * 0.5 + dx, DY + 0.5, -20], [px + dx * 0.1 - 0.8, DY + 2.2, pz - 0.6]]} r={0.15} mat={m.hose} />;
  return <>
    {di >= 0 ? hose(PILES[di][0], PILES[di][1], [ON_SHIP.plant[0] + sx, SD + 1.5, ON_SHIP.plant[1] + 2], 0.4) : null}
    {ci >= 0 ? <>{hose(PILES[ci][0], PILES[ci][1], [ON_SHIP.pump[0] + sx, SD + 1.5, ON_SHIP.pump[1]], -0.4)}<Cyl r={0.15} y0={-6} y1={DY + 5} x={PILES[ci][0]} z={PILES[ci][1] - 0.3} mat={m.steel} seg={14} /><mesh material={m.paint} position={[PILES[ci][0], DY + 5.8, PILES[ci][1] - 0.3]}><cylinderGeometry args={[1.1, 0.18, 1.6, 24, 1, true]} /></mesh></> : null}
  </>;
};
const surveyX = (T: number) => (T < 9.6 ? 100 - 120 * r(T, 2.0, 9.6) : -20 - 20 * sr(T, 9.6, 11));
const Survey: React.FC<{ m: Mats; T: number }> = ({ m, T }) => {
  if (T > 16) return null;
  const x = surveyX(T), z = T < 11 ? 8 : 8 + 70 * sr(T, 11, 14), ry = T < 11 ? 0 : (Math.PI / 2) * sr(T, 11, 11.8);
  const lineTo = T < 9.6 ? x : -20, lineFrom = 100 - 120 * sr(T, 13.0, 15.6);
  return <>
    {T < 14.5 ? <group position={[x, 0, z]}><Model name="b_tug" L={24} ry={ry} /><Cyl r={0.08} y0={6} y1={12} x={-2} mat={m.steel} seg={8} /><mesh material={m.paintWhite} position={[-2, 12.3, 0]}><sphereGeometry args={[0.45, 16, 10]} /></mesh></group> : null}
    {Array.from({ length: 40 }, (_, i) => -44 + i * 4).filter((px) => px >= lineTo && px <= lineFrom).map((px) => <mesh key={px} material={m.arrow} position={[px, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.2, 0.35]} /></mesh>)}
    {/* a marker buoy at each pier point, dropped as the boat passes (taken away when the platform reaches it) */}
    {[[64, 4.25], [15, 7.3]].map(([bx, td]) => (T >= td && T < 14.0 ? <Buoy key={bx} p={[bx, 0, 13]} t={T} h={4} /> : null))}
  </>;
};
// one pile through its stages
const PILE_BOT_Y = -40;
const PileTake: React.FC<{ m: Mats; T: number; i: number; hookY: number | null }> = ({ m, T, i, hookY }) => {
  const c = CAS[i], [px, pz] = PILES[i];
  if (T < c.place) return null;
  const driven = T >= c.drive[1], top = driven ? (T >= CUT[i] ? 1.2 : DY + 1.5) : Math.max(DY + 1.5, (hookY ?? DY + 1.5) - 3.2);
  const drilled = T >= DRILL[i][1], drilling = T >= DRILL[i][0] && !drilled;
  const conc = T >= CONC[i][0] ? mix(PILE_BOT_Y, top - 0.05, r(T, CONC[i][0], CONC[i][1])) : undefined;
  const st = conc !== undefined ? { casing: [CASING_BOT, top] as [number, number], conc } : drilled || drilling ? { casing: [CASING_BOT, top] as [number, number], slurry: [-30, top - 0.6] as [number, number] } : { casing: [top - 36, top] as [number, number] };
  return <group position={[px, 0, pz - FZ]}>
    <Pile m={m} x={0} z={0} st={st} />
    {T >= CAGE[i][1] && T < CUT[i] ? <Bars segs={Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2, rr = R - 0.2; return [[Math.cos(a) * rr, top - 0.3, Math.sin(a) * rr], [Math.cos(a) * rr, top + 1.2, Math.sin(a) * rr]] as Seg; })} r={0.03} mat={m.rebarT} /> : null}
  </group>;
};
// the cofferdam box: walls (to height `top`), bottom plate with a hole for every pile, the struts
const BoxShell: React.FC<{ m: Mats; top: number; floor?: boolean }> = ({ m, top, floor = true }) => <>
  {[-1, 1].map((s) => <Bx key={`x${s}`} a={[s > 0 ? CX - WALL : -CX, CBOT, CZB]} b={[s > 0 ? CX : -CX + WALL, top, CZF]} mat={m.casing} size={3} />)}
  {[CZB, CZF - WALL].map((z) => <Bx key={`z${z}`} a={[-CX + WALL, CBOT, z]} b={[CX - WALL, top, z + WALL]} mat={m.casing} size={3} />)}
  {floor ? <><Bx a={[-CX + WALL, CBOT, CZB + WALL]} b={[CX - WALL, CBOT + 0.3, CZF - WALL]} mat={m.casingDark} size={3} />
    {PX.flatMap((x) => PZ.map((z) => <mesh key={`${x}${z}`} material={m.darkSteel} position={[x, CBOT + 0.32, z]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[R + 0.05, R + 0.35, 32]} /></mesh>))}
    {[-4, 4].map((x) => <Bx key={x} a={[x - 0.2, CTOP - 1.2, CZB + WALL]} b={[x + 0.2, CTOP - 0.8, CZF - WALL]} mat={m.paint} size={1} />)}</> : null}
</>;
// the box's four slings up to a spreader under the hook
const Hang: React.FC<{ m: Mats; y: number; hook: number }> = ({ m, y, hook }) => {
  const top = y + CTOP + 0.1, sp = Math.min(hook - 0.5, top + 0.6);
  return <><Bars segs={[[-CX + 1, CZB + 0.5], [CX - 1, CZB + 0.5], [-CX + 1, CZF - 0.5], [CX - 1, CZF - 0.5]].map(([x, z]) => [[x * 0.4, sp, z * 0.4 + 0], [x, top, z]] as Seg)} r={0.035} mat={m.rope} />
    <Bx a={[-CX * 0.45, sp - 0.15, CZB * 0.45]} b={[CX * 0.45, sp + 0.15, CZF * 0.45]} mat={m.darkSteel} size={1} /></>;
};
// the side-dumping rock barge that lays the armour round the pier foot
const RockBarge: React.FC<{ m: Mats; T: number }> = ({ m, T }) => {
  const k = r(T, ARMOUR[0], ARMOUR[1]), x = T < ARMOUR[0] ? -60 * (1 - sr(T, ARMOUR[0] - 0.8, ARMOUR[0])) - 12 : T < ARMOUR[1] ? mix(-12, 12, k) : 12 + 60 * sr(T, ARMOUR[1], ARMOUR[1] + 1.4);
  const tilt = T >= ARMOUR[0] && T < ARMOUR[1] ? 0.12 : 0;
  return <group position={[x, 0, 15]} rotation={[tilt, 0, 0]}>
    <Bx a={[-10, -1.2, -4]} b={[10, 1.2, 4]} mat={m.rustDark} size={3} />
    <Stones m={m} n={Math.max(8, Math.round(70 * (1 - k)))} c={[0, 0, 0]} r0={0} r1={3.6} y={1.2} h={1.6} s={[0.4, 0.9]} seed={11} />
    {tilt ? Array.from({ length: 10 }, (_, q) => { const u = (T * 1.4 + q / 10) % 1; return <mesh key={q} material={m.rockS} position={[-8 + q * 1.7, 1 - 2.4 * u * u, -4.4 - 1.5 * u]} scale={0.4}><dodecahedronGeometry args={[1, 0]} /></mesh>; }) : null}
  </group>;
};
// the launching gantry: truss, legs, a trolley that hoists each segment at the nose and carries it to its slot
const GantryTake: React.FC<{ m: Mats; T: number; x: number; hungN: number; cur: number }> = ({ m, T, x, hungN, cur }) => {
  const truss = React.useMemo(() => { const b = boomSegs(96, 1.6); const sh = (q: V3, s: number): V3 => [q[0] - 22, q[1] + DECK_Y + 6.5, q[2] + s * 5.2]; return { c: [-1, 1].flatMap((s) => b.chords.map(([a, c]) => [sh(a, s), sh(c, s)] as Seg)), l: [-1, 1].flatMap((s) => b.lace.map(([a, c]) => [sh(a, s), sh(c, s)] as Seg)) }; }, []);
  let tr = NOSE, seg: V3 | null = null;
  if (cur >= 0) {
    const k = (T - LIFT[cur]) / LIFTD(cur), slot = 2.5 + SEG / 2 + cur * SEG;
    tr = mix(NOSE, slot, sm(cl((k - 0.5) / 0.5)));
    seg = [tr, mix(0.84 + 3.2, DECK_Y + 0.6, sm(cl(k / 0.5))), 0];
  }
  const lowerK = sr(T, LOWER[0], LOWER[1]);
  return <group position={[x, 0, 0]}>
    <Bars segs={truss.c} r={0.16} mat={m.paint} /><Bars segs={truss.l} r={0.07} mat={m.paint} />
    {[-18, 3, 50].map((lx) => <Bars key={lx} segs={[[[lx, lx === 50 ? DECK_Y - 3.6 : DECK_Y, -5.2], [lx, DECK_Y + 6.5, -5.2]], [[lx, lx === 50 ? DECK_Y - 3.6 : DECK_Y, 5.2], [lx, DECK_Y + 6.5, 5.2]], [[lx, DECK_Y + 6.5, -5.2], [lx, DECK_Y + 6.5, 5.2]]]} r={0.35} mat={m.paint} />)}
    <Bx a={[tr - 2.5, DECK_Y + 8.1, -5.8]} b={[tr + 2.5, DECK_Y + 9.4, 5.8]} mat={m.paintRed} size={1.5} />
    {seg ? <><Bars segs={[-2.5, 2.5].flatMap((z) => [-1.2, 1.2].map((dx) => [[tr + dx, DECK_Y + 8.1, z * 0.9], [tr + dx, seg![1] + 0.1, z * 0.9]] as Seg))} r={0.035} mat={m.rope} /><Segment m={m} x={seg[0]} y={seg[1]} z={0} /></> : null}
    {Array.from({ length: hungN }, (_, i) => { const sx = 2.5 + SEG / 2 + i * SEG, y = DECK_Y + 0.6 * (1 - lowerK); return <group key={i}><Segment m={m} x={sx} y={y} /><Bars segs={[[[sx, y + 0.1, -2.5], [sx, DECK_Y + 6.5, -4.6]], [[sx, y + 0.1, 2.5], [sx, DECK_Y + 6.5, 4.6]]]} r={0.05} mat={m.darkSteel} /></group>; })}
  </group>;
};
// the segment barge: up to 4 segments on its open after-deck; it shifts so the next one is under the hoist
const SegBarge: React.FC<{ m: Mats; z: number; n: number }> = ({ m, z, n }) => {
  const slot = (j: number) => -4 - 3.7 * j, first = 4 - Math.max(1, n);   // slots 1..3 of the after-deck (-z side of the hull's origin)
  return <group position={[-SPAN + NOSE, 0, z - (n > 0 ? slot(first) : slot(0))]}>
    <Model name="b_barge" L={40} p={[0, -1.6, 0]} ry={Math.PI / 2} />
    {Array.from({ length: n }, (_, j) => <Segment key={j} m={m} x={0} y={0.84 + 3.2} z={slot(first + j)} />)}
  </group>;
};
// glue on a joint face (the worker on the camera side), then the jack stressing the tendons at the span's end
const JointWork: React.FC<{ m: Mats; T: number }> = ({ m, T }) => {
  const jx = -SPAN + 2.5 + 6 * SEG, glue = sr(T, GLUE[0], GLUE[1]), jack = sr(T, STRESS[0], STRESS[0] + 0.5);
  return <>
    {T < 83.2 ? <>
      <Bx a={[jx + 0.01, DECK_Y - 2.4, 2.9]} b={[jx + 0.04, DECK_Y - 2.4 + 2.0 * glue, 3.7]} mat={m.epoxy} shadow={false} />
      <Bx a={[jx + 0.01, DECK_Y - 0.5, 4.4]} b={[jx + 0.04, DECK_Y - 0.05, 4.4 + 3.2 * glue]} mat={m.epoxy} shadow={false} />
      <Person who="worker2" p={[jx - 1.2, DECK_Y + 0.6, 5.6]} ry={-Math.PI / 2} />
    </> : null}
    {jack > 0 ? <group position={[-SPAN + 2.5 + NSEG * SEG + 0.2, DECK_Y - 2.0, 3.3]}>
      <Cyl r={0.35} y0={0} y1={1.2} mat={m.paintRed} seg={20} />
      <Bars segs={Array.from({ length: 7 }, (_, k) => [[0.2, Math.cos(k) * 0.07 + 0.6, Math.sin(k) * 0.07], [0.9 + 0.3 * Math.sin(T * 3), Math.cos(k) * 0.07 + 0.6, Math.sin(k) * 0.07]] as Seg)} r={0.012} mat={m.steel} />
      <Person who="worker4" p={[1.6, 0.6, 1.2]} ry={-2.4} />
    </group> : null}
  </>;
};
// the next piers, fast: piles, the cofferdam, the pier climbing, the head, rock armour
const NextPier: React.FC<{ m: Mats; T: number; x: number; span: number[] }> = ({ m, T, x, span }) => {
  const k = r(T, span[0], span[1]), top = k < 0.35 ? null : mix(CAP_TOP + 0.5, DECK_Y - 7, r(k, 0.35, 0.85));
  return <group position={[x, 0, 0]}>
    {k > 0.02 && k < 0.3 ? <group position={[0, 0, FZ]}>{PX.flatMap((px) => PZ.map((pz) => <Pile key={`${px}${pz}`} m={m} x={px} z={pz} st={{ casing: [CASING_BOT, mix(-1, 1.2, r(k, 0.02, 0.12))], conc: 1.2 }} />))}</group> : null}
    {k > 0.2 && k < 0.9 ? <group position={[0, 0, FZ]}><BoxShell m={m} top={k < 0.75 ? CTOP : mix(CTOP, -0.7, r(k, 0.75, 0.9))} floor={false} /></group> : null}
    {top !== null ? <Pier m={m} x={0} top={top} head={k >= 0.85} t={T} foam={false} /> : null}
    {top !== null && k < 0.85 ? <group position={[0, top, 0]}><ClimbForm m={m} people={false} /></group> : null}
    {k >= 0.88 ? <Stones m={m} n={Math.round(150 * r(k, 0.88, 1))} c={[0, 0, 0]} r0={3.4} r1={9.5} y={-0.6} h={1.6} s={[0.4, 0.9]} seed={7} /> : null}
  </group>;
};
// paving: from the far end back toward the old bridge, then the machines drive away along it
const Paving: React.FC<{ m: Mats; T: number }> = ({ m, T }) => {
  const px = mix(50, -47.5, r(T, PAVE[0], PAVE[1])), go = -120 * sr(T, PAVE[1], PAVE[1] + 1.0);
  return <>
    <Bx a={[px, DECK_Y + 0.085, -7.4]} b={[52.5, DECK_Y + 0.1, -0.4]} mat={m.membrane} shadow={false} />
    {T < PAVE[1] + 1.0 ? <><Model name="b_paver" L={6.5} p={[px - 3.2 + go, DECK_Y + 0.1, -3.9]} ry={Math.PI} /><Model name="b_roller" L={4.8} p={[px + 9 + go, DECK_Y + 0.1, -3.4]} ry={Math.PI} /></> : null}
  </>;
};

// ---------- the camera: the intro angle (a little wide) all through; a gentle push-in only for the piles and the cofferdam ----------
const DIR = new THREE.Vector3(96, 108, 98).normalize();
// [time, target x, y, z, distance]
const CAM: number[][] = [
  [0, 0, 0, -22, 250], [15.0, 0, 0, -22, 250],
  [16.6, 0, 4, -8, 122], [40.6, 0, 4, -8, 118],       // the piles: casings, drilling, cages, the six piles
  [41.8, 20, 6, -16, 160], [44.6, 10, 5, -10, 150],   // the crane lifts the cofferdam off its barge and walks it over
  [45.8, 0, 2, -2, 112], [56.2, 0, 1, -2, 108],       // lowered over the piles, sealed, pumped dry
  [57.8, 0, 0, -22, 250], [104.0, 0, 0, -22, 250],
  [109.7, -6, 0, -22, 272],
];
export const takeCam = (T: number): number[] => {
  const [tx, ty, tz, d] = track(CAM, T), b = 0.003 * d;
  return [tx + DIR.x * d + b * Math.sin(T * 0.7), ty + DIR.y * d + b * 0.6 * Math.sin(T * 0.9 + 1), tz + DIR.z * d + b * Math.sin(T * 0.6 + 2), tx, ty, tz, 44, 0];
};

// ---------- labels (top) and tags (callouts) ----------
export const TAKE_LABELS: [number, number, string][] = [
  [S[1], S[2], "Survey"], [S[2], S[3], "Temporary platform"], [S[3], S[4], "Steel casings"], [S[4], S[6], "Drilling"],
  [S[6], S[7], "Cage + concrete"], [S[7], S[8], "Six piles"], [S[8], S[10], "Cofferdam"], [S[10], S[11], "Pile cap"],
  [S[11], S[12], "Pier"], [S[12], S[13], "Bearings"], [S[13], S[14], "Deck segments"], [S[14], S[15], "Joints + tendons"],
  [S[15], S[16], "Next span"], [S[16], S[17] - 0.2, "Road + load test"],
];
type TT = { t: string; at: V3 | ((T: number) => V3); a: number; b: number; dx?: number; dy?: number };
const TAGS: TT[] = [
  { t: "GPS", at: (T) => [surveyX(T) - 2, 12.3, 8], a: 5.0, b: 9.0 }, { t: "Pier point", at: [15, 2.4, 13], a: 7.6, b: 9.4, dx: -120 },
  { t: "Supply ship", at: [0, 10, SHIP_Z], a: 10.4, b: 13.4, dx: 110, dy: -60 },
  { t: "Vibro hammer", at: (T) => craneAt(T).hook, a: 16.6, b: 18.8, dx: 130, dy: -60 }, { t: "Drill head on the casing", at: [-6.6, DY + 4, -3.3], a: 22.4, b: 25.8, dx: -130 },
  { t: "Bentonite from the ship", at: [9, SD + 8, SHIP_Z], a: 27.8, b: 31.2, dx: 90, dy: -60 },
  { t: "Steel cage", at: [-6.6, 10, -3.3], a: 32.8, b: 33.8, dx: -130 }, { t: "Concrete from the bottom", at: [-6.6, 6, -3.3], a: 33.9, b: 35.4, dx: -130, dy: 80 },
  { t: "Sound test", at: [-6.6, 2, -3.3], a: 38.2, b: 40.7, dx: -130, dy: 60 }, { t: "Crawler crane lifts the cofferdam", at: (T) => craneAt(T).hook, a: 41.4, b: 44.4, dx: -120, dy: -80 },
  { t: "A hole for every pile", at: [0, 3, 0], a: 45.8, b: 48.6, dx: 120, dy: 90 }, { t: "Seal concrete, poured under water", at: [0, 1, 0], a: 49.8, b: 52.4, dx: 0, dy: 140 },
  { t: "Pumps throw the water out", at: [8, 4, 4], a: 52.6, b: 55.8 }, { t: "Dry room, 6 m below the sea", at: [0, -4, 0], a: 55.0, b: 56.6, dx: -120, dy: 90 },
  { t: "Pile cap", at: [0, 0, 0], a: 57.4, b: 61.4, dx: 120, dy: 90 }, { t: "Climbing formwork", at: (T) => [0, T < PIERR[0] ? 2 : mix(CAP_TOP + 1, DECK_Y - 6, r(T, PIERR[0], PIERR[1])), 0], a: 62.4, b: 67.4 },
  { t: "Rock armour", at: [6, 0, 8], a: 66.2, b: 69.6, dx: 110, dy: 80 }, { t: "Bearings", at: [0, DECK_Y - 3.4, 0], a: 70.6, b: 74.2 },
  { t: "Launching gantry", at: [-30, DECK_Y + 8, 5], a: 75.8, b: 79.0, dx: -110 }, { t: "Segment barge", at: [-27, 4, 6], a: 76.0, b: 79.6, dx: 110, dy: 70 },
  { t: "Epoxy glue", at: [-SPAN + 2.5 + 6 * SEG, DECK_Y - 1.5, 4], a: 81.8, b: 83.2 }, { t: "Steel tendons pulled tight", at: [-0.5, DECK_Y - 1.4, 3.3], a: 88.6, b: 90.0, dx: 110, dy: 80 },
  { t: "Loaded lorries", at: [-24, DECK_Y + 2, 3.6], a: 100.6, b: 102.2 },
];
export const takeTags = (T: number): Tg[] => TAGS.filter((g) => T >= g.a && T < g.b).map((g) => ({ t: g.t, at: typeof g.at === "function" ? g.at(T) : g.at, dx: g.dx, dy: g.dy, in: g.a + 0.2, out: g.b - 0.25 }));

export const TAKE_LOOK: DowLook = { id: "take", Scene: TakeScene, cam: takeCam(0), t: 0, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04 };
