// The whole Godavari at Dowleswaram from a high drone, one stage of the works per look (1847 -> 1852). The ground,
// water and heights are painted per stage by gen_river.py (river shape from the real DEM/mask, the 1847-52 state
// drawn by hand: sand, lankas, fields, where the water goes that season). This file adds the 3D works at true size:
// the masonry anicut lines (the 1852 section: vertical front, 19 ft crest, long slope, rough-stone apron), the
// temporary sand dams faced with grass rollers, the rough-stone dams, island embankments, the timber railways from
// Quarry Hill, the quarry, camps, lime kilns with smoke, stone heaps, boats, people, trees and village huts.
// World: metres inside a group scaled by SC (1/40, as Branches.tsx); heights y = (asl - 2.5) * EXAG.
// Flow is north (z < 0, upstream, from the gorge) to south (z > 0, toward the delta), as the DEM and the bed show.
import React, { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { KalLight } from "../../../../kaleshwaram/src/env";
import { rnd } from "../../../../steel/src/kit";
import { SceneProps, triMat } from "../../kit";
import { rockGeo } from "../works/common";
import { Lay, P2, RiverStage, Stage, Wall, sampler, useRiverStage } from "./assets";

export const SC = 1 / 40;
export const EXAG = 1.5;
export const Y = (asl: number) => (asl - 2.5) * EXAG;
export const FT = 0.3048;
const BED = 9.0;
export const WIND: P2 = [-0.55, -0.83];     // smoke and dust drift to the north-north-west (one wind for every look)

// ---------------------------------------------------------------- small helpers
type V3 = [number, number, number];
const lerp2 = (a: P2, b: P2, f: number): P2 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
function catmull(pts: P2[], k = 8): P2[] {
  if (pts.length < 3) return pts;
  const P = [pts[0], ...pts, pts[pts.length - 1]], out: P2[] = [];
  for (let i = 1; i < P.length - 2; i++) for (let j = 0; j < k; j++) {
    const t = j / k, [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t ** 3)) as P2);
  }
  out.push(pts[pts.length - 1]); return out;
}
function resample(pts: P2[], step: number): P2[] {
  const out: P2[] = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step));
    for (let j = 1; j <= n; j++) out.push(lerp2(a, b, j / n));
  }
  return out;
}
const armPt = (lay: Lay, arm: string, f: number) => lerp2(lay.arms[arm][0], lay.arms[arm][1], f);

// a ribbon/berm swept along a polyline: profile = [[offset across (m, + = right of travel), height above base (m)], ...]
// colours per profile vertex; base height from hf(x,z) (metres ASL) or a fixed level
function sweep(path: P2[], prof: [number, number][], cols: string[], base: (x: number, z: number) => number, stripe = 0, seed = 1) {
  const R = rnd(seed), np = prof.length, pos: number[] = [], col: number[] = [], idx: number[] = [], c = cols.map((h) => new THREE.Color(h));
  path.forEach((p, i) => {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
    const nx = -dz / L, nz = dx / L, b0 = base(p[0], p[1]), k = stripe ? 1 + (Math.floor(i / stripe) % 2 ? 0.08 : -0.06) + (R() - 0.5) * 0.08 : 1 + (R() - 0.5) * 0.05;
    prof.forEach(([o, hh], j) => { pos.push(p[0] + nx * o, Y(b0 + hh), p[1] + nz * o); col.push(c[j].r * k, c[j].g * k, c[j].b * k); });
  });
  for (let i = 0; i < path.length - 1; i++) for (let j = 0; j < np - 1; j++) {
    const a = i * np + j, b = a + np; idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
function instanced(geo: THREE.BufferGeometry, mat: THREE.Material, list: { p: V3; s: V3; ry?: number; rx?: number; rz?: number; c?: THREE.Color }[], shadow = true) {
  const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)), o = new THREE.Object3D();
  list.forEach((it, i) => { o.position.set(...it.p); o.rotation.set(it.rx ?? 0, it.ry ?? 0, it.rz ?? 0); o.scale.set(...it.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (it.c) im.setColorAt(i, it.c); });
  im.count = list.length; im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false; return im;
}
const vc = (m: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, ...m });

// ---------------------------------------------------------------- terrain + water
function gridGeo(x0: number, x1: number, z0: number, z1: number, n: number, h: Float32Array, drop = 0, hole?: [number, number, number, number]) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, n - 1, n - 1); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), inside = hole && x > hole[0] && x < hole[1] && z > hole[2] && z < hole[3];
    p.setY(i, Y(h[i]) - drop - (inside ? 40 : 0));     // the far grid steps down under the sharp core box
  }
  g.computeVertexNormals(); return g;
}
// dry season: the painted land (lankas, banks, the plain) drained of its green toward sand and dry scrub, so the
// river reads as the subject and nothing reads as green fields
function dry(m: THREE.MeshStandardMaterial) {
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n  { float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(vec3(l) * vec3(1.18, 1.02, 0.80), diffuseColor.rgb, 0.18); }"); };
  return m;
}
const Terrain: React.FC<{ s: RiverStage }> = ({ s }) => {
  const { core, far, mats, outer } = useMemo(() => {
    const [x0, x1, z0, z1] = s.info.core;
    const core = gridGeo(x0, x1, z0, z1, s.info.nh, s.hgt);
    const m = 60, far = gridGeo(s.info.x0, s.info.x1, s.info.z0, s.info.z1, s.info.n, s.farH, 0.6, [x0 + m, x1 - m, z0 + m, z1 - m]);
    const oi = s.outer.info, mLon = 106487.04, mLat = 110574;
    const ox0 = (oi.lon0 - 81.765) * mLon, ox1 = (oi.lon1 - 81.765) * mLon, oz0 = -(oi.lat1 - 16.945) * mLat, oz1 = -(oi.lat0 - 16.945) * mLat;
    // the 65 km ring sits well below the site box (it only shows beyond it, at the horizon)
    const od = new Float32Array(s.outer.dem.length); for (let i = 0; i < od.length; i++) od[i] = Math.min(s.outer.dem[i], 30);
    const outer = gridGeo(ox0, ox1, oz0, oz1, oi.cols, od, 25);
    // fine detail: a little tri-planar grain over the painted maps so the near ground isn't soft
    const ground = dry(new THREE.MeshStandardMaterial({ map: s.ground, roughness: 0.96, metalness: 0, envMapIntensity: 0.5 }));
    const farM = dry(new THREE.MeshStandardMaterial({ map: s.far, roughness: 0.97, envMapIntensity: 0.5 }));
    const outM = new THREE.MeshStandardMaterial({ color: s.stage === "flood" ? "#8C8068" : "#A39579", roughness: 1, envMapIntensity: 0.4 });
    return { core, far, outer, mats: { ground, farM, outM } };
  }, [s]);
  return (
    <>
      <mesh geometry={core} material={mats.ground} receiveShadow />
      <mesh geometry={far} material={mats.farM} receiveShadow />
      <mesh geometry={outer} material={mats.outM} />
    </>
  );
};
const Water: React.FC<{ s: RiverStage; ka: SceneProps["ka"]; t: number }> = ({ s, ka, t }) => {
  const { geo, mat, n1 } = useMemo(() => {
    const [x0, x1, z0, z1] = s.info.core;
    const geo = gridGeo(x0, x1, z0, z1, s.info.nh, s.wat);
    const n1 = ka.normals.clone(); n1.wrapS = n1.wrapT = THREE.RepeatWrapping; n1.repeat.set(10000 / 28, 10000 / 28); n1.needsUpdate = true;
    const flood = s.stage === "flood";
    const mat = new THREE.MeshStandardMaterial({
      map: s.water, alphaMap: s.alpha, transparent: true, depthWrite: false, roughness: flood ? 0.6 : 0.26, metalness: 0,
      normalMap: n1, normalScale: new THREE.Vector2(flood ? 0.5 : 0.22, flood ? 0.5 : 0.22), envMapIntensity: flood ? 0.35 : 0.95,
    });
    return { geo, mat, n1 };
  }, [s, ka]);
  n1.offset.set(0, -t * (s.stage === "flood" ? 0.05 : 0.012));     // ripples drift downstream (+z)
  return <mesh geometry={geo} material={mat} renderOrder={1} receiveShadow />;
};

