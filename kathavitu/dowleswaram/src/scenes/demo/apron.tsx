// What really protects the anicut (Walch pp.29-33; Cotton 1852; v8-fixes.md): water spilling over the dam is full of
// energy and on a sand bed it digs. The 28 ft S-curved slope was chosen for cost and speed and does NOT stop that: the
// churn digs the sand further downstream. The guard is the LOOSE-BOULDER APRON (70-80 ft of big rough stones) below the
// slope: when the river digs a hole at its outer edge the boulders sink into it and fill it, and more stone is tipped on
// top. The sand under the dam itself stays put, held between the walls.
//  fall-digs: no apron - the flood slides down the slope, churns the sand beyond, a hole forms downstream, grains lift;
//  boulder-bed: the apron below the slope - the hole forms under its outer edge, the edge boulders begin to tip in;
//  boulder-fill: the edge boulders have slumped into the hole and filled it; a wooden boat tips fresh stone on top.
// The 1852 section (section/anicut.tsx shapes, read-only) WITHOUT crest posts (not yet fixed in 1852). Real metres:
// z downstream from the front wall's upstream face, y up from the deep bed, x across the river from the cut.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { KalA } from "../../../../kaleshwaram/src/env";
import { Model } from "../../../../steel/src/models";
import { Plume } from "../../../../steel/src/life";
import { rnd } from "../../../../steel/src/kit";
import { Labourer } from "../../people";
import { DT, SceneProps, extrudeX } from "../../kit";
import { AnicutMats, useAnicutMats, COURSES, COVER, CREST_Y, FRONT, SHAPES, TOE_Y, WELLS, WELL_DEPTH, Z_CREST, Z_TOE, slopeY, topY } from "../section/anicut";
import { masonryMat, strataSand } from "../section/mats";
import { Blocks, EdgeLine, P2, P3, Pole, RubbleFace, Rocks, poly, ringGeo } from "../section/parts";
import { Boil, Lace, Sheet, Spray, Surface, WaterBox, WaterFace, ripple, samples } from "./kit";
import { Birds, FarBank, Ground, Light, Shoal, XF, ZR } from "./world";

const FT = 0.3048;
export const AE = Z_TOE + 75 * FT;               // the apron's outer edge (70-80 ft of loose boulders)
const NEAR = 40;
const curve = (z0: number, z1: number, n: number, f: (z: number) => number, dy = 0): P2[] => Array.from({ length: n + 1 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / n; return [z, f(z) + dy]; });

