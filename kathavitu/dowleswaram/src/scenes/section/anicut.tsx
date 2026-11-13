// The anicut cut open at x = 0 (the structure runs on to +x), drawn from "SECTIONS of GODAVERY ANNICUT as COMPLETED"
// (Madras Prof. Papers III p.186, reprinted in Walch 1896) and Baird Smith's 1853 description:
//  - a LOW, wide weir: crest 12 ft above the deep bed; a horizontal crest 19 ft broad and 4 ft thick, with a raised
//    coping and cast-iron posts (8 ft apart) at its upstream edge; then a long concave (ogee) slope 28 ft broad,
//    4 ft thick, down to the toe;
//  - the skin is rubble masonry in lime (chunam) with a cut-stone covering about 1 ft thick on top;
//  - under the skin, a core of the common river sand; under the work two rows of wells, 6 ft across and sunk 6 ft
//    below the deep bed: one under the front (upstream) wall, one under the toe;
//  - the sand between the two well lines is confined; a rough-stone apron runs ~75 ft downstream of the toe.
// Sourced numbers: 12 ft, 19 ft, 28 ft, 4 ft, 6 ft x 6 ft wells, apron 70-80 ft. The front wall's shape (7 ft high,
// 4 ft base on 1 ft footings over the wells, 3 ft at the top) is Baird Smith's. Ring thickness and well fill are NOT
// in the sources (never labelled). Units: metres; z downstream from the front wall's upstream face; y up from the deep bed.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { KalA } from "../../../../kaleshwaram/src/env";
import { RealWater } from "../../../../kaleshwaram/src/env";
import { Rapids } from "../../../../kaleshwaram/src/water";
import type { SA } from "../../../../steel/src/kit";
import { DT, extrudeX, triMat } from "../../kit";
import { brickMat, limeMat, masonryMat, stoneMat, strataSand } from "./mats";
import { Blocks, Clip, Course, EdgeLine, FlowSheet, P2, Rocks, RubbleFace, faceX, poly, ringGeo } from "./parts";

export const FT = 0.3048;
export const CREST_Y = 12 * FT, CREST_W = 19 * FT, SLOPE_W = 28 * FT, SKIN = 4 * FT, COVER = 1 * FT;
export const WELL_D = 6 * FT, WELL_DEPTH = 6 * FT;
export const Z_CREST = CREST_W, Z_TOE = CREST_W + SLOPE_W;          // 5.79, 14.33
export const TOE_Y = 4.5 * FT;                                         // top of the slope at its toe (read off the 1852 drawing)
export const TOE_W = 4 * FT;                                           // toe wall over the rear wells
export const FRONT = { base: 4 * FT, top: 3 * FT, foot: 1 * FT, h: 7 * FT };
export const WELLS = { front: FRONT.base / 2, rear: Z_TOE - TOE_W / 2, r: WELL_D / 2, rI: WELL_D / 2 - 0.3 };
export const WY = CREST_Y + 0.3;                                       // the river held upstream, just over the crest
export const TW = 0.5;                                                 // tailwater below the work
export const WL = -0.8;                                                // groundwater line in the sand (illustrative)
export const APRON_END = Z_TOE + 75 * FT;
// the concave (ogee) slope: top surface from the crest edge to the toe
export const slopeY = (z: number) => { const s = Math.min(1, Math.max(0, (z - Z_CREST) / SLOPE_W)); return TOE_Y + (CREST_Y - TOE_Y) * (0.5 + 0.5 * Math.cos(Math.PI * Math.pow(s, 0.85))); };
export const topY = (z: number) => (z <= Z_CREST ? CREST_Y : slopeY(z));
export const apronY = (z: number) => { const u = (z - Z_TOE) / (APRON_END - Z_TOE); return u < 0 ? TOE_Y : u > 1 ? 0 : TOE_Y * 0.92 * Math.pow(1 - u, 1.3) + 0.05; };

