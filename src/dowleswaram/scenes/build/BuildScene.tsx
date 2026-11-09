// The film's spine: one stretch of the Dowleswaram anicut in the Godavari bed, built from empty sand to the finished
// weir. buildScene(stage) gives the scene for one stage (0..8, fractional allowed); every element is built from the near
// end (x = 0) outward, so a part-built stage shows a construction front with crews, poles, heaps and baskets.
// In the foundation stages the bed in front of the near end is dug out and the ground is cut clean at x = 0.
// Everything is a pure function of the clock t.
import React, { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rnd } from "../../../steel/kit";
import { Model } from "../../../steel/models";
import { Plume } from "../../../steel/life";
import { Heap } from "../../../steel/world";
import { KalLight, RealWater, sunDir } from "../../../kaleshwaram/env";
import { SceneProps, triMat } from "../../kit";
import { Palmyras } from "../hero/palms";
import { Birds } from "../hero/birds";
import { Action } from "../site/people";
import { FlowRibbon } from "../site/water";
import { Bags, CLOTH, Grass, LevelTripod, Men, ManP, RangingRods, ShapeWater, Staff, TURB, matMaterial, sandMat, useSiteMats } from "../site/common";
import { HeadBasket, Pole, Rocks as Pile, Blocks as LooseBlocks, pilePts, stackBlocks } from "../works/common";
import { APRON_END, COURSES, CREST_Y, SHAPES, WELL_DEPTH, Z_CREST, Z_TOE, apronY, useAnicutMats } from "../section/anicut";
import { hook, masonryMat, strataSand } from "../section/mats";
import { Blocks, BrickStack, DimLine, EdgeLine, Fill, GlowLine, P2, P3, Rocks, RubbleFace, faceX, poly, ringGeo } from "../section/parts";
import { POND, Sheet, TAIL, ToeFoam } from "./water";
import { BUND_X, CH0, CH1, FAR1, Fronts, LN, NW, PIT, R0, RI, ROWS, S, SEC, WATER, bedH, chX, clipY, fronts, groundH, pitH, ss, yRange } from "./world";

const TOP = CREST_Y - 4 * 0.3048;   // top of the front wall = underside of the skin (2.44 m)

// ---------- ground ----------
const Ground: React.FC<{ s: number; x0: number; x1: number; z0: number; z1: number; dx: number; m: THREE.Material }> = ({ s, x0, x1, z0, z1, dx, m }) => {
  const geo = useMemo(() => {
    const NX = Math.round((x1 - x0) / dx), NZ = Math.round((z1 - z0) / dx);
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, NX, NZ); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = groundH(x, z, s); p.setY(i, y);
      const wet = Math.max(1 - ss(WATER + 0.05, WATER + 0.5, y), 0.45 * ss(-0.4, -2.0, y)), k = 1 - 0.34 * wet;
      c.set([k, k * 0.96, k * 0.91], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
  }, [s, x0, x1, z0, z1, dx]);
  return <mesh geometry={geo} material={m} receiveShadow />;
};
// the riverbed's sand with the sinking wells' mouths opened and the wells-to-be marked out in lime rings
function groundMat(dt: SceneProps["dt"], f: Fronts) {
  const u = {
    uHole: { value: new THREE.Vector4(f.wellsF + 0.01, f.wellsF + f.sinkZ, f.wellsR + 0.01, f.wellsR + f.sinkZ) },
    uMark: { value: new THREE.Vector4(f.wellsF + f.sinkZ - 0.01, f.marks, f.wellsR + f.sinkZ - 0.01, f.marks) },
    uRows: { value: new THREE.Vector2(ROWS[0], ROWS[1]) }, uWS: { value: new THREE.Vector3(S, RI, R0) },
  };
  return hook(sandMat(dt, 2.4, "#CFB993", 0.5), {
    key: "bld-ground", uniforms: u,
    common: "uniform vec4 uHole; uniform vec4 uMark; uniform vec2 uRows; uniform vec3 uWS;",
    color: `{
      float cx = floor(vTP.x / uWS.x + 0.5) * uWS.x;
      for (int r = 0; r < 2; r++) {
        float zr = r == 0 ? uRows.x : uRows.y; vec2 hr = r == 0 ? uHole.xy : uHole.zw; vec2 mr = r == 0 ? uMark.xy : uMark.zw;
        float d = length(vec2(vTP.x - cx, vTP.z - zr));
        if (cx > hr.x && cx < hr.y && d < uWS.y && cx > 0.5) discard;
        if (cx > mr.x && cx < mr.y + 0.01) {
          float ring = 1.0 - smoothstep(0.035, 0.07, abs(d - uWS.z));
          float dot0 = 1.0 - smoothstep(0.04, 0.07, d);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.95, 0.9), max(ring, dot0) * 0.9);
        }
      }
    }`,
  });
}

// the excavation face at x = 0: the natural bed cut down to the pit floor
function faceGeo(s: number) {
  const top: P2[] = [], bot: P2[] = [];
  for (let z = PIT.z0 - 4; z <= PIT.z1 + 4.001; z += 0.2) { top.push([z, bedH(0.001, z, s)]); bot.push([z, pitH(-0.001, z, s)]); }
  return faceX(poly([...bot, ...top.reverse()]), 0.012);
}

// ---------- a section extruded from x0 to the front X, then a racked (stepped) or tapered end over `rack` ----------
function stagedGeo(pts: P2[], x0: number, X: number, rack: number, n: number, taper = false) {
  const parts: THREE.BufferGeometry[] = [];
  const ext = (shape: P2[], a: number, b: number, steps = 1) => {
    if (b - a < 0.02 || shape.length < 3) return null;
    const g = new THREE.ExtrudeGeometry(poly(shape), { depth: b - a, bevelEnabled: false, curveSegments: 4, steps });
    g.rotateY(-Math.PI / 2); g.translate(b, 0, 0); return g;
  };
  const [y0, y1] = yRange(pts);
  const full = ext(pts, x0, X); if (full) parts.push(full);
  if (rack > 0) {
    if (taper) {
      const g = ext(pts, X, X + rack, 12);
      if (g) {
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const k = Math.min(1, Math.max(0, (p.getX(i) - X) / rack)), f = 1 - k * k * (3 - 2 * k) * 0.97; p.setY(i, y0 + (p.getY(i) - y0) * f); }
        parts.push(g);
      }
    } else for (let j = 0; j < n; j++) {
      const yc = y0 + ((y1 - y0) * (n - j)) / (n + 1), g = ext(clipY(pts, yc), X + (j * rack) / n, X + ((j + 1) * rack) / n);
      if (g) parts.push(g);
    }
  }
  if (!parts.length) return null;
  const m = mergeGeometries(parts.map((g) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute("uv"); return q; }));
  m.computeVertexNormals(); return m;
}
const Staged: React.FC<{ pts: P2[]; x0: number; X: number; rack?: number; n?: number; taper?: boolean; m: THREE.Material }> = ({ pts, x0, X, rack = 0, n = 4, taper, m }) => {
  const g = useMemo(() => stagedGeo(pts, x0, X, rack, n, taper), [pts, x0, X, rack, n, taper]);
  return g ? <mesh geometry={g} material={m} castShadow receiveShadow /> : null;
};