// ---------- the anicut's masonry and wells (no posts), across the river from the cut ----------
export const DemoAnicut: React.FC<{ M: AnicutMats; fill?: THREE.Material }> = ({ M, fill }) => {
  const g = useMemo(() => {
    const ex = (pts: P2[], x0 = 0, x1 = XF) => extrudeX(poly(pts), x0, x1);
    const cover: P2[] = [[0, CREST_Y - COVER], [0, CREST_Y], [Z_CREST, CREST_Y], ...curve(Z_CREST, Z_TOE, 24, slopeY).slice(1), [Z_TOE, TOE_Y - COVER], ...curve(Z_TOE, Z_CREST, 24, slopeY, -COVER).slice(1)];
    const bed: P2[] = [[0.05, CREST_Y - COVER], [0.05, CREST_Y - 0.06], [Z_CREST, CREST_Y - 0.06], ...curve(Z_CREST, Z_TOE - 0.03, 24, slopeY, -0.06).slice(1), [Z_TOE - 0.03, TOE_Y - COVER], ...curve(Z_TOE - 0.03, Z_CREST, 24, slopeY, -COVER).slice(1)];
    return {
      front: ex(SHAPES.front), skin: ex(SHAPES.skin), locked: ex(SHAPES.locked), bed: ex(bed, 0.02, NEAR + 0.5), coverFar: ex(cover, NEAR, XF),
      ring: ringGeo(WELLS.r, WELLS.rI, WELL_DEPTH - 0.2, -Math.PI / 2, Math.PI / 2), fill: ringGeo(WELLS.rI, 0, WELL_DEPTH, -Math.PI / 2, Math.PI / 2), curb: ringGeo(WELLS.r, WELLS.rI - 0.06, 0.2, -Math.PI / 2, Math.PI / 2),
    };
  }, []);
  return (
    <>
      <mesh geometry={g.locked} material={M.locked} receiveShadow />
      <mesh geometry={g.front} material={M.lime} castShadow receiveShadow />
      <mesh geometry={g.skin} material={M.lime} castShadow receiveShadow />
      <mesh geometry={g.bed} material={M.lime} receiveShadow />
      <RubbleFace pts={SHAPES.front} h={[0.22, 0.4]} len={[1.3, 3.0]} m={M.rubble} seed={3} rough={0.08} />
      <RubbleFace pts={SHAPES.skin} h={[0.16, 0.36]} len={[1.0, 2.8]} m={M.rubble} seed={11} rough={0.18} />
      <Blocks courses={COURSES} x0={0} x1={NEAR} m={M.stone} seed={4} />
      <mesh geometry={g.coverFar} material={M.stone} castShadow receiveShadow />
      {[WELLS.front, WELLS.rear].map((z) => (
        <group key={z} position={[0, -WELL_DEPTH, z]}>
          <mesh geometry={g.curb} material={M.brick} castShadow receiveShadow />
          <mesh geometry={g.ring} material={M.brick} position={[0, 0.2, 0]} castShadow receiveShadow />
          <mesh geometry={g.fill} material={fill ?? M.sand} receiveShadow />
        </group>
      ))}
    </>
  );
};
// the river sand round the work: the bed up to the front wall, down round the wells (they and the held sand fill that
// notch), then `bed` downstream
export function sandTop(bed: (z: number) => number): P2[] {
  const r1 = WELLS.rear + WELLS.r;
  return [...samples(-30, -FRONT.foot - 0.02, ripple, 0.1), [-FRONT.foot, 0], [-FRONT.foot, -WELL_DEPTH], [r1, -WELL_DEPTH], [r1, 0], ...samples(r1 + 0.02, 70, bed, 0.06)];
}