// the river full between its banks: a flat surface over the whole site at the season's level, stepping down at the
// anicut line (upstream -z held higher). Opaque, so the painted sand bed and its green patches never read through.
const FullWater: React.FC<{ s: RiverStage; ka: SceneProps["ka"]; t: number; f: NonNullable<RiverOpt["full"]> }> = ({ s, ka, t, f }) => {
  const { geo, mat, n1 } = useMemo(() => {
    const ends = Object.values(s.lay.arms).flat().sort((a, b) => a[0] - b[0]);
    const lineZ = (x: number) => { if (x <= ends[0][0]) return ends[0][1]; for (let i = 1; i < ends.length; i++) if (x <= ends[i][0]) { const [a, b] = [ends[i - 1], ends[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); } return ends[ends.length - 1][1]; };
    const x0 = -60000, x1 = 60000, z0 = -60000, z1 = 60000, n = 600;   // to the horizon
    const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, n, n); geo.rotateX(-Math.PI / 2); geo.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, Y(p.getZ(i) < lineZ(p.getX(i)) + 20 ? f.up : f.down ?? f.up));
    geo.computeVertexNormals();
    const n1 = ka.normals.clone(); n1.wrapS = n1.wrapT = THREE.RepeatWrapping; n1.repeat.set(120000 / 40, 120000 / 40); n1.needsUpdate = true;
    const k = f.ripple ?? 0.3;
    const mat = new THREE.MeshStandardMaterial({ color: f.color, roughness: f.rough ?? 0.34, metalness: 0, normalMap: n1, normalScale: new THREE.Vector2(k, k), envMapIntensity: 1.0 });
    return { geo, mat, n1 };
  }, [s, ka]);
  n1.offset.set(0.004 * t, -t * (f.up > 17 ? 0.09 : 0.06));   // the current runs downstream (+z), visibly; faster in flood
  return <mesh geometry={geo} material={mat} renderOrder={1} receiveShadow />;
};

// the river flowing (aerials): pale foam streaks riding the current downstream (+z) over the whole river, fading in and
// out as they travel; with surf, white water tumbling off the anicut line and drifting away below it. All driven by t.
export const closedArm = (t: number) => Math.max(-1, Math.min(3, Math.floor((t - 0.5) / 0.62)));
const Flow: React.FC<{ s: RiverStage; t: number; f: NonNullable<RiverOpt["full"]>; surf: boolean; divert?: boolean }> = ({ s, t, f, surf, divert }) => {
  const { im, seeds, lineZ, N, M } = useMemo(() => {
    const ends = Object.values(s.lay.arms).flat().sort((a, b) => a[0] - b[0]);
    const lineZ = (x: number) => { if (x <= ends[0][0]) return ends[0][1]; for (let i = 1; i < ends.length; i++) if (x <= ends[i][0]) { const [a, b] = [ends[i - 1], ends[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); } return ends[ends.length - 1][1]; };
    const arms = Object.values(s.lay.arms), R = rnd(41), N = 1400, M = surf ? 900 : 0, seeds: number[][] = [];
    for (let i = 0; i < N; i++) seeds.push([-7000 + R() * 14000, -6000 + R() * 15000, R(), 0.6 + R() * 0.8, R()]);
    for (let i = 0; i < M; i++) { const [a, b] = arms[i % arms.length], k = R(); seeds.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, R(), 0.6 + R() * 0.8, R()]); }
    const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: "#F4F1EA", transparent: true, opacity: 0.2, depthWrite: false });
    const im = new THREE.InstancedMesh(g, mat, N + M); im.frustumCulled = false; im.renderOrder = 2;
    return { im, seeds, lineZ, N, M };
  }, [s, surf]);
  const o = new THREE.Object3D(), span = 15000, armL = Object.values(s.lay.arms), ca = divert ? closedArm(t) : -1, box = ca >= 0 ? armL[ca] : null;
  seeds.forEach(([x, z, ph, sp, w], i) => {
    let px: number, pz: number, k: number, len: number, wid: number;
    if (i < N) {   // current streaks: travel downstream at ~40 units/s, wrap round, fade at both ends of their run
      const run = ((ph * span + t * 40 * sp) % span); pz = -6000 + ((z + 6000 + run) % span); px = x + 30 * Math.sin(pz * 0.002 + w * 6);
      k = Math.sin(Math.PI * ((ph + t * 0.05 * sp) % 1)); len = 160 + 220 * w; wid = 4 + 6 * sp;
    } else {       // spill: off the line, sliding 0..320 units below it, shrinking as it goes
      const life = (ph + t * 0.35 * sp) % 1; px = x + (w - 0.5) * 20; pz = lineZ(x) + 30 + life * 320; k = 1 - life; len = 40 + 70 * w; wid = 16 + 18 * sp;
    }
    // diversion: no current in the closed channel between its temporary dam and the line (the river goes round)
    const shut = box && px > Math.min(box[0][0], box[1][0]) - 60 && px < Math.max(box[0][0], box[1][0]) + 60 && pz > lineZ(px) - 900 && pz < lineZ(px) + 700;
    const y = Y(pz < lineZ(px) + 20 ? f.up : f.down ?? f.up) + (shut ? -50 : 0.35);
    o.position.set(px, y, pz); o.scale.set(wid * (0.3 + 0.7 * k), 1, len * (0.2 + 0.8 * k)); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
  });
  im.instanceMatrix.needsUpdate = true;
  return <primitive object={im} />;
};

