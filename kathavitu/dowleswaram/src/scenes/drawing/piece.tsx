// One length of the anicut built from the 1852 section ("SECTIONS of GODAVERY ANNICUT as COMPLETED", see
// ../section/anicut.tsx), split into its real layers so it can stand whole (drawing-lift, drawing-end) or float apart
// (exploded-apart, exploded-labelled):
//   wells   - the row(s) of 6 ft brick wells (front wall and toe), half-cut at x = 0, whole beyond
//   sand    - the river sand confined between the two well lines, under the skin
//   body    - the front wall and the 4 ft skin of rubble in lime (chunam)
//   crest   - the cut-stone coping and the 19 ft crest
//   slope   - the cut-stone covering down the concave (ogee) slope
//   talus   - the rough-stone apron below the toe
// Units: metres, model axes as in anicut.tsx (x along the work from the cut face x = 0, z downstream, y up from the bed).
import React, { useMemo } from "react";
import * as THREE from "three";
import { extrudeX } from "../../kit";
import { AnicutMats, COURSES, CREST_Y, FRONT, SHAPES, TOE_W, TOE_Y, WELLS, WELL_D, WELL_DEPTH, Z_CREST, Z_TOE, apronY, slopeY } from "../section/anicut";
import { Course, GlowLine, P2, P3, Rocks, RubbleFace, poly, ringGeo } from "../section/parts";
import { mergeVertices, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rnd } from "../../../../steel/src/kit";
import type { SA } from "../../../../steel/src/kit";
import { DT } from "../../kit";
import { hook, rockSet, triOn } from "../section/mats";