// ---------- the loose-boulder apron ----------
export type ApronState = "none" | "edge" | "bed" | "fill";
const apronTop = (z: number) => 1.25 - 0.5 * Math.min(1, Math.max(0, (z - Z_TOE) / (AE - Z_TOE))) + 0.05 * Math.sin(z * 2.1) + 0.04 * Math.sin(z * 5.3 + 1);
const HOLE = AE + 1.7;
// the sand bed downstream for each state
export function bedFor(s: ApronState | "digs") {
  if (s === "digs") { const c = Z_TOE + 6.8; return (z: number) => ripple(z) * (1 - Math.exp(-(((z - c) / 3) ** 2))) - 2.7 * Math.exp(-(((z - c) / (z < c ? 2.6 : 3.4)) ** 2)) + 0.5 * Math.exp(-(((z - c - 6.4) / 1.5) ** 2)) - 0.15 * Math.exp(-(((z - Z_TOE - 1.2) / 1.0) ** 2)); }
  if (s === "bed" || s === "fill") { const c = HOLE; return (z: number) => (z < AE - 2.5 ? 0 : ripple(z) * (1 - Math.exp(-(((z - c) / 2.5) ** 2))) - 3.0 * Math.exp(-(((z - c) / (z < c ? 2.0 : 2.7)) ** 2)) + 0.5 * Math.exp(-(((z - c - 5.4) / 1.3) ** 2))); }
  return (z: number) => (z < AE ? 0 : ripple(z));
}
// the boulder layer's section: top and bottom lines from the toe out to its end
function apronSection(s: ApronState, bed: (z: number) => number): { pts: P2[]; top: (z: number) => number; end: number } {
  if (s === "none") return { pts: [], top: () => 0, end: Z_TOE };
  if (s === "fill") {
    // the edge boulders have rolled down into the hole and filled it; fresh stone tipped on top
    const z1 = HOLE + 4.6;
    const fillLvl = (z: number) => Math.max(bed(z), -0.45 * Math.exp(-(((z - HOLE) / 2.5) ** 2)));
    const top = (z: number) => { if (z < AE - 2.2) return apronTop(z); const w = Math.min(1, (z - AE + 2.2) / 3.2), k = w * w * (3 - 2 * w); return apronTop(z) * (1 - k) + (fillLvl(z) + 0.5 * Math.exp(-(((z - HOLE + 0.4) / 1.3) ** 2))) * k; };
    const bot = (z: number) => Math.min(0, bed(z)) - 0.02;
    const ups = samples(Z_TOE, z1, top, 0.15), dns = samples(z1, Z_TOE, bot, 0.15);
    return { pts: [...ups, ...dns], top, end: z1 };
  }
  // laid apron; "bed": the hole has begun under its outer edge, the last boulders sag into it
  const end = AE + (s === "bed" ? 0.3 : 0.6);
  const bot = (z: number) => Math.min(0, bed(z));
  const top = (z: number) => apronTop(z) + Math.min(0, bed(z)) * 0.55;
  const ups = samples(Z_TOE, end - 0.5, top, 0.15), dns = samples(end + 0.4, Z_TOE, bot, 0.15);
  return { pts: [...ups, [end, bot(end) + (top(end - 0.5) - bot(end)) * 0.4], ...dns], top, end };
}
const fallen: Record<string, THREE.BufferGeometry> = {};
export const Apron: React.FC<{ s: ApronState; bed: (z: number) => number; sa: SceneProps["sa"]; M: AnicutMats; fresh?: THREE.Material }> = ({ s, bed, sa, M, fresh }) => {
  const sec = useMemo(() => apronSection(s, bed), [s, bed]);
  const g = useMemo(() => (sec.pts.length ? extrudeX(poly(sec.pts), 0, XF) : null), [sec]);
  // the cut through loose boulders: big rough sandstone with sand and silt in the voids
  const cut = useMemo(() => masonryMat(sa.rock.map, { cell: 0.62, joint: 0.07, asp: 1.25, key: "demo-boulders", mortar: "#6E5E48", pal: ["#A88A64", "#8E7456", "#B89A70", "#7A6650"], bump: 1.0, jit: 0.95, rough: 0.95 }), [sa]);
  const topF = useMemo(() => (_x: number, z: number) => sec.top(z), [sec]);
  const keep = useMemo(() => (x: number, _z: number, r: number) => x - r * 1.2 > 0, []);
  void fallen;
  if (!g) return null;
  return (
    <>
      <mesh geometry={g} material={cut} castShadow receiveShadow />
      <EdgeLine pts={sec.pts.slice(0, Math.floor(sec.pts.length / 2)).map(([z, y]) => [-0.006, y + 0.004, z] as P3)} r={0.016} k={1.05} />
      <Rocks n={2600} x0={0} x1={NEAR} z0={Z_TOE + 0.3} z1={sec.end - 0.3} top={topF} s={[0.35, 0.85]} m={M.rock} seed={9} keep={keep} />
      <Rocks n={700} x0={NEAR} x1={140} z0={Z_TOE + 0.5} z1={sec.end - 0.5} top={topF} s={[0.45, 0.9]} m={M.rock} seed={19} />
      {s === "fill" && fresh ? <Rocks n={160} x0={0} x1={14} z0={HOLE - 2.2} z1={HOLE + 1.4} top={(_x, z) => sec.top(z) + 0.1} s={[0.3, 0.6]} m={fresh} seed={23} keep={keep} /> : null}
    </>
  );
};