const curve = (z0: number, z1: number, n: number, f: (z: number) => number, dy = 0): P2[] => Array.from({ length: n + 1 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / n; return [z, f(z) + dy]; });
const zT0 = Z_TOE - TOE_W;
// ---------- the section's pieces, in the (z, y) plane ----------
export const SHAPES = {
  front: [[-FRONT.foot, 0], [FRONT.base + FRONT.foot, 0], [FRONT.base + FRONT.foot, FRONT.foot], [FRONT.base, FRONT.foot], [FRONT.top, CREST_Y - SKIN], [0, CREST_Y - SKIN], [0, FRONT.foot], [-FRONT.foot, FRONT.foot]] as P2[],
  // the 4 ft skin under its 1 ft cut-stone cover: crest slab, slope, toe wall down onto the rear wells
  skin: [[0, CREST_Y - SKIN], [0, CREST_Y - COVER], [Z_CREST, CREST_Y - COVER], ...curve(Z_CREST, Z_TOE, 24, slopeY, -COVER).slice(1), [Z_TOE, 0], [zT0, 0], ...curve(zT0, Z_CREST, 20, slopeY, -SKIN).slice(0, -1), [Z_CREST, CREST_Y - SKIN]] as P2[],
  // the river-sand core under the skin, and the sand below the bed between the two well lines
  locked: [[FRONT.base + FRONT.foot, -WELL_DEPTH], [WELLS.rear - WELLS.r, -WELL_DEPTH], [WELLS.rear - WELLS.r, 0], [zT0, 0], ...curve(zT0, Z_CREST, 20, slopeY, -SKIN).slice(1, -1), [Z_CREST, CREST_Y - SKIN], [FRONT.top, CREST_Y - SKIN], [FRONT.base, FRONT.foot], [FRONT.base + FRONT.foot, FRONT.foot]] as P2[],
  sandUp: [[-400, -120], [-FRONT.foot, -120], [-FRONT.foot, 0], [-400, 0]] as P2[],
  sandUnder: [[-FRONT.foot, -120], [WELLS.rear + WELLS.r, -120], [WELLS.rear + WELLS.r, -WELL_DEPTH], [-FRONT.foot, -WELL_DEPTH]] as P2[],
  sandDown: [[WELLS.rear + WELLS.r, -120], [400, -120], [400, 0], [WELLS.rear + WELLS.r, 0]] as P2[],
  apron: [[Z_TOE, 0], [Z_TOE, TOE_Y - 0.02], ...curve(Z_TOE + 0.5, APRON_END, 24, apronY), [APRON_END + 1.5, 0]] as P2[],
};

// the cut-stone cover: a raised coping at the upstream edge, the crest, and down the concave slope (courses follow the curve)
export const COURSES: Course[] = (() => {
  const out: Course[] = [];
  out.push({ z: 0.32, y: CREST_Y + 0.14, phi: 0, w: 0.64, th: COVER + 0.14 });            // coping (1.5-2 ft at the upper coping, Orr)
  const nc = 9, z0 = 0.64, wc = (Z_CREST - z0) / nc;
  for (let k = 0; k < nc; k++) out.push({ z: z0 + (k + 0.5) * wc, y: CREST_Y, phi: 0, w: wc, th: COVER });
  // equal arc-length courses down the slope
  const pts = curve(Z_CREST, Z_TOE, 200, slopeY), acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = acc[acc.length - 1], n = Math.round(L / 0.6), w = L / n;
  for (let k = 0; k < n; k++) {
    const s = (k + 0.5) * w; let i = acc.findIndex((a) => a >= s); i = Math.max(1, i);
    const [za, ya] = pts[i - 1], [zb, yb] = pts[i], f = (s - acc[i - 1]) / (acc[i] - acc[i - 1]);
    out.push({ z: za + (zb - za) * f, y: ya + (yb - ya) * f, phi: Math.atan2(ya - yb, zb - za), w, th: COVER });
  }
  return out;
})();

