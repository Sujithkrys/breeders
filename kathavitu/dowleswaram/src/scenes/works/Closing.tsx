// 1850 - closing the last gap of the Ralli branch, rebuilt to the 1849 method drawing (Walch I, plate facing
// p.51, "Method of closing the breach of the Rallee division": (A) palmyra "horses" put together on a flat, tilted into
// place and guyed; (B) mats of bazaloos, bamboos and grass about one foot thick floated into place, made fast at the
// upper end and sunk with stones at the other; (C) stones thrown along the breach and round the upper leg of each
// horse; (E) stone thrown in to close after the mats were down). Forbes: "By the 23rd April the gap was closed... the
// Godavari with a million-and-a-half cubic yards of water passing every hour was turned aside." 25-ton boats.
// The masonry ends follow the 1852 "Sections as completed": a low weir ~12 ft above the bed, a flat 19 ft crest with a
// small upstand at its upstream edge, a concave (ogee) 28 ft slope down to the toe, and a rough-stone apron of loose
// boulders running ~75 ft downstream. Gap width, water levels, horse spacing, mat extent and the crowd are illustrative.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";
import { Model } from "../../../../steel/src/models";
import { KalLight, RealWater, sunDir } from "../../../../kaleshwaram/src/env";
import { Sparks } from "../../../../steel/src/fx";
import { Labourer, Action } from "../../people";
import { Matt } from "./chute";
import { Chute as HChute } from "../hero/water";
import { FT, SceneProps, extrudeX, triMat } from "../../kit";
import { P3, Palm, Pole, Rocks, pilePts, rockGeoSmooth, triFrom, weaveTexture } from "./common";

// ---------- the 1852 section (z downstream from the upstream face, y up from the river bed) ----------
const CREST_Y = 12 * FT, CREST_W = 19 * FT, SLOPE_L = 28 * FT, TOE_Y = 0.55, TOE_Z = CREST_W + SLOPE_L, APRON_L = 75 * FT, UPST = 0.4;
function section() {
  const sh = new THREE.Shape();
  sh.moveTo(0, -1.6); sh.lineTo(0, CREST_Y); sh.lineTo(CREST_W, CREST_Y);
  for (let i = 1; i <= 24; i++) { const s = i / 24, k = s * s * (3 - 2 * s) * 0.55 + s * 0.45; sh.lineTo(CREST_W + SLOPE_L * s, CREST_Y - (CREST_Y - TOE_Y) * k); }   // concave ogee fall
  sh.lineTo(TOE_Z, -1.6); sh.lineTo(0, -1.6);
  return sh;
}
const GL = -6.5, GR = 6.5;
// the section as a flat face in the plane x (for the broken ends)
function capGeo(x: number) { const g = new THREE.ShapeGeometry(section(), 4); g.rotateY(-Math.PI / 2); g.translate(x, 0, 0); return g; }            // the two finished masonry ends; the closure works fill the gap between them
const UP_Y = 2.9, DN_Y = 0.3;    // the pond held up behind the closure / the river below
const OPEN0 = 0.6;                // the closure is done (mats down, stone over them) from GL to here; open beyond
const CH = (OPEN0 + GR) / 2;      // centre of the last opening
const HZ = 1.0, HTOP = 5.4;       // the line of horses (z) and their tops

// the phase that puts a "throw" labourer (people.tsx timing) at fraction u of his cycle at time t
const T_THROW = 3.3;
function throwPhase(seed: number, t: number, u: number) {
  const k = ((Math.sin(seed * 12.9898 + 4.1) * 43758.5453) % 1 + 1) % 1, T = 2.6 / (0.95 + 0.1 * k);
  return u - t / T - k * 0.37;
}
// far bank: palmyras and broadleaf trees in the haze
const FAR = Array.from({ length: 30 }, (_, i) => ({ x: -330 + i * 14 + ((i * 37) % 9), z: -300 - ((i * 53) % 30), k: i % 5 === 2 ? "tree2" : i % 7 === 4 ? "tree4" : "tree3", h: i % 5 === 2 ? 13 : 14 + (i % 4) * 2.5, ry: i * 1.7 }));