// ---------- the flood over the anicut: pool, sheet down the slope, churn below it ----------
export const FL = { WY: CREST_Y + 0.85, TW: 2.3 };
const arc = (pts: P2[]) => { const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return s; };
const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// where the sheet down the slope meets the tail water
const meet = (tw: number, h: number) => { let z = Z_CREST; while (z < Z_TOE && slopeY(z) + h > tw) z += 0.05; return z; };
export const Flood: React.FC<{ ka: KalA; t: number; churn: [number, number]; wy?: number; tw?: number; kind?: "river" | "flood"; k?: number }> = ({ ka, t, churn, wy = FL.WY, tw = FL.TW, kind = "flood", k = 1 }) => {
  const over = wy - CREST_Y, h = Math.max(0.08, over * 0.38), zMeet = useMemo(() => meet(tw, h), [tw, h]);
  const S = useMemo(() => {
    const prof: P2[] = [[-0.6, wy + 0.006], [0.5, wy - over * 0.15], [Z_CREST * 0.5, CREST_Y + over * 0.7], [Z_CREST, CREST_Y + over * 0.55], ...curve(Z_CREST + 0.5, zMeet, 14, (z) => slopeY(z) + h - 0.3 * h * ((z - Z_CREST) / (zMeet - Z_CREST))), [zMeet + 0.9, tw + 0.22 * k], [zMeet + 2.2, tw + 0.06 * k], [zMeet + 7, tw + 0.01]];
    const s = arc(prof), L = s[s.length - 1];
    const at = (z: number) => { let i = prof.findIndex((p) => p[0] >= z); i = Math.max(1, i); const f = (z - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0] || 1); return s[i - 1] + (s[i] - s[i - 1]) * f; };
    const face: P2[] = [...prof.filter((p) => p[0] >= 0 && p[0] <= zMeet), [zMeet, slopeY(zMeet) - 0.4], ...curve(zMeet, 0.2, 30, topY, -0.4)];
    return { prof, L, sCrest: at(Z_CREST), sMeet: at(zMeet), face };
  }, [wy, tw, zMeet, over, h, k]);
  const tint = kind === "flood" ? "#8A7554" : "#4E7A6A";
  const ridges = (f: number) => { const s = f * S.L; return 0.0 * ss(S.sCrest - 0.3, S.sCrest + 1.5, s) * (1 - ss(S.sMeet - 0.6, S.sMeet, s)); };
  const jump = (s: number) => k * 0.4 * Math.exp(-(((s - S.sMeet - 1.0) / 0.6) ** 2)) + k * 0.2 * Math.exp(-(((s - S.sMeet - 2.6) / 0.6) ** 2)) + k * 0.1 * Math.exp(-(((s - S.sMeet - 4.2) / 0.6) ** 2));
  const foam = (f: number) => { const s = f * S.L; return 0.9 * k * ss(S.sMeet - 0.5, S.sMeet + 0.6, s) * (1 - 0.9 * ss(S.sMeet + 1.5, S.sMeet + 6, s)); };
  return (
    <>
      <WaterBox a={ka} t={t} z0={-ZR} z1={0.15} y0={-1} y1={wy} d={XF} kind={kind} speed={1.1} edge={[-40, 0]} opacity={0.8} />
      <WaterFace pts={S.face} top={wy} bottom={TOE_Y} opacity={0.7} kind={kind} />
      <EdgeLine pts={S.prof.filter((p) => p[0] >= 0.1 && p[0] < 70).map(([z, y]) => [-0.008, y, z] as P3)} r={0.016} k={1.2} />
      <Sheet prof={S.prof} x0={0} x1={NEAR} t={t} speed={4.2} tint={tint} opacity={0.86} ripple={0.01} ridges={ridges} jump={jump} foam={foam} dx={0.1} />
      <Sheet prof={S.prof} x0={NEAR} x1={XF} t={t} speed={4.2} tint={tint} opacity={0.9} ripple={0.01} jump={jump} foam={foam} dx={2.5} />
      {/* the tail: its cut face only (the sheet is its surface out to z 80) */}
      <WaterBox a={ka} t={t} z0={zMeet - 0.2} z1={ZR} y0={-4} y1={tw} d={XF} kind={kind} speed={2.0} top={false} edge={[zMeet + 7, 70]} opacity={0.5} />
      <Surface a={ka} t={t} y={tw - 0.005} z0={zMeet + 6.9} z1={ZR} d={XF} color={kind === "flood" ? "#6E5A3E" : "#4C5A42"} speed={1.6} />
      <Boil z={zMeet + 1.2} y={tw} x0={0.05} x1={NEAR} t={t} n={Math.round(600 * k)} spread={2.2} />
      <Lace y={tw + 0.1} x0={0.02} x1={XF} z0={zMeet + 0.3} z1={churn[1]} t={t} speed={2.2} opacity={0.55 * k} tile={2.4} fadeIn={0.03} fadeOut={0.75} seed={5} />
      {/* the churn carried on downstream over the bed */}
      {[4, 22, 60].map((x, i) => <Plume key={x} p={[x, tw + 0.5, zMeet + 1.5]} t={t} n={40} rise={1} spread={3 + i} size={3 + i} life={2.6} wind={[0, 0, 0.8]} color="#FFFFFF" opacity={0.05 * k} seed={7 + i} />)}
    </>
  );
};
// sand torn up and carried off out of a hole (grains on arcs, a cloud of silt)
export const Digging: React.FC<{ z: number; y: number; t: number; k?: number }> = ({ z, y, t, k = 1 }) => {
  const grain = useMemo(() => new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.85 }), []);
  return (
    <>
      <Spray p={[0, y + 0.3, z]} x={[-0.03, 9]} n={Math.round(420 * k)} t={t} vz={[0.8, 3.6]} vy={[1.6, 4.4]} life={1.6} size={[0.02, 0.06]} m={grain} seed={8} floor={y - 0.2} dz={2.6} cols={["#C9A77A", "#A88A62", "#E0C79C", "#8E7656"]} g={4.5} />
      <Plume p={[1.5, y + 0.9, z + 0.6]} t={t} n={70} rise={1.6} spread={2.6} size={4.5} life={2.6} wind={[0, 0, 0.9]} color="#B99A70" opacity={0.36 * k} seed={12} />
      <Plume p={[9, y + 1.0, z + 0.8]} t={t} n={50} rise={1.6} spread={3.2} size={5} life={2.6} wind={[0, 0, 0.9]} color="#B99A70" opacity={0.22 * k} seed={13} />
    </>
  );
};