export type AnicutMats = ReturnType<typeof useAnicutMats>;
// so: optional lighter sand (wetK / deepK: how much the wet and deep sand darken; scale: metres per sand tile)
export function useAnicutMats(sa: SA, dt: DT, glow: [number, number, number] = [0, 0, 0], outer = "#FFE6C4", so: { wetK?: number; deepK?: number; scale?: number; key?: string; shell?: number } = {}) {
  return useMemo(() => ({
    sand: strataSand(dt, { wl: WL, key: `sand-a${so.key ?? ""}`, tint: outer, wetK: so.wetK, deepK: so.deepK }),
    locked: strataSand(dt, { wl: WL, glow, key: `sand-lock${so.key ?? ""}`, sat: 0.95, tint: "#FFF0D6", wetK: so.wetK, deepK: so.deepK, scale: so.scale, shell: so.shell }),
    concrete: masonryMat(sa.rock.map, { cell: 0.11, joint: 0.02, asp: 1.6, key: "wellfill", seed: 2, mortar: "#CDBFA6", pal: ["#B07A58", "#9C6A4C", "#C08A64", "#A88262"], bump: 0.45 }),
    stone: stoneMat(sa, dt, "#F2D9AE", 2.2, 0.55),
    lime: limeMat(sa, dt, "#D8CDB8"),
    rubble: stoneMat(sa, dt, "#E9C99A", 0.9, 0.9),
    farSkin: triMat(dt, "cutStone", 4.5, "#F0D8B4", 0.8),
    rock: stoneMat(sa, dt, "#C9B08C", 1.4, 0.8),
    boulder: masonryMat(sa.rock.map, { cell: 0.42, joint: 0.07, asp: 1.25, key: "boulder-apron", seed: 7, mortar: "#8E7A62", pal: ["#B08A66", "#9A7A5C", "#C29A70", "#8C7462"], bump: 0.9, jit: 0.95 }),
    brick: brickMat(dt, 1.0),
    iron: new THREE.MeshStandardMaterial({ color: "#2A2622", roughness: 0.62, metalness: 0.35 }),
  }), [sa, dt, glow[0], glow[1], glow[2], outer, so.wetK, so.deepK, so.scale, so.key, so.shell]);
}

// a section face of water: murky green, darker with depth (canvas gradient mapped by height)
let gradTex: THREE.Texture | null = null;
function waterGrad() {
  if (!gradTex) {
    const c = document.createElement("canvas"); c.width = 4; c.height = 256; const g = c.getContext("2d")!, gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#7FA79C"); gr.addColorStop(0.05, "#4E7E73"); gr.addColorStop(0.5, "#2A5149"); gr.addColorStop(1, "#13261F");
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256); gradTex = new THREE.CanvasTexture(c); gradTex.colorSpace = THREE.SRGBColorSpace; gradTex.wrapT = THREE.ClampToEdgeWrapping;
  }
  return gradTex;
}
export function waterFaceMat(top: number, bottom: number, opacity = 0.84) {
  // ShapeGeometry uv = shape coordinates (z, y): v = (y - bottom) / (top - bottom); v = 1 is the canvas top (light)
  const t = waterGrad().clone(); t.needsUpdate = true; t.repeat.set(1, 1 / (top - bottom)); t.offset.set(0, -bottom / (top - bottom));
  return new THREE.MeshPhysicalMaterial({ map: t, color: "#FFFFFF", roughness: 0.35, metalness: 0, transparent: true, opacity, envMapIntensity: 0.15, depthWrite: false, side: THREE.DoubleSide });
}

// cast-iron grooved posts along the crest's upstream edge, 8 ft apart
const Posts: React.FC<{ x1: number; m: THREE.Material }> = ({ x1, m }) => {
  const mesh = useMemo(() => {
    const n = Math.floor(x1 / (8 * FT)), g = new THREE.BoxGeometry(1, 1, 1), im = new THREE.InstancedMesh(g, m, n * 2), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const x = 0.35 + i * 8 * FT;
      o.position.set(x, CREST_Y + 0.14 + 0.3, 0.3); o.scale.set(0.11, 0.6, 0.05); o.updateMatrix(); im.setMatrixAt(i * 2, o.matrix);       // flange
      o.position.set(x, CREST_Y + 0.14 + 0.3, 0.36); o.scale.set(0.035, 0.6, 0.12); o.updateMatrix(); im.setMatrixAt(i * 2 + 1, o.matrix); // web
    }
    im.castShadow = im.receiveShadow = true; return im;
  }, [x1, m]);
  return <primitive object={mesh} />;
};