// ---------- the wells (two rows, 6 ft brick rings) ----------
const ringG = ringGeo(R0, RI, 1, 0, Math.PI * 2, 40);
const discG = new THREE.CylinderGeometry(RI, RI, 0.04, 32);
type WellsP = { f: Fronts; s: number; cut: boolean; brick: THREE.Material; fill: THREE.Material; sand: THREE.Material; timber: THREE.Material };
const Wells: React.FC<WellsP> = ({ f, s, cut, brick, fill, sand, timber }) => {
  const im = useMemo(() => {
    const rings: THREE.Matrix4[] = [], tops: THREE.Matrix4[] = [], digs: THREE.Matrix4[] = [], o = new THREE.Object3D();
    ROWS.forEach((z, r) => {
      const W = r === 0 ? f.wellsF : f.wellsR, cover = r === 0 ? f.front : f.curtain;
      for (let i = cut ? 1 : 0; i < NW; i++) {
        const x = i * S; if (x + R0 < cover - 0.5) continue;
        if (x <= W) {
          o.position.set(x, -0.25, z); o.scale.set(1, 0.31, 1); o.updateMatrix(); rings.push(o.matrix.clone());
          o.position.set(x, 0.04, z); o.scale.set(1, 1, 1); o.updateMatrix(); tops.push(o.matrix.clone());
        } else if (x < W + f.sinkZ) {
          const k = 1 - (x - W) / f.sinkZ, bot = -WELL_DEPTH * k, top = 0.06 + 0.75 * (1 - k * k);
          o.position.set(x, bot, z); o.scale.set(1, top - bot, 1); o.updateMatrix(); rings.push(o.matrix.clone());
          o.position.set(x, bot + 0.3, z); o.scale.set(1, 1, 1); o.updateMatrix(); digs.push(o.matrix.clone());
        }
      }
    });
    const mk = (g: THREE.BufferGeometry, m: THREE.Material, l: THREE.Matrix4[]) => { const q = new THREE.InstancedMesh(g, m, Math.max(1, l.length)); q.count = l.length; l.forEach((x, i) => q.setMatrixAt(i, x)); q.castShadow = q.receiveShadow = true; q.computeBoundingSphere(); return q; };
    return [mk(ringG, brick, rings), mk(discG, fill, tops), mk(discG, sand, digs)];
  }, [f, s, cut, brick, fill, sand]);
  const half = useMemo(() => ({ ring: ringGeo(R0, RI, WELL_DEPTH, -Math.PI / 2, Math.PI / 2), fill: ringGeo(RI, 0, WELL_DEPTH, -Math.PI / 2, Math.PI / 2), curb: ringGeo(R0 + 0.02, RI - 0.07, 0.2, -Math.PI / 2, Math.PI / 2) }), []);
  return <>
    {im.map((q, i) => <primitive key={i} object={q} />)}
    {cut ? ROWS.map((z) => (
      <group key={z} position={[-0.002, -WELL_DEPTH, z]}>
        <mesh geometry={half.curb} material={timber} position={[0, -0.2, 0]} castShadow receiveShadow />
        <mesh geometry={half.ring} material={brick} castShadow receiveShadow />
        <mesh geometry={half.fill} material={fill} receiveShadow />
      </group>
    )) : null}
  </>;
};

// cast-iron grooved posts along the crest's upstream edge, 8 ft apart
const Posts: React.FC<{ x0: number; x1: number; m: THREE.Material }> = ({ x0, x1, m }) => {
  const mesh = useMemo(() => {
    const st = 8 * 0.3048, n = Math.max(0, Math.floor((x1 - x0) / st)), im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m, Math.max(1, n * 2)), o = new THREE.Object3D();
    im.count = n * 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + 0.35 + i * st;
      o.position.set(x, CREST_Y + 0.14 + 0.3, 0.3); o.scale.set(0.11, 0.6, 0.05); o.updateMatrix(); im.setMatrixAt(i * 2, o.matrix);
      o.position.set(x, CREST_Y + 0.14 + 0.3, 0.36); o.scale.set(0.035, 0.6, 0.12); o.updateMatrix(); im.setMatrixAt(i * 2 + 1, o.matrix);
    }
    im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); return im;
  }, [x0, x1, m]);
  return <primitive object={mesh} />;
};

// a palmyra sheer-legs (three poles to an apex) with a rope and basket hanging from it
const SheerLegs: React.FC<{ at: P3; h: number; hang: number; m: THREE.Material; rope: THREE.Material; basket: THREE.Material; fill?: THREE.Material; rot?: number }> = ({ at, h, hang, m, rope, basket, fill, rot = 0 }) => {
  const apex: P3 = [at[0], at[1] + h, at[2]];
  return <>
    {[0.3, 2.4, 4.4].map((a, i) => <Pole key={i} a={[at[0] + Math.cos(a + rot) * h * 0.42, at[1] - 0.05, at[2] + Math.sin(a + rot) * h * 0.42]} b={apex} r={0.075} m={m} />)}
    <Pole a={[apex[0], apex[1] - 0.15, apex[2]]} b={[at[0], hang + 0.45, at[2]]} r={0.012} m={rope} />
    <group position={[at[0], hang, at[2]]}><HeadBasketLike m={basket} fill={fill} /></group>
  </>;
};
const HeadBasketLike: React.FC<{ m: THREE.Material; fill?: THREE.Material }> = ({ m, fill }) => (
  <>
    <mesh material={m} castShadow><cylinderGeometry args={[0.3, 0.2, 0.22, 16, 1, true]} /></mesh>
    {fill ? <mesh material={fill} position={[0, 0.08, 0]} scale={[0.28, 0.1, 0.28]} castShadow><sphereGeometry args={[1, 14, 8]} /></mesh> : null}
  </>
);