// ---------- a wooden country boat tipping rough stone over its side (boulder-fill) ----------
const poleM = new THREE.MeshStandardMaterial({ color: "#7A6450", roughness: 0.8 });
export const StoneBoat: React.FC<{ p: P3; t: number; rock: THREE.Material }> = ({ p, t, rock }) => {
  const load = useMemo(() => { const R = rnd(31), out: P3[] = []; for (let i = 0; i < 40; i++) out.push([(R() - 0.5) * 3.2, 0.55 + R() * 0.35, (R() - 0.5) * 1.0]); return out; }, []);
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  // stones thrown off the near side (toward -x), each on its own cycle: arc down to the water, then sinking slowly
  const falls = useMemo(() => { const R = rnd(37); return Array.from({ length: 9 }, () => ({ dz: (R() - 0.5) * 2.4, s: 0.18 + R() * 0.16, ph: R(), v: 1.2 + R() * 0.8 })); }, []);
  return (
    <group position={p}>
      <group position={[0, -0.4 + 0.03 * Math.sin(t * 1.2), 0]} rotation={[0.02, Math.PI / 2, 0.035 + 0.01 * Math.sin(t * 1.3)]}>
        <Model name="dowleswaram/models/country_boat" force L={8} />
        {load.map((q, i) => <mesh key={i} geometry={geo} material={rock} position={q} scale={[0.22, 0.16, 0.2]} rotation={[i, i * 2, 0]} castShadow />)}
        <Labourer action="throw" p={[0.6, 0.5, 0.25]} ry={Math.PI} t={t} seed={4} />
        <Labourer action="lift" p={[-1.2, 0.5, 0.2]} ry={Math.PI + 0.3} t={t} seed={6} phase={0.4} />
        <Labourer action="push" p={[3.0, 0.5, 0]} ry={-Math.PI / 2} t={t} seed={8} />
        <Pole a={[3.7, 0.6, 0.3]} b={[5.2, 5.0, 0.9]} r={0.04} m={poleM} />
      </group>
      {falls.map((f, i) => {
        const u = ((t * 0.5 + f.ph) % 1 + 1) % 1, T = 0.55;
        const air = Math.min(u * 2.2, T), x = -0.9 - f.v * air, yAir = 0.5 + 1.2 * air - 4.9 * air * air;
        const sink = Math.max(0, u * 2.2 - T) * 0.9;
        const y = yAir < -0.2 || u * 2.2 > T ? Math.min(yAir, -0.2) - sink : yAir;
        return <mesh key={i} geometry={geo} material={rock} position={[x, y, f.dz]} scale={f.s} rotation={[t * 2 + i, t + i, 0]} castShadow />;
      })}
    </group>
  );
};