// ---------- rough-dressed sandstone (as the 1890s photos, refs 03/04): uneven blocks of varied length in courses ----------
// a unit block with chipped arrises and a slightly hollow, hammer-dressed face; 4 variants
const roughGeos: THREE.BufferGeometry[] = [];
function roughGeo(k: number) {
  if (!roughGeos[k]) {
    const R = rnd(91 + k * 17);
    let g: THREE.BufferGeometry = new THREE.BoxGeometry(1, 1, 1, 7, 3, 4);
    g.deleteAttribute("normal"); g.deleteAttribute("uv"); g = mergeVertices(g);
    const p = g.attributes.position as THREE.BufferAttribute, ph = [R() * 9, R() * 9, R() * 9, R() * 9];
    const chip = Array.from({ length: 8 }, () => 0.02 + R() * 0.06);
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const ex = Math.abs(x) > 0.49, ey = Math.abs(y) > 0.49, ez = Math.abs(z) > 0.49;
      const corner = (x > 0 ? 1 : 0) + (y > 0 ? 2 : 0) + (z > 0 ? 4 : 0);
      if ((ex ? 1 : 0) + (ey ? 1 : 0) + (ez ? 1 : 0) >= 2) {        // knock the arrises back, more at some corners
        const c = 0.03 + chip[corner] * 0.5;
        if (ex) x *= 1 - c * (ey || ez ? 1 : 0); if (ey) y *= 1 - c * 1.4; if (ez) z *= 1 - c * (ex || ey ? 1 : 0);
      }
      const n = Math.sin(x * 7 + ph[0]) * Math.sin(z * 6 + ph[1]) * 0.5 + Math.sin(x * 15 + z * 11 + ph[2]) * 0.3 + Math.sin(x * 3.3 - z * 4.1 + ph[3]) * 0.4;
      if (ey && y > 0) y += n * 0.025 - 0.01;                       // the dressed top: gently uneven
      else if (ez) z *= 1 + n * 0.025; else if (ex) x *= 1 + n * 0.02;
      p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals(); g = toCreasedNormals(g, 0.5); roughGeos[k] = g;
  }
  return roughGeos[k];
}
export function dressedStone(sa: SA, dt: DT, tint = "#E2D9C8", sat = 0.3, scale = 1.4) {
  return hook(triOn(dt, rockSet(sa), scale, tint, 1.0, { roughness: 0.95 }), {
    key: `drw-dressed-${sat}`, uniforms: { uDS: { value: sat } }, common: "uniform float uDS;",
    color: "{ float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(vec3(l), diffuseColor.rgb, uDS) * 1.3; }",
  });
}
export const RoughBlocks: React.FC<{ courses: Course[]; x0: number; x1: number; m: THREE.Material; seed?: number }> = ({ courses, x0, x1, m, seed = 1 }) => {
  const meshes = useMemo(() => {
    const R = rnd(seed), per = [0, 1, 2, 3].map(() => [] as THREE.Matrix4[]), cols = [0, 1, 2, 3].map(() => [] as THREE.Color[]);
    const o = new THREE.Object3D(), inner = new THREE.Object3D();
    courses.forEach((c) => {
      let x = x0 - R() * 0.9;
      while (x < x1) {
        const L = 0.55 + Math.pow(R(), 1.4) * 1.5, gap = 0.014 + R() * 0.012;
        const xa = Math.max(x0, x), xe = Math.min(x1, x + L), Lr = xe - xa - gap;
        if (Lr > 0.14) {
          const th = c.th * (0.9 + R() * 0.15), wv = c.w - 0.015 - R() * 0.015;
          o.position.set((xa + xe - gap) / 2, c.y + (R() - 0.4) * 0.03, c.z + (R() - 0.5) * 0.03);
          o.rotation.set(c.phi + (R() - 0.5) * 0.03, (R() - 0.5) * 0.025, (R() - 0.5) * 0.02); o.updateMatrix();
          inner.position.set(0, -th / 2, 0); inner.scale.set(Lr, th, wv); inner.updateMatrix();
          const k = Math.floor(R() * 4); per[k].push(o.matrix.clone().multiply(inner.matrix));
          // sandstone: buff, grey-buff, a warmer ochre, the odd dark weathered stone
          const w = R(), v = 0.66 + R() * 0.38;
          cols[k].push(w < 0.45 ? new THREE.Color(v, v * 0.97, v * 0.9) : w < 0.7 ? new THREE.Color(v * 0.92, v * 0.92, v * 0.9) : w < 0.9 ? new THREE.Color(v * 1.03, v * 0.93, v * 0.8) : new THREE.Color(v * 0.66, v * 0.64, v * 0.6));
        }
        x += L;
      }
    });
    return per.map((list, k) => { const im = new THREE.InstancedMesh(roughGeo(k), m, Math.max(1, list.length)); im.count = list.length; list.forEach((q, i) => { im.setMatrixAt(i, q); im.setColorAt(i, cols[k][i]); }); im.castShadow = im.receiveShadow = true; return im; });
  }, [courses, x0, x1, m, seed]);
  return <>{meshes.map((im, i) => <primitive key={i} object={im} />)}</>;
};

export type Part = "wells" | "sand" | "body" | "crest" | "slope" | "talus" | "bed";
export type Offsets = Partial<Record<Part, P3>>;
export const TALUS_END = Z_TOE + 9;                     // the talus is cut short here (the full apron runs ~75 ft)
const CREST_N = 10;                                    // COURSES[0..9] = coping + 9 crest courses; the rest = the slope
const curve = (z0: number, z1: number, n: number, f: (z: number) => number, dy = 0): P2[] => Array.from({ length: n + 1 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / n; return [z, f(z) + dy]; });
export const APRON_SHAPE: P2[] = [[Z_TOE, -0.05], [Z_TOE, TOE_Y - 0.06], ...curve(Z_TOE + 0.4, TALUS_END, 16, (z) => apronY(z) - 0.4), [TALUS_END + 0.8, -0.05]];
// the whole outline of the section as drawn: front well, front wall, crest, slope, toe wall, rear well, the base
export const OUTLINE: P2[] = [
  [WELLS.front - WELLS.r, -WELL_DEPTH], [-FRONT.foot, FRONT.foot], [0, FRONT.foot], [0, CREST_Y + 0.28],
  [0.64, CREST_Y + 0.28], [0.64, CREST_Y], [Z_CREST, CREST_Y], ...curve(Z_CREST, Z_TOE, 24, slopeY).slice(1),
  [Z_TOE, 0], [WELLS.rear + WELLS.r, 0], [WELLS.rear + WELLS.r, -WELL_DEPTH],
];
// the drawn inner lines: underside of the skin, the back of the front wall, top of the cover, the talus top
const zT0 = Z_TOE - TOE_W;
export const INNER: P2[][] = [
  [[FRONT.base, FRONT.foot], [FRONT.top, CREST_Y - 4 * 0.3048], [Z_CREST, CREST_Y - 4 * 0.3048], ...curve(Z_CREST, zT0, 20, slopeY, -4 * 0.3048).slice(1), [zT0, 0]],
  [[0.64, CREST_Y - 0.3048], [Z_CREST, CREST_Y - 0.3048], ...curve(Z_CREST, Z_TOE, 20, slopeY, -0.3048).slice(1)],
  [[Z_TOE, TOE_Y], ...curve(Z_TOE + 0.4, TALUS_END, 14, apronY)],
  [[WELLS.front - WELLS.r, 0], [WELLS.front + WELLS.r, 0]], [[WELLS.rear - WELLS.r, 0], [WELLS.rear + WELLS.r, 0]],
];