// ---------- the scene ----------
export const buildScene = (stage: number): React.FC<SceneProps> => {
  const Comp: React.FC<SceneProps> = ({ sa, ka, dt, cam, t, L }) => {
    const s = stage, f = useMemo(() => fronts(s), []);
    const cut = s >= 1.9 && s < 7.95, done = s >= 7.95;
    const X0 = done ? -110 : 0;
    const FX = (v: number) => (done ? LN : v);   // fronts (stage 8: everything to the end of the detailed stretch)
    const az = L.az ?? 2.35, sun = useMemo(() => sunDir(ka, az, 0.32), [ka, az]);
    const m = useSiteMats(sa, dt);
    const A = useAnicutMats(sa, dt, [0, 0, 0], "#EAD6B8", { wetK: 0.45, deepK: 1.0, key: "-bld" });
    const M = useMemo(() => ({
      ground: groundMat(dt, f),
      face: strataSand(dt, { wl: PIT.F + 0.45, key: "bld-face", dryLift: 1.0, sat: 0.85, tint: "#EACDA4", wetK: 0.55, deepK: 1.0 }),
      inner: strataSand(dt, { wl: 5, key: "bld-inner", sat: 0.85, tint: "#C9B08E" }),
      spoil: hook(triMat(dt, "wetSand", 1.6, "#FFFFFF", 0.8), { key: "bld-spoil", color: "{ float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = vec3(0.74, 0.63, 0.48) * (0.5 + 3.2 * l); }" }),
      locked: strataSand(dt, { wl: PIT.F + 0.25, key: "bld-lock", dryLift: 1.0, sat: 0.85, tint: "#F0D2A8", wetK: 0.5, deepK: 1.0, glow: [0, 0, 0] }),
      rubbleTop: masonryMat(sa.rock.map, { cell: 0.26, joint: 0.04, asp: 1.6, key: "bld-rubble", seed: 5, mortar: "#DCD0B8", pal: ["#B89E80", "#A08568", "#C9B293", "#8E7C68"], bump: 0.55 }),
      wellTop: triMat(dt, "rubble", 0.8, "#CDB497", 0.9),
      timber: triMat(dt, "bark", 0.5, "#9C7E5E", 1),
      pole: triMat(dt, "bark", 0.6, "#8A7256", 1.1),
      basket: new THREE.MeshStandardMaterial({ color: "#B89466", roughness: 0.95, side: THREE.DoubleSide }),
      rope: new THREE.MeshStandardMaterial({ color: "#A88F68", roughness: 1 }),
      string: new THREE.MeshStandardMaterial({ color: "#F4F0E6", roughness: 0.8 }),
      limeHeap: triMat(dt, "wetSand", 1.2, "#FFFFFF", 0.5, { color: new THREE.Color(2.4, 2.35, 2.2) }),
      mat: matMaterial(m, [0.5, 0.5], "#E2D4B8"),
    }), [dt, f, m, sa]);
    // the locked sand glows a little in the stage where it goes in
    (M.locked.userData.u.uGlow.value as THREE.Color).setRGB(s >= 3.9 && s < 4.6 ? 0.28 : 0, s >= 3.9 && s < 4.6 ? 0.15 : 0, s >= 3.9 && s < 4.6 ? 0.04 : 0);
    const g = (x: number, z: number) => groundH(x, z, s);
    const fr = { front: FX(f.front), curtain: FX(f.curtain), fill: FX(f.fill), crest: FX(f.crest), slope: FX(f.slope), cover: FX(f.cover), talus: FX(f.talus) };
    const rk = (v: number, r: number) => (done || v >= LN - 0.01 || v <= 0 ? 0 : r);

    // ---- crews ----
    const people = useMemo(() => {
      const R = rnd(11 + Math.round(s * 10)), out: ManP[] = [];
      const tint = () => ({ dhoti: CLOTH[Math.floor(R() * 5)], turban: TURB[Math.floor(R() * TURB.length)] });
      const add = (a: Action, x: number, z: number, ry: number, y?: number, ph?: number) => out.push({ a, at: [x, y ?? g(x, z), z], ry, seed: out.length + 5, phase: ph ?? R(), tint: tint() });
      if (s < 0.5) {
        // the survey party: the level and its observer, the field book, a peg being driven, the staff down the line
        add("idle", -1.6, 1.85, Math.PI / 2 + 0.25, undefined, 0.1);
        add("idle", -3.4, 0.6, 1.2, undefined, 0.5);
        add("hammer", 7.8, -0.62, 0.0);
        add("idle", 16.1, 0.42, -Math.PI / 2 - 0.2);
        add("walk", 24, -1.3, Math.PI / 2 - 0.05);
        add("idle", 4.2, 14.3, -2.4);
        add("hammer", 11.5, Z_TOE - 0.62, 0.05);
        add("walk", 36, 15.2, -Math.PI / 2 + 0.1);
      } else if (s < 1.5) {
        // the bund: sand carried along its top, stakes driven on the water side; rings marked out; bricks arriving
        for (let k = 0; k < 9; k++) { const z = -26 + k * 6.5 + R() * 2, x = BUND_X + 0.5 * chX(z) - 0.3; add(k % 3 === 2 ? "walk" : "carry", x, z, k % 3 === 2 ? Math.PI : 0, 1.45); }
        for (let k = 0; k < 4; k++) { const z = -14 + k * 11, x = BUND_X + 0.5 * chX(z) + 0.6; add("hammer", x, z, Math.PI / 2, 1.38); }
        for (let k = 0; k < 7; k++) { const x = 6 + k * 7.5 + R() * 2, z = k % 2 ? ROWS[0] - 1.3 : ROWS[1] + 1.3; add(k % 3 ? "dig" : "idle", x, z, k % 2 ? 0.2 : Math.PI - 0.2); }
        for (let k = 0; k < 10; k++) { const x = 4 + R() * 50, z = -8 + R() * 30; if (Math.abs(z - ROWS[0]) < 1.4 || Math.abs(z - ROWS[1]) < 1.4) continue; add(R() < 0.6 ? "carry" : "walk", x, z, R() < 0.5 ? Math.PI / 2 : -Math.PI / 2); }
      } else if (s < 2.5) {
        // wells sinking: diggers inside, haulers on the ropes, spoil carried off; crews in the pit
        ROWS.forEach((z, r) => {
          const W = r === 0 ? f.wellsF : f.wellsR;
          for (let i = 0; i < NW; i++) {
            const x = i * S; if (x <= W || x >= W + f.sinkZ) continue;
            const k = 1 - (x - W) / f.sinkZ, bot = -WELL_DEPTH * k;
            if (k > 0.2 && i % 2 === 0) add("dig", x + 0.1, z - 0.05, R() * 6, bot + 0.3);
            if (i % 3 === 0) add("pull", x - 0.2, z + (r ? 2.6 : -2.6), r ? Math.PI - 0.2 : 0.2);
            else if (i % 3 === 1) add("lift", x + 0.4, z + (r ? -1.6 : 1.6), r ? 0.4 : Math.PI - 0.4);
          }
        });
        for (let k = 0; k < 10; k++) { const x = 5 + R() * 30, z = k % 2 ? -3.4 - R() * 3 : 17 + R() * 4; add(k % 3 === 0 ? "walk" : "carry", x, z, k % 2 ? Math.PI + 0.3 : 0.2); }
        for (let k = 0; k < 6; k++) { const x = -3 - R() * 8, z = 2 + R() * 22; add(k % 2 ? "dig" : "carry", x, z, R() * 6); }
        for (let k = 0; k < 4; k++) add("hammer", f.wellsF + f.sinkZ + 1 + k * 3.9, ROWS[0] - 1.3, 0);
      } else if (s < 3.5) {
        // the front wall rising on the wells: masons on it and at its racked end, a stream of stone in baskets
        const F = fr.front;
        for (let k = 0; k < 4; k++) add(k % 2 ? "hammer" : "lift", F - 1.2 - k * 2.1, 0.55, k % 2 ? Math.PI : 0, TOP);
        add("hammer", F + 2.5, -1.3, 0.1, undefined); add("lift", F + 5.5, -1.25, 0.2); add("hammer", F + 8.0, 2.4, Math.PI); add("lift", F + 4.0, 2.5, Math.PI - 0.2);
        for (let k = 0; k < 9; k++) add("carry", 2 + k * (F / 9) + R(), 4.2 + R() * 0.6, Math.PI / 2, undefined, k * 0.13);
        for (let k = 0; k < 5; k++) add("walk", 4 + k * (F / 5) + R(), 6.0 + R() * 0.6, -Math.PI / 2);
        for (let k = 0; k < 4; k++) add("lift", F - 7 + k * 1.3, 2.6 - k * 0.25, -0.3, 0.6 * k);
        for (let k = 0; k < 4; k++) add(k % 2 ? "carry" : "walk", F + 10 + R() * 12, -5 - R() * 3, k % 2 ? -Math.PI / 2 : Math.PI / 2);
        for (let k = 0; k < 3; k++) add("dig", -4 - R() * 6, 4 + R() * 20, R() * 6);
      } else if (s < 4.5) {
        // the curtain wall at the toe; river sand carried in and rammed between the walls
        const C = fr.curtain, Fi = fr.fill;
        for (let k = 0; k < 3; k++) add(k % 2 ? "lift" : "hammer", C - 1 - k * 2.2, Z_TOE - 0.6, Math.PI, 1.0);
        add("hammer", C + 2, Z_TOE + 1.2, Math.PI); add("lift", C + 4.5, Z_TOE + 1.3, Math.PI);
        for (let k = 0; k < 6; k++) { const x = Fi - 2 - k * 2.6, z = 4 + (k % 3) * 2.8; add(k % 2 ? "throw" : "hammer", x, z, Math.PI / 2 + (R() - 0.5), 1.9 + 0.2 * (k % 2)); }
        for (let k = 0; k < 8; k++) add("carry", Fi + 2 + k * 2.2 + R(), 8 + R() * 1.5, -Math.PI / 2, undefined, k * 0.15);
        for (let k = 0; k < 5; k++) add("walk", Fi + 4 + k * 3 + R(), 10.2 + R(), Math.PI / 2);
        for (let k = 0; k < 4; k++) add("dig", Fi + 12 + R() * 14, 20 + R() * 4, R() * 6);
        for (let k = 0; k < 4; k++) add("carry", 2 + R() * 25, -3.2 - R() * 3, Math.PI / 2);
        for (let k = 0; k < 3; k++) add("dig", -4 - R() * 6, 4 + R() * 20, R() * 6);
      } else if (s < 6.5) {
        // the rubble-in-lime body, the slope, the cut-stone cover laid at the near end
        const Cv = fr.cover, Cr = fr.crest, Sl = fr.slope;
        for (let k = 0; k < 4; k++) add(k % 2 ? "hammer" : "lift", Cv + 0.6 + k * 1.5, 1.2 + (k % 2) * 2.6, k % 2 ? Math.PI : 0.3, CREST_Y - 0.3);
        for (let k = 0; k < 4; k++) add(k % 2 ? "throw" : "lift", Cr - 1 - k * 2.5, 2.2 + (k % 2) * 2, Math.PI / 2, TOP + 0.1);
        for (let k = 0; k < 3; k++) { const z = 8.5 + k * 1.4; add(k % 2 ? "hammer" : "lift", Sl - 0.8 - k * 1.6, z, -0.4, 2.0 - k * 0.25); }
        for (let k = 0; k < 7; k++) add("carry", Cv + 4 + k * 3.2 + R(), -1.6 - R() * 0.4, -Math.PI / 2, undefined, k * 0.17);
        for (let k = 0; k < 3; k++) add("hammer", Cv + 5 + k * 3, -4.6, 0.2);
        for (let k = 0; k < 6; k++) add(k % 2 ? "walk" : "carry", Sl + 2 + R() * 16, 16.5 + R() * 3, k % 2 ? Math.PI / 2 : -Math.PI / 2);
        for (let k = 0; k < 3; k++) add("lift", Sl + 1.5 + k * 1.3, 14.9 - k * 0.2, Math.PI + 0.3, 1.2 - k * 0.3);
      } else if (s < 7.95) {
        // the rough-stone talus dumped below the slope; the last gap being closed
        const T = fr.talus;
        for (let k = 0; k < 7; k++) { const z = Z_TOE + 2 + k * 2.8, x = T - 2 + (k % 2) * 3; add(k % 2 ? "throw" : "lift", x, z, Math.PI / 2 + (R() - 0.5) * 0.6, apronY(z) * 0.6 + 0.3); }
        for (let k = 0; k < 8; k++) add("carry", T + 4 + R() * 18, Z_TOE + 3 + R() * 18, -Math.PI / 2 + (R() - 0.5) * 0.4);
        for (let k = 0; k < 5; k++) add("walk", 2 + k * 8 + R(), 3.6, Math.PI / 2, CREST_Y);
        for (let k = 0; k < 6; k++) add(k % 2 ? "throw" : "pull", CH0 - 1.8 + (k % 3) * 0.5, -2 + k * 1.9, Math.PI / 2, 1.45);
        for (let k = 0; k < 5; k++) add("carry", LN - 6 + R() * 4, -6 - k * 2.5, Math.PI / 2 + 0.2);
      }
      // the pit at the near end: men squaring the cut face, spoil carried off up the pit side
      if (cut) {
        for (let k = 0; k < 3; k++) add("dig", -0.9 - R() * 0.4, 3 + k * 3.6 + R(), Math.PI / 2 + (R() - 0.5) * 0.5);
        for (let k = 0; k < 4; k++) add(k % 2 ? "walk" : "carry", -4 - R() * 6, -1 + k * 4 + R() * 2, k % 2 ? 0.2 : Math.PI + 0.2);
        add("lift", -2.6, 11.5, 2.2); add("idle", -6.5, 8.2, 1.2);
      }
      return out;
    }, []);

    // ---- props ----
    const heaps = useMemo(() => {
      const out: number[][] = [];
      if (s >= 2.5 && s < 3.5) { out.push(...pilePts([fr.front + 3.5, 0, -3.2], 1.6, 0.9, 150, 3), ...pilePts([fr.front + 9, 0, -3.6], 1.8, 1.0, 170, 4), ...pilePts([fr.front + 6, 0, 4.0], 1.3, 0.7, 110, 5)); }
      if (s >= 3.5 && s < 4.5) { out.push(...pilePts([fr.curtain + 4, 0, Z_TOE + 3.5], 1.6, 0.9, 150, 6), ...pilePts([fr.curtain + 9, 0, Z_TOE + 3.2], 1.5, 0.8, 130, 7)); }
      if (s >= 4.5 && s < 6.5) { out.push(...pilePts([fr.crest + 4, 0, -4], 1.8, 1.0, 170, 8), ...pilePts([fr.slope + 5, 0, 17], 1.6, 0.9, 150, 9)); }
      if (s >= 6.5 && s < 7.95) { out.push(...pilePts([fr.talus + 6, 0, Z_TOE + 6], 2.2, 1.1, 260, 10), ...pilePts([fr.talus + 11, 0, Z_TOE + 12], 2.0, 1.0, 220, 11), ...pilePts([fr.talus + 4, 0, Z_TOE + 16], 1.8, 0.9, 180, 12)); }
      return out.map(([x, y, z, sz]) => [x, y + g(x, z), z, sz]);
    }, []);
    const blocks = useMemo(() => (s >= 4.5 && s < 6.5 ? [...stackBlocks([fr.cover + 3.5, CREST_Y, 2.2], 2, 3, 2, 0.75, 0.3, 0.5, 3, 0.02), ...stackBlocks([fr.cover + 7, g(fr.cover + 7, -4.4), -4.4], 2, 3, 3, 0.75, 0.3, 0.5, 4, 0.1), ...stackBlocks([fr.cover + 12, g(fr.cover + 12, -5), -5], 2, 4, 2, 0.75, 0.3, 0.5, 5, -0.05)] : []), []);
    const rods = useMemo(() => { const out: P3[] = []; for (let x = -2; x < 450; x += 10) if (s < 1.5 || x > CH0 - 2) out.push([x, Math.max(g(x, 0), WATER - 0.3), 0]); return out; }, []);
    const pegs = useMemo(() => {
      if (s >= 2.5) return null;
      const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.03, 0.42, 6), M.timber, 2 * NW), o = new THREE.Object3D(); let n = 0;
      ROWS.forEach((z) => { for (let i = 0; i < NW; i++) { const x = i * S; if (s >= 1.5 && x < f.wellsF + f.sinkZ + 1) continue; o.position.set(x, g(x, z) + 0.12, z); o.rotation.set(Math.sin(i * 1.3) * 0.08, 0, Math.sin(i * 2.1) * 0.08); o.updateMatrix(); im.setMatrixAt(n++, o.matrix); } });
      im.count = n; im.castShadow = true; im.computeBoundingSphere(); return im;
    }, []);
    const bundStakes = useMemo(() => {
      if (s < 0.8 || s >= 7.95) return null;
      const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.06, 1.6, 7), M.pole, 400), o = new THREE.Object3D(), R = rnd(4); let n = 0;
      for (let z = -60; z < 90; z += 0.6) { if (s >= 6.8 && z > -6 && z < 41) continue; const x = BUND_X + 0.5 * chX(z) + 1.05; o.position.set(x, 1.15, z); o.rotation.set((R() - 0.5) * 0.12, R() * 6, (R() - 0.5) * 0.15); o.updateMatrix(); if (n < 400) im.setMatrixAt(n++, o.matrix); }
      im.count = n; im.castShadow = true; im.computeBoundingSphere(); return im;
    }, []);
    const bundMats = useMemo(() => {
      if (s < 0.8 || s >= 7.95) return null;
      const pos: number[] = [], uv: number[] = [], idx: number[] = [];
      let k = 0;
      for (let z = -60; z < 90; z += 1.5) {
        if (s >= 6.8 && z > -7 && z < 42) continue;
        const xa = BUND_X + 0.5 * chX(z) + 1.0, xb = BUND_X + 0.5 * chX(z + 1.5) + 1.0;
        for (const [x, zz] of [[xa, z], [xb, z + 1.5]]) { pos.push(x, 1.42, zz, x + 1.6, 0.25, zz); }
        uv.push(0, 0, 0, 1.4, 1.3, 0, 1.3, 1.4); idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); k += 4;
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
    }, []);
    const bags = useMemo(() => { if (s < 0.8 || s >= 7.95) return []; const out: number[][] = []; for (let z = -40; z < 70; z += 0.66) { if (s >= 6.8 && z > -7 && z < 42) continue; const x = BUND_X + 0.5 * chX(z) + 0.55; out.push([x, 1.4, z, Math.PI / 2]); } return out; }, []);
    const bricks = useMemo(() => (s >= 0.8 && s < 2.5 ? [6, 15, 24, 33, 42, 51].map((x, i) => ({ p: [x, g(x, -3.0), -3.0] as P3, seed: i + 3 })).concat(s >= 1.5 ? [{ p: [f.wellsF + f.sinkZ + 2, g(f.wellsF + f.sinkZ + 2, 3.3), 3.3] as P3, seed: 20 }, { p: [f.wellsR + f.sinkZ + 3, g(f.wellsR + f.sinkZ + 3, 11.0), 11.0] as P3, seed: 21 }] : []) : []), []);
    const spoil = useMemo(() => (s >= 1.5 && s < 2.5 ? [[f.wellsF + 4, -2.9, 1.3, 0.55], [f.wellsF + 10, -3.2, 1.5, 0.6], [f.wellsR + 3, 16.6, 1.4, 0.55], [f.wellsR + 9, 16.9, 1.5, 0.6], [-6, 12, 2.0, 0.8]] : []), []);
    const grass = useMemo(() => { const R = rnd(3), out: number[][] = []; for (let i = 0; i < 700; i++) { const x = -30 + R() * 420, z = -120 + R() * 260; if (x < LN + 6 && z > -15 && z < 45) continue; if (Math.abs(x - chX(z) - (CH0 + CH1) / 2) < 16) continue; const y = bedH(x, z, s); for (let k = 0; k < 1 + Math.floor(R() * 3); k++) out.push([x + (R() - 0.5) * 1.4, y - 0.03, z + (R() - 0.5) * 1.4, 0.35 + R() * 0.6]); } return out; }, []);
    const palms = useMemo(() => { const R = rnd(5), out: [number, number, number, number][] = []; for (let i = 0; i < 110; i++) out.push([FAR1 + 15 + R() * 160, 5.3, -420 + R() * 840, 11 + R() * 7]); for (let i = 0; i < 12; i++) out.push([CH1 + 60 + R() * 120, 0.3, -120 - R() * 90, 9 + R() * 4]); return out; }, []);
    const trees = useMemo(() => { const R = rnd(9); return Array.from({ length: 22 }, (_, i) => ({ x: FAR1 + 20 + R() * 80, z: -380 + i * 36 + R() * 14, h: 10 + R() * 6, k: i % 3 ? "tree4" : "tree3" })); }, []);
    // talus surface tapered at its front
    const talusTop = useMemo(() => (x: number, z: number) => (done ? apronY(z) * 0.62 - 0.1 : apronY(z) * (1 - ss(fr.talus, fr.talus + 8, x))), []);
    const keep = useMemo(() => (x: number, _z: number, r: number) => (!cut || x - r * 1.25 > 0) && x < fr.talus + 8, []);
    const courses = useMemo(() => COURSES.map((c, k) => ({ c: [c], lag: k === 0 ? 0 : k <= 9 ? 0.45 * k : 4.05 + 0.4 * (k - 9) })), []);
    const fillPts = SEC.fill;

    return (
      <>
        <KalLight a={ka} at={cam} az={az} span={done ? 70 : 46} minEl={0.32} sun={3.7} exposure={L.exposure ?? 0.72} env={0.65} />
        <Fill cam={cam} k={0.55} color="#C8D2E6" />
        {/* the riverbed: the detailed stretch, the pit tile in front of the near end, the plain far around */}
        <Ground s={s} x0={0} x1={150} z0={-50} z1={80} dx={0.3} m={M.ground} />
        <Ground s={s} x0={-45} x1={0} z0={-50} z1={80} dx={0.3} m={M.ground} />
        <Ground s={s} x0={-700} x1={-45} z0={-1300} z1={1300} dx={4} m={M.ground} />
        <Ground s={s} x0={150} x1={1400} z0={-1300} z1={1300} dx={4} m={M.ground} />
        <Ground s={s} x0={-45} x1={150} z0={-1300} z1={-50} dx={3} m={M.ground} />
        <Ground s={s} x0={-45} x1={150} z0={80} z1={1300} dx={3} m={M.ground} />
        {cut ? <mesh geometry={useMemo(() => faceGeo(s), [])} material={M.face} receiveShadow /> : null}
        {cut ? <EdgeLine pts={useMemo(() => { const o: P3[] = []; for (let z = PIT.z0 - 3; z <= PIT.z1 + 3; z += 0.5) o.push([-0.006, bedH(0.001, z, s) + 0.006, z]); return o; }, [])} /> : null}

        {/* wells: sunk (tops level with the bed), sinking (rings standing proud, hollow), marked (lime rings) */}
        {s >= 1.5 && !done ? <Wells f={f} s={s} cut={cut} brick={A.brick} fill={M.wellTop} sand={M.inner} timber={M.timber} /> : null}

        {/* the anicut: front wall, curtain wall, locked sand, rubble-in-lime crest and slope, cut-stone cover, talus */}
        {fr.front > 0 ? <Staged pts={SEC.front} x0={X0} X={fr.front} rack={rk(fr.front, 10)} n={4} m={M.rubbleTop} /> : null}
        {fr.curtain > 0 ? <Staged pts={SEC.curtain} x0={X0} X={fr.curtain} rack={rk(fr.curtain, 7)} n={3} m={M.rubbleTop} /> : null}
        {fr.fill > 0 ? <Staged pts={fillPts} x0={X0} X={fr.fill} rack={rk(fr.fill, 8)} taper m={M.locked} /> : null}
        {fr.crest > 0 ? <Staged pts={SEC.crest} x0={X0} X={fr.crest} rack={rk(fr.crest, 5)} n={3} m={M.rubbleTop} /> : null}
        {fr.slope > 0 ? <Staged pts={SEC.slope} x0={X0} X={fr.slope} rack={rk(fr.slope, 5)} n={3} m={M.rubbleTop} /> : null}
        {fr.cover > 0 ? courses.map(({ c, lag }, k) => fr.cover - lag > X0 + 0.3 ? <Blocks key={k} courses={c} x0={X0} x1={fr.cover - (done ? 0 : lag)} m={A.stone} seed={4 + k} /> : null) : null}
        {fr.talus > 0 && !done ? <>
          <Staged pts={SHAPES.apron} x0={X0} X={fr.talus} rack={rk(fr.talus, 8)} taper m={A.rock} />
          <Rocks n={Math.round((fr.talus + 8 - X0) * (done ? 30 : 70))} x0={X0} x1={fr.talus + 8} z0={Z_TOE} z1={APRON_END} top={talusTop} s={[0.18, 0.5]} m={A.rock} seed={9} keep={keep} />
        </> : null}
        {s >= 6.9 ? <Posts x0={X0} x1={done ? 260 : LN} m={A.iron} /> : null}
        {/* the cut through the work at the near end: every stone of the rubble in lime shows */}
        {cut && fr.front > 0 ? <RubbleFace pts={SEC.front} h={[0.22, 0.4]} len={[1.3, 3.0]} m={A.rubble} seed={3} rough={0.08} /> : null}
        {cut && fr.curtain > 0 ? <RubbleFace pts={SEC.curtain} h={[0.2, 0.36]} len={[1.2, 2.6]} m={A.rubble} seed={5} rough={0.1} /> : null}
        {cut && fr.crest > 0 ? <RubbleFace pts={SEC.crest} h={[0.16, 0.34]} len={[1.0, 2.8]} m={A.rubble} seed={11} rough={0.15} /> : null}
        {cut && fr.slope > 0 ? <RubbleFace pts={SEC.slope} h={[0.16, 0.34]} len={[1.0, 2.8]} m={A.rubble} seed={13} rough={0.15} /> : null}
        {cut && s >= 3.9 && s < 4.6 ? <GlowLine pts={useMemo(() => [...SEC.fill, SEC.fill[0]].map(([z, y]) => [-0.03, y, z] as P3), [])} r={0.03} color={[2.2, 1.15, 0.38]} /> : null}
        {s >= 5 && s < 6.5 ? <DimLine xd={-0.4} y={CREST_Y + 1.0} z0={0} z1={Z_CREST} down={0.85} w={0.05} /> : null}

        {/* the far stretch, built from the other side (stage 7) and the whole line (stage 8) */}
        {s >= 6.8 ? <FarStretch x0={done ? LN : CH1 + 1} x1={FAR1 - 5} A={A} rubble={M.rubbleTop} /> : null}
        {s >= 6.8 && !done ? <Gap t={t} m={m} pole={M.pole} mat={M.mat} rock={A.rock} /> : null}

        {/* survey: ranging rods across the river, pegs and strings along the two well lines */}
        {s < 7.95 ? <RangingRods at={rods} m={m} h={2.4} /> : null}
        {pegs ? <primitive object={pegs} /> : null}
        {s < 1.5 ? ROWS.map((z) => <mesh key={z} material={M.string} position={[19, g(19, z) + 0.2, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.006, 0.006, 40, 4]} /></mesh>) : null}
        {s < 0.5 ? <>
          <LevelTripod p={[-1.6, g(-1.6, 1.2), 1.2]} ry={Math.PI} m={m} />
          <Staff p={[16.1, g(16.1, 0.02), 0.02]} ry={Math.PI / 2} m={m} />
          {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-3.0 + i * 0.03, g(-3, 2.2) + 0.03 + (i % 2) * 0.04, 2.2]} rotation={[0, 0.5 + i * 0.03, Math.PI / 2]} material={m.rod} castShadow><cylinderGeometry args={[0.022, 0.022, 2.4, 8]} /></mesh>)}
          <Model name="dowleswaram/models/bullock_cart" force L={4.6} p={[-9, g(-9, 22), 22]} ry={2.6} />
        </> : null}

        {/* the bund along the channel: sand, mats on the water face, a line of stakes, sand bags on its edge */}
        {bundMats ? <mesh geometry={bundMats} material={M.mat} castShadow receiveShadow /> : null}
        {bundStakes ? <primitive object={bundStakes} /> : null}
        {bags.length ? <Bags at={bags} m={m.bag} /> : null}

        {/* the works: bricks, spoil, rough stone, dressed blocks, lime, poles, sheer legs */}
        {bricks.map((b, i) => <BrickStack key={i} p={b.p} m={A.brick} nx={6} nz={4} ny={8} ry={0.1 * i} seed={b.seed} />)}
        {spoil.map(([x, z, r, h], i) => <Heap key={i} p={[x, g(x, z), z]} r={r} h={h} m={M.spoil} seed={i + 3} n={400} />)}
        {heaps.length ? <Pile pts={heaps} m={m.rough} seed={21} /> : null}
        {blocks.length ? <LooseBlocks b={blocks} m={A.stone} /> : null}
        {s >= 2.5 && s < 6.5 ? <mesh material={M.limeHeap} position={[(s < 3.5 ? fr.front : s < 4.5 ? fr.curtain : fr.crest) + 6, g(fr.front + 6, -6.5) + 0.3, -6.5]} castShadow receiveShadow><coneGeometry args={[1.1, 0.7, 24]} /></mesh> : null}
        {s >= 1.5 && s < 2.5 ? <SinkRigs f={f} t={t} m={M} /> : null}
        {s >= 2.5 && s < 3.5 ? <Scaffold X={fr.front} pole={M.pole} plank={m.planks} rope={M.rope} /> : null}
        {s >= 4.5 && s < 6.5 ? <SheerLegs at={[fr.cover + 1.2, CREST_Y, 2.8]} h={4.2} hang={CREST_Y + 1.4 + 0.4 * Math.sin(t)} m={M.pole} rope={M.rope} basket={M.basket} fill={m.rough} /> : null}
        {s >= 1.5 && s < 7.95 ? [[-6, 26], [-9, 30]].map(([x, z], i) => <HeadBasket key={i} p={[x, g(x, z), z]} m={m.w} stone={i === 0} tilt={[0.2 * i, 0.1]} />) : null}
        {s >= 0.8 && s < 7.95 ? <Model name="dowleswaram/models/bullock_cart" force L={4.6} p={[s < 3.5 ? 30 : 48, g(30, -14), -14]} ry={-1.2} /> : null}
        <Men list={people} t={t} w={m.w} />

        {/* the river: the low-water channel (dry season) or the river held by the finished anicut */}
        {!done ? <>
          <ShapeWater a={ka} y={WATER} outline={[[CH0 - 6, -1300], [CH1 + 6, -1300], [CH1 + 6, 1300], [CH0 - 6, 1300]]} t={t} color="#5E6550" distortion={1.1} size={1.1} speed={0.6} env={0.35} rough={0.42} />
          <FlowRibbon pts={Array.from({ length: 14 }, (_, i) => { const z = -80 + i * 13; return [(CH0 + CH1) / 2 + chX(z), z] as [number, number]; })} y={WATER + 0.01} w={15} t={t} speed={0.8} lines={0.22} lace={0.0} />
        </> : <>
          <RealWater a={ka} y={POND} z0={-1300} z1={-1.0} x0={-700} x1={FAR1 + 5} t={t} sun={sun} color="#3E5248" distortion={1.0} size={0.7} speed={0.35} />
          <Sheet x0={-110} x1={LN + 40} dx={0.5} t={t} seed={1} />
          <Sheet x0={LN + 40} x1={FAR1 - 5} dx={2.5} t={t} live={false} seed={2} />
          <ToeFoam x0={-110} x1={FAR1 - 5} dx={1.2} t={t} len={9} seed={1} />
          <Staged pts={SHAPES.apron} x0={X0} X={FAR1 - 5} m={A.rock} />
          <ShapeWater a={ka} y={TAIL} outline={[[-700, Z_TOE + 0.6], [FAR1 + 5, Z_TOE + 0.6], [FAR1 + 5, 1300], [-700, 1300]]} t={t} color="#55604E" distortion={1.6} size={1.1} speed={1.4} env={0.35} rough={0.4} />
          <Plume p={[20, TAIL + 0.4, Z_TOE + 3]} t={t} n={50} rise={2.2} spread={60} size={3} life={5} wind={[0, 0.3, 2.2]} color="#FFF0DA" opacity={0.12} seed={21} />
          <Model name="dowleswaram/models/country_boat" force L={10} p={[34, POND - 0.45, -26]} ry={0.25} />
          <Model name="dowleswaram/models/country_boat" force L={9} p={[150, POND - 0.45, -70]} ry={-0.3} />
        </>}

        {/* the far bank: palmyras and trees in the haze; kans grass on the bars; birds; dust off the works */}
        <Grass at={grass} m={m.grass} />
        <Palmyras at={palms} />
        {trees.map((q, i) => <Model key={i} name={q.k} force h={q.h} p={[q.x, bedH(q.x, q.z, s) - 0.2, q.z]} ry={i * 1.7} />)}
        <Birds c={[40, 24, -30]} r={14} t={t} n={7} />
        {s >= 1.5 && !done ? <Plume p={[22, 0.4, 8]} t={t} n={50} rise={2.5} spread={34} size={4} life={8} wind={[1.4, 0, 0.6]} color="#EBD3AC" opacity={0.07} seed={11} /> : null}
      </>
    );
  };
  return Comp;
};