const DivertDams: React.FC<{ s: RiverStage; t: number; lvl: number }> = ({ s, t, lvl }) => {
  const meshes = useMemo(() => Object.values(s.lay.arms).map(([a, b]) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) + 160, m = new THREE.Mesh(new THREE.BoxGeometry(L, 1, 70), new THREE.MeshStandardMaterial({ color: "#B4855A", roughness: 1, emissive: "#6A3A14", emissiveIntensity: 0.25 }));
    m.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2 - 420); m.rotation.y = -Math.atan2(dz, dx); return m;
  }), [s]);
  const ca = closedArm(t);
  meshes.forEach((m, k) => { m.visible = k === ca; m.position.y = Y(lvl) + 1.2; m.scale.set(1, 6, 2.2); });
  return <>{meshes.map((m, k) => <primitive key={k} object={m} />)}</>;
};

// ---------------------------------------------------------------- the anicut (1852 section), per arm and stage
// section across the flow (metres; o = downstream offset from the upstream face, y above the bed). Base 130 ft,
// crest 19 ft wide 12 ft up, the slope 28 ft, then the rough-stone apron (BS pp.97-102; ref 01)
function wallProfile(hk: number): { prof: [number, number][]; cols: string[] } {
  const H = 12 * FT * hk, cw = 19 * FT, sl = 28 * FT;
  const stone = "#EDC48E", face = "#C2925E", wet = "#A07C56";     // coarse local sandstone, brown-yellow
  // bare cut-stone crest (no posts in 1847-52), then the gentle S-curved slope: rounded at the top, concave at the foot
  const prof: [number, number][] = [[-1, -1.2], [0, -0.3], [0, H], [cw * 0.5, H + 0.02], [cw, H], [cw + sl * 0.15, H * 0.93], [cw + sl * 0.4, H * 0.6], [cw + sl * 0.7, H * 0.22], [cw + sl, 0.35], [cw + sl + 2, 0.25]];
  return { prof, cols: [face, face, stone, stone, stone, stone, face, face, wet, wet] };
}
const Walls: React.FC<{ s: RiverStage; dt: SceneProps["dt"] }> = ({ s, dt }) => {
  const { geos, mat, apron, rough } = useMemo(() => {
    const geos: THREE.BufferGeometry[] = [], apronG: THREE.BufferGeometry[] = [], roughG: THREE.BufferGeometry[] = [];
    (s.lay.walls ?? []).forEach((w: Wall, i) => {
      const a = armPt(s.lay, w.arm, w.f0), b = armPt(s.lay, w.arm, w.f1);
      const path = resample([a, b], 12);
      // the downstream side is to the right of travel west->east (+z): profile offsets positive = downstream
      const { prof, cols } = wallProfile(w.h);
      if (w.state === "rising") {
        geos.push(sweep(path, prof.map(([o, y]) => [o, Math.min(y, 12 * FT * w.h * 0.9)]) as [number, number][], cols.map(() => "#BFA587"), () => BED, 3, i + 3));
      } else geos.push(sweep(path, prof, cols, () => BED, 0, i + 3));
      // rough-stone apron 70-80 ft below the slope (only where the body is finished)
      if (w.state === "built" && w.h > 0.7) {
        const o0 = 19 * FT + 28 * FT + 1.5, o1 = o0 + 75 * FT;
        apronG.push(sweep(path, [[o0, 0.5], [o0 + 3, 0.85], [o1 - 4, 0.7], [o1, -0.4]], ["#6A5A4C", "#5A4C40", "#5A4C40", "#6A5A4C"], () => BED, 0, i + 9));
      }
    });
    const mat = triMat(dt, "cutStone", 7 * SC, "#FFFFFF", 0.6, { vertexColors: true });
    const rm = triMat(dt, "rubble", 5 * SC, "#FFFFFF", 0.8, { vertexColors: true });
    return { geos, mat, apron: apronG.length ? mergeGeometries(apronG) : null, rough: roughG, rm };
  }, [s, dt]);
  const rm = useMemo(() => triMat(dt, "rubble", 5 * SC, "#FFFFFF", 0.8, { vertexColors: true }), [dt]);
  return (
    <>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={mat} castShadow receiveShadow />)}
      {apron ? <mesh geometry={apron} material={rm} receiveShadow /> : null}
      {rough.length ? null : null}
    </>
  );
};