export const AnicutPiece: React.FC<{
  M: AnicutMats; body: THREE.Material; len: number; off?: Offsets; nRocks?: number; bed?: boolean; seed?: number; skip?: Part[];
}> = ({ M, body, len, off = {}, nRocks = 900, bed = false, seed = 1, skip = [] }) => {
  const g = useMemo(() => {
    const ex = (pts: P2[]) => extrudeX(poly(pts), 0, len);
    const wellH = WELL_DEPTH - 0.2, n = Math.max(1, Math.round(len / WELL_D));
    return {
      front: ex(SHAPES.front), skin: ex(SHAPES.skin), locked: ex(SHAPES.locked), apron: ex(APRON_SHAPE),
      // the lime mortar bed under the cut-stone cover (shows in the joints): crest, and down the slope
      bedCrest: ex([[0.02, CREST_Y - 0.3048 - 0.02], [Z_CREST, CREST_Y - 0.3048 - 0.02], [Z_CREST, CREST_Y - 0.09], [0.02, CREST_Y - 0.09]]),
      bedSlope: ex([...curve(Z_CREST, Z_TOE - 0.02, 24, slopeY, -0.3048 - 0.02), ...curve(Z_TOE - 0.02, Z_CREST, 24, slopeY, -0.09)]),
      bedUp: ex([[-2.2, -WELL_DEPTH], [WELLS.front - WELLS.r, -WELL_DEPTH], [WELLS.front - WELLS.r, 0], [-2.2, 0]]),
      bedDown: ex([[WELLS.rear + WELLS.r, -WELL_DEPTH], [TALUS_END + 1.2, -WELL_DEPTH], [TALUS_END + 1.2, -0.05], [WELLS.rear + WELLS.r, -0.05]]),
      half: { ring: ringGeo(WELLS.r, WELLS.rI, wellH, -Math.PI / 2, Math.PI / 2), fill: ringGeo(WELLS.rI, 0, WELL_DEPTH, -Math.PI / 2, Math.PI / 2), curb: ringGeo(WELLS.r, WELLS.rI - 0.06, 0.2, -Math.PI / 2, Math.PI / 2) },
      full: { ring: ringGeo(WELLS.r, WELLS.rI, wellH, 0, Math.PI * 2), fill: ringGeo(WELLS.rI, 0, WELL_DEPTH - 0.04, 0, Math.PI * 2), curb: ringGeo(WELLS.r, WELLS.rI - 0.06, 0.2, 0, Math.PI * 2) },
      xs: Array.from({ length: n + 1 }, (_, i) => i * WELL_D).filter((x) => x < len - WELLS.r * 0.6),
    };
  }, [len]);
  const crestC = useMemo(() => COURSES.slice(0, CREST_N), []), slopeC = useMemo(() => COURSES.slice(CREST_N), []);
  const top = useMemo(() => (_x: number, z: number) => apronY(z), []);
  const keep = useMemo(() => (x: number, _z: number, r: number) => x - r * 0.6 > 0 && x + r * 0.4 < len, [len]);
  const o = (p: Part): P3 => off[p] ?? [0, 0, 0];
  const show = (p: Part) => !skip.includes(p);
  return (
    <>
      {show("wells") ? (
        <group position={o("wells")}>
          {[WELLS.front, WELLS.rear].map((z) => g.xs.map((x, i) => {
            const G = i === 0 ? g.half : g.full;
            return (
              <group key={`${z}-${i}`} position={[x, -WELL_DEPTH, z]}>
                <mesh geometry={G.curb} material={M.brick} castShadow receiveShadow />
                <mesh geometry={G.ring} material={M.brick} position={[0, 0.2, 0]} castShadow receiveShadow />
                <mesh geometry={G.fill} material={M.concrete} receiveShadow castShadow />
              </group>
            );
          }))}
        </group>
      ) : null}
      {show("sand") ? <group position={o("sand")}><mesh geometry={g.locked} material={M.locked} castShadow receiveShadow /></group> : null}
      {bed ? (
        <group position={o("bed")}>
          <mesh geometry={g.bedUp} material={M.sand} castShadow receiveShadow />
          <mesh geometry={g.bedDown} material={M.sand} castShadow receiveShadow />
        </group>
      ) : null}
      {show("body") ? (
        <group position={o("body")}>
          <mesh geometry={g.front} material={body} castShadow receiveShadow />
          <mesh geometry={g.skin} material={body} castShadow receiveShadow />
          <RubbleFace pts={SHAPES.front} h={[0.22, 0.4]} len={[1.3, 3.0]} m={M.rubble} seed={3 + seed} rough={0.08} />
          <RubbleFace pts={SHAPES.skin} h={[0.16, 0.36]} len={[1.0, 2.8]} m={M.rubble} seed={11 + seed} rough={0.18} />
        </group>
      ) : null}
      {show("crest") ? <group position={o("crest")}><RoughBlocks courses={crestC} x0={0} x1={len} m={M.stone} seed={4 + seed} /><mesh geometry={g.bedCrest} material={M.lime} receiveShadow castShadow /></group> : null}
      {show("slope") ? <group position={o("slope")}><RoughBlocks courses={slopeC} x0={0} x1={len} m={M.stone} seed={6 + seed} /><mesh geometry={g.bedSlope} material={M.lime} receiveShadow castShadow /></group> : null}
      {show("talus") ? (
        <group position={o("talus")}>
          <mesh geometry={g.apron} material={M.rock} castShadow receiveShadow />
          <Rocks n={nRocks} x0={0} x1={len} z0={Z_TOE + 0.2} z1={TALUS_END} top={top} s={[0.32, 0.85]} m={M.rock} seed={9 + seed} keep={keep} />
        </group>
      ) : null}
    </>
  );
};