// the far part of the line: full section, simple materials (it stays in the haze)
const FarStretch: React.FC<{ x0: number; x1: number; A: ReturnType<typeof useAnicutMats>; rubble: THREE.Material }> = ({ x0, x1, A, rubble }) => {
  const g = useMemo(() => ({ front: stagedGeo(SEC.front, x0, x1, 0, 0)!, cover: stagedGeo(SEC.cover, x0, x1, 0, 0)!, curtain: stagedGeo(SEC.curtain, x0, x1, 0, 0)!, apron: stagedGeo(SHAPES.apron, x0, x1, 0, 0)! }), [x0, x1]);
  return <>
    <mesh geometry={g.front} material={rubble} castShadow receiveShadow />
    <mesh geometry={g.curtain} material={rubble} castShadow receiveShadow />
    <mesh geometry={g.cover} material={A.farSkin} castShadow receiveShadow />
    <mesh geometry={g.apron} material={A.rock} receiveShadow />
  </>;
};

// the last gap (stage 7): the channel still running through between the two finished ends, palmyra frames ("horses")
// standing across it, grass-and-bamboo mats and rough stone thrown in round them (ref 09)
const Gap: React.FC<{ t: number; m: ReturnType<typeof useSiteMats>; pole: THREE.Material; mat: THREE.Material; rock: THREE.Material }> = ({ t, m, pole, mat, rock }) => {
  const frames = useMemo(() => Array.from({ length: 9 }, (_, i) => CH0 + 1.5 + i * 2.6), []);
  const stones = useMemo(() => { const out: number[][] = []; frames.forEach((x, i) => out.push(...pilePts([x, -1.0, 3.5], 1.6, 1.0 + 0.4 * Math.sin(i), 90, 30 + i, 0.18, 0.4))); return out; }, [frames]);
  return <>
    {frames.map((x, i) => <group key={i}>
      <Pole a={[x - 0.6, -1.1, -1.4]} b={[x, 3.4, 1.0]} r={0.12} m={pole} />
      <Pole a={[x + 0.6, -1.1, -1.4]} b={[x, 3.4, 1.0]} r={0.12} m={pole} />
      <Pole a={[x, -1.1, 4.6]} b={[x, 3.4, 1.0]} r={0.12} m={pole} />
      <Pole a={[x - 1.3, 1.6, 0.0]} b={[x + 1.3, 1.6, 0.0]} r={0.08} m={pole} />
    </group>)}
    <Pole a={[CH0 - 0.5, 2.9, 1.0]} b={[CH1 + 0.5, 2.9, 1.0]} r={0.09} m={pole} />
    <Pole a={[CH0 - 0.5, 1.0, -0.6]} b={[CH1 + 0.5, 1.0, -0.6]} r={0.09} m={pole} />
    <mesh material={mat} position={[(CH0 + CH1) / 2, 0.6, -1.0]} rotation={[0.5, 0, 0]} castShadow receiveShadow><planeGeometry args={[CH1 - CH0 - 2, 3.4]} /></mesh>
    <Pile pts={stones} m={rock} seed={33} />
    <FlowRibbon pts={[[(CH0 + CH1) / 2, -30], [(CH0 + CH1) / 2, -6], [(CH0 + CH1) / 2 + 1, 6], [(CH0 + CH1) / 2 + 2, 30]]} y={WATER + 0.03} w={18} t={t} speed={2.6} lines={0.5} lace={0.45} seed={5} />
    <Model name="dowleswaram/models/country_boat" force L={9} p={[(CH0 + CH1) / 2 + 3, WATER - 0.4, -9]} ry={1.5} />
    {void m}
  </>;
};