// temporary sand dams riveted both sides with rollers of grass (facts 3c: "rivetted throughout on both sides with
// rollers of grass"), rough-stone dams, island embankments
const Dams: React.FC<{ s: RiverStage; dt: SceneProps["dt"]; hf: (x: number, z: number) => number }> = ({ s, dt, hf }) => {
  const { sand, rough, rocks, rockM, emb } = useMemo(() => {
    const flood = s.stage === "flood";
    const sandG = (s.lay.sand ?? []).flatMap((pts, k) => {
      let path = resample(catmull(pts, 10), 4);
      const H = 4.2;
      const prof: [number, number][] = [[-15, -0.6], [-12, 0.3], [-6, H - 0.4], [-4.5, H], [4.5, H], [6, H - 0.4], [12, 0.3], [15, -0.6]];
      const cols = ["#B9A47C", "#6F6A3A", "#7E7844", "#E2CFA6", "#E2CFA6", "#7E7844", "#6F6A3A", "#B9A47C"];
      if (flood) { // washed: pieces left with breaches, slumped
        const pieces: P2[][] = []; let cur: P2[] = [];
        path.forEach((p, i) => { const gap = Math.sin(i * 0.11 + k) > 0.35; if (!gap) cur.push(p); else if (cur.length > 2) { pieces.push(cur); cur = []; } else cur = []; });
        if (cur.length > 2) pieces.push(cur);
        return pieces.map((pp, j) => sweep(pp, prof.map(([o, y]) => [o * 1.4, y * 0.55]) as [number, number][], cols, () => BED, 2, k * 10 + j));
      }
      return [sweep(path, prof, cols, () => BED, 2, k + 20)];
    });
    const rocksL: { p: V3; s: V3; ry?: number; rx?: number; c?: THREE.Color }[] = [];
    const roughG = (s.lay.rough ?? []).map((r, k) => {
      const path = resample(r.pts, 5), Ht = r.top - BED;
      const R = rnd(k + 40);
      path.forEach((p) => { for (let j = 0; j < 3; j++) { const sz = 1.2 + R() * 1.8; rocksL.push({ p: [p[0] + (R() - 0.5) * 5, Y(BED + Ht * (0.6 + R() * 0.4)), p[1] + (R() - 0.5) * 14], s: [sz, sz * 0.7 * EXAG, sz], ry: R() * 6, c: new THREE.Color().setHSL(0.07, 0.12, 0.28 + R() * 0.16) }); } });
      return sweep(path, [[-16, -0.5], [-6, Ht * 0.95], [-2, Ht], [2, Ht], [7, Ht * 0.9], [20, -0.5]], ["#6E6254", "#7B6D5E", "#857766", "#857766", "#786A5B", "#6E6254"], () => BED, 1, k + 30);
    });
    // island embankments along the line across the lankas (tops well above the crest: W p.117)
    const L = s.lay.arms, names = ["Vijeswaram", "Maddur", "Ralli", "Dowleswaram"], embG: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 3; i++) {
      const a = L[names[i]][1], b = L[names[i + 1]][0], path = resample([a, b], 10);
      const base = Math.max(...path.map((p) => hf(p[0], p[1])));
      embG.push(sweep(path, [[-14, -2], [-5, 4.5], [5, 4.5], [14, -2]], ["#6E6A40", "#8A7E58", "#8A7E58", "#6E6A40"], () => Math.max(13.5, base - 1.5), 0, i + 60));
    }
    const rockM = new THREE.MeshStandardMaterial({ roughness: 0.95, color: "#FFFFFF" });
    return { sand: sandG, rough: roughG, rocks: rocksL, rockM, emb: embG };
  }, [s, hf]);
  const sandM = useMemo(() => triMat(dt, "wetSand", 6 * SC, "#FFFFFF", 0.6, { vertexColors: true }), [dt]);
  const roughM = useMemo(() => triMat(dt, "rubble", 4 * SC, "#FFFFFF", 1, { vertexColors: true }), [dt]);
  const rockIm = useMemo(() => instanced(rockGeo(3, 0), rockM, rocks), [rocks, rockM]);
  const embM = useMemo(() => vc(), []);
  return (
    <>
      {sand.map((g, i) => <mesh key={`s${i}`} geometry={g} material={sandM} castShadow receiveShadow />)}
      {rough.map((g, i) => <mesh key={`r${i}`} geometry={g} material={roughM} castShadow receiveShadow />)}
      <primitive object={rockIm} />
      {emb.map((g, i) => <mesh key={`e${i}`} geometry={g} material={embM} castShadow receiveShadow />)}
    </>
  );
};

// groves on the far land (beyond the core box, outside the river bed): the horizon reads as a far bank with trees
const FarGroves: React.FC<{ s: RiverStage; hf: (x: number, z: number) => number }> = ({ s, hf }) => {
  const im = useMemo(() => {
    const R = rnd(71), [x0, x1, z0, z1] = s.info.core, list: { p: V3; s: V3; c?: THREE.Color }[] = [];
    for (let i = 0; i < 20000 && list.length < 14000; i++) {
      const a = R() * 6.283, d = 6500 + R() * 15000, x = -300 + Math.cos(a) * d, z = 900 + Math.sin(a) * d;
      if (x > x0 && x < x1 && z > z0 && z < z1) continue;
      const h = hf(x, z); if (h < 14.5 && Math.abs(x) < 4500) continue;        // not in the river bed
      const n = 5 + Math.floor(R() * 9);
      for (let k = 0; k < n; k++) { const r = 10 + R() * 10, ox = (R() - 0.5) * 110, oz = (R() - 0.5) * 110; list.push({ p: [x + ox, Y(h) + r * 0.8, z + oz], s: [r, r * 0.85, r], c: new THREE.Color().setHSL(0.2 + R() * 0.05, 0.3, 0.13 + R() * 0.05) }); }
    }
    return instanced(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 0.95, color: "#FFFFFF" }), list, false);
  }, [s, hf]);
  return <primitive object={im} />;
};
// flood debris: uprooted trees, brush and grass rafts carried on the brown water
const Debris: React.FC<{ s: RiverStage; hf: (x: number, z: number) => number; wf: (x: number, z: number) => number; t: number }> = ({ s, hf, wf, t }) => {
  const list = useMemo(() => {
    const R = rnd(81), out: { x: number; z: number; ry: number; k: number; sp: number }[] = [];
    for (let i = 0; i < 20000 && out.length < 900; i++) {
      const x = -4200 + R() * 6800, z = -4400 + R() * 11000;
      if (wf(x, z) < 15 || hf(x, z) > wf(x, z) - 1) continue;
      out.push({ x, z, ry: R() * 6.28, k: R() < 0.35 ? 1 : 0, sp: 1.5 + R() * 1.5 });
    }
    return out;
  }, [s, hf, wf]);
  const im = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.5, 0.6, 1, 6); g.rotateZ(Math.PI / 2);
    return instanced(g, new THREE.MeshStandardMaterial({ roughness: 0.9, color: "#FFFFFF" }), list.map((d) => ({ p: [d.x, Y(wf(d.x, d.z)) + 0.15, d.z + t * d.sp] as V3, s: (d.k ? [9, 1.2, 5] : [14, 1, 1]) as V3, ry: d.ry, c: new THREE.Color(d.k ? "#6E6A3E" : "#4A3A2A") })), false);
  }, [list, wf, t]);
  return <primitive object={im} />;
};