// stones flying off baskets: each thrower sends one every `per` seconds along a short arc
type Throw = { from: P3; to: P3; per: number; ph: number };
const stoneGeo = rockGeoSmooth(2, 2);
const ROCK = [rockGeoSmooth(1, 2), rockGeoSmooth(3, 2), rockGeoSmooth(5, 2), rockGeoSmooth(7, 2)];
const Flying: React.FC<{ th: Throw[]; t: number; m: THREE.Material }> = ({ th, t, m }) => {
  const K = 4, mesh = useMemo(() => { const im = new THREE.InstancedMesh(stoneGeo, m, th.length * K); im.castShadow = true; im.frustumCulled = false; return im; }, [th.length, m]);
  const o = new THREE.Object3D(), R = rnd(5);
  th.forEach((w, i) => {
    for (let k = 0; k < K; k++) {
      const T = 0.9, u = ((t + w.ph + k * 0.11) % w.per) / T, s = 0.08 + R() * 0.1;
      if (u > 1) { o.position.set(0, -50, 0); o.scale.setScalar(0.001); }
      else {
        const x = w.from[0] + (w.to[0] - w.from[0]) * u + (R() - 0.5) * 0.4 * u, z = w.from[2] + (w.to[2] - w.from[2]) * u + (R() - 0.5) * 0.4 * u;
        o.position.set(x, w.from[1] + (w.to[1] - w.from[1]) * u + 2.0 * u * (1 - u), z); o.scale.set(s, s * 0.8, s * 1.1);
      }
      o.rotation.set(t * 3 + i, t * 2 + k, 0); o.updateMatrix(); mesh.setMatrixAt(i * K + k, o.matrix);
    }
  });
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

// a palmyra "horse": a trestle of palm trunks - raking legs upstream and down, cross ties, lashed at the top
const Horse: React.FC<{ x: number; m: THREE.Material; rope: THREE.Material; lean?: number }> = ({ x, m, rope, lean = 0 }) => {
  const top: P3 = [x + lean, HTOP, HZ], bed = -3.4;
  const up: P3[] = [[x - 0.75, bed, HZ - 4.6], [x + 0.75, bed, HZ - 4.6]], dn: P3[] = [[x - 0.7, bed, HZ + 3.6], [x + 0.7, bed, HZ + 3.6]];
  const at = (a: P3, b: P3, k: number): P3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  return (
    <group>
      {/* each leg runs on past the lashing, so the tops cross like the drawing's */}
      {[...up, ...dn].map((f, i) => <Pole key={i} a={f} b={at(f, [top[0] + (i % 2 ? -0.1 : 0.1), top[1], top[2]], 1.14)} r={0.15} r2={0.12} m={m} />)}
      {[0.78, 0.9].map((k) => <Pole key={k} a={at(up[0], top, k)} b={at(dn[0], top, k)} r={0.09} m={m} />)}
      {[0.78, 0.9].map((k) => <Pole key={`r${k}`} a={at(up[1], top, k)} b={at(dn[1], top, k)} r={0.09} m={m} />)}
      <Pole a={at(dn[0], top, 0.8)} b={at(dn[1], top, 0.8)} r={0.08} m={m} />
      <Pole a={at(up[0], top, 0.75)} b={at(dn[1], top, 0.92)} r={0.07} m={m} />
      <mesh position={[top[0], top[1] + 0.1, top[2]]} material={rope}><sphereGeometry args={[0.22, 10, 8]} /></mesh>
      {/* a guy from the top back upstream to a stake in the stone */}
      <Pole a={[top[0], top[1] + 0.1, top[2]]} b={[x + lean * 2, UP_Y + 0.05, HZ - 9]} r={0.02} m={rope} />
    </group>
  );
};

export const ClosingScene: React.FC<SceneProps> = ({ ka, sa, dt, cam, t }) => {
  const az = 3.0, sun = sunDir(ka, az, 0.2);
  const m = useMemo(() => {
    const rockSet = [sa.rock.map, sa.rock.normalMap, sa.rock.roughnessMap];
    const matTex = weaveTexture().clone(); matTex.repeat.set(9, 6); matTex.needsUpdate = true;
    return {
      stone: triMat(dt, "cutStone", 2.8, "#EDC9A2", 0.9),
      rough: triFrom(rockSet, "rock", 1.2, "#C9A684", 1.25),
      apron: triFrom(rockSet, "rock", 1.4, "#9E8670", 1.2),
      bed: triMat(dt, "riverbed", 4, "#B89C80", 1),
      bank: triMat(dt, "wetSand", 5, "#C9B08A", 1),
      palm: triMat(dt, "bark", 0.9, "#8C7A66", 1.2),
      rope: new THREE.MeshStandardMaterial({ color: "#8E7650", roughness: 1 }),
      mat: new THREE.MeshStandardMaterial({ map: matTex, color: "#BDAE8E", roughness: 1, side: THREE.DoubleSide }),
      matWet: new THREE.MeshStandardMaterial({ map: matTex, color: "#6E5C3C", roughness: 0.8, side: THREE.DoubleSide }),
      wood: triMat(dt, "planks", 1.4, "#8C7056", 1),
      trunk: new THREE.MeshStandardMaterial({ color: "#3E342A", roughness: 1 }),
      leaf: new THREE.MeshStandardMaterial({ color: "#4A5530", roughness: 0.9, side: THREE.DoubleSide }),
    };
  }, [sa, dt]);
  const geoL = useMemo(() => extrudeX(section(), -140, GL), []), geoR = useMemo(() => extrudeX(section(), GR, 140), []);
  // the rough-stone apron of loose boulders below the toe of each end
  const apron = useMemo(() => {
    const R = rnd(31), out: number[][] = [];
    for (let i = 0; i < 2600; i++) {
      const side = R() < 0.5 ? -1 : 1, x = side < 0 ? GL - 0.5 - R() * 40 : GR + 0.5 + R() * 40, z = TOE_Z + Math.pow(R(), 0.8) * APRON_L, k = (z - TOE_Z) / APRON_L;
      out.push([x, (1 - k) * 0.9 + R() * 0.25, z, 0.3 + R() * 0.38]);
    }
    return out;
  }, []);
  // the closure: rough stone heaped behind and over the mats across the closed part, thinning to the opening; stone
  // round the upper feet of the horses all along
  const closure = useMemo(() => {
    const R = rnd(17), out: number[][] = [];
    for (let i = 0; i < 2600; i++) {
      const x = GL - 0.3 + (OPEN0 - GL + 0.8) * Math.pow(R(), 0.85), z = HZ - 1 + R() * 8, kx = (x - GL) / (OPEN0 - GL);
      const ridge = 1 - Math.pow(Math.abs(z - HZ - 2.2) / 5.2, 2), top = (CREST_Y - 0.35) * (1 - 0.5 * kx * kx) * Math.max(0, ridge);
      const y = Math.min(top, -0.5 + R() * (top + 0.8)); if (y < -0.6) continue;
      out.push([x, y, z, 0.2 + R() * R() * 0.45]);
    }
    for (let i = 0; i < 420; i++) out.push([GL + R() * (GR - GL), -0.3 + R() * 1.2, HZ - 4.2 + R() * 1.6, 0.25 + R() * 0.3]);
    // stone washed and spilled downstream of the closure, breaking the surface in the shallows below it
    // (a dense toe running down under the water - every stone rests on the ones below it, none sit on the surface)
    for (let i = 0; i < 1400; i++) { const k = Math.pow(R(), 0.9), z = HZ + 6.5 + k * 9, x = GL - 2 + R() * (OPEN0 - GL + 1.2) - k * 0.6, s = 0.2 + R() * 0.3; out.push([x, 1.1 - k * 2.4 + R() * 0.25 - s * 0.3, z, s]); }
    return out;
  }, []);
  const piles = useMemo(() => [...pilePts([-13, CREST_Y, 2.8], 1.1, 0.7, 110, 3, 0.12, 0.26), ...pilePts([-21, CREST_Y, 2.4], 1.1, 0.7, 110, 4, 0.12, 0.26), ...pilePts([13, CREST_Y, 2.8], 1.1, 0.7, 110, 5, 0.12, 0.26), ...pilePts([21, CREST_Y, 2.4], 1.0, 0.6, 90, 6, 0.12, 0.26)], []);
  const boatLoad = useMemo(() => pilePts([0, 0, 0], 1.6, 0.7, 120, 9, 0.14, 0.28, 0.4), []);
  const horses = useMemo(() => Array.from({ length: 7 }, (_, i) => GL + 0.7 + i * ((GR - GL - 1.4) / 6)), []);
  // people: files carrying head-loads along both crests to the gap and walking back; men on the closure throwing
  // stone into the opening; men at the right end's edge lifting and throwing; boat crews tipping baskets
  const people = useMemo(() => {
    const out: { a: Action; p: P3; ry: number; seed: number; ph: number }[] = [];
    for (let i = 0; i < 7; i++) out.push({ a: i % 2 ? "walk" : "carry", p: [GL - 4 - i * 2.6, CREST_Y, i % 2 ? 3.9 : 1.6], ry: i % 2 ? -Math.PI / 2 : Math.PI / 2, seed: 40 + i, ph: i * 0.19 });
    for (let i = 0; i < 6; i++) out.push({ a: i % 2 ? "walk" : "carry", p: [GR + 4 + i * 2.7, CREST_Y, i % 2 ? 3.9 : 1.6], ry: i % 2 ? Math.PI / 2 : -Math.PI / 2, seed: 50 + i, ph: i * 0.23 });
    // (nobody stands on the closure heap: the gap is 20-30 ft deep, all work there is from the boats, the frames and the finished ends)
    // the two men at the right end's edge are timed to be mid-throw at T_THROW (one just releasing, one winding up)
    for (const [z, a, seed, u] of [[1.5, "throw", 71, 0.78], [3.3, "throw", 73, 0.55], [7.0, "lift", 75, 0.4]] as [number, Action, number, number][]) out.push({ a, p: [GR + 0.7, CREST_Y, z], ry: -Math.PI / 2, seed, ph: a === "throw" ? throwPhase(seed, T_THROW, u) : z * 0.3 });
    return out;
  }, []);
  const throwers: Throw[] = useMemo(() => [
    { from: [3.2, 4.0, -6.6], to: [CH - 0.5, UP_Y, -3.2], per: 1.3, ph: 0.4 }, { from: [5.6, 4.0, -6.8], to: [CH + 1.2, UP_Y, -3.4], per: 1.6, ph: 1.0 },
  ], []);
  const boats: { p: P3; ry: number; crew: [number, number, Action][] }[] = [
    { p: [4.2, 0, -8.5], ry: 0.06, crew: [[-3.4, 0.9, "lift"], [-1, 1.0, "throw"], [1.5, 1.0, "throw"], [3.6, 0.9, "lift"]] },
    { p: [-7, 0, -17], ry: -0.3, crew: [[-3, 0.2, "idle"], [2.8, 0.2, "pull"]] },
    { p: [12, 0, -24], ry: 0.45, crew: [[-3, 0.2, "pull"], [0.4, 0.4, "idle"], [3, 0.2, "lift"]] },
  ];
  return (
    <>
      <KalLight a={ka} at={cam} az={az} span={34} sun={3.6} exposure={0.78} minEl={0.22} />
      {/* the two finished ends: cut-stone crest and ogee fall, a small upstand along the upstream edge */}
      {/* the broken ends of the finished masonry at the gap: rough rubble faces, not a clean box */}
      {[GL + 0.02, GR - 0.02].map((x) => <mesh key={x} geometry={capGeo(x)} material={m.rough} />)}
      <mesh geometry={geoL} material={m.stone} castShadow receiveShadow />
      <mesh geometry={geoR} material={m.stone} castShadow receiveShadow />
      {[[-140, GL], [GR, 140]].map(([a, b], i) => <mesh key={i} position={[(a + b) / 2, CREST_Y + UPST / 2, 0.22]} material={m.stone} castShadow receiveShadow><boxGeometry args={[b - a, UPST, 0.44]} /></mesh>)}
      <Rocks pts={apron} m={m.apron} seed={43} geo={ROCK[3]} />
      {/* river bed, the far bank with trees in the haze */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, 0]} material={m.bed} receiveShadow><planeGeometry args={[1400, 1400]} /></mesh>
      <mesh position={[0, UP_Y - 1, -330]} scale={[700, 3.2, 60]} material={m.bank} receiveShadow><sphereGeometry args={[1, 64, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {FAR.map((f, i) => <Model key={i} name={f.k} force h={f.h} p={[f.x, UP_Y + 1.8, f.z]} ry={f.ry} />)}
      {Array.from({ length: 16 }, (_, i) => <Palm key={`p${i}`} p={[-260 + i * 33 + ((i * 13) % 7), UP_Y + 1.6, -292 - ((i * 41) % 18)]} h={15 + (i % 4) * 2} trunk={m.trunk} leaf={m.leaf} seed={i + 3} />)}
      {/* the river: matt grey-green with a tan cast, held up above the closure, low below it */}
      <Matt env={0.3} rough={0.4}>
      <RealWater a={ka} y={UP_Y} x0={-700} x1={700} z0={-700} z1={0.05} t={t} sun={sun} color="#4E5440" distortion={1.4} size={0.9} speed={0.5} />
      <RealWater a={ka} y={DN_Y} x0={-700} x1={700} z0={12} z1={700} t={t} sun={sun} color="#57553F" distortion={2.4} size={0.8} speed={1.4} />
      </Matt>
      {/* through the opening: a dark glassy tongue drawn down between the horse legs, breaking below into sharp
          standing-wave ridges and lace foam drifting off downstream */}
      <Matt env={0.04} rough={0.7}>
        <HChute pts={[[CH, UP_Y - 0.03, -10], [CH, UP_Y - 0.25, -1.5], [CH, 2.15, 3.5], [CH, 1.3, 8], [CH + 0.2, 0.62, 12.5], [CH + 0.6, DN_Y - 0.25, 16], [CH + 0.9, DN_Y - 1.2, 19]]}
          widths={[GR - OPEN0 + 9, GR - OPEN0 + 0.6, GR - OPEN0, GR - OPEN0, GR - OPEN0 + 1.5, GR - OPEN0 + 5, GR - OPEN0 + 7]} t={t} speed={11} hump={0.3} jump={0.62} seed={2} color="#5C5236" stand={0.8} tile={2.4} foamK={0.4} />
      </Matt>
      {[[GR - 3.8, 2.3, 1.5], [GR - 3.6, 2.3, 3.3]].map((q, i) => <Sparks key={`sp${i}`} p={q as P3} dir={[0.2, 1, 0]} t={t + i * 0.5} n={140} speed={2.4} spread={0.7} life={0.7} size={0.04} seed={i + 30} color="#F4EEE2" />)}
      {[[OPEN0 + 0.4, 2.4, 1.5], [CH - 1.2, 1.3, 9.5], [CH + 1.4, 1.2, 10.5], [CH, 1.0, 13], [GR - 0.6, 2.5, 1.2]].map((q, i) => <Sparks key={i} p={q as P3} dir={[0, 1, 0.6]} t={t + i * 0.37} n={120} speed={2.6} spread={1.2} life={0.8} size={0.035} seed={i + 3} color="#FFF6E0" />)}
      {/* the closure: a line of palmyra horses across the gap, grass-and-bamboo mats on their upstream face over the
          closed part (one more being floated in), rough stone heaped behind and over them */}
      {horses.map((x, i) => <Horse key={i} x={x} m={m.palm} rope={m.rope} lean={((i * 7) % 3 - 1) * 0.06} />)}
      <Pole a={[horses[0], HTOP + 0.2, HZ]} b={[horses[horses.length - 1], HTOP + 0.2, HZ]} r={0.1} m={m.palm} />
      <group position={[(GL + OPEN0) / 2, 0, 0]}>
        {/* lies on the upstream legs: from just under the horse tops down the 59-degree rake into the water */}
        <mesh position={[0, HTOP - 3.75, HZ - 2.55]} rotation={[Math.PI - Math.atan2(HTOP + 3.4, 4.6), 0, 0]} material={m.mat} castShadow receiveShadow>
          <boxGeometry args={[OPEN0 - GL + 0.4, 0.3, 8.5]} />
        </mesh>
      </group>
      <mesh position={[(OPEN0 + GR) / 2 - 1.2, UP_Y + 0.08, -4.6]} rotation={[0, 0.08, 0]} material={m.matWet} castShadow receiveShadow><boxGeometry args={[3.6, 0.28, 5.2]} /></mesh>
      <Rocks pts={closure} m={m.rough} seed={41} geo={ROCK[0]} />
      <Rocks pts={piles} m={m.rough} seed={42} geo={ROCK[1]} />
      <Flying th={throwers} t={t} m={m.rough} />
      {people.map((q, i) => <Labourer key={i} action={q.a} p={q.p} ry={q.ry} t={t} seed={q.seed} phase={q.ph} />)}
      {/* 25-ton country boats laden with rough stone; crews lifting baskets and throwing in, others poling */}
      {boats.map((b, i) => (
        <group key={i} position={[b.p[0], UP_Y - 0.75, b.p[2]]} rotation={[0, b.ry, 0]}>
          <Model name="dowleswaram/models/country_boat" force L={12} />
          <group position={[0, 0.75, 0]}><Rocks pts={boatLoad} m={m.rough} seed={50 + i} geo={ROCK[2]} /></group>
          {b.crew.map(([x, z, a], k) => <Labourer key={k} action={a} p={[x, 0.78, z]} ry={a === "throw" || a === "lift" ? 0 : (k % 2 ? Math.PI / 2 : -Math.PI / 2)} t={t} seed={80 + i * 5 + k} phase={a === "throw" ? throwPhase(80 + i * 5 + k, T_THROW, k % 2 ? 0.72 : 0.6) : k * 0.31} />)}
          <Pole a={[-5.2, 0.6, -0.8]} b={[-6.6, 6.2, -1.6]} r={0.045} m={m.wood} />
        </group>
      ))}
    </>
  );
};