export const Anicut: React.FC<{ sa: SA; dt: DT; ka: KalA; t: number; X1?: number; XB?: number; XR?: number; nRocks?: number; foam?: (f: number) => number; sheetOpacity?: number; streak?: boolean; mats: AnicutMats; water?: boolean; sun: THREE.Vector3; bx0?: number; rows?: boolean; posts?: boolean; boulders?: boolean; tw?: number; rapids?: boolean }> = ({ bx0 = 0, rows, posts = false, boulders = false, tw = TW, rapids = true, ka, t, X1 = 500, XB = 40, XR = 30, nRocks = 2600, foam = (f: number) => (f < 0.08 ? 0 : f < 0.2 ? 0.5 * Math.sin(((f - 0.08) / 0.12) * Math.PI) : Math.min(0.55, Math.max(0, (f - 0.45) * 1.2))), sheetOpacity = 0.55, streak = true, mats: M, water = true, sun }) => {
  const g = useMemo(() => {
    const ex = (pts: P2[], x0 = 0, x1 = X1) => extrudeX(poly(pts), x0, x1);
    const cover: P2[] = [[0, CREST_Y - COVER], [0, CREST_Y], [Z_CREST, CREST_Y], ...curve(Z_CREST, Z_TOE, 24, slopeY).slice(1), [Z_TOE, TOE_Y - COVER], ...curve(Z_TOE, Z_CREST, 24, slopeY, -COVER).slice(1)];
    const bed: P2[] = [[0.05, CREST_Y - COVER], [0.05, CREST_Y - 0.06], [Z_CREST, CREST_Y - 0.06], ...curve(Z_CREST, Z_TOE - 0.03, 24, slopeY, -0.06).slice(1), [Z_TOE - 0.03, TOE_Y - COVER], ...curve(Z_TOE - 0.03, Z_CREST, 24, slopeY, -COVER).slice(1)];
    const wellH = WELL_DEPTH - 0.2;
    return {
      front: ex(SHAPES.front), skin: ex(SHAPES.skin), locked: ex(SHAPES.locked),
      bed: ex(bed, bx0 + 0.02, XB + 0.5), coverFar: ex(cover, XB, X1),
      sandUp: ex(SHAPES.sandUp), sandUnder: ex(SHAPES.sandUnder), sandDown: ex(SHAPES.sandDown), apron: ex(SHAPES.apron),
      ring: ringGeo(WELLS.r, WELLS.rI, wellH, -Math.PI / 2, Math.PI / 2), fill: ringGeo(WELLS.rI, 0, WELL_DEPTH, -Math.PI / 2, Math.PI / 2),
      curb: ringGeo(WELLS.r, WELLS.rI - 0.06, 0.2, -Math.PI / 2, Math.PI / 2),
      upFace: faceX(poly([[-160, 0], [-FRONT.foot, 0], [-FRONT.foot, FRONT.foot], [0, FRONT.foot], [0, WY], [-160, WY]]), -0.012),
      sheetFace: faceX(poly([...SHEET.slice(0, -1), ...curve(Z_TOE, Z_CREST, 16, topY), [0.64, CREST_Y], [0.64, CREST_Y + 0.14], [-1.2, CREST_Y + 0.14]]), -0.012),
    };
  }, [X1, XB, bx0]);
  const upMat = useMemo(() => waterFaceMat(WY, 0, 0.92), []), sheetMat = useMemo(() => waterFaceMat(WY, TOE_Y, 0.7), []);
  const apronTop = useMemo(() => (_x: number, z: number) => apronY(z), []);
  const keep = useMemo(() => (x: number, _z: number, r: number) => x - r * 1.25 > 0, []);
  return (
    <>
      {/* sand: upstream bed, under the work, downstream; the confined sand (core + between the well lines) */}
      <mesh geometry={g.sandUp} material={M.sand} receiveShadow />
      <mesh geometry={g.sandUnder} material={M.sand} receiveShadow />
      <mesh geometry={g.sandDown} material={M.sand} receiveShadow />
      <mesh geometry={g.locked} material={M.locked} receiveShadow />
      {/* masonry: front wall and 4 ft skin in rubble and lime, cut through so every stone shows */}
      <mesh geometry={g.front} material={M.lime} castShadow receiveShadow />
      <mesh geometry={g.skin} material={M.lime} castShadow receiveShadow />
      <mesh geometry={g.bed} material={M.lime} receiveShadow />
      <RubbleFace pts={SHAPES.front} h={[0.22, 0.4]} len={[1.3, 3.0]} m={M.rubble} seed={3} rough={0.08} />
      <RubbleFace pts={SHAPES.skin} h={[0.16, 0.36]} len={[1.0, 2.8]} m={M.rubble} seed={11} rough={0.18} />
      {/* the cut-stone cover: coping, crest, the concave slope */}
      <Blocks courses={COURSES} x0={bx0} x1={XB} m={M.stone} seed={4} />
      <mesh geometry={g.coverFar} material={M.farSkin} castShadow receiveShadow />
      {/* no iron posts on the crest in 1847-52 (still only an estimate in April 1852); kept as an option */}
      {posts ? <Posts x1={Math.min(X1, 120)} m={M.iron} /> : null}
      {/* the two rows of wells (6 ft across, sunk 6 ft below the deep bed), cut through the middle */}
      {[WELLS.front, WELLS.rear].map((z) => (
        <group key={z} position={[0, -WELL_DEPTH, z]}>
          <mesh geometry={g.curb} material={M.brick} castShadow receiveShadow />
          <mesh geometry={g.ring} material={M.brick} position={[0, 0.2, 0]} castShadow receiveShadow />
          <mesh geometry={g.fill} material={M.concrete} receiveShadow />
        </group>
      ))}
      {/* light edges where the cut meets the bed and the apron */}
      <EdgeLine pts={[[-0.006, 0.004, -160], [-0.006, 0.004, -FRONT.foot - 0.02]]} />
      <EdgeLine pts={SHAPES.apron.slice(1, -1).map(([z, y]) => [-0.006, y + 0.004, z] as [number, number, number])} />
      {/* the rough-stone apron */}
      {/* boulders: the loose-boulder apron (big rough stones, sand in the voids) instead of the default small talus */}
      <mesh geometry={g.apron} material={boulders ? M.boulder : M.rock} receiveShadow />
      <Rocks n={nRocks} x0={0} x1={XR} z0={Z_TOE} z1={APRON_END} top={apronTop} s={boulders ? [0.3, 0.85] : [0.18, 0.55]} m={M.rock} seed={9} keep={keep} />
      {water ? (
        <>
          <RealWater a={ka} y={WY} z0={-700} z1={0} x0={0} x1={X1} t={t} sun={sun} color="#2E4A42" distortion={1.6} size={0.9} speed={0.4} />
          <mesh geometry={g.upFace} material={upMat} renderOrder={1} />
          <mesh position={[-0.02, WY, -80]} renderOrder={2}><boxGeometry args={[0.02, 0.025, 160]} /><meshBasicMaterial color={new THREE.Color(1.1, 1.25, 1.2)} toneMapped={false} /></mesh>
          <mesh geometry={g.sheetFace} material={sheetMat} renderOrder={1} />
          <FlowSheet prof={SHEET} x0={0} x1={rows ? Math.min(X1, 60) : X1} t={t} speed={3.2} opacity={rows ? 0.9 : sheetOpacity} foam={foam} tint={rows ? "#5F6E5E" : "#9FC2B8"} streak={streak} rows={rows ? { z0: Z_CREST + 0.3, z1: Z_TOE - 0.2, lambda: 0.72, amp: 0.06 } : undefined} />
          {rapids ? <Clip plane={CUT_X}>
            <Rapids pts={[[0, TOE_Y + 0.1, Z_TOE - 1.0], [0, 0.8, Z_TOE + 2.0], [0, TW + 0.06, Z_TOE + 9], [0, TW, Z_TOE + 20]]} w0={2 * X1} w1={2 * X1} t={t} hump={0.45} speed={5} seed={3} fade={0.5} />
          </Clip> : null}
          <RealWater a={ka} y={tw} z0={Z_TOE} z1={700} x0={0} x1={X1} t={t} sun={sun} color="#34503F" distortion={2.4} size={0.8} speed={1.2} />
        </>
      ) : null}
    </>
  );
};
// the water surface over the crest and down the slope (thin sheet), from the pool to the tailwater
export const SHEET: P2[] = [[-1.2, WY], [0.15, WY - 0.02], [Z_CREST * 0.6, CREST_Y + 0.24], [Z_CREST - 0.1, CREST_Y + 0.17], ...curve(Z_CREST + 0.4, Z_TOE, 14, slopeY, 0.1), [Z_TOE + 2.5, TW + 0.03]];
export const CUT_X = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);