// ---------------------------------------------------------------- trees, huts
function palmGeos() {
  const trunk = new THREE.CylinderGeometry(0.22, 0.32, 1, 5, 1, true); trunk.translate(0, 0.5, 0);
  const crown = new THREE.IcosahedronGeometry(1, 1); crown.scale(1, 0.55, 1);
  const p = crown.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.25 * Math.sin(v.x * 7.1) * Math.cos(v.z * 6.3); p.setXYZ(i, v.x * k, v.y, v.z * k); }
  crown.computeVertexNormals();
  const blob = new THREE.IcosahedronGeometry(1, 1); const q = blob.attributes.position;
  for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); const k = 1 + 0.18 * Math.sin(v.x * 5.3 + v.y * 3.1) * Math.cos(v.z * 4.7); q.setXYZ(i, v.x * k, v.y * k * 0.8, v.z * k); }
  blob.computeVertexNormals();
  return { trunk, crown, blob };
}
const Trees: React.FC<{ s: RiverStage; hf: (x: number, z: number) => number; wl?: number }> = ({ s, hf, wl = 0 }) => {
  const meshes = useMemo(() => {
    const { trunk, crown, blob } = palmGeos(), R = rnd(17);
    const tr: { p: V3; s: V3; c?: THREE.Color }[] = [], cr: typeof tr = [], bl: typeof tr = [];
    const flood = s.stage === "flood";
    s.common.trees.forEach(([x, z, h, k]) => {
      const y0 = hf(x, z); const y = Y(y0);
      if (wl && y0 < wl + 0.6) return;   // nothing standing in the full river
      if (k === 1) { // round tree / scrub clump
        const r = h * (0.35 + R() * 0.15);
        bl.push({ p: [x, y + h * 0.45, z], s: [r, r * 0.9, r], c: new THREE.Color().setHSL(0.2 + R() * 0.06, 0.35, 0.16 + R() * 0.07) });
        tr.push({ p: [x, y, z], s: [1.4, h * 0.5, 1.4], c: new THREE.Color("#4A3E30") });
      } else { // palmyra: tall dark trunk, round fan head
        tr.push({ p: [x, y, z], s: [1, h, 1], c: new THREE.Color("#3E352A") });
        cr.push({ p: [x, y + h, z], s: [2.6 + R(), 2.6, 2.6 + R()], c: new THREE.Color().setHSL(0.18 + R() * 0.05, 0.3, 0.17 + R() * 0.06) });
      }
    });
    const m = new THREE.MeshStandardMaterial({ roughness: 0.9, color: "#FFFFFF", envMapIntensity: 0.6 });
    return [instanced(trunk, m, tr), instanced(crown, m, cr), instanced(blob, m, bl)];
    void flood;
  }, [s, hf]);
  return <>{meshes.map((m, i) => <primitive key={i} object={m} />)}</>;
};
function hutGeos() {
  const body = new THREE.BoxGeometry(1, 1, 1); body.translate(0, 0.5, 0);
  const roof = new THREE.CylinderGeometry(0.0, 0.75, 1, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1.25, 1, 1.0); roof.translate(0, 0.5, 0);
  return { body, roof };
}
type Hut = { x: number; z: number; ry: number; w: number; d: number; h: number; kind: number };
const Huts: React.FC<{ list: Hut[]; hf: (x: number, z: number) => number }> = ({ list, hf }) => {
  const meshes = useMemo(() => {
    const { body, roof } = hutGeos(), R = rnd(23);
    const b: { p: V3; s: V3; ry?: number; c?: THREE.Color }[] = [], r: typeof b = [];
    list.forEach((hu) => {
      const y = Y(hf(hu.x, hu.z));
      b.push({ p: [hu.x, y, hu.z], s: [hu.w, hu.h, hu.d], ry: hu.ry, c: new THREE.Color(hu.kind === 2 ? "#B9A383" : "#9C8466").multiplyScalar(0.9 + R() * 0.2) });
      r.push({ p: [hu.x, y + hu.h, hu.z], s: [hu.w * 1.15, hu.h * 0.9, hu.d * 1.2], ry: hu.ry, c: new THREE.Color(hu.kind === 1 ? "#8E5A40" : "#A88C5C").multiplyScalar(0.85 + R() * 0.3) });
    });
    const m = new THREE.MeshStandardMaterial({ roughness: 0.92, color: "#FFFFFF" });
    return [instanced(body, m, b), instanced(roof, m, r)];
  }, [list, hf]);
  return <>{meshes.map((m, i) => <primitive key={i} object={m} />)}</>;
};

// ---------------------------------------------------------------- smoke (lime kilns, camp fires): soft puffs, one wind
let smokeTex: THREE.Texture | null = null;
function puffTex() {
  if (smokeTex) return smokeTex;
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.5, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); smokeTex = new THREE.CanvasTexture(c); return smokeTex;
}
const Smoke: React.FC<{ at: V3[]; t: number; size?: number; color?: string; n?: number; rise?: number; op?: number }> = ({ at, t, size = 14, color = "#E4DDD2", n = 12, rise = 60, op = 0.5 }) => {
  const mat = useMemo(() => new THREE.SpriteMaterial({ map: puffTex(), color, transparent: true, depthWrite: false, opacity: op }), [color, op]);
  const puffs: { p: V3; s: number; o: number }[] = [];
  at.forEach((p, k) => {
    for (let i = 0; i < n; i++) {
      const f = ((i / n) + t * 0.06 + k * 0.37) % 1, up = f * rise, drift = f * f * rise * 2.2;
      puffs.push({ p: [p[0] + WIND[0] * drift, p[1] + up * EXAG * 0.7 + 3, p[2] + WIND[1] * drift], s: size * (0.5 + f * 2.2), o: (1 - f) * Math.min(1, f * 6) });
    }
  });
  return <>{puffs.map((q, i) => <sprite key={i} position={q.p} scale={[q.s, q.s, 1]} material={mat} renderOrder={3} />)}</>;
};

// ---------------------------------------------------------------- people: tiny figures (white cloth, brown skin) on paths
type Crowd = { pts: P2[]; n: number; spread: number; speed: number; work?: boolean; seed: number };
// men in white dhotis by default; women (coloured saris) and children only in 1847, the peak (v8 fixes)
const People: React.FC<{ crowds: Crowd[]; t: number; hf: (x: number, z: number) => number; families?: boolean }> = ({ crowds, t, hf, families = false }) => {
  const { im } = useMemo(() => {
    const body = new THREE.CylinderGeometry(0.28, 0.24, 1.15, 5); body.translate(0, 0.57, 0);
    const head = new THREE.SphereGeometry(0.22, 6, 4); head.translate(0, 1.45, 0);
    const geo = mergeGeometries([body, head]);
    const total = crowds.reduce((a, c) => a + c.n, 0);
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.9, color: "#FFFFFF" }), Math.max(1, total));
    im.castShadow = true; im.frustumCulled = false;
    let k = 0;
    const SARI = ["#B8432E", "#C9892E", "#5E6E8E", "#8E3E5A"];
    crowds.forEach((c) => { const R = rnd(c.seed); for (let i = 0; i < c.n; i++) { const w = families && R() < 0.3; im.setColorAt(k++, new THREE.Color(w ? SARI[Math.floor(R() * 4)] : R() < 0.7 ? "#EDE6D8" : "#6B4A34").multiplyScalar(0.85 + R() * 0.2)); } });
    return { im };
  }, [crowds, families]);
  const o = useMemo(() => new THREE.Object3D(), []);
  let k = 0;
  crowds.forEach((c) => {
    const R = rnd(c.seed + 1), path = resample(c.pts, 6), L = path.length - 1;
    for (let i = 0; i < c.n; i++) {
      const ph = R(), side = (R() - 0.5) * c.spread, dir = R() < 0.5 ? 1 : -1, sp = c.speed * (0.7 + R() * 0.6);
      let f = c.work ? ph + Math.sin(t * 0.8 + i) * 0.002 : (ph + dir * t * sp / (L * 6)) % 1; if (f < 0) f += 1;
      const fi = f * L, i0 = Math.floor(fi), a = path[i0], b = path[Math.min(L, i0 + 1)], p = lerp2(a, b, fi - i0);
      const dx = b[0] - a[0], dz = b[1] - a[1], ln = Math.hypot(dx, dz) || 1, x = p[0] - dz / ln * side, z = p[1] + dx / ln * side;
      const kid = families && i % 7 === 3 ? 0.62 : 1;
      o.position.set(x, Y(hf(x, z)) + 0.1, z); o.scale.set(1.25 * kid, 1.25 * kid * (c.work && (i % 3 === 0) ? 0.75 : 1), 1.25 * kid); o.rotation.set(0, Math.atan2(dx, dz), 0); o.updateMatrix();
      im.setMatrixAt(k++, o.matrix);
    }
  });
  im.instanceMatrix.needsUpdate = true;
  return <primitive object={im} />;
};