// ---------- the three looks ----------
// in flood nobody is on the water; people only watch from a high dry bank downstream
const Life: React.FC<{ t: number; seed: number }> = ({ t, seed }) => (
  <>
    <Shoal c={[75, 0.2, 45]} s={[26, 3.6, 8]} t={t} people={[[-0.55, -0.15, -Math.PI / 2], [-0.5, 0.2, -Math.PI / 2 - 0.5], [-0.46, -0.3, -Math.PI / 2 + 0.4]]} />
    <Birds c={[35, 9, 18]} r={8} t={t} n={7} seed={seed} />
  </>
);
export const FallDigsBody: React.FC<{ ka: KalA; M: AnicutMats; sand: THREE.Material; t: number }> = ({ ka, M, sand, t }) => {
  const bed = useMemo(() => bedFor("digs"), []);
  const top = useMemo(() => sandTop(bed), [bed]);
  const c = Z_TOE + 6.8;
  return (
    <>
      <DemoAnicut M={M} />
      <Ground top={top} m={sand} />
      <Flood ka={ka} t={t} churn={[c - 0.5, Z_TOE + 34]} />
      <Digging z={c} y={bed(c)} t={t} />
      <Life t={t} seed={13} />
    </>
  );
};
export const BoulderBody: React.FC<{ ka: KalA; sa: SceneProps["sa"]; M: AnicutMats; sand: THREE.Material; t: number; fill?: boolean }> = ({ ka, sa, M, sand, t, fill }) => {
  const bed = useMemo(() => bedFor(fill ? "fill" : "bed"), [fill]);
  const top = useMemo(() => sandTop(bed), [bed]);
  const fresh = useMemo(() => new THREE.MeshStandardMaterial({ color: "#CDB08A", roughness: 0.92, metalness: 0 }), []);
  return (
    <>
      <DemoAnicut M={M} />
      <Ground top={top} m={sand} />
      <Apron s={fill ? "fill" : "bed"} bed={bed} sa={sa} M={M} fresh={fresh} />
      {fill ? (
        <>
          <Flood ka={ka} t={t} churn={[Z_TOE + 4, Z_TOE + 16]} wy={CREST_Y + 0.14} tw={1.55} kind="river" k={0.25} />
          <StoneBoat p={[5.5, 1.55, HOLE - 0.6]} t={t} rock={fresh} />
        </>
      ) : (
        <>
          <Flood ka={ka} t={t} churn={[HOLE - 0.5, AE + 14]} />
          <Digging z={HOLE} y={bed(HOLE)} t={t} k={0.85} />
        </>
      )}
      <Life t={t} seed={fill ? 17 : 15} />
    </>
  );
};
function useApronMats(sa: SceneProps["sa"], dt: DT) {
  const M = useAnicutMats(sa, dt, [0, 0, 0], "#D9C3A6");
  const sand = useMemo(() => strataSand(dt, { wl: -60, key: "demo-real-sand", tint: "#F3E8D2", sat: 0.5, deepK: 0.86 }), [dt]);
  return { M, sand };
}
export const FallDigsScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const { M, sand } = useApronMats(sa, dt);
  return <><Light ka={ka} cam={cam} span={45} /><FarBank /><FallDigsBody ka={ka} M={M} sand={sand} t={t} /></>;
};
export const BoulderBedScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const { M, sand } = useApronMats(sa, dt);
  return <><Light ka={ka} cam={cam} span={45} /><FarBank /><BoulderBody ka={ka} sa={sa} M={M} sand={sand} t={t} /></>;
};
export const BoulderFillScene: React.FC<SceneProps> = ({ sa, ka, dt, cam, t }) => {
  const { M, sand } = useApronMats(sa, dt);
  return <><Light ka={ka} cam={cam} span={45} /><FarBank /><BoulderBody ka={ka} sa={sa} M={M} sand={sand} t={t} fill /></>;
};