// the drawn outline in glowing ink-light, at x (model), plus long edges from x0 to x1 at the main corners
const CORNERS = [1, 3, 4, 6, 30, 31, 0, 33];
export const GhostOutline: React.FC<{ x0: number; x1: number; r?: number; color?: [number, number, number]; edges?: boolean; inner?: boolean }> = ({ x0, x1, r = 0.05, color = [3.2, 1.7, 0.6], edges = true, inner = true }) => {
  const at = (x: number) => OUTLINE.map(([z, y]) => [x, y, z] as P3);
  const dim: [number, number, number] = [color[0] * 0.55, color[1] * 0.55, color[2] * 0.55];
  return (
    <>
      <GlowLine pts={[...at(x1), at(x1)[0]]} r={r} color={color} />
      {Math.abs(x1 - x0) > 0.05 ? <GlowLine pts={[...at(x0), at(x0)[0]]} r={r * 0.8} color={color} /> : null}
      {inner ? INNER.map((l, i) => <GlowLine key={i} pts={l.map(([z, y]) => [x1, y, z] as P3)} r={r * 0.6} color={dim} />) : null}
      {edges && Math.abs(x1 - x0) > 0.05 ? CORNERS.map((k) => { const [z, y] = OUTLINE[Math.min(k, OUTLINE.length - 1)]; return <GlowLine key={k} pts={[[x0, y, z], [x1, y, z]]} r={r * 0.7} color={dim} />; }) : null}
    </>
  );
};