// ---------------------------------------------------------------- boats (country boats, ~15 m, thatched load)
type Boat = { x: number; z: number; ry: number; load?: boolean };
const Boats: React.FC<{ list: Boat[]; level: (x: number, z: number) => number; t: number }> = ({ list, level, t }) => {
  const meshes = useMemo(() => {
    const hull = new THREE.CylinderGeometry(1, 1, 1, 10, 1, false, 0, Math.PI); hull.rotateZ(Math.PI / 2); hull.rotateX(Math.PI); hull.scale(7.5, 1.0, 1.7);
    const p = hull.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const e = Math.abs(v.x) / 7.5; p.setZ(i, v.z * (1 - e * e * 0.85)); p.setY(i, v.y + e * e * 0.6); }
    hull.computeVertexNormals();
    const load = new THREE.BoxGeometry(6, 1.2, 2.4); load.translate(0, 0.5, 0);
    const R = rnd(31), h: { p: V3; s: V3; ry?: number; c?: THREE.Color }[] = [], l: typeof h = [];
    list.forEach((b) => { const y = Y(level(b.x, b.z)) + 0.15 + Math.sin(t * 1.3 + b.x) * 0.05; h.push({ p: [b.x, y, b.z], s: [1, 1, 1], ry: b.ry, c: new THREE.Color("#4B3626").multiplyScalar(0.9 + R() * 0.2) }); l.push({ p: [b.x, y, b.z], s: [1, 1, 1], ry: b.ry, c: new THREE.Color(b.load ? "#7A6E62" : "#B39A66") }); });
    const m = new THREE.MeshStandardMaterial({ roughness: 0.85, color: "#FFFFFF" });
    return [instanced(hull, m, h), instanced(load, m, l)];
  }, [list, level, t]);
  return <>{meshes.map((m, i) => <primitive key={i} object={m} />)}</>;
};

// ---------------------------------------------------------------- timber railways from Quarry Hill + quarry + heaps
export const RAIL_A: P2[] = [[3180, -1700], [2850, -1250], [2520, -700], [2330, -150], [2230, 380], [2080, 780], [1990, 870]];
export const RAIL_B: P2[] = RAIL_A.map(([x, z], i) => [x - 55 - i * 2, z + 35]);
const Railway: React.FC<{ hf: (x: number, z: number) => number; built: number; t: number; wagons?: boolean; spur?: P2[] }> = ({ hf, built, t, wagons = true, spur }) => {
  const { geos, wag } = useMemo(() => {
    const geos: THREE.BufferGeometry[] = [], wag: { p: V3; s: V3; ry?: number; c?: THREE.Color }[] = [];
    const lines = [RAIL_A, RAIL_B, ...(spur ? [spur] : [])];
    lines.forEach((pts, li) => {
      const path = resample(catmull(pts, 6), 4), n = li < 2 ? Math.max(2, Math.floor(path.length * built)) : path.length;
      const p = path.slice(0, n), base = (x: number, z: number) => hf(x, z) + 0.3;
      // smooth the grade: running mean of ground heights (the line is benched and banked)
      const hs = p.map((q) => base(q[0], q[1])), sm = hs.map((_, i) => { let a = 0, c = 0; for (let j = -6; j <= 6; j++) { const q = hs[Math.max(0, Math.min(hs.length - 1, i + j))]; a += q; c++; } return a / c; });
      // two tracks (a double line), sleepers dark timber, ballast bed pale
      geos.push(sweep(p, [[-6, -0.8], [-4.5, 0.4], [4.5, 0.4], [6, -0.8]], ["#9C8462", "#A88E6A", "#A88E6A", "#9C8462"], (x, z) => sm[p.findIndex((q) => q[0] === x && q[1] === z)] ?? base(x, z), 0, li + 70));
      [-2.2, 2.2].forEach((o) => geos.push(sweep(p, [[o - 0.9, 0.42], [o - 0.9, 0.62], [o + 0.9, 0.62], [o + 0.9, 0.42]], ["#3A2E22", "#4A3A2A", "#4A3A2A", "#3A2E22"], (x, z) => sm[p.findIndex((q) => q[0] === x && q[1] === z)] ?? base(x, z), 1, li + 80)));
      if (wagons && li < 2) {
        const R = rnd(li + 90);
        for (let w = 0; w < 7; w++) {
          const f = (w / 7 + R() * 0.05 + t * 0.004 * (li ? -1 : 1) + 1) % 1, i = Math.floor(f * (p.length - 2)), a = p[i], b = p[i + 1];
          if (!a || !b) continue;
          const loaded = li === 0;   // loaded run down line A, empties pushed back up line B
          wag.push({ p: [a[0] + (li ? 2.2 : -2.2), Y(sm[i]) + 1.4, a[1]], s: [2.2, loaded ? 1.6 : 1.1, 4], ry: Math.atan2(b[0] - a[0], b[1] - a[1]), c: new THREE.Color(loaded ? "#8A7E70" : "#5A4632") });
        }
      }
    });
    return { geos, wag };
  }, [hf, built, t, wagons, spur]);
  const m = useMemo(() => vc(), []);
  const wm = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.9, color: "#FFFFFF" }), []);
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const wi = useMemo(() => instanced(box, wm, wag), [box, wm, wag]);
  return <>{geos.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow receiveShadow />)}<primitive object={wi} /></>;
};
// stone heaps: clusters of rough blocks (broken sandstone), each heap a low mound of instanced rocks
const Heaps: React.FC<{ at: [number, number, number][]; hf: (x: number, z: number) => number; tint?: string }> = ({ at, hf, tint = "#9A8670" }) => {
  const im = useMemo(() => {
    const R = rnd(55), list: { p: V3; s: V3; ry?: number; c?: THREE.Color }[] = [];
    at.forEach(([x, z, r]) => { const n = Math.round(r * r * 0.5); for (let i = 0; i < n; i++) { const a = R() * 6.28, d = r * Math.sqrt(R()), hh = (1 - d / r) * r * 0.25, sz = 1 + R() * 1.2; list.push({ p: [x + Math.cos(a) * d, Y(hf(x, z)) + hh * EXAG, z + Math.sin(a) * d], s: [sz, sz * 0.8, sz], ry: R() * 6, c: new THREE.Color(tint).multiplyScalar(0.8 + R() * 0.35) }); } });
    return instanced(rockGeo(5, 0), new THREE.MeshStandardMaterial({ roughness: 0.95, color: "#FFFFFF" }), list);
  }, [at, hf, tint]);
  return <primitive object={im} />;
};
// lime kilns: squat brick cones (refs 71/72), dark mouth, smoke
const Kilns: React.FC<{ at: P2[]; hf: (x: number, z: number) => number; t: number; smoke?: boolean }> = ({ at, hf, t, smoke = true }) => {
  const im = useMemo(() => {
    const g = new THREE.CylinderGeometry(2.6, 4.2, 5.5, 10); g.translate(0, 2.75, 0);
    return instanced(g, new THREE.MeshStandardMaterial({ roughness: 0.9, color: "#9A5C40" }), at.map(([x, z]) => ({ p: [x, Y(hf(x, z)), z] as V3, s: [1, EXAG, 1] as V3 })));
  }, [at, hf]);
  return <><primitive object={im} />{smoke ? <Smoke at={at.map(([x, z]) => [x, Y(hf(x, z)) + 8, z] as V3)} t={t} size={36} n={20} rise={300} op={0.62} /> : null}</>;
};