// sheer legs over the wells being sunk: baskets of sand coming up on ropes
const SinkRigs: React.FC<{ f: Fronts; t: number; m: { pole: THREE.Material; rope: THREE.Material; basket: THREE.Material; inner: THREE.Material } }> = ({ f, t, m }) => {
  const rigs = useMemo(() => {
    const out: { x: number; z: number; bot: number; ph: number }[] = [];
    ROWS.forEach((z, r) => { const W = r === 0 ? f.wellsF : f.wellsR; for (let i = 0; i < NW; i++) { const x = i * S; if (x <= W || x >= W + f.sinkZ) continue; const k = 1 - (x - W) / f.sinkZ; if (k > 0.25 && i % 2 === 0) out.push({ x, z, bot: -WELL_DEPTH * k, ph: i * 0.7 }); } });
    return out;
  }, [f]);
  return <>{rigs.map((q, i) => <SheerLegs key={i} at={[q.x, 0.05, q.z]} h={3.6} hang={q.bot + 0.9 + (2.6 - q.bot) * (0.5 + 0.5 * Math.sin(t * 0.8 + q.ph))} m={m.pole} rope={m.rope} basket={m.basket} fill={m.inner} rot={i} />)}</>;
};

// palmyra-pole scaffold at the front wall's racked end, a plank ramp up its downstream side
const Scaffold: React.FC<{ X: number; pole: THREE.Material; plank: THREE.Material; rope: THREE.Material }> = ({ X, pole, plank }) => {
  const xs = [X - 2, X + 1, X + 4];
  return <>
    {xs.map((x, i) => <group key={i}>
      <Pole a={[x, 0, -1.25]} b={[x + 0.05, 4.2, -1.2]} r={0.08} m={pole} />
      <Pole a={[x, 0, 2.3]} b={[x - 0.05, 4.2, 2.25]} r={0.08} m={pole} />
      <Pole a={[x, 2.6, -1.3]} b={[x, 2.6, 2.35]} r={0.06} m={pole} />
    </group>)}
    <Pole a={[X - 2.1, 2.62, -1.3]} b={[X + 4.1, 2.62, -1.3]} r={0.06} m={pole} />
    <Pole a={[X - 2.1, 2.62, 2.35]} b={[X + 4.1, 2.62, 2.35]} r={0.06} m={pole} />
    <mesh material={plank} position={[X - 4.5, 1.25, 2.55]} rotation={[0, 0, Math.atan2(2.4, 7)]} castShadow receiveShadow><boxGeometry args={[7.5, 0.08, 0.9]} /></mesh>
  </>;
};