// ---------------------------------------------------------------- sluices (under-sluices at the ends, head sluices on the banks)
const SluiceBlock: React.FC<{ at: P2; len: number; dep: number; ry: number; hf: (x: number, z: number) => number; top: number; dt: SceneProps["dt"] }> = ({ at, len, dep, ry, top, dt }) => {
  const m = useMemo(() => triMat(dt, "rubble", 3 * SC, "#D9C3A4", 0.7), [dt]);
  const vents = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1E1A16", roughness: 1 }), []);
  const n = Math.max(4, Math.round(len / 3));
  return (
    <group position={[at[0], 0, at[1]]} rotation={[0, ry, 0]}>
      <mesh position={[0, (Y(top) + Y(BED - 1)) / 2, 0]} material={m} castShadow receiveShadow><boxGeometry args={[len, Y(top) - Y(BED - 1), dep]} /></mesh>
      {Array.from({ length: n }, (_, i) => <mesh key={i} position={[-len / 2 + (i + 0.5) * len / n, Y(BED + 1.3), dep / 2 + 0.05]} material={vents}><boxGeometry args={[len / n * 0.55, 1.8 * EXAG, 0.3]} /></mesh>)}
    </group>
  );
};

// ---------------------------------------------------------------- the scene factory
export type RiverOpt = {
  stage: Stage; az?: number; sun?: number; exposure?: number; span?: number;
  rail?: number; railWagons?: boolean; spur?: P2[]; camps?: { at: P2; n: number; ry?: number; spread?: number }[]; kilns?: P2[]; heaps?: [number, number, number][];
  crowds?: Crowd[]; families?: boolean; boats?: Boat[]; pegs?: boolean; planLine?: boolean; band?: boolean; surf?: boolean; planReveal?: boolean; divert?: boolean; wellsAt?: { arm: string; f0: number; f1: number }[]; frames?: P2[];   // planReveal: the planned walls draw on arm by arm with t (0.6 -> 2.8)
  sluices?: { at: P2; len: number; dep: number; ry: number }[]; smokeAt?: P2[]; quarryWork?: boolean;
  // full river: one water surface across the whole bed (only lankas and banks stand above it); [upstream, downstream]
  // levels in m ASL, split at the anicut line; colour and roughness for the season
  full?: { up: number; down?: number; color: string; rough?: number; ripple?: number };
};
function campHuts(c: { at: P2; n: number; ry?: number; spread?: number }, seed: number): Hut[] {
  const R = rnd(seed), out: Hut[] = [], cols = Math.ceil(Math.sqrt(c.n * 2)), sp = c.spread ?? 11, ry = c.ry ?? 0;
  for (let i = 0; i < c.n; i++) {
    const u = (i % cols) - cols / 2, v = Math.floor(i / cols) - c.n / cols / 2, x = u * sp, z = v * sp * 0.9;
    out.push({ x: c.at[0] + x * Math.cos(ry) - z * Math.sin(ry) + (R() - 0.5) * 3, z: c.at[1] + x * Math.sin(ry) + z * Math.cos(ry) + (R() - 0.5) * 3, ry: ry + (R() - 0.5) * 0.2, w: 7 + R() * 3, d: 4.5, h: 2.4, kind: 0 });
  }
  return out;
}
export const riverScene = (o: RiverOpt): React.FC<SceneProps> => ({ ka, dt, cam, t, L }) => {
  const s = useRiverStage(o.stage);
  const hf = useMemo(() => (s ? sampler(s, "hgt") : () => BED), [s]);
  const wf = useMemo(() => (s ? sampler(s, "wat") : () => BED), [s]);
  const huts = useMemo(() => {
    if (!s) return [];
    const R = rnd(3);
    const v: Hut[] = s.common.huts.map(([x, z, ry, k]) => ({ x, z, ry, w: 5 + R() * 4, d: 4 + R() * 2, h: 2.6, kind: k }));
    (o.camps ?? []).forEach((c, i) => v.push(...campHuts(c, 100 + i)));
    return v;
  }, [s]);
  const pegs = useMemo(() => {
    if (!s || !(o.pegs || o.band || o.surf)) return null;
    const pts: { p: V3; s: V3; c?: THREE.Color }[] = [];
    // planLine: the four planned walls drawn across the arms as one broad orange band each (a map-style mark, drawn wider than the wall so it reads from the air)
    const PL = !!o.planLine, BD = !!o.band && !PL, SF = !!o.surf && !!o.full;   // surf: flood water breaking white over the wall line   // band: the finished anicut + apron, ~45 m, to scale
    Object.values(s.lay.arms).forEach(([a, b]) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (PL || BD || SF ? 5 : 12)); for (let i = 0; i <= n; i++) { const p = lerp2(a, b, i / n); pts.push(SF ? (() => { const r = (k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }; return { p: [p[0] + (r(1) - 0.5) * 6, Y(o.full!.up) + 0.1 + r(2) * 0.3, p[1] + 30 + (r(3) - 0.5) * 50], s: [9 + r(4) * 10, 0.4 + r(5) * 0.6, 70 + r(6) * 130], ry: (r(7) - 0.5) * 0.5, c: new THREE.Color().setHSL(0.1, 0.12, 0.8 + r(8) * 0.12) }; })() : { p: [p[0], PL && o.full ? Y(o.full.up) + 0.1 : Y(hf(p[0], p[1])), p[1]], s: PL ? [5.2, o.full ? 0.8 : 3 * EXAG, 120] : BD ? [5.2, Math.max(0.5, Y(BED + 4) - Y(hf(p[0], p[1]))), 45] : [0.5, 2.2 * EXAG, 0.5], c: new THREE.Color(PL ? "#FF5A1F" : BD ? "#E9DFCB" : i % 2 ? "#F4EFE4" : "#C0392B") }); } });
    const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0);
    return instanced(g, new THREE.MeshStandardMaterial({ roughness: 0.8, color: "#FFFFFF", emissive: PL ? "#FF5A1F" : "#000000", emissiveIntensity: PL ? 0.55 : 0 }), pts, false);
  }, [s, hf]);
  // the lime-marked line itself (pale strip on the sand where the front wall will stand)
  const limeLine = useMemo(() => {
    if (!s || !o.pegs) return null;
    return mergeGeometries(Object.values(s.lay.arms).map(([a, b]) => sweep(resample([a, b], 10), [[-1.2, 0.06], [1.2, 0.06]], ["#F2EDE2", "#F2EDE2"], hf)));
  }, [s, hf]);
  const wells = useMemo(() => {
    if (!s || !o.wellsAt) return null;
    const list: { p: V3; s: V3; c?: THREE.Color }[] = [];
    o.wellsAt.forEach((w) => { const a = armPt(s.lay, w.arm, w.f0), b = armPt(s.lay, w.arm, w.f1), n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (6 * FT + 0.5)); for (let i = 0; i <= n; i++) { const p = lerp2(a, b, i / n); list.push({ p: [p[0], Y(hf(p[0], p[1])) - 0.2, p[1] + 1.5], s: [6 * FT / 2, 1.2, 6 * FT / 2], c: new THREE.Color(i % 4 === 0 ? "#B24C34" : "#8E4A36") }); } });
    const g = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true); g.translate(0, 0.5, 0);
    return instanced(g, new THREE.MeshStandardMaterial({ roughness: 0.9, color: "#FFFFFF", side: THREE.DoubleSide }), list);
  }, [s, hf]);
  const frames = useMemo(() => {
    if (!s || !o.frames) return null;
    // palmyra "horses": A-frame trestles of palm trunks across the gap (ref 09), mats and stone heaped against them
    const list: { p: V3; s: V3; ry?: number; rx?: number; rz?: number; c?: THREE.Color }[] = [], dark = new THREE.Color("#3C3024");
    o.frames.forEach(([x, z]) => {
      for (const sgn of [-1, 1]) for (const dz of [-2.5, 2.5]) list.push({ p: [x + sgn * 3.2, Y(BED - 5), z + dz], s: [0.35, 15 * EXAG, 0.35], rz: sgn * 0.3, c: dark });
      list.push({ p: [x, Y(BED - 5) + 14 * EXAG, z - 3], s: [0.3, 6, 0.3], rx: Math.PI / 2, c: dark });
    });
    const g = new THREE.CylinderGeometry(1, 1, 1, 5); g.translate(0, 0.5, 0);
    return instanced(g, new THREE.MeshStandardMaterial({ roughness: 0.9, color: "#FFFFFF" }), list);
  }, [s]);
  return (
    <>
      <KalLight a={ka} at={cam} az={L.az ?? o.az ?? 2.4} span={o.span ?? 3500 * SC} sun={o.sun ?? 4.2} env={0.5} exposure={L.exposure ?? o.exposure ?? 0.84} minEl={0.3} />
      {s ? (
        <group scale={SC}>
          <Terrain s={s} />
          {o.full ? <><FullWater s={s} ka={ka} t={t} f={o.full} />{o.planReveal && !o.divert ? null : <Flow s={s} t={t} f={o.full} surf={!!o.surf} divert={!!o.divert} />}{o.divert ? <DivertDams s={s} t={t} lvl={o.full.up} /> : null}</> : <Water s={s} ka={ka} t={t} />}
          <Walls s={s} dt={dt} />
          <Dams s={s} dt={dt} hf={hf} />
          <Trees s={s} hf={hf} wl={o.full?.up} />
          {/* a full river (water only): nothing that would stand in the water - camps, huts, kilns, heaps, rail, people, far groves */}
          {o.full ? null : <>
          <FarGroves s={s} hf={hf} />
          {o.stage === "flood" ? <Debris s={s} hf={hf} wf={wf} t={t} /> : null}
          <Huts list={huts} hf={hf} />
          {o.rail !== undefined ? <Railway hf={hf} built={o.rail} t={t} wagons={o.railWagons ?? true} spur={o.spur} /> : null}
          {o.kilns ? <Kilns at={o.kilns} hf={hf} t={t} smoke={o.stage !== "flood"} /> : null}
          {o.heaps ? <Heaps at={o.heaps} hf={hf} /> : null}
          {o.smokeAt ? <Smoke at={o.smokeAt.map(([x, z]) => [x, Y(hf(x, z)) + 3, z] as V3)} t={t} size={7} n={8} rise={30} op={0.35} /> : null}
          {o.crowds ? <People crowds={o.crowds} t={t} hf={hf} families={!!o.families} /> : null}
          {o.boats ? <Boats list={o.boats} level={wf} t={t} /> : null}
          </>}
          {pegs ? (() => { if (o.planReveal) { const n = (pegs as THREE.InstancedMesh & { _n?: number }); n._n ??= n.count; n.count = Math.round(n._n * Math.max(0, Math.min(1, (t - 0.6) / 2.2))); } return <primitive object={pegs} />; })() : null}
          {o.full ? null : <>
          {limeLine ? <mesh geometry={limeLine} material={new THREE.MeshStandardMaterial({ color: "#F2EDE2", roughness: 0.9 })} /> : null}
          {wells ? <primitive object={wells} /> : null}
          {frames ? <primitive object={frames} /> : null}
          {(o.sluices ?? []).map((q, i) => <SluiceBlock key={i} {...q} hf={hf} top={BED + 12 * FT + 1} dt={dt} />)}
          </>}
        </group>
      ) : null}
    </>
  );
};
export const Ym = Y;
